import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';

const TABS = [
  { key: 'hadith', label: 'أحاديث' },
  { key: 'seerah', label: 'السيرة النبوية' },
];

const HADITH = [
  { id: 'h1', arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى', meaning: 'Actions are judged by intentions.', ref: 'متفق عليه' },
  { id: 'h2', arabic: 'لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', meaning: 'None of you truly believes until he loves for his brother what he loves for himself.', ref: 'متفق عليه' },
  { id: 'h3', arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ', meaning: 'Whoever believes in Allah and the Last Day, let him speak good or remain silent.', ref: 'متفق عليه' },
  { id: 'h4', arabic: 'الدِّينُ النَّصِيحَةُ', meaning: 'Religion is sincere counsel.', ref: 'رواه مسلم' },
  { id: 'h5', arabic: 'أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ', meaning: 'The most beloved deeds to Allah are those done consistently, even if small.', ref: 'متفق عليه' },
  { id: 'h6', arabic: 'مَنْ صَلَّى عَلَيَّ صَلاةً وَاحِدَةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا', meaning: 'Whoever sends blessings upon me once, Allah sends blessings upon him tenfold.', ref: 'رواه مسلم' },
];

const SEERAH = [
  { id: 's1', title: 'الميلاد والنشأة', text: 'وُلِدَ النبيُّ ﷺ في مكة عام الفيل، نشأ على مكارم الأخلاق، واشتهر بالصادق الأمين.' },
  { id: 's2', title: 'البعثة', text: 'أُوحِي إليه ﷺ في غار حراء سنة 610م، بدأ الدعوة إلى التوحيد سرًّا ثم جهرًا.' },
  { id: 's3', title: 'الهجرة إلى المدينة', text: 'هاجر ﷺ إلى المدينة سنة 622م، أَسَّسَ المجتمع المسلم وبنى المسجد، وآخى بين المهاجرين والأنصار.' },
  { id: 's4', title: 'غزوة بدر', text: 'وقعت في السنة الثانية للهجرة، نصر الله فيها المؤمنين نصرًا عظيمًا.' },
  { id: 's5', title: 'غزوة أحد', text: 'في السنة الثالثة للهجرة، كانت ابتلاءً للمؤمنين ودروسًا في الطاعة والثبات.' },
  { id: 's6', title: 'صلح الحديبية', text: 'في السنة السادسة للهجرة، صلحٌ فتح أبوابَ الدعوة وانتشر الإسلام بعده.' },
  { id: 's7', title: 'فتح مكة', text: 'في السنة الثامنة للهجرة، دخَلَ ﷺ مكة فاتحًا بالعفو والرحمة، وأزال الشرك.' },
  { id: 's8', title: 'حجة الوداع وخطبة الوداع', text: 'في السنة العاشرة للهجرة، قرَّر قواعد العدل والحقوق، وأكمل الله الدين.' },
  { id: 's9', title: 'وفاة النبي ﷺ', text: 'في السنة الحادية عشرة للهجرة، توفِّي ﷺ بالمدينة، وخلَّف إرثًا من الهدي والرحمة.' },
];

const HadithSeerahScreen = () => {
  const [tab, setTab] = useState('hadith');
  const [query, setQuery] = useState('');
  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (tab === 'hadith') {
      const items = HADITH;
      if (!q) return items;
      return items.filter((x) => x.arabic.includes(query) || x.meaning.toLowerCase().includes(q) || x.ref.toLowerCase().includes(q));
    } else {
      const items = SEERAH;
      if (!q) return items;
      return items.filter((x) => x.title.includes(query) || x.text.toLowerCase().includes(q));
    }
  }, [tab, query]);

  const renderHadith = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.hadithArabic}>{item.arabic}</Text>
      <View style={styles.hadithMeta}>
        <Text style={styles.hadithMeaning}>{item.meaning}</Text>
        <Text style={styles.hadithRef}>{item.ref}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderSeerah = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.seerahTitle}>{item.title}</Text>
      <Text style={styles.seerahText}>{item.text}</Text>
    </TouchableOpacity>
  );

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>أحاديث وسيرة نبوية</Text>
        <Text style={styles.subtitle}>ابحث في الأحاديث والسيرة</Text>
        <TextInput
          style={styles.input}
          placeholder="بحث"
          value={query}
          onChangeText={setQuery}
          textAlign="right"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs} contentContainerStyle={styles.tabsContent}>
          {TABS.map((t) => (
            <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[styles.tab, tab === t.key && styles.tabActive]}>
              <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {tab === 'hadith' ? (
        <FlatList data={data} keyExtractor={(item) => item.id} renderItem={renderHadith} contentContainerStyle={styles.list} initialNumToRender={12} />
      ) : (
        <FlatList data={data} keyExtractor={(item) => item.id} renderItem={renderSeerah} contentContainerStyle={styles.list} initialNumToRender={12} />
      )}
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
  hadithArabic: {
    fontSize: typography.fontSize.xl,
    color: colors.primaryDark,
    textAlign: 'right',
    lineHeight: 36,
    marginBottom: spacing.s,
  },
  hadithMeta: {
    gap: spacing.xs,
  },
  hadithMeaning: {
    fontSize: typography.fontSize.m,
    color: colors.text,
  },
  hadithRef: {
    fontSize: typography.fontSize.s,
    color: colors.textSecondary,
  },
  seerahTitle: {
    fontSize: typography.fontSize.l,
    color: colors.accent,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  seerahText: {
    fontSize: typography.fontSize.m,
    color: colors.text,
    textAlign: 'left',
    lineHeight: 28,
  },
});

export default HadithSeerahScreen;