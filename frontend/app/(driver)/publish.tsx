import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Switch, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../src/api/client';
import { useAuthStore } from '../../src/stores/authStore';
import MapBackground from '../../src/components/MapBackground';
import GlassBottomSheet, { GlassBottomSheetRef } from '../../src/components/GlassBottomSheet';
import SeatPicker, { SeatConfig } from '../../src/components/SeatPicker';
import { CITIES, MOCK_VEHICLES, MOCK_INTERMEDIATE_CITIES, calculateSuggestedPrice, calculatePackagePrice, distanceBetween } from '../../src/mocks/data';
import VehicleCard, { Vehicle } from '../../src/components/VehicleCard';

const PREFERENCES = [
  { id: 'ladies_only', label: 'Ladies Only', icon: 'female' as const },
  { id: 'pet_friendly', label: 'Pet Friendly', icon: 'paw' as const },
  { id: 'bagaj_mare', label: 'Bagaj Mare', icon: 'briefcase' as const },
  { id: 'instant_approval', label: 'Aprobare Instantă', icon: 'flash' as const },
  { id: 'no_smoking', label: 'Fără Țigări', icon: 'ban' as const },
  { id: 'muzica', label: 'Muzică', icon: 'musical-notes' as const },
];

const DEFAULT_SEATS: SeatConfig[] = [
  { id: 'front_right', label: 'Față Dreapta', price: 0, row: 'front', position: 'right' },
  { id: 'back_left', label: 'Spate Stânga', price: 0, row: 'back', position: 'left' },
  { id: 'back_center', label: 'Spate Centru', price: 0, row: 'back', position: 'center' },
  { id: 'back_right', label: 'Spate Dreapta', price: 0, row: 'back', position: 'right' },
];

const CITY_KEYS = Object.keys(CITIES) as (keyof typeof CITIES)[];

