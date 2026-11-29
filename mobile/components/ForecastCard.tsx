import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { ForecastResponse } from '../types/api';
import { Colors } from '../constants/colors';

interface ForecastCardProps {
  forecast: ForecastResponse;
  isAuthority?: boolean;
}

export const ForecastCard: React.FC<ForecastCardProps> = ({
  forecast,
  isAuthority = false,
}) => {
  const trendColor =
    forecast.trend === 'Improving'
      ? '#10B981'
      : forecast.trend === 'Worsening'
      ? '#EF4444'
      : '#0284C7';

  const trendBg =
    forecast.trend === 'Improving'
      ? '#ECFDF5'
      : forecast.trend === 'Worsening'
      ? '#FEF2F2'
      : '#F0F9FF';

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>24-Hour PM2.5 Outlook</Text>
          <Text style={styles.subtitle}>
            Predicted hourly trajectory from selected timestamp
          </Text>
        </View>

        <View style={[styles.trendPill, { backgroundColor: trendBg, borderColor: trendColor }]}>
          <Text style={[styles.trendPillText, { color: trendColor }]}>
            {forecast.trend === 'Improving'
              ? '🍃 Improving'
              : forecast.trend === 'Worsening'
              ? '⚠️ Worsening'
              : '⚖️ Stable'}
          </Text>
        </View>
      </View>

      <Text style={styles.trendDesc}>{forecast.trend_desc}</Text>

      {/* Summary Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Current (t)</Text>
          <Text style={styles.statValue}>{forecast.current_pm25.toFixed(1)}</Text>
          <Text style={styles.statUnit}>µg/m³</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>24h Mean</Text>
          <Text style={styles.statValue}>{forecast.mean_24h_predicted.toFixed(1)}</Text>
          <Text style={styles.statUnit}>µg/m³</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Peak Hour</Text>
          <Text style={styles.statValue}>{forecast.max_24h_predicted.toFixed(1)}</Text>
          <Text style={styles.statUnit}>µg/m³</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Cleanest</Text>
          <Text style={styles.statValue}>{forecast.min_24h_predicted.toFixed(1)}</Text>
          <Text style={styles.statUnit}>µg/m³</Text>
        </View>
      </View>

      {/* Authority Evaluation Metrics if ground truth exists */}
      {isAuthority && forecast.evaluation.has_ground_truth ? (
        <View style={styles.evalBox}>
          <Text style={styles.evalTitle}>Historical Ground Truth Evaluation (Validation)</Text>
          <Text style={styles.evalText}>
            MAE: <Text style={styles.bold}>{forecast.evaluation.mae_vs_actual?.toFixed(2)} µg/m³</Text> · 
            RMSE: <Text style={styles.bold}>{forecast.evaluation.rmse_vs_actual?.toFixed(2)} µg/m³</Text> 
            ({forecast.evaluation.actuals_count} actual hours evaluated)
          </Text>
        </View>
      ) : null}

      {/* Hourly Horizontal Scroll */}
      <Text style={styles.scrollTitle}>Hourly Projections (+1h to +24h)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {forecast.hourly_forecast.map((item) => (
          <View key={item.horizon} style={styles.hourCard}>
            <Text style={styles.horizonText}>{item.horizon}</Text>
            <Text style={styles.hourTimeText}>{item.forecast_time_display.split(', ')[1] || item.forecast_time_display}</Text>

            <View style={[styles.barIndicator, { backgroundColor: item.category_color }]} />

            <Text style={styles.predictedVal}>{item.predicted_pm25.toFixed(1)}</Text>
            <Text style={styles.predUnit}>µg/m³</Text>

            <Text style={[styles.hourCat, { color: item.category_color }]} numberOfLines={1}>
              {item.predicted_category}
            </Text>

            {isAuthority && item.has_actual ? (
              <Text style={styles.actualVal}>
                Act: {item.actual_pm25?.toFixed(1)}
              </Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  trendPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  trendPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  trendDesc: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 16,
    marginVertical: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginVertical: 10,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statUnit: {
    fontSize: 9,
    color: Colors.textSecondary,
  },
  evalBox: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  evalTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  evalText: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  bold: {
    fontWeight: '700',
  },
  scrollTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  scrollContent: {
    paddingVertical: 4,
  },
  hourCard: {
    width: 68,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  horizonText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryNavy,
  },
  hourTimeText: {
    fontSize: 9,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  barIndicator: {
    width: 24,
    height: 4,
    borderRadius: 2,
    marginVertical: 4,
  },
  predictedVal: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  predUnit: {
    fontSize: 8,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  hourCat: {
    fontSize: 9,
    fontWeight: '600',
  },
  actualVal: {
    fontSize: 8,
    fontWeight: '700',
    color: '#059669',
    marginTop: 2,
  },
});
