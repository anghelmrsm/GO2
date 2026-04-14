import React, { useState, useMemo, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../src/api/client';
import { useAuthStore } from '../../src/stores/authStore';
import MapBackground from '../../src/components/MapBackground';
import GlassBottomSheet, { GlassBottomSheetRef } from '../../src/components/GlassBottomSheet';
import { CITIES, MOCK_CONTACTS, MOCK_RIDES, calculatePackagePrice, distanceBetween } from '../../src/mocks/data';

const CITY_KEYS = Object.keys(CITIES) as (keyof typeof CITIES)[];

const SIZES = [
  { id: 'S' as const, label: 'Mic', desc: 'Chei, documente', icon: 'document-text' as const },
  { id: 'M' as const, label: 'Mediu', desc: 'Cutie, laptop', icon: 'laptop' as const },
  { id: 'L' as const, label: 'Mare', desc: 'Valiză, cutie mare', icon: 'briefcase' as const },
];

export default function SendPackageScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const sheetRef = useRef<GlassBottomSheetRef>(null);
  const [size, setSize] = useState<'S' | 'M' | 'L'>('M');
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [description, setDescription] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showContacts, setShowContacts] = useState(false);

  const findCity = (text: string) => {
    const lower = text.toLowerCase().trim();
    return CITY_KEYS.find((k) => CITIES[k].name.toLowerCase().includes(lower));
  };
  const depCoord = useMemo(() => { const k = findCity(departure); return k ? CITIES[k] : null; }, [departure]);
  const destCoord = useMemo(() => { const k = findCity(destination); return k ? CITIES[k] : null; }, [destination]);

  const estimatedDistance = useMemo(() => {
    if (!depCoord || !destCoord) return 0;
    return distanceBetween(depCoord, destCoord);
  }, [depCoord, destCoord]);

  const estimatedPrice = useMemo(() => {
    if (estimatedDistance === 0) return calculatePackagePrice(size, 300);
    return calculatePackagePrice(size, estimatedDistance);
  }, [size, estimatedDistance]);

  // Smart matching: rides on this route that accept packages
  const matchedRides = useMemo(() => {
    if (!departure.trim() || !destination.trim()) return [];
    const depLower = departure.toLowerCase();
    const destLower = destination.toLowerCase();
    return MOCK_RIDES.filter((r) =>
      r.accept_packages &&
      r.departure.toLowerCase().includes(depLower) &&
      r.destination.toLowerCase().includes(destLower)
    );
  }, [departure, destination]);

  const selectContact = (contact: typeof MOCK_CONTACTS[0]) => {
    setReceiverName(contact.nickname);
    setReceiverPhone(contact.phone);
    if (contact.city) setDestination(contact.city);
    setShowContacts(false);
  };

  const handleSend = async () => {
    if (!departure.trim() || !destination.trim() || !receiverName.trim() || !receiverPhone.trim()) {
      Alert.alert('Eroare', 'Completează toate câmpurile obligatorii');
      return;
    }
    if (!user?.id) { Alert.alert('Eroare', 'Trebuie să fii autentificat.'); return; }

    setIsSending(true);
    try {
      const { error } = await supabase.from('packages').insert({
        sender_id: user.id, size,
        departure: departure.trim(), destination: destination.trim(),
        departure_text: departure.trim(), destination_text: destination.trim(),
        receiver_name: receiverName.trim(), receiver_phone: receiverPhone.trim(),
        description: description.trim() || null, status: 'pending',
        estimated_price: estimatedPrice,
      });
      if (error) throw error;
      Alert.alert('Succes!', 'Cererea de pachet a fost creată!', [
        { text: 'OK', onPress: () => router.push('/(sender)/packages') },
      ]);
    } catch (e: any) {
      Alert.alert('Eroare', e.message || 'Nu am putut crea cererea de pachet.');
    } finally { setIsSending(false); }
  };

  return (
    <View style={s.container}>
      <MapBackground
        departureCoord={depCoord}
        destinationCoord={destCoord}
        accentColor={Colors.sender}
        showsUserLocation
      />

      <View style={s.floatingHeader}>
        <TouchableOpacity testID="send-back-btn" onPress={() => router.back()} style={s.floatingBackBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.floatingTitle}>Trimite Pachet</Text>
      </View>

      <GlassBottomSheet ref={sheetRef} snapPoints={['40%', '70%', '92%']} initialIndex={1}>
        {/* Size Selector */}
        <Text style={s.sectionTitle}>Dimensiune</Text>
        <View style={s.sizesRow}>
          {SIZES.map((sz) => {
            const active = size === sz.id;
            return (
              <TouchableOpacity
                key={sz.id}
                testID={`size-${sz.id}`}
                style={[s.sizeCard, active && { borderColor: Colors.sender, backgroundColor: Colors.senderGlow }]}
                onPress={() => setSize(sz.id)}
              >
                <Ionicons name={sz.icon} size={24} color={active ? Colors.sender : Colors.textTertiary} />
                <Text style={[s.sizeLabel, active && { color: Colors.sender }]}>{sz.label}</Text>
                <Text style={s.sizeDesc}>{sz.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Route */}
        <Text style={[s.sectionTitle, { marginTop: 16 }]}>Ruta</Text>
        <View style={s.routeContainer}>
          <View style={s.routeDots}>
            <View style={[s.dot, { backgroundColor: Colors.sender }]} />
            <View style={s.dotLine} />
            <View style={[s.dot, { backgroundColor: Colors.error }]} />
          </View>
          <View style={s.routeInputs}>
            <View style={s.inputContainer}>
              <TextInput testID="send-departure-input" style={s.input} placeholder="De unde trimiți?" placeholderTextColor={Colors.textTertiary} value={departure} onChangeText={setDeparture} />
            </View>
            <View style={s.inputContainer}>
              <TextInput testID="send-destination-input" style={s.input} placeholder="Unde ajunge?" placeholderTextColor={Colors.textTertiary} value={destination} onChangeText={setDestination} />
            </View>
          </View>
        </View>

        {/* Estimated Price */}
        <View style={s.priceRow}>
          <Text style={s.priceLabel}>Preț estimat:</Text>
          <Text style={s.priceValue}>{estimatedPrice} RON</Text>
          {estimatedDistance > 0 && <Text style={s.distanceText}>~{estimatedDistance.toFixed(2)} km</Text>}
        </View>

        {/* Receiver - with contacts shortcut */}
        <View style={s.receiverHeader}>
          <Text style={s.sectionTitle}>Destinatar</Text>
          <TouchableOpacity testID="toggle-contacts" onPress={() => setShowContacts(!showContacts)}>
            <Ionicons name={showContacts ? 'close-circle' : 'book'} size={22} color={Colors.sender} />
          </TouchableOpacity>
        </View>

        {showContacts && (
          <View style={s.contactsList}>
            {MOCK_CONTACTS.map((c) => (
              <TouchableOpacity key={c.id} testID={`contact-${c.id}`} style={s.contactChip} onPress={() => selectContact(c)}>
                <Ionicons name="person-circle" size={20} color={Colors.sender} />
                <Text style={s.contactName}>{c.nickname}</Text>
                <Text style={s.contactCity}>{c.city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={s.inputContainer}>
          <Ionicons name="person-outline" size={18} color={Colors.textTertiary} style={s.inputIcon} />
          <TextInput testID="send-receiver-name" style={s.input} placeholder="Numele destinatarului" placeholderTextColor={Colors.textTertiary} value={receiverName} onChangeText={setReceiverName} />
        </View>
        <View style={[s.inputContainer, { marginTop: 8 }]}>
          <Ionicons name="call-outline" size={18} color={Colors.textTertiary} style={s.inputIcon} />
          <TextInput testID="send-receiver-phone" style={s.input} placeholder="Telefon destinatar" placeholderTextColor={Colors.textTertiary} value={receiverPhone} onChangeText={setReceiverPhone} keyboardType="phone-pad" />
        </View>

        {/* Description */}
        <View style={[s.inputContainer, { marginTop: 8, height: 70, alignItems: 'flex-start', paddingTop: 12 }]}>
          <TextInput testID="send-description-input" style={[s.input, { textAlignVertical: 'top' }]} placeholder="Ce conține pachetul? (opțional)" placeholderTextColor={Colors.textTertiary} value={description} onChangeText={setDescription} multiline />
        </View>

        {/* Smart Matched Rides */}
        {matchedRides.length > 0 && (
          <View style={s.matchSection}>
            <Text style={s.matchTitle}>Curse disponibile pe ruta ta</Text>
            {matchedRides.map((ride) => (
              <View key={ride.id} style={s.matchCard}>
                <Ionicons name="car-sport" size={18} color={Colors.driver} />
                <View style={{ flex: 1 }}>
                  <Text style={s.matchDriver}>{ride.driver_name}</Text>
                  <Text style={s.matchDetails}>{ride.date} • {ride.time} • {ride.price} RON</Text>
                </View>
                <View style={s.matchBadge}><Text style={s.matchBadgeText}>Acceptă pachete</Text></View>
              </View>
            ))}
          </View>
        )}

        {/* Send Button */}
        <TouchableOpacity
          testID="send-submit-btn"
          style={[s.sendBtn, isSending && { opacity: 0.6 }]}
          onPress={handleSend}
          disabled={isSending}
          activeOpacity={0.8}
        >
          {isSending ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <>
              <Ionicons name="paper-plane" size={20} color={Colors.textInverse} />
              <Text style={s.sendBtnText}>Găsește Șofer</Text>
            </>
          )}
        </TouchableOpacity>
      </GlassBottomSheet>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },

  floatingHeader: {
    position: 'absolute', top: 50, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center', zIndex: 10,
  },
  floatingBackBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.glassDark, borderWidth: 1, borderColor: Colors.glassEdge,
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  floatingTitle: {
    fontSize: 22, fontWeight: '800', color: Colors.textPrimary,
    letterSpacing: -0.5, textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4,
  },

  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },

  sizesRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  sizeCard: {
    flex: 1, alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 16, padding: 12,
    borderWidth: 1.5, borderColor: Colors.glassEdge,
  },
  sizeLabel: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  sizeDesc: { fontSize: 9, color: Colors.textTertiary, textAlign: 'center' },

  routeContainer: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  routeDots: { alignItems: 'center', paddingTop: 16, gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotLine: { width: 2, height: 30, backgroundColor: Colors.border },
  routeInputs: { flex: 1, gap: 8 },

  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
    paddingHorizontal: 14, height: 48,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 15 },

  priceRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.senderGlow, borderRadius: 14, padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: Colors.sender + '30',
  },
  priceLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  priceValue: { fontSize: 22, fontWeight: '900', color: Colors.sender },
  distanceText: { fontSize: 12, color: Colors.textTertiary, marginLeft: 'auto' },

  receiverHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  contactsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  contactChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 14,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: Colors.sender + '30',
  },
  contactName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  contactCity: { fontSize: 11, color: Colors.textTertiary },

  matchSection: { marginTop: 14 },
  matchTitle: { fontSize: 13, fontWeight: '700', color: Colors.sender, marginBottom: 8 },
  matchCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 14,
    padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.driver + '30',
  },
  matchDriver: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  matchDetails: { fontSize: 11, color: Colors.textTertiary },
  matchBadge: { backgroundColor: Colors.sender + '20', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  matchBadgeText: { fontSize: 10, fontWeight: '700', color: Colors.sender },

  sendBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: Colors.sender, height: 56, borderRadius: 28, marginTop: 16, marginBottom: 100,
  },
  sendBtnText: { fontSize: 17, fontWeight: '700', color: Colors.textInverse },
});
