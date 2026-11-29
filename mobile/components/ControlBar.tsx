import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Colors } from '../constants/colors';

interface ControlBarProps {
  currentDate: string;
  currentHour: number;
  currentLocation: string;
  onSelectDate: (date: string) => void;
  onSelectHour: (hour: number) => void;
  onSelectLocation: (loc: string) => void;
  locationsList: string[];
}

const HOURS_LIST = Array.from({ length: 24 }, (_, i) => i);

const QUICK_DATES = [
  { label: 'Jan 31, 2026 (Winter Peak)', value: '2026-01-31' },
  { label: 'Jan 15, 2026 (Inversion)', value: '2026-01-15' },
  { label: 'May 10, 2026 (Pre-Monsoon)', value: '2026-05-10' },
  { label: 'Jul 20, 2026 (Monsoon Washout)', value: '2026-07-20' },
  { label: 'Nov 15, 2026 (Autumn Stagnation)', value: '2026-11-15' },
  { label: 'Nov 28, 2026 (Archive Boundary)', value: '2026-11-28' },
];

export const ControlBar: React.FC<ControlBarProps> = ({
  currentDate,
  currentHour,
  currentLocation,
  onSelectDate,
  onSelectHour,
  onSelectLocation,
  locationsList,
}) => {
  const [modalType, setModalType] = useState<'date' | 'hour' | 'loc' | null>(null);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* Location Button */}
        <TouchableOpacity
          style={[styles.btn, styles.locBtn]}
          onPress={() => setModalType('loc')}
          activeOpacity={0.7}
        >
          <Text style={styles.btnLabel}>LOCATION</Text>
          <Text style={styles.btnValue} numberOfLines={1}>
            {currentLocation}
          </Text>
        </TouchableOpacity>

        {/* Date Button */}
        <TouchableOpacity
          style={[styles.btn, styles.dateBtn]}
          onPress={() => setModalType('date')}
          activeOpacity={0.7}
        >
          <Text style={styles.btnLabel}>DATE</Text>
          <Text style={styles.btnValue} numberOfLines={1}>
            {currentDate}
          </Text>
        </TouchableOpacity>

        {/* Hour Button */}
        <TouchableOpacity
          style={[styles.btn, styles.hourBtn]}
          onPress={() => setModalType('hour')}
          activeOpacity={0.7}
        >
          <Text style={styles.btnLabel}>TIME</Text>
          <Text style={styles.btnValue}>
            {currentHour.toString().padStart(2, '0')}:00
          </Text>
        </TouchableOpacity>
      </View>

      {/* Selection Modal */}
      <Modal visible={modalType !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalType === 'loc'
                  ? 'Select Hyderabad Location'
                  : modalType === 'date'
                  ? 'Select Historical Date'
                  : 'Select Hour (24h)'}
              </Text>
              <TouchableOpacity onPress={() => setModalType(null)}>
                <Text style={styles.closeText}>Done</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              {modalType === 'loc' ? (
                locationsList.map((loc) => (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.optionItem, currentLocation === loc && styles.optionSelected]}
                    onPress={() => {
                      onSelectLocation(loc);
                      setModalType(null);
                    }}
                  >
                    <Text style={[styles.optionText, currentLocation === loc && styles.optionTextSelected]}>
                      {loc}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : modalType === 'date' ? (
                QUICK_DATES.map((d) => (
                  <TouchableOpacity
                    key={d.value}
                    style={[styles.optionItem, currentDate === d.value && styles.optionSelected]}
                    onPress={() => {
                      onSelectDate(d.value);
                      setModalType(null);
                    }}
                  >
                    <Text style={[styles.optionText, currentDate === d.value && styles.optionTextSelected]}>
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                HOURS_LIST.map((h) => (
                  <TouchableOpacity
                    key={h}
                    style={[styles.optionItem, currentHour === h && styles.optionSelected]}
                    onPress={() => {
                      onSelectHour(h);
                      setModalType(null);
                    }}
                  >
                    <Text style={[styles.optionText, currentHour === h && styles.optionTextSelected]}>
                      {h.toString().padStart(2, '0')}:00 {h < 12 ? 'AM' : 'PM'}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 10,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  locBtn: {
    flex: 1.6,
  },
  dateBtn: {
    flex: 1.2,
  },
  hourBtn: {
    flex: 0.8,
  },
  btnLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  btnValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    maxHeight: 460,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 12,
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  closeText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.accentTeal,
  },
  modalScroll: {
    maxHeight: 380,
  },
  optionItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  optionSelected: {
    backgroundColor: '#F0F9FF',
    borderRadius: 6,
  },
  optionText: {
    fontSize: 13,
    color: Colors.textPrimary,
  },
  optionTextSelected: {
    color: Colors.accentTeal,
    fontWeight: '700',
  },
});
