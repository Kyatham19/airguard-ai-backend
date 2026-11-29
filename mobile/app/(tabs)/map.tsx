import React, { useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Colors } from '../../constants/colors';
import { useAirGuard } from '../../context/AirGuardContext';
import { AppIcon } from '../../components/AppIcon';
import { StationMap } from '../../components/StationMap';
import { AQICategoryBadge } from '../../components/AQICategoryBadge';
import { PollutantCard } from '../../components/PollutantCard';
import { StationCard } from '../../components/StationCard';
import { SectionHeader } from '../../components/SectionHeader';

export default function MapScreen() {
  const router = useRouter();
  const {
    airQuality,
    hotspots,
    locations,
    selectedLocation,
    setSelectedLocation,
    refreshing,
    reduceMotion,
    refreshAll,
  } = useAirGuard();

  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locating, setLocating] = useState(false);

  const stations = hotspots?.rankings || [];

  const activeStation = useMemo(() => {
    const target = airQuality?.resolved_station || selectedLocation;
    return (
      stations.find((s) => s.station_name === target) ||
      stations[0] ||
      null
    );
  }, [stations, airQuality, selectedLocation]);

  const handleLocateMe = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Location permission is needed to show your current position on the Hyderabad map.'
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserCoords({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch {
      Alert.alert(
        'Location Unavailable',
        'Could not retrieve your GPS coordinates. Please check device location settings.'
      );
    } finally {
      setLocating(false);
    }
  };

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
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Hyderabad Air Map</Text>
            <Text style={styles.subtitle}>
              {stations.length} CPCB/TSPCB monitoring stations
            </Text>
          </View>
          {locating && <Text style={styles.locatingTag}>Locating...</Text>}
        </View>

        {/* Interactive Station Map */}
        <StationMap
          stations={stations}
          selectedStationName={activeStation?.station_name}
          onSelectStation={(name) => setSelectedLocation(name)}
          userLocation={userCoords}
          localities={locations?.localities || []}
          onPressLocate={handleLocateMe}
        />

        {/* Selected Station Detail Card */}
        {activeStation && (
          <View style={styles.detailCard}>
            <View style={styles.detailTop}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.stationTitle}>{activeStation.station_name}</Text>
                <Text style={styles.stationMeta}>
                  {activeStation.zone} • {activeStation.area_type}
                </Text>
              </View>
              <View style={styles.aqiPillWrap}>
                <Text style={styles.aqiVal}>
                  {activeStation.aqi !== null && activeStation.aqi !== undefined
                    ? Math.round(activeStation.aqi)
                    : '--'}
                </Text>
                <AQICategoryBadge
                  aqi={activeStation.aqi}
                  category={activeStation.category}
                  compact
                  reduceMotion={reduceMotion}
                />
              </View>
            </View>

            <View style={styles.pollutantRow}>
              <PollutantCard label="PM2.5" value={activeStation.pm25} unit="µg/m³" />
              <PollutantCard label="PM10" value={activeStation.pm10} unit="µg/m³" />
              <PollutantCard label="NO₂" value={activeStation.no2} unit="µg/m³" />
            </View>
            <View style={[styles.pollutantRow, { marginTop: 8 }]}>
              <PollutantCard label="SO₂" value={activeStation.so2} unit="µg/m³" />
              <PollutantCard label="CO" value={activeStation.co} unit="mg/m³" />
              <PollutantCard label="O₃" value={activeStation.o3} unit="µg/m³" />
            </View>

            <TouchableOpacity
              style={styles.detailsBtn}
              onPress={() => router.push('/details')}
              activeOpacity={0.85}
            >
              <Text style={styles.detailsBtnText}>View Full Station Details</Text>
              <AppIcon name="arrow-right" size={16} color={Colors.white} />
            </TouchableOpacity>
          </View>
        )}

        {/* Compact Station List */}
        <SectionHeader title="All Monitored Stations" />
        <View style={styles.listCard}>
          {stations.length > 0 ? (
            stations.map((st) => (
              <StationCard
                key={st.station_name}
                station={st}
                selected={st.station_name === activeStation?.station_name}
                onPress={() => setSelectedLocation(st.station_name)}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>No station data available for this timestamp.</Text>
          )}
        </View>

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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
  locatingTag: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryBlue,
  },
  detailCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 18,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  detailTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stationTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  stationMeta: {
    fontSize: 11.5,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  aqiPillWrap: {
    alignItems: 'flex-end',
    gap: 4,
  },
  aqiVal: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  pollutantRow: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsBtn: {
    backgroundColor: Colors.primaryBlue,
    borderRadius: 20,
    paddingVertical: 12,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  detailsBtnText: {
    color: Colors.white,
    fontSize: 13.5,
    fontWeight: '700',
  },
  listCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 12.5,
    color: Colors.secondaryText,
    paddingVertical: 14,
  },
});
