import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { AQICategoryName, getAQIMeta } from '../utils/aqi';
import { AppIcon } from './AppIcon';

type SuitabilityStatus = 'Suitable' | 'Okay' | 'Limit' | 'Avoid';

interface ActivityItem {
  label: string;
  emoji: string;
  status: SuitabilityStatus;
}

interface HealthOutdoorGuidanceProps {
  aqi: number | null | undefined;
  category?: string | null;
  locationName: string;
}

const STATUS_STYLE: Record<
  SuitabilityStatus,
  { color: string; bg: string }
> = {
  Suitable: { color: Colors.aqiGood, bg: Colors.aqiGoodSoft },
  Okay: { color: '#B45309', bg: Colors.aqiModerateSoft },
  Limit: { color: Colors.aqiPoor, bg: Colors.aqiPoorSoft },
  Avoid: { color: Colors.aqiVeryPoor, bg: Colors.aqiVeryPoorSoft },
};

function getGuidanceProfile(cat: AQICategoryName): {
  headline: string;
  maskText: string;
  activities: ActivityItem[];
} {
  switch (cat) {
    case 'Good':
      return {
        headline: 'Great for outdoor activities',
        maskText: 'Mask not necessary',
        activities: [
          { label: 'Running', emoji: '🏃', status: 'Suitable' },
          { label: 'Playing', emoji: '⚽', status: 'Suitable' },
          { label: 'Walking', emoji: '🚶', status: 'Suitable' },
          { label: 'Driving', emoji: '🚗', status: 'Suitable' },
          { label: 'Hiking', emoji: '🥾', status: 'Suitable' },
          { label: 'Cycling', emoji: '🚴', status: 'Suitable' },
        ],
      };
    case 'Satisfactory':
      return {
        headline: 'Outdoor activities are okay',
        maskText: 'Mask optional for sensitive groups',
        activities: [
          { label: 'Running', emoji: '🏃', status: 'Okay' },
          { label: 'Playing', emoji: '⚽', status: 'Suitable' },
          { label: 'Walking', emoji: '🚶', status: 'Suitable' },
          { label: 'Driving', emoji: '🚗', status: 'Suitable' },
          { label: 'Hiking', emoji: '🥾', status: 'Okay' },
          { label: 'Cycling', emoji: '🚴', status: 'Okay' },
        ],
      };
    case 'Moderate':
      return {
        headline: 'Limit strenuous outdoor activity',
        maskText: 'Mask recommended outdoors',
        activities: [
          { label: 'Running', emoji: '🏃', status: 'Limit' },
          { label: 'Playing', emoji: '⚽', status: 'Okay' },
          { label: 'Walking', emoji: '🚶', status: 'Okay' },
          { label: 'Driving', emoji: '🚗', status: 'Suitable' },
          { label: 'Hiking', emoji: '🥾', status: 'Limit' },
          { label: 'Cycling', emoji: '🚴', status: 'Limit' },
        ],
      };
    case 'Poor':
      return {
        headline: 'Avoid prolonged outdoor activity',
        maskText: 'Wear a well-fitting N95/KN95 mask',
        activities: [
          { label: 'Running', emoji: '🏃', status: 'Avoid' },
          { label: 'Playing', emoji: '⚽', status: 'Limit' },
          { label: 'Walking', emoji: '🚶', status: 'Limit' },
          { label: 'Driving', emoji: '🚗', status: 'Okay' },
          { label: 'Hiking', emoji: '🥾', status: 'Avoid' },
          { label: 'Cycling', emoji: '🚴', status: 'Avoid' },
        ],
      };
    case 'Very Poor':
      return {
        headline: 'Avoid outdoor exertion',
        maskText: 'Wear a well-fitting N95/KN95 mask',
        activities: [
          { label: 'Running', emoji: '🏃', status: 'Avoid' },
          { label: 'Playing', emoji: '⚽', status: 'Avoid' },
          { label: 'Walking', emoji: '🚶', status: 'Avoid' },
          { label: 'Driving', emoji: '🚗', status: 'Okay' },
          { label: 'Hiking', emoji: '🥾', status: 'Avoid' },
          { label: 'Cycling', emoji: '🚴', status: 'Avoid' },
        ],
      };
    case 'Severe':
      return {
        headline: 'Stay indoors if possible',
        maskText: 'Avoid outdoor exposure; a mask is not a substitute for staying indoors',
        activities: [
          { label: 'Running', emoji: '🏃', status: 'Avoid' },
          { label: 'Playing', emoji: '⚽', status: 'Avoid' },
          { label: 'Walking', emoji: '🚶', status: 'Avoid' },
          { label: 'Driving', emoji: '🚗', status: 'Limit' },
          { label: 'Hiking', emoji: '🥾', status: 'Avoid' },
          { label: 'Cycling', emoji: '🚴', status: 'Avoid' },
        ],
      };
    default:
      return {
        headline: 'Air quality guidance unavailable',
        maskText: 'Awaiting valid AQI telemetry for mask guidance',
        activities: [],
      };
  }
}

