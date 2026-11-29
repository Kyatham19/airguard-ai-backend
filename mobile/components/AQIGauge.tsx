import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../constants/colors';
import { getAQIMeta } from '../utils/aqi';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface AQIGaugeProps {
  aqi: number | null | undefined;
  category?: string | null;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  reduceMotion?: boolean;
}

export const AQIGauge: React.FC<AQIGaugeProps> = ({
  aqi,
  category,
  size = 56,
  strokeWidth = 5,
  showLabel = true,
  reduceMotion = false,
}) => {
  const meta = getAQIMeta(aqi, category);
  const validScore = aqi !== null && aqi !== undefined && !isNaN(aqi) ? Math.max(0, Math.min(500, aqi)) : 0;
  const targetRatio = validScore > 0 ? Math.min(1, validScore / 400) : 0;

  const progressAnim = useRef(new Animated.Value(0)).current;
  const [displayVal, setDisplayVal] = useState<number>(Math.round(validScore));

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (reduceMotion) {
      progressAnim.setValue(targetRatio);
      setDisplayVal(Math.round(validScore));
      return;
    }

    progressAnim.setValue(0);
    const anim = Animated.timing(progressAnim, {
      toValue: targetRatio,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    const listenerId = progressAnim.addListener(({ value }) => {
      if (targetRatio > 0) {
        setDisplayVal(Math.round((value / targetRatio) * validScore));
      } else {
        setDisplayVal(0);
      }
    });

    anim.start(() => {
      setDisplayVal(Math.round(validScore));
    });

    return () => {
      progressAnim.removeListener(listenerId);
      anim.stop();
    };
  }, [validScore, targetRatio, reduceMotion, progressAnim]);

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const fontSize = size >= 64 ? 17 : size >= 50 ? 13 : 11;
  const subSize = size >= 64 ? 9 : 7.5;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={meta.softBg}
          strokeWidth={strokeWidth}
          fill={Colors.cardBg}
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={meta.color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </Svg>
      <View style={styles.centerText}>
        {showLabel && (
          <Text style={[styles.aqiLabel, { fontSize: subSize, color: Colors.secondaryText }]}>
            AQI
          </Text>
        )}
        <Text style={[styles.valueText, { fontSize, color: Colors.primaryText }]}>
          {aqi !== null && aqi !== undefined && !isNaN(aqi) ? displayVal : '--'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aqiLabel: {
    fontWeight: '600',
    lineHeight: 10,
  },
  valueText: {
    fontWeight: '800',
  },
});
