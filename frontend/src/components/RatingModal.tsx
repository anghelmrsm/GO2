import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

interface RatingModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (rating: number, review: string) => void;
  targetName: string;
  targetType: 'driver' | 'passenger' | 'sender';
  accentColor?: string;
}

export default function RatingModal({
  visible,
  onClose,
  onSubmit,
  targetName,
  targetType,
  accentColor = Colors.driver,
}: RatingModalProps) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const typeLabel = targetType === 'driver' ? 'șoferul' : targetType === 'passenger' ? 'pasagerul' : 'expeditorul';

  const handleSubmit = () => {
    if (rating === 0) return;
    onSubmit(rating, review.trim());
    setRating(0);
    setReview('');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Evaluează {typeLabel}</Text>
          <Text style={styles.subtitle}>{targetName}</Text>

          {/* Stars */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                testID={`rating-star-${star}`}
                onPress={() => setRating(star)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={40}
                  color={star <= rating ? Colors.warning : Colors.textTertiary}
                />
              </TouchableOpacity>
            ))}
          </View>

          {rating > 0 && (
            <Text style={styles.ratingLabel}>
              {rating === 1
                ? 'Slab'
                : rating === 2
                ? 'Acceptabil'
                : rating === 3
                ? 'Bun'
                : rating === 4
                ? 'Foarte bun'
                : 'Excelent!'}
            </Text>
          )}

          {/* Review text */}
          <View style={styles.inputContainer}>
            <TextInput
              testID="rating-review-input"
              style={styles.input}
              placeholder="Scrie o recenzie (opțional)..."
              placeholderTextColor={Colors.textTertiary}
              value={review}
              onChangeText={setReview}
              multiline
              maxLength={300}
            />
          </View>

          {/* Buttons */}
          <View style={styles.buttonsRow}>
            <TouchableOpacity
              testID="rating-cancel-btn"
              style={styles.cancelBtn}
              onPress={onClose}
            >
              <Text style={styles.cancelText}>Mai târziu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="rating-submit-btn"
              style={[styles.submitBtn, { backgroundColor: accentColor }, rating === 0 && styles.disabled]}
              onPress={handleSubmit}
              disabled={rating === 0}
            >
              <Text style={styles.submitText}>Trimite</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.deepCharcoal,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    padding: 28,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.warning,
    marginBottom: 16,
  },
  inputContainer: {
    width: '100%',
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 20,
    minHeight: 80,
  },
  input: {
    fontSize: 14,
    color: Colors.textPrimary,
    textAlignVertical: 'top',
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textTertiary,
  },
  submitBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  disabled: { opacity: 0.4 },
});
