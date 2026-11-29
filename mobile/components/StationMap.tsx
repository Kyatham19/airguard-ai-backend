import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Colors } from '../constants/colors';
import { HotspotStation, Locality } from '../types/api';
import { getAQIMeta } from '../utils/aqi';
import { AppIcon } from './AppIcon';

interface StationMapProps {
  stations: HotspotStation[];
  selectedStationName?: string;
  onSelectStation: (stationName: string) => void;
  userLocation?: { latitude: number; longitude: number } | null;
  localities?: Locality[];
  showHotspotLabels?: boolean;
  onPressLocate?: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAP_WIDTH = SCREEN_WIDTH - 32;
const MAP_HEIGHT = 290;

const GEO_BOUNDS = {
  minLat: 17.30,
  maxLat: 17.64,
  minLon: 78.10,
  maxLon: 78.62,
};

export const StationMap: React.FC<StationMapProps> = ({
  stations,
  selectedStationName,
  onSelectStation,
  userLocation,
  localities = [],
  showHotspotLabels = true,
  onPressLocate,
}) => {
  const project = (lat: number, lon: number) => {
    const x =
      ((lon - GEO_BOUNDS.minLon) / (GEO_BOUNDS.maxLon - GEO_BOUNDS.minLon)) *
        (MAP_WIDTH - 44) +
      22;
    const y =
      MAP_HEIGHT -
      22 -
      ((lat - GEO_BOUNDS.minLat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat)) *
        (MAP_HEIGHT - 44);
    return {
      x: Math.max(18, Math.min(MAP_WIDTH - 18, x)),
      y: Math.max(18, Math.min(MAP_HEIGHT - 18, y)),
    };
  };

  const userPt = userLocation
    ? project(userLocation.latitude, userLocation.longitude)
    : null;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Hyderabad Station Network</Text>
          <Text style={styles.subtitle}>
            Tap any station marker to inspect readings
          </Text>
        </View>
        {onPressLocate && (
          <TouchableOpacity style={styles.locateBtn} onPress={onPressLocate} activeOpacity={0.75}>
            <AppIcon name="locate" size={16} color={Colors.primaryBlue} />
            <Text style={styles.locateText}>My GPS</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.mapFrame}>
        <Svg width={MAP_WIDTH} height={MAP_HEIGHT}>
          {/* Pastel Map Surface */}
          <Rect
            x="0"
            y="0"
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            rx="16"
            fill="#E3F1FF"
          />

          {/* Subtle Grid Lines */}
          {[0.25, 0.5, 0.75].map((f, i) => (
            <G key={i}>
              <Line
                x1="0"
                y1={MAP_HEIGHT * f}
                x2={MAP_WIDTH}
                y2={MAP_HEIGHT * f}
                stroke="#CFE3FA"
                strokeWidth="1"
              />
              <Line
                x1={MAP_WIDTH * f}
                y1="0"
                x2={MAP_WIDTH * f}
                y2={MAP_HEIGHT}
                stroke="#CFE3FA"
                strokeWidth="1"
              />
            </G>
          ))}

          {/* Outer Ring Road Aesthetic Loop */}
          <Circle
            cx={MAP_WIDTH * 0.52}
            cy={MAP_HEIGHT * 0.52}
            r={Math.min(MAP_WIDTH, MAP_HEIGHT) * 0.37}
            stroke="#BDD8F8"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            fill="transparent"
          />

          {/* Musi River Subtle Curve */}
          <Path
            d={`M 10 ${MAP_HEIGHT * 0.65} Q ${MAP_WIDTH * 0.45} ${MAP_HEIGHT * 0.55}, ${MAP_WIDTH - 10} ${MAP_HEIGHT * 0.68}`}
            stroke="#B6D8FA"
            strokeWidth="6"
            fill="transparent"
            strokeLinecap="round"
          />

          {/* Locality Hotspot Dots */}
          {showHotspotLabels &&
            localities.slice(0, 8).map((loc, idx) => {
              const pt = project(loc.latitude, loc.longitude);
              return (
                <G key={`loc-${idx}`}>
                  <Circle cx={pt.x} cy={pt.y} r="3" fill={Colors.primaryBlue} fillOpacity="0.4" />
                  <SvgText
                    x={pt.x}
                    y={pt.y + 11}
                    fontSize="8.5"
                    fontWeight="600"
                    fill="#5B7391"
                    textAnchor="middle"
                  >
                    {loc.name}
                  </SvgText>
                </G>
              );
            })}

          {/* 14 CAAQMS Monitoring Stations */}
          {stations.map((st) => {
            const pt = project(st.latitude, st.longitude);
            const meta = getAQIMeta(st.aqi, st.category);
            const isSelected = st.station_name === selectedStationName;

            return (
              <G
                key={st.station_name}
                onPress={() => onSelectStation(st.station_name)}
              >
                {isSelected && (
                  <Circle
                    cx={pt.x}
                    cy={pt.y}
                    r="18"
                    fill={meta.color}
                    fillOpacity="0.22"
                    stroke={Colors.primaryBlue}
                    strokeWidth="2"
                  />
                )}
                <Circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 12 : 10}
                  fill={meta.color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <SvgText
                  x={pt.x}
                  y={pt.y + 3.5}
                  fontSize="8.5"
                  fontWeight="800"
                  fill="#FFFFFF"
                  textAnchor="middle"
                >
                  {st.aqi !== null && st.aqi !== undefined ? Math.round(st.aqi) : '-'}
                </SvgText>
              </G>
            );
          })}

          {/* User GPS Location Pin */}
          {userPt && (
            <G>
              <Circle cx={userPt.x} cy={userPt.y} r="11" fill={Colors.primaryBlue} fillOpacity="0.24" />
              <Circle cx={userPt.x} cy={userPt.y} r="6" fill={Colors.primaryBlue} stroke="#FFFFFF" strokeWidth="2" />
            </G>
          )}
        </Svg>
      </View>

      {/* CPCB Color Legend */}
      <View style={styles.legendRow}>
        {[
          { label: 'Good', color: Colors.aqiGood },
          { label: 'Satis.', color: Colors.aqiSatisfactory },
          { label: 'Mod.', color: Colors.aqiModerate },
          { label: 'Poor', color: Colors.aqiPoor },
          { label: 'V.Poor', color: Colors.aqiVeryPoor },
          { label: 'Severe', color: Colors.aqiSevere },
        ].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
    shadowColor: Colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  subtitle: {
    fontSize: 11.5,
    color: Colors.secondaryText,
    marginTop: 1,
  },
  locateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryBlueSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 4,
  },
  locateText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.primaryBlue,
  },
  mapFrame: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CFE3FA',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.secondaryText,
  },
});
