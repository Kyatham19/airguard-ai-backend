import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { CitizenGuidanceItem } from '../types/api';
import { AppIcon, AppIconName } from './AppIcon';

interface HealthAdvisoryCardProps {
  guidance: CitizenGuidanceItem[];
  title?: string;
}

const getIconForActivity = (activity: string): AppIconName => {
  const a = activity.toLowerCase();
  if (a.includes('walk') || a.includes('run') || a.includes('exercise') || a.includes('jog')) {
    return 'footprints';
  }
  if (a.includes('child') || a.includes('play') || a.includes('school')) {
    return 'baby';
  }
  if (a.includes('window') || a.includes('ventilat')) {
    return 'wind';
  }
  if (a.includes('mask') || a.includes('commut')) {
    return 'shield-check';
  }
  return 'heart-pulse';
};

export const HealthAdvisoryCard: React.FC<HealthAdvisoryCardProps> = ({
  guidance,
  title = 'Health & Outdoor Guidance',
}) => {
  if (!guidance || guidance.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {guidance.map((item, idx) => (
        <View
          key={idx}
          style={[
            styles.itemRow,
            idx === guidance.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 },
          ]}
        >
          <View style={[styles.iconBox, { backgroundColor: (item.color || Colors.primaryBlue) + '18' }]}>
            <AppIcon
              name={getIconForActivity(item.activity)}
              size={18}
              color={item.color || Colors.primaryBlue}
            />
          </View>
          <View style={styles.textCol}>
            <View style={styles.itemHeader}>
              <Text style={styles.activityText}>{item.activity}</Text>
              <Text style={[styles.statusText, { color: item.color || Colors.primaryBlue }]}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.descText}>{item.desc}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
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
    shadowRadius: 10,
    elevation: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryText,
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 12,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textCol: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  activityText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  descText: {
    fontSize: 12,
    color: Colors.secondaryText,
    lineHeight: 17,
  },
});
