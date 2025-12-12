// Weather utility functions for mine safety thresholds
import {
  CurrentWeather,
  ForecastDay,
  MineLocation,
  WeatherAlert,
  WeatherAlertType,
} from '../types/weather';

// Safety thresholds for mining operations
export const SAFETY_THRESHOLDS = {
  // Rainfall thresholds (mm/hr)
  RAIN_MEDIUM: 10,
  RAIN_HIGH: 25,

  // Wind speed thresholds (km/h)
  WIND_MEDIUM: 40,
  WIND_HIGH: 60,

  // Temperature thresholds (°C)
  TEMP_MEDIUM: 40,
  TEMP_HIGH: 45,

  // Visibility thresholds (km)
  VISIBILITY_MEDIUM: 2,
  VISIBILITY_HIGH: 0.5,

  // Heat index thresholds (°C)
  HEAT_INDEX_MEDIUM: 35,
  HEAT_INDEX_HIGH: 42,
};

// OpenWeatherMap condition codes for thunderstorms
const THUNDERSTORM_CODES = [200, 201, 202, 210, 211, 212, 221, 230, 231, 232];
const HEAVY_RAIN_CODES = [502, 503, 504, 511, 522, 531];
const MIST_FOG_CODES = [701, 711, 721, 731, 741, 751, 761, 762, 771, 781];

// Calculate heat index using temperature and humidity
export function calculateHeatIndex(tempC: number, humidity: number): number {
  // Convert to Fahrenheit for standard formula
  const tempF = (tempC * 9) / 5 + 32;

  // Simple heat index formula (Rothfusz regression)
  if (tempF < 80) {
    return tempC; // Heat index not applicable below 80°F
  }

  const hi =
    -42.379 +
    2.04901523 * tempF +
    10.14333127 * humidity -
    0.22475541 * tempF * humidity -
    0.00683783 * tempF * tempF -
    0.05481717 * humidity * humidity +
    0.00122874 * tempF * tempF * humidity +
    0.00085282 * tempF * humidity * humidity -
    0.00000199 * tempF * tempF * humidity * humidity;

  // Convert back to Celsius
  return Math.round(((hi - 32) * 5) / 9);
}

// Check if condition code indicates thunderstorm
export function isThunderstorm(conditionCode: number): boolean {
  return THUNDERSTORM_CODES.includes(conditionCode);
}

// Check if condition code indicates heavy rain
export function isHeavyRain(conditionCode: number): boolean {
  return HEAVY_RAIN_CODES.includes(conditionCode);
}

// Check if condition code indicates poor visibility (mist/fog)
export function isMistOrFog(conditionCode: number): boolean {
  return MIST_FOG_CODES.includes(conditionCode);
}

// Generate a unique alert ID
function generateAlertId(type: WeatherAlertType, mineId: string): string {
  return `${type}-${mineId}-${Date.now()}`;
}

