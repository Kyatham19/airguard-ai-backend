import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { ApiService } from '../../services/api';
import { ControlBar } from '../../components/ControlBar';
import { AQIBanner } from '../../components/AQIBanner';
import { PollutantGrid } from '../../components/PollutantGrid';
import { ForecastCard } from '../../components/ForecastCard';
import { HealthGuidance } from '../../components/HealthGuidance';
import {
  AirQualityResponse,
  ForecastResponse,
  RecommendationsResponse,
  HotspotsResponse,
  LocationsResponse,
} from '../../types/api';

export default function CitizenPortalScreen() {
  const router = useRouter();

  // Selection states
  const [selectedDate, setSelectedDate] = useState('2026-11-28');
  const [selectedHour, setSelectedHour] = useState(12);
  const [selectedLocation, setSelectedLocation] = useState('All Hyderabad');
  const [availableLocations, setAvailableLocations] = useState<string[]>(['All Hyderabad']);

  // Data states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [airQuality, setAirQuality] = useState<AirQualityResponse | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationsResponse | null>(null);
  const [hotspots, setHotspots] = useState<HotspotsResponse | null>(null);

  // Fetch initial location list
  useEffect(() => {
    async function loadLocations() {
      try {
        const locRes: LocationsResponse = await ApiService.getLocations();
        const list = [
          locRes.citywide_option,
          ...locRes.localities.map((l) => l.name),
          ...locRes.stations.map((s) => s.name || s.display_name),
        ];
        // Unique non-empty values
        const unique = Array.from(new Set(list.filter(Boolean)));
        setAvailableLocations(unique);
      } catch (e) {
        console.error('Failed to load locations', e);
      }
    }
    loadLocations();
  }, []);

  const loadData = useCallback(async () => {
    try {
      setError(null);

      const [aqRes, fcRes, recRes, hsRes] = await Promise.all([
        ApiService.getAirQuality(selectedDate, selectedHour, selectedLocation),
        ApiService.getForecast(selectedDate, selectedHour, selectedLocation),
        ApiService.getRecommendations(selectedDate, selectedHour, selectedLocation),
        ApiService.getHotspots(selectedDate, selectedHour),
      ]);

      setAirQuality(aqRes);
      setForecast(fcRes);
      setRecommendations(recRes);
      setHotspots(hsRes);
    } catch (err: any) {
      console.error('Failed to load citizen data:', err);
      setError(err?.message || 'Unable to connect to AirGuard AI server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDate, selectedHour, selectedLocation]);

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Citizen Portal</Text>
          <Text style={styles.headerSubtitle}>
            {selectedLocation} • {selectedDate} {String(selectedHour).padStart(2, '0')}:00
          </Text>
        </View>
        <View style={styles.badgeWrap}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>Monitored</Text>
        </View>
      </View>

      {/* Control Bar: Date, Hour, Location Picker */}
      <ControlBar
        currentDate={selectedDate}
        currentHour={selectedHour}
        currentLocation={selectedLocation}
        onSelectDate={setSelectedDate}
        onSelectHour={setSelectedHour}
        onSelectLocation={setSelectedLocation}
        locationsList={availableLocations}
      />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accentTeal} />
          <Text style={styles.loadingText}>Analyzing air quality...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorTitle}>Connection Issue</Text>
          <Text style={styles.errorMsg}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => {
              setLoading(true);
              loadData();
            }}
          >
            <Text style={styles.retryBtnText}>Retry Connection</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.accentTeal}
              colors={[Colors.accentTeal]}
            />
          }
        >
          {/* Locality Context Note / Nearest Station */}
          {airQuality?.locality_context?.note ? (
            <View style={styles.nearestNotice}>
              <Text style={styles.nearestNoticeIcon}>📍</Text>
              <Text style={styles.nearestNoticeText}>
                {airQuality.locality_context.note}
              </Text>
            </View>
          ) : null}

          {/* Hero AQI Card */}
          {airQuality && (
            <AQIBanner
              aqi={airQuality.aqi}
              locationName={airQuality.requested_location}
              timestampDisplay={airQuality.timestamp_display}
              isAuthority={false}
            />
          )}

          {/* Health & Lifestyle Recommendations */}
          {recommendations?.citizen_health_guidance && recommendations.citizen_health_guidance.length > 0 && (
            <HealthGuidance guidance={recommendations.citizen_health_guidance} />
          )}

          {/* 24-Hour PM2.5 Forecast */}
          {forecast && <ForecastCard forecast={forecast} isAuthority={false} />}

          {/* Six Monitored Pollutants */}
          {airQuality && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Current Monitored Pollutants</Text>
              <Text style={styles.sectionSub}>Concentrations recorded at station</Text>
              <PollutantGrid
                pollutants={airQuality.pollutants.instantaneous}
                subIndices={airQuality.aqi.sub_indices}
                isAuthority={false}
              />
            </View>
          )}

          {/* Citywide Clean & Hotspot Overview */}
          {hotspots && hotspots.rankings && hotspots.rankings.length > 0 && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}>🗺️</Text>
                <View>
                  <Text style={styles.sectionTitle}>Hyderabad Monitored Areas</Text>
                  <Text style={styles.sectionSub}>Highest vs cleanest monitored stations</Text>
                </View>
              </View>

              <View style={styles.spotsRow}>
                <View
                  style={[
                    styles.spotBadge,
                    {
                      borderColor: Colors.aqiSevere + '40',
                      backgroundColor: Colors.aqiSevereBg || '#450A0A',
                    },
                  ]}
                >
                  <Text style={styles.spotBadgeLabel}>🚨 Top Hotspot</Text>
                  <Text style={styles.spotBadgeName} numberOfLines={1}>
                    {hotspots.rankings[0].station_name}
                  </Text>
                  <Text style={[styles.spotBadgeAqi, { color: hotspots.rankings[0].category_color }]}>
                    AQI {hotspots.rankings[0].aqi ?? '--'} • {hotspots.rankings[0].category}
                  </Text>
                </View>

                {hotspots.rankings.length > 1 && (
                  <View
                    style={[
                      styles.spotBadge,
                      {
                        borderColor: Colors.aqiGood + '40',
                        backgroundColor: Colors.aqiGoodBg || '#064E3B',
                      },
                    ]}
                  >
                    <Text style={styles.spotBadgeLabel}>🌿 Cleaner Station</Text>
                    <Text style={styles.spotBadgeName} numberOfLines={1}>
                      {hotspots.rankings[hotspots.rankings.length - 1].station_name}
                    </Text>
                    <Text
                      style={[
                        styles.spotBadgeAqi,
                        { color: hotspots.rankings[hotspots.rankings.length - 1].category_color },
                      ]}
                    >
                      AQI {hotspots.rankings[hotspots.rankings.length - 1].aqi ?? '--'} •{' '}
                      {hotspots.rankings[hotspots.rankings.length - 1].category}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Historical Data & Methodology Disclaimer */}
          <View style={styles.methodologyBox}>
            <Text style={styles.methodologyTitle}>ℹ️ About the Data</Text>
            <Text style={styles.methodologyText}>
              • Historical data reflects continuous ambient air quality monitoring (Nov 2025 – Nov 2026).{'\n'}
              • AQI calculated according to official Central Pollution Control Board (CPCB) methodology.{'\n'}
              • CAAQMS measurements represent ambient community monitoring stations and do not substitute for certified clinical advice.
            </Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
    backgroundColor: Colors.card,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 26,
    color: Colors.textPrimary,
    lineHeight: 28,
  },
  headerTitleWrap: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accentTeal,
    marginRight: 6,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.accentTeal,
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  errorMsg: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: Colors.accentTeal,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  nearestNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  nearestNoticeIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  nearestNoticeText: {
    fontSize: 12,
    color: Colors.textSecondary,
    flex: 1,
  },
  sectionCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sectionSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
    marginBottom: 10,
  },
  spotsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  spotBadge: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  spotBadgeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  spotBadgeName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  spotBadgeAqi: {
    fontSize: 12,
    fontWeight: '600',
  },
  methodologyBox: {
    backgroundColor: Colors.card,
    padding: 14,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accentTeal,
    marginTop: 4,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  methodologyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  methodologyText: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
