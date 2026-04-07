import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { getBacColor } from '@/utils/bac';
import { Colors } from '@/constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface BacGaugeProps {
  bac: number;
  threshold: number;
  size?: number;
  animated?: boolean;
}

export function BacGauge({ bac, threshold, size = 220, animated = true }: BacGaugeProps) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const maxBac = 0.20;
  const center = size / 2;

  const progress = useSharedValue(0);

  useEffect(() => {
    const target = Math.min(bac / maxBac, 1);
    if (animated) {
      progress.value = withTiming(target, { duration: 1500, easing: Easing.out(Easing.cubic) });
    } else {
      progress.value = target;
    }
  }, [bac, animated]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const color = getBacColor(bac);
  const thresholdAngle = (threshold / maxBac) * 360;
  const thresholdRad = ((thresholdAngle - 90) * Math.PI) / 180;
  const markerX = center + (radius) * Math.cos(thresholdRad);
  const markerY = center + (radius) * Math.sin(thresholdRad);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background ring */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={Colors.card}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Threshold marker dot */}
        <Circle
          cx={markerX}
          cy={markerY}
          r={4}
          fill={Colors.textMuted}
        />
        {/* Progress ring */}
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      {/* Center text overlay */}
      <View style={[styles.centerText, { width: size, height: size }]}>
        <Text style={[styles.bacValue, { color, fontSize: size * 0.18 }]}>
          {bac.toFixed(3)}
        </Text>
        <Text style={styles.bacLabel}>BAC</Text>
        <View style={styles.thresholdRow}>
          <Text style={styles.thresholdLabel}>Limit: </Text>
          <Text style={[styles.thresholdValue, { color: Colors.textSecondary }]}>
            {threshold.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bacValue: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  bacLabel: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2,
    marginTop: 2,
  },
  thresholdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  thresholdLabel: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  thresholdValue: {
    fontSize: 12,
    fontWeight: '600',
  },
});
