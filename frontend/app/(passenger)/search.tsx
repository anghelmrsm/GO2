import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, Alert, Modal,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../src/api/client';
import { useAuthStore } from '../../src/stores/authStore';
import MapBackground from '../../src/components/MapBackground';
import GlassBottomSheet, { GlassBottomSheetRef } from '../../src/components/GlassBottomSheet';
import SeatPicker, { SeatConfig } from '../../src/components/SeatPicker';
import { CITIES, MOCK_RIDES } from '../../src/mocks/data';

const CITY_KEYS = Object.keys(CITIES) as (keyof typeof CITIES)[];

const FILTERS = [
  { id: 'ladies_only', label: 'Ladies Only' },
  { id: 'pet_friendly', label: 'Pet Friendly' },
  { id: 'bagaj_mare', label: 'Bagaj Mare' },
  { id: 'instant_approval', label: 'Aprobare Instantă' },
];

export default function SearchScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const sheetRef = useRef<GlassBottomSheetRef>(null);
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [numSeats, setNumSeats] = useState(1);
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [showSeatPicker, setShowSeatPicker] = useState(false);
  const [selectedRide, setSelectedRide] = useState<any>(null);
  const [selectedSeat, setSelectedSeat] = useState<string[]>([]);
  const [pickupPin, setPickupPin] = useState<{ latitude: number; longitude: number } | null>(null);

  const findCity = (text: string) => {
    const lower = text.toLowerCase().trim();
    return CITY_KEYS.find((k) => CITIES[k].name.toLowerCase().includes(lower));
  };
  const departureCoord = useMemo(() => {
    const key = findCity(departure);
    return key ? { latitude: CITIES[key].latitude, longitude: CITIES[key].longitude } : null;
  }, [departure]);
  const destinationCoord = useMemo(() => {
    const key = findCity(destination);
    return key ? { latitude: CITIES[key].latitude, longitude: CITIES[key].longitude } : null;
  }, [destination]);

  // Map markers for search results
  const rideMarkers = useMemo(() =>
    rides.filter((r) => r.departure_coord).map((r) => ({
      coord: r.departure_coord,
      title: `${r.driver_name} - ${r.price} RON`,
      color: Colors.passenger,
    })), [rides]);

  const fetchRides = async (applySearch: boolean) => {
    setLoading(true);
    if (applySearch) setSearched(true);
    try {
      let query = supabase
        .from('rides').select('*')
        .order('departure_time', { ascending: true });
      if (applySearch && departure.trim()) query = query.ilike('departure_text', `%${departure.trim()}%`);
      if (applySearch && destination.trim()) query = query.ilike('destination_text', `%${destination.trim()}%`);
      activeFilters.forEach((f) => { query = query.contains('preferences', [f]); });
      const { data, error } = await query;
      if (error) throw error;

      const ridesData = data || [];
      const driverIds = Array.from(new Set(ridesData.map((r: any) => r.driver_id).filter(Boolean)));
      let profilesById = new Map<string, any>();
      if (driverIds.length > 0) {
        const { data: profiles } = await supabase.from('profiles').select('id, name, rating').in('id', driverIds);
        profilesById = new Map((profiles || []).map((p: any) => [p.id, p]));
      }

      const normalized = ridesData.map((ride: any) => {
        const dt = ride.departure_time ? new Date(ride.departure_time) : null;
        const valid = dt && !Number.isNaN(dt.getTime()) ? dt : null;
        const profile = profilesById.get(ride.driver_id);
        return {
          ...ride,
          departure: ride.departure ?? ride.departure_text,
          destination: ride.destination ?? ride.destination_text,
          date: ride.date ?? (valid ? valid.toLocaleDateString('ro-RO') : ''),
          time: ride.time ?? (valid ? valid.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }) : ''),
          driver_name: ride.driver_name ?? profile?.name ?? 'Șofer',
          driver_rating: ride.driver_rating ?? profile?.rating ?? 0,
        };
      });
      setRides(normalized);
    } catch (e: any) {
      Alert.alert('Eroare', e.message || 'Nu am putut încărca cursele.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchRides(false); }, [activeFilters]));

  const handleBookRequest = (ride: any) => {
    setSelectedRide(ride);
    setSelectedSeat([]);
    setShowSeatPicker(true);
  };

  const confirmBooking = async () => {
    if (!user?.id || !selectedRide) return;
    try {
      const dt = selectedRide.departure_time ? new Date(selectedRide.departure_time) : null;
      const valid = dt && !Number.isNaN(dt.getTime()) ? dt : null;
      const { error } = await supabase.from('bookings').insert({
        ride_id: selectedRide.id,
        passenger_id: user.id,
        seats: selectedSeat.length || 1,
        seat_ids: selectedSeat,
        status: 'pending',
        price: selectedRide.price ?? null,
        departure: selectedRide.departure ?? null,
        destination: selectedRide.destination ?? null,
        date: selectedRide.date ?? (valid ? valid.toLocaleDateString('ro-RO') : null),
        time: selectedRide.time ?? (valid ? valid.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }) : null),
        pickup_note: pickupPin ? `Pin: ${pickupPin.latitude.toFixed(4)}, ${pickupPin.longitude.toFixed(4)}` : null,
      });
      if (error) throw error;
      Alert.alert('Succes!', `Cerere trimisă pentru cursa ${selectedRide.departure} → ${selectedRide.destination}`);
      setShowSeatPicker(false);
      setSelectedRide(null);
      setPickupPin(null);
    } catch (e: any) {
      Alert.alert('Eroare', e.message || 'Nu am putut crea rezervarea.');
    }
  };

  const renderRide = ({ item }: { item: any }) => (
    <View testID={`search-ride-${item.id}`} style={s.card}>
      <View style={s.cardTop}>
        <View style={s.driverInfo}>
          <View style={s.driverAvatar}>
            <Text style={s.driverAvatarText}>{item.driver_name?.charAt(0)}</Text>
          </View>
          <View>
            <Text style={s.driverName}>{item.driver_name}</Text>
            <View style={s.ratingRow}>
              <Ionicons name="star" size={12} color={Colors.warning} />
              <Text style={s.ratingText}>{item.driver_rating?.toFixed(1) || '0.0'}</Text>
            </View>
          </View>
        </View>
        <Text style={s.cardPrice}>{item.price} RON</Text>
      </View>

      <View style={s.route}>
        <View style={s.routeDots}>
          <View style={[s.dot, { backgroundColor: Colors.passenger }]} />
          <View style={s.dotLine} />
          <View style={[s.dot, { backgroundColor: Colors.error }]} />
        </View>
        <View style={s.routeTexts}>
          <Text style={s.cityText}>{item.departure}</Text>
          <Text style={s.cityText}>{item.destination}</Text>
        </View>
      </View>

      <View style={s.cardMeta}>
        <View style={s.metaChip}>
          <Ionicons name="calendar-outline" size={13} color={Colors.textTertiary} />
          <Text style={s.metaText}>{item.date}</Text>
        </View>
        <View style={s.metaChip}>
          <Ionicons name="time-outline" size={13} color={Colors.textTertiary} />
          <Text style={s.metaText}>{item.time}</Text>
        </View>
        <View style={s.metaChip}>
          <Ionicons name="people-outline" size={13} color={Colors.textTertiary} />
          <Text style={s.metaText}>{item.available_seats} locuri</Text>
        </View>
        {item.accept_packages && (
          <View style={[s.metaChip, { borderColor: Colors.sender + '40' }]}>
            <Ionicons name="cube-outline" size={13} color={Colors.sender} />
          </View>
        )}
      </View>

      {item.preferences?.length > 0 && (
        <View style={s.prefsRow}>
          {item.preferences.map((p: string) => (
            <View key={p} style={s.prefChip}>
              <Text style={s.prefText}>{p.replace('_', ' ')}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        testID={`book-ride-${item.id}`}
        style={s.bookBtn}
        onPress={() => handleBookRequest(item)}
        activeOpacity={0.8}
      >
        <Ionicons name="hand-right" size={16} color={Colors.textInverse} />
        <Text style={s.bookBtnText}>Trimite Cerere</Text>
      </TouchableOpacity>
    </View>
  );

  // Default seat configs for seat picker modal
  const seatConfigs: SeatConfig[] = selectedRide?.seats || [
    { id: 'front_right', label: 'Față', price: (selectedRide?.price || 50) + 10, row: 'front', position: 'right' },
    { id: 'back_left', label: 'Spate S', price: selectedRide?.price || 50, row: 'back', position: 'left' },
    { id: 'back_center', label: 'Spate C', price: selectedRide?.price || 50, row: 'back', position: 'center' },
    { id: 'back_right', label: 'Spate D', price: selectedRide?.price || 50, row: 'back', position: 'right' },
  ];

  return (
    <View style={s.container}>
      {/* Map Background */}
      <MapBackground
        departureCoord={departureCoord}
        destinationCoord={destinationCoord}
        accentColor={Colors.passenger}
        markers={rideMarkers}
        onMapPress={(coord) => setPickupPin(coord)}
        showsUserLocation
      >
        {pickupPin && (
          <View style={s.pickupBanner}>
            <Ionicons name="pin" size={14} color={Colors.passenger} />
            <Text style={s.pickupText}>Punct de preluare setat</Text>
            <TouchableOpacity onPress={() => setPickupPin(null)}>
              <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
        )}
      </MapBackground>

      {/* Floating Header */}
      <View style={s.floatingHeader}>
        <TouchableOpacity testID="search-back-btn" onPress={() => router.back()} style={s.floatingBackBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.floatingTitle}>Caută Cursă</Text>
      </View>

      {/* Glass Bottom Sheet with search form + results */}
      <GlassBottomSheet ref={sheetRef} snapPoints={['35%', '65%', '92%']} initialIndex={1}>
        {/* Search Inputs */}
        <View style={s.inputRow}>
          <View style={s.inputContainer}>
            <Ionicons name="location" size={16} color={Colors.passenger} />
            <TextInput
              testID="search-departure-input"
              style={s.input}
              placeholder="De unde?"
              placeholderTextColor={Colors.textTertiary}
              value={departure}
              onChangeText={setDeparture}
            />
          </View>
          <View style={s.inputContainer}>
            <Ionicons name="flag" size={16} color={Colors.error} />
            <TextInput
              testID="search-destination-input"
              style={s.input}
              placeholder="Unde mergi?"
              placeholderTextColor={Colors.textTertiary}
              value={destination}
              onChangeText={setDestination}
            />
          </View>
        </View>

        {/* Date + Seats */}
        <View style={s.extraRow}>
          <View style={[s.inputContainer, { flex: 1 }]}>
            <Ionicons name="calendar-outline" size={16} color={Colors.textTertiary} />
            <TextInput
              testID="search-date-input"
              style={s.input}
              placeholder="Data (YYYY-MM-DD)"
              placeholderTextColor={Colors.textTertiary}
              value={date}
              onChangeText={setDate}
            />
          </View>
          <View style={s.seatsSelector}>
            <TouchableOpacity onPress={() => setNumSeats(Math.max(1, numSeats - 1))}>
              <Ionicons name="remove-circle" size={24} color={Colors.textTertiary} />
            </TouchableOpacity>
            <Text style={s.seatsText}>{numSeats} loc{numSeats > 1 ? 'uri' : ''}</Text>
            <TouchableOpacity onPress={() => setNumSeats(Math.min(4, numSeats + 1))}>
              <Ionicons name="add-circle" size={24} color={Colors.passenger} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          testID="search-btn"
          style={s.searchBtn}
          onPress={() => fetchRides(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="search" size={20} color={Colors.textInverse} />
          <Text style={s.searchBtnText}>Caută</Text>
        </TouchableOpacity>

        {/* Filters */}
        <View style={s.filtersRow}>
          {FILTERS.map((f) => {
            const active = activeFilters.includes(f.id);
            return (
              <TouchableOpacity
                key={f.id}
                testID={`filter-${f.id}`}
                style={[s.filterChip, active && { backgroundColor: Colors.passengerGlow, borderColor: Colors.passenger }]}
                onPress={() => setActiveFilters((prev) => prev.includes(f.id) ? prev.filter((x) => x !== f.id) : [...prev, f.id])}
              >
                <Text style={[s.filterText, active && { color: Colors.passenger }]}>{f.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Results */}
        {loading ? (
          <ActivityIndicator color={Colors.passenger} size="large" style={{ marginTop: 24 }} />
        ) : (
          <FlatList
            testID="search-results"
            data={rides}
            renderItem={renderRide}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={
              searched ? (
                <View style={s.empty}>
                  <Ionicons name="car-outline" size={48} color={Colors.border} />
                  <Text style={s.emptyText}>Nicio cursă găsită</Text>
                  <Text style={s.emptySubtext}>Încearcă alte destinații sau date</Text>
                </View>
              ) : null
            }
          />
        )}
      </GlassBottomSheet>

      {/* Seat Picker Modal */}
      <Modal visible={showSeatPicker} transparent animationType="slide" onRequestClose={() => setShowSeatPicker(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Alege locul</Text>
            {selectedRide && (
              <Text style={s.modalSubtitle}>{selectedRide.departure} → {selectedRide.destination}</Text>
            )}
            <SeatPicker
              seats={seatConfigs}
              selectedSeats={selectedSeat}
              onSeatToggle={(seatId) => {
                setSelectedSeat((prev) =>
                  prev.includes(seatId) ? prev.filter((s) => s !== seatId) : prev.length < numSeats ? [...prev, seatId] : prev
                );
              }}
              accentColor={Colors.passenger}
              mode="select"
            />
            {selectedSeat.length > 0 && (
              <Text style={s.seatPriceTotal}>
                Total: {seatConfigs.filter((s) => selectedSeat.includes(s.id)).reduce((sum, s) => sum + s.price, 0)} RON
              </Text>
            )}
            <View style={s.modalButtons}>
              <TouchableOpacity testID="cancel-seat-btn" style={s.modalCancelBtn} onPress={() => setShowSeatPicker(false)}>
                <Text style={s.modalCancelText}>Anulează</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="confirm-booking-btn"
                style={[s.modalConfirmBtn, selectedSeat.length === 0 && { opacity: 0.4 }]}
                onPress={confirmBooking}
                disabled={selectedSeat.length === 0}
              >
                <Text style={s.modalConfirmText}>Trimite Cerere</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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

  pickupBanner: {
    position: 'absolute', top: 110, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.glassDark, borderRadius: 14, borderWidth: 1, borderColor: Colors.passenger + '40',
    paddingHorizontal: 14, paddingVertical: 8, zIndex: 10,
  },
  pickupText: { flex: 1, fontSize: 12, fontWeight: '600', color: Colors.passenger },

  inputRow: { gap: 8, marginBottom: 10 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
    paddingHorizontal: 14, height: 48,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 15 },

  extraRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  seatsSelector: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
    paddingHorizontal: 12, height: 48,
  },
  seatsText: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },

  searchBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.passenger, height: 48, borderRadius: 24, marginBottom: 12,
  },
  searchBtnText: { fontSize: 16, fontWeight: '700', color: Colors.textInverse },

  filtersRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14,
    backgroundColor: 'rgba(28,28,30,0.8)', borderWidth: 1, borderColor: Colors.glassEdge,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },

  card: {
    backgroundColor: 'rgba(28,28,30,0.9)', borderRadius: 20,
    borderWidth: 1, borderColor: Colors.glassEdge, padding: 18, marginBottom: 14,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  driverInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  driverAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.passengerGlow,
    justifyContent: 'center', alignItems: 'center',
  },
  driverAvatarText: { fontSize: 16, fontWeight: '800', color: Colors.passenger },
  driverName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 12, color: Colors.textTertiary, fontWeight: '600' },
  cardPrice: { fontSize: 22, fontWeight: '900', color: Colors.passenger },

  route: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  routeDots: { alignItems: 'center', gap: 3, paddingTop: 3 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotLine: { width: 2, height: 16, backgroundColor: Colors.border },
  routeTexts: { flex: 1, justifyContent: 'space-between' },
  cityText: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },

  cardMeta: { flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
    backgroundColor: Colors.deepCharcoal,
  },
  metaText: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500' },

  prefsRow: { flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' },
  prefChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: Colors.glassBg },
  prefText: { fontSize: 10, color: Colors.textTertiary, fontWeight: '600', textTransform: 'capitalize' },

  bookBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.passenger, height: 44, borderRadius: 22,
  },
  bookBtnText: { fontSize: 15, fontWeight: '700', color: Colors.textInverse },

  empty: { alignItems: 'center', paddingTop: 40, gap: 10 },
  emptyText: { fontSize: 16, fontWeight: '700', color: Colors.textSecondary },
  emptySubtext: { fontSize: 13, color: Colors.textTertiary },

  // Seat Picker Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.deepCharcoal, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    borderWidth: 1, borderColor: Colors.glassEdge, borderBottomWidth: 0,
    padding: 24, paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center' },
  modalSubtitle: { fontSize: 14, color: Colors.textTertiary, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  seatPriceTotal: { fontSize: 18, fontWeight: '800', color: Colors.passenger, textAlign: 'center', marginTop: 12 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  modalCancelBtn: {
    flex: 1, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  modalCancelText: { fontSize: 15, fontWeight: '600', color: Colors.textTertiary },
  modalConfirmBtn: {
    flex: 1, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center',
    backgroundColor: Colors.passenger,
  },
  modalConfirmText: { fontSize: 15, fontWeight: '700', color: Colors.textInverse },
});
