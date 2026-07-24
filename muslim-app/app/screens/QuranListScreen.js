import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Screen from '../components/Screen';
import { getSurahs } from '../services/QuranService';
import { colors, spacing, typography, shadows } from '../styles/theme';

const QuranListScreen = ({ navigation }) => {
  const [surahs, setSurahs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadSurahs();
  }, []);

  const loadSurahs = async () => {
    setLoading(true);
    setError(false);

    try {
      const data = await getSurahs();
      setSurahs(data);
    } catch (loadError) {
      console.error('Error loading surahs:', loadError);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`${item.englishName}, ${item.numberOfAyahs} ayahs`}
      style={styles.item}
      onPress={() => navigation.navigate('QuranReader', { surah: item })}
    >
      <View style={styles.numberContainer}>
        <Text style={styles.number}>{item.number}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.englishName}</Text>
        {!!item.englishNameTranslation && (
          <Text style={styles.translation}>{item.englishNameTranslation}</Text>
        )}
      </View>
      <View style={styles.arabicInfo}>
        <Text style={styles.arabicName}>{item.name}</Text>
        <Text style={styles.details}>{item.numberOfAyahs} Ayahs • {item.revelationType}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Screen style={styles.container}>
      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateSubtitle}>جاري فتح المصحف المحفوظ على جهازك</Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <Text style={styles.stateTitle}>تعذر تحميل السور</Text>
          <Text style={styles.stateSubtitle}>حاول فتح قاعدة البيانات المحلية مرة أخرى.</Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.retryButton}
            onPress={loadSurahs}
          >
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={surahs}
          keyExtractor={(item) => item.number.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListHeaderComponent={(
            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>السور</Text>
              <Text style={styles.listSubtitle}>{surahs.length} سور • اضغط للقراءة</Text>
            </View>
          )}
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
  stateTitle: {
    color: colors.primaryDark,
    fontSize: typography.fontSize.l,
    fontWeight: 'bold',
    textAlign: 'center',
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
  listHeader: {
    paddingHorizontal: spacing.s,
    marginBottom: spacing.s,
  },
  listTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: 'bold',
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  listSubtitle: {
    fontSize: typography.fontSize.s,
    color: colors.textSecondary,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.m,
    marginBottom: spacing.s,
    borderRadius: spacing.l,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  numberContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  number: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: typography.fontSize.s,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: typography.fontSize.m,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  translation: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  arabicInfo: {
    alignItems: 'flex-end',
  },
  arabicName: {
    fontSize: typography.fontSize.l,
    color: colors.accent,
    fontWeight: 'bold',
  },
  details: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
});

export default QuranListScreen;
