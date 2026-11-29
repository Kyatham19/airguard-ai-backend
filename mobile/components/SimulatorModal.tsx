import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Modal, ScrollView } from 'react-native';
import { ApiService } from '../services/api';
import { SimulationResponse } from '../types/api';
import { Colors } from '../constants/colors';

interface SimulatorProps {
  currentDate: string;
  currentHour: number;
  currentLocation: string;
  visible?: boolean;
  onClose?: () => void;
}

export const SimulatorModal: React.FC<SimulatorProps> = ({
  currentDate,
  currentHour,
  currentLocation,
  visible,
  onClose,
}) => {
  const [trafficPct, setTrafficPct] = useState(25);
  const [dustPct, setDustPct] = useState(30);
  const [indPct, setIndPct] = useState(15);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResponse | null>(null);

  const handleRunSimulation = async () => {
    try {
      setLoading(true);
      const res = await ApiService.simulateMitigation({
        date: currentDate,
        hour: currentHour,
        location: currentLocation,
        traffic_reduction_pct: trafficPct,
        dust_suppression_pct: dustPct,
        industrial_abatement_pct: indPct,
      });
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>🎛️ What-If Policy Mitigation Simulator</Text>
          <Text style={styles.subtitle}>
            Explore hypothetical air quality improvements under municipal policy interventions
          </Text>
        </View>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Sliders / Levers */}
      <View style={styles.leverBox}>
        <View style={styles.leverHeader}>
          <Text style={styles.leverName}>Vehicular Traffic Volume & Fleet Cut</Text>
          <Text style={styles.leverVal}>{trafficPct}%</Text>
        </View>
        <View style={styles.btnRow}>
          {[0, 15, 25, 40, 50].map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.stepBtn, trafficPct === v && styles.stepBtnActive]}
              onPress={() => setTrafficPct(v)}
            >
              <Text style={[styles.stepBtnText, trafficPct === v && styles.stepBtnTextActive]}>
                {v}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.leverBox}>
        <View style={styles.leverHeader}>
          <Text style={styles.leverName}>Construction & Road Dust Suppression</Text>
          <Text style={styles.leverVal}>{dustPct}%</Text>
        </View>
        <View style={styles.btnRow}>
          {[0, 20, 30, 45, 60].map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.stepBtn, dustPct === v && styles.stepBtnActive]}
              onPress={() => setDustPct(v)}
            >
              <Text style={[styles.stepBtnText, dustPct === v && styles.stepBtnTextActive]}>
                {v}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.leverBox}>
        <View style={styles.leverHeader}>
          <Text style={styles.leverName}>Industrial Stack Scrubbing & Clean Fuel</Text>
          <Text style={styles.leverVal}>{indPct}%</Text>
        </View>
        <View style={styles.btnRow}>
          {[0, 10, 20, 35, 50].map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.stepBtn, indPct === v && styles.stepBtnActive]}
              onPress={() => setIndPct(v)}
            >
              <Text style={[styles.stepBtnText, indPct === v && styles.stepBtnTextActive]}>
                {v}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={styles.runBtn}
        onPress={handleRunSimulation}
        activeOpacity={0.8}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.runBtnText}>Run Scenario Projection</Text>
        )}
      </TouchableOpacity>

      {/* Results View */}
      {result ? (
        <View style={styles.resultBox}>
          <View style={styles.resultTopRow}>
            <View>
              <Text style={styles.resLabel}>Baseline AQI</Text>
              <Text style={styles.baseVal}>{result.baseline.aqi}</Text>
              <Text style={styles.catText}>{result.baseline.category}</Text>
            </View>

            <View style={styles.arrowBox}>
              <Text style={styles.arrowText}>➔</Text>
              <Text style={styles.deltaAqiText}>
                -{result.impact.aqi_reduction} pts
              </Text>
            </View>

            <View>
              <Text style={styles.resLabel}>Simulated AQI</Text>
              <Text style={[styles.simVal, { color: result.simulated.category_color }]}>
                {result.simulated.aqi}
              </Text>
              <Text style={[styles.catText, { color: result.simulated.category_color, fontWeight: '700' }]}>
                {result.simulated.category}
              </Text>
            </View>
          </View>

          <View style={styles.pollutantDeltas}>
            <Text style={styles.deltaItem}>
              PM2.5: -{result.impact.pm25_reduction.toFixed(1)} µg/m³
            </Text>
            <Text style={styles.deltaItem}>
              PM10: -{result.impact.pm10_reduction.toFixed(1)} µg/m³
            </Text>
          </View>

          {result.impact.category_improved ? (
            <View style={styles.improveBadge}>
              <Text style={styles.improveText}>
                🎉 Scenario projects improvement to {result.simulated.category} category!
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.disclaimerText}>
        ⚠️ SCENARIO NOTICE: This what-if model provides exploratory sensitivity projections based on empirical stoichiometric ratios. It is NOT a validated causal chemical transport or micro-scale dispersion simulation.
      </Text>
    </View>
  );

  if (visible !== undefined) {
    return (
      <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
        <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
          {content}
        </ScrollView>
      </Modal>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  modalScroll: {
    flex: 1,
    backgroundColor: Colors.mainBg,
  },
  modalContent: {
    padding: 16,
    paddingTop: 48,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondaryBg,
  },
  closeBtnText: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: '700',
  },
  container: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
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
    marginBottom: 14,
    marginTop: 2,
  },
  leverBox: {
    marginBottom: 12,
  },
  leverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  leverName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  leverVal: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.accentTeal,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  stepBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepBtnActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  stepBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  stepBtnTextActive: {
    color: '#FFFFFF',
  },
  runBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  runBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  resultBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  resultTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  resLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  baseVal: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  simVal: {
    fontSize: 26,
    fontWeight: '800',
  },
  catText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  arrowBox: {
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 20,
    color: Colors.accentTeal,
  },
  deltaAqiText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#10B981',
    marginTop: 2,
  },
  pollutantDeltas: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
    marginTop: 10,
  },
  deltaItem: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  improveBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  improveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  disclaimerText: {
    fontSize: 9,
    color: Colors.textMuted,
    fontStyle: 'italic',
    lineHeight: 13,
  },
});
