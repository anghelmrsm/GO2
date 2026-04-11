import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '../theme/colors';

export interface SmartReply {
  id: string;
  emoji: string;
  text: string;
}

export const DRIVER_REPLIES: SmartReply[] = [
  { id: 'arriving_5', emoji: '⏱️', text: 'Ajung în 5 minute' },
  { id: 'arrived', emoji: '📍', text: 'Am ajuns' },
  { id: 'traffic', emoji: '🚦', text: 'Sunt blocat în trafic' },
  { id: 'starting', emoji: '🚗', text: 'Am plecat!' },
  { id: 'break', emoji: '☕', text: 'Facem o pauză 10 min' },
];

export const PASSENGER_REPLIES: SmartReply[] = [
  { id: 'at_point', emoji: '📍', text: 'Sunt la punctul de întâlnire' },
  { id: 'wait_2min', emoji: '⏳', text: 'Vă rog să mă așteptați 2 minute, ajung imediat' },
  { id: 'on_way', emoji: '🏃', text: 'Sunt pe drum' },
  { id: 'thanks', emoji: '🙏', text: 'Mulțumesc!' },
];

export const SENDER_REPLIES: SmartReply[] = [
  { id: 'coming_down', emoji: '📦', text: 'Cobor acum cu pachetul' },
  { id: 'wait_2min', emoji: '⏳', text: 'Așteaptă-mă te rog 2 minute la scară' },
  { id: 'notified', emoji: '📍', text: 'L-am anunțat pe destinatar să iasă' },
  { id: 'ready', emoji: '✅', text: 'Pachetul e pregătit' },
];

interface SmartRepliesProps {
  replies: SmartReply[];
  onSelect: (reply: SmartReply) => void;
  accentColor?: string;
}

export default function SmartReplies({
  replies,
  onSelect,
  accentColor = Colors.driver,
}: SmartRepliesProps) {
  return (
    <View testID="smart-replies" style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {replies.map((reply) => (
          <TouchableOpacity
            key={reply.id}
            testID={`smart-reply-${reply.id}`}
            style={[styles.replyBtn, { borderColor: accentColor + '40' }]}
            onPress={() => onSelect(reply)}
            activeOpacity={0.7}
          >
            <Text style={styles.emoji}>{reply.emoji}</Text>
            <Text style={styles.replyText} numberOfLines={1}>
              {reply.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.deepCharcoal,
  },
  scroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
  },
  emoji: {
    fontSize: 16,
  },
  replyText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    maxWidth: 200,
  },
});
