import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { AQIMeta } from '../utils/aqi';
import { AnimatedClouds } from './AnimatedClouds';
import { AnimatedSmokeLayer } from './AnimatedSmokeLayer';
import { PollutionParticles } from './PollutionParticles';

interface AnimatedCitySkylineProps {
  width: number;
  height?: number;
  aqiMeta: AQIMeta;
  reduceMotion?: boolean;
  isVisible?: boolean;
}

/**
 * Custom Hyderabad-inspired animated city illustration featuring:
 * - Charminar silhouette
 * - HITEC City / Hyderabad skyline towers
 * - Trees & road foreground
 * - Dynamic sky tint, atmospheric haze, drifting clouds, smoke, and particles
 *
 * Note: Illustrative environmental representation of AQI severity only.
 */
export const AnimatedCitySkyline: React.FC<AnimatedCitySkylineProps> = ({
  width,
  height = 150,
  aqiMeta,
  reduceMotion = false,
  isVisible = true,
}) => {
  const isClean = aqiMeta.severityLevel <= 2;
  const sunColor = isClean ? '#FFE57F' : aqiMeta.severityLevel <= 4 ? '#FFB74D' : '#E57373';
  const buildingFar = isClean ? '#A8CBEF' : aqiMeta.severityLevel <= 4 ? '#9DB1C7' : '#8C8996';
  const buildingMid = isClean ? '#6C9CD8' : aqiMeta.severityLevel <= 4 ? '#6C7A8E' : '#635C68';
  const charminarColor = isClean ? '#4A6FA5' : aqiMeta.severityLevel <= 4 ? '#5D535E' : '#4E3940';
  const treeColor = isClean ? '#22C55E' : aqiMeta.severityLevel <= 3 ? '#65A30D' : '#78716C';

  return (
    <View style={[styles.wrapper, { width, height }]}>
      {/* Sky gradient & skyline SVG */}
      <Svg width={width} height={height} viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice">
        <Defs>
          <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={aqiMeta.skyTopTint} />
            <Stop offset="100%" stopColor={aqiMeta.skyBottomTint} />
          </LinearGradient>
        </Defs>

        {/* Sky */}
        <Rect x="0" y="0" width="360" height="150" fill="url(#skyGrad)" />

        {/* Sun / Filtered Disc */}
        <Circle cx="295" cy="36" r="18" fill={sunColor} fillOpacity={isClean ? 0.9 : 0.65} />

        {/* Distant Hyderabad Skyline Silhouettes */}
        <Rect x="10" y="64" width="22" height="86" rx="2" fill={buildingFar} />
        <Rect x="36" y="48" width="26" height="102" rx="2" fill={buildingFar} />
        <Rect x="68" y="72" width="20" height="78" rx="2" fill={buildingFar} />
        <Rect x="176" y="54" width="24" height="96" rx="2" fill={buildingFar} />
        <Rect x="206" y="38" width="30" height="112" rx="3" fill={buildingFar} />
        <Rect x="242" y="62" width="24" height="88" rx="2" fill={buildingFar} />
        <Rect x="274" y="45" width="28" height="105" rx="2" fill={buildingFar} />
        <Rect x="308" y="68" width="24" height="82" rx="2" fill={buildingFar} />
        <Rect x="336" y="58" width="20" height="92" rx="2" fill={buildingFar} />

        {/* Midground Modern Towers (HITEC City) */}
        <Rect x="22" y="76" width="24" height="74" rx="2" fill={buildingMid} />
        <Rect x="26" y="84" width="5" height="6" fill="#FFFFFF" fillOpacity="0.45" />
        <Rect x="36" y="84" width="5" height="6" fill="#FFFFFF" fillOpacity="0.45" />
        <Rect x="26" y="96" width="5" height="6" fill="#FFFFFF" fillOpacity="0.45" />
        <Rect x="36" y="96" width="5" height="6" fill="#FFFFFF" fillOpacity="0.45" />

        <Rect x="218" y="58" width="26" height="92" rx="3" fill={buildingMid} />
        <Rect x="223" y="66" width="6" height="7" fill="#FFFFFF" fillOpacity="0.45" />
        <Rect x="233" y="66" width="6" height="7" fill="#FFFFFF" fillOpacity="0.45" />
        <Rect x="223" y="79" width="6" height="7" fill="#FFFFFF" fillOpacity="0.45" />
        <Rect x="233" y="79" width="6" height="7" fill="#FFFFFF" fillOpacity="0.45" />

        <Rect x="284" y="66" width="28" height="84" rx="2" fill={buildingMid} />
        <Rect x="290" y="75" width="6" height="6" fill="#FFFFFF" fillOpacity="0.4" />
        <Rect x="300" y="75" width="6" height="6" fill="#FFFFFF" fillOpacity="0.4" />

        {/* Charminar Silhouette (Iconic Hyderabad Monument) */}
        {/* Left Minar */}
        <Rect x="106" y="54" width="10" height="82" rx="1" fill={charminarColor} />
        <Path d="M105 54 Q111 40 117 54 Z" fill={charminarColor} />
        <Circle cx="111" cy="43" r="2.2" fill={charminarColor} />
        <Rect x="104" y="68" width="14" height="3" fill={charminarColor} />

        {/* Right Minar */}
        <Rect x="148" y="54" width="10" height="82" rx="1" fill={charminarColor} />
        <Path d="M147 54 Q153 40 159 54 Z" fill={charminarColor} />
        <Circle cx="153" cy="43" r="2.2" fill={charminarColor} />
        <Rect x="146" y="68" width="14" height="3" fill={charminarColor} />

        {/* Central Arch & Upper Gallery */}
        <Rect x="115" y="78" width="34" height="58" fill={charminarColor} />
        <Rect x="113" y="74" width="38" height="5" fill={charminarColor} />
        {/* Arch Cutout */}
        <Path
          d="M123 136 L123 108 Q132 95 141 108 L141 136 Z"
          fill={aqiMeta.skyBottomTint}
        />

        {/* Trees Foreground */}
        <Circle cx="16" cy="128" r="10" fill={treeColor} />
        <Circle cx="82" cy="129" r="9" fill={treeColor} />
        <Circle cx="182" cy="128" r="10" fill={treeColor} />
        <Circle cx="264" cy="129" r="9" fill={treeColor} />
        <Circle cx="342" cy="127" r="11" fill={treeColor} />

        {/* Road & Ground Strip */}
        <Rect x="0" y="135" width="360" height="15" fill="#334155" />
        <Rect x="18" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />
        <Rect x="64" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />
        <Rect x="110" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />
        <Rect x="156" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />
        <Rect x="202" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />
        <Rect x="248" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />
        <Rect x="294" y="142" width="22" height="2" rx="1" fill="#E2E8F0" fillOpacity="0.65" />

        {/* Dynamic Atmospheric Haze Tint */}
        {aqiMeta.hazeOpacity > 0 && (
          <Rect
            x="0"
            y="0"
            width="360"
            height="150"
            fill={aqiMeta.color}
            fillOpacity={aqiMeta.hazeOpacity * 0.25}
          />
        )}
      </Svg>

      {/* Moving Clouds */}
      <AnimatedClouds
        width={width}
        height={height}
        speedMultiplier={aqiMeta.cloudSpeedMultiplier}
        opacity={isClean ? 0.9 : 0.55}
        reduceMotion={reduceMotion}
        isVisible={isVisible}
      />

      {/* Layered Drifting Smoke for Moderate–Severe */}
      <AnimatedSmokeLayer
        width={width}
        height={height}
        smokeOpacity={aqiMeta.smokeOpacity}
        tintColor={aqiMeta.severityLevel >= 5 ? '#94A3B8' : '#CBD5E1'}
        reduceMotion={reduceMotion}
        isVisible={isVisible}
      />

      {/* Floating Particulate Particles */}
      <PollutionParticles
        width={width}
        height={height}
        count={aqiMeta.particleCount}
        color={aqiMeta.severityLevel >= 4 ? aqiMeta.color : '#FFFFFF'}
        reduceMotion={reduceMotion}
        isVisible={isVisible}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    position: 'relative',
  },
});
