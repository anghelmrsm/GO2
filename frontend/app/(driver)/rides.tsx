import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  ActivityIndicator, RefreshControl, Animated, PanResponder, Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../src/api/client';
import { useAuthStore } from '../../src/stores/authStore';
import { useRidesStore } from '../../src/stores/ridesStore';
import { MOCK_BOOKING_REQUESTS, MOCK_MANIFEST } from '../../src/mocks/data';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

type Tab = 'requests' | 'manifest' | 'active';

export default function MyRidesScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('requests');
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requests, setRequests] = useState(MOCK_BOOKING_REQUESTS);
  const [manifest] = useState(MOCK_MANIFEST);
  const [showHistory, setShowHistory] = useState(false);
  const user = useAuthStore((s) => s.user);

  const fetchRides = async () => {
    try {
      if (!user?.id) { setRides([]); return; }
      const { data, error } = await supabase
        .from('rides')
        .select('*')
        .eq('driver_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setRides(data || []);
    } catch (e) {
      console.error("Eroare la aducerea curselor:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchRides(); }, [user]));

  const handleAccept = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };
  const handleReject = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return Colors.success;
      case 'completed': return Colors.driver;
      case 'cancelled': return Colors.error;
      default: return Colors.textTertiary;
    }
  };
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Activă';
      case 'completed': return 'Finalizată';
      case 'cancelled': return 'Anulată';
      default: return status;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.driver} size="large" style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Cursele Mele</Text>

      {/* Tab Selector */}
      <View style={styles.tabBar}>
        {([
          { key: 'requests' as Tab, label: 'Cereri', icon: 'hand-left' as const, badge: requests.length },
          { key: 'manifest' as Tab, label: 'Manifest', icon: 'list' as const },
          { key: 'active' as Tab, label: 'Curse', icon: 'car' as const },
        ]).map((tab) => (
          <TouchableOpacity
            key={tab.key}
            testID={`tab-${tab.key}`}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons name={tab.icon} size={16} color={activeTab === tab.key ? Colors.driver : Colors.textTertiary} />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
            {tab.badge && tab.badge > 0 ? (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tab.badge}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      {activeTab === 'requests' && (
        <View style={styles.content}>
          {requests.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="checkmark-done-circle-outline" size={64} color={Colors.border} />
              <Text style={styles.emptyText}>Nicio cerere nouă</Text>
              <Text style={styles.emptySubtext}>Cererile noi vor apărea aici</Text>
            </View>
          ) : (
            <View style={styles.swipeArea}>
              {requests.map((req, idx) => (
                <SwipeCard
                  key={req.id}
                  request={req}
                  isTop={idx === 0}
                  onAccept={() => handleAccept(req.id)}
                  onReject={() => handleReject(req.id)}
                  style={{ zIndex: requests.length - idx }}
                />
              ))}
              <View style={styles.swipeHints}>
                <View style={styles.swipeHint}>
                  <Ionicons name="close" size={20} color={Colors.error} />
                  <Text style={[styles.swipeHintText, { color: Colors.error }]}>Respinge</Text>
                </View>
                <View style={styles.swipeHint}>
                  <Ionicons name="checkmark" size={20} color={Colors.success} />
                  <Text style={[styles.swipeHintText, { color: Colors.success }]}>Acceptă</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {activeTab === 'manifest' && (
        <ScrollView contentContainerStyle={styles.manifestContent} showsVerticalScrollIndicator={false}>
          {/* Passengers */}
          <Text style={styles.manifestSection}>Pasageri Confirmați ({manifest.passengers.length})</Text>
          {manifest.passengers.length === 0 ? (
            <Text style={styles.manifestEmpty}>Niciun pasager confirmat încă</Text>
          ) : (
            manifest.passengers.map((p: any, idx: number) => (
              <View key={idx} testID={`manifest-passenger-${idx}`} style={styles.manifestCard}>
                <View style={[styles.manifestAvatar, { backgroundColor: Colors.driverGlow }]}>
                  <Text style={styles.manifestAvatarText}>{p.name?.charAt(0)}</Text>
                </View>
                <View style={styles.manifestInfo}>
                  <Text style={styles.manifestName}>{p.name}</Text>
                  <Text style={styles.manifestDetail}>Loc: {p.seatId} • Preluare: {p.pickupCity}</Text>
                </View>
                <View style={styles.manifestRating}>
                  <Ionicons name="star" size={12} color={Colors.warning} />
                  <Text style={styles.manifestRatingText}>{p.rating?.toFixed(1)}</Text>
                </View>
              </View>
            ))
          )}

          {/* Packages */}
          <Text style={[styles.manifestSection, { marginTop: 20 }]}>Colete Acceptate ({manifest.packages.length})</Text>
          {manifest.packages.length === 0 ? (
            <Text style={styles.manifestEmpty}>Niciun colet acceptat</Text>
          ) : (
            manifest.packages.map((pkg: any, idx: number) => (
              <View key={idx} testID={`manifest-package-${idx}`} style={styles.manifestCard}>
                <View style={[styles.manifestAvatar, { backgroundColor: Colors.senderGlow }]}>
                  <Text style={[styles.manifestAvatarText, { color: Colors.sender }]}>{pkg.size}</Text>
                </View>
                <View style={styles.manifestInfo}>
                  <Text style={styles.manifestName}>Pachet {pkg.size} - {pkg.receiverName}</Text>
                  <Text style={styles.manifestDetail}>De la: {pkg.senderName} • Către: {pkg.receiverCity}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {activeTab === 'active' && (
        <FlatList
          testID="rides-list"
          data={rides}
          renderItem={({ item }) => (
            <View testID={`ride-card-${item.id}`} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
                </View>
                <Text style={styles.price}>{item.price} RON</Text>
              </View>
              <View style={styles.route}>
                <View style={styles.routeDots}>
                  <View style={[styles.dot, { backgroundColor: Colors.driver }]} />
                  <View style={styles.dotLine} />
                  <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                </View>
                <View style={styles.routeTexts}>
                  <Text style={styles.cityText}>{item.departure_text || item.departure}</Text>
                  <Text style={styles.cityText}>{item.destination_text || item.destination}</Text>
                </View>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.infoChip}>
                  <Ionicons name="calendar-outline" size={14} color={Colors.textTertiary} />
                  <Text style={styles.infoText}>{item.date} • {item.time}</Text>
                </View>
                <View style={styles.infoChip}>
                  <Ionicons name="people-outline" size={14} color={Colors.textTertiary} />
                  <Text style={styles.infoText}>{item.booked_seats || 0}/{item.available_seats} locuri</Text>
                </View>
                {item.accept_packages && (
                  <View style={[styles.infoChip, { borderColor: Colors.sender }]}>
                    <Ionicons name="cube-outline" size={14} color={Colors.sender} />
                    <Text style={[styles.infoText, { color: Colors.sender }]}>Pachete</Text>
                  </View>
                )}
              </View>
            </View>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchRides(); }}
              tintColor={Colors.driver}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="car-outline" size={64} color={Colors.border} />
              <Text style={styles.emptyText}>Nu ai publicat nicio cursă</Text>
              <Text style={styles.emptySubtext}>Publică prima ta cursă din tab-ul Publică</Text>
            </View>
          }
          ListFooterComponent={
            rides.length > 0 ? (
              <TouchableOpacity
                testID="show-history-btn"
                style={styles.historyToggle}
                onPress={() => setShowHistory(!showHistory)}
              >
                <Ionicons name={showHistory ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textTertiary} />
                <Text style={styles.historyToggleText}>
                  {showHistory ? 'Ascunde cursele trecute' : 'Vizualizează cursele trecute'}
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

// Swipe Card Component
function SwipeCard({ request, isTop, onAccept, onReject, style }: {
  request: any; isTop: boolean; onAccept: () => void; onReject: () => void; style?: any;
}) {
  const pan = useRef(new Animated.ValueXY()).current;
  const rotate = pan.x.interpolate({ inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH], outputRange: ['-15deg', '0deg', '15deg'] });
  const overlayOpacityLeft = pan.x.interpolate({ inputRange: [-SCREEN_WIDTH / 2, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const overlayOpacityRight = pan.x.interpolate({ inputRange: [0, SCREEN_WIDTH / 2], outputRange: [0, 1], extrapolate: 'clamp' });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => isTop && (Math.abs(g.dx) > 10),
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > SWIPE_THRESHOLD) {
          Animated.timing(pan, { toValue: { x: SCREEN_WIDTH + 100, y: g.dy }, duration: 250, useNativeDriver: false }).start(onAccept);
        } else if (g.dx < -SWIPE_THRESHOLD) {
          Animated.timing(pan, { toValue: { x: -SCREEN_WIDTH - 100, y: g.dy }, duration: 250, useNativeDriver: false }).start(onReject);
        } else {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  const isPassenger = request.type === 'passenger';

  return (
    <Animated.View
      testID={`swipe-card-${request.id}`}
      style={[
        styles.swipeCard,
        style,
        { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] },
        !isTop && { top: 8, transform: [{ scale: 0.96 }] },
      ]}
      {...(isTop ? panResponder.panHandlers : {})}
    >
      {/* Reject overlay */}
      <Animated.View style={[styles.swipeOverlay, styles.swipeOverlayLeft, { opacity: overlayOpacityLeft }]}>
        <Ionicons name="close-circle" size={48} color={Colors.error} />
        <Text style={[styles.swipeOverlayText, { color: Colors.error }]}>RESPINGE</Text>
      </Animated.View>
      {/* Accept overlay */}
      <Animated.View style={[styles.swipeOverlay, styles.swipeOverlayRight, { opacity: overlayOpacityRight }]}>
        <Ionicons name="checkmark-circle" size={48} color={Colors.success} />
        <Text style={[styles.swipeOverlayText, { color: Colors.success }]}>ACCEPTĂ</Text>
      </Animated.View>

      {/* Card content */}
      <View style={styles.swipeCardContent}>
        <View style={[styles.swipeTypeBadge, { backgroundColor: isPassenger ? Colors.driverGlow : Colors.senderGlow }]}>
          <Ionicons
            name={isPassenger ? 'person' : 'cube'}
            size={16}
            color={isPassenger ? Colors.driver : Colors.sender}
          />
          <Text style={[styles.swipeTypeText, { color: isPassenger ? Colors.driver : Colors.sender }]}>
            {isPassenger ? 'Pasager' : 'Pachet'}
          </Text>
        </View>

        <Text style={styles.swipeCardName}>
          {isPassenger ? request.passenger?.name : request.sender?.name}
        </Text>

        {isPassenger && request.passenger?.rating && (
          <View style={styles.swipeRating}>
            <Ionicons name="star" size={14} color={Colors.warning} />
            <Text style={styles.swipeRatingText}>{request.passenger.rating.toFixed(1)}</Text>
          </View>
        )}

        {isPassenger ? (
          <>
            <Text style={styles.swipeDetail}>{request.seats} loc(uri) • Loc: {request.seatId}</Text>
            {request.pickupNote && (
              <Text style={styles.swipeNote}>📍 {request.pickupNote}</Text>
            )}
          </>
        ) : (
          <>
            <Text style={styles.swipeDetail}>Pachet {request.packageSize} → {request.receiverCity}</Text>
            <Text style={styles.swipeDetail}>Destinatar: {request.receiverName}</Text>
          </>
        )}
      </View>

      {/* Quick action buttons */}
      {isTop && (
        <View style={styles.swipeButtons}>
          <TouchableOpacity
            testID={`reject-${request.id}`}
            style={[styles.swipeActionBtn, { borderColor: Colors.error }]}
            onPress={onReject}
          >
            <Ionicons name="close" size={28} color={Colors.error} />
          </TouchableOpacity>
          <TouchableOpacity
            testID={`accept-${request.id}`}
            style={[styles.swipeActionBtn, { borderColor: Colors.success, backgroundColor: Colors.success + '20' }]}
            onPress={onAccept}
          >
            <Ionicons name="checkmark" size={28} color={Colors.success} />
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -1, paddingHorizontal: 20, paddingTop: 16, marginBottom: 12 },
  content: { flex: 1 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },

  // Tabs
  tabBar: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 10, borderRadius: 14,
    backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.glassEdge,
  },
  tabActive: { backgroundColor: Colors.driverGlow, borderColor: Colors.driver },
  tabText: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },
  tabTextActive: { color: Colors.driver },
  tabBadge: { backgroundColor: Colors.error, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  tabBadgeText: { fontSize: 10, fontWeight: '700', color: Colors.textPrimary },

  // Swipe Area
  swipeArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  swipeCard: {
    position: 'absolute', width: SCREEN_WIDTH - 40,
    backgroundColor: Colors.cardBg, borderRadius: 24,
    borderWidth: 1, borderColor: Colors.glassEdge,
    padding: 24, minHeight: 260,
  },
  swipeOverlay: {
    position: 'absolute', top: 20, alignItems: 'center', zIndex: 10,
  },
  swipeOverlayLeft: { right: 30 },
  swipeOverlayRight: { left: 30 },
  swipeOverlayText: { fontSize: 16, fontWeight: '900', letterSpacing: 2, marginTop: 4 },

  swipeCardContent: { gap: 8 },
  swipeTypeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12,
  },
  swipeTypeText: { fontSize: 12, fontWeight: '700' },
  swipeCardName: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, marginTop: 8 },
  swipeRating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swipeRatingText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  swipeDetail: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  swipeNote: { fontSize: 13, color: Colors.textTertiary, fontStyle: 'italic', marginTop: 4 },

  swipeButtons: {
    flexDirection: 'row', justifyContent: 'center', gap: 32, marginTop: 24,
  },
  swipeActionBtn: {
    width: 60, height: 60, borderRadius: 30, borderWidth: 2,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: Colors.deepCharcoal,
  },
  swipeHints: { position: 'absolute', bottom: 30, flexDirection: 'row', gap: 80 },
  swipeHint: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swipeHintText: { fontSize: 12, fontWeight: '600' },

  // Manifest
  manifestContent: { paddingHorizontal: 20, paddingBottom: 30 },
  manifestSection: { fontSize: 13, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
  manifestEmpty: { fontSize: 13, color: Colors.textTertiary, marginBottom: 10, fontStyle: 'italic' },
  manifestCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.cardBg, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: Colors.glassEdge, marginBottom: 8,
  },
  manifestAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  manifestAvatarText: { fontSize: 18, fontWeight: '800', color: Colors.driver },
  manifestInfo: { flex: 1 },
  manifestName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  manifestDetail: { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },
  manifestRating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  manifestRatingText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },

  // Ride Cards
  card: {
    backgroundColor: Colors.cardBg, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.glassEdge,
    padding: 20, marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 12, fontWeight: '700' },
  price: { fontSize: 20, fontWeight: '900', color: Colors.driver },

  route: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  routeDots: { alignItems: 'center', gap: 4, paddingTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotLine: { width: 2, height: 20, backgroundColor: Colors.border },
  routeTexts: { flex: 1, justifyContent: 'space-between' },
  cityText: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },

  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 10, borderWidth: 1, borderColor: Colors.border,
  },
  infoText: { fontSize: 12, color: Colors.textTertiary, fontWeight: '500' },

  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.textSecondary },
  emptySubtext: { fontSize: 14, color: Colors.textTertiary },

  historyToggle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 16,
  },
  historyToggleText: { fontSize: 14, fontWeight: '600', color: Colors.textTertiary },
});
