import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAppState } from '@/utils/storage';
import { HealthSummaryCard } from '@/components/HealthSummaryCard';
import { TrendChart } from '@/components/TrendChart';
import { Colors } from '@/constants/theme';
import { DEMO_HISTORY_DATA, getBiomarkerColor } from '@/utils/biomarkers';
import type { DemoMode } from '@/utils/bac';
import type { TestResult } from '@/utils/storage';

function getDemoHistory(threshold: number): TestResult[] {
  return DEMO_HISTORY_DATA.slice(-5).reverse().map((item, index) => ({
    id: `demo-${index}`,
    timestamp: item.timestamp,
    bac: item.bac,
    threshold,
    status: item.bac >= threshold ? 'alert' : 'safe',
    alertsSent: item.bac >= threshold,
    hydration: item.hydration,
    metabolism: item.metabolism,
    respiratory: item.respiratory,
    stress: item.stress,
  }));
}

const HEALTH_INSIGHTS = [
  'Your average BAC on weekends is 0.06 — 25% lower than last month',
  'Breath humidity tends to drop after 11pm — try drinking water between rounds',
  "You've tested 3 times this week — consistency builds better data",
];

export default function DashboardScreen() {
  const router = useRouter();
  const { state, updateState } = useAppState();
  const { width } = useWindowDimensions();
  const [showDemo, setShowDemo] = useState(false);
  const tapCount = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const timelineTests =
    [...getDemoHistory(state.threshold), ...state.testHistory]
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-10);
  const recentTests =
    [...getDemoHistory(state.threshold), ...state.testHistory]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
  const latestTest = state.testHistory[0];
  const chartWidth = Math.max(width - 84, 220);
  const chartData = timelineTests.map((test) => ({ timestamp: test.timestamp, value: test.bac }));
  const chartValues = chartData.map((point) => point.value);
  const chartLatest = chartValues.at(-1);
  const chartAverage = chartValues.length
    ? chartValues.reduce((sum, value) => sum + value, 0) / chartValues.length
    : undefined;
  const chartPeak = chartValues.length ? Math.max(...chartValues) : undefined;

  const handleLogoTap = () => {
    tapCount.current += 1;
    if (tapTimer.current) clearTimeout(tapTimer.current);

    if (tapCount.current >= 5) {
      tapCount.current = 0;
      setShowDemo((value) => !value);
      return;
    }

    tapTimer.current = setTimeout(() => {
      tapCount.current = 0;
    }, 1500);
  };

  const demoOptions: { key: DemoMode; label: string; desc: string }[] = [
    { key: 'auto', label: 'Auto 50/50', desc: 'Balanced demo mix' },
    { key: 'force_safe', label: 'Force Safe', desc: 'Always under threshold' },
    { key: 'force_alert', label: 'Force Alert', desc: 'Always trigger crew alert' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInDown.duration(450)} style={styles.header}>
        <Pressable onPress={handleLogoTap} style={styles.logoRow}>
          <Text style={styles.logo}>BreathEasy</Text>
          <Text style={styles.logoSubtitle}>Your breath knows more than you think.</Text>
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(450)}>
        <HealthSummaryCard latestTest={latestTest} />
      </Animated.View>

      {showDemo ? (
        <Animated.View entering={FadeInDown.delay(150).duration(300)} style={styles.demoPanel}>
          <Text style={styles.demoTitle}>Demo Mode</Text>
          <View style={styles.demoRow}>
            {demoOptions.map((option) => (
              <Pressable
                key={option.key}
                style={[
                  styles.demoChip,
                  state.demoMode === option.key && styles.demoChipActive,
                ]}
                onPress={() => updateState({ demoMode: option.key })}
              >
                <Text
                  style={[
                    styles.demoChipText,
                    state.demoMode === option.key && styles.demoChipTextActive,
                  ]}
                >
                  {option.label}
                </Text>
                <Text style={styles.demoChipDesc}>{option.desc}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(200).duration(450)} style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>Breath History</Text>
            <Text style={styles.sectionTitle}>BAC first, full report on tap</Text>
          </View>
        </View>

        <View style={styles.historyStatsRow}>
          <View style={styles.historyStatChip}>
            <Text style={styles.historyStatLabel}>Latest</Text>
            <Text style={styles.historyStatValue}>
              {chartLatest !== undefined ? chartLatest.toFixed(3) : '--'}
            </Text>
          </View>
          <View style={styles.historyStatChip}>
            <Text style={styles.historyStatLabel}>Avg 10 Tests</Text>
            <Text style={styles.historyStatValue}>
              {chartAverage !== undefined ? chartAverage.toFixed(3) : '--'}
            </Text>
          </View>
          <View style={styles.historyStatChip}>
            <Text style={styles.historyStatLabel}>Peak</Text>
            <Text style={styles.historyStatValue}>
              {chartPeak !== undefined ? chartPeak.toFixed(3) : '--'}
            </Text>
          </View>
        </View>

        <TrendChart
          data={chartData}
          width={chartWidth}
          height={164}
          color={Colors.primary}
          compact
          valueFormatter={(value) => value.toFixed(3)}
        />

        <View style={styles.historyList}>
          {recentTests.map((test) => {
            const date = new Date(test.timestamp);
            const color = getBiomarkerColor('bac', test.bac);

            return (
              <Pressable
                key={test.id}
                style={({ pressed }) => [
                  styles.historyRow,
                  pressed && styles.historyRowPressed,
                ]}
                hitSlop={6}
                onPress={() =>
                  router.push({
                    pathname: '/history/[id]',
                    params: {
                      id: test.id,
                      bac: test.bac.toString(),
                      threshold: test.threshold.toString(),
                      timestamp: test.timestamp.toString(),
                      status: test.status,
                      hydration: test.hydration.toString(),
                      metabolism: test.metabolism,
                      respiratory: test.respiratory,
                      stress: test.stress,
                      alertsSent: String(test.alertsSent),
                    },
                  })
                }
              >
                <View style={[styles.historyDot, { backgroundColor: color }]} />
                <View style={styles.historyInfo}>
                  <Text style={styles.historyBac}>{test.bac.toFixed(3)} BAC</Text>
                  <Text style={styles.historyMeta}>
                    {date.toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                    {date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </Text>
                  <Text style={styles.historyHint}>BAC shows first. Tap for the full breath report.</Text>
                </View>
                <View style={styles.historyAction}>
                  <Text style={[styles.historyTag, { color }]}>
                    {test.status === 'safe' ? 'Stable' : 'Alert'}
                  </Text>
                  <Text style={styles.historyChevron}>›</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).duration(450)} style={styles.sectionCard}>
        <Text style={styles.sectionEyebrow}>Health Insights</Text>
        <Text style={styles.sectionTitle}>Signals worth noticing</Text>
        <View style={styles.insightsList}>
          {HEALTH_INSIGHTS.map((insight) => (
            <View key={insight} style={styles.insightRow}>
              <View style={styles.insightDot} />
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 70,
  },
  header: {
    marginBottom: 18,
  },
  logoRow: {
    gap: 4,
  },
  logo: {
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  logoSubtitle: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  demoPanel: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  demoTitle: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  demoRow: {
    gap: 10,
  },
  demoChip: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  demoChipActive: {
    borderColor: Colors.secondary,
    backgroundColor: 'rgba(84,210,210,0.12)',
  },
  demoChipText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  demoChipTextActive: {
    color: Colors.secondary,
  },
  demoChipDesc: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  sectionEyebrow: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  historyList: {
    marginTop: 30,
    gap: 10,
  },
  historyStatsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  historyStatChip: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  historyStatLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  historyStatValue: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    minHeight: 82,
  },
  historyRowPressed: {
    transform: [{ scale: 0.99 }],
    borderColor: Colors.secondary,
    backgroundColor: 'rgba(84,210,210,0.08)',
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  historyInfo: {
    flex: 1,
    marginLeft: 12,
  },
  historyBac: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  historyMeta: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 3,
  },
  historyHint: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  historyAction: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  historyTag: {
    fontSize: 12,
    fontWeight: '700',
  },
  historyChevron: {
    color: Colors.textMuted,
    fontSize: 24,
    lineHeight: 24,
    marginTop: 6,
  },
  insightsList: {
    marginTop: 16,
    gap: 12,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  insightDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.secondary,
    marginTop: 6,
  },
  insightText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  bottomSpacing: {
    height: 110,
  },
});
