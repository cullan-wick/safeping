import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BacGauge } from '@/components/BacGauge';
import { BiomarkerGrid } from '@/components/BiomarkerGrid';
import { Colors } from '@/constants/theme';
import { useAppState } from '@/utils/storage';

export default function SafeResultScreen() {
  const router = useRouter();
  const { state } = useAppState();
  const params = useLocalSearchParams<{
    bac: string;
    threshold: string;
    hydration: string;
    metabolism: 'Normal' | 'Elevated' | 'High';
    respiratory: 'Good' | 'Fair' | 'Poor';
    stress: 'Low' | 'Moderate' | 'High';
  }>();

  const latest = state.testHistory[0];
  const bac = parseFloat(params.bac || latest?.bac?.toString() || '0');
  const threshold = parseFloat(params.threshold || latest?.threshold?.toString() || '0.06');
  const hydration = Number(params.hydration || latest?.hydration || 72);
  const metabolism = params.metabolism || latest?.metabolism || 'Normal';
  const respiratory = params.respiratory || latest?.respiratory || 'Good';
  const stress = params.stress || latest?.stress || 'Low';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} bounces={false}>
      <View style={styles.glowCircle} />

      <Animated.View entering={FadeInDown.delay(220).duration(600)} style={styles.header}>
        <Text style={styles.checkmark}>✓</Text>
        <Text style={styles.title}>You&apos;re Safe</Text>
        <Text style={styles.subtitle}>Your BAC is below your threshold, and your breath snapshot looks steady.</Text>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(420).duration(800)} style={styles.gaugeArea}>
        <BacGauge bac={bac} threshold={threshold} size={230} />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(620).duration(600)} style={styles.detailCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Your Reading</Text>
          <Text style={[styles.detailValue, { color: Colors.safe }]}>{bac.toFixed(3)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Your Threshold</Text>
          <Text style={styles.detailValue}>{threshold.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <View style={styles.safeBadge}>
            <Text style={styles.safeBadgeText}>Under Limit</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(760).duration(600)} style={styles.reportArea}>
        <BiomarkerGrid
          metrics={{ hydration, metabolism, respiratory, stress }}
          footerText="Full analytics available in your Health Timeline →"
        />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(920).duration(600)} style={styles.buttonArea}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={() => router.replace('/(tabs)')}
        >
          <Text style={styles.buttonText}>Back to Dashboard</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    alignItems: 'center',
    paddingTop: 76,
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  glowCircle: {
    position: 'absolute',
    top: 46,
    left: '50%',
    marginLeft: -150,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.safe,
    opacity: 0.05,
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
  },
  checkmark: {
    fontSize: 48,
    color: Colors.safe,
    fontWeight: '800',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.safe,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 8,
    lineHeight: 21,
    textAlign: 'center',
  },
  gaugeArea: {
    marginVertical: 14,
  },
  detailCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailLabel: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  detailValue: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
  },
  safeBadge: {
    backgroundColor: 'rgba(16,185,129,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  safeBadgeText: {
    color: Colors.safe,
    fontSize: 13,
    fontWeight: '700',
  },
  reportArea: {
    width: '100%',
    marginTop: 18,
  },
  buttonArea: {
    width: '100%',
    marginTop: 24,
  },
  button: {
    backgroundColor: Colors.safe,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: Colors.safe,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonPressed: {
    backgroundColor: Colors.safeDark,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
