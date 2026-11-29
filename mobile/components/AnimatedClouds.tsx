import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface AnimatedCloudsProps {
  width: number;
  height: number;
  speedMultiplier?: number;
  opacity?: number;
  reduceMotion?: boolean;
  isVisible?: boolean;
}

export const AnimatedClouds: React.FC<AnimatedCloudsProps> = ({
  width,
  height,
  speedMultiplier = 1,
  opacity = 0.85,
  reduceMotion = false,
  isVisible = true,
}) => {
  const cloud1 = useRef(new Animated.Value(0)).current;
  const cloud2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion || !isVisible) {
      cloud1.stopAnimation();
      cloud2.stopAnimation();
      return;
    }

    const dur1 = Math.round(18000 / Math.max(0.4, speedMultiplier));
    const dur2 = Math.round(25000 / Math.max(0.4, speedMultiplier));

    cloud1.setValue(0);
    cloud2.setValue(0);

    const anim1 = Animated.loop(
      Animated.timing(cloud1, {
        toValue: 1,
        duration: dur1,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const anim2 = Animated.loop(
      Animated.timing(cloud2, {
        toValue: 1,
        duration: dur2,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    anim1.start();
    anim2.start();

    return () => {
      anim1.stop();
      anim2.stop();
    };
  }, [speedMultiplier, reduceMotion, isVisible, cloud1, cloud2]);

  const tx1 = cloud1.interpolate({
    inputRange: [0, 1],
    outputRange: [-90, width + 40],
  });

  const tx2 = cloud2.interpolate({
    inputRange: [0, 1],
    outputRange: [width + 20, -110],
  });

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.1,
          opacity,
          transform: [{ translateX: tx1 }],
        }}
      >
        <Svg width={78} height={32} viewBox="0 0 78 32">
          <Path
            d="M18 28h42a10 10 0 0 0 2-19.8A14 14 0 0 0 35 6a12 12 0 0 0-21.5 6.5A8 8 0 0 0 18 28z"
            fill="#FFFFFF"
          />
        </Svg>
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          top: height * 0.24,
          opacity: opacity * 0.72,
          transform: [{ translateX: tx2 }],
        }}
      >
        <Svg width={64} height={26} viewBox="0 0 78 32">
          <Path
            d="M18 28h42a10 10 0 0 0 2-19.8A14 14 0 0 0 35 6a12 12 0 0 0-21.5 6.5A8 8 0 0 0 18 28z"
            fill="#FFFFFF"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};
