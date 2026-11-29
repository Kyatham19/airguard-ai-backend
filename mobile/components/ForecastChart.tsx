import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Colors } from '../constants/colors';
import { HourlyForecastItem } from '../types/api';
import { getAQIMeta } from '../utils/aqi';

interface ForecastChartProps {
  items: HourlyForecastItem[];
  maxBars?: number;
  showActualComparison?: boolean;
  reduceMotion?: boolean;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({
  items,
  maxBars = 12,
  showActualComparison = false,
  reduceMotion = false,
}) => {
  const slice = items.slice(0, maxBars);
  const animVal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      animVal.setValue(1);
      return;
    }
    animVal.setValue(0);
    const anim = Animated.timing(animVal, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [items, reduceMotion, animVal]);

  if (!slice.length) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>No forecast horizon available for this timestamp.</Text>
      </View>
    );
  }

  const maxVal = Math.max(
    100,
    ...slice.map((i) => Math.max(i.predicted_pm25 || 0, i.actual_pm25 || 0))
  );
  const chartHeight = 112;

  return (
    <View>
      <View style={styles.chartRow}>
        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          <Text style={styles.yLabel}>{Math.round(maxVal)}</Text>
          <Text style={styles.yLabel}>{Math.round(maxVal / 2)}</Text>
          <Text style={styles.yLabel}>0</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.barsContainer}
        >
          {slice.map((item, idx) => {
            const predRatio = Math.max(0.08, Math.min(1, item.predicted_pm25 / maxVal));
            const actualRatio =
              showActualComparison && item.has_actual && item.actual_pm25 !== null
                ? Math.max(0.08, Math.min(1, item.actual_pm25 / maxVal))
                : null;

            const meta = getAQIMeta(undefined, item.predicted_category);
            const barHeight = animVal.interpolate({
              inputRange: [0, 1],
              outputRange: [4, predRatio * chartHeight],
            });

            return (
              <View key={`${item.horizon}-${idx}`} style={styles.barCol}>
                <Text style={styles.topVal}>{Math.round(item.predicted_pm25)}</Text>
                <View style={[styles.barTrack, { height: chartHeight }]}>
                  <Animated.View
                    style={[
                      styles.pillBar,
                      {
                        height: barHeight,
                        backgroundColor: meta.color,
                      },
                    ]}
                  />
                  {actualRatio !== null && (
                    <View
                      style={[
                        styles.actualDot,
                        { bottom: Math.max(2, actualRatio * chartHeight - 4) },
                      ]}
                    />
                  )}
                </View>
                <Text style={styles.timeLabel}>{item.horizon}</Text>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: Colors.primaryBlue }]} />
          <Text style={styles.legendText}>Predicted PM2.5 (µg/m³)</Text>
        </View>
        {showActualComparison && (
          <View style={styles.legendItem}>
            <View style={styles.actualDotLegend} />
            <Text style={styles.legendText}>Observed (Actual)</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  yAxis: {
    height: 112,
    justifyContent: 'space-between',
    marginRight: 8,
    marginBottom: 20,
  },
  yLabel: {
    fontSize: 10,
    color: Colors.secondaryText,
    fontWeight: '600',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingRight: 8,
    gap: 10,
  },
  barCol: {
    alignItems: 'center',
    width: 26,
  },
  topVal: {
    fontSize: 9.5,
    fontWeight: '700',
    color: Colors.primaryText,
    marginBottom: 4,
  },
  barTrack: {
    width: 12,
    backgroundColor: '#EDF4FC',
    borderRadius: 999,
    justifyContent: 'flex-end',
    overflow: 'visible',
    position: 'relative',
  },
  pillBar: {
    width: 12,
    borderRadius: 999,
  },
  actualDot: {
    position: 'absolute',
    left: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryText,
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  timeLabel: {
    fontSize: 9.5,
    color: Colors.secondaryText,
    marginTop: 5,
    fontWeight: '600',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  actualDotLegend: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryText,
    marginRight: 6,
  },
  legendText: {
    fontSize: 11,
    color: Colors.secondaryText,
    fontWeight: '600',
  },
  emptyBox: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: Colors.secondaryText,
  },
});
