import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';

export const NAMES = [
  { id: 1, arabic: 'الرحمن', transliteration: 'Ar-Rahman', meaning: 'The Most Merciful' },
  { id: 2, arabic: 'الرحيم', transliteration: 'Ar-Rahim', meaning: 'The Most Compassionate' },
  { id: 3, arabic: 'الملك', transliteration: 'Al-Malik', meaning: 'The King' },
  { id: 4, arabic: 'القدوس', transliteration: 'Al-Quddus', meaning: 'The Most Pure' },
  { id: 5, arabic: 'السلام', transliteration: 'As-Salam', meaning: 'The Source of Peace' },
  { id: 6, arabic: 'المؤمن', transliteration: 'Al-Mu’min', meaning: 'The Giver of Faith and Security' },
  { id: 7, arabic: 'المهيمن', transliteration: 'Al-Muhaymin', meaning: 'The Guardian' },
  { id: 8, arabic: 'العزيز', transliteration: 'Al-Aziz', meaning: 'The Almighty' },
  { id: 9, arabic: 'الجبار', transliteration: 'Al-Jabbar', meaning: 'The Compeller' },
  { id: 10, arabic: 'المتكبر', transliteration: 'Al-Mutakabbir', meaning: 'The Supreme' },
  { id: 11, arabic: 'الخالق', transliteration: 'Al-Khaliq', meaning: 'The Creator' },
  { id: 12, arabic: 'البارئ', transliteration: 'Al-Bari’', meaning: 'The Evolver' },
  { id: 13, arabic: 'المصور', transliteration: 'Al-Musawwir', meaning: 'The Fashioner' },
  { id: 14, arabic: 'الغفار', transliteration: 'Al-Ghaffar', meaning: 'The Constant Forgiver' },
  { id: 15, arabic: 'القهار', transliteration: 'Al-Qahhar', meaning: 'The All-Subduer' },
  { id: 16, arabic: 'الوهاب', transliteration: 'Al-Wahhab', meaning: 'The Supreme Bestower' },
  { id: 17, arabic: 'الرزاق', transliteration: 'Ar-Razzaq', meaning: 'The Provider' },
  { id: 18, arabic: 'الفتاح', transliteration: 'Al-Fattah', meaning: 'The Supreme Opener' },
  { id: 19, arabic: 'العليم', transliteration: 'Al-‘Alim', meaning: 'The All-Knowing' },
  { id: 20, arabic: 'القابض', transliteration: 'Al-Qabid', meaning: 'The Withholder' },
  { id: 21, arabic: 'الباسط', transliteration: 'Al-Basit', meaning: 'The Extender' },
  { id: 22, arabic: 'الخافض', transliteration: 'Al-Khafid', meaning: 'The Reducer' },
  { id: 23, arabic: 'الرافع', transliteration: 'Ar-Rafi‘', meaning: 'The Exalter' },
  { id: 24, arabic: 'المعز', transliteration: 'Al-Mu‘izz', meaning: 'The Honourer' },
  { id: 25, arabic: 'المذل', transliteration: 'Al-Mudhill', meaning: 'The Dishonourer' },
  { id: 26, arabic: 'السميع', transliteration: 'As-Sami‘', meaning: 'The All-Hearing' },
  { id: 27, arabic: 'البصير', transliteration: 'Al-Basir', meaning: 'The All-Seeing' },
  { id: 28, arabic: 'الحكم', transliteration: 'Al-Hakam', meaning: 'The Impartial Judge' },
  { id: 29, arabic: 'العدل', transliteration: 'Al-‘Adl', meaning: 'The Absolute Justice' },
  { id: 30, arabic: 'اللطيف', transliteration: 'Al-Latif', meaning: 'The Subtle One' },
  { id: 31, arabic: 'الخبير', transliteration: 'Al-Khabir', meaning: 'The All-Aware' },
  { id: 32, arabic: 'الحليم', transliteration: 'Al-Halim', meaning: 'The Most Forbearing' },
  { id: 33, arabic: 'العظيم', transliteration: 'Al-‘Azim', meaning: 'The Magnificent' },
  { id: 34, arabic: 'الغفور', transliteration: 'Al-Ghafur', meaning: 'The Great Forgiver' },
  { id: 35, arabic: 'الشكور', transliteration: 'Ash-Shakur', meaning: 'The Most Appreciative' },
  { id: 36, arabic: 'العلي', transliteration: 'Al-‘Aliyy', meaning: 'The Most High' },
  { id: 37, arabic: 'الكبير', transliteration: 'Al-Kabir', meaning: 'The Most Great' },
  { id: 38, arabic: 'الحفيظ', transliteration: 'Al-Hafiz', meaning: 'The Preserver' },
  { id: 39, arabic: 'المقيت', transliteration: 'Al-Muqit', meaning: 'The Sustainer' },
  { id: 40, arabic: 'الحسيب', transliteration: 'Al-Hasib', meaning: 'The Reckoner' },
  { id: 41, arabic: 'الجليل', transliteration: 'Al-Jalil', meaning: 'The Majestic' },
  { id: 42, arabic: 'الكريم', transliteration: 'Al-Karim', meaning: 'The Most Generous' },
  { id: 43, arabic: 'الرقيب', transliteration: 'Ar-Raqib', meaning: 'The Watchful One' },
  { id: 44, arabic: 'المجيب', transliteration: 'Al-Mujib', meaning: 'The Responder' },
  { id: 45, arabic: 'الواسع', transliteration: 'Al-Wasi‘', meaning: 'The All-Encompassing' },
  { id: 46, arabic: 'الحكيم', transliteration: 'Al-Hakim', meaning: 'The All-Wise' },
  { id: 47, arabic: 'الودود', transliteration: 'Al-Wadud', meaning: 'The Most Loving' },
  { id: 48, arabic: 'المجيد', transliteration: 'Al-Majid', meaning: 'The Glorious, Most Honorable' },
  { id: 49, arabic: 'الباعث', transliteration: 'Al-Ba‘ith', meaning: 'The Resurrector' },
  { id: 50, arabic: 'الشهيد', transliteration: 'Ash-Shahid', meaning: 'The All Observing Witness' },
  { id: 51, arabic: 'الحق', transliteration: 'Al-Haqq', meaning: 'The Absolute Truth' },
  { id: 52, arabic: 'الوكيل', transliteration: 'Al-Wakil', meaning: 'The Supreme Trustee' },
  { id: 53, arabic: 'القوي', transliteration: 'Al-Qawiyy', meaning: 'The All-Strong' },
  { id: 54, arabic: 'المتين', transliteration: 'Al-Matin', meaning: 'The Firm One' },
  { id: 55, arabic: 'الولي', transliteration: 'Al-Wali', meaning: 'The Guardian, Patron' },
  { id: 56, arabic: 'الحميد', transliteration: 'Al-Hamid', meaning: 'The All-Praiseworthy' },
  { id: 57, arabic: 'المحصي', transliteration: 'Al-Muhsi', meaning: 'The All-Enumerator' },
  { id: 58, arabic: 'المبدئ', transliteration: 'Al-Mubdi‘', meaning: 'The Originator' },
  { id: 59, arabic: 'المعيد', transliteration: 'Al-Mu‘id', meaning: 'The Restorer' },
  { id: 60, arabic: 'المحيي', transliteration: 'Al-Muhyi', meaning: 'The Giver of Life' },
  { id: 61, arabic: 'المميت', transliteration: 'Al-Mumit', meaning: 'The Creator of Death' },
  { id: 62, arabic: 'الحي', transliteration: 'Al-Hayy', meaning: 'The Ever-Living' },
  { id: 63, arabic: 'القيوم', transliteration: 'Al-Qayyum', meaning: 'The Sustainer, Self Subsisting' },
  { id: 64, arabic: 'الواجد', transliteration: 'Al-Wajid', meaning: 'The Finder' },
  { id: 65, arabic: 'الماجد', transliteration: 'Al-Maajid', meaning: 'The Most Noble' },
  { id: 66, arabic: 'الواحد', transliteration: 'Al-Wahid', meaning: 'The One' },
  { id: 67, arabic: 'الأحد', transliteration: 'Al-Ahad', meaning: 'The Indivisible' },
  { id: 68, arabic: 'الصمد', transliteration: 'As-Samad', meaning: 'The Self-Sufficient' },
  { id: 69, arabic: 'القادر', transliteration: 'Al-Qadir', meaning: 'The All-Capable' },
  { id: 70, arabic: 'المقتدر', transliteration: 'Al-Muqtadir', meaning: 'The All-Powerful' },
  { id: 71, arabic: 'المقدم', transliteration: 'Al-Muqaddim', meaning: 'The Expediter' },
  { id: 72, arabic: 'المؤخر', transliteration: 'Al-Mu’akhkhir', meaning: 'The Delayer' },
  { id: 73, arabic: 'الأول', transliteration: 'Al-Awwal', meaning: 'The First' },
  { id: 74, arabic: 'الآخر', transliteration: 'Al-Akhir', meaning: 'The Last' },
  { id: 75, arabic: 'الظاهر', transliteration: 'Az-Zahir', meaning: 'The Manifest' },
  { id: 76, arabic: 'الباطن', transliteration: 'Al-Batin', meaning: 'The Hidden' },
  { id: 77, arabic: 'الوالي', transliteration: 'Al-Waali', meaning: 'The Governor' },
  { id: 78, arabic: 'المتعالي', transliteration: 'Al-Muta‘ali', meaning: 'The Self-Exalted' },
  { id: 79, arabic: 'البر', transliteration: 'Al-Barr', meaning: 'The Source of Goodness' },
  { id: 80, arabic: 'التواب', transliteration: 'At-Tawwab', meaning: 'The Accepter of Repentance' },
  { id: 81, arabic: 'المنتقم', transliteration: 'Al-Muntaqim', meaning: 'The Avenger' },
  { id: 82, arabic: 'العفو', transliteration: 'Al-‘Afuw', meaning: 'The Supreme Pardoner' },
  { id: 83, arabic: 'الرؤوف', transliteration: 'Ar-Ra’uf', meaning: 'The Most Kind' },
  { id: 84, arabic: 'مالك الملك', transliteration: 'Malik-ul-Mulk', meaning: 'Owner of Sovereignty' },
  { id: 85, arabic: 'ذو الجلال والإكرام', transliteration: 'Dhul-Jalaali wal-Ikram', meaning: 'Lord of Majesty and Honour' },
  { id: 86, arabic: 'المقسط', transliteration: 'Al-Muqsit', meaning: 'The Just One' },
  { id: 87, arabic: 'الجامع', transliteration: 'Al-Jami‘', meaning: 'The Gatherer, The Uniter' },
  { id: 88, arabic: 'الغني', transliteration: 'Al-Ghani', meaning: 'The Self-Sufficient' },
  { id: 89, arabic: 'المغني', transliteration: 'Al-Mughni', meaning: 'The Bestower of Sufficiency' },
  { id: 90, arabic: 'المانع', transliteration: 'Al-Mani‘', meaning: 'The Withholder' },
  { id: 91, arabic: 'الضار', transliteration: 'Ad-Darr', meaning: 'The Distresser' },
  { id: 92, arabic: 'النافع', transliteration: 'An-Nafi‘', meaning: 'The Benefactor' },
  { id: 93, arabic: 'النور', transliteration: 'An-Nur', meaning: 'The Light' },
  { id: 94, arabic: 'الهادي', transliteration: 'Al-Hadi', meaning: 'The Guide' },
  { id: 95, arabic: 'البديع', transliteration: 'Al-Badi‘', meaning: 'The Incomparable Originator' },
  { id: 96, arabic: 'الباقي', transliteration: 'Al-Baqi', meaning: 'The Everlasting' },
  { id: 97, arabic: 'الوارث', transliteration: 'Al-Warith', meaning: 'The Inheritor' },
  { id: 98, arabic: 'الرشيد', transliteration: 'Ar-Rashid', meaning: 'The Righteous Guide' },
  { id: 99, arabic: 'الصبور', transliteration: 'As-Sabur', meaning: 'The Most Patient' },
];

