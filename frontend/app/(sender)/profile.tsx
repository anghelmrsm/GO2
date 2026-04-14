import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/authStore';
import ContactCard, { Contact } from '../../src/components/ContactCard';
import { MOCK_CONTACTS, MOCK_REVIEWS } from '../../src/mocks/data';
import ReviewsFeed from '../../src/components/ReviewsFeed';

export default function SenderProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const accentColor = Colors.sender;
  const [contacts, setContacts] = useState<Contact[]>(MOCK_CONTACTS);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newNickname, setNewNickname] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPhone, setNewPhone] = useState('');

  if (!user) return null;

  const addContact = () => {
    if (!newNickname.trim() || !newPhone.trim()) {
      Alert.alert('Eroare', 'Completează porecla și telefonul');
      return;
    }
    const c: Contact = { id: `c-${Date.now()}`, nickname: newNickname.trim(), city: newCity.trim(), phone: newPhone.trim() };
    setContacts((prev) => [...prev, c]);
    setNewNickname(''); setNewCity(''); setNewPhone('');
    setShowAddContact(false);
  };

  const deleteContact = (id: string) => {
    Alert.alert('Șterge contact', 'Ești sigur?', [
      { text: 'Anulează', style: 'cancel' },
      { text: 'Șterge', style: 'destructive', onPress: () => setContacts((prev) => prev.filter((c) => c.id !== id)) },
    ]);
  };

  // Mock stats
  const stats = [
    { label: 'Pachete trimise', value: '12', icon: 'cube' as const },
    { label: 'Livrate cu succes', value: '11', icon: 'checkmark-done-circle' as const },
    { label: 'Scor reputație', value: '98%', icon: 'shield-checkmark' as const },
  ];

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>Profil Expeditor</Text>

        {/* Avatar & Info */}
        <View style={s.profileHeader}>
          <View style={[s.avatarCircle, { borderColor: accentColor }]}>
            <Text style={s.avatarText}>{user.name?.charAt(0)?.toUpperCase()}</Text>
          </View>
          <Text style={s.userName}>{user.name}</Text>
          <View style={s.ratingRow}>
            <Ionicons name="star" size={18} color={Colors.warning} />
            <Text style={s.ratingText}>{user.rating?.toFixed(1) || '0.0'}</Text>
          </View>
        </View>

        {/* Trust Badges */}
        <View style={s.badgesRow}>
          <View style={[s.trustBadge, user.verified_phone && s.trustBadgeActive]}>
            <Ionicons name="call" size={16} color={user.verified_phone ? Colors.success : Colors.textTertiary} />
            <Text style={[s.badgeLabel, user.verified_phone && { color: Colors.success }]}>Telefon</Text>
          </View>
          <View style={[s.trustBadge, user.verified_id && s.trustBadgeActive]}>
            <Ionicons name="card" size={16} color={user.verified_id ? Colors.success : Colors.textTertiary} />
            <Text style={[s.badgeLabel, user.verified_id && { color: Colors.success }]}>Buletin</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          {stats.map((st) => (
            <View key={st.label} style={s.statCard}>
              <Ionicons name={st.icon} size={20} color={accentColor} />
              <Text style={s.statValue}>{st.value}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* Info */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Informații</Text>
          <View style={s.infoRow}>
            <Ionicons name="mail-outline" size={18} color={Colors.textTertiary} />
            <Text style={s.infoText}>{user.email}</Text>
          </View>
          {user.phone ? (
            <View style={s.infoRow}>
              <Ionicons name="call-outline" size={18} color={Colors.textTertiary} />
              <Text style={s.infoText}>{user.phone}</Text>
            </View>
          ) : null}
        </View>

        {/* Contacts Address Book */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Agendă Destinatari</Text>
            <TouchableOpacity testID="add-contact-btn" onPress={() => setShowAddContact(!showAddContact)}>
              <Ionicons name={showAddContact ? 'close-circle' : 'add-circle'} size={24} color={accentColor} />
            </TouchableOpacity>
          </View>
          {contacts.map((c) => (
            <ContactCard key={c.id} contact={c} onDelete={deleteContact} accentColor={accentColor} />
          ))}
          {showAddContact && (
            <View style={s.addForm}>
              <TextInput testID="new-contact-nickname" style={s.formInput} placeholder="Poreclă (ex: Mama)" placeholderTextColor={Colors.textTertiary} value={newNickname} onChangeText={setNewNickname} />
              <TextInput testID="new-contact-city" style={s.formInput} placeholder="Oraș" placeholderTextColor={Colors.textTertiary} value={newCity} onChangeText={setNewCity} />
              <TextInput testID="new-contact-phone" style={s.formInput} placeholder="Telefon" placeholderTextColor={Colors.textTertiary} value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
              <TouchableOpacity testID="save-contact-btn" style={[s.saveBtn, { backgroundColor: accentColor }]} onPress={addContact}>
                <Text style={s.saveBtnText}>Adaugă Contact</Text>
              </TouchableOpacity>
            </View>
          )}
          {contacts.length === 0 && !showAddContact && (
            <Text style={s.emptyContacts}>Adaugă primul destinatar frecvent</Text>
          )}
        </View>

        {/* Reviews */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Reputație</Text>
          <ReviewsFeed reviews={MOCK_REVIEWS.slice(0, 2)} accentColor={accentColor} />
        </View>

        {/* Actions */}
        <View style={s.section}>
          <TouchableOpacity testID="profile-hub-btn" style={s.menuItem} onPress={() => router.push('/')}>
            <Ionicons name="home-outline" size={20} color={Colors.textSecondary} />
            <Text style={s.menuText}>Înapoi la Hub</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
          <TouchableOpacity testID="profile-logout-btn" style={s.menuItem} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            <Text style={[s.menuText, { color: Colors.error }]}>Deconectare</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  scroll: { paddingHorizontal: 20, paddingBottom: 110 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -1, paddingTop: 16, marginBottom: 24 },

  profileHeader: { alignItems: 'center', marginBottom: 24 },
  avatarCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: Colors.cardBg, borderWidth: 3,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 36, fontWeight: '800', color: Colors.textPrimary },
  userName: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  ratingText: { fontSize: 16, fontWeight: '700', color: Colors.textSecondary },

  badgesRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  trustBadge: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.cardBg, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
  },
  trustBadgeActive: { borderColor: Colors.success + '40' },
  badgeLabel: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },

  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statCard: {
    flex: 1, alignItems: 'center', gap: 4,
    backgroundColor: Colors.cardBg, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
  },
  statValue: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary },
  statLabel: { fontSize: 10, fontWeight: '600', color: Colors.textTertiary, textAlign: 'center' },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  infoText: { fontSize: 15, color: Colors.textSecondary },

  addForm: { gap: 10, marginTop: 10 },
  formInput: {
    backgroundColor: Colors.cardBg, borderRadius: 14, borderWidth: 1, borderColor: Colors.glassEdge,
    paddingHorizontal: 14, height: 48, color: Colors.textPrimary, fontSize: 15,
  },
  saveBtn: { height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  emptyContacts: { fontSize: 13, color: Colors.textTertiary, fontStyle: 'italic' },

  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.cardBg, borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: Colors.glassEdge, marginBottom: 8,
  },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
});
