import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';

type BadgeStatus = 'safe' | 'alert' | 'none';

interface StatusBadgeProps {
  status: BadgeStatus;
}

const config: Record<BadgeStatus, { label: string; color: string; bg: string }> = {
  safe: {
    label: 'Safe',
    color: Colors.safe,
    bg: 'rgba(16,185,129,0.12)',
  },
  alert: {
    label: 'Over Limit',
    color: Colors.alert,
    bg: 'rgba(239,68,68,0.12)',
  },
  none: {
    label: 'No Tests Yet',
    color: Colors.textMuted,
    bg: 'rgba(100,116,139,0.12)',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, color, bg } = config[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