const AsmaUlHusnaScreen = () => {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAMES;
    return NAMES.filter((n) =>
      n.arabic.includes(query) ||
      n.transliteration.toLowerCase().includes(q) ||
      n.meaning.toLowerCase().includes(q)
    );
  }, [query]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setExpanded(expanded === item.id ? null : item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${item.arabic}، ${item.transliteration}`}
      accessibilityHint="اضغط لعرض المعنى"
      accessibilityState={{ expanded: expanded === item.id }}
    >
      <View style={styles.rowTop}>
        <View style={styles.numberBadge}>
          <Text style={styles.number}>{String(item.id).padStart(2, '0')}</Text>
        </View>
        <Text style={styles.arabic}>{item.arabic}</Text>
      </View>
      <View style={styles.rowBottom}>
        <Text style={styles.translit}>{item.transliteration}</Text>
        {expanded === item.id && <Text style={styles.meaning}>{item.meaning}</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>أسماء الله الحسنى</Text>
        <Text style={styles.subtitle}>اضغط على الاسم لعرض المعنى</Text>
        <TextInput
          style={styles.input}
          placeholder="بحث عن اسم"
          value={query}
          onChangeText={setQuery}
          textAlign="right"
          accessibilityLabel="البحث في أسماء الله الحسنى"
        />
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        initialNumToRender={20}
        ListEmptyComponent={<Text style={styles.emptyText}>لا توجد نتائج مطابقة</Text>}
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
  numberBadge: {
    backgroundColor: colors.secondary,
    borderRadius: spacing.m,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
  },
  number: {
    color: colors.accent,
    fontSize: typography.fontSize.s,
    fontWeight: 'bold',
  },
  arabic: {
    fontSize: typography.fontSize.xl,
    color: colors.primaryDark,
    textAlign: 'right',
    flex: 1,
  },
  rowBottom: {
    marginTop: spacing.xs,
  },
  translit: {
    fontSize: typography.fontSize.m,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  meaning: {
    fontSize: typography.fontSize.m,
    color: colors.text,
  },
  emptyText: {
    padding: spacing.xl,
    color: colors.textSecondary,
    fontSize: typography.fontSize.m,
    textAlign: 'center',
  },
});

export default AsmaUlHusnaScreen;
