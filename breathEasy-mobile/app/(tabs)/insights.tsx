import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { TrendChart } from '@/components/TrendChart';
import { ExpandableInsightCard } from '@/components/ExpandableInsightCard';
import { Colors } from '@/constants/theme';
import {
  CHART_METRIC_OPTIONS,
  DEMO_HISTORY_DATA,
  formatChartMeasurement,
  getChartMeasurement,
  METRIC_REFERENCE_RANGES,
} from '@/utils/biomarkers';
import { useAppState } from '@/utils/storage';

const METRIC_EXPLAINERS = [
  {
    title: 'BAC',
    body:
      'What it means: BAC reflects ethanol in your breath and estimates recent alcohol exposure. Why it matters: it is the strongest signal for impairment risk, reaction time, coordination, and whether your Safety Crew should be notified.',
  },
  {
    title: 'Breath Humidity',
    body:
      'What it means: breath humidity tracks water vapor in your exhaled sample. Why it matters: for you, a stronger reading can suggest you are better hydrated and breathing out a healthier-moisture sample, while a lower reading can line up with dry mouth, thirst, fluid loss, and a rougher recovery after drinking. In this app, about 65% and up reads as strong, 45% to 64% is mid-range, and below 45% suggests a dry sample.',
  },
  {
    title: 'Ketone Metabolism',
    body:
      'What it means: this metric is modeled from acetone, a ketone linked to fat-burning and metabolic stress. Why it matters: for you, a steadier reading can suggest your metabolism looks more balanced, while a higher reading can line up with fasting, low food intake, ketosis, or your body working harder to process alcohol and recover.',
  },
  {
    title: 'Airway Inflammation',
    body:
      'What it means: this metric is modeled from nitric oxide, a breath marker associated with airway inflammation. Why it matters: it gives added respiratory context by flagging when the airways appear calm versus more irritated.',
  },
  {
    title: 'VOC Strain',
    body:
      'What it means: this metric is modeled from isoprene and related breath compounds that can shift when your body is under more strain. Why it matters: for you, this is a rough signal of how taxed your body may be right now. A lower reading suggests your body looks calmer, while a higher reading can line up with stress, fatigue, exertion, or a tougher recovery state.',
  },
];

type ChartMetric = (typeof CHART_METRIC_OPTIONS)[number]['key'];

