import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { useAirGuard } from '../../context/AirGuardContext';
import { AppIcon, AppIconName } from '../../components/AppIcon';
import { ForecastChart } from '../../components/ForecastChart';
import { SkeletonBox } from '../../components/SkeletonCard';

export default function ForecastScreen() {
  const {
    selectedLocation,
    selectedDate,
    selectedHour,
    forecast,
    loading,
    refreshing,
    reduceMotion,
    refreshAll,
  } = useAirGuard();

  const trendColor =
    forecast?.trend === 'Improving'
      ? Colors.aqiGood
      : forecast?.trend === 'Worsening'
      ? Colors.aqiVeryPoor
      : Colors.primaryBlue;

  const trendBg =
    forecast?.trend === 'Improving'
      ? Colors.aqiGoodSoft
      : forecast?.trend === 'Worsening'
      ? Colors.aqiVeryPoorSoft
      : Colors.primaryBlueSoft;

  const trendIcon: AppIconName =
    forecast?.trend === 'Improving'
      ? 'trending-down'
      : forecast?.trend === 'Worsening'
      ? 'trending-up'
      : 'minus';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => refreshAll(true)}
            tintColor={Colors.primaryBlue}
            colors={[Colors.primaryBlue]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>24-Hour PM2.5 Forecast</Text>
          <Text style={styles.subtitle}>
            {forecast?.station_name || selectedLocation} • From {selectedDate}{' '}
            {String(selectedHour).padStart(2, '0')}:00
          </Text>
        </View>

        {!forecast && loading ? (
          <>
            <View style={styles.card}>
              <SkeletonBox width="50%" height={16} borderRadius={8} />
              <SkeletonBox width="80%" height={12} borderRadius={6} style={{ marginTop: 8 }} />
              <View style={[styles.statsRow, { marginTop: 14 }]}>
                <SkeletonBox width="31%" height={68} borderRadius={14} />
                <SkeletonBox width="31%" height={68} borderRadius={14} />
                <SkeletonBox width="31%" height={68} borderRadius={14} />
              </View>
            </View>
            <View style={styles.card}>
              <SkeletonBox width="60%" height={16} borderRadius={8} />
              <SkeletonBox width="100%" height={135} borderRadius={14} style={{ marginTop: 12 }} />
            </View>
          </>
        ) : forecast ? (
          <>
            {/* Trend & Summary Card */}
            <View style={styles.card}>
              <View style={styles.trendTop}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={styles.cardTitle}>Predicted Trajectory</Text>
                  <Text style={styles.trendDesc}>{forecast.trend_desc}</Text>
                </View>

                <View style={[styles.trendPill, { backgroundColor: trendBg }]}>
                  <AppIcon name={trendIcon} size={15} color={trendColor} />
                  <Text style={[styles.trendText, { color: trendColor }]}>
                    {forecast.trend}
                  </Text>
                </View>
              </View>

              {/* Min / Avg / Max Metrics */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Min (24h)</Text>
                  <Text style={styles.statVal}>{forecast.min_24h_predicted.toFixed(1)}</Text>
                  <Text style={styles.statUnit}>µg/m³</Text>
                </View>
                <View style={[styles.statBox, styles.statBoxHighlight]}>
                  <Text style={styles.statLabel}>Average</Text>
                  <Text style={[styles.statVal, { color: Colors.primaryBlue }]}>
                    {forecast.mean_24h_predicted.toFixed(1)}
                  </Text>
                  <Text style={styles.statUnit}>µg/m³</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Peak (24h)</Text>
                  <Text style={styles.statVal}>{forecast.max_24h_predicted.toFixed(1)}</Text>
                  <Text style={styles.statUnit}>µg/m³</Text>
                </View>
              </View>
            </View>

            {/* Animated 24-Hour Hourly Forecast Chart */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Hourly Horizon (+1h to +24h)</Text>
              <Text style={styles.cardSub}>
                Bars show AI-predicted PM2.5; dots indicate actual observed readings where available
              </Text>

              <ForecastChart
                items={forecast.hourly_forecast}
                maxBars={24}
                showActualComparison={true}
                reduceMotion={reduceMotion}
              />
            </View>

            {/* Prediction vs Actual Evaluation Metrics */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Forecast Accuracy Evaluation</Text>
              {forecast.evaluation.has_ground_truth ? (
                <>
                  <Text style={styles.cardSub}>
                    Evaluated against {forecast.evaluation.actuals_count} subsequent observed hours in archive
                  </Text>
                  <View style={styles.evalRow}>
                    <View style={styles.evalBox}>
                      <Text style={styles.evalLabel}>MAE vs Actual</Text>
                      <Text style={styles.evalValue}>
                        {forecast.evaluation.mae_vs_actual !== null
                          ? `${forecast.evaluation.mae_vs_actual.toFixed(2)} µg/m³`
                          : '--'}
                      </Text>
                    </View>
                    <View style={styles.evalBox}>
                      <Text style={styles.evalLabel}>RMSE vs Actual</Text>
                      <Text style={styles.evalValue}>
                        {forecast.evaluation.rmse_vs_actual !== null
                          ? `${forecast.evaluation.rmse_vs_actual.toFixed(2)} µg/m³`
                          : '--'}
                      </Text>
                    </View>
                  </View>
                </>
              ) : (
                <Text style={styles.cardSub}>
                  Selected timestamp is near the end of the historical archive; subsequent ground-truth observations are not available for comparison.
                </Text>
              )}
            </View>
          </>
        ) : (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingText}>Forecast data unavailable for this timestamp.</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => refreshAll(false)}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.mainBg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  subtitle: {
    fontSize: 12.5,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  loadingCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: Colors.secondaryText,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 18,
    marginTop: 12,
  },
  retryText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  trendTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  cardSub: {
    fontSize: 11.5,
    color: Colors.secondaryText,
    marginTop: 3,
    lineHeight: 16,
  },
  trendDesc: {
    fontSize: 12,
    color: Colors.secondaryText,
    marginTop: 3,
    lineHeight: 17,
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 5,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F5F9FF',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  statBoxHighlight: {
    backgroundColor: Colors.primaryBlueSoft,
    borderColor: Colors.primaryBlue + '40',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primaryText,
    marginTop: 2,
  },
  statUnit: {
    fontSize: 10,
    color: Colors.secondaryText,
  },
  evalRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  evalBox: {
    flex: 1,
    backgroundColor: '#F5F9FF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  evalLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
  evalValue: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primaryText,
    marginTop: 3,
  },
});
