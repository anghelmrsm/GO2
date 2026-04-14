import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import SmartReplies, { SmartReply } from './SmartReplies';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
}

interface ChatScreenProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onBack: () => void;
  contextTitle: string;
  contextSubtitle?: string;
  accentColor?: string;
  smartReplies?: SmartReply[];
  driverStatus?: string | null;
  chatType?: 'group' | 'private';
}

export default function ChatScreen({
  messages,
  onSendMessage,
  onBack,
  contextTitle,
  contextSubtitle,
  accentColor = Colors.driver,
  smartReplies = [],
  driverStatus,
  chatType = 'group',
}: ChatScreenProps) {
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setText('');
  };

  const handleSmartReply = (reply: SmartReply) => {
    onSendMessage(`${reply.emoji} ${reply.text}`);
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View
      testID={`msg-${item.id}`}
      style={[
        styles.messageBubble,
        item.isOwn ? styles.ownMessage : styles.otherMessage,
        item.isOwn && { backgroundColor: accentColor + '30' },
      ]}
    >
      {!item.isOwn && chatType === 'group' && (
        <Text style={[styles.senderName, { color: accentColor }]}>{item.senderName}</Text>
      )}
      <Text style={styles.messageText}>{item.content}</Text>
      <Text style={styles.messageTime}>
        {item.timestamp.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Context Header */}
      <View style={[styles.header, { borderBottomColor: accentColor + '30' }]}>
        <TouchableOpacity testID="chat-back-btn" onPress={onBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <Ionicons
              name={chatType === 'group' ? 'people' : 'person'}
              size={18}
              color={accentColor}
            />
            <Text style={styles.headerTitle} numberOfLines={1}>
              {contextTitle}
            </Text>
          </View>
          {contextSubtitle && (
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {contextSubtitle}
            </Text>
          )}
        </View>
      </View>

      {/* Driver Status Banner */}
      {driverStatus && (
        <View style={[styles.statusBanner, { backgroundColor: Colors.warning + '20' }]}>
          <Ionicons name="car" size={14} color={Colors.warning} />
          <Text style={styles.statusText}>{driverStatus}</Text>
        </View>
      )}

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          testID="chat-messages"
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Ionicons name="chatbubble-outline" size={48} color={Colors.border} />
              <Text style={styles.emptyChatText}>Niciun mesaj încă</Text>
              <Text style={styles.emptyChatSub}>Trimite primul mesaj!</Text>
            </View>
          }
        />

        {/* Smart Replies */}
        {smartReplies.length > 0 && (
          <SmartReplies
            replies={smartReplies}
            onSelect={handleSmartReply}
            accentColor={accentColor}
          />
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <View style={styles.inputContainer}>
            <TextInput
              testID="chat-input"
              style={styles.input}
              placeholder="Scrie un mesaj..."
              placeholderTextColor={Colors.textTertiary}
              value={text}
              onChangeText={setText}
              multiline
              maxLength={500}
            />
          </View>
          <TouchableOpacity
            testID="chat-send-btn"
            style={[styles.sendBtn, { backgroundColor: accentColor }]}
            onPress={handleSend}
            activeOpacity={0.7}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.deepCharcoal,
  },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerContent: { flex: 1, marginLeft: 4 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  headerSubtitle: { fontSize: 12, color: Colors.textTertiary, marginTop: 2, marginLeft: 26 },

  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  statusText: { fontSize: 12, fontWeight: '600', color: Colors.warning },

  messagesList: { paddingHorizontal: 16, paddingVertical: 12, flexGrow: 1 },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 8,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.cardBg,
    borderBottomLeftRadius: 4,
  },
  senderName: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  messageText: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  messageTime: { fontSize: 10, color: Colors.textTertiary, marginTop: 4, alignSelf: 'flex-end' },

  emptyChat: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: 8 },
  emptyChatText: { fontSize: 16, fontWeight: '700', color: Colors.textSecondary },
  emptyChatSub: { fontSize: 13, color: Colors.textTertiary },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.deepCharcoal,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxHeight: 100,
  },
  input: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
