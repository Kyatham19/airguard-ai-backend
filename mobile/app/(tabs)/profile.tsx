import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { useAirGuard } from '../../context/AirGuardContext';
import { AppIcon } from '../../components/AppIcon';
import { DateHourPickerModal } from '../../components/DateHourPickerModal';

export default function ProfileScreen() {
  const {
    selectedDate,
    selectedHour,
    selectedLocation,
    setSelectedDate,
    setSelectedHour,
    setSelectedLocation,
    portalMode,
    setPortalMode,
    highAqiAlertsEnabled,
    setHighAqiAlertsEnabled,
    apiBaseUrl,
    updateApiUrl,
    health,
    locations,
    isOffline,
  } = useAirGuard();

  const [pickerVisible, setPickerVisible] = useState(false);
  const [urlModalVisible, setUrlModalVisible] = useState(false);
  const [urlInput, setUrlInput] = useState(apiBaseUrl);
  const [savingUrl, setSavingUrl] = useState(false);

  const availableLocations = useMemo(() => {
    if (!locations) return [selectedLocation];
    const list = [
      locations.citywide_option,
      ...locations.localities.map((l) => l.name),
      ...locations.stations.map((s) => s.name || s.display_name),
    ];
    return Array.from(new Set(list.filter(Boolean)));
  }, [locations, selectedLocation]);

  const handleSaveApiUrl = async () => {
    setSavingUrl(true);
    await updateApiUrl(urlInput);
    setSavingUrl(false);
    setUrlModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Header Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <AppIcon name="user" size={28} color={Colors.primaryBlue} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>Hyderabad Resident</Text>
            <Text style={styles.profileSub}>
              Active Mode: {portalMode === 'authority' ? 'Authority Intelligence' : 'Citizen Health'}
            </Text>
          </View>
        </View>

        {/* Portal Mode Switcher */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Portal Mode</Text>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeBtn, portalMode === 'citizen' && styles.modeBtnActive]}
              onPress={() => setPortalMode('citizen')}
            >
              <AppIcon
                name="heart"
                size={16}
                color={portalMode === 'citizen' ? Colors.white : Colors.primaryText}
              />
              <Text
                style={[
                  styles.modeText,
                  portalMode === 'citizen' && styles.modeTextActive,
                ]}
              >
                Citizen
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeBtn, portalMode === 'authority' && styles.modeBtnActive]}
              onPress={() => setPortalMode('authority')}
            >
              <AppIcon
                name="shield"
                size={16}
                color={portalMode === 'authority' ? Colors.white : Colors.primaryText}
              />
              <Text
                style={[
                  styles.modeText,
                  portalMode === 'authority' && styles.modeTextActive,
                ]}
              >
                Authority
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Location & Notification Preferences */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <TouchableOpacity
            style={styles.prefRow}
            onPress={() => setPickerVisible(true)}
          >
            <View style={styles.prefLeft}>
              <AppIcon name="map-pin" size={18} color={Colors.primaryBlue} />
              <View>
                <Text style={styles.prefLabel}>Selected Location & Time</Text>
                <Text style={styles.prefVal}>
                  {selectedLocation} • {selectedDate} {String(selectedHour).padStart(2, '0')}:00
                </Text>
              </View>
            </View>
            <AppIcon name="chevron-right" size={18} color={Colors.secondaryText} />
          </TouchableOpacity>

          <View style={[styles.prefRow, { borderBottomWidth: 0 }]}>
            <View style={styles.prefLeft}>
              <AppIcon name="bell" size={18} color={Colors.primaryBlue} />
              <View>
                <Text style={styles.prefLabel}>High AQI Health Alerts</Text>
                <Text style={styles.prefVal}>Notify when AQI exceeds 200 (Poor)</Text>
              </View>
            </View>
            <Switch
              value={highAqiAlertsEnabled}
              onValueChange={setHighAqiAlertsEnabled}
              trackColor={{ false: '#CBD5E1', true: Colors.primaryBlue }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        {/* Backend Connection & Server URL */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Backend Connection</Text>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    !isOffline && health?.status === 'healthy'
                      ? Colors.aqiGood
                      : Colors.aqiPoor,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {!isOffline && health?.status === 'healthy'
                ? `Connected (${health.stations_count} stations • ${health.archive_label})`
                : 'Disconnected or waking up Render server'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.urlBox}
            onPress={() => {
              setUrlInput(apiBaseUrl);
              setUrlModalVisible(true);
            }}
          >
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.urlLabel}>API Server URL</Text>
              <Text style={styles.urlValue} numberOfLines={1}>
                {apiBaseUrl}
              </Text>
            </View>
            <Text style={styles.editLink}>Configure</Text>
          </TouchableOpacity>
        </View>

        {/* About AirGuard AI */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About AirGuard AI</Text>
          <Text style={styles.aboutText}>
            AirGuard AI provides Hyderabad environmental intelligence combining 14 CPCB/TSPCB monitoring stations, official Indian NAQI calculations, 24-hour multi-horizon PM2.5 forecasting, and diagnostic source insights.
          </Text>
          <Text style={[styles.aboutText, { marginTop: 6 }]}>
            Archive coverage: Nov 29, 2025 – Nov 28, 2026. Station readings represent monitored ambient sites and do not substitute for clinical medical advice.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Location & Date Picker Modal */}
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

      {/* API Server URL Configuration Modal */}
      <Modal
        visible={urlModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setUrlModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>API Server URL</Text>
            <Text style={styles.modalSub}>
              Production HTTPS server or custom FastAPI endpoint:
            </Text>
            <TextInput
              style={styles.input}
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder="https://airguard-ai-api.onrender.com"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setUrlModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveApiUrl}
                disabled={savingUrl}
              >
                {savingUrl ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <Text style={styles.saveText}>Save & Test</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  profileCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
    gap: 14,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primaryBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  profileSub: {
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
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.primaryText,
    marginBottom: 12,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: Colors.mainBg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  modeBtnActive: {
    backgroundColor: Colors.primaryBlue,
    borderColor: Colors.primaryBlue,
  },
  modeText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  modeTextActive: {
    color: Colors.white,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 10,
  },
  prefLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  prefVal: {
    fontSize: 11.5,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.primaryText,
    flex: 1,
  },
  urlBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.mainBg,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  urlLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
  urlValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primaryText,
    marginTop: 2,
  },
  editLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primaryBlue,
  },
  aboutText: {
    fontSize: 12,
    color: Colors.secondaryText,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 43, 77, 0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 24,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  modalSub: {
    fontSize: 12,
    color: Colors.secondaryText,
    marginTop: 4,
    marginBottom: 12,
  },
  input: {
    backgroundColor: Colors.mainBg,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    fontSize: 13.5,
    color: Colors.primaryText,
    marginBottom: 14,
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cancelText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
  saveBtn: {
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    minWidth: 100,
    alignItems: 'center',
  },
  saveText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.white,
  },
});
