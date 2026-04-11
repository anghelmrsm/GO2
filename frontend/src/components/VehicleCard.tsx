import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

export interface Vehicle {
  id: string;
  model: string;
  color: string;
  licensePlate: string;
  seats: number;
}

interface VehicleCardProps {
  vehicle: Vehicle;
  isSelected?: boolean;
  onSelect?: (vehicle: Vehicle) => void;
  onDelete?: (vehicleId: string) => void;
  accentColor?: string;
}

export default function VehicleCard({
  vehicle,
  isSelected = false,
  onSelect,
  onDelete,
  accentColor = Colors.driver,
}: VehicleCardProps) {
  return (
    <TouchableOpacity
      testID={`vehicle-${vehicle.id}`}
      style={[styles.card, isSelected && { borderColor: accentColor, backgroundColor: accentColor + '10' }]}
      onPress={() => onSelect?.(vehicle)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconBg, { backgroundColor: isSelected ? accentColor + '30' : Colors.deepCharcoal }]}>
        <Ionicons name="car-sport" size={24} color={isSelected ? accentColor : Colors.textTertiary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.model}>{vehicle.model}</Text>
        <View style={styles.detailsRow}>
          <View style={[styles.colorDot, { backgroundColor: vehicle.color }]} />
          <Text style={styles.detail}>{vehicle.licensePlate}</Text>
          <Text style={styles.detail}>• {vehicle.seats} locuri</Text>
        </View>
      </View>
      {isSelected && (
        <Ionicons name="checkmark-circle" size={22} color={accentColor} />
      )}
      {onDelete && (
        <TouchableOpacity
          testID={`vehicle-delete-${vehicle.id}`}
          onPress={() => onDelete(vehicle.id)}
          style={styles.deleteBtn}
        >
          <Ionicons name="trash-outline" size={18} color={Colors.error} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.glassEdge,
    padding: 14,
    marginBottom: 10,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: { flex: 1 },
  model: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  detailsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  detail: { fontSize: 12, color: Colors.textTertiary, fontWeight: '500' },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
