import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { WeatherAlert, WeatherAlertType } from '../../types/weather';
import { getAlertTypeName, getSeverityColor } from '../../utils/weatherUtils';

interface WeatherAlertCardProps {
  alerts: WeatherAlert[];
  isDarkMode?: boolean;
  onAlertPress?: (alert: WeatherAlert) => void;
}

// Get icon for alert type
function getAlertIcon(type: WeatherAlertType): keyof typeof Ionicons.glyphMap {
  const icons: Record<WeatherAlertType, keyof typeof Ionicons.glyphMap> = {
    HEAVY_RAIN: 'rainy',
    FLOODING_RISK: 'water',
    THUNDERSTORM: 'thunderstorm',
    LIGHTNING: 'flash',
    EXTREME_HEAT: 'sunny',
    HIGH_WIND: 'flag',
    POOR_VISIBILITY: 'eye-off',
  };
  return icons[type] || 'warning';
}

export function WeatherAlertCard({ alerts, isDarkMode: propIsDarkMode, onAlertPress }: WeatherAlertCardProps) {
  const systemColorScheme = useColorScheme();
  const isDarkMode = propIsDarkMode ?? systemColorScheme === 'dark';

  const cardStyle = isDarkMode
    ? { backgroundColor: '#162c46', borderColor: 'rgba(6, 182, 212, 0.1)' }
    : { backgroundColor: '#ffffff', borderColor: '#e2e8f0' };

  if (alerts.length === 0) {
    return (
      <View style={[styles.card, cardStyle]}>
        <View style={styles.header}>
          <Ionicons name="checkmark-circle" size={20} color="#84cc16" />
          <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
            No Active Weather Alerts
          </Text>
        </View>
        <Text style={[styles.noAlertsText, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
          Weather conditions are safe for mining operations.
        </Text>
      </View>
    );
  }

  // Sort alerts by severity (High first)
  const sortedAlerts = [...alerts].sort((a, b) => {
    const severityOrder = { High: 0, Medium: 1, Low: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  return (
    <View style={[styles.card, cardStyle]}>
      <View style={styles.header}>
        <Ionicons name="warning" size={20} color="#ef4444" />
        <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
          Weather Alerts ({alerts.length})
        </Text>
      </View>

      <View style={styles.alertsList}>
        {sortedAlerts.map((alert) => {
          const severityColor = getSeverityColor(alert.severity);
          const iconName = getAlertIcon(alert.type);

          return (
            <TouchableOpacity
              key={alert.id}
              onPress={() => onAlertPress?.(alert)}
              style={[
                styles.alertItem,
                { 
                  backgroundColor: isDarkMode ? '#0f2740' : '#f8fafc',
                  borderLeftColor: severityColor,
                },
              ]}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${severityColor}20` }]}>
                <Ionicons name={iconName} size={18} color={severityColor} />
              </View>

              <View style={styles.alertContent}>
                <View style={styles.alertHeader}>
                  <Text style={[styles.alertTitle, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
                    {alert.title}
                  </Text>
                  <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
                    <Text style={styles.severityText}>{alert.severity}</Text>
                  </View>
                </View>

                <Text
                  style={[styles.alertMessage, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}
                  numberOfLines={2}
                >
                  {alert.message}
                </Text>

                <View style={styles.alertFooter}>
                  <Text style={[styles.alertType, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
                    {getAlertTypeName(alert.type)}
                  </Text>
                  <Text style={[styles.alertTime, { color: isDarkMode ? '#64748b' : '#94a3b8' }]}>
                    {alert.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  noAlertsText: {
    fontSize: 13,
  },
  alertsList: {
    gap: 10,
  },
  alertItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    gap: 10,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertContent: {
    flex: 1,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  alertMessage: {
    fontSize: 12,
    lineHeight: 16,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  alertType: {
    fontSize: 10,
  },
  alertTime: {
    fontSize: 10,
  },
});

export default WeatherAlertCard;
