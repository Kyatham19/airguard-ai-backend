import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';

interface SkeletonBoxProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width = '100%',
  height,
  borderRadius = 10,
  style,
}) => {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 850,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: Colors.secondaryBg,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
};

export const HeroAQISkeleton: React.FC = () => (
  <View style={styles.heroCard}>
    <SkeletonBox height={128} borderRadius={0} />
    <View style={styles.heroBottom}>
      <View style={{ flex: 1, marginRight: 12, gap: 8 }}>
        <SkeletonBox width="55%" height={18} borderRadius={8} />
        <SkeletonBox width="85%" height={12} borderRadius={6} />
        <SkeletonBox width="60%" height={10} borderRadius={5} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <SkeletonBox width={50} height={46} borderRadius={12} />
        <SkeletonBox width={56} height={56} borderRadius={28} />
      </View>
    </View>
  </View>
);

export const GuidanceSkeleton: React.FC = () => (
  <View style={styles.guidanceWrap}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
      <SkeletonBox width={32} height={32} borderRadius={11} />
      <View style={{ flex: 1, gap: 5 }}>
        <SkeletonBox width="55%" height={15} borderRadius={6} />
        <SkeletonBox width="75%" height={11} borderRadius={5} />
      </View>
    </View>
    <View style={styles.guidanceCard}>
      <SkeletonBox width="65%" height={16} borderRadius={6} style={{ marginBottom: 12 }} />
      <View style={styles.grid}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={{ width: '31.5%', marginBottom: 8 }}>
            <SkeletonBox height={68} borderRadius={14} />
          </View>
        ))}
      </View>
      <SkeletonBox height={50} borderRadius={14} />
    </View>
  </View>
);

export const NearbySkeleton: React.FC = () => (
  <View style={styles.nearbyCard}>
    {[0, 1, 2, 3].map((i) => (
      <View key={i} style={styles.nearbyRow}>
        <View style={{ flex: 1, gap: 6, marginRight: 12 }}>
          <SkeletonBox width="65%" height={13} borderRadius={6} />
          <SkeletonBox width="45%" height={10} borderRadius={5} />
        </View>
        <SkeletonBox width={36} height={36} borderRadius={18} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 18,
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  guidanceWrap: {
    marginBottom: 16,
  },
  guidanceCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  nearbyCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  nearbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
});
