import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BacGauge } from '@/components/BacGauge';
import { BiomarkerGrid } from '@/components/BiomarkerGrid';
import { Colors } from '@/constants/theme';
import {
  formatChartMeasurement,
  getChartMeasurement,
} from '@/utils/biomarkers';
import { useAppState } from '@/utils/storage';

type HistoryParams = {
  id: string;
  bac: string;
  threshold: string;
  timestamp: string;
  status: 'safe' | 'alert';
  hydration: string;
  metabolism: 'Normal' | 'Elevated' | 'High';
  respiratory: 'Good' | 'Fair' | 'Poor';
  stress: 'Low' | 'Moderate' | 'High';
  alertsSent?: string;
};

export default function HistoryDetailScreen() {
  const router = useRouter();
  const { state } = useAppState();
  const params = useLocalSearchParams<HistoryParams>();
  const stored = state.testHistory.find((entry) => entry.id === params.id);

  const bac = parseFloat(params.bac || stored?.bac?.toString() || '0');
  const threshold = parseFloat(params.threshold || stored?.threshold?.toString() || '0.05');
  const timestamp = Number(params.timestamp || stored?.timestamp || Date.now());
  const status = (params.status || stored?.status || 'safe') as 'safe' | 'alert';
  const hydration = Number(params.hydration || stored?.hydration || 72);
  const metabolism = params.metabolism || stored?.metabolism || 'Normal';
  const respiratory = params.respiratory || stored?.respiratory || 'Good';
  const stress = params.stress || stored?.stress || 'Low';
  const alertsSent = params.alertsSent === 'true' || stored?.alertsSent || false;

  const sample = { bac, hydration, metabolism, respiratory, stress };
  const measuredSignals = [
    { label: 'Ethanol', value: formatChartMeasurement('bac', getChartMeasurement('bac', sample)) },
    { label: 'Water Vapor', value: formatChartMeasurement('hydration', getChartMeasurement('hydration', sample)) },
    { label: 'Acetone', value: formatChartMeasurement('metabolism', getChartMeasurement('metabolism', sample)) },
    { label: 'Nitric Oxide', value: formatChartMeasurement('respiratory', getChartMeasurement('respiratory', sample)) },
    { label: 'Isoprene', value: formatChartMeasurement('stress', getChartMeasurement('stress', sample)) },
  ];

  const testDate = new Date(timestamp);
  const accent = status === 'safe' ? Colors.safe : Colors.alert;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} bounces={false}>
      <Animated.View entering={FadeInDown.delay(120).duration(500)} style={styles.header}>
        <Text style={styles.eyebrow}>Breath History</Text>
        <Text style={styles.title}>BAC First, Full Breath Report Below</Text>
        <Text style={styles.subtitle}>
          {testDate.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })} at{' '}
          {testDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(240).duration(700)} style={styles.gaugeArea}>
        <BacGauge bac={bac} threshold={threshold} size={220} />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(360).duration(500)} style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Status</Text>
          <Text style={[styles.summaryValue, { color: accent }]}>
            {status === 'safe' ? 'Under Limit' : 'Over Limit'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>BAC</Text>
          <Text style={styles.summaryValue}>{bac.toFixed(3)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Threshold</Text>
          <Text style={styles.summaryValue}>{threshold.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Safety Crew Alerted</Text>
          <Text style={styles.summaryValue}>{alertsSent ? 'Yes' : 'No'}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(460).duration(500)} style={styles.measurementsCard}>
        <Text style={styles.sectionTitle}>Measured Signals</Text>
        {measuredSignals.map((signal, index) => (
          <View key={signal.label}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{signal.label}</Text>
              <Text style={styles.summaryValue}>{signal.value}</Text>
            </View>
          </View>
        ))}
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(560).duration(500)} style={styles.reportArea}>
        <BiomarkerGrid metrics={{ hydration, metabolism, respiratory, stress }} />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(660).duration(500)} style={styles.buttonArea}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Back to Breath History</Text>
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
    paddingTop: 76,
    paddingHorizontal: 24,
    paddingBottom: 48,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
  },
  eyebrow: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
    marginTop: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  gaugeArea: {
    marginVertical: 10,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  measurementsCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginTop: 18,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 12,
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  summaryValue: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
  },
  reportArea: {
    width: '100%',
    marginTop: 18,
  },
  buttonArea: {
    width: '100%',
    marginTop: 22,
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
