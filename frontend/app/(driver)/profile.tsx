import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/authStore';
import VehicleCard, { Vehicle } from '../../src/components/VehicleCard';
import ReviewsFeed from '../../src/components/ReviewsFeed';
import { MOCK_VEHICLES, MOCK_REVIEWS } from '../../src/mocks/data';

const VIBES = [
  { id: 'muzica', icon: 'musical-notes' as const, label: 'Muzică' },
  { id: 'no_smoking', icon: 'ban' as const, label: 'Fără Țigări' },
  { id: 'pet_friendly', icon: 'paw' as const, label: 'Pet Friendly' },
  { id: 'talkative', icon: 'chatbubble' as const, label: 'Vorbăreț' },
  { id: 'quiet', icon: 'volume-mute' as const, label: 'Liniștit' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const accentColor = Colors.driver;
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newModel, setNewModel] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(user?.preferences || ['muzica', 'no_smoking']);

  if (!user) return null;

  const togglePref = (id: string) => {
    setSelectedPrefs((prev) => {
      const next = prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id];
      updateUser({ preferences: next });
      return next;
    });
  };

  const addVehicle = () => {
    if (!newModel.trim() || !newPlate.trim()) {
      Alert.alert('Eroare', 'Completează modelul și numărul de înmatriculare');
      return;
    }
    const v: Vehicle = {
      id: `v-${Date.now()}`,
      model: newModel.trim(),
      color: '#FFFFFF',
      licensePlate: newPlate.trim().toUpperCase(),
      seats: 4,
    };
    setVehicles((prev) => [...prev, v]);
    setNewModel('');
    setNewPlate('');
    setShowAddVehicle(false);
  };

  const deleteVehicle = (id: string) => {
    Alert.alert('Șterge mașina', 'Ești sigur?', [
      { text: 'Anulează', style: 'cancel' },
      { text: 'Șterge', style: 'destructive', onPress: () => setVehicles((prev) => prev.filter((v) => v.id !== id)) },
    ]);
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>Profil</Text>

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
            <Text style={[s.badgeLabel, user.verified_phone && { color: Colors.success }]}>Telefon confirmat</Text>
          </View>
          <View style={[s.trustBadge, user.verified_id && s.trustBadgeActive]}>
            <Ionicons name="card" size={16} color={user.verified_id ? Colors.success : Colors.textTertiary} />
            <Text style={[s.badgeLabel, user.verified_id && { color: Colors.success }]}>Buletin verificat</Text>
          </View>
        </View>

        {/* Info Section */}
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

        {/* Vehicles Section */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Mașinile Mele</Text>
            <TouchableOpacity testID="add-vehicle-btn" onPress={() => setShowAddVehicle(!showAddVehicle)}>
              <Ionicons name={showAddVehicle ? 'close-circle' : 'add-circle'} size={24} color={accentColor} />
            </TouchableOpacity>
          </View>
          {vehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onDelete={deleteVehicle} accentColor={accentColor} />
          ))}
          {showAddVehicle && (
            <View style={s.addVehicleForm}>
              <TextInput
                testID="new-vehicle-model"
                style={s.formInput}
                placeholder="Model (ex: Dacia Logan)"
                placeholderTextColor={Colors.textTertiary}
                value={newModel}
                onChangeText={setNewModel}
              />
              <TextInput
                testID="new-vehicle-plate"
                style={s.formInput}
                placeholder="Nr. înmatriculare (ex: B 123 ABC)"
                placeholderTextColor={Colors.textTertiary}
                value={newPlate}
                onChangeText={setNewPlate}
                autoCapitalize="characters"
              />
              <TouchableOpacity testID="save-vehicle-btn" style={[s.saveBtn, { backgroundColor: accentColor }]} onPress={addVehicle}>
                <Text style={s.saveBtnText}>Adaugă Mașina</Text>
              </TouchableOpacity>
            </View>
          )}
          {vehicles.length === 0 && !showAddVehicle && (
            <Text style={s.emptyVehicles}>Adaugă prima ta mașină</Text>
          )}
        </View>

        {/* Preferences - Editable */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Preferințe de Călătorie</Text>
          <View style={s.vibesRow}>
            {VIBES.map((v) => {
              const active = selectedPrefs.includes(v.id);
              return (
                <TouchableOpacity
                  key={v.id}
                  testID={`pref-${v.id}`}
                  style={[s.vibeChip, active && { backgroundColor: accentColor + '20', borderColor: accentColor }]}
                  onPress={() => togglePref(v.id)}
                >
                  <Ionicons name={v.icon} size={18} color={active ? accentColor : Colors.textTertiary} />
                  <Text style={[s.vibeText, active && { color: accentColor }]}>{v.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Reviews */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Recenzii</Text>
          <ReviewsFeed reviews={MOCK_REVIEWS} accentColor={accentColor} />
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

  badgesRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  trustBadge: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.cardBg, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
  },
  trustBadgeActive: { borderColor: Colors.success + '40' },
  badgeLabel: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  infoText: { fontSize: 15, color: Colors.textSecondary },

  vibesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vibeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.cardBg, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: Colors.glassEdge,
  },
  vibeText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },

  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.cardBg, borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: Colors.glassEdge, marginBottom: 8,
  },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textSecondary },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addVehicleForm: { gap: 10, marginTop: 10 },
  formInput: {
    backgroundColor: Colors.cardBg, borderRadius: 14, borderWidth: 1, borderColor: Colors.glassEdge,
    paddingHorizontal: 14, height: 48, color: Colors.textPrimary, fontSize: 15,
  },
  saveBtn: { height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  emptyVehicles: { fontSize: 13, color: Colors.textTertiary, fontStyle: 'italic' },
});
