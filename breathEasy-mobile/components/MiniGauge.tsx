import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '@/constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface MiniGaugeProps {
  value: number;
  maxValue: number;
  size?: number;
  color: string;
  label: string;
  displayValue?: string;
}

export function MiniGauge({ value, maxValue, size = 50, color, label, displayValue }: MiniGaugeProps) {
  const strokeWidth = 4;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const progress = useSharedValue(0);

  useEffect(() => {
    const target = Math.min(value / maxValue, 1);
    progress.value = withTiming(target, { duration: 1000, easing: Easing.out(Easing.cubic) });
  }, [value, maxValue]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const renderedValue = displayValue ?? Math.round(value).toString();
  const fontSize =
    renderedValue.length > 5 ? size * 0.11 : renderedValue.length > 3 ? size * 0.145 : size * 0.22;

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={Colors.card}
            strokeWidth={strokeWidth}
            fill="none"
          />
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
        <View style={[styles.centerText, { width: size, height: size }]}>
          <Text style={[styles.value, { color, fontSize, lineHeight: fontSize * 1.05 }]} numberOfLines={1}>
            {renderedValue}
          </Text>
        </View>
      </View>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  label: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
});
