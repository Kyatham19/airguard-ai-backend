import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { HotspotStation } from '../types/api';
import { Colors } from '../constants/colors';

interface HotspotListProps {
  hotspots: HotspotStation[];
  onSelectStation?: (stationName: string) => void;
  limit?: number;
  showTitle?: boolean;
}

export const HotspotList: React.FC<HotspotListProps> = ({
  hotspots,
  onSelectStation,
  limit,
  showTitle = true,
}) => {
  const items = limit ? hotspots.slice(0, limit) : hotspots;

  return (
    <View style={styles.container}>
      {showTitle ? (
        <View style={styles.titleRow}>
          <Text style={styles.title}>Hyderabad Hotspot Rankings</Text>
          <Text style={styles.countText}>{hotspots.length} Stations Monitored</Text>
        </View>
      ) : null}

      <View style={styles.list}>
        {items.map((station) => (
          <TouchableOpacity
            key={station.station_name}
            style={[styles.itemCard, { borderLeftColor: station.category_color }]}
            activeOpacity={0.7}
            onPress={() => onSelectStation && onSelectStation(station.station_name)}
          >
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>#{station.rank}</Text>
            </View>

            <View style={styles.infoCol}>
              <Text style={styles.stationName} numberOfLines={1}>
                {station.station_name}
              </Text>
              <Text style={styles.zoneText}>
                {station.zone} · PM2.5: {station.pm25 !== null ? `${station.pm25.toFixed(1)} µg/m³` : 'Offline'}
              </Text>
            </View>

            <View style={styles.aqiBadgeCol}>
              <View style={[styles.aqiPill, { backgroundColor: station.category_color }]}>
                <Text style={styles.aqiPillText}>
                  {station.aqi !== null ? station.aqi : '--'}
                </Text>
              </View>
              <Text style={styles.categorySubText} numberOfLines={1}>
                {station.category}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  countText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  list: {
    gap: 8,
  },
  itemCard: {
    backgroundColor: Colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderLeftWidth: 4,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  rankText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  infoCol: {
    flex: 1,
    marginRight: 8,
  },
  stationName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  zoneText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  aqiBadgeCol: {
    alignItems: 'flex-end',
    minWidth: 50,
  },
  aqiPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignItems: 'center',
  },
  aqiPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  categorySubText: {
    fontSize: 9,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
