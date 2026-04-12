import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/authStore';
import { MOCK_PACKAGES } from '../../src/mocks/data';

type TabId = 'active' | 'history';
const TABS: { id: TabId; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'history', label: 'Istoric' },
];

export default function PackagesScreen() {
  const user = useAuthStore((s) => s.user);
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<TabId>('active');

  const fetchPkgs = async () => {
    setPackages(MOCK_PACKAGES);
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchPkgs(); }, []));

  const filtered = useMemo(() => {
    if (tab === 'active') return packages.filter((p) => ['pending', 'accepted', 'in_transit'].includes(p.status));
    return packages.filter((p) => p.status === 'delivered');
  }, [packages, tab]);

  const statusInfo = (s: string) => {
    switch (s) {
      case 'pending': return { label: 'În căutare', color: Colors.warning, icon: 'search' as const };
      case 'accepted': return { label: 'Preluată', color: Colors.sender, icon: 'checkmark-circle' as const };
      case 'in_transit': return { label: 'În tranzit', color: Colors.driver, icon: 'car' as const };
      case 'delivered': return { label: 'Livrat', color: Colors.success, icon: 'checkmark-done-circle' as const };
      default: return { label: s, color: Colors.textTertiary, icon: 'help-circle' as const };
    }
  };

  const renderPackage = ({ item }: { item: any }) => {
    const si = statusInfo(item.status);
    const isLive = item.status === 'in_transit';

    return (
      <View testID={`pkg-${item.id}`} style={st.card}>
        {/* Live tracking banner */}
        {isLive && (
          <View style={st.liveBanner}>
            <View style={st.liveDot} />
            <Text style={st.liveText}>Pachetul este în tranzit</Text>
            {item.eta && <Text style={st.etaText}>ETA: {item.eta} min</Text>}
          </View>
        )}

        <View style={st.cardHeader}>
          <View style={[st.sizeBadge, { backgroundColor: Colors.senderGlow }]}>
            <Text style={st.sizeText}>{item.size}</Text>
          </View>
          <View style={st.headerMid}>
            <Text style={st.pkgRoute}>{item.departure} → {item.destination}</Text>
            <View style={[st.statusBadge, { backgroundColor: si.color + '20' }]}>
              <Ionicons name={si.icon} size={12} color={si.color} />
              <Text style={[st.statusLabel, { color: si.color }]}>{si.label}</Text>
            </View>
          </View>
          <Text style={st.price}>{item.price} RON</Text>
        </View>

        {/* Driver info if assigned */}
        {item.driverName && (
          <View style={st.driverRow}>
            <View style={st.driverAvatar}>
              <Text style={st.driverAvatarText}>{item.driverName.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.driverName}>Șofer: {item.driverName}</Text>
              {item.vehicleModel && <Text style={st.vehicleText}>{item.vehicleModel}</Text>}
            </View>
          </View>
        )}

        <View style={st.receiverRow}>
          <Ionicons name="person-outline" size={14} color={Colors.textTertiary} />
          <Text style={st.receiverText}>Destinatar: {item.receiver_name}</Text>
          <Text style={st.receiverPhone}>{item.receiver_phone}</Text>
        </View>

        {item.pin && (
          <TouchableOpacity
            style={st.pinRow}
            onPress={() => Alert.alert('PIN Confirmare', `Comunicați acest PIN destinatarului: ${item.pin}`)}
          >
            <Ionicons name="key-outline" size={14} color={Colors.sender} />
            <Text style={st.pinLabel}>PIN confirmare:</Text>
            <Text style={st.pinValue}>{item.pin}</Text>
            <Ionicons name="copy-outline" size={14} color={Colors.textTertiary} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) return <SafeAreaView style={st.container}><ActivityIndicator color={Colors.sender} size="large" style={{ marginTop: 100 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={st.container}>
      <Text style={st.title}>Pachetele Mele</Text>

      {/* Tabs */}
      <View style={st.tabsRow}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.id}
            testID={`tab-${t.id}`}
            style={[st.tab, tab === t.id && st.tabActive]}
            onPress={() => setTab(t.id)}
          >
            <Text style={[st.tabText, tab === t.id && st.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        testID="packages-list"
        data={filtered}
        renderItem={renderPackage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={st.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPkgs(); }} tintColor={Colors.sender} />}
        ListEmptyComponent={
          <View style={st.empty}>
            <Ionicons name="cube-outline" size={64} color={Colors.border} />
            <Text style={st.emptyText}>{tab === 'active' ? 'Niciun pachet activ' : 'Niciun pachet livrat'}</Text>
            <Text style={st.emptySubtext}>Trimite un pachet cu un șofer de încredere</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.trueBlack },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -1, paddingHorizontal: 20, paddingTop: 16, marginBottom: 16 },

  tabsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  tab: {
    flex: 1, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center',
    backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.glassEdge,
  },
  tabActive: { backgroundColor: Colors.sender, borderColor: Colors.sender },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.textTertiary },
  tabTextActive: { color: Colors.textInverse, fontWeight: '700' },

  list: { paddingHorizontal: 20, paddingBottom: 100 },

  card: { backgroundColor: Colors.cardBg, borderRadius: 20, borderWidth: 1, borderColor: Colors.glassEdge, padding: 18, marginBottom: 14 },

  liveBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.sender + '15', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.sender + '30',
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { flex: 1, fontSize: 12, fontWeight: '600', color: Colors.sender },
  etaText: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },

  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  sizeBadge: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  sizeText: { fontSize: 18, fontWeight: '900', color: Colors.sender },
  headerMid: { flex: 1 },
  pkgRoute: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginTop: 4, alignSelf: 'flex-start' },
  statusLabel: { fontSize: 11, fontWeight: '700' },
  price: { fontSize: 18, fontWeight: '900', color: Colors.sender },

  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  driverAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.driverGlow, justifyContent: 'center', alignItems: 'center' },
  driverAvatarText: { fontSize: 13, fontWeight: '800', color: Colors.driver },
  driverName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  vehicleText: { fontSize: 11, color: Colors.textTertiary },

  receiverRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  receiverText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  receiverPhone: { fontSize: 13, color: Colors.textTertiary },

  pinRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.senderGlow, borderRadius: 10, padding: 10,
  },
  pinLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  pinValue: { fontSize: 16, fontWeight: '900', color: Colors.sender, letterSpacing: 2 },

  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.textSecondary },
  emptySubtext: { fontSize: 14, color: Colors.textTertiary, textAlign: 'center', paddingHorizontal: 40 },
});
