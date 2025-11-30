import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Screen from '../components/Screen';
import { getSurahs } from '../services/QuranService';
import { colors, spacing, typography, shadows } from '../styles/theme';

const QuranListScreen = ({ navigation }) => {
  const [surahs, setSurahs] = useState([]);

  useEffect(() => {
    loadSurahs();
  }, []);

  const loadSurahs = async () => {
    const data = await getSurahs();
    setSurahs(data);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('QuranReader', { surah: item })}
    >
      <View style={styles.numberContainer}>
        <Text style={styles.number}>{item.number}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.englishName}</Text>
        <Text style={styles.translation}>{item.englishNameTranslation}</Text>
      </View>
      <View style={styles.arabicInfo}>
        <Text style={styles.arabicName}>{item.name}</Text>
        <Text style={styles.details}>{item.numberOfAyahs} Ayahs • {item.revelationType}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Screen style={styles.container}>
      <FlatList
        data={surahs}
        keyExtractor={(item) => item.number.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={(
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Surahs</Text>
            <Text style={styles.listSubtitle}>114 chapters • Tap to read</Text>
          </View>
        )}
      />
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

