import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '@/constants/theme';

interface ExpandableInsightCardProps {
  title: string;
  body: string;
}

export function ExpandableInsightCard({ title, body }: ExpandableInsightCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable style={styles.card} onPress={() => setExpanded((value) => !value)}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.chevron}>{expanded ? '−' : '+'}</Text>
      </View>
      {expanded ? (
        <Animated.Text entering={FadeInDown.duration(220)} style={styles.body}>
          {body}
        </Animated.Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  chevron: {
    color: Colors.secondary,
    fontSize: 22,
    fontWeight: '400',
    lineHeight: 22,
  },
  body: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
});
