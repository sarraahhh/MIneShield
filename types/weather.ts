// Weather-related TypeScript interfaces for MIneShield

export interface MineLocation {
  id: string;
  name: string;
  district: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  pressure: number;
  description: string;
  icon: string;
  conditionCode: number;
  timestamp: Date;
}

export interface ForecastDay {
  date: Date;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  pop: number; // Probability of precipitation (0-1)
  rain?: number; // Rain volume in mm
}

export interface WeatherAlert {
  id: string;
  type: WeatherAlertType;
  severity: 'Low' | 'Medium' | 'High';
  title: string;
  message: string;
  mineName: string;
  mineId: string;
  timestamp: Date;
  expiresAt?: Date;
}

export type WeatherAlertType =
  | 'HEAVY_RAIN'
  | 'FLOODING_RISK'
  | 'THUNDERSTORM'
  | 'LIGHTNING'
  | 'EXTREME_HEAT'
  | 'HIGH_WIND'
  | 'POOR_VISIBILITY';

export interface WeatherData {
  current: CurrentWeather;
  forecast: ForecastDay[];
  alerts: WeatherAlert[];
  lastUpdated: Date;
}

export interface WeatherCache {
  [mineId: string]: {
    data: WeatherData;
    timestamp: number;
  };
}

// OpenWeatherMap API response types
export interface OWMCurrentResponse {
  coord: { lon: number; lat: number };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  rain?: { '1h'?: number; '3h'?: number };
  clouds: { all: number };
  dt: number;
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number;
  name: string;
}

export interface OWMForecastResponse {
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    wind: { speed: number; deg: number; gust?: number };
    visibility: number;
    pop: number;
    rain?: { '3h'?: number };
    dt_txt: string;
  }>;
  city: {
    name: string;
    coord: { lat: number; lon: number };
    country: string;
    timezone: number;
  };
}
