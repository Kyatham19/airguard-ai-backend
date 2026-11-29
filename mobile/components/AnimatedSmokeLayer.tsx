import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface AnimatedSmokeLayerProps {
  width: number;
  height: number;
  smokeOpacity: number;
  tintColor?: string;
  reduceMotion?: boolean;
  isVisible?: boolean;
}

/**
 * Smooth horizontally drifting layered smoke ribbons.
 * Uses mirrored dual-tile translation so ribbons loop seamlessly without jumping.
 * Note: Illustrates general atmospheric pollution severity, not specific source locations.
 */
export const AnimatedSmokeLayer: React.FC<AnimatedSmokeLayerProps> = ({
  width,
  height,
  smokeOpacity,
  tintColor = '#94A3B8',
  reduceMotion = false,
  isVisible = true,
}) => {
  const layer1 = useRef(new Animated.Value(0)).current;
  const layer2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (smokeOpacity <= 0.01 || reduceMotion || !isVisible) {
      layer1.stopAnimation();
      layer2.stopAnimation();
      return;
    }

    layer1.setValue(0);
    layer2.setValue(0);

    const anim1 = Animated.loop(
      Animated.timing(layer1, {
        toValue: 1,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const anim2 = Animated.loop(
      Animated.timing(layer2, {
        toValue: 1,
        duration: 21000,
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
  }, [smokeOpacity, reduceMotion, isVisible, layer1, layer2]);

  if (smokeOpacity <= 0.01) return null;

  const tx1 = layer1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width],
  });

  const tx2 = layer2.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, 0],
  });

  const renderSmokeRibbon = (w: number, h: number, fill: string, op: number) => (
    <Svg width={w * 2} height={h} viewBox={`0 0 ${w * 2} ${h}`}>
      <Path
        d={`M0 ${h * 0.55} Q ${w * 0.25} ${h * 0.15}, ${w * 0.5} ${h * 0.5} T ${w} ${h * 0.55} Q ${w * 1.25} ${h * 0.15}, ${w * 1.5} ${h * 0.5} T ${w * 2} ${h * 0.55} L ${w * 2} ${h} L 0 ${h} Z`}
        fill={fill}
        fillOpacity={op}
      />
    </Svg>
  );

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      {/* Upper drifting smoke plume */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom: height * 0.16,
          width: width * 2,
          transform: [{ translateX: tx1 }],
        }}
      >
        {renderSmokeRibbon(width, height * 0.45, tintColor, smokeOpacity * 0.55)}
      </Animated.View>

      {/* Lower slower drifting haze */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom: 0,
          width: width * 2,
          transform: [{ translateX: tx2 }],
        }}
      >
        {renderSmokeRibbon(width, height * 0.36, '#64748B', smokeOpacity * 0.6)}
      </Animated.View>
    </View>
  );
};
