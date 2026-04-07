import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, LayoutChangeEvent, ScrollView, Switch, PanResponder } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeInDown,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useAppState } from '@/utils/storage';
import { Colors } from '@/constants/theme';

const MIN = 0.02;
const MAX = 0.20;
const STEP = 0.01;
const LEGAL_LIMIT = 0.08;
const TRACK_HEIGHT = 10;
const THUMB_SIZE = 32;

function valueToPosition(value: number, width: number) {
  return ((value - MIN) / (MAX - MIN)) * width;
}

function positionToValue(pos: number, width: number) {
  const raw = MIN + (pos / width) * (MAX - MIN);
  const snapped = Math.round(raw / STEP) * STEP;
  return Math.min(MAX, Math.max(MIN, +snapped.toFixed(2)));
}

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '');
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

function mixChannel(start: number, end: number, amount: number) {
  return Math.round(start + (end - start) * amount);
}

function mixHex(startHex: string, endHex: string, amount: number) {
  const start = hexToRgb(startHex);
  const end = hexToRgb(endHex);

  return `#${[mixChannel(start.r, end.r, amount), mixChannel(start.g, end.g, amount), mixChannel(start.b, end.b, amount)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

function getThresholdDisplayColor(value: number) {
  const progress = (value - MIN) / (MAX - MIN);

  if (progress <= 0.5) {
    return mixHex(Colors.safe, Colors.warning, progress / 0.5);
  }

  return mixHex(Colors.warning, Colors.alert, (progress - 0.5) / 0.5);
}

export default function ThresholdScreen() {
  const router = useRouter();
  const { state, updateState } = useAppState();
  const [threshold, setThreshold] = useState(state.threshold);
  const [healthPreferences, setHealthPreferences] = useState(state.healthPreferences);
  const [trackWidth, setTrackWidth] = useState(0);
  const thumbX = useSharedValue(0);
  const dragStartX = useRef(0);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    setTrackWidth(width);
  }, []);

  const updateThreshold = useCallback((value: number) => {
    setThreshold(value);
  }, []);

  const setThumbPosition = useCallback((nextThreshold: number, animated = false) => {
    if (trackWidth <= 0) return;
    const nextX = valueToPosition(nextThreshold, trackWidth);
    thumbX.value = animated ? withTiming(nextX, { duration: 120 }) : nextX;
  }, [thumbX, trackWidth]);

  const updateFromPosition = useCallback((position: number, animated = false) => {
    if (trackWidth <= 0) return;
    const clamped = Math.min(Math.max(0, position), trackWidth);
    const nextThreshold = positionToValue(clamped, trackWidth);
    updateThreshold(nextThreshold);
    setThumbPosition(nextThreshold, animated);
  }, [setThumbPosition, trackWidth, updateThreshold]);

  useEffect(() => {
    setThumbPosition(threshold);
  }, [setThumbPosition, threshold]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => {
      dragStartX.current = thumbX.value;
      updateFromPosition(event.nativeEvent.locationX, true);
    },
    onPanResponderMove: (_event, gestureState) => {
      updateFromPosition(dragStartX.current + gestureState.dx);
    },
    onPanResponderRelease: (_event, gestureState) => {
      updateFromPosition(dragStartX.current + gestureState.dx, true);
    },
    onPanResponderTerminate: (_event, gestureState) => {
      updateFromPosition(dragStartX.current + gestureState.dx, true);
    },
  }), [thumbX, updateFromPosition]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value - THUMB_SIZE / 2 }],
  }));

  const color = getThresholdDisplayColor(threshold);
  const legalPos = trackWidth > 0 ? valueToPosition(LEGAL_LIMIT, trackWidth) : 0;

  const toggleRows = [
    { key: 'hydration', emoji: '💧', label: 'Breath humidity tracking' },
    { key: 'metabolism', emoji: '🔥', label: 'Ketone metabolism' },
    { key: 'respiratory', emoji: '🫁', label: 'Airway inflammation' },
    { key: 'stress', emoji: '🧠', label: 'VOC strain signal' },
  ] as const;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.header}>
          <Text style={styles.step}>Step 1 of 2</Text>
          <Text style={styles.title}>Set Your Threshold</Text>
          <Text style={styles.subtitle}>
            Choose the BAC level that should trigger a Safety Crew alert after each test.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260).duration(500)} style={styles.valueCard}>
          <Text style={styles.valueLabel}>Your Threshold</Text>
          <Text style={[styles.value, { color }]}>{threshold.toFixed(2)}</Text>
          <Text style={styles.valueHint}>
            {threshold <= 0.05 ? 'Very cautious' : threshold <= 0.08 ? 'Conservative' : threshold <= 0.12 ? 'Standard' : 'High tolerance'}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(420).duration(500)} style={styles.sliderSection}>
          <View style={styles.sliderContainer} onLayout={onLayout} {...panResponder.panHandlers}>
            {trackWidth > 0 ? (
              <Svg width={trackWidth} height={TRACK_HEIGHT} style={styles.track}>
                <Defs>
                  <LinearGradient id="sliderGrad" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={Colors.safe} />
                    <Stop offset="0.46" stopColor={Colors.warning} />
                    <Stop offset="1" stopColor={Colors.alert} />
                  </LinearGradient>
                </Defs>
                <Rect width={trackWidth} height={TRACK_HEIGHT} rx={TRACK_HEIGHT / 2} fill="url(#sliderGrad)" opacity={0.25} />
                <Rect width={trackWidth} height={TRACK_HEIGHT} rx={TRACK_HEIGHT / 2} fill="url(#sliderGrad)" />
              </Svg>
            ) : null}

            {trackWidth > 0 ? (
              <View style={[styles.legalMarker, { left: legalPos }]}>
                <View style={styles.legalLine} />
                <Text style={styles.legalLabel}>0.08{'\n'}Legal</Text>
              </View>
            ) : null}

            <Animated.View pointerEvents="none" style={[styles.thumb, thumbStyle, { borderColor: color }]}>
              <View style={[styles.thumbDot, { backgroundColor: color }]} />
            </Animated.View>
          </View>

          <View style={styles.rangeLabels}>
            <Text style={styles.rangeLabel}>{MIN.toFixed(2)}</Text>
            <Text style={styles.rangeLabel}>{MAX.toFixed(2)}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(560).duration(500)} style={styles.prefCard}>
          <Text style={styles.prefTitle}>Health Tracking Preferences</Text>
          <View style={styles.prefList}>
            {toggleRows.map((row) => (
              <View key={row.key} style={styles.prefRow}>
                <View style={styles.prefCopy}>
                  <Text style={styles.prefLabel}>{row.emoji} {row.label}</Text>
                </View>
                <Switch
                  value={healthPreferences[row.key]}
                  onValueChange={(value) =>
                    setHealthPreferences((current) => ({ ...current, [row.key]: value }))
                  }
                  trackColor={{ false: Colors.cardBorder, true: 'rgba(15,163,177,0.45)' }}
                  thumbColor={healthPreferences[row.key] ? Colors.primary : '#E2E8F0'}
                  ios_backgroundColor={Colors.cardBorder}
                />
              </View>
            ))}
          </View>
          <Text style={styles.prefHint}>Biomarker sensors expanding soon. BAC is live today.</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(700).duration(500)} style={styles.infoCard}>
          <Text style={styles.infoTitle}>How it works</Text>
          <Text style={styles.infoText}>
            If your simulated BAC rises above this threshold, BreathEasy alerts your Safety Crew while layering in the rest of your breath analytics preview.
          </Text>
        </Animated.View>

        <View style={styles.buttonArea}>
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={() => {
              updateState({ threshold, healthPreferences });
              router.push('/setup/contacts');
            }}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 50,
  },
  header: {
    marginBottom: 32,
  },
  step: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    marginTop: 8,
    lineHeight: 22,
  },
  valueCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 32,
  },
  valueLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 56,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginVertical: 4,
  },
  valueHint: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  sliderSection: {
    marginBottom: 28,
  },
  sliderContainer: {
    height: 76,
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  track: {
    position: 'absolute',
  },
  legalMarker: {
    position: 'absolute',
    top: 24,
    alignItems: 'center',
    transform: [{ translateX: -0.5 }],
  },
  legalLine: {
    width: 2,
    height: 26,
    backgroundColor: Colors.textMuted,
    borderRadius: 1,
  },
  legalLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 13,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: Colors.surface,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  thumbDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
    paddingHorizontal: 4,
  },
  rangeLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  prefCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 20,
  },
  prefTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  prefList: {
    gap: 14,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prefCopy: {
    flex: 1,
    paddingRight: 16,
  },
  prefLabel: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  prefHint: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 16,
    lineHeight: 19,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  infoTitle: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  buttonArea: {
    marginTop: 24,
    marginBottom: 8,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonPressed: {
    backgroundColor: Colors.primaryDark,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
