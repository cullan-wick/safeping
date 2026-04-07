import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withDelay,
  withSequence,
  Easing,
  runOnJS,
  FadeIn,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useAppState } from '@/utils/storage';
import { generateBreathMetrics, getBacStatus } from '@/utils/biomarkers';
import { Colors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Phase = 'ready' | 'countdown' | 'blowing' | 'processing';

const PROCESSING_LINES = [
  '✓ BAC detected',
  '✓ Water vapor analyzed',
  '✓ Acetone signal read',
  '✓ Nitric oxide check complete',
  '✓ Isoprene pattern processed',
];

export default function BreathTestScreen() {
  const router = useRouter();
  const { state, addTestResult } = useAppState();
  const [phase, setPhase] = useState<Phase>('ready');
  const [countdownNum, setCountdownNum] = useState(3);
  const [blowTimer, setBlowTimer] = useState(5);

  // Ready phase animations
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);
  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0);

  // Countdown animation
  const countScale = useSharedValue(0.5);
  const countOpacity = useSharedValue(0);

  // Blowing animation
  const blowProgress = useSharedValue(0);
  const breathRing1 = useSharedValue(1);
  const breathRing1Op = useSharedValue(0.5);
  const breathRing2 = useSharedValue(1);
  const breathRing2Op = useSharedValue(0.5);
  const breathRing3 = useSharedValue(1);
  const breathRing3Op = useSharedValue(0.5);

  // Processing animation
  const spinAngle = useSharedValue(0);

  // Ready pulse
  useEffect(() => {
    if (phase !== 'ready') return;
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200 }),
        withTiming(0.6, { duration: 1200 })
      ),
      -1
    );
    ring1Scale.value = withRepeat(withTiming(2, { duration: 2000 }), -1);
    ring1Opacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 100 }),
        withTiming(0, { duration: 1900 })
      ),
      -1
    );
    ring2Scale.value = withDelay(
      1000,
      withRepeat(withTiming(2, { duration: 2000 }), -1)
    );
    ring2Opacity.value = withDelay(
      1000,
      withRepeat(
        withSequence(
          withTiming(0.4, { duration: 100 }),
          withTiming(0, { duration: 1900 })
        ),
        -1
      )
    );
  }, [phase]);

  // Countdown sequence
  useEffect(() => {
    if (phase !== 'countdown') return;
    let num = 3;
    setCountdownNum(num);

    const animateNumber = () => {
      countScale.value = 0.3;
      countOpacity.value = 0;
      countScale.value = withSequence(
        withTiming(1.2, { duration: 300, easing: Easing.out(Easing.back(2)) }),
        withTiming(1, { duration: 200 }),
        withTiming(0.8, { duration: 300, easing: Easing.in(Easing.ease) })
      );
      countOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(1, { duration: 400 }),
        withTiming(0, { duration: 200 })
      );
    };

    animateNumber();
    const interval = setInterval(() => {
      num -= 1;
      if (num <= 0) {
        clearInterval(interval);
        setPhase('blowing');
        return;
      }
      setCountdownNum(num);
      animateNumber();
    }, 900);

    return () => clearInterval(interval);
  }, [phase]);

  // Blowing phase
  useEffect(() => {
    if (phase !== 'blowing') return;
    setBlowTimer(5);
    blowProgress.value = withTiming(1, {
      duration: 5000,
      easing: Easing.linear,
    });

    // Breathing rings
    breathRing1.value = withRepeat(
      withSequence(
        withTiming(1.6, { duration: 800 }),
        withTiming(1, { duration: 0 })
      ),
      -1
    );
    breathRing1Op.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 800 }),
        withTiming(0.5, { duration: 0 })
      ),
      -1
    );
    breathRing2.value = withDelay(
      300,
      withRepeat(
        withSequence(
          withTiming(1.6, { duration: 800 }),
          withTiming(1, { duration: 0 })
        ),
        -1
      )
    );
    breathRing2Op.value = withDelay(
      300,
      withRepeat(
        withSequence(
          withTiming(0, { duration: 800 }),
          withTiming(0.5, { duration: 0 })
        ),
        -1
      )
    );
    breathRing3.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(1.6, { duration: 800 }),
          withTiming(1, { duration: 0 })
        ),
        -1
      )
    );
    breathRing3Op.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(0, { duration: 800 }),
          withTiming(0.5, { duration: 0 })
        ),
        -1
      )
    );

    const countdown = setInterval(() => {
      setBlowTimer(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          setPhase('processing');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [phase]);

  // Processing phase
  const finishTest = useCallback(() => {
    const metrics = generateBreathMetrics(state.threshold, state.demoMode);
    const status = getBacStatus(metrics.bac, state.threshold);
    const result = addTestResult({
      timestamp: Date.now(),
      bac: metrics.bac,
      threshold: state.threshold,
      status,
      alertsSent: status === 'alert',
      hydration: metrics.hydration,
      metabolism: metrics.metabolism,
      respiratory: metrics.respiratory,
      stress: metrics.stress,
    });
    router.push({
      pathname: status === 'safe' ? '/result/safe' : '/result/alert',
      params: {
        bac: result.bac.toString(),
        threshold: state.threshold.toString(),
        hydration: result.hydration.toString(),
        metabolism: result.metabolism,
        respiratory: result.respiratory,
        stress: result.stress,
      },
    });
    setTimeout(() => setPhase('ready'), 500);
  }, [addTestResult, router, state.demoMode, state.threshold]);

  useEffect(() => {
    if (phase !== 'processing') return;
    spinAngle.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1
    );
    const timer = setTimeout(() => {
      finishTest();
    }, 2500);
    return () => clearTimeout(timer);
  }, [phase, finishTest]);

  // Animated styles
  const readyCircleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));
  const ringStyle1 = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));
  const ringStyle2 = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));
  const countStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countScale.value }],
    opacity: countOpacity.value,
  }));

  const breathRingStyle1 = useAnimatedStyle(() => ({
    transform: [{ scale: breathRing1.value }],
    opacity: breathRing1Op.value,
  }));
  const breathRingStyle2 = useAnimatedStyle(() => ({
    transform: [{ scale: breathRing2.value }],
    opacity: breathRing2Op.value,
  }));
  const breathRingStyle3 = useAnimatedStyle(() => ({
    transform: [{ scale: breathRing3.value }],
    opacity: breathRing3Op.value,
  }));

  const progressProps = useAnimatedProps(() => {
    const circumference = 2 * Math.PI * 90;
    return {
      strokeDashoffset: circumference * (1 - blowProgress.value),
    };
  });

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinAngle.value}deg` }],
  }));

  const circleSize = 200;
  const circumference = 2 * Math.PI * 90;

  return (
    <View style={styles.container}>
      {phase === 'ready' && (
        <Animated.View entering={FadeIn.duration(400)} style={styles.center}>
          <View style={styles.circleArea}>
            <Animated.View style={[styles.pulseRing, ringStyle1]} />
            <Animated.View style={[styles.pulseRing, ringStyle2]} />
            <Pressable onPress={() => setPhase('countdown')}>
              <Animated.View style={[styles.readyCircle, readyCircleStyle]}>
                <Text style={styles.readyIcon}>🫁</Text>
              </Animated.View>
            </Pressable>
          </View>
          <Text style={styles.readyText}>Breathalyzer Demo Ready</Text>
          <Text style={styles.readyHint}>
            This sequence is simulated today. In the real product, you&apos;d blow into the BreathEasy breathalyzer.
          </Text>
        </Animated.View>
      )}

      {phase === 'countdown' && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.center}>
          <Animated.View style={[styles.countdownContainer, countStyle]}>
            <Text style={styles.countdownNum}>{countdownNum}</Text>
          </Animated.View>
          <Text style={styles.countdownLabel}>Get ready...</Text>
        </Animated.View>
      )}

      {phase === 'blowing' && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.center}>
          <View style={styles.circleArea}>
            <Animated.View style={[styles.breathRing, breathRingStyle1]} />
            <Animated.View style={[styles.breathRing, breathRingStyle2]} />
            <Animated.View style={[styles.breathRing, breathRingStyle3]} />

            <View style={styles.progressRingContainer}>
              <Svg width={circleSize} height={circleSize}>
                <Circle
                  cx={circleSize / 2}
                  cy={circleSize / 2}
                  r={90}
                  stroke={Colors.card}
                  strokeWidth={8}
                  fill="none"
                />
                <AnimatedCircle
                  cx={circleSize / 2}
                  cy={circleSize / 2}
                  r={90}
                  stroke={Colors.secondary}
                  strokeWidth={8}
                  fill="none"
                  strokeDasharray={circumference}
                  animatedProps={progressProps}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${circleSize / 2} ${circleSize / 2})`}
                />
              </Svg>
              <View style={styles.timerOverlay}>
                <Text style={styles.timerNum}>{blowTimer}</Text>
                <Text style={styles.timerUnit}>sec</Text>
              </View>
            </View>
          </View>
          <Text style={styles.blowText}>Capturing breath sample...</Text>
          <Text style={styles.blowHint}>
            In the final product, this is where the breathalyzer would read your sample in real time.
          </Text>
        </Animated.View>
      )}

      {phase === 'processing' && (
        <Animated.View entering={ZoomIn.duration(300)} style={styles.center}>
          <Animated.View style={[styles.spinnerContainer, spinStyle]}>
            <Svg width={100} height={100}>
              <Circle
                cx={50}
                cy={50}
                r={40}
                stroke={Colors.cardBorder}
                strokeWidth={6}
                fill="none"
              />
              <Circle
                cx={50}
                cy={50}
                r={40}
                stroke={Colors.primary}
                strokeWidth={6}
                fill="none"
                strokeDasharray={`${2 * Math.PI * 40 * 0.3} ${2 * Math.PI * 40 * 0.7}`}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>
          <Text style={styles.processingText}>Analyzing breath biomarkers...</Text>
          <Text style={styles.processingHint}>Building your full breath report</Text>
          <View style={styles.processingList}>
            {PROCESSING_LINES.map((line, index) => (
              <Animated.Text
                key={line}
                entering={FadeInDown.delay(180 + index * 400).duration(260)}
                style={styles.processingLine}
              >
                {line}
              </Animated.Text>
            ))}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  circleArea: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  readyCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.surface,
    borderWidth: 3,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyIcon: {
    fontSize: 48,
  },
  pulseRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  readyText: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  readyHint: {
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 300,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  countdownContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.surface,
    borderWidth: 3,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  countdownNum: {
    color: Colors.primary,
    fontSize: 72,
    fontWeight: '800',
  },
  countdownLabel: {
    color: Colors.textSecondary,
    fontSize: 20,
    fontWeight: '600',
  },
  breathRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: Colors.secondary,
  },
  progressRingContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  timerNum: {
    color: Colors.secondary,
    fontSize: 48,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  timerUnit: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    marginTop: -4,
  },
  blowText: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
  },
  blowHint: {
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 6,
    textAlign: 'center',
    maxWidth: 300,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  spinnerContainer: {
    marginBottom: 32,
  },
  processingText: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
  },
  processingHint: {
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 6,
    textAlign: 'center',
    maxWidth: 300,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  processingList: {
    marginTop: 18,
    gap: 8,
    width: Math.min(SCREEN_WIDTH - 72, 320),
  },
  processingLine: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'left',
  },
});
