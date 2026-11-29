import React from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../constants/colors';
import { AirQualityResponse } from '../types/api';
import { getAQIMeta } from '../utils/aqi';
import { AnimatedCitySkyline } from './AnimatedCitySkyline';
import { AQIGauge } from './AQIGauge';
import { AppIcon } from './AppIcon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AQICardProps {
  airQuality: AirQualityResponse;
  lastUpdated?: string | null;
  reduceMotion?: boolean;
  isVisible?: boolean;
  onPress?: () => void;
}

export const AQICard: React.FC<AQICardProps> = ({
  airQuality,
  lastUpdated,
  reduceMotion = false,
  isVisible = true,
  onPress,
}) => {
  const cardWidth = SCREEN_WIDTH - 32;
  const meta = getAQIMeta(airQuality.aqi.score, airQuality.aqi.category);
  const pm25 =
    airQuality.pollutants.instantaneous['PM2.5'] ??
    airQuality.pollutants.instantaneous.PM25;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={onPress}
      disabled={!onPress}
    >
      {/* Top Animated Hyderabad Skyline Banner */}
      <View style={styles.skylineBox}>
        <AnimatedCitySkyline
          width={cardWidth}
          height={128}
          aqiMeta={meta}
          reduceMotion={reduceMotion}
          isVisible={isVisible}
        />

        {/* Overlaid Locality Pill (matches reference middle phone) */}
        <View style={styles.localityPill}>
          <View style={{ marginRight: 5 }}>
            <AppIcon name="map-pin" size={13} color={meta.color} />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.localityTitle} numberOfLines={1}>
              {airQuality.requested_location}, Hyderabad
            </Text>
            <Text style={styles.stationSub} numberOfLines={1}>
              {airQuality.resolved_station}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Summary Row */}
      <View style={styles.bottomRow}>
        <View style={styles.leftInfo}>
          <Text style={[styles.categoryTitle, { color: meta.color }]} numberOfLines={2}>
            {meta.category}
          </Text>
          <Text style={styles.adviceText} numberOfLines={1}>
            {meta.shortAdvice}
          </Text>
          <Text style={styles.timestampText} numberOfLines={1}>
            {airQuality.timestamp_display}
            {lastUpdated ? ` • Synced ${lastUpdated}` : ''}
          </Text>
        </View>

        <View style={styles.rightMetrics}>
          <View style={styles.pm25Badge}>
            <Text style={styles.pm25Val}>
              {pm25 !== null && pm25 !== undefined ? Math.round(pm25) : '--'}
            </Text>
            <Text style={styles.pm25Label}>PM 2.5</Text>
          </View>

          <AQIGauge
            aqi={airQuality.aqi.score}
            category={airQuality.aqi.category}
            size={56}
            strokeWidth={5}
            showLabel={true}
            reduceMotion={reduceMotion}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    marginBottom: 18,
  },
  skylineBox: {
    position: 'relative',
    width: '100%',
    height: 128,
  },
  localityPill: {
    position: 'absolute',
    left: 12,
    bottom: 10,
    maxWidth: '78%',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  localityTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  stationSub: {
    fontSize: 10,
    color: Colors.secondaryText,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  leftInfo: {
    flex: 1,
    marginRight: 10,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  adviceText: {
    fontSize: 11.5,
    color: Colors.primaryText,
    marginTop: 2,
    fontWeight: '500',
  },
  timestampText: {
    fontSize: 10.5,
    color: Colors.secondaryText,
    marginTop: 4,
  },
  rightMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pm25Badge: {
    backgroundColor: '#F4F8FF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  pm25Val: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  pm25Label: {
    fontSize: 9.5,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
});