export const HealthOutdoorGuidance: React.FC<HealthOutdoorGuidanceProps> = ({
  aqi,
  category,
  locationName,
}) => {
  const meta = getAQIMeta(aqi, category);
  const profile = getGuidanceProfile(meta.category);

  return (
    <View style={styles.section}>
      {/* Section Heading */}
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View style={[styles.leafBadge, { backgroundColor: meta.softBg }]}>
            <AppIcon name="leaf" size={15} color={meta.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>Health & Outdoor Guidance</Text>
            <Text style={styles.subtitle}>
              Your daily guide to healthier outdoor activities
            </Text>
          </View>
        </View>
      </View>

      {/* Main White Guidance Card */}
      <View style={styles.card}>
        {/* Status Banner inside Card */}
        <View style={[styles.statusHeader, { borderLeftColor: meta.color }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.statusHeadline, { color: meta.color }]}>
              {profile.headline}
            </Text>
            <Text style={styles.locationContext} numberOfLines={1}>
              {locationName}, Hyderabad • {meta.category}
              {aqi !== null && aqi !== undefined ? ` (AQI ${Math.round(aqi)})` : ''}
            </Text>
          </View>
        </View>

        {/* Compact 3x2 Activity Suitability Emoji Grid */}
        {profile.activities.length > 0 && (
          <View style={styles.activityGrid}>
            {profile.activities.map((item) => {
              const stStyle = STATUS_STYLE[item.status];
              return (
                <View key={item.label} style={styles.activityTile}>
                  <Text style={styles.emoji}>{item.emoji}</Text>
                  <Text style={styles.activityLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <View style={[styles.statusPill, { backgroundColor: stStyle.bg }]}>
                    <Text style={[styles.statusPillText, { color: stStyle.color }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Compact Face Mask Guidance Row */}
        <View style={[styles.maskRow, { backgroundColor: meta.softBg }]}>
          <Text style={styles.maskEmoji}>😷</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.maskLabel}>Face Mask Guidance</Text>
            <Text style={[styles.maskText, { color: Colors.primaryText }]}>
              {profile.maskText}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
  },
  headerRow: {
    marginBottom: 10,
    marginTop: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leafBadge: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primaryText,
  },
  subtitle: {
    fontSize: 11.5,
    color: Colors.secondaryText,
    marginTop: 1,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  statusHeader: {
    borderLeftWidth: 3.5,
    paddingLeft: 10,
    marginBottom: 12,
  },
  statusHeadline: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  locationContext: {
    fontSize: 11,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  activityTile: {
    width: '31.5%',
    backgroundColor: '#F5F9FF',
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  emoji: {
    fontSize: 20,
    marginBottom: 3,
  },
  activityLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryText,
    marginBottom: 5,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  maskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  maskEmoji: {
    fontSize: 22,
  },
  maskLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  maskText: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 1,
    lineHeight: 17,
  },
});
