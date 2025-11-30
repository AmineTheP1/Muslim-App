import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';
import { ADHKAR_DATA } from '../data/adhkar';
import { normalizeArabic } from '../utils/textUtils';

// Process data to add IDs and parse counts
const ALL_ADHKAR = [];
Object.keys(ADHKAR_DATA).forEach(cat => {
  ADHKAR_DATA[cat].forEach((item, index) => {
    ALL_ADHKAR.push({
      ...item,
      id: `${cat}_${index}`,
      times: parseInt(item.count, 10) || 1,
      arabic: item.content,
      meaning: [item.description, item.reference].filter(Boolean).join('\n'),
      transliteration: ''
    });
  });
});

const CATEGORIES = Object.keys(ADHKAR_DATA).map(key => ({ key, label: key }));

const AdhkarScreen = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]?.key);
  const [progress, setProgress] = useState(() => {
    const map = {};
    for (const d of ALL_ADHKAR) map[d.id] = d.times;
    return map;
  });

  const filtered = useMemo(() => {
    const items = ALL_ADHKAR.filter((d) => d.category === category);
    const q = normalizeArabic(query.trim());
    if (!q) return items;
    return items.filter((d) =>
      normalizeArabic(d.arabic).includes(q) ||
      d.meaning.toLowerCase().includes(q.toLowerCase())
    );
  }, [category, query]);

  const decrement = (id) => {
    setProgress((p) => ({ ...p, [id]: Math.max(0, (p[id] ?? 0) - 1) }));
  };

  const resetCategory = () => {
    setProgress((p) => {
      const next = { ...p };
      for (const d of ALL_ADHKAR.filter((x) => x.category === category)) next[d.id] = d.times;
      return next;
    });
  };

  const renderItem = ({ item }) => {
    const remaining = progress[item.id] ?? item.times;
    return (
      <View style={styles.card}>
        <View style={styles.rowTop}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{remaining > 0 ? `${remaining}` : '✓'}</Text>
          </View>
          <TouchableOpacity style={[styles.counterBtn, remaining === 0 && styles.counterBtnDone]} onPress={() => decrement(item.id)}>
            <Text style={[styles.counterText, remaining === 0 && styles.counterTextDone]}>{remaining > 0 ? 'اضغط للتكرار' : 'اكتملت'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.arabic}>{item.arabic}</Text>
        {!!item.transliteration && <Text style={styles.translit}>{item.transliteration}</Text>}
        {!!item.meaning && <Text style={styles.meaning}>{item.meaning}</Text>}
      </View>
    );
  };

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>أذكار</Text>
        <Text style={styles.subtitle}>اختر القسم وابحث، ثم اضغط لتقليل التكرار</Text>
        <TextInput
          style={styles.input}
          placeholder="بحث عن ذكر"
          value={query}
          onChangeText={setQuery}
          textAlign="right"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs} contentContainerStyle={styles.tabsContent}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity key={c.key} onPress={() => setCategory(c.key)} style={[styles.tab, category === c.key && styles.tabActive]}>
              <Text style={[styles.tabText, category === c.key && styles.tabTextActive]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.resetBtn} onPress={resetCategory}>
          <Text style={styles.resetText}>إعادة تعيين التكرار</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        initialNumToRender={12}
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
    padding: spacing.l,
    borderRadius: spacing.l,
    marginTop: spacing.l,
    marginHorizontal: spacing.m,
    marginBottom: spacing.m,
    ...shadows.large,
  },
  title: {
    fontSize: typography.fontSize.xl,
    color: colors.white,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.fontSize.s,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: spacing.s,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: spacing.m,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.xs,
    fontSize: typography.fontSize.m,
    textAlign: 'right',
  },
  tabs: {
    marginTop: spacing.s,
  },
  tabsContent: {
    gap: spacing.s,
  },
  tab: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  tabActive: {
    backgroundColor: colors.white,
  },
  tabText: {
    color: colors.primary,
    fontSize: typography.fontSize.s,
    fontWeight: 'bold',
  },
  tabTextActive: {
    color: colors.primaryDark,
  },
  resetBtn: {
    marginTop: spacing.s,
    alignSelf: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  resetText: {
    color: colors.primary,
    fontSize: typography.fontSize.s,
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
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  badge: {
    backgroundColor: colors.secondary,
    borderRadius: spacing.m,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
  },
  badgeText: {
    color: colors.accent,
    fontSize: typography.fontSize.s,
    fontWeight: 'bold',
  },
  counterBtn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.m,
  },
  counterBtnDone: {
    backgroundColor: colors.primaryLight,
  },
  counterText: {
    color: colors.white,
    fontSize: typography.fontSize.s,
    fontWeight: 'bold',
  },
  counterTextDone: {
    color: colors.white,
  },
  arabic: {
    fontSize: typography.fontSize.xl,
    color: colors.primaryDark,
    textAlign: 'right',
    lineHeight: 36,
    marginBottom: spacing.s,
  },
  translit: {
    fontSize: typography.fontSize.m,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: 'left',
  },
  meaning: {
    fontSize: typography.fontSize.m,
    color: colors.text,
    textAlign: 'left',
  },
});

export default AdhkarScreen;