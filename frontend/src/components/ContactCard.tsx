import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

export interface Contact {
  id: string;
  nickname: string;
  city: string;
  phone: string;
}

interface ContactCardProps {
  contact: Contact;
  onSelect?: (contact: Contact) => void;
  onDelete?: (contactId: string) => void;
  accentColor?: string;
}

export default function ContactCard({
  contact,
  onSelect,
  onDelete,
  accentColor = Colors.sender,
}: ContactCardProps) {
  return (
    <TouchableOpacity
      testID={`contact-${contact.id}`}
      style={styles.card}
      onPress={() => onSelect?.(contact)}
      activeOpacity={0.8}
    >
      <View style={[styles.avatar, { backgroundColor: accentColor + '20' }]}>
        <Text style={[styles.avatarText, { color: accentColor }]}>
          {contact.nickname.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nickname}>{contact.nickname}</Text>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={12} color={Colors.textTertiary} />
          <Text style={styles.detail}>{contact.city}</Text>
          <Text style={styles.detail}>• {contact.phone}</Text>
        </View>
      </View>
      {onDelete && (
        <TouchableOpacity
          testID={`contact-delete-${contact.id}`}
          onPress={() => onDelete(contact.id)}
          style={styles.deleteBtn}
        >
          <Ionicons name="close-circle-outline" size={20} color={Colors.textTertiary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    padding: 14,
    marginBottom: 8,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800' },
  info: { flex: 1 },
  nickname: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  detail: { fontSize: 12, color: Colors.textTertiary, fontWeight: '500' },
  deleteBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
