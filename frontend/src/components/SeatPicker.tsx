import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

interface SeatConfig {
  id: string;
  label: string;
  price: number;
  row: 'front' | 'back';
  position: 'left' | 'center' | 'right';
}

const DEFAULT_SEATS: SeatConfig[] = [
  { id: 'front_right', label: 'Față Dreapta', price: 0, row: 'front', position: 'right' },
  { id: 'back_left', label: 'Spate Stânga', price: 0, row: 'back', position: 'left' },
  { id: 'back_center', label: 'Spate Centru', price: 0, row: 'back', position: 'center' },
  { id: 'back_right', label: 'Spate Dreapta', price: 0, row: 'back', position: 'right' },
];

interface SeatPickerProps {
  seats?: SeatConfig[];
  selectedSeats?: string[];
  onSeatToggle?: (seatId: string) => void;
  onPriceChange?: (seatId: string, price: number) => void;
  accentColor?: string;
  mode?: 'select' | 'price';
  editable?: boolean;
}

export { SeatConfig };

export default function SeatPicker({
  seats = DEFAULT_SEATS,
  selectedSeats = [],
  onSeatToggle,
  onPriceChange,
  accentColor = Colors.driver,
  mode = 'select',
  editable = true,
}: SeatPickerProps) {
  const frontSeats = seats.filter((s) => s.row === 'front');
  const backSeats = seats.filter((s) => s.row === 'back');

  const renderSeat = (seat: SeatConfig) => {
    const isSelected = selectedSeats.includes(seat.id);
    const isDriver = false;

    return (
      <TouchableOpacity
        key={seat.id}
        testID={`seat-${seat.id}`}
        style={[
          styles.seat,
          isSelected && { backgroundColor: accentColor + '30', borderColor: accentColor },
        ]}
        onPress={() => editable && onSeatToggle?.(seat.id)}
        activeOpacity={editable ? 0.7 : 1}
        disabled={!editable}
      >
        <Ionicons
          name={isSelected ? 'person' : 'person-outline'}
          size={22}
          color={isSelected ? accentColor : Colors.textTertiary}
        />
        {mode === 'price' ? (
          <View style={styles.priceContainer}>
            <TouchableOpacity
              testID={`seat-price-minus-${seat.id}`}
              onPress={() => onPriceChange?.(seat.id, Math.max(0, seat.price - 5))}
              style={styles.priceAdjust}
            >
              <Ionicons name="remove" size={14} color={Colors.textTertiary} />
            </TouchableOpacity>
            <Text style={[styles.priceText, isSelected && { color: accentColor }]}>
              {seat.price} RON
            </Text>
            <TouchableOpacity
              testID={`seat-price-plus-${seat.id}`}
              onPress={() => onPriceChange?.(seat.id, seat.price + 5)}
              style={styles.priceAdjust}
            >
              <Ionicons name="add" size={14} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={[styles.seatLabel, isSelected && { color: accentColor }]}>
            {seat.price > 0 ? `${seat.price} RON` : seat.label}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View testID="seat-picker" style={styles.container}>
      {/* Car outline */}
      <View style={styles.carBody}>
        {/* Steering wheel / Driver */}
        <View style={styles.frontRow}>
          <View style={[styles.seat, styles.driverSeat]}>
            <Ionicons name="car-sport" size={22} color={Colors.textTertiary} />
            <Text style={styles.driverLabel}>Șofer</Text>
          </View>
          {frontSeats.map(renderSeat)}
        </View>

        <View style={styles.divider} />

        {/* Back row */}
        <View style={styles.backRow}>{backSeats.map(renderSeat)}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  carBody: {
    width: '100%',
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    padding: 16,
    gap: 8,
  },
  frontRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  backRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 6,
  },
  seat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.deepCharcoal,
    gap: 4,
    minHeight: 72,
  },
  driverSeat: {
    backgroundColor: Colors.glassDark,
    borderColor: Colors.border,
    opacity: 0.6,
  },
  driverLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textTertiary,
  },
  seatLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textTertiary,
  },
  priceAdjust: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
