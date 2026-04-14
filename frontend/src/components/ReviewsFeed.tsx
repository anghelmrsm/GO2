import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

export interface Review {
  id: string;
  authorName: string;
  authorInitial: string;
  rating: number;
  text: string;
  date: string;
}

interface ReviewsFeedProps {
  reviews: Review[];
  accentColor?: string;
}

export default function ReviewsFeed({ reviews, accentColor = Colors.driver }: ReviewsFeedProps) {
  const renderReview = ({ item }: { item: Review }) => (
    <View testID={`review-${item.id}`} style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: accentColor + '20' }]}>
          <Text style={[styles.avatarText, { color: accentColor }]}>{item.authorInitial}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.authorName}>{item.authorName}</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= item.rating ? 'star' : 'star-outline'}
                size={12}
                color={star <= item.rating ? Colors.warning : Colors.textTertiary}
              />
            ))}
          </View>
        </View>
        <Text style={styles.date}>{item.date}</Text>
      </View>
      {item.text ? <Text style={styles.reviewText}>{item.text}</Text> : null}
    </View>
  );

  return (
    <FlatList
      testID="reviews-feed"
      data={reviews}
      renderItem={renderReview}
      keyExtractor={(item) => item.id}
      scrollEnabled={false}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nicio recenzie încă</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    padding: 14,
    marginBottom: 8,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 14, fontWeight: '800' },
  headerInfo: { flex: 1 },
  authorName: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  starsRow: { flexDirection: 'row', gap: 2, marginTop: 2 },
  date: { fontSize: 11, color: Colors.textTertiary },
  reviewText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  empty: { alignItems: 'center', paddingVertical: 20 },
  emptyText: { fontSize: 13, color: Colors.textTertiary },
});
