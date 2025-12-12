import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { ForecastDay } from '../../types/weather';
import { formatForecastDate, getWeatherIconName } from '../../utils/weatherUtils';

interface ForecastCardProps {
  forecast: ForecastDay[];
  isDarkMode?: boolean;
}

export function ForecastCard({ forecast, isDarkMode: propIsDarkMode }: ForecastCardProps) {
  const systemColorScheme = useColorScheme();
  const isDarkMode = propIsDarkMode ?? systemColorScheme === 'dark';

  const cardStyle = isDarkMode
    ? { backgroundColor: '#162c46', borderColor: 'rgba(6, 182, 212, 0.1)' }
    : { backgroundColor: '#ffffff', borderColor: '#e2e8f0' };

  return (
    <View style={[styles.card, cardStyle]}>
      <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
        5-Day Forecast
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollView}>
        {forecast.map((day, index) => {
          const iconName = getWeatherIconName(day.icon) as keyof typeof Ionicons.glyphMap;
          const isToday = index === 0;

          return (
            <View
              key={day.date.toISOString()}
              style={[
                styles.dayCard,
                { backgroundColor: isDarkMode ? '#0f2740' : '#f8fafc' },
                isToday && styles.todayCard,
              ]}
            >
              <Text style={[styles.dayName, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
                {isToday ? 'Today' : formatForecastDate(day.date)}
              </Text>

              <Ionicons
                name={iconName}
                size={32}
                color={isDarkMode ? '#22d3ee' : '#0ea5e9'}
                style={styles.icon}
              />

              <View style={styles.tempRow}>
                <Text style={[styles.tempHigh, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
                  {Math.round(day.tempMax)}°
                </Text>
                <Text style={[styles.tempLow, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
                  {Math.round(day.tempMin)}°
                </Text>
              </View>

              <Text
                style={[styles.description, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}
                numberOfLines={2}
              >
                {day.description}
              </Text>

              {day.pop > 0.1 && (
                <View style={styles.rainRow}>
                  <Ionicons name="water" size={12} color="#3b82f6" />
                  <Text style={styles.rainText}>{Math.round(day.pop * 100)}%</Text>
                </View>
              )}

              {day.rain && day.rain > 0 && (
                <Text style={[styles.rainAmount, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
                  {Math.round(day.rain)}mm
                </Text>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.legend, { borderTopColor: isDarkMode ? 'rgba(6, 182, 212, 0.1)' : '#e2e8f0' }]}>
        <View style={styles.legendItem}>
          <Ionicons name="water" size={12} color="#3b82f6" />
          <Text style={[styles.legendText, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
            Rain probability
          </Text>
        </View>
      </View>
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
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  scrollView: {
    marginHorizontal: -8,
  },
  dayCard: {
    width: 90,
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  todayCard: {
    borderWidth: 1,
    borderColor: '#22d3ee',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  icon: {
    marginBottom: 8,
  },
  tempRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 4,
  },
  tempHigh: {
    fontSize: 16,
    fontWeight: '600',
  },
  tempLow: {
    fontSize: 16,
  },
  description: {
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 4,
  },
  rainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  rainText: {
    fontSize: 10,
    color: '#3b82f6',
  },
  rainAmount: {
    fontSize: 10,
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendText: {
    fontSize: 11,
  },
});

export default ForecastCard;
