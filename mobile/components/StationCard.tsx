import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/colors';
import { HotspotStation } from '../types/api';
import { getAQIMeta } from '../utils/aqi';

interface StationCardProps {
  station: HotspotStation;
  onPress?: () => void;
  selected?: boolean;
}

export const StationCard: React.FC<StationCardProps> = ({
  station,
  onPress,
  selected = false,
}) => {
  const meta = getAQIMeta(station.aqi, station.category);

  return (
    <TouchableOpacity
      style={[
        styles.row,
        selected && { backgroundColor: Colors.primaryBlueSoft, borderRadius: 12 },
      ]}
      onPress={onPress}
      activeOpacity={0.75}
      disabled={!onPress}
    >
      <View style={styles.left}>
        <Text style={styles.rank}>{station.rank}.</Text>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {station.station_name}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {station.zone} • {station.area_type}
          </Text>
        </View>
      </View>

      <View style={[styles.aqiCircle, { borderColor: meta.color, backgroundColor: meta.softBg }]}>
        <Text style={[styles.aqiText, { color: meta.color }]}>
          {station.aqi !== null && station.aqi !== undefined ? Math.round(station.aqi) : '--'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  rank: {
    width: 24,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  sub: {
    fontSize: 11,
    color: Colors.secondaryText,
    marginTop: 1,
  },
  aqiCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aqiText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
});
