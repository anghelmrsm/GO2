import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/authStore';
import { useChatStore } from '../../src/stores/chatStore';
import ChatScreen from '../../src/components/ChatScreen';
import { PASSENGER_REPLIES } from '../../src/components/SmartReplies';

export default function PassengerMessagesScreen() {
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
      } else { setLoading(false); }
    }, [user?.id])
  );

  if (activeConversationId) {
    const conv = conversations.find((c) => c.id === activeConversationId);
    return (
      <ChatScreen
        messages={activeMessages}
        onSendMessage={(text) => sendMessage(text, user?.id || '', user?.name || 'Eu')}
        onBack={closeConversation}
        contextTitle={conv?.title || 'Chat'}
        contextSubtitle={conv?.subtitle}
        accentColor={Colors.passenger}
        smartReplies={PASSENGER_REPLIES}
        chatType={conv?.type || 'group'}
      />
    );
  }

  if (loading) {
    return <SafeAreaView style={s.container}><ActivityIndicator color={Colors.passenger} size="large" style={{ marginTop: 100 }} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.title}>Mesaje</Text>
      <FlatList
        testID="messages-list"
        data={conversations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            testID={`conv-${item.id}`}
            style={s.convCard}
            onPress={() => openConversation(item.id)}
          >
            <View style={[s.avatar, {
              backgroundColor: item.type === 'group' ? Colors.passengerGlow : Colors.senderGlow,
            }]}>
              <Ionicons
                name={item.type === 'group' ? 'people' : 'person'}
                size={22}
                color={item.type === 'group' ? Colors.passenger : Colors.sender}
              />
            </View>
            <View style={s.convContent}>
              <Text style={s.convName} numberOfLines={1}>{item.title}</Text>
              <Text style={s.convSubtitle} numberOfLines={1}>{item.subtitle || ''}</Text>
              {item.lastMessage && (
                <Text style={s.convMsg} numberOfLines={1}>
                  {item.lastMessage.isOwn ? 'Tu: ' : ''}{item.lastMessage.content}
                </Text>
              )}
            </View>
            <View style={s.convRight}>
              {item.lastMessage && (
                <Text style={s.convTime}>
                  {new Date(item.lastMessage.timestamp).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              )}
              {item.unreadCount > 0 && (
                <View style={s.badge}><Text style={s.badgeText}>{item.unreadCount}</Text></View>
              )}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="chatbubble-ellipses-outline" size={64} color={Colors.border} />
            <Text style={s.emptyText}>Niciun mesaj momentan</Text>
            <Text style={s.emptySubtext}>Mesajele vor apărea aici când ai o cursă activă</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -1, paddingHorizontal: 20, paddingTop: 16, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  convCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.cardBg, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: Colors.glassEdge, marginBottom: 10,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  convContent: { flex: 1 },
  convName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  convSubtitle: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  convMsg: { fontSize: 13, color: Colors.textTertiary, marginTop: 3 },
  convRight: { alignItems: 'flex-end', gap: 6 },
  convTime: { fontSize: 11, color: Colors.textTertiary },
  badge: { backgroundColor: Colors.passenger, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: Colors.textPrimary, fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.textSecondary },
  emptySubtext: { fontSize: 14, color: Colors.textTertiary, textAlign: 'center', paddingHorizontal: 40 },
});
