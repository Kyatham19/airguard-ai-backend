import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AQIResult } from '../types/api';
import { getAQIColor, getAQIBgColor, Colors } from '../constants/colors';

interface AQIBannerProps {
  aqi: AQIResult;
  locationName: string;
  timestampDisplay: string;
  isAuthority?: boolean;
}

export const AQIBanner: React.FC<AQIBannerProps> = ({
  aqi,
  locationName,
  timestampDisplay,
  isAuthority = false,
}) => {
  const color = getAQIColor(aqi.category);
  const bgColor = getAQIBgColor(aqi.category);

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderLeftColor: color }]}>
      <View style={styles.headerRow}>
        <Text style={styles.locationText} numberOfLines={1}>
          {locationName}
        </Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusBadgeText}>
            {aqi.is_official ? 'CPCB Official' : '1h Approx'}
          </Text>
        </View>
      </View>

      <Text style={styles.timestampText}>{timestampDisplay}</Text>

      <View style={styles.metricsRow}>
        <View style={styles.scoreBox}>
          <Text style={[styles.aqiNumber, { color }]}>
            {aqi.score !== null ? aqi.score : '--'}
          </Text>
          <Text style={styles.aqiLabel}>AQI</Text>
        </View>

        <View style={styles.categoryBox}>
          <Text style={styles.categoryName}>{aqi.category}</Text>
          <Text style={styles.pollutantSub}>
            Main Pollutant: <Text style={styles.boldText}>{aqi.prominent_pollutant || 'N/A'}</Text>
          </Text>
        </View>
      </View>

      <Text style={styles.healthStatement}>
        {aqi.health_statement}
      </Text>

      {isAuthority && aqi.disclaimer ? (
        <Text style={styles.disclaimerText}>{aqi.disclaimer}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderLeftWidth: 6,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  timestampText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginRight: 16,
  },
  aqiNumber: {
    fontSize: 44,
    fontWeight: '800',
    lineHeight: 48,
  },
  aqiLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  categoryBox: {
    flex: 1,
  },
  categoryName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  pollutantSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  boldText: {
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  healthStatement: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
    marginTop: 8,
  },
  disclaimerText: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 6,
    fontStyle: 'italic',
  },
});
