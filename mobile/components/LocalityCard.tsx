import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/colors';
import { getAQIMeta } from '../utils/aqi';
import { AQIGauge } from './AQIGauge';

interface LocalityCardProps {
  localityName: string;
  nearestStation: string;
  aqi: number | null;
  category?: string | null;
  selected?: boolean;
  reduceMotion?: boolean;
  onPress: () => void;
}

export const LocalityCard: React.FC<LocalityCardProps> = ({
  localityName,
  nearestStation,
  aqi,
  category,
  selected = false,
  reduceMotion = false,
  onPress,
}) => {
  const meta = getAQIMeta(aqi, category);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        selected && { borderColor: Colors.primaryBlue, borderWidth: 1.5 },
      ]}
      onPress={onPress}
      activeOpacity={0.78}
    >
      <View style={styles.leftCol}>
        <Text style={styles.localityName} numberOfLines={1}>
          {localityName}
        </Text>
        <Text style={[styles.categoryText, { color: meta.color }]} numberOfLines={1}>
          {meta.category}
        </Text>
        <Text style={styles.stationSub} numberOfLines={1}>
          via {nearestStation}
        </Text>
      </View>

      <AQIGauge
        aqi={aqi}
        category={category}
        size={42}
        strokeWidth={3.5}
        showLabel={false}
        reduceMotion={reduceMotion}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  leftCol: {
    flex: 1,
    marginRight: 8,
  },
  localityName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  stationSub: {
    fontSize: 10,
    color: Colors.secondaryText,
    marginTop: 2,
  },
});
