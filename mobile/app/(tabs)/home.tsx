import React, { useMemo, useState } from 'react';
import {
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
import { Colors } from '../../constants/colors';
import { useAirGuard } from '../../context/AirGuardContext';
import { AppIcon } from '../../components/AppIcon';
import { getAQIMeta } from '../../utils/aqi';
import { AQICard } from '../../components/AQICard';
import { SectionHeader } from '../../components/SectionHeader';
import { HealthOutdoorGuidance } from '../../components/HealthOutdoorGuidance';
import { StationCard } from '../../components/StationCard';
import { DateHourPickerModal } from '../../components/DateHourPickerModal';
import {
  GuidanceSkeleton,
  HeroAQISkeleton,
  NearbySkeleton,
} from '../../components/SkeletonCard';

export default function HomeScreen() {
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
    hotspots,
    loading,
    refreshing,
    error,
    isOffline,
    lastFetchedAt,
    reduceMotion,
    refreshAll,
  } = useAirGuard();

  const [pickerVisible, setPickerVisible] = useState(false);
  const [showAllNearby, setShowAllNearby] = useState(false);

  const meta = getAQIMeta(airQuality?.aqi?.score, airQuality?.aqi?.category);

  const availableLocations = useMemo(() => {
    if (!locations) return [selectedLocation];
    const list = [
      locations.citywide_option,
      ...locations.localities.map((l) => l.name),
      ...locations.stations.map((s) => s.name || s.display_name),
    ];
    return Array.from(new Set(list.filter(Boolean)));
  }, [locations, selectedLocation]);

  const nearbyStations = useMemo(() => {
    const list = hotspots?.rankings || [];
    return showAllNearby ? list : list.slice(0, 4);
  }, [hotspots, showAllNearby]);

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
        {/* Top Greeting Row */}
        <View style={styles.headerRow}>
          <View style={styles.greetingCol}>
            <Text style={styles.greeting}>Hi, Citizen!</Text>
            <Text style={styles.subGreeting} numberOfLines={1}>
              {airQuality ? meta.shortAdvice : 'Monitoring Hyderabad air quality'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.avatarBtn}
            onPress={() => router.push('/(tabs)/profile')}
            activeOpacity={0.8}
            accessibilityLabel="Open profile"
          >
            <AppIcon name="user" size={18} color={Colors.primaryBlue} />
          </TouchableOpacity>
        </View>

        {/* Compact Date / Location Control Strip */}
        <TouchableOpacity
          style={styles.selectorBar}
          onPress={() => setPickerVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.selectorLeft}>
            <AppIcon name="calendar" size={15} color={Colors.primaryBlue} />
            <Text style={styles.selectorText}>
              {selectedLocation} • {selectedDate} • {String(selectedHour).padStart(2, '0')}:00
            </Text>
          </View>
          <AppIcon name="chevron-down" size={16} color={Colors.secondaryText} />
        </TouchableOpacity>

        {/* Non-blocking Error / Offline Banner with Retry */}
        {(isOffline || error) && (
          <View style={styles.offlineBanner}>
            <AppIcon name="wifi-off" size={16} color={Colors.aqiPoor} />
            <Text style={styles.offlineText} numberOfLines={2}>
              {error || 'Offline or waking up Render server...'}
            </Text>
            <TouchableOpacity
              style={styles.inlineRetryBtn}
              onPress={() => refreshAll(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.inlineRetryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Hero AQI Card (Skeleton while loading, real card once loaded) */}
        {loading && !airQuality ? (
          <HeroAQISkeleton />
        ) : airQuality ? (
          <AQICard
            airQuality={airQuality}
            lastUpdated={lastFetchedAt}
            reduceMotion={reduceMotion}
            isVisible={isFocused}
            onPress={() => router.push('/details')}
          />
        ) : (
          <View style={styles.stateCard}>
            <AppIcon name="chart-line" size={30} color={Colors.primaryBlue} />
            <Text style={styles.stateTitle}>Awaiting Telemetry</Text>
            <Text style={styles.stateSub}>
              Tap Retry above to fetch {selectedLocation} readings.
            </Text>
          </View>
        )}

        {/* Health & Outdoor Guidance Section (Replaces Watchlist) */}
        {loading && !airQuality ? (
          <GuidanceSkeleton />
        ) : (
          <HealthOutdoorGuidance
            aqi={airQuality?.aqi?.score}
            category={airQuality?.aqi?.category}
            locationName={airQuality?.requested_location || selectedLocation}
          />
        )}

        {/* Nearby Stations Section */}
        <SectionHeader
          title="Nearby"
          actionText={showAllNearby ? 'Show less' : 'See all'}
          onPressAction={() => setShowAllNearby((v) => !v)}
        />

        {loading && !hotspots ? (
          <NearbySkeleton />
        ) : (
          <View style={styles.nearbyCard}>
            <View style={styles.nearbyHeader}>
              <Text style={styles.colLabel}>Station</Text>
              <Text style={styles.colLabel}>AQI</Text>
            </View>

            {nearbyStations.length > 0 ? (
              nearbyStations.map((st) => (
                <StationCard
                  key={st.station_name}
                  station={st}
                  selected={st.station_name === airQuality?.resolved_station}
                  onPress={() => {
                    setSelectedLocation(st.station_name);
                    router.push('/details');
                  }}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>No station rankings available for this hour.</Text>
            )}
          </View>
        )}

        <View style={{ height: 24 }} />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  greetingCol: {
    flex: 1,
    marginRight: 12,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  subGreeting: {
    fontSize: 12.5,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  selectorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 14,
  },
  selectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  selectorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.primaryText,
  },
  stateCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
  },
  stateTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.primaryText,
    marginTop: 10,
  },
  stateSub: {
    fontSize: 12.5,
    color: Colors.secondaryText,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.aqiPoorSoft,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 8,
  },
  offlineText: {
    fontSize: 12,
    color: Colors.primaryText,
    fontWeight: '600',
    flex: 1,
  },
  inlineRetryBtn: {
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  inlineRetryText: {
    color: Colors.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  nearbyCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  nearbyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  colLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.secondaryText,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 12.5,
    color: Colors.secondaryText,
    paddingVertical: 14,
  },
});
