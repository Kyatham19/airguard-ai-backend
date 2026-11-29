import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Colors } from '../constants/colors';
import { useAirGuard } from '../context/AirGuardContext';
import { AppIcon, AppIconName } from '../components/AppIcon';

const FEATURES: { icon: AppIconName; title: string; desc: string }[] = [
  {
    icon: 'wind',
    title: 'Real-time Air Quality',
    desc: 'that is accurate and CPCB-verified across Hyderabad',
  },
  {
    icon: 'chart-line',
    title: 'AI-powered Forecasting',
    desc: 'predicting 24-hour PM2.5 trends before pollution peaks',
  },
  {
    icon: 'heart-pulse',
    title: 'Health & Source Insights',
    desc: 'with tailored precautions and hotspot diagnostics',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { reduceMotion } = useAirGuard();
  const [activeSlide, setActiveSlide] = useState(0);

  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, floatAnim]);

  const badgeTranslateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -7],
  });

  const handleGetStarted = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top Brand Pill */}
        <View style={styles.brandRow}>
          <View style={styles.brandBadge}>
            <AppIcon name="leaf" size={14} color={Colors.primaryBlue} />
            <Text style={styles.brandText}>AirGuard AI • Hyderabad</Text>
          </View>
        </View>

        {/* Hero Heading (matches left phone in reference) */}
        <View style={styles.headingWrap}>
          <Text style={styles.heading}>Check the{'\n'}air quality{'\n'}around you</Text>
        </View>

        {/* Friendly Vector Illustration */}
        <View style={styles.illustrationWrap}>
          <Animated.View style={{ transform: [{ translateY: badgeTranslateY }] }}>
            <Svg width={250} height={185} viewBox="0 0 250 185">
              {/* Soft sky circle */}
              <Circle cx="135" cy="96" r="76" fill={Colors.secondaryBg} />

              {/* Floating AQI Badges */}
              <Rect x="22" y="48" width="38" height="22" rx="11" fill={Colors.white} />
              <Circle cx="33" cy="59" r="5" fill={Colors.aqiGood} />
              <Rect x="42" y="56" width="12" height="5" rx="2.5" fill={Colors.primaryText} fillOpacity="0.25" />

              <Rect x="188" y="34" width="40" height="22" rx="11" fill={Colors.white} />
              <Circle cx="199" cy="45" r="5" fill={Colors.aqiModerate} />
              <Rect x="208" y="42" width="14" height="5" rx="2.5" fill={Colors.primaryText} fillOpacity="0.25" />

              {/* Character Shoulders / Jacket */}
              <Path
                d="M78 180 C78 138, 102 122, 134 122 C166 122, 190 138, 190 180 Z"
                fill="#2C3E50"
              />
              <Path d="M118 122 L134 152 L150 122 Z" fill={Colors.primaryBlue} />

              {/* Neck & Head */}
              <Rect x="125" y="102" width="18" height="24" rx="8" fill="#F5CBA7" />
              <Circle cx="134" cy="84" r="26" fill="#F5CBA7" />
              {/* Hair */}
              <Path
                d="M108 82 C108 58, 160 56, 160 82 C152 70, 118 68, 108 82 Z"
                fill="#1E293B"
              />
              {/* Eyes */}
              <Circle cx="124" cy="82" r="2.6" fill="#172B4D" />
              <Circle cx="144" cy="82" r="2.6" fill="#172B4D" />

              {/* Protective Face Mask */}
              <Path
                d="M116 88 Q134 84 152 88 L149 104 Q134 111 119 104 Z"
                fill={Colors.white}
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />

              {/* Hand holding Smartphone */}
              <Rect x="62" y="102" width="26" height="44" rx="5" fill="#172B4D" />
              <Rect x="65" y="106" width="20" height="35" rx="3" fill={Colors.mainBg} />
              <Circle cx="75" cy="121" r="6" fill={Colors.primaryBlue} />
              <Ellipse cx="88" cy="136" rx="9" ry="7" fill="#F5CBA7" />
            </Svg>
          </Animated.View>
        </View>

        {/* Bottom White Rounded Feature Card (matches reference) */}
        <View style={styles.bottomCard}>
          {/* Pagination Dots */}
          <View style={styles.dotsRow}>
            {[0, 1, 2].map((idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setActiveSlide(idx)}
                style={[
                  styles.dot,
                  activeSlide === idx ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>

          {/* 3 Compact Feature Rows */}
          <View style={styles.featuresList}>
            {FEATURES.map((f, idx) => {
              const highlighted = activeSlide === idx;
              return (
                <TouchableOpacity
                  key={f.title}
                  activeOpacity={0.8}
                  onPress={() => setActiveSlide(idx)}
                  style={[
                    styles.featureRow,
                    highlighted && styles.featureRowHighlight,
                  ]}
                >
                  <View style={styles.featureIconBox}>
                    <AppIcon name={f.icon} size={18} color={Colors.primaryBlue} />
                  </View>
                  <Text style={styles.featureText}>
                    <Text style={styles.featureTitle}>{f.title} </Text>
                    {f.desc}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Primary Blue Rounded CTA Button */}
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={handleGetStarted}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaText}>Get Started</Text>
            <AppIcon name="arrow-right" size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.mainBg,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  headingWrap: {
    marginTop: 8,
  },
  heading: {
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '800',
    color: Colors.primaryText,
    letterSpacing: -0.5,
  },
  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -6,
  },
  bottomCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 22,
    backgroundColor: Colors.primaryBlue,
  },
  dotInactive: {
    width: 6,
    backgroundColor: '#CBD5E1',
  },
  featuresList: {
    gap: 10,
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderRadius: 14,
  },
  featureRowHighlight: {
    backgroundColor: '#F5F9FF',
  },
  featureIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.primaryBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 17,
    color: Colors.secondaryText,
  },
  featureTitle: {
    fontWeight: '700',
    color: Colors.primaryBlue,
  },
  ctaBtn: {
    backgroundColor: Colors.primaryBlue,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Colors.primaryBlue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaText: {
    color: Colors.white,
    fontSize: 15.5,
    fontWeight: '700',
  },
});