export default function InsightsScreen() {
  const { state } = useAppState();
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(width - 84, 220);
  const [selectedMetric, setSelectedMetric] = useState<ChartMetric>('bac');
  const [showMetricMenu, setShowMetricMenu] = useState(false);

  const chartOption = CHART_METRIC_OPTIONS.find((option) => option.key === selectedMetric)!;
  const referenceRange = METRIC_REFERENCE_RANGES[selectedMetric];
  const timeline = useMemo(
    () =>
      [...DEMO_HISTORY_DATA, ...state.testHistory]
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(-10)
        .reverse()
        .map((item) => ({
          timestamp: item.timestamp,
          value: getChartMeasurement(selectedMetric, item),
        })),
    [selectedMetric, state.testHistory]
  );
  const latestValue = timeline[0]?.value;
  const oldestValue = timeline[timeline.length - 1]?.value;
  const averageValue = timeline.length > 0
    ? timeline.reduce((sum, point) => sum + point.value, 0) / timeline.length
    : undefined;
  const highValue = timeline.length > 0 ? Math.max(...timeline.map((point) => point.value)) : undefined;
  const lowValue = timeline.length > 0 ? Math.min(...timeline.map((point) => point.value)) : undefined;
  const deltaValue =
    latestValue !== undefined && oldestValue !== undefined ? latestValue - oldestValue : undefined;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInDown.duration(420)}>
        <Text style={styles.eyebrow}>Insights</Text>
        <Text style={styles.title}>Health Timeline</Text>
        <Text style={styles.subtitle}>A wider look at how your breath analytics are trending over time.</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(420)} style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Pressable
            style={styles.metricButton}
            onPress={() => setShowMetricMenu((value) => !value)}
          >
            <Text style={styles.metricButtonText}>{chartOption.label}</Text>
            <Text style={styles.metricButtonChevron}>{showMetricMenu ? '▴' : '▾'}</Text>
          </Pressable>
          <View style={styles.chartTitleBlock}>
            <Text style={styles.chartLabel}>Metric</Text>
            <Text style={styles.chartTitle}>{chartOption.label}</Text>
            <Text style={styles.chartMeasurementSource}>Measured as {chartOption.unit}</Text>
          </View>
        </View>

        {showMetricMenu ? (
          <View style={styles.metricMenu}>
            {CHART_METRIC_OPTIONS.map((option) => (
              <Pressable
                key={option.key}
                style={[
                  styles.metricOption,
                  option.key === selectedMetric && styles.metricOptionActive,
                ]}
                onPress={() => {
                  setSelectedMetric(option.key);
                  setShowMetricMenu(false);
                }}
              >
                <View style={[styles.metricDot, { backgroundColor: option.color }]} />
                <Text
                  style={[
                    styles.metricOptionText,
                    option.key === selectedMetric && styles.metricOptionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.valueSummaryRow}>
          <Text style={styles.chartHint}>
            Showing the last 10 breath samples for {chartOption.label.toLowerCase()}.
          </Text>
          {latestValue !== undefined ? (
            <Text style={styles.latestValue}>
              Latest: {formatChartMeasurement(selectedMetric, latestValue)}
            </Text>
          ) : null}
        </View>
        <View style={styles.metricStatsRow}>
          {averageValue !== undefined ? (
            <View style={styles.metricStat}>
              <Text style={styles.metricStatLabel}>Average</Text>
              <Text style={styles.metricStatValue}>
                {formatChartMeasurement(selectedMetric, averageValue)}
              </Text>
            </View>
          ) : null}
          {highValue !== undefined && lowValue !== undefined ? (
            <View style={styles.metricStat}>
              <Text style={styles.metricStatLabel}>Range</Text>
              <Text style={styles.metricStatValue}>
                {formatChartMeasurement(selectedMetric, lowValue)} - {formatChartMeasurement(selectedMetric, highValue)}
              </Text>
            </View>
          ) : null}
          {deltaValue !== undefined ? (
            <View style={styles.metricStat}>
              <Text style={styles.metricStatLabel}>Net Change</Text>
              <Text style={styles.metricStatValue}>
                {deltaValue >= 0 ? '+' : ''}
                {formatChartMeasurement(selectedMetric, deltaValue)}
              </Text>
            </View>
          ) : null}
        </View>
        <TrendChart
          data={timeline}
          width={chartWidth}
          height={210}
          color={chartOption.color}
          valueFormatter={(value) => formatChartMeasurement(selectedMetric, value)}
          showRangeLabels
          detailed
        />
        <View style={styles.referenceCard}>
          <View style={styles.referenceHeader}>
            <Text style={styles.referenceLabel}>{referenceRange.title}</Text>
            <View style={[styles.referenceDot, { backgroundColor: chartOption.color }]} />
          </View>
          <Text style={styles.referenceValue}>{referenceRange.rangeLabel}</Text>
          <Text style={styles.referenceText}>{referenceRange.description}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(160).duration(420)} style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Tests this week</Text>
            <Text style={styles.summaryValue}>3</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Avg BAC</Text>
            <Text style={styles.summaryValue}>0.05</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Breath humidity trend</Text>
            <Text style={styles.summaryValue}>Improving ↑</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Most common test time</Text>
            <Text style={styles.summaryValue}>11:30 PM</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(240).duration(420)} style={styles.section}>
        <Text style={styles.sectionTitle}>Metric Guide</Text>
        <Text style={styles.sectionSubtitle}>What each breath metric means and why it matters.</Text>
        <View style={styles.scienceList}>
          {METRIC_EXPLAINERS.map((card) => (
            <ExpandableInsightCard key={card.title} title={card.title} body={card.body} />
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
    letterSpacing: -0.7,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  chartCard: {
    marginTop: 20,
    backgroundColor: Colors.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  chartHeader: {
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  chartTitleBlock: {
    marginTop: 14,
  },
  chartLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  chartTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  chartMeasurementSource: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  metricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    maxWidth: 180,
    alignSelf: 'flex-start',
  },
  metricButtonText: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  metricButtonChevron: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  metricMenu: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 12,
    overflow: 'hidden',
  },
  metricOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  metricOptionActive: {
    backgroundColor: 'rgba(84,210,210,0.08)',
  },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  metricOptionText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  metricOptionTextActive: {
    color: Colors.textPrimary,
  },
  chartHint: {
    flex: 1,
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  valueSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  latestValue: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: Colors.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  metricStatsRow: {
    gap: 10,
    marginBottom: 12,
  },
  metricStat: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  metricStatLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  metricStatValue: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 5,
  },
  referenceCard: {
    marginTop: 14,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  referenceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  referenceLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  referenceDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  referenceValue: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
  },
  referenceText: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 21,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 6,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  summaryCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  summaryLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  summaryValue: {
    color: Colors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
  },
  scienceList: {
    marginTop: 16,
  },
  bottomSpacing: {
    height: 110,
  },
});
