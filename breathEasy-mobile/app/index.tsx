import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useAppState } from '@/utils/storage';
import { Colors } from '@/constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const { state, isLoading } = useAppState();

  const ring1 = useSharedValue(1);
  const ring2 = useSharedValue(1);
  const ring3 = useSharedValue(1);
  const ring1Opacity = useSharedValue(0.38);
  const ring2Opacity = useSharedValue(0.3);
  const ring3Opacity = useSharedValue(0.24);

  useEffect(() => {
    if (!isLoading && state.setupComplete) {
      router.replace('/(tabs)');
    }
  }, [isLoading, router, state.setupComplete]);

  useEffect(() => {
    ring1.value = withRepeat(withTiming(1.85, { duration: 2500 }), -1, false);
    ring1Opacity.value = withRepeat(withTiming(0, { duration: 2500 }), -1, false);

    ring2.value = withDelay(800, withRepeat(withTiming(1.85, { duration: 2500 }), -1, false));
    ring2Opacity.value = withDelay(800, withRepeat(withTiming(0, { duration: 2500 }), -1, false));

    ring3.value = withDelay(1600, withRepeat(withTiming(1.85, { duration: 2500 }), -1, false));
    ring3Opacity.value = withDelay(1600, withRepeat(withTiming(0, { duration: 2500 }), -1, false));
  }, [ring1, ring1Opacity, ring2, ring2Opacity, ring3, ring3Opacity]);

  const ringStyle1 = useAnimatedStyle(() => ({
    transform: [{ scale: ring1.value }],
    opacity: ring1Opacity.value,
  }));
  const ringStyle2 = useAnimatedStyle(() => ({
    transform: [{ scale: ring2.value }],
    opacity: ring2Opacity.value,
  }));
  const ringStyle3 = useAnimatedStyle(() => ({
    transform: [{ scale: ring3.value }],
    opacity: ring3Opacity.value,
  }));

  if (isLoading) return <View style={styles.container} />;

  return (
    <View style={styles.container}>
      <View style={styles.heroContent}>
        <View style={styles.logoArea}>
          <Animated.View style={[styles.ringPrimary, ringStyle1]} />
          <Animated.View style={[styles.ringSecondary, ringStyle2]} />
          <Animated.View style={[styles.ringPrimary, ringStyle3]} />
          <Animated.View entering={FadeIn.duration(800)} style={styles.logoCircle}>
            <Svg width={60} height={60} viewBox="0 0 60 60">
              <Circle cx={30} cy={30} r={6} fill={Colors.primary} />
              <Circle cx={30} cy={30} r={16} stroke={Colors.primary} strokeWidth={2} fill="none" opacity={0.7} />
              <Circle cx={30} cy={30} r={26} stroke={Colors.secondary} strokeWidth={2} fill="none" opacity={0.45} />
            </Svg>
          </Animated.View>
        </View>

        <Animated.Text entering={FadeInDown.delay(300).duration(600)} style={styles.title}>
          BreathEasy
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(500).duration(600)} style={styles.subtitle}>
          Your breath knows more than you think.
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(650).duration(600)} style={styles.tagline}>
          One breath. Five biomarkers. A complete health snapshot.
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(800).duration(600)} style={styles.description}>
          See how one breath can reveal alcohol, breath humidity, ketone metabolism, airway inflammation, and VOC strain in a single snapshot.
        </Animated.Text>
      </View>

      <Animated.View entering={FadeInDown.delay(1000).duration(600)} style={styles.buttonArea}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={() => router.push('/setup/threshold')}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  heroContent: {
    width: '100%',
    alignItems: 'center',
    marginTop: -56,
  },
  logoArea: {
    width: 170,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  ringPrimary: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  ringSecondary: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: Colors.secondary,
  },
  logoCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -1,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 17,
    color: Colors.secondary,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 24,
  },
  tagline: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 22,
  },
  description: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 16,
  },
  buttonArea: {
    position: 'absolute',
    bottom: 46,
    left: 30,
    right: 30,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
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
    letterSpacing: 0.5,
  },
});
