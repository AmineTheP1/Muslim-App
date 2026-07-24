import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import { getAyahsByGlobalNumbers, getSurahByNumber } from '../services/QuranService';

const BookmarksScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const bookmarks = await StorageService.getBookmarks();
      const numbers = bookmarks.map((bookmark) => bookmark.number);
      const ayahs = await getAyahsByGlobalNumbers(numbers);
      const ayahByNumber = new Map(ayahs.map((ayah) => [ayah.number, ayah]));
      const merged = bookmarks.map((bookmark) => {
        const ayah = ayahByNumber.get(bookmark.number);
        return {
          ...bookmark,
          text: ayah?.text || bookmark.text || '',
          surahName: ayah?.surahName || bookmark.surahName || '',
          numberInSurah: ayah?.numberInSurah || bookmark.numberInSurah,
        };
      });
      merged.sort((first, second) => (second.createdAt || 0) - (first.createdAt || 0));
      setItems(merged);
    } catch (loadError) {
      console.error('Error loading Quran bookmarks:', loadError);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const openAyah = async (item) => {
    try {
      const surah = await getSurahByNumber(item.surahNumber);
      if (surah) {
        navigation.navigate('QuranReader', {
          surah,
          scrollToIndex: Math.max((item.numberInSurah || 1) - 1, 0),
          highlightGlobalNumber: item.number,
        });
      }
    } catch (openError) {
      console.error('Error opening bookmarked ayah:', openError);
      Alert.alert('تعذر فتح الآية', 'حاول مرة أخرى.');
    }
  };

  const removeAyah = async (item) => {
    try {
      await StorageService.removeBookmark(item.number);
      await load();
    } catch (removeError) {
      console.error('Error removing Quran bookmark:', removeError);
      Alert.alert('تعذر حذف العلامة', 'لم يتم تغيير العلامة. حاول مرة أخرى.');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowTop}>
        <Text style={styles.surahName}>{item.surahName}</Text>
        <Text style={styles.ayahNumber}>آية {item.numberInSurah}</Text>
      </View>
      <Text style={styles.text}>{item.text}</Text>
      <View style={styles.actions}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Open ayah ${item.numberInSurah}`}
          style={styles.actionButton}
          onPress={() => openAyah(item)}
        >
          <Text style={styles.actionText}>فتح</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Remove bookmark for ayah ${item.numberInSurah}`}
          style={[styles.actionButton, styles.removeButton]}
          onPress={() => removeAyah(item)}
        >
          <Text style={styles.removeActionText}>حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen style={styles.container}>
      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateSubtitle}>جاري تحميل العلامات</Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <Text style={styles.emptyTitle}>تعذر تحميل العلامات</Text>
          <Text style={styles.stateSubtitle}>حاول قراءة البيانات المحلية مرة أخرى.</Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.retryButton}
            onPress={load}
          >
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      ) : items.length === 0 ? (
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
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  stateSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.s,
    lineHeight: 22,
    marginTop: spacing.s,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary,
    borderRadius: spacing.m,
    marginTop: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
  },
  retryText: {
    color: colors.white,
    fontSize: typography.fontSize.m,
    fontWeight: 'bold',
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
