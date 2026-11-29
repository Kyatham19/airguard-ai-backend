import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { AppIcon, AppIconName } from './AppIcon';

const TAB_CONFIG: Record<string, { label: string; icon: AppIconName }> = {
  home: { label: 'Home', icon: 'home' },
  map: { label: 'Map', icon: 'map-pin' },
  forecast: { label: 'Forecast', icon: 'chart-bar' },
  insights: { label: 'Insights', icon: 'sparkles' },
  profile: { label: 'Profile', icon: 'user' },
};

export const BottomNavigation: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.dockBar, { paddingBottom: Math.max(8, insets.bottom) }]}>
      <View style={styles.innerRow}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const cfg = TAB_CONFIG[route.name] || {
            label: route.name,
            icon: 'info' as AppIconName,
          };

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.8}
              accessibilityLabel={`${cfg.label} tab`}
              style={[styles.tabBtn, isFocused && styles.tabBtnActive]}
            >
              <AppIcon
                name={cfg.icon}
                size={19}
                color={isFocused ? Colors.white : Colors.secondaryText}
              />
              <Text
                style={[styles.label, isFocused ? styles.labelActive : styles.labelInactive]}
                numberOfLines={1}
              >
                {cfg.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dockBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: Colors.secondaryBg,
    paddingTop: 8,
    paddingHorizontal: 10,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 18,
    marginHorizontal: 2,
  },
  tabBtnActive: {
    backgroundColor: Colors.primaryBlue,
  },
  label: {
    fontSize: 10.5,
    marginTop: 2,
  },
  labelActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  labelInactive: {
    color: Colors.secondaryText,
    fontWeight: '600',
  },
});
