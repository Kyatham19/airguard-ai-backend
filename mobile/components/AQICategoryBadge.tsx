import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { getAQIMeta } from '../utils/aqi';

interface AQICategoryBadgeProps {
  aqi?: number | null;
  category?: string | null;
  compact?: boolean;
  reduceMotion?: boolean;
}

export const AQICategoryBadge: React.FC<AQICategoryBadgeProps> = ({
  aqi,
  category,
  compact = false,
  reduceMotion = false,
}) => {
  const meta = getAQIMeta(aqi, category);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!meta.pulseAlert || reduceMotion) {
      pulse.setValue(1);
      return;
    }

    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.65,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [meta.pulseAlert, reduceMotion, pulse]);

  return (
    <Animated.View
      style={[
        styles.badge,
        compact && styles.compactBadge,
        { backgroundColor: meta.softBg, borderColor: meta.color + '45', opacity: pulse },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.text, compact && styles.compactText, { color: meta.color }]}>
        {meta.category}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  compactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
  compactText: {
    fontSize: 11,
  },
});
