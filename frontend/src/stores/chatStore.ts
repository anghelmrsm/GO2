import { create } from 'zustand';
import { ChatMessage } from '../components/ChatScreen';
import { MOCK_GROUP_CHAT, MOCK_PRIVATE_CHAT } from '../mocks/data';

interface Conversation {
  id: string;
  type: 'group' | 'private';
  rideId: string;
  title: string;
  subtitle?: string;
  participants: string[];
  lastMessage?: ChatMessage;
  unreadCount: number;
}

interface ChatState {
  conversations: Conversation[];
  activeMessages: ChatMessage[];
  activeConversationId: string | null;
  useMockData: boolean;

  fetchConversations: (userId: string) => Promise<void>;
  openConversation: (conversationId: string) => Promise<void>;
  sendMessage: (content: string, senderId: string, senderName: string) => void;
  closeConversation: () => void;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-group-1',
    type: 'group',
    rideId: 'ride-1',
    title: 'Grup Cursă București-Cluj',
    subtitle: '3 Pasageri',
    participants: ['driver-1', 'passenger-1', 'current-user'],
    lastMessage: MOCK_GROUP_CHAT[MOCK_GROUP_CHAT.length - 1],
    unreadCount: 1,
  },
  {
    id: 'conv-private-1',
    type: 'private',
    rideId: 'ride-1',
    title: 'Ion Vasilescu',
    subtitle: 'Expeditor Pachet M',
    participants: ['driver-1', 'sender-1'],
    lastMessage: MOCK_PRIVATE_CHAT[MOCK_PRIVATE_CHAT.length - 1],
    unreadCount: 0,
  },
];

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeMessages: [],
  activeConversationId: null,
  useMockData: true,

  fetchConversations: async (userId: string) => {
    if (get().useMockData) {
      set({ conversations: MOCK_CONVERSATIONS });
      return;
    }
    // TODO: fetch from supabase
  },

  openConversation: async (conversationId: string) => {
    const conv = get().conversations.find((c) => c.id === conversationId);
    if (!conv) return;

    if (get().useMockData) {
      const messages = conv.type === 'group' ? [...MOCK_GROUP_CHAT] : [...MOCK_PRIVATE_CHAT];
      set({
        activeConversationId: conversationId,
        activeMessages: messages,
        conversations: get().conversations.map((c) =>
          c.id === conversationId ? { ...c, unreadCount: 0 } : c
        ),
      });
      return;
    }
    // TODO: fetch from supabase
  },

  sendMessage: (content: string, senderId: string, senderName: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId,
      senderName,
      content,
      timestamp: new Date(),
      isOwn: true,
    };

    set((state) => ({
      activeMessages: [...state.activeMessages, newMsg],
      conversations: state.conversations.map((c) =>
        c.id === state.activeConversationId ? { ...c, lastMessage: newMsg } : c
      ),
    }));
  },

  closeConversation: () => {
    set({ activeConversationId: null, activeMessages: [] });
  },
}));
