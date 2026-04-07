import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BacGauge } from '@/components/BacGauge';
import { ContactCard } from '@/components/ContactCard';
import { BiomarkerGrid } from '@/components/BiomarkerGrid';
import { useAppState } from '@/utils/storage';
import { Colors } from '@/constants/theme';

export default function AlertResultScreen() {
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
  const hydration = Number(params.hydration || latest?.hydration || 38);
  const metabolism = params.metabolism || latest?.metabolism || 'Elevated';
  const respiratory = params.respiratory || latest?.respiratory || 'Fair';
  const stress = params.stress || latest?.stress || 'Moderate';

  const alertMessage = `BreathEasy Alert: BAC reading of ${bac.toFixed(3)} detected (over ${threshold.toFixed(2)} limit). Full breath analytics captured. Please check in.`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} bounces={false}>
      <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.header}>
        <Text style={styles.alertIcon}>⚠️</Text>
        <Text style={styles.title}>Over Limit</Text>
        <Text style={styles.subtitle}>Your safety crew has been notified.</Text>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(360).duration(800)} style={styles.gaugeArea}>
        <BacGauge bac={bac} threshold={threshold} size={220} />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(520).duration(600)} style={styles.detailCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Your Reading</Text>
          <Text style={[styles.detailValue, { color: Colors.alert }]}>{bac.toFixed(3)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Your Threshold</Text>
          <Text style={styles.detailValue}>{threshold.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <View style={styles.alertBadge}>
            <Text style={styles.alertBadgeText}>Over Limit</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(680).duration(600)} style={styles.reportArea}>
        <BiomarkerGrid metrics={{ hydration, metabolism, respiratory, stress }} />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(820).duration(600)} style={styles.contactsSection}>
        <Text style={styles.contactsTitle}>Safety Crew Pinged</Text>
        {state.contacts.map((contact) => (
          <ContactCard
            key={contact.id}
            contact={contact}
            compact
            alertMessage={alertMessage}
          />
        ))}
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(940).duration(600)} style={styles.messageArea}>
        <Text style={styles.messageText}>Your safety crew has been notified. Get home safe.</Text>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(1060).duration(600)} style={styles.buttonArea}>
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
    paddingTop: 80,
    paddingHorizontal: 24,
    paddingBottom: 50,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  alertIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.alert,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  gaugeArea: {
    marginVertical: 12,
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
  alertBadge: {
    backgroundColor: 'rgba(239,68,68,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  alertBadgeText: {
    color: Colors.alert,
    fontSize: 13,
    fontWeight: '700',
  },
  reportArea: {
    width: '100%',
    marginTop: 18,
  },
  contactsSection: {
    width: '100%',
    marginTop: 22,
  },
  contactsTitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  messageArea: {
    width: '100%',
    marginTop: 16,
  },
  messageText: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  buttonArea: {
    width: '100%',
    marginTop: 26,
  },
  button: {
    backgroundColor: Colors.alert,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: Colors.alert,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonPressed: {
    backgroundColor: Colors.alertDark,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
