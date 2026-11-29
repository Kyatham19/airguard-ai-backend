import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { useAirGuard } from '../context/AirGuardContext';
import { AppIcon } from '../components/AppIcon';
import { getAQIMeta } from '../utils/aqi';
import { AnimatedCitySkyline } from '../components/AnimatedCitySkyline';
import { AQICategoryBadge } from '../components/AQICategoryBadge';
import { PollutantCard } from '../components/PollutantCard';
import { ForecastChart } from '../components/ForecastChart';
import { HealthAdvisoryCard } from '../components/HealthAdvisoryCard';
import { DateHourPickerModal } from '../components/DateHourPickerModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AQIDetailsScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const {
    selectedDate,
    selectedHour,
    selectedLocation,
    setSelectedDate,
    setSelectedHour,
    setSelectedLocation,
    locations,
    airQuality,
    forecast,
    recommendations,
    refreshing,
    lastFetchedAt,
    reduceMotion,
    refreshAll,
  } = useAirGuard();

  const [pickerVisible, setPickerVisible] = useState(false);

  const meta = getAQIMeta(airQuality?.aqi?.score, airQuality?.aqi?.category);
  const inst = airQuality?.pollutants?.instantaneous;
  const pm25 = inst?.['PM2.5'] ?? inst?.PM25 ?? null;

  const availableLocations = useMemo(() => {
    if (!locations) return [selectedLocation];
    const list = [
      locations.citywide_option,
      ...locations.localities.map((l) => l.name),
      ...locations.stations.map((s) => s.name || s.display_name),
    ];
    return Array.from(new Set(list.filter(Boolean)));
  }, [locations, selectedLocation]);

  return (
    <SafeAreaView style={styles.safeArea}>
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
        {/* Hero Card (matches third phone in reference) */}
        <View style={styles.heroCard}>
          {/* Animated Hyderabad Skyline */}
          <View style={styles.skylineWrap}>
            <AnimatedCitySkyline
              width={SCREEN_WIDTH - 32}
              height={176}
              aqiMeta={meta}
              reduceMotion={reduceMotion}
              isVisible={isFocused}
            />

            {/* Top Floating Back & Target Buttons */}
            <TouchableOpacity
              style={[styles.circleBtn, { left: 12 }]}
              onPress={() => router.back()}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
            >
              <AppIcon name="arrow-left" size={18} color={Colors.primaryText} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.circleBtn, { right: 12 }]}
              onPress={() => setPickerVisible(true)}
              activeOpacity={0.8}
              accessibilityLabel="Select location and time"
            >
              <AppIcon name="locate" size={18} color={Colors.primaryText} />
            </TouchableOpacity>

            {/* Overlaid Colored Location Pill */}
            <View style={[styles.locationBanner, { backgroundColor: meta.color }]}>
              <Text style={styles.locationName} numberOfLines={1}>
                {airQuality?.requested_location || selectedLocation}, Hyderabad
              </Text>
              <Text style={styles.stationLine} numberOfLines={1}>
                Station: {airQuality?.resolved_station || 'Monitoring site'}
              </Text>
            </View>
          </View>

          {/* Large AQI Centerpiece Summary */}
          <View style={[styles.aqiSummaryBox, { backgroundColor: meta.softBg }]}>
            <View style={styles.summaryLeft}>
              <AQICategoryBadge
                aqi={airQuality?.aqi?.score}
                category={airQuality?.aqi?.category}
                reduceMotion={reduceMotion}
              />
              <Text style={styles.advisoryHeadline}>{meta.shortAdvice}</Text>
              <Text style={styles.timestampText}>
                {airQuality?.timestamp_display || `${selectedDate} ${selectedHour}:00`}
                {lastFetchedAt ? ` • Synced ${lastFetchedAt}` : ''}
              </Text>
            </View>

            <View style={styles.summaryRight}>
              <Text style={[styles.bigAqiNum, { color: meta.color }]}>
                {airQuality?.aqi?.score !== null && airQuality?.aqi?.score !== undefined
                  ? Math.round(airQuality.aqi.score)
                  : '--'}
              </Text>
              <Text style={styles.bigAqiLabel}>AQI</Text>
            </View>
          </View>
        </View>

        {/* Middle White Card: Pollutant Concentrations (no fabricated weather) */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>
            Air quality in {airQuality?.requested_location || selectedLocation}
          </Text>

          <View style={styles.pm25FeatureRow}>
            <View style={[styles.pm25Box, { backgroundColor: meta.softBg }]}>
              <View style={styles.pm25Top}>
                <Text style={styles.pm25Label}>PM 2.5</Text>
                <AppIcon name="info" size={15} color={meta.color} />
              </View>
              <Text style={styles.pm25BigVal}>
                {pm25 !== null && pm25 !== undefined ? pm25.toFixed(1) : '--'}
                <Text style={styles.pm25Unit}> µg/m³</Text>
              </Text>
            </View>

            <View style={styles.emojiBox}>
              <Text style={styles.emojiChar}>{meta.emoji}</Text>
              <Text style={styles.dominantText} numberOfLines={1}>
                Main: {airQuality?.aqi?.prominent_pollutant || 'PM2.5'}
              </Text>
            </View>
          </View>

          {/* Real Backend Pollutant Matrix */}
          <View style={styles.pollutantGrid}>
            <PollutantCard label="PM10" value={inst?.PM10} unit="µg/m³" subLabel="Coarse dust" />
            <PollutantCard label="NO₂" value={inst?.NO2} unit="µg/m³" subLabel="Traffic exhaust" />
            <PollutantCard label="SO₂" value={inst?.SO2} unit="µg/m³" subLabel="Industrial" />
            <PollutantCard label="CO" value={inst?.CO} unit="mg/m³" subLabel="Combustion" />
            <PollutantCard label="O₃" value={inst?.O3} unit="µg/m³" subLabel="Surface ozone" />
          </View>

          {airQuality?.aqi?.disclaimer ? (
            <Text style={styles.disclaimerText}>{airQuality.aqi.disclaimer}</Text>
          ) : null}
        </View>

        {/* Bottom White Card: Hourly PM2.5 Forecast Chart */}
        {forecast && (
          <View style={styles.card}>
            <View style={styles.chartHeader}>
              <Text style={styles.cardHeading}>24h PM2.5 Outlook</Text>
              <View style={[styles.avgPill, { backgroundColor: meta.softBg }]}>
                <Text style={[styles.avgPillText, { color: meta.color }]}>
                  Avg {forecast.mean_24h_predicted.toFixed(0)} µg/m³
                </Text>
              </View>
            </View>

            <ForecastChart
              items={forecast.hourly_forecast}
              maxBars={12}
              showActualComparison={true}
              reduceMotion={reduceMotion}
            />
          </View>
        )}

        {/* Health Advisory */}
        {recommendations?.citizen_health_guidance && (
          <HealthAdvisoryCard guidance={recommendations.citizen_health_guidance} />
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      <DateHourPickerModal
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        selectedDate={selectedDate}
        selectedHour={selectedHour}
        selectedLocation={selectedLocation}
        locationsList={availableLocations}
        onSelectDate={setSelectedDate}
        onSelectHour={setSelectedHour}
        onSelectLocation={setSelectedLocation}
      />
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
  heroCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  skylineWrap: {
    position: 'relative',
    width: '100%',
    height: 176,
  },
  circleBtn: {
    position: 'absolute',
    top: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  locationBanner: {
    position: 'absolute',
    left: 14,
    bottom: 12,
    maxWidth: '82%',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  locationName: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.white,
  },
  stationLine: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 1,
  },
  aqiSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  summaryLeft: {
    flex: 1,
    marginRight: 12,
  },
  advisoryHeadline: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryText,
    marginTop: 7,
  },
  timestampText: {
    fontSize: 10.5,
    color: Colors.secondaryText,
    marginTop: 4,
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  bigAqiNum: {
    fontSize: 38,
    fontWeight: '800',
    lineHeight: 42,
  },
  bigAqiLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryText,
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
  cardHeading: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.primaryText,
    marginBottom: 12,
  },
  pm25FeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  pm25Box: {
    flex: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pm25Top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pm25Label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  pm25BigVal: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  pm25Unit: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
  emojiBox: {
    flex: 1,
    backgroundColor: '#F5F9FF',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  emojiChar: {
    fontSize: 28,
  },
  dominantText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.secondaryText,
    marginTop: 3,
  },
  pollutantGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  disclaimerText: {
    fontSize: 10.5,
    color: Colors.secondaryText,
    marginTop: 10,
    lineHeight: 15,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  avgPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  avgPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
