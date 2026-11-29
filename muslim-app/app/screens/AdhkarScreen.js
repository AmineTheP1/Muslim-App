import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Screen from '../components/Screen';
import {
  ADHKAR_CATEGORY_NOTES,
  ADHKAR_DATA,
} from '../data/adhkar';
import { colors, shadows, spacing, typography } from '../styles/theme';
import { matchesArabicText } from '../utils/textUtils';

const PROGRESS_STORAGE_KEY = '@muslim-app/adhkar-progress-v2';

const ALL_ADHKAR = Object.entries(ADHKAR_DATA).flatMap(
  ([category, items]) =>
    items.map((item, index) => {
      const times = Math.max(1, Number.parseInt(item.count, 10) || 1);

      const reference = item.reference?.trim() || '';

      return {
        ...item,
        id: item.id || `${category}_${index}`,
        title: item.title || `${category} · ${index + 1}`,
        category,
        times,
        arabic: item.content?.trim() || '',
        // Do not surface benefit/reward claims until their source is present.
        description: reference ? item.description?.trim() || '' : '',
        reference,
      };
    })
);

const CATEGORIES = Object.keys(ADHKAR_DATA).map((key) => ({
  key,
  label: key,
  count: ADHKAR_DATA[key].length,
}));

const createDefaultProgress = () =>
  Object.fromEntries(ALL_ADHKAR.map((item) => [item.id, item.times]));

const clampRemaining = (value, maximum) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return maximum;
  return Math.min(maximum, Math.max(0, Math.round(number)));
};

const AdhkarScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]?.key);
  const [progress, setProgress] = useState(createDefaultProgress);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [progressStorageError, setProgressStorageError] = useState(false);
  const persistenceEnabledRef = useRef(false);
  const saveQueueRef = useRef(Promise.resolve());
  const mountedRef = useRef(true);

  useEffect(() => {
    let isMounted = true;
    mountedRef.current = true;

    const restoreProgress = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
        if (!storedValue) {
          persistenceEnabledRef.current = true;
          return;
        }
        if (!isMounted) return;

        const storedProgress = JSON.parse(storedValue);
        if (
          !storedProgress ||
          typeof storedProgress !== 'object' ||
          Array.isArray(storedProgress)
        ) {
          throw new Error('Saved adhkar progress is invalid');
        }
        const restoredProgress = createDefaultProgress();

        for (const item of ALL_ADHKAR) {
          if (Object.prototype.hasOwnProperty.call(storedProgress, item.id)) {
            restoredProgress[item.id] = clampRemaining(
              storedProgress[item.id],
              item.times
            );
          }
        }

        setProgress(restoredProgress);
        persistenceEnabledRef.current = true;
      } catch (error) {
        console.warn('Could not restore adhkar progress', error);
        if (isMounted) setProgressStorageError(true);
      } finally {
        if (isMounted) setProgressLoaded(true);
      }
    };

    restoreProgress();

    return () => {
      isMounted = false;
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!progressLoaded || !persistenceEnabledRef.current) return;

    const snapshot = JSON.stringify(progress);
    saveQueueRef.current = saveQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        try {
          await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, snapshot);
          if (mountedRef.current) setProgressStorageError(false);
        } catch (error) {
        console.warn('Could not save adhkar progress', error);
          if (mountedRef.current) setProgressStorageError(true);
        }
      });
  }, [progress, progressLoaded]);

  const categoryItems = useMemo(
    () => ALL_ADHKAR.filter((item) => item.category === category),
    [category]
  );

  const filtered = useMemo(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return categoryItems;

    const plainQuery = trimmedQuery.toLocaleLowerCase();

    return categoryItems.filter((item) => {
      const fields = [
        item.title,
        item.arabic,
        item.description,
        item.reference,
        item.practiceReference,
        item.category,
      ].filter(Boolean);

      return fields.some((field) => {
        const matchesPlain = field
          .toLocaleLowerCase()
          .includes(plainQuery);

        return matchesArabicText(field, trimmedQuery) || matchesPlain;
      });
    });
  }, [categoryItems, query]);

  const categoryProgress = useMemo(() => {
    let totalSteps = 0;
    let completedSteps = 0;
    let completedItems = 0;

    for (const item of categoryItems) {
      const remaining = progress[item.id] ?? item.times;
      totalSteps += item.times;
      completedSteps += item.times - remaining;
      if (remaining === 0) completedItems += 1;
    }

    return {
      totalSteps,
      completedSteps,
      completedItems,
      percentage:
        totalSteps === 0
          ? 0
          : Math.round((completedSteps / totalSteps) * 100),
    };
  }, [categoryItems, progress]);

  const decrement = (id) => {
    setProgress((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] ?? 0) - 1),
    }));
  };

  const resetCategory = () => {
    setProgress((current) => {
      const next = { ...current };
      for (const item of categoryItems) next[item.id] = item.times;
      return next;
    });
  };

  const clearSearch = () => setQuery('');

  const renderItem = ({ item }) => {
    const remaining = progress[item.id] ?? item.times;
    const completed = item.times - remaining;
    const itemPercentage = Math.round((completed / item.times) * 100);
    const isComplete = remaining === 0;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <View style={styles.titleBlock}>
            <Text style={styles.itemTitle} accessibilityRole="header">
              {item.title}
            </Text>
            <View style={styles.metadata}>
              <View style={styles.categoryChip}>
                <Text style={styles.categoryChipText}>{item.category}</Text>
              </View>
              {item.sourceType === 'quran' && (
                <View style={styles.quranChip}>
                  <Text style={styles.quranChipText}>نص قرآني محلي</Text>
                </View>
              )}
            </View>
          </View>

          <View
            style={[styles.remainingBadge, isComplete && styles.doneBadge]}
            accessible
            accessibilityLabel={
              isComplete
                ? 'اكتمل هذا الذكر'
                : `المتبقي ${remaining} من ${item.times}`
            }
          >
            <Text
              style={[
                styles.remainingNumber,
                isComplete && styles.doneBadgeText,
              ]}
            >
              {isComplete ? '✓' : remaining}
            </Text>
            {!isComplete && (
              <Text style={styles.remainingTotal}>من {item.times}</Text>
            )}
          </View>
        </View>

        {!!item.reference && (
          <View style={styles.referenceBox}>
            <Text style={styles.referenceText}>
              المرجع: {item.reference}
            </Text>
            {!!item.practiceReference && (
              <Text style={styles.referenceText}>مصدر القراءة: {item.practiceReference}</Text>
            )}
            {item.readerTarget && (
              <TouchableOpacity
                style={styles.readerLink}
                accessibilityRole="button"
                accessibilityLabel={`فتح ${item.reference} في المصحف`}
                onPress={() => navigation.navigate('QuranReader', item.readerTarget)}
              >
                <Text style={styles.readerLinkText}>فتح في المصحف</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <Text style={styles.arabic} selectable>
          {item.arabic}
        </Text>

        {!!item.description && (
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>ملاحظة</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[
              styles.counterButton,
              isComplete && styles.counterButtonDone,
            ]}
            onPress={() => decrement(item.id)}
            disabled={isComplete}
            accessibilityRole="button"
            accessibilityState={{ disabled: isComplete }}
            accessibilityLabel={
              isComplete
                ? `${item.title} مكتمل`
                : `تسجيل ${item.title}. المتبقي ${remaining} من ${item.times}`
            }
            accessibilityHint="يقلل العدد المتبقي بمقدار واحد"
          >
            <Text
              style={[
                styles.counterButtonText,
                isComplete && styles.counterButtonTextDone,
              ]}
            >
              {isComplete ? 'اكتمل الذكر' : 'تسجيل مرة'}
            </Text>
          </TouchableOpacity>

          <View
            style={styles.itemProgress}
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: item.times,
              now: completed,
              text: `${completed} من ${item.times}`,
            }}
          >
            <Text style={styles.itemProgressText}>
              {completed} / {item.times}
            </Text>
            <View style={styles.itemProgressTrack}>
              <View
                style={[
                  styles.itemProgressFill,
                  { width: `${itemPercentage}%` },
                ]}
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle} accessibilityRole="header">
        لا توجد نتائج
      </Text>
      <Text style={styles.emptyText}>
        لم نجد ذكرًا مطابقًا لعبارة «{query.trim()}» في هذا القسم.
      </Text>
      {!!query.trim() && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearSearch}
          accessibilityRole="button"
          accessibilityLabel="مسح البحث"
        >
          <Text style={styles.clearButtonText}>مسح البحث</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const categoryNote = ADHKAR_CATEGORY_NOTES[category];
  const hasRecordedProgress = categoryProgress.completedSteps > 0;

  const header = (
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          الأذكار
        </Text>
        <Text style={styles.subtitle}>
          المحتوى والتقدّم محفوظان محليًا على جهازك
        </Text>
        {progressStorageError && (
          <Text accessibilityLiveRegion="polite" style={styles.storageError}>
            تعذر قراءة تقدّم الأذكار أو حفظه. لن نستبدل البيانات المحفوظة.
          </Text>
        )}

        <View
          style={styles.categoryProgressCard}
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: categoryProgress.totalSteps,
            now: categoryProgress.completedSteps,
            text: `${categoryProgress.percentage} بالمئة`,
          }}
        >
          <View style={styles.progressSummaryRow}>
            <Text style={styles.progressPercentage}>
              {categoryProgress.percentage}٪
            </Text>
            <View style={styles.progressCopy}>
              <Text style={styles.progressTitle}>تقدّم القسم</Text>
              <Text style={styles.progressSubtitle}>
                اكتمل {categoryProgress.completedItems} من {categoryItems.length}
              </Text>
            </View>
          </View>
          <View style={styles.categoryProgressTrack}>
            <View
              style={[
                styles.categoryProgressFill,
                { width: `${categoryProgress.percentage}%` },
              ]}
            />
          </View>
        </View>

        <TextInput
          style={styles.input}
          placeholder="ابحث في العنوان أو النص أو المرجع"
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          textAlign="right"
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="البحث في أذكار القسم الحالي"
          accessibilityHint="يمكنك البحث بكلمة من الذكر أو باسم السورة"
        />

        <View style={styles.tabs}>
          {CATEGORIES.map((item) => {
            const isSelected = category === item.key;

            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => {
                  setCategory(item.key);
                  setQuery('');
                }}
                style={[styles.tab, isSelected && styles.tabActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${item.label}، ${item.count} عناصر`}
              >
                <Text
                  style={[
                    styles.tabText,
                    isSelected && styles.tabTextActive,
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.tabCount,
                    isSelected && styles.tabCountActive,
                  ]}
                >
                  {item.count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {!!categoryNote && (
          <View style={styles.categoryNote}>
            <Text style={styles.categoryNoteText}>{categoryNote}</Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.resetButton,
            !hasRecordedProgress && styles.resetButtonDisabled,
          ]}
          onPress={resetCategory}
          disabled={!hasRecordedProgress}
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasRecordedProgress }}
          accessibilityLabel={`إعادة تعيين تقدّم ${category}`}
        >
          <Text
            style={[
              styles.resetButtonText,
              !hasRecordedProgress && styles.resetButtonTextDisabled,
            ]}
          >
            إعادة تعيين القسم
          </Text>
        </TouchableOpacity>
      </View>
  );

  return (
    <Screen style={styles.container} statusBarStyle="light">
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.list}
        initialNumToRender={8}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundAlt,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.m,
    paddingTop: spacing.m,
    paddingBottom: spacing.s,
    marginBottom: spacing.m,
    borderBottomLeftRadius: spacing.l,
    borderBottomRightRadius: spacing.l,
    ...shadows.medium,
  },
  title: {
    fontSize: typography.fontSize.xl,
    color: colors.white,
    fontWeight: typography.weight.bold,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  subtitle: {
    fontSize: typography.fontSize.s,
    color: 'rgba(255,255,255,0.86)',
    marginTop: spacing.xs,
    marginBottom: spacing.s,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  storageError: {
    color: '#FFE4E7',
    fontSize: typography.fontSize.xs,
    lineHeight: 19,
    marginBottom: spacing.s,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  categoryProgressCard: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderRadius: spacing.m,
    padding: spacing.s,
    marginBottom: spacing.s,
  },
  progressSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressCopy: {
    alignItems: 'flex-end',
  },
  progressTitle: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: typography.weight.bold,
    writingDirection: 'rtl',
  },
  progressSubtitle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: typography.fontSize.xs,
    marginTop: 2,
    writingDirection: 'rtl',
  },
  progressPercentage: {
    color: colors.accentLight,
    fontSize: typography.fontSize.l,
    fontWeight: typography.weight.bold,
  },
  categoryProgressTrack: {
    height: 6,
    marginTop: spacing.s,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.accentLight,
  },
  input: {
    minHeight: 46,
    backgroundColor: colors.white,
    borderColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    borderRadius: spacing.m,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    color: colors.text,
    fontSize: typography.fontSize.m,
    writingDirection: 'rtl',
  },
  tabs: {
    marginTop: spacing.s,
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tab: {
    minHeight: 42,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderWidth: 1,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  tabActive: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  tabText: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: typography.weight.bold,
    writingDirection: 'rtl',
  },
  tabTextActive: {
    color: colors.primaryDark,
  },
  tabCount: {
    minWidth: 24,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.16)',
    color: colors.white,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.weight.bold,
    textAlign: 'center',
  },
  tabCountActive: {
    backgroundColor: colors.secondary,
    color: colors.primaryDark,
  },
  categoryNote: {
    marginTop: spacing.s,
    padding: spacing.s,
    borderRadius: spacing.s,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  categoryNoteText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: typography.fontSize.xs,
    lineHeight: 19,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  resetButton: {
    minHeight: 40,
    marginTop: spacing.s,
    alignSelf: 'center',
    justifyContent: 'center',
    borderColor: 'rgba(255,255,255,0.65)',
    borderWidth: 1,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  resetButtonDisabled: {
    borderColor: 'rgba(255,255,255,0.2)',
  },
  resetButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: typography.weight.bold,
  },
  resetButtonTextDisabled: {
    color: 'rgba(255,255,255,0.42)',
  },
  list: {
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.white,
    padding: spacing.m,
    marginBottom: spacing.m,
    marginHorizontal: spacing.m,
    borderRadius: spacing.l,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  cardHeading: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.s,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'flex-end',
  },
  itemTitle: {
    color: colors.primaryDark,
    fontSize: typography.fontSize.l,
    fontWeight: typography.weight.bold,
    lineHeight: 28,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  metadata: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  categoryChip: {
    borderRadius: spacing.s,
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.s,
    paddingVertical: 3,
  },
  categoryChipText: {
    color: colors.primaryDark,
    fontSize: typography.fontSize.xs,
    writingDirection: 'rtl',
  },
  quranChip: {
    borderRadius: spacing.s,
    backgroundColor: '#FFF8DC',
    paddingHorizontal: spacing.s,
    paddingVertical: 3,
  },
  quranChipText: {
    color: '#735B00',
    fontSize: typography.fontSize.xs,
    writingDirection: 'rtl',
  },
  remainingBadge: {
    minWidth: 54,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
    backgroundColor: colors.secondary,
    borderColor: colors.accentLight,
    borderWidth: 1,
  },
  doneBadge: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  remainingNumber: {
    color: colors.primaryDark,
    fontSize: typography.fontSize.l,
    fontWeight: typography.weight.bold,
    lineHeight: 22,
  },
  remainingTotal: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
  },
  doneBadgeText: {
    color: colors.white,
  },
  referenceBox: {
    alignSelf: 'stretch',
    marginTop: spacing.s,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.s,
    borderRightColor: colors.accent,
    borderRightWidth: 3,
    borderRadius: spacing.xs,
    backgroundColor: '#FFFCF1',
  },
  referenceText: {
    color: '#68571B',
    fontSize: typography.fontSize.s,
    fontWeight: typography.weight.medium,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  readerLink: {
    alignSelf: 'flex-end',
    minHeight: 44,
    justifyContent: 'center',
  },
  readerLinkText: {
    color: colors.primaryDark,
    fontWeight: typography.weight.bold,
    textDecorationLine: 'underline',
  },
  arabic: {
    fontSize: typography.fontSize.xl,
    color: colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 42,
    marginTop: spacing.m,
    marginBottom: spacing.m,
  },
  noteBox: {
    padding: spacing.s,
    marginBottom: spacing.m,
    borderRadius: spacing.s,
    backgroundColor: colors.surface,
  },
  noteLabel: {
    color: colors.primaryDark,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.weight.bold,
    marginBottom: spacing.xs,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.s,
    lineHeight: 22,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  actionRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.m,
  },
  counterButton: {
    minHeight: 48,
    minWidth: 124,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  counterButtonDone: {
    backgroundColor: colors.secondary,
    borderColor: colors.primaryLight,
    borderWidth: 1,
  },
  counterButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: typography.weight.bold,
  },
  counterButtonTextDone: {
    color: colors.primaryDark,
  },
  itemProgress: {
    flex: 1,
  },
  itemProgressText: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
    marginBottom: spacing.xs,
    textAlign: 'left',
  },
  itemProgressTrack: {
    height: 7,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  itemProgressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    color: colors.primaryDark,
    fontSize: typography.fontSize.l,
    fontWeight: typography.weight.bold,
    marginBottom: spacing.s,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.m,
    lineHeight: 24,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  clearButton: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: spacing.m,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
    backgroundColor: colors.primary,
  },
  clearButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: typography.weight.bold,
  },
});

export default AdhkarScreen;
