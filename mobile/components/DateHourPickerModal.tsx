import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../constants/colors';
import { AppIcon } from './AppIcon';

const ARCHIVE_DATES = [
  { label: 'Nov 28, 2026 (Latest Archive)', value: '2026-11-28' },
  { label: 'Nov 15, 2026 (Autumn Stagnation)', value: '2026-11-15' },
  { label: 'Jul 20, 2026 (Monsoon Washout)', value: '2026-07-20' },
  { label: 'May 10, 2026 (Pre-Monsoon)', value: '2026-05-10' },
  { label: 'Jan 31, 2026 (Winter Peak)', value: '2026-01-31' },
  { label: 'Jan 15, 2026 (Winter Inversion)', value: '2026-01-15' },
  { label: 'Dec 15, 2025 (Early Winter)', value: '2025-12-15' },
];

const HOURS = Array.from({ length: 24 }, (_, i) => i);

interface DateHourPickerModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDate: string;
  selectedHour: number;
  selectedLocation: string;
  locationsList: string[];
  onSelectDate: (d: string) => void;
  onSelectHour: (h: number) => void;
  onSelectLocation: (loc: string) => void;
}

export const DateHourPickerModal: React.FC<DateHourPickerModalProps> = ({
  visible,
  onClose,
  selectedDate,
  selectedHour,
  selectedLocation,
  locationsList,
  onSelectDate,
  onSelectHour,
  onSelectLocation,
}) => {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Location & Time</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close modal">
              <AppIcon name="close" size={20} color={Colors.primaryText} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionLabel}>HYDERABAD LOCALITY / STATION</Text>
            <View style={styles.chipWrap}>
              {locationsList.map((loc) => {
                const active = loc === selectedLocation;
                return (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => onSelectLocation(loc)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {loc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>ARCHIVE DATE (NOV 2025 – NOV 2026)</Text>
            <View style={styles.listWrap}>
              {ARCHIVE_DATES.map((d) => {
                const active = d.value === selectedDate;
                return (
                  <TouchableOpacity
                    key={d.value}
                    style={[styles.listItem, active && styles.listItemActive]}
                    onPress={() => onSelectDate(d.value)}
                  >
                    <Text style={[styles.listText, active && styles.listTextActive]}>
                      {d.label}
                    </Text>
                    {active && (
                      <AppIcon name="check-circle" size={18} color={Colors.primaryBlue} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>HOUR OF DAY (IST)</Text>
            <View style={styles.hourGrid}>
              {HOURS.map((h) => {
                const active = h === selectedHour;
                return (
                  <TouchableOpacity
                    key={h}
                    style={[styles.hourBtn, active && styles.hourBtnActive]}
                    onPress={() => onSelectHour(h)}
                  >
                    <Text style={[styles.hourText, active && styles.hourTextActive]}>
                      {String(h).padStart(2, '0')}:00
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.applyBtn} onPress={onClose}>
            <Text style={styles.applyText}>Apply Selection</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 43, 77, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.cardBg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '82%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.mainBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.secondaryText,
    letterSpacing: 0.6,
    marginTop: 12,
    marginBottom: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: Colors.mainBg,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  chipActive: {
    backgroundColor: Colors.primaryBlue,
    borderColor: Colors.primaryBlue,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryText,
  },
  chipTextActive: {
    color: Colors.white,
  },
  listWrap: {
    gap: 6,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.mainBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  listItemActive: {
    backgroundColor: Colors.primaryBlueSoft,
    borderWidth: 1,
    borderColor: Colors.primaryBlue,
  },
  listText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryText,
  },
  listTextActive: {
    color: Colors.primaryBlue,
    fontWeight: '700',
  },
  hourGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  hourBtn: {
    width: '23%',
    backgroundColor: Colors.mainBg,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  hourBtnActive: {
    backgroundColor: Colors.primaryBlue,
  },
  hourText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryText,
  },
  hourTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  applyBtn: {
    backgroundColor: Colors.primaryBlue,
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  applyText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
