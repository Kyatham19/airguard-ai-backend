import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface PollutionParticlesProps {
  width: number;
  height: number;
  count: number;
  color: string;
  reduceMotion?: boolean;
  isVisible?: boolean;
}

export const PollutionParticles: React.FC<PollutionParticlesProps> = ({
  width,
  height,
  count,
  color,
  reduceMotion = false,
  isVisible = true,
}) => {
  const driver = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (count <= 0 || reduceMotion || !isVisible) {
      driver.stopAnimation();
      return;
    }

    driver.setValue(0);
    const anim = Animated.loop(
      Animated.timing(driver, {
        toValue: 1,
        duration: 9000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      })
    );
    anim.start();
    return () => anim.stop();
  }, [count, reduceMotion, isVisible, driver]);

  const seeds = useMemo(() => {
    return Array.from({ length: Math.min(20, count) }, (_, i) => ({
      x: ((i * 53 + 19) % 92) * (width / 100),
      y: ((i * 37 + 11) % 72) * (height / 100),
      size: 2.5 + (i % 3) * 1.2,
      dx: (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5),
      dy: -6 - (i % 3) * 4,
    }));
  }, [count, width, height]);

  if (count <= 0) return null;

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      {seeds.map((p, idx) => {
        const tx = driver.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, p.dx, 0],
        });
        const ty = driver.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, p.dy, 0],
        });
        const op = driver.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.25, 0.75, 0.25],
        });

        return (
          <Animated.View
            key={idx}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              borderRadius: p.size / 2,
              backgroundColor: color,
              opacity: op,
              transform: [{ translateX: tx }, { translateY: ty }],
            }}
          />
        );
      })}
    </View>
  );
};
