import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity, View, ScrollView } from 'react-native';
import Screen from '../components/Screen';
import { colors, typography, spacing, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import { getSurahByNumber } from '../services/QuranService';

const HomeScreen = ({ navigation }) => {
    const [lastRead, setLastRead] = useState(null);

    useEffect(() => {
        const load = async () => {
            const lr = await StorageService.getLastRead();
            setLastRead(lr);
        };
        const unsub = navigation.addListener('focus', load);
        load();
        return unsub;
    }, [navigation]);

    const openLastRead = async () => {
        if (!lastRead) return;
        const surah = await getSurahByNumber(lastRead.surahNumber);
        if (surah) {
            navigation.navigate('QuranReader', { surah, scrollToIndex: Math.max(0, (lastRead.numberInSurah || 1) - 1), highlightGlobalNumber: lastRead.globalNumber });
        }
    };

    return (
        <Screen style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.hero}>
                    <Text style={styles.heroGreeting}>السلام عليكم</Text>
                    <Text style={styles.heroTitle}>إقرأ</Text>
                    <Text style={styles.heroTagline}>إيمانك بين يديك</Text>
                </View>

                <View style={styles.menu}>
                    <TouchableOpacity
                        style={[styles.card, styles.cardQuran]}
                        onPress={() => navigation.navigate('QuranList')}
                    >
                        <Text style={styles.cardTitle}>القرآن الكريم</Text>
                        <Text style={styles.cardSubtitle}>Read the Holy Quran</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardPrayer]}
                        onPress={() => navigation.navigate('PrayerTimes')}
                    >
                        <Text style={styles.cardTitle}>الصلوات</Text>
                        <Text style={styles.cardSubtitle}>View daily prayer schedule</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardAdhkar]}
                        onPress={() => navigation.navigate('Adhkar')}
                    >
                        <Text style={styles.cardTitle}>الأذكار</Text>
                        <Text style={styles.cardSubtitle}>Daily remembrances and supplications</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardHadithSeerah]}
                        onPress={() => navigation.navigate('HadithSeerah')}
                    >
                        <Text style={styles.cardTitle}>حديث وسيرة</Text>
                        <Text style={styles.cardSubtitle}>Authentic hadith and prophetic biography</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardAsma]}
                        onPress={() => navigation.navigate('AsmaUlHusna')}
                    >
                        <Text style={styles.cardTitle}>أسماء الله الحسنى</Text>
                        <Text style={styles.cardSubtitle}>Explore the 99 Names of Allah</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardQiblah]}
                        onPress={() => navigation.navigate('Qiblah')}
                    >
                        <Text style={styles.cardTitle}>القبلة</Text>
                        <Text style={styles.cardSubtitle}>Find Qiblah direction</Text>
                    </TouchableOpacity>

                    {lastRead && (
                        <TouchableOpacity
                            style={[styles.card, styles.cardContinue]}
                            onPress={openLastRead}
                        >
                            <Text style={styles.cardTitle}>إقرأ المزيد</Text>
                            <Text style={styles.cardSubtitle}>Surah {lastRead.surahNumber} • Ayah {lastRead.numberInSurah}</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: spacing.m,
        backgroundColor: colors.backgroundAlt,
    },
    hero: {
        backgroundColor: colors.primary,
        padding: spacing.xl,
        borderRadius: spacing.l,
        marginTop: spacing.l,
        marginBottom: spacing.xl,
        ...shadows.large,
    },
    heroGreeting: {
        fontSize: typography.fontSize.m,
        color: colors.accentLight,
        marginBottom: spacing.s,
    },
    heroTitle: {
        fontSize: typography.fontSize.xxl,
        color: colors.white,
        fontWeight: 'bold',
    },
    heroTagline: {
        fontSize: typography.fontSize.s,
        color: 'rgba(255,255,255,0.85)',
        marginTop: spacing.xs,
    },
    menu: {
        flex: 1,
    },
    card: {
        backgroundColor: colors.white,
        padding: spacing.l,
        borderRadius: spacing.l,
        marginBottom: spacing.m,
        ...shadows.medium,
    },
    cardQuran: {
        borderLeftWidth: 5,
        borderLeftColor: colors.accent,
    },
    cardPrayer: {
        borderLeftWidth: 5,
        borderLeftColor: colors.primaryLight,
    },
    cardAdhkar: {
        borderLeftWidth: 5,
        borderLeftColor: colors.accent,
    },
    cardHadithSeerah: {
        borderLeftWidth: 5,
        borderLeftColor: colors.accent,
    },
    cardAsma: {
        borderLeftWidth: 5,
        borderLeftColor: colors.accent,
    },
    cardQiblah: {
        borderLeftWidth: 5,
        borderLeftColor: colors.primary,
    },
    cardContinue: {
        borderLeftWidth: 5,
        borderLeftColor: colors.accent,
    },

    cardTitle: {
        fontSize: typography.fontSize.xl,
        color: colors.primaryDark,
        fontWeight: 'bold',
        marginBottom: spacing.xs,
    },
    cardSubtitle: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
    },
});

export default HomeScreen;