// Evaluate weather risks and generate alerts
export function evaluateWeatherRisks(
  current: CurrentWeather,
  forecast: ForecastDay[],
  mine: MineLocation
): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  const now = new Date();

  // Check for thunderstorm
  if (isThunderstorm(current.conditionCode)) {
    alerts.push({
      id: generateAlertId('THUNDERSTORM', mine.id),
      type: 'THUNDERSTORM',
      severity: 'High',
      title: 'Thunderstorm Alert',
      message: `Active thunderstorm conditions at ${mine.name}. Lightning risk - suspend outdoor operations and seek shelter immediately.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  }

  // Check for extreme heat
  const heatIndex = calculateHeatIndex(current.temperature, current.humidity);
  if (current.temperature >= SAFETY_THRESHOLDS.TEMP_HIGH || heatIndex >= SAFETY_THRESHOLDS.HEAT_INDEX_HIGH) {
    alerts.push({
      id: generateAlertId('EXTREME_HEAT', mine.id),
      type: 'EXTREME_HEAT',
      severity: 'High',
      title: 'Extreme Heat Warning',
      message: `Temperature: ${current.temperature}°C, Heat Index: ${heatIndex}°C at ${mine.name}. Mandatory rest breaks and hydration required. Limit outdoor work.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  } else if (current.temperature >= SAFETY_THRESHOLDS.TEMP_MEDIUM || heatIndex >= SAFETY_THRESHOLDS.HEAT_INDEX_MEDIUM) {
    alerts.push({
      id: generateAlertId('EXTREME_HEAT', mine.id),
      type: 'EXTREME_HEAT',
      severity: 'Medium',
      title: 'Heat Advisory',
      message: `Temperature: ${current.temperature}°C, Heat Index: ${heatIndex}°C at ${mine.name}. Ensure adequate hydration and rest breaks.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  }

  // Check for high winds
  if (current.windSpeed >= SAFETY_THRESHOLDS.WIND_HIGH) {
    alerts.push({
      id: generateAlertId('HIGH_WIND', mine.id),
      type: 'HIGH_WIND',
      severity: 'High',
      title: 'High Wind Warning',
      message: `Wind speed: ${current.windSpeed} km/h at ${mine.name}. Suspend crane operations and secure loose materials. High dust risk.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  } else if (current.windSpeed >= SAFETY_THRESHOLDS.WIND_MEDIUM) {
    alerts.push({
      id: generateAlertId('HIGH_WIND', mine.id),
      type: 'HIGH_WIND',
      severity: 'Medium',
      title: 'Wind Advisory',
      message: `Wind speed: ${current.windSpeed} km/h at ${mine.name}. Exercise caution with elevated work and material handling.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  }

  // Check for poor visibility
  if (current.visibility <= SAFETY_THRESHOLDS.VISIBILITY_HIGH) {
    alerts.push({
      id: generateAlertId('POOR_VISIBILITY', mine.id),
      type: 'POOR_VISIBILITY',
      severity: 'High',
      title: 'Severe Visibility Warning',
      message: `Visibility: ${current.visibility} km at ${mine.name}. Suspend vehicle operations. Dense fog/dust conditions present.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  } else if (current.visibility <= SAFETY_THRESHOLDS.VISIBILITY_MEDIUM || isMistOrFog(current.conditionCode)) {
    alerts.push({
      id: generateAlertId('POOR_VISIBILITY', mine.id),
      type: 'POOR_VISIBILITY',
      severity: 'Medium',
      title: 'Visibility Advisory',
      message: `Visibility: ${current.visibility} km at ${mine.name}. Reduced visibility - use extra caution when operating vehicles.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  }

  // Check for heavy rain from current conditions
  if (isHeavyRain(current.conditionCode)) {
    alerts.push({
      id: generateAlertId('HEAVY_RAIN', mine.id),
      type: 'HEAVY_RAIN',
      severity: 'High',
      title: 'Heavy Rain Warning',
      message: `Heavy rainfall at ${mine.name}. Risk of flooding in pit areas. Monitor water accumulation and slope stability.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
    });
  }

  // Check forecast for flooding risk
  const next24hForecast = forecast.slice(0, 2);
  const totalRainForecast = next24hForecast.reduce((sum, day) => sum + (day.rain || 0), 0);
  const highRainProbability = next24hForecast.some((day) => day.pop >= 0.7);

  if (totalRainForecast >= 50 || (totalRainForecast >= 30 && highRainProbability)) {
    alerts.push({
      id: generateAlertId('FLOODING_RISK', mine.id),
      type: 'FLOODING_RISK',
      severity: totalRainForecast >= 50 ? 'High' : 'Medium',
      title: 'Flooding Risk Alert',
      message: `Expected rainfall: ${Math.round(totalRainForecast)}mm in next 24 hours at ${mine.name}. Pre-position pumps and inspect drainage systems.`,
      mineName: mine.name,
      mineId: mine.id,
      timestamp: now,
      expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
    });
  }

  return alerts;
}

// Get weather icon name for Ionicons
export function getWeatherIconName(iconCode: string): string {
  const iconMap: Record<string, string> = {
    '01d': 'sunny-outline',
    '01n': 'moon-outline',
    '02d': 'partly-sunny-outline',
    '02n': 'cloudy-night-outline',
    '03d': 'cloud-outline',
    '03n': 'cloud-outline',
    '04d': 'cloudy-outline',
    '04n': 'cloudy-outline',
    '09d': 'rainy-outline',
    '09n': 'rainy-outline',
    '10d': 'rainy-outline',
    '10n': 'rainy-outline',
    '11d': 'thunderstorm-outline',
    '11n': 'thunderstorm-outline',
    '13d': 'snow-outline',
    '13n': 'snow-outline',
    '50d': 'water-outline',
    '50n': 'water-outline',
  };
  return iconMap[iconCode] || 'cloud-outline';
}

// Get wind direction as compass text
export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

// Format timestamp for display
export function formatWeatherTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Format date for forecast display
export function formatForecastDate(date: Date): string {
  return date.toLocaleDateString([], { weekday: 'short' });
}

// Get severity color for alerts
export function getSeverityColor(severity: 'Low' | 'Medium' | 'High'): string {
  switch (severity) {
    case 'High':
      return '#ef4444';
    case 'Medium':
      return '#fb923c';
    case 'Low':
      return '#84cc16';
    default:
      return '#94a3b8';
  }
}

// Get alert type display name
export function getAlertTypeName(type: WeatherAlertType): string {
  const names: Record<WeatherAlertType, string> = {
    HEAVY_RAIN: 'Heavy Rain',
    FLOODING_RISK: 'Flooding Risk',
    THUNDERSTORM: 'Thunderstorm',
    LIGHTNING: 'Lightning',
    EXTREME_HEAT: 'Extreme Heat',
    HIGH_WIND: 'High Wind',
    POOR_VISIBILITY: 'Poor Visibility',
  };
  return names[type] || type;
}
