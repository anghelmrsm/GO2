import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/authStore';
import { useChatStore } from '../../src/stores/chatStore';
import ChatScreen from '../../src/components/ChatScreen';
import { DRIVER_REPLIES } from '../../src/components/SmartReplies';

export default function DriverMessagesScreen() {
  const user = useAuthStore((s) => s.user);
  const {
    conversations, activeMessages, activeConversationId,
    fetchConversations, openConversation, sendMessage, closeConversation,
  } = useChatStore();
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (user?.id) {
        fetchConversations(user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }, [user?.id])
  );

  // If a conversation is open, show ChatScreen
  if (activeConversationId) {
    const conv = conversations.find((c) => c.id === activeConversationId);
    return (
      <ChatScreen
        messages={activeMessages}
        onSendMessage={(text) => sendMessage(text, user?.id || '', user?.name || 'Eu')}
        onBack={closeConversation}
        contextTitle={conv?.title || 'Chat'}
        contextSubtitle={conv?.subtitle}
        accentColor={Colors.driver}
        smartReplies={DRIVER_REPLIES}
        chatType={conv?.type || 'group'}
      />
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.driver} size="large" style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  const renderConversation = ({ item }: { item: any }) => (
    <TouchableOpacity
      testID={`conv-${item.id}`}
      style={styles.convCard}
      activeOpacity={0.8}
      onPress={() => openConversation(item.id)}
    >
      <View style={[styles.convAvatar, {
        backgroundColor: item.type === 'group' ? Colors.driverGlow : Colors.senderGlow,
      }]}>
        <Ionicons
          name={item.type === 'group' ? 'people' : 'person'}
          size={22}
          color={item.type === 'group' ? Colors.driver : Colors.sender}
        />
      </View>
      <View style={styles.convContent}>
        <Text style={styles.convName} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.convSubtitle} numberOfLines={1}>{item.subtitle || ''}</Text>
        {item.lastMessage && (
          <Text style={styles.convLastMsg} numberOfLines={1}>
            {item.lastMessage.isOwn ? 'Tu: ' : ''}{item.lastMessage.content}
          </Text>
        )}
      </View>
      <View style={styles.convRight}>
        {item.lastMessage && (
          <Text style={styles.convTime}>
            {new Date(item.lastMessage.timestamp).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        )}
        {item.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unreadCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mesaje</Text>
      <FlatList
        testID="conversations-list"
        data={conversations}
        renderItem={renderConversation}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={64} color={Colors.border} />
            <Text style={styles.emptyText}>Niciun mesaj</Text>
            <Text style={styles.emptySubtext}>Mesajele tale vor apărea aici când un pasager confirmă o cursă</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -1, paddingHorizontal: 20, paddingTop: 16, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },

  convCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.cardBg, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.glassEdge,
    padding: 14, marginBottom: 10,
  },
  convAvatar: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
  },
  convContent: { flex: 1 },
  convName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  convSubtitle: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  convLastMsg: { fontSize: 13, color: Colors.textTertiary, marginTop: 3 },
  convRight: { alignItems: 'flex-end', gap: 6 },
  convTime: { fontSize: 11, color: Colors.textTertiary },
  unreadBadge: {
    backgroundColor: Colors.driver, borderRadius: 10,
    minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { fontSize: 11, fontWeight: '700', color: Colors.textPrimary },

  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.textSecondary },
  emptySubtext: { fontSize: 14, color: Colors.textTertiary, textAlign: 'center', paddingHorizontal: 40 },
});
