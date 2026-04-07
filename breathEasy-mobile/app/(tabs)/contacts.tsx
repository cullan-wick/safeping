import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useAppState } from '@/utils/storage';
import { ContactCard } from '@/components/ContactCard';
import { RELATIONSHIPS } from '@/utils/bac';
import { formatPhone, stripNonDigits, isValidPhone } from '@/utils/phone';
import { Colors } from '@/constants/theme';

export default function ContactsScreen() {
  const { state, addContact, removeContact, updateContact } = useAppState();
  const [showForm, setShowForm] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState<typeof RELATIONSHIPS[number]>(RELATIONSHIPS[0]);

  const handlePhoneChange = (text: string) => {
    const digits = stripNonDigits(text);
    setPhone(formatPhone(digits));
  };

  const canAdd = name.trim().length > 0 && isValidPhone(phone);

  const resetForm = () => {
    setName('');
    setPhone('');
    setRelationship(RELATIONSHIPS[0]);
    setEditingContactId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (!canAdd) return;

    if (editingContactId) {
      updateContact(editingContactId, {
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.key,
        emoji: relationship.emoji,
      });
    } else {
      addContact({
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.key,
        emoji: relationship.emoji,
      });
    }

    resetForm();
  };

  const handleEdit = (contact: (typeof state.contacts)[number]) => {
    const matchedRelationship =
      RELATIONSHIPS.find((item) => item.key === contact.relationship) ?? RELATIONSHIPS[0];
    setEditingContactId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(matchedRelationship);
    setShowForm(true);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.title}>Safety Crew</Text>
          <Text style={styles.subtitle}>
            {state.contacts.length} crew member{state.contacts.length !== 1 ? 's' : ''} can be notified if you go over your BAC threshold.
          </Text>
        </Animated.View>

        <View style={styles.list}>
          {state.contacts.map((contact) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              onRemove={state.contacts.length > 1 ? removeContact : undefined}
              onEdit={handleEdit}
            />
          ))}
        </View>

        {showForm ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.formCard}>
            <TextInput
              style={styles.input}
              placeholder="Full name"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="(555) 123-4567"
              placeholderTextColor={Colors.textMuted}
              value={phone}
              onChangeText={handlePhoneChange}
              keyboardType="phone-pad"
              maxLength={14}
            />
            <Text style={styles.relLabel}>Relationship</Text>
            <View style={styles.relRow}>
              {RELATIONSHIPS.map((rel) => (
                <Pressable
                  key={rel.key}
                  style={[
                    styles.relChip,
                    relationship.key === rel.key && styles.relChipActive,
                  ]}
                  onPress={() => setRelationship(rel)}
                >
                  <Text style={styles.relEmoji}>{rel.emoji}</Text>
                  <Text
                    style={[
                      styles.relText,
                      relationship.key === rel.key && styles.relTextActive,
                    ]}
                  >
                    {rel.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.formActions}>
              <Pressable style={styles.cancelBtn} onPress={resetForm}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.addBtn, !canAdd && styles.addBtnDisabled]}
                onPress={handleSubmit}
                disabled={!canAdd}
              >
                <Text style={styles.addBtnText}>{editingContactId ? 'Save Changes' : 'Add'}</Text>
              </Pressable>
            </View>
          </Animated.View>
        ) : (
          <Pressable
            style={styles.addContactBtn}
            onPress={() => {
              setEditingContactId(null);
              setShowForm(true);
            }}
          >
            <Text style={styles.addContactIcon}>+</Text>
            <Text style={styles.addContactText}>Add Crew Member</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 70,
    paddingBottom: 120,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 20,
  },
  list: {
    marginBottom: 8,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.textPrimary,
    fontSize: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  relLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 4,
  },
  relRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  relChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  relChipActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(15,163,177,0.1)',
  },
  relEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  relText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  relTextActive: {
    color: Colors.primary,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  cancelText: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 15,
  },
  addBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  addBtnDisabled: {
    opacity: 0.4,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  addContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.cardBorder,
  },
  addContactIcon: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '700',
    marginRight: 8,
  },
  addContactText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
