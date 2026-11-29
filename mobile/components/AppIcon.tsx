import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export type AppIconName =
  | 'home'
  | 'map-pin'
  | 'chart-bar'
  | 'chart-line'
  | 'sparkles'
  | 'user'
  | 'wind'
  | 'heart-pulse'
  | 'microscope'
  | 'footprints'
  | 'baby'
  | 'shield-check'
  | 'shield'
  | 'heart'
  | 'leaf'
  | 'calendar'
  | 'chevron-down'
  | 'chevron-right'
  | 'arrow-left'
  | 'arrow-right'
  | 'close'
  | 'check-circle'
  | 'info'
  | 'alert-triangle'
  | 'wifi-off'
  | 'locate'
  | 'bell'
  | 'sliders'
  | 'trending-up'
  | 'trending-down'
  | 'minus';

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  accessibilityLabel?: string;
}

/**
 * Unified crisp vector icon component backed by react-native-svg.
 * Eliminates async .ttf font-loading failures on Android devices while
 * maintaining consistent 2px stroke weight and clean visual alignment.
 */
export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 20,
  color = '#172B4D',
  strokeWidth = 2,
  accessibilityLabel,
}) => {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  const renderGlyph = () => {
    switch (name) {
      case 'home':
        return (
          <>
            <Path d="M3 10.5L12 3l9 7.5" {...common} />
            <Path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" {...common} />
          </>
        );
      case 'map-pin':
        return (
          <>
            <Path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11z" {...common} />
            <Circle cx="12" cy="10" r="2.3" {...common} />
          </>
        );
      case 'chart-bar':
        return (
          <>
            <Line x1="4" y1="20" x2="20" y2="20" {...common} />
            <Rect x="6" y="12" width="3" height="8" rx="1" {...common} />
            <Rect x="11" y="7" width="3" height="13" rx="1" {...common} />
            <Rect x="16" y="4" width="3" height="16" rx="1" {...common} />
          </>
        );
      case 'chart-line':
        return (
          <>
            <Path d="M3 3v18h18" {...common} />
            <Polyline points="7 15 11 10 15 13 20 7" {...common} />
          </>
        );
      case 'sparkles':
        return (
          <>
            <Path
              d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z"
              {...common}
            />
            <Path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" {...common} />
            <Path d="M5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6L5 16z" {...common} />
          </>
        );
      case 'user':
        return (
          <>
            <Circle cx="12" cy="8" r="4" {...common} />
            <Path d="M4.5 20a7.5 7.5 0 0 1 15 0" {...common} />
          </>
        );
      case 'wind':
        return (
          <>
            <Path d="M3 8h11a3 3 0 1 0-3-3" {...common} />
            <Path d="M3 12h15a3 3 0 1 1-3 3" {...common} />
            <Path d="M3 16h8a2.5 2.5 0 1 1-2.5 2.5" {...common} />
          </>
        );
      case 'heart-pulse':
        return (
          <>
            <Path
              d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.5 5 6.8 5c1.9 0 3.6 1 4.5 2.5.3.5 1.1.5 1.4 0C13.6 6 15.3 5 17.2 5c3.3 0 5.1 3.4 4 6.4-1.7 4.4-9.2 9.1-9.2 9.1z"
              {...common}
            />
            <Polyline points="6.5 12 9.5 12 11 9.5 13 14.5 14.5 12 17.5 12" {...common} />
          </>
        );
      case 'microscope':
        return (
          <>
            <Path d="M6 18h12" {...common} />
            <Path d="M3 21h18" {...common} />
            <Path d="M14 21a7 7 0 0 0 0-14h-1" {...common} />
            <Path d="M9 14h2" {...common} />
            <Path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" {...common} />
            <Path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" {...common} />
          </>
        );
      case 'footprints':
        return (
          <>
            <Path d="M7 14c-1.7 0-3-1.6-3-3.8C4 7.7 5.4 5 7.2 5c1.7 0 2.8 2 2.8 4.4 0 2.1-1 4.6-3 4.6z" {...common} />
            <Path d="M6.5 17c-1.1 0-2 .8-2 1.8S5.4 20.5 6.5 20.5s2-.7 2-1.7-.9-1.8-2-1.8z" {...common} />
            <Path d="M17 11c-1.7 0-3-1.6-3-3.8C14 4.7 15.4 2 17.2 2c1.7 0 2.8 2 2.8 4.4 0 2.1-1 4.6-3 4.6z" {...common} />
            <Path d="M16.5 14c-1.1 0-2 .8-2 1.8s.9 1.7 2 1.7 2-.7 2-1.7-.9-1.8-2-1.8z" {...common} />
          </>
        );
      case 'baby':
        return (
          <>
            <Circle cx="12" cy="12" r="8.5" {...common} />
            <Path d="M12 3.5c0 2 1.5 3 3 3" {...common} />
            <Circle cx="9.2" cy="11.5" r="0.8" fill={color} stroke="none" />
            <Circle cx="14.8" cy="11.5" r="0.8" fill={color} stroke="none" />
            <Path d="M9.5 15.2a3.5 3.5 0 0 0 5 0" {...common} />
          </>
        );
      case 'shield-check':
        return (
          <>
            <Path d="M12 3l7.5 3v5.5c0 4.8-3.2 8.9-7.5 10-4.3-1.1-7.5-5.2-7.5-10V6L12 3z" {...common} />
            <Polyline points="9 12 11 14 15.5 9.5" {...common} />
          </>
        );
      case 'shield':
        return (
          <Path d="M12 3l7.5 3v5.5c0 4.8-3.2 8.9-7.5 10-4.3-1.1-7.5-5.2-7.5-10V6L12 3z" {...common} />
        );
      case 'heart':
        return (
          <Path
            d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.5 5 6.8 5c2 0 3.7 1.1 4.6 2.6.2.4 1 .4 1.2 0C13.5 6.1 15.2 5 17.2 5c3.3 0 5.1 3.4 4 6.4-1.7 4.4-9.2 9.1-9.2 9.1z"
            {...common}
          />
        );
      case 'leaf':
        return (
          <>
            <Path d="M19 5c-7 0-12 4.5-12 11a4 4 0 0 0 4 4c6.5 0 11-5 11-12V5h-3z" {...common} />
            <Path d="M5 19l8-8" {...common} />
          </>
        );
      case 'calendar':
        return (
          <>
            <Rect x="3.5" y="5" width="17" height="15.5" rx="2.5" {...common} />
            <Line x1="3.5" y1="9.5" x2="20.5" y2="9.5" {...common} />
            <Line x1="8" y1="3" x2="8" y2="6.5" {...common} />
            <Line x1="16" y1="3" x2="16" y2="6.5" {...common} />
          </>
        );
      case 'chevron-down':
        return <Polyline points="6 9 12 15 18 9" {...common} />;
      case 'chevron-right':
        return <Polyline points="9 6 15 12 9 18" {...common} />;
      case 'arrow-left':
        return (
          <>
            <Line x1="19" y1="12" x2="5" y2="12" {...common} />
            <Polyline points="11 6 5 12 11 18" {...common} />
          </>
        );
      case 'arrow-right':
        return (
          <>
            <Line x1="5" y1="12" x2="19" y2="12" {...common} />
            <Polyline points="13 6 19 12 13 18" {...common} />
          </>
        );
      case 'close':
        return (
          <>
            <Line x1="6" y1="6" x2="18" y2="18" {...common} />
            <Line x1="18" y1="6" x2="6" y2="18" {...common} />
          </>
        );
      case 'check-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Polyline points="8.5 12.2 11 14.7 15.8 9.5" {...common} />
          </>
        );
      case 'info':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Line x1="12" y1="11" x2="12" y2="16" {...common} />
            <Circle cx="12" cy="8" r="1" fill={color} stroke="none" />
          </>
        );
      case 'alert-triangle':
        return (
          <>
            <Path d="M10.3 4.2L2.4 18a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7L13.7 4.2a1.9 1.9 0 0 0-3.4 0z" {...common} />
            <Line x1="12" y1="9.5" x2="12" y2="13.5" {...common} />
            <Circle cx="12" cy="16.8" r="1" fill={color} stroke="none" />
          </>
        );
      case 'wifi-off':
        return (
          <>
            <Path d="M5 12.5a10 10 0 0 1 14 0" {...common} />
            <Path d="M8.5 16a5.5 5.5 0 0 1 7 0" {...common} />
            <Circle cx="12" cy="19.2" r="1" fill={color} stroke="none" />
            <Line x1="4" y1="4" x2="20" y2="20" {...common} />
          </>
        );
      case 'locate':
        return (
          <>
            <Circle cx="12" cy="12" r="6.5" {...common} />
            <Circle cx="12" cy="12" r="2" fill={color} stroke="none" />
            <Line x1="12" y1="2.5" x2="12" y2="5.5" {...common} />
            <Line x1="12" y1="18.5" x2="12" y2="21.5" {...common} />
            <Line x1="2.5" y1="12" x2="5.5" y2="12" {...common} />
            <Line x1="18.5" y1="12" x2="21.5" y2="12" {...common} />
          </>
        );
      case 'bell':
        return (
          <>
            <Path d="M18 15V10a6 6 0 1 0-12 0v5l-2 2.5h16L18 15z" {...common} />
            <Path d="M10 19.5a2 2 0 0 0 4 0" {...common} />
          </>
        );
      case 'sliders':
        return (
          <>
            <Line x1="4" y1="7" x2="20" y2="7" {...common} />
            <Circle cx="9" cy="7" r="2" fill="#FFFFFF" stroke={color} strokeWidth={strokeWidth} />
            <Line x1="4" y1="12" x2="20" y2="12" {...common} />
            <Circle cx="15" cy="12" r="2" fill="#FFFFFF" stroke={color} strokeWidth={strokeWidth} />
            <Line x1="4" y1="17" x2="20" y2="17" {...common} />
            <Circle cx="10" cy="17" r="2" fill="#FFFFFF" stroke={color} strokeWidth={strokeWidth} />
          </>
        );
      case 'trending-up':
        return (
          <>
            <Polyline points="21 7 13.5 14.5 9.5 10.5 3 17" {...common} />
            <Polyline points="16 7 21 7 21 12" {...common} />
          </>
        );
      case 'trending-down':
        return (
          <>
            <Polyline points="21 17 13.5 9.5 9.5 13.5 3 7" {...common} />
            <Polyline points="16 17 21 17 21 12" {...common} />
          </>
        );
      case 'minus':
        return <Line x1="5" y1="12" x2="19" y2="12" {...common} />;
    }
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityLabel={accessibilityLabel}
    >
      {renderGlyph()}
    </Svg>
  );
};
