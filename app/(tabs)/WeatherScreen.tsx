import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import {
  CurrentWeatherCard,
  ForecastCard,
  MineSelector,
  WeatherAlertCard,
} from '../../components/weather';
import { MINE_LOCATIONS } from '../../data/mineLocations';
import { fetchWeatherForMine, getCachedWeather } from '../../services/weatherService';
import { MineLocation, WeatherAlert, WeatherData } from '../../types/weather';

// Auto-refresh interval (15 minutes)
const AUTO_REFRESH_INTERVAL = 15 * 60 * 1000;

export function WeatherScreen() {
  const systemColorScheme = useColorScheme();
  const isDarkMode = systemColorScheme === 'dark';

  const [selectedMine, setSelectedMine] = useState<MineLocation>(MINE_LOCATIONS[0]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const backgroundColor = isDarkMode ? '#0a1929' : '#f8fafc';

  // Fetch weather data
  const fetchWeather = useCallback(async (showLoadingState = true) => {
    if (showLoadingState) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await fetchWeatherForMine(selectedMine);
      setWeatherData(data);
    } catch (err) {
      console.error('Failed to fetch weather:', err);
      setError('Failed to load weather data. Please check your internet connection and API key.');
      
      // Try to use cached data
      const cached = getCachedWeather(selectedMine.id);
      if (cached) {
        setWeatherData(cached);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedMine]);

  // Initial load and mine change
  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      fetchWeather(false);
    }, AUTO_REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchWeather]);

  // Handle pull-to-refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchWeather(false);
  }, [fetchWeather]);

  // Handle mine selection
  const handleMineSelect = (mine: MineLocation) => {
    setSelectedMine(mine);
  };

  // Handle alert press
  const handleAlertPress = (alert: WeatherAlert) => {
    // Could navigate to alert details or show modal
    console.log('Alert pressed:', alert);
  };

  // Loading state
  if (isLoading && !weatherData) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor }]}>
        <ActivityIndicator size="large" color="#22d3ee" />
        <Text style={[styles.loadingText, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
          Loading weather data...
        </Text>
      </View>
    );
  }

  // Error state (no cached data)
  if (error && !weatherData) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor }]}>
        <Ionicons name="cloud-offline-outline" size={64} color={isDarkMode ? '#64748b' : '#94a3b8'} />
        <Text style={[styles.errorTitle, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
          Unable to Load Weather
        </Text>
        <Text style={[styles.errorText, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
          {error}
        </Text>
        <TouchableOpacity
          onPress={() => fetchWeather()}
          style={styles.retryButton}
        >
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={isDarkMode ? '#22d3ee' : '#0ea5e9'}
          colors={['#22d3ee']}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
          Weather
        </Text>
        <Text style={[styles.headerSubtitle, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
          Mine safety weather monitoring
        </Text>
      </View>

      {/* Mine Selector */}
      <MineSelector
        mines={MINE_LOCATIONS}
        selectedMine={selectedMine}
        onSelectMine={handleMineSelect}
        isDarkMode={isDarkMode}
      />

      {/* Error banner (when showing cached data) */}
      {error && weatherData && (
        <View style={[styles.errorBanner, { backgroundColor: isDarkMode ? '#451a03' : '#fef3c7' }]}>
          <Ionicons name="warning" size={16} color="#f59e0b" />
          <Text style={[styles.errorBannerText, { color: isDarkMode ? '#fcd34d' : '#92400e' }]}>
            Showing cached data. {error}
          </Text>
        </View>
      )}

      {weatherData && (
        <>
          {/* Current Weather */}
          <CurrentWeatherCard
            weather={weatherData.current}
            mineName={selectedMine.name}
            isDarkMode={isDarkMode}
          />

          {/* Weather Alerts */}
          <WeatherAlertCard
            alerts={weatherData.alerts}
            isDarkMode={isDarkMode}
            onAlertPress={handleAlertPress}
          />

          {/* Forecast */}
          <ForecastCard
            forecast={weatherData.forecast}
            isDarkMode={isDarkMode}
          />

          {/* Last Updated */}
          <View style={styles.footer}>
            <Text style={[styles.lastUpdated, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
              Last updated: {weatherData.lastUpdated.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
              <Ionicons
                name="refresh"
                size={16}
                color={isDarkMode ? '#22d3ee' : '#0ea5e9'}
              />
              <Text style={[styles.refreshText, { color: isDarkMode ? '#22d3ee' : '#0ea5e9' }]}>
                Refresh
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingTop: 70,
    paddingBottom: 24,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  loadingText: {
    fontSize: 14,
    marginTop: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#22d3ee',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  lastUpdated: {
    fontSize: 12,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default WeatherScreen;
