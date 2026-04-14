import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../src/api/client';
import { useAuthStore } from '../../src/stores/authStore';
import RatingModal from '../../src/components/RatingModal';
import { MOCK_BOOKINGS } from '../../src/mocks/data';

export default function BookingsScreen() {
  const user = useAuthStore((s) => s.user);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [ratingBooking, setRatingBooking] = useState<any>(null);
  const useMock = true;

  const fetchBookings = async () => {
    try {
      if (useMock) {
        setBookings(MOCK_BOOKINGS);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      if (!user?.id) { setBookings([]); return; }
      const { data, error } = await supabase
        .from('bookings')
        .select(`id, status, seats, price, rides ( departure_text, destination_text, departure_time, price )`)
        .eq('passenger_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;

      const normalized = (data || []).map((booking: any) => {
        const depTime = booking.rides?.departure_time;
        let dateStr = '', timeStr = '';
        if (depTime) { const d = new Date(depTime); dateStr = d.toISOString().split('T')[0]; timeStr = d.toISOString().split('T')[1].substring(0, 5); }
        return { ...booking, departure: booking.rides?.departure_text || 'Necunoscut', destination: booking.rides?.destination_text || 'Necunoscut', date: dateStr, time: timeStr, price: booking.price || booking.rides?.price };
      });
      setBookings(normalized);
    } catch (e) { console.error("Eroare la aducerea rezervărilor:", e); } finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { fetchBookings(); }, []));

  const handleRateSubmit = (rating: number, comment: string) => {
    Alert.alert('Mulțumim!', `Ai acordat ${rating} stele șoferului.`);
    setRatingBooking(null);
  };

  const statusInfo = (s: string) => {
    switch (s) {
      case 'pending': return { label: 'În așteptare', color: Colors.warning, icon: 'time' as const };
      case 'accepted': return { label: 'Confirmată', color: Colors.success, icon: 'checkmark-circle' as const };
      case 'in_transit': return { label: 'În tranzit', color: Colors.passenger, icon: 'navigate' as const };
      case 'rejected': return { label: 'Refuzată', color: Colors.error, icon: 'close-circle' as const };
      case 'completed': return { label: 'Finalizată', color: Colors.passenger, icon: 'flag' as const };
      default: return { label: s, color: Colors.textTertiary, icon: 'help-circle' as const };
    }
  };

  const renderBooking = ({ item }: { item: any }) => {
    const si = statusInfo(item.status);
    const isLive = item.status === 'in_transit' || item.status === 'accepted';
    const canRate = item.status === 'completed' && !item.rated;

    return (
      <View testID={`booking-${item.id}`} style={st.card}>
        {/* Live tracking banner */}
        {isLive && (
          <View style={st.liveBanner}>
            <View style={st.liveDot} />
            <Text style={st.liveText}>
              {item.status === 'in_transit' ? 'Cursa este în desfășurare' : 'Confirmată - Așteaptă plecarea'}
            </Text>
            {item.eta && <Text style={st.etaText}>ETA: {item.eta} min</Text>}
          </View>
        )}

        <View style={st.cardHeader}>
          <View style={[st.statusBadge, { backgroundColor: si.color + '20' }]}>
            <Ionicons name={si.icon} size={14} color={si.color} />
            <Text style={[st.statusText, { color: si.color }]}>{si.label}</Text>
          </View>
          <Text style={st.price}>{item.price} RON</Text>
        </View>

        {/* Driver info */}
        {item.driverName && (
          <View style={st.driverRow}>
            <View style={st.driverAvatar}>
              <Text style={st.driverAvatarText}>{item.driverName.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.driverName}>{item.driverName}</Text>
              {item.driverRating && (
                <View style={st.driverRatingRow}>
                  <Ionicons name="star" size={11} color={Colors.warning} />
                  <Text style={st.driverRatingText}>{item.driverRating.toFixed(1)}</Text>
                </View>
              )}
            </View>
            {item.vehicleModel && (
              <Text style={st.vehicleText}>{item.vehicleModel}</Text>
            )}
          </View>
        )}

        <View style={st.route}>
          <View style={st.routeDots}>
            <View style={[st.dot, { backgroundColor: Colors.passenger }]} />
            <View style={st.dotLine} />
            <View style={[st.dot, { backgroundColor: Colors.error }]} />
          </View>
          <View style={st.routeTexts}>
            <Text style={st.city}>{item.departure}</Text>
            <Text style={st.city}>{item.destination}</Text>
          </View>
        </View>

        <View style={st.metaRow}>
          <Ionicons name="calendar-outline" size={13} color={Colors.textTertiary} />
          <Text style={st.metaText}>{item.date} • {item.time}</Text>
          <Ionicons name="people-outline" size={13} color={Colors.textTertiary} style={{ marginLeft: 12 }} />
          <Text style={st.metaText}>{item.seats} loc(uri)</Text>
          {item.seatId && (
            <>
              <Ionicons name="car-sport-outline" size={13} color={Colors.textTertiary} style={{ marginLeft: 12 }} />
              <Text style={st.metaText}>Loc: {item.seatId}</Text>
            </>
          )}
        </View>

        {/* Rate button for completed */}
        {canRate && (
          <TouchableOpacity
            testID={`rate-booking-${item.id}`}
            style={st.rateBtn}
            onPress={() => setRatingBooking(item)}
          >
            <Ionicons name="star" size={16} color={Colors.warning} />
            <Text style={st.rateBtnText}>Lasă o recenzie</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) return <SafeAreaView style={st.container}><ActivityIndicator color={Colors.passenger} size="large" style={{ marginTop: 100 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={st.container}>
      <Text style={st.title}>Rezervările Mele</Text>
      <FlatList
        testID="bookings-list"
        data={bookings}
        renderItem={renderBooking}
        keyExtractor={(item) => item.id}
        contentContainerStyle={st.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchBookings(); }} tintColor={Colors.passenger} />}
        ListEmptyComponent={
          <View style={st.empty}>
            <Ionicons name="ticket-outline" size={64} color={Colors.border} />
            <Text style={st.emptyText}>Nicio rezervare</Text>
            <Text style={st.emptySubtext}>Caută o cursă și rezervă un loc</Text>
          </View>
        }
      />

      {/* Rating Modal */}
      <RatingModal
        visible={!!ratingBooking}
        onClose={() => setRatingBooking(null)}
        onSubmit={handleRateSubmit}
        targetName={ratingBooking?.driverName || 'Șofer'}
        targetType="driver"
        accentColor={Colors.passenger}
      />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -1, paddingHorizontal: 20, paddingTop: 16, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },

  card: { backgroundColor: Colors.cardBg, borderRadius: 20, borderWidth: 1, borderColor: Colors.glassEdge, padding: 18, marginBottom: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: '700' },
  price: { fontSize: 20, fontWeight: '900', color: Colors.passenger },

  liveBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.passenger + '15', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.passenger + '30',
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { flex: 1, fontSize: 12, fontWeight: '600', color: Colors.passenger },
  etaText: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },

  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  driverAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.passengerGlow, justifyContent: 'center', alignItems: 'center' },
  driverAvatarText: { fontSize: 14, fontWeight: '800', color: Colors.passenger },
  driverName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  driverRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  driverRatingText: { fontSize: 11, color: Colors.textTertiary, fontWeight: '600' },
  vehicleText: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500' },

  route: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  routeDots: { alignItems: 'center', gap: 3, paddingTop: 3 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotLine: { width: 2, height: 16, backgroundColor: Colors.border },
  routeTexts: { flex: 1, justifyContent: 'space-between' },
  city: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  metaText: { fontSize: 12, color: Colors.textTertiary, fontWeight: '500' },

  rateBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.warning + '20', borderRadius: 14,
    paddingVertical: 10, marginTop: 12, borderWidth: 1, borderColor: Colors.warning + '40',
  },
  rateBtnText: { fontSize: 13, fontWeight: '700', color: Colors.warning },

  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.textSecondary },
  emptySubtext: { fontSize: 14, color: Colors.textTertiary },
});