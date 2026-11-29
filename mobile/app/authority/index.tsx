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
import { HotspotList } from '../../components/HotspotList';
import { SpikeAlertCard } from '../../components/SpikeAlertCard';
import { StationMap } from '../../components/StationMap';
import { SimulatorModal } from '../../components/SimulatorModal';
import {
  AirQualityResponse,
  ForecastResponse,
  RecommendationsResponse,
  HotspotsResponse,
  LocationsResponse,
  SourceAnalysisResponse,
  SpikesResponse,
} from '../../types/api';

export default function AuthorityPortalScreen() {
  const router = useRouter();

  // Selection states
  const [selectedDate, setSelectedDate] = useState('2026-11-28');
  const [selectedHour, setSelectedHour] = useState(12);
  const [selectedLocation, setSelectedLocation] = useState('All Hyderabad');
  const [availableLocations, setAvailableLocations] = useState<string[]>(['All Hyderabad']);

  // Simulator modal visibility
  const [simulatorVisible, setSimulatorVisible] = useState(false);

  // Data states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [airQuality, setAirQuality] = useState<AirQualityResponse | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationsResponse | null>(null);
  const [hotspots, setHotspots] = useState<HotspotsResponse | null>(null);
  const [sourceAnalysis, setSourceAnalysis] = useState<SourceAnalysisResponse | null>(null);
  const [spikes, setSpikes] = useState<SpikesResponse | null>(null);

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

      const [aqRes, fcRes, recRes, hsRes, saRes, spRes] = await Promise.all([
        ApiService.getAirQuality(selectedDate, selectedHour, selectedLocation),
        ApiService.getForecast(selectedDate, selectedHour, selectedLocation),
        ApiService.getRecommendations(selectedDate, selectedHour, selectedLocation),
        ApiService.getHotspots(selectedDate, selectedHour),
        ApiService.getSourceAnalysis(selectedDate, selectedHour, selectedLocation),
        ApiService.getSpikes(selectedDate, selectedHour),
      ]);

      setAirQuality(aqRes);
      setForecast(fcRes);
      setRecommendations(recRes);
      setHotspots(hsRes);
      setSourceAnalysis(saRes);
      setSpikes(spRes);
    } catch (err: any) {
      console.error('Failed to load authority data:', err);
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

  const handleStationSelect = (stationName: string) => {
    setSelectedLocation(stationName);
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
          <Text style={styles.headerTitle}>Authority Command Center</Text>
          <Text style={styles.headerSubtitle}>
            {selectedLocation} • {selectedDate} {String(selectedHour).padStart(2, '0')}:00
          </Text>
        </View>
        <TouchableOpacity
          style={styles.simHeaderBtn}
          onPress={() => setSimulatorVisible(true)}
        >
          <Text style={styles.simHeaderBtnIcon}>🧪</Text>
          <Text style={styles.simHeaderBtnText}>Simulator</Text>
        </TouchableOpacity>
      </View>

      {/* Date, Hour, Location Control Bar */}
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
          <Text style={styles.loadingText}>Fetching CAAQMS telemetry & intelligence...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorTitle}>Server Communication Error</Text>
          <Text style={styles.errorMsg}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => {
              setLoading(true);
              loadData();
            }}
          >
            <Text style={styles.retryBtnText}>Retry Analysis</Text>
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
          {/* Episodic Surge & Spike Detection Banner */}
          {spikes?.spikes && spikes.spikes.length > 0 && (
            <SpikeAlertCard spikes={spikes.spikes} />
          )}

          {/* Air Quality Overview Banner */}
          {airQuality && (
            <AQIBanner
              aqi={airQuality.aqi}
              locationName={airQuality.requested_location}
              timestampDisplay={airQuality.timestamp_display}
              isAuthority={true}
            />
          )}

          {/* Interactive Geographic Station Map */}
          {hotspots?.rankings && hotspots.rankings.length > 0 && (
            <StationMap
              stations={hotspots.rankings}
              selectedStationName={selectedLocation}
              onSelectStation={handleStationSelect}
            />
          )}

          {/* 6 Pollutant Matrix */}
          {airQuality && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Station Sensor Telemetry (Instantaneous)</Text>
              <Text style={styles.sectionSub}>All 6 Continuous Ambient Air Quality Pollutants</Text>
              <PollutantGrid
                pollutants={airQuality.pollutants.instantaneous}
                subIndices={airQuality.aqi.sub_indices}
                isAuthority={true}
              />
            </View>
          )}

          {/* ML 24-Hour Forecast with Evaluation Metrics */}
          {forecast && <ForecastCard forecast={forecast} isAuthority={true} />}

          {/* Probable Source Diagnostics Section */}
          {sourceAnalysis && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}>🔬</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionTitle}>Probable Contributing Sources</Text>
                  <Text style={styles.sectionSub}>
                    Heuristic ratio analysis • PM2.5/PM10 ratio: {sourceAnalysis.coarse_fine_ratio.toFixed(2)}
                  </Text>
                </View>
              </View>

              <View style={styles.diagNotice}>
                <Text style={styles.diagNoticeText}>
                  ⚠️ Diagnostic screening aid based on pollutant ratios (PM2.5/PM10, NO2/SO2) and station zoning. Does NOT constitute a certified Chemical Mass Balance (CMB) source apportionment study.
                </Text>
              </View>

              {sourceAnalysis.dominant_contributors &&
                sourceAnalysis.dominant_contributors.map((src, index) => (
                  <View key={index} style={styles.sourceItem}>
                    <View style={styles.sourceItemHeader}>
                      <Text style={styles.sourceName}>{src.source}</Text>
                      <View
                        style={[
                          styles.confidenceBadge,
                          {
                            backgroundColor:
                              src.confidence === 'High' ? Colors.aqiSevere + '30' : Colors.warning + '30',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.confidenceText,
                            {
                              color: src.confidence === 'High' ? Colors.aqiSevere : Colors.warning,
                            },
                          ]}
                        >
                          {src.confidence} Confidence
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.sourceEvidence}>
                      Evidence: {Array.isArray(src.evidence) ? src.evidence.join('; ') : src.evidence}
                    </Text>
                    {src.mechanism ? (
                      <Text style={styles.mechanismText}>Mechanism: {src.mechanism}</Text>
                    ) : null}
                  </View>
                ))}
            </View>
          )}

          {/* Actionable Authority Interventions */}
          {recommendations?.authority_mitigation_actions && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}>📋</Text>
                <View>
                  <Text style={styles.sectionTitle}>Prioritized Field Interventions</Text>
                  <Text style={styles.sectionSub}>Targeted municipal and regulatory measures</Text>
                </View>
              </View>

              {/* Regulatory & Municipal */}
              {recommendations.authority_mitigation_actions.regulatory_and_municipal?.map((action, idx) => (
                <View key={`reg-${idx}`} style={styles.actionItem}>
                  <Text style={styles.actionBullet}>•</Text>
                  <Text style={styles.actionContent}>{action}</Text>
                </View>
              ))}

              {/* Traffic Management */}
              {recommendations.authority_mitigation_actions.traffic_management?.map((action, idx) => (
                <View key={`traf-${idx}`} style={styles.actionItem}>
                  <Text style={styles.actionBullet}>•</Text>
                  <Text style={styles.actionContent}>{action}</Text>
                </View>
              ))}

              {/* Industrial Surveillance */}
              {recommendations.authority_mitigation_actions.industrial_surveillance?.map((action, idx) => (
                <View key={`ind-${idx}`} style={styles.actionItem}>
                  <Text style={styles.actionBullet}>•</Text>
                  <Text style={styles.actionContent}>{action}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Hotspot Ranking Leaderboard */}
          {hotspots?.rankings && hotspots.rankings.length > 0 && (
            <HotspotList
              hotspots={hotspots.rankings}
              onSelectStation={handleStationSelect}
            />
          )}

          {/* Launch What-If Simulator Button */}
          <TouchableOpacity
            style={styles.openSimCard}
            onPress={() => setSimulatorVisible(true)}
          >
            <View style={styles.openSimLeft}>
              <Text style={styles.openSimIcon}>🧪</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.openSimTitle}>Run What-If Policy Simulator</Text>
                <Text style={styles.openSimSub}>
                  Simulate traffic cuts, dust suppression, or industrial emission caps
                </Text>
              </View>
            </View>
            <Text style={styles.openSimArrow}>→</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {/* What-If Mitigation Simulator Modal */}
      <SimulatorModal
        visible={simulatorVisible}
        onClose={() => setSimulatorVisible(false)}
        currentDate={selectedDate}
        currentHour={selectedHour}
        currentLocation={selectedLocation}
      />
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
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  simHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accentTeal + '20',
    borderWidth: 1,
    borderColor: Colors.accentTeal,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  simHeaderBtnIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  simHeaderBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.accentTeal,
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
  },
  diagNotice: {
    backgroundColor: Colors.surfaceLight,
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  diagNoticeText: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  sourceItem: {
    backgroundColor: Colors.surfaceLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sourceItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sourceName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  confidenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  sourceEvidence: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  mechanismText: {
    fontSize: 11.5,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  actionBullet: {
    fontSize: 14,
    color: Colors.accentTeal,
    marginRight: 8,
    lineHeight: 18,
  },
  actionContent: {
    fontSize: 13,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 18,
  },
  openSimCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.accentTeal + '15',
    borderWidth: 1.5,
    borderColor: Colors.accentTeal + '60',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  openSimLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  openSimIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  openSimTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  openSimSub: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  openSimArrow: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.accentTeal,
  },
});
