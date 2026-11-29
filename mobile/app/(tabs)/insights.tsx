import React, { useState } from 'react';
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
import { AppIcon } from '../../components/AppIcon';
import { SpikeAlertCard } from '../../components/SpikeAlertCard';
import { HealthAdvisoryCard } from '../../components/HealthAdvisoryCard';
import { SimulatorModal } from '../../components/SimulatorModal';

export default function InsightsScreen() {
  const {
    selectedDate,
    selectedHour,
    selectedLocation,
    portalMode,
    sourceAnalysis,
    recommendations,
    spikes,
    refreshing,
    reduceMotion,
    refreshAll,
  } = useAirGuard();

  const [simVisible, setSimVisible] = useState(false);

  const authorityActions = recommendations?.authority_mitigation_actions;
  const allActions = [
    ...(authorityActions?.regulatory_and_municipal || []),
    ...(authorityActions?.traffic_management || []),
    ...(authorityActions?.industrial_surveillance || []),
  ];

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
          <Text style={styles.title}>AI Pollution Insights</Text>
          <Text style={styles.subtitle}>
            {selectedLocation} • {portalMode === 'authority' ? 'Authority Mode' : 'Citizen Mode'}
          </Text>
        </View>

        {/* Spike & Anomaly Alerts */}
        {spikes?.spikes && spikes.spikes.length > 0 && (
          <SpikeAlertCard spikes={spikes.spikes} reduceMotion={reduceMotion} />
        )}

        {/* Probable Pollution Source Analysis */}
        {sourceAnalysis && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconPill}>
                <AppIcon name="microscope" size={18} color={Colors.primaryBlue} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Probable Contributing Sources</Text>
                <Text style={styles.cardSub}>
                  PM2.5/PM10 ratio: {sourceAnalysis.coarse_fine_ratio.toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.noticeBox}>
              <AppIcon name="info" size={16} color={Colors.aqiPoor} />
              <Text style={styles.noticeText}>
                Diagnostic screening based on pollutant ratios & station zoning. Not a confirmed chemical source apportionment study.
              </Text>
            </View>

            {sourceAnalysis.dominant_contributors.map((src, idx) => {
              const confColor =
                src.confidence === 'High'
                  ? Colors.aqiVeryPoor
                  : src.confidence === 'Moderate'
                  ? Colors.aqiPoor
                  : Colors.primaryBlue;

              return (
                <View key={idx} style={styles.sourceItem}>
                  <View style={styles.sourceTop}>
                    <Text style={styles.sourceName}>{src.source}</Text>
                    <View style={[styles.confBadge, { backgroundColor: confColor + '18' }]}>
                      <Text style={[styles.confText, { color: confColor }]}>
                        {src.confidence}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.evidenceText}>
                    Evidence:{' '}
                    {Array.isArray(src.evidence) ? src.evidence.join('; ') : src.evidence}
                  </Text>
                  {src.mechanism ? (
                    <Text style={styles.mechText}>{src.mechanism}</Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {/* Health Recommendations */}
        {recommendations?.citizen_health_guidance && (
          <HealthAdvisoryCard
            guidance={recommendations.citizen_health_guidance}
            title="Health Recommendations"
          />
        )}

        {/* Mitigation Suggestions */}
        {allActions.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recommended Mitigation Actions</Text>
            <Text style={[styles.cardSub, { marginBottom: 10 }]}>
              Targeted municipal & air-quality control measures
            </Text>
            {allActions.slice(0, 6).map((act, i) => (
              <View key={i} style={styles.actionRow}>
                <AppIcon name="check-circle" size={16} color={Colors.primaryBlue} />
                <Text style={styles.actionText}>{act}</Text>
              </View>
            ))}

            <TouchableOpacity
              style={styles.simBtn}
              onPress={() => setSimVisible(true)}
              activeOpacity={0.85}
            >
              <AppIcon name="sliders" size={17} color={Colors.white} />
              <Text style={styles.simBtnText}>Open What-If Policy Simulator</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <SimulatorModal
        visible={simVisible}
        onClose={() => setSimVisible(false)}
        currentDate={selectedDate}
        currentHour={selectedHour}
        currentLocation={selectedLocation}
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primaryBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  cardSub: {
    fontSize: 11.5,
    color: Colors.secondaryText,
    marginTop: 1,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.aqiModerateSoft,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  noticeText: {
    flex: 1,
    fontSize: 11,
    color: Colors.primaryText,
    lineHeight: 16,
  },
  sourceItem: {
    backgroundColor: '#F5F9FF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sourceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sourceName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primaryText,
    flex: 1,
    marginRight: 8,
  },
  confBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  confText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  evidenceText: {
    fontSize: 12,
    color: Colors.secondaryText,
    lineHeight: 17,
  },
  mechText: {
    fontSize: 11,
    color: Colors.mutedText,
    fontStyle: 'italic',
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  actionText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.primaryText,
    lineHeight: 17,
  },
  simBtn: {
    backgroundColor: Colors.primaryBlue,
    borderRadius: 20,
    paddingVertical: 12,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  simBtnText: {
    color: Colors.white,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
