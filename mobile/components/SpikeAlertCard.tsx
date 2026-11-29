import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { SpikeAlert } from '../types/api';
import { AppIcon } from './AppIcon';

interface SpikeAlertCardProps {
  spikes: SpikeAlert[];
  reduceMotion?: boolean;
}

export const SpikeAlertCard: React.FC<SpikeAlertCardProps> = ({
  spikes,
  reduceMotion = false,
}) => {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!spikes || spikes.length === 0 || reduceMotion) {
      pulse.setValue(1);
      return;
    }
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.72, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [spikes, reduceMotion, pulse]);

  if (!spikes || spikes.length === 0) return null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Animated.View style={[styles.badge, { opacity: pulse }]}>
          <AppIcon name="alert-triangle" size={13} color={Colors.white} />
          <Text style={styles.badgeText}>SPIKE ALERT</Text>
        </Animated.View>
        <Text style={styles.title}>
          {spikes.length} Acute Pollution {spikes.length === 1 ? 'Surge' : 'Surges'}
        </Text>
      </View>

      {spikes.map((spike, idx) => (
        <View
          key={idx}
          style={[styles.item, idx === spikes.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 }]}
        >
          <View style={styles.topRow}>
            <Text style={styles.stationName}>{spike.station}</Text>
            <Text style={styles.severityTag}>{spike.severity}</Text>
          </View>
          <Text style={styles.detailText}>
            {spike.label} surged to{' '}
            <Text style={styles.bold}>
              {spike.current_value} {spike.unit}
            </Text>{' '}
            (+{spike.excess_pct}% above 72h baseline of {spike.baseline_mean} {spike.unit})
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF5F5',
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: '#FED7D7',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.aqiVeryPoor,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.white,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  item: {
    paddingBottom: 9,
    marginBottom: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#FEE2E2',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  stationName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  severityTag: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.aqiVeryPoor,
  },
  detailText: {
    fontSize: 12,
    color: Colors.secondaryText,
    lineHeight: 17,
  },
  bold: {
    fontWeight: '700',
    color: Colors.primaryText,
  },
});
