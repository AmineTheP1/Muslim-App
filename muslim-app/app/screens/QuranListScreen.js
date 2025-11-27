```javascript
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
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.m,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.m,
    marginBottom: spacing.s,
    borderRadius: spacing.m,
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
    color: colors.text,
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
    color: colors.primary,
    fontFamily: typography.fontFamily.arabic,
  },
  details: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
});

export default QuranListScreen;
```
