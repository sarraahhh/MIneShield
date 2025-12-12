// Weather service for OpenWeatherMap API integration
import axios from 'axios';
import Constants from 'expo-constants';
import {
  CurrentWeather,
  ForecastDay,
  MineLocation,
  OWMCurrentResponse,
  OWMForecastResponse,
  WeatherCache,
  WeatherData,
} from '../types/weather';
import { evaluateWeatherRisks } from '../utils/weatherUtils';

// API configuration
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes

// Get API key from expo config
const getApiKey = (): string => {
  const apiKey = Constants.expoConfig?.extra?.openWeatherMapApiKey;
  if (!apiKey) {
    console.warn('OpenWeatherMap API key not configured. Add it to app.json extra field.');
    return '';
  }
  return apiKey;
};

// In-memory cache
const weatherCache: WeatherCache = {};

// Transform OpenWeatherMap current response to our format
function transformCurrentWeather(data: OWMCurrentResponse): CurrentWeather {
  return {
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
    windDirection: data.wind.deg,
    visibility: data.visibility / 1000, // Convert m to km
    pressure: data.main.pressure,
    description: data.weather[0]?.description || 'Unknown',
    icon: data.weather[0]?.icon || '01d',
    conditionCode: data.weather[0]?.id || 800,
    timestamp: new Date(data.dt * 1000),
  };
}

// Transform OpenWeatherMap forecast response to our format
function transformForecast(data: OWMForecastResponse): ForecastDay[] {
  // Group by day and get daily summary
  const dailyMap = new Map<string, ForecastDay>();

  data.list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dayKey = date.toISOString().split('T')[0];

    if (!dailyMap.has(dayKey)) {
      dailyMap.set(dayKey, {
        date,
        tempMin: item.main.temp_min,
        tempMax: item.main.temp_max,
        humidity: item.main.humidity,
        windSpeed: Math.round(item.wind.speed * 3.6),
        description: item.weather[0]?.description || 'Unknown',
        icon: item.weather[0]?.icon || '01d',
        pop: item.pop,
        rain: item.rain?.['3h'],
      });
    } else {
      const existing = dailyMap.get(dayKey)!;
      existing.tempMin = Math.min(existing.tempMin, item.main.temp_min);
      existing.tempMax = Math.max(existing.tempMax, item.main.temp_max);
      existing.pop = Math.max(existing.pop, item.pop);
      if (item.rain?.['3h']) {
        existing.rain = (existing.rain || 0) + item.rain['3h'];
      }
      // Use midday weather for description/icon
      const hour = date.getHours();
      if (hour >= 11 && hour <= 14) {
        existing.description = item.weather[0]?.description || existing.description;
        existing.icon = item.weather[0]?.icon || existing.icon;
      }
    }
  });

  // Return sorted array (limit to 5 days)
  return Array.from(dailyMap.values()).slice(0, 5);
}

// Fetch current weather for a location
export async function fetchCurrentWeather(
  lat: number,
  lon: number
): Promise<CurrentWeather> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('API key not configured');
  }

  const response = await axios.get<OWMCurrentResponse>(`${BASE_URL}/weather`, {
    params: {
      lat,
      lon,
      appid: apiKey,
      units: 'metric',
    },
    timeout: 10000,
  });

  return transformCurrentWeather(response.data);
}

// Fetch 5-day forecast for a location
export async function fetchForecast(
  lat: number,
  lon: number
): Promise<ForecastDay[]> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('API key not configured');
  }

  const response = await axios.get<OWMForecastResponse>(`${BASE_URL}/forecast`, {
    params: {
      lat,
      lon,
      appid: apiKey,
      units: 'metric',
    },
    timeout: 10000,
  });

  return transformForecast(response.data);
}

// Fetch all weather data for a mine location
export async function fetchWeatherForMine(mine: MineLocation): Promise<WeatherData> {
  // Check cache first
  const cached = weatherCache[mine.id];
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
    return cached.data;
  }

  try {
    const [current, forecast] = await Promise.all([
      fetchCurrentWeather(mine.latitude, mine.longitude),
      fetchForecast(mine.latitude, mine.longitude),
    ]);

    const alerts = evaluateWeatherRisks(current, forecast, mine);

    const weatherData: WeatherData = {
      current,
      forecast,
      alerts,
      lastUpdated: new Date(),
    };

    // Cache the result
    weatherCache[mine.id] = {
      data: weatherData,
      timestamp: Date.now(),
    };

    return weatherData;
  } catch (error) {
    // Return cached data if available, even if expired
    if (cached) {
      console.warn(`Using stale cache for ${mine.name} due to API error`);
      return cached.data;
    }
    throw error;
  }
}

// Fetch weather for all mines (with rate limiting)
export async function fetchAllMinesWeather(
  mines: MineLocation[]
): Promise<Map<string, WeatherData>> {
  const results = new Map<string, WeatherData>();
  
  // Process in batches to respect API rate limits
  for (const mine of mines) {
    try {
      const data = await fetchWeatherForMine(mine);
      results.set(mine.id, data);
    } catch (error) {
      console.error(`Failed to fetch weather for ${mine.name}:`, error);
    }
    // Small delay between requests to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  return results;
}

// Clear weather cache
export function clearWeatherCache(): void {
  Object.keys(weatherCache).forEach((key) => {
    delete weatherCache[key];
  });
}

// Get cached weather data if available
export function getCachedWeather(mineId: string): WeatherData | null {
  const cached = weatherCache[mineId];
  if (cached) {
    return cached.data;
  }
  return null;
}

// Check if cache is stale
export function isCacheStale(mineId: string): boolean {
  const cached = weatherCache[mineId];
  if (!cached) return true;
  return Date.now() - cached.timestamp >= CACHE_DURATION_MS;
}
