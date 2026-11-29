import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PollutantValues } from '../types/api';
import { Colors } from '../constants/colors';

interface PollutantGridProps {
  pollutants: PollutantValues;
  subIndices?: Record<string, number | null>;
  isAuthority?: boolean;
}

interface PollutantMeta {
  key: string;
  name: string;
  unit: string;
  citizenDesc: string;
}

const POLLUTANT_DEFINITIONS: PollutantMeta[] = [
  { key: 'PM2.5', name: 'PM2.5', unit: 'µg/m³', citizenDesc: 'Fine soot & smoke' },
  { key: 'PM10', name: 'PM10', unit: 'µg/m³', citizenDesc: 'Road & construction dust' },
  { key: 'NO2', name: 'NO₂', unit: 'µg/m³', citizenDesc: 'Vehicular exhaust' },
  { key: 'SO2', name: 'SO₂', unit: 'µg/m³', citizenDesc: 'Industrial & diesel fumes' },
  { key: 'CO', name: 'CO', unit: 'mg/m³', citizenDesc: 'Incomplete combustion' },
  { key: 'O3', name: 'O₃', unit: 'µg/m³', citizenDesc: 'Sunlight-driven smog' },
];

export const PollutantGrid: React.FC<PollutantGridProps> = ({
  pollutants,
  subIndices = {},
  isAuthority = false,
}) => {
  return (
    <View style={styles.grid}>
      {POLLUTANT_DEFINITIONS.map((p) => {
        const val = pollutants[p.key] ?? pollutants[p.key.replace('.', '')];
        const subIdx = subIndices[p.key];

        let displayVal = '--';
        if (val !== undefined && val !== null && !isNaN(val)) {
          displayVal = p.key === 'CO' ? val.toFixed(2) : val.toFixed(1);
        }

        return (
          <View key={p.key} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.pollutantName}>{p.name}</Text>
              <Text style={styles.unitText}>{p.unit}</Text>
            </View>

            <Text style={styles.pollutantValue}>{displayVal}</Text>

            {isAuthority ? (
              <Text style={styles.subIndexText}>
                {subIdx !== undefined && subIdx !== null ? `Sub-index: ${Math.round(subIdx)}` : 'Sub-index: N/A'}
              </Text>
            ) : (
              <Text style={styles.descText} numberOfLines={1}>
                {p.citizenDesc}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: '48.5%',
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 12,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  pollutantName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  unitText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  pollutantValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginVertical: 2,
  },
  descText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  subIndexText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.accentTeal,
    marginTop: 2,
  },
});