export default function PublishRideScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const sheetRef = useRef<GlassBottomSheetRef>(null);

  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  const [intermediateStops, setIntermediateStops] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [acceptPackages, setAcceptPackages] = useState(false);
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(MOCK_VEHICLES[0] || null);
  const [seatConfigs, setSeatConfigs] = useState<SeatConfig[]>(
    DEFAULT_SEATS.map((s) => ({ ...s, price: 60 }))
  );

  // Resolve city coords from text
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

  // Distance-based pricing
  const distanceKm = useMemo(() => {
    if (!departureCoord || !destinationCoord) return 0;
    return Math.round(distanceBetween(departureCoord, destinationCoord));
  }, [departureCoord, destinationCoord]);

  const suggestedPrice = useMemo(() => calculateSuggestedPrice(distanceKm), [distanceKm]);
  const priceMin = Math.round(suggestedPrice * 0.7);
  const priceMax = Math.round(suggestedPrice * 1.3);

  // Update seat prices when suggested price changes
  const updateAllSeatPrices = useCallback((basePrice: number) => {
    setSeatConfigs((prev) =>
      prev.map((s) => ({
        ...s,
        price: s.row === 'front' ? basePrice + 10 : basePrice,
      }))
    );
  }, []);

  // Initialize seat prices when distance changes
  React.useEffect(() => {
    if (suggestedPrice > 0) {
      updateAllSeatPrices(suggestedPrice);
    }
  }, [suggestedPrice]);

  // Intermediate city suggestions
  const suggestedCities = useMemo(() => {
    if (!departureCoord || !destinationCoord) return [];
    return MOCK_INTERMEDIATE_CITIES.filter(
      (c) => !intermediateStops.includes(c.name)
    );
  }, [departureCoord, destinationCoord, intermediateStops]);

  // Route coords for polyline
  const routeCoords = useMemo(() => {
    const coords = [];
    if (departureCoord) coords.push(departureCoord);
    intermediateStops.forEach((name) => {
      const key = CITY_KEYS.find((k) => CITIES[k].name === name);
      if (key) coords.push({ latitude: CITIES[key].latitude, longitude: CITIES[key].longitude });
    });
    if (destinationCoord) coords.push(destinationCoord);
    return coords;
  }, [departureCoord, destinationCoord, intermediateStops]);

  // Package prices — editable by driver, seeded from recommended
  const recPkgS = useMemo(() => calculatePackagePrice('S', distanceKm), [distanceKm]);
  const recPkgM = useMemo(() => calculatePackagePrice('M', distanceKm), [distanceKm]);
  const recPkgL = useMemo(() => calculatePackagePrice('L', distanceKm), [distanceKm]);
  const [pkgPriceS, setPkgPriceS] = useState(recPkgS);
  const [pkgPriceM, setPkgPriceM] = useState(recPkgM);
  const [pkgPriceL, setPkgPriceL] = useState(recPkgL);

  // Re-seed when recommended changes
  React.useEffect(() => { setPkgPriceS(recPkgS); }, [recPkgS]);
  React.useEffect(() => { setPkgPriceM(recPkgM); }, [recPkgM]);
  React.useEffect(() => { setPkgPriceL(recPkgL); }, [recPkgL]);

  const togglePref = (id: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSeatPriceChange = (seatId: string, newPrice: number) => {
    setSeatConfigs((prev) =>
      prev.map((s) => (s.id === seatId ? { ...s, price: Math.max(0, Math.min(newPrice, priceMax + 30)) } : s))
    );
  };

  const handlePublish = async () => {
    if (!departure.trim() || !destination.trim() || !date.trim() || !time.trim()) {
      Alert.alert('Eroare', 'Completează toate câmpurile obligatorii');
      return;
    }
    if (!user) {
      Alert.alert('Eroare', 'Trebuie să fii autentificat pentru a publica.');
      return;
    }

    setIsPublishing(true);
    try {
      const departureDateTime = new Date(`${date}T${time}:00`).toISOString();

      const { error } = await supabase.from('rides').insert({
        driver_id: user.id,
        departure_text: departure.trim(),
        destination_text: destination.trim(),
        departure_geom: departureCoord ? `Point(${departureCoord.longitude} ${departureCoord.latitude})` : null,
        destination_geom: destinationCoord ? `Point(${destinationCoord.longitude} ${destinationCoord.latitude})` : null,
        departure_time: departureDateTime,
        price: suggestedPrice,
        available_seats: seatConfigs.length,
        accept_packages: acceptPackages,
        preferences: selectedPrefs,
        package_price_s: acceptPackages ? pkgPriceS : null,
        package_price_m: acceptPackages ? pkgPriceM : null,
        package_price_l: acceptPackages ? pkgPriceL : null,
      });

      if (error) throw error;

      Alert.alert('Succes!', 'Cursa ta a fost publicată cu succes!', [
        { text: 'OK', onPress: () => router.push('/(driver)/rides') },
      ]);
    } catch (e: any) {
      console.error("Eroare la publicarea cursei:", e);
      Alert.alert('Eroare', e.message || 'A apărut o problemă la publicare.');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Map Background */}
      <MapBackground
        departureCoord={departureCoord}
        destinationCoord={destinationCoord}
        routeCoords={routeCoords}
        accentColor={Colors.driver}
      />

      {/* Back button floating */}
      <View style={styles.floatingHeader}>
        <TouchableOpacity testID="publish-back-btn" onPress={() => router.back()} style={styles.floatingBackBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.floatingTitle}>Publică Cursa</Text>
      </View>

      {/* Glass Bottom Sheet */}
      <GlassBottomSheet ref={sheetRef} snapPoints={['30%', '60%', '92%']} initialIndex={1}>
        {/* Route Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Traseul</Text>
          <View style={styles.routeContainer}>
            <View style={styles.routeDots}>
              <View style={[styles.dot, { backgroundColor: Colors.driver }]} />
              <View style={styles.dotLine} />
              <View style={[styles.dot, { backgroundColor: Colors.error }]} />
            </View>
            <View style={styles.routeInputs}>
              <View style={styles.inputContainer}>
                <TextInput
                  testID="publish-departure-input"
                  style={styles.input}
                  placeholder="Plecare din..."
                  placeholderTextColor={Colors.textTertiary}
                  value={departure}
                  onChangeText={setDeparture}
                />
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  testID="publish-destination-input"
                  style={styles.input}
                  placeholder="Destinația..."
                  placeholderTextColor={Colors.textTertiary}
                  value={destination}
                  onChangeText={setDestination}
                />
              </View>
            </View>
          </View>

          {/* Suggested Intermediate Stops */}
          {suggestedCities.length > 0 && (
            <View style={styles.suggestionsRow}>
              <Text style={styles.suggestLabel}>Opriri sugerate:</Text>
              {suggestedCities.map((city) => (
                <TouchableOpacity
                  key={city.name}
                  testID={`suggest-${city.name}`}
                  style={styles.suggestChip}
                  onPress={() => setIntermediateStops((prev) => [...prev, city.name])}
                >
                  <Ionicons name="add-circle-outline" size={14} color={Colors.driver} />
                  <Text style={styles.suggestChipText}>{city.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Added intermediate stops */}
          {intermediateStops.length > 0 && (
            <View style={styles.stopsRow}>
              {intermediateStops.map((stop, idx) => (
                <View key={stop} style={styles.stopChip}>
                  <Ionicons name="location" size={12} color={Colors.warning} />
                  <Text style={styles.stopText}>{stop}</Text>
                  <TouchableOpacity
                    onPress={() => setIntermediateStops((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Ionicons name="close-circle" size={16} color={Colors.textTertiary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Date & Time + Vehicle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data, Ora și Mașina</Text>
          <View style={styles.row}>
            <View style={[styles.inputContainer, styles.halfInput]}>
              <Ionicons name="calendar-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
              <TextInput
                testID="publish-date-input"
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textTertiary}
                value={date}
                onChangeText={setDate}
              />
            </View>
            <View style={[styles.inputContainer, styles.halfInput]}>
              <Ionicons name="time-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
              <TextInput
                testID="publish-time-input"
                style={styles.input}
                placeholder="HH:MM"
                placeholderTextColor={Colors.textTertiary}
                value={time}
                onChangeText={setTime}
              />
            </View>
          </View>

          {/* Vehicle Selector */}
          <Text style={styles.subLabel}>Mașina:</Text>
          {MOCK_VEHICLES.map((v) => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              isSelected={selectedVehicle?.id === v.id}
              onSelect={setSelectedVehicle}
              accentColor={Colors.driver}
            />
          ))}

          {/* Accept Packages Toggle */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <Ionicons name="cube-outline" size={22} color={Colors.sender} />
              <Text style={styles.toggleLabel}>Accept și Pachete</Text>
            </View>
            <Switch
              testID="publish-packages-toggle"
              value={acceptPackages}
              onValueChange={setAcceptPackages}
              trackColor={{ false: Colors.border, true: Colors.senderGlow }}
              thumbColor={acceptPackages ? Colors.sender : Colors.textTertiary}
            />
          </View>
        </View>

        {/* Seat Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prețul pe Loc</Text>
          {distanceKm > 0 && (
            <Text style={styles.suggestedPriceText}>
              Preț sugerat: {suggestedPrice} RON ({distanceKm} km) • Limita: {priceMin}-{priceMax} RON
            </Text>
          )}
          <SeatPicker
            seats={seatConfigs}
            selectedSeats={seatConfigs.map((s) => s.id)}
            onPriceChange={handleSeatPriceChange}
            accentColor={Colors.driver}
            mode="price"
            editable={true}
          />
        </View>

        {/* Package Tariffs — editable */}
        {acceptPackages && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tarife Pachete</Text>
            <View style={styles.packageTariffs}>
              {[
                { size: 'S', label: 'Mic', price: pkgPriceS, setPrice: setPkgPriceS, rec: recPkgS, desc: 'Chei, plicuri' },
                { size: 'M', label: 'Mediu', price: pkgPriceM, setPrice: setPkgPriceM, rec: recPkgM, desc: 'Cutie pantofi, laptop' },
                { size: 'L', label: 'Mare', price: pkgPriceL, setPrice: setPkgPriceL, rec: recPkgL, desc: 'Valiză, troller' },
              ].map((pkg) => {
                const minPrice = 5;
                const maxPrice = Math.max(pkg.rec + 15, 20);
                const atMin = pkg.price <= minPrice;
                const atMax = pkg.price >= maxPrice;
                return (
                  <View key={pkg.size} style={styles.tariffCard}>
                    <View style={styles.tariffLeft}>
                      <Text style={styles.tariffSize}>{pkg.size}</Text>
                      <View>
                        <Text style={styles.tariffLabel}>{pkg.label}</Text>
                        <Text style={styles.tariffDesc}>{pkg.desc}</Text>
                      </View>
                    </View>
                    <View style={styles.tariffRight}>
                      <TouchableOpacity
                        testID={`pkg-${pkg.size}-minus`}
                        style={[styles.tariffBtn, atMin && styles.tariffBtnDisabled]}
                        onPress={() => pkg.setPrice((p: number) => Math.max(minPrice, p - 5))}
                        disabled={atMin}
                      >
                        <Ionicons name="remove" size={16} color={atMin ? Colors.textTertiary : Colors.textPrimary} />
                      </TouchableOpacity>
                      <Text style={styles.tariffPrice}>{pkg.price} RON</Text>
                      <TouchableOpacity
                        testID={`pkg-${pkg.size}-plus`}
                        style={[styles.tariffBtn, atMax && styles.tariffBtnDisabled]}
                        onPress={() => pkg.setPrice((p: number) => Math.min(maxPrice, p + 5))}
                        disabled={atMax}
                      >
                        <Ionicons name="add" size={16} color={atMax ? Colors.textTertiary : Colors.textPrimary} />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.tariffRec}>recomandat: {pkg.rec} RON  (min {minPrice} / max {maxPrice})</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferințe</Text>
          <View style={styles.chipsRow}>
            {PREFERENCES.map((pref) => {
              const active = selectedPrefs.includes(pref.id);
              return (
                <TouchableOpacity
                  key={pref.id}
                  testID={`publish-pref-${pref.id}`}
                  style={[styles.chip, active && { backgroundColor: Colors.driverGlow, borderColor: Colors.driver }]}
                  onPress={() => togglePref(pref.id)}
                >
                  <Ionicons name={pref.icon} size={16} color={active ? Colors.driver : Colors.textTertiary} />
                  <Text style={[styles.chipText, active && { color: Colors.driver }]}>{pref.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Publish Button */}
        <TouchableOpacity
          testID="publish-submit-btn"
          style={[styles.publishBtn, isPublishing && styles.publishBtnDisabled]}
          onPress={handlePublish}
          disabled={isPublishing}
          activeOpacity={0.8}
        >
          {isPublishing ? (
            <ActivityIndicator color={Colors.textPrimary} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color={Colors.textPrimary} />
              <Text style={styles.publishBtnText}>Publică</Text>
            </>
          )}
        </TouchableOpacity>
      </GlassBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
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

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textTertiary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  subLabel: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary, marginTop: 12, marginBottom: 8 },

  routeContainer: { flexDirection: 'row', gap: 12 },
  routeDots: { alignItems: 'center', paddingTop: 18, gap: 4 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  dotLine: { width: 2, height: 36, backgroundColor: Colors.border },
  routeInputs: { flex: 1, gap: 10 },

  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 14,
    borderWidth: 1, borderColor: Colors.glassEdge,
    paddingHorizontal: 14, height: 50,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 15 },
  row: { flexDirection: 'row', gap: 10 },
  halfInput: { flex: 1 },

  suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10 },
  suggestLabel: { fontSize: 11, color: Colors.textTertiary, fontWeight: '600' },
  suggestChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14,
    backgroundColor: Colors.driverGlow, borderWidth: 1, borderColor: Colors.driver + '40',
  },
  suggestChipText: { fontSize: 12, fontWeight: '600', color: Colors.driver },

  stopsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  stopChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
    backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.warning + '40',
  },
  stopText: { fontSize: 12, fontWeight: '600', color: Colors.warning },

  suggestedPriceText: { fontSize: 12, color: Colors.textTertiary, marginBottom: 10, fontWeight: '500' },

  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleLabel: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },

  packageTariffs: { gap: 10 },
  tariffCard: {
    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap',
    backgroundColor: 'rgba(28,28,30,0.8)', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: Colors.senderGlow, gap: 8,
  },
  tariffLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  tariffSize: { fontSize: 22, fontWeight: '900', color: Colors.sender, width: 30 },
  tariffLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  tariffRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tariffBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.border, justifyContent: 'center', alignItems: 'center',
  },
  tariffBtnDisabled: { opacity: 0.35 },
  tariffPrice: { fontSize: 16, fontWeight: '800', color: Colors.sender, minWidth: 60, textAlign: 'center' },
  tariffRec: { fontSize: 10, color: Colors.textTertiary, fontStyle: 'italic', width: '100%' },
  tariffDesc: { fontSize: 10, color: Colors.textTertiary },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 20, backgroundColor: 'rgba(28,28,30,0.8)',
    borderWidth: 1, borderColor: Colors.glassEdge,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: Colors.textTertiary },

  publishBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: Colors.driver, height: 56, borderRadius: 28,
    marginTop: 8, marginBottom: 100,
  },
  publishBtnDisabled: { opacity: 0.6 },
  publishBtnText: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
});
