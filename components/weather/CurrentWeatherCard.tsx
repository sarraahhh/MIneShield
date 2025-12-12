import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import { CurrentWeather } from '../../types/weather';
import { getWeatherIconName, getWindDirection } from '../../utils/weatherUtils';

interface CurrentWeatherCardProps {
  weather: CurrentWeather;
  mineName: string;
  isDarkMode?: boolean;
}

export function CurrentWeatherCard({ weather, mineName, isDarkMode: propIsDarkMode }: CurrentWeatherCardProps) {
  const systemColorScheme = useColorScheme();
  const isDarkMode = propIsDarkMode ?? systemColorScheme === 'dark';

  const cardStyle = isDarkMode
    ? { backgroundColor: '#162c46', borderColor: 'rgba(6, 182, 212, 0.1)' }
    : { backgroundColor: '#ffffff', borderColor: '#e2e8f0' };

  const iconName = getWeatherIconName(weather.icon) as keyof typeof Ionicons.glyphMap;
  const windDir = getWindDirection(weather.windDirection);

  return (
    <View style={[styles.card, cardStyle]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
          Current Conditions
        </Text>
        <Text style={[styles.subtitle, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
          {mineName}
        </Text>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.tempSection}>
          <Ionicons name={iconName} size={64} color={isDarkMode ? '#22d3ee' : '#0ea5e9'} />
          <View style={styles.tempInfo}>
            <Text style={[styles.temperature, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
              {weather.temperature}°C
            </Text>
            <Text style={[styles.feelsLike, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
              Feels like {weather.feelsLike}°C
            </Text>
            <Text style={[styles.description, { color: isDarkMode ? '#cbd5e1' : '#334155' }]}>
              {weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.detailsGrid}>
          <View style={[styles.detailItem, { backgroundColor: isDarkMode ? '#0f2740' : '#f8fafc' }]}>
            <Ionicons name="water-outline" size={20} color={isDarkMode ? '#22d3ee' : '#0ea5e9'} />
            <Text style={[styles.detailLabel, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
              Humidity
            </Text>
            <Text style={[styles.detailValue, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
              {weather.humidity}%
            </Text>
          </View>

          <View style={[styles.detailItem, { backgroundColor: isDarkMode ? '#0f2740' : '#f8fafc' }]}>
            <Ionicons name="speedometer-outline" size={20} color={isDarkMode ? '#22d3ee' : '#0ea5e9'} />
            <Text style={[styles.detailLabel, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
              Wind
            </Text>
            <Text style={[styles.detailValue, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
              {weather.windSpeed} km/h {windDir}
            </Text>
          </View>

          <View style={[styles.detailItem, { backgroundColor: isDarkMode ? '#0f2740' : '#f8fafc' }]}>
            <Ionicons name="eye-outline" size={20} color={isDarkMode ? '#22d3ee' : '#0ea5e9'} />
            <Text style={[styles.detailLabel, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
              Visibility
            </Text>
            <Text style={[styles.detailValue, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
              {weather.visibility} km
            </Text>
          </View>

          <View style={[styles.detailItem, { backgroundColor: isDarkMode ? '#0f2740' : '#f8fafc' }]}>
            <Ionicons name="thermometer-outline" size={20} color={isDarkMode ? '#22d3ee' : '#0ea5e9'} />
            <Text style={[styles.detailLabel, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
              Pressure
            </Text>
            <Text style={[styles.detailValue, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
              {weather.pressure} hPa
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.timestamp, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
        Updated: {weather.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  mainContent: {
    gap: 16,
  },
  tempSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  tempInfo: {
    flex: 1,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  feelsLike: {
    fontSize: 14,
    marginTop: 4,
  },
  description: {
    fontSize: 16,
    marginTop: 4,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  detailItem: {
    width: '48%',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    gap: 4,
  },
  detailLabel: {
    fontSize: 11,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 10,
    textAlign: 'right',
    marginTop: 12,
  },
});

export default CurrentWeatherCard;
