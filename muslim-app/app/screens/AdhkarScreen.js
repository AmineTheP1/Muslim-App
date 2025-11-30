import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';

const CATEGORIES = [
  { key: 'morning', label: 'أذكار الصباح' },
  { key: 'evening', label: 'أذكار المساء' },
  { key: 'after_prayer', label: 'بعد الصلاة' },
  { key: 'sleep', label: 'النوم' },
  { key: 'waking', label: 'الاستيقاظ' },
  { key: 'general', label: 'أذكار عامة' },
];

const ADHKAR = [
  { id: 'm1', category: 'morning', arabic: 'اللَّهُمَّ أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ...', transliteration: 'Allahumma asbahna wa asbaha al-mulku lillah...', meaning: 'Morning remembrance of Allah and His dominion.', times: 1 },
  { id: 'm2', category: 'morning', arabic: 'أَصْبَحْنَا عَلَى فِطْرَةِ الإِسْلاَمِ...', transliteration: 'Asbahna ‘ala fitratil-islam...', meaning: 'Affirmation of faith in the morning.', times: 1 },
  { id: 'm3', category: 'morning', arabic: 'لا إلهَ إلا اللهُ وحدَهُ لا شريكَ لهُ، لهُ المُلكُ ولهُ الحَمدُ وهوَ على كلِّ شيءٍ قديرٌ', transliteration: 'La ilaha illallahu wahdahu la sharika lahu...', meaning: 'Monotheism and praise of Allah.', times: 100 },
  { id: 'm4', category: 'morning', arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ', transliteration: 'Subhanallahi wa bihamdih', meaning: 'Glorification of Allah.', times: 100 },

  { id: 'e1', category: 'evening', arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ...', transliteration: 'Amsayna wa amsa al-mulku lillah...', meaning: 'Evening remembrance of Allah and His dominion.', times: 1 },
  { id: 'e2', category: 'evening', arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا...', transliteration: 'Allahumma bika amsayna wa bika asbahna...', meaning: 'Evening reliance upon Allah.', times: 1 },
  { id: 'e3', category: 'evening', arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ • قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ • قُلْ أَعُوذُ بِرَبِّ النَّاسِ', transliteration: 'Surah Al-Ikhlas, Al-Falaq, An-Nas', meaning: 'Protection and seeking refuge.', times: 1 },

  { id: 'p1', category: 'after_prayer', arabic: 'أستغفرُ اللهَ', transliteration: 'Astaghfirullah', meaning: 'Seek forgiveness after prayer.', times: 3 },
  { id: 'p2', category: 'after_prayer', arabic: 'اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ...', transliteration: 'Allahumma anta as-salam wa minka as-salam...', meaning: 'Acknowledging Allah as Peace.', times: 1 },
  { id: 'p3', category: 'after_prayer', arabic: 'سُبْحَانَ اللهِ 33 • الْحَمْدُ لِلَّهِ 33 • اللهُ أَكْبَرُ 33 • لا إلهَ إلا اللهُ وحدَهُ...', transliteration: 'Tasbih, Tahmid, Takbir, and Tahlil', meaning: 'Remembrances after obligatory prayers.', times: 100 },

  { id: 's1', category: 'sleep', arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', transliteration: 'Bismika Allahumma amutu wa ahya', meaning: 'Entrusting oneself to Allah at sleep.', times: 1 },
  { id: 's2', category: 'sleep', arabic: 'آيَةُ الْكُرْسِيِّ', transliteration: 'Ayat al-Kursi', meaning: 'Protection through Ayat al-Kursi.', times: 1 },
  { id: 's3', category: 'sleep', arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ • قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ • قُلْ أَعُوذُ بِرَبِّ النَّاسِ', transliteration: 'Surah Al-Ikhlas, Al-Falaq, An-Nas', meaning: 'Protection before sleep.', times: 1 },

  { id: 'w1', category: 'waking', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', transliteration: 'Alhamdu lillahi allathee ahyana ba‘da ma amatana...', meaning: 'Praise upon waking.', times: 1 },

  { id: 'g1', category: 'general', arabic: 'سُبْحَانَ اللهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ', transliteration: 'Subhanallah walhamdulillah wa la ilaha illallah wallahu akbar', meaning: 'Comprehensive remembrance.', times: 1 },
  { id: 'g2', category: 'general', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', transliteration: 'La hawla wa la quwwata illa billah', meaning: 'Reliance upon Allah.', times: 1 },
  { id: 'g3', category: 'general', arabic: 'سُبْحَانَ اللهِ', transliteration: 'Subhanallah', meaning: 'Glorification.', times: 33 },
  { id: 'g4', category: 'general', arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', meaning: 'Praise.', times: 33 },
  { id: 'g5', category: 'general', arabic: 'اللهُ أَكْبَرُ', transliteration: 'Allahu Akbar', meaning: 'Magnification.', times: 33 },
];

const AdhkarScreen = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('morning');
  const [progress, setProgress] = useState(() => {
    const map = {};
    for (const d of ADHKAR) map[d.id] = d.times;
    return map;
  });

  const filtered = useMemo(() => {
    const items = ADHKAR.filter((d) => d.category === category);
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((d) =>
      d.arabic.includes(query) ||
      d.transliteration.toLowerCase().includes(q) ||
      d.meaning.toLowerCase().includes(q)
    );
  }, [category, query]);

  const decrement = (id) => {
    setProgress((p) => ({ ...p, [id]: Math.max(0, (p[id] ?? 0) - 1) }));
  };

  const resetCategory = () => {
    setProgress((p) => {
      const next = { ...p };
      for (const d of ADHKAR.filter((x) => x.category === category)) next[d.id] = d.times;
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
        <Text style={styles.translit}>{item.transliteration}</Text>
        <Text style={styles.meaning}>{item.meaning}</Text>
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