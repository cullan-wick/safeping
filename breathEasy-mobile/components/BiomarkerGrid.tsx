import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  BIOMARKER_META,
  formatBiomarkerValue,
  getBiomarkerColor,
  getBiomarkerGaugeValue,
  getBiomarkerInsight,
} from '@/utils/biomarkers';
import { Colors } from '@/constants/theme';
import type { TestResult } from '@/utils/storage';

interface BiomarkerGridProps {
  metrics: Pick<TestResult, 'hydration' | 'metabolism' | 'respiratory' | 'stress'>;
  footerText?: string;
}

const GRID_KEYS = ['hydration', 'metabolism', 'respiratory', 'stress'] as const;

export function BiomarkerGrid({ metrics, footerText }: BiomarkerGridProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Full Breath Report</Text>
      <Text style={styles.subtitle}>Each card shows the breath signal behind the score and what it suggests.</Text>
      <View style={styles.grid}>
        {GRID_KEYS.map((key) => {
          const meta = BIOMARKER_META.find((item) => item.key === key)!;
          const value = metrics[key];
          const color = getBiomarkerColor(key, value);
          const width = `${Math.max(getBiomarkerGaugeValue(key, value), 10)}%` as const;

          return (
            <View key={key} style={styles.item}>
              <View style={styles.itemHeader}>
                <Text style={styles.emoji}>{meta.emoji}</Text>
                <Text style={styles.label}>{meta.label}</Text>
              </View>
              <Text style={[styles.value, { color }]}>{formatBiomarkerValue(key, value)}</Text>
              <View style={styles.signalPill}>
                <Text style={styles.signalLabel}>Signal</Text>
                <Text style={styles.signalValue}>{meta.signal}</Text>
              </View>
              <Text style={styles.description}>{meta.description}</Text>
              <Text style={styles.insight}>{getBiomarkerInsight(key, value)}</Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width, backgroundColor: color }]} />
              </View>
            </View>
          );
        })}
      </View>
      {footerText ? <Text style={styles.footer}>{footerText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    width: '100%',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  item: {
    width: '47%',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  emoji: {
    fontSize: 15,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  signalPill: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 8,
    minWidth: 88,
  },
  signalLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  signalValue: {
    color: Colors.secondary,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  insight: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    minHeight: 68,
    marginBottom: 10,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  footer: {
    color: Colors.secondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 16,
  },
});
