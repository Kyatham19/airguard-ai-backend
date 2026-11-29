import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';

interface PollutantCardProps {
  label: string;
  value: number | null | undefined;
  unit: string;
  subLabel?: string;
}

export const PollutantCard: React.FC<PollutantCardProps> = ({
  label,
  value,
  unit,
  subLabel,
}) => {
  const formatted =
    value !== null && value !== undefined && !isNaN(value)
      ? value >= 10
        ? value.toFixed(1)
        : value.toFixed(2)
      : '--';

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {formatted}
        <Text style={styles.unit}> {unit}</Text>
      </Text>
      {subLabel ? (
        <Text style={styles.subLabel} numberOfLines={1}>
          {subLabel}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: '#F5F9FF',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.secondaryText,
    marginBottom: 4,
  },
  value: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  unit: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
  subLabel: {
    fontSize: 9.5,
    color: Colors.mutedText,
    marginTop: 2,
  },
});
