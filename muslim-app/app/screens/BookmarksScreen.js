import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import { getAyahsByGlobalNumbers, getSurahByNumber } from '../services/QuranService';

const BookmarksScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    const bookmarks = await StorageService.getBookmarks();
    const numbers = bookmarks.map(b => b.number);
    const ayahs = await getAyahsByGlobalNumbers(numbers);
    const merged = bookmarks.map(b => {
      const a = ayahs.find(x => x.number === b.number) || {};
      return { ...b, text: a.text, surahName: a.surahName, numberInSurah: a.numberInSurah };
    });
    merged.sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
    setItems(merged);
    setLoading(false);
  };

  const openAyah = async (item) => {
    const surah = await getSurahByNumber(item.surahNumber);
    if (surah) {
      navigation.navigate('QuranReader', { surah, scrollToIndex: (item.numberInSurah || 1) - 1, highlightGlobalNumber: item.number });
    }
  };

  const removeAyah = async (item) => {
    await StorageService.removeBookmark(item.number);
    await load();
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowTop}>
        <Text style={styles.surahName}>{item.surahName}</Text>
        <Text style={styles.ayahNumber}>آية {item.numberInSurah}</Text>
      </View>
      <Text style={styles.text}>{item.text}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => openAyah(item)}>
          <Text style={styles.actionText}>فتح</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.removeButton]} onPress={() => removeAyah(item)}>
          <Text style={styles.removeActionText}>حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen style={styles.container}>
      {items.length === 0 && !loading ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>لا توجد مفضلة</Text>
          <Text style={styles.emptySubtitle}>قم بإضافة آيات إلى المفضلة من شاشة القراءة</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => String(i.number)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundAlt,
  },
  list: {
    padding: spacing.m,
  },
  card: {
    backgroundColor: colors.white,
    padding: spacing.m,
    marginBottom: spacing.s,
    borderRadius: spacing.l,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
  },
  surahName: {
    fontSize: typography.fontSize.l,
    color: colors.accent,
    fontWeight: 'bold',
  },
  ayahNumber: {
    fontSize: typography.fontSize.s,
    color: colors.textSecondary,
  },
  text: {
    fontSize: typography.fontSize.xl,
    color: colors.text,
    textAlign: 'right',
    lineHeight: 40,
    marginBottom: spacing.m,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.s,
  },
  actionButton: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  removeButton: {
    backgroundColor: colors.primary,
  },
  actionText: {
    color: colors.primary,
    fontSize: typography.fontSize.s,
    fontWeight: 'bold',
  },
  removeActionText: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: 'bold',
  },
  empty: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.fontSize.l,
    color: colors.primaryDark,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: typography.fontSize.s,
    color: colors.textSecondary,
  },
});

export default BookmarksScreen;