import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CitizenGuidanceItem } from '../types/api';
import { Colors } from '../constants/colors';

interface HealthGuidanceProps {
  guidance: CitizenGuidanceItem[];
}

export const HealthGuidance: React.FC<HealthGuidanceProps> = ({ guidance }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Outdoor Activity & Health Guidance</Text>
      <Text style={styles.subtitle}>
        Actionable precautions tailored to current air conditions
      </Text>

      <View style={styles.list}>
        {guidance.map((item, idx) => (
          <View key={idx} style={[styles.card, { borderLeftColor: item.color }]}>
            <View style={styles.header}>
              <Text style={styles.activity}>{item.activity}</Text>
              <Text style={[styles.statusBadge, { color: item.color }]}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.desc}>{item.desc}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 10,
    marginTop: 1,
  },
  list: {
    gap: 8,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderLeftWidth: 4,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  activity: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: '700',
  },
  desc: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 16,
  },
});
