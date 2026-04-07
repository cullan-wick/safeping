import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MiniGauge } from './MiniGauge';
import { StatusBadge } from './StatusBadge';
import {
  BIOMARKER_META,
  DEFAULT_BREATH_METRICS,
  formatMiniGaugeValue,
  getBiomarkerColor,
  getBiomarkerGaugeValue,
} from '@/utils/biomarkers';
import { Colors } from '@/constants/theme';
import type { TestResult } from '@/utils/storage';

interface HealthSummaryCardProps {
  latestTest: TestResult | undefined;
}

export function HealthSummaryCard({ latestTest }: HealthSummaryCardProps) {
  const status = latestTest?.status ?? 'none';
  const metrics = latestTest ?? DEFAULT_BREATH_METRICS;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.copyBlock}>
          <Text style={styles.eyebrow}>Health Summary</Text>
          <Text style={styles.title}>One breath, five live signals</Text>
          <Text style={styles.subtitle}>Your dashboard starts with BAC and layers in breath humidity, ketone, airway, and VOC signals.</Text>
        </View>
        <StatusBadge status={status} />
      </View>
      <View style={styles.gaugeRow}>
        {BIOMARKER_META.map((meta) => {
          const value = metrics[meta.key];
          const color = getBiomarkerColor(meta.key, value);
          return (
            <MiniGauge
              key={meta.key}
              value={getBiomarkerGaugeValue(meta.key, value)}
              maxValue={meta.maxValue}
              size={56}
              color={color}
              label={meta.label}
              displayValue={formatMiniGaugeValue(meta.key, value)}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  header: {
    gap: 14,
  },
  copyBlock: {
    gap: 4,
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
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  gaugeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 8,
  },
});
