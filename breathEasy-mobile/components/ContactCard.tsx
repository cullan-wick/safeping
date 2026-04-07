import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Colors } from '@/constants/theme';
import type { Contact } from '@/utils/storage';

interface ContactCardProps {
  contact: Contact;
  onRemove?: (id: string) => void;
  onEdit?: (contact: Contact) => void;
  compact?: boolean;
  alertMessage?: string;
}

export function ContactCard({ contact, onRemove, onEdit, compact, alertMessage }: ContactCardProps) {
  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{contact.emoji}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.detail}>
          {contact.phone} · {contact.relationship}
        </Text>
        {alertMessage && (
          <View style={styles.alertBubble}>
            <Text style={styles.alertText}>{alertMessage}</Text>
          </View>
        )}
        {!compact && onEdit ? (
          <View style={styles.actionRow}>
            <Pressable onPress={() => onEdit(contact)} style={styles.editBtn}>
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
      {onRemove && (
        <Pressable
          onPress={() => onRemove(contact.id)}
          style={styles.removeBtn}
          hitSlop={12}
        >
          <Text style={styles.removeText}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cardCompact: {
    padding: 12,
    marginBottom: 8,
  },
  emojiContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  detail: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  actionRow: {
    alignItems: 'flex-start',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  editBtn: {
    backgroundColor: 'rgba(15,163,177,0.12)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(15,163,177,0.28)',
  },
  editText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  alertBubble: {
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
  },
  alertText: {
    color: Colors.alert,
    fontSize: 12,
    fontStyle: 'italic',
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(239,68,68,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  removeText: {
    color: Colors.alert,
    fontSize: 14,
    fontWeight: '700',
  },
});
