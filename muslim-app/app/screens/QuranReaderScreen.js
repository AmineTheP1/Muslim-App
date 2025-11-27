import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import { getAyahsBySurah } from '../services/QuranService';
import { colors, spacing, typography } from '../styles/theme';

const QuranReaderScreen = ({ route, navigation }) => {
    const { surah } = route.params;
    const [ayahs, setAyahs] = useState([]);

    useEffect(() => {
        navigation.setOptions({ title: surah.englishName });
        loadAyahs();
    }, [surah]);

    const loadAyahs = async () => {
        const data = await getAyahsBySurah(surah.number);
        setAyahs(data);
    };

    const renderItem = ({ item }) => (
        <View style={styles.ayahContainer}>
            <View style={styles.ayahHeader}>
                <View style={styles.numberBadge}>
                    <Text style={styles.number}>{item.numberInSurah}</Text>
                </View>
            </View>
            <Text style={styles.arabicText}>{item.text}</Text>
        </View>
    );

    return (
        <Screen style={styles.container}>
            {surah.number !== 1 && surah.number !== 9 && (
                <View style={styles.header}>
                    <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</Text>
                </View>
            )}
            <FlatList
                data={ayahs}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.secondary, // Softer background for reading
    },
    header: {
        alignItems: 'center',
        padding: spacing.m,
        import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import { getAyahsBySurah } from '../services/QuranService';
import { colors, spacing, typography } from '../styles/theme';

const QuranReaderScreen = ({ route, navigation }) => {
    const { surah } = route.params;
    const [ayahs, setAyahs] = useState([]);

    useEffect(() => {
        navigation.setOptions({ title: surah.englishName });
        loadAyahs();
    }, [surah]);

    const loadAyahs = async () => {
        const data = await getAyahsBySurah(surah.number);
        setAyahs(data);
    };

    const renderItem = ({ item }) => (
        <View style={styles.ayahContainer}>
            <View style={styles.ayahHeader}>
                <View style={styles.numberBadge}>
                    <Text style={styles.number}>{item.numberInSurah}</Text>
                </View>
            </View>
            <Text style={styles.arabicText}>{item.text}</Text>
        </View>
    );

    return (
        <Screen style={styles.container}>
            {surah.number !== 1 && surah.number !== 9 && (
                <View style={styles.header}>
                    <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</Text>
                </View>
            )}
            <FlatList
                data={ayahs}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.secondary, // Softer background for reading
    },
    header: {
        alignItems: 'center',
        padding: spacing.m,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        marginBottom: spacing.s,
    },
    bismillah: {
        fontSize: typography.fontSize.xl,
        color: colors.primary,
    },
    list: {
        padding: spacing.m,
    },
    ayahContainer: {
        backgroundColor: colors.white,
        padding: spacing.m,
        marginBottom: spacing.m,
        borderRadius: spacing.m,
        elevation: 1,
    },
    ayahHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.s,
    },
    numberBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.primaryLight,
    },
    number: {
        fontSize: typography.fontSize.xs,
        color: colors.primary,
        fontWeight: 'bold',
    },
    arabicText: {
        fontSize: typography.fontSize.xxl,
        color: colors.text,
        textAlign: 'right',
        lineHeight: 50,
    },
});

export default QuranReaderScreen;
