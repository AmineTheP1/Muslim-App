import React, { useCallback, useState } from 'react';
import { Platform, Pressable, Text, StyleSheet, TouchableOpacity, View, ScrollView, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../components/Screen';
import { colors, typography, spacing, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import { getSurahByNumber } from '../services/QuranService';

const SECTIONS = [
    { screen: 'QuranList', title: 'القرآن الكريم', subtitle: 'Read the Holy Quran', color: colors.accent },
    { screen: 'PrayerTimes', title: 'مواقيت الصلاة', subtitle: 'View daily prayer schedule', color: colors.primaryLight },
    { screen: 'Adhkar', title: 'الأذكار', subtitle: 'الأذكار القرآنية وأذكار الصباح والمساء', color: colors.accent },
    { screen: 'HadithSeerah', title: 'الحديث والسيرة', subtitle: 'Authentic hadith and prophetic biography', color: colors.accent },
    { screen: 'AsmaUlHusna', title: 'أسماء الله الحسنى', subtitle: 'Explore the 99 Names of Allah', color: colors.accent },
    { screen: 'Qiblah', title: 'اتجاه القبلة', subtitle: 'Find Qiblah direction', color: colors.primary },
    { screen: 'Tasbih', title: 'عداد التسبيح', subtitle: 'Digital Tasbih Counter', color: colors.accent },
];

const HomeScreen = ({ navigation }) => {
    const [continueReading, setContinueReading] = useState(null);
    const { width } = useWindowDimensions();
    const wide = Platform.OS === 'web' && width >= 720;

    useFocusEffect(
        useCallback(() => {
            let active = true;

            const loadLastRead = async () => {
                try {
                    const lastRead = await StorageService.getLastRead();
                    if (!lastRead?.surahNumber) {
                        if (active) setContinueReading(null);
                        return;
                    }

                    const surah = await getSurahByNumber(lastRead.surahNumber);
                    if (active) {
                        setContinueReading(surah ? { ...lastRead, surah } : null);
                    }
                } catch (error) {
                    console.error('Error loading the last-read ayah:', error);
                    if (active) setContinueReading(null);
                }
            };

            loadLastRead();
            return () => {
                active = false;
            };
        }, [])
    );

    const openLastRead = () => {
        if (!continueReading) return;

        navigation.navigate('QuranReader', {
            surah: continueReading.surah,
            scrollToIndex: Math.max((continueReading.numberInSurah || 1) - 1, 0),
            highlightGlobalNumber: continueReading.globalNumber,
        });
    };

    return (
        <Screen
            style={styles.container}
            edges={['top', 'left', 'right', 'bottom']}
            statusBarStyle="dark"
        >
            <ScrollView showsVerticalScrollIndicator={Platform.OS === 'web'}>
                <View style={styles.hero}>
                    <Text style={styles.heroGreeting}>السلام عليكم</Text>
                    <Text style={styles.heroTitle}>اقرأ</Text>
                    <Text style={styles.heroTagline}>إيمانك بين يديك</Text>
                </View>

                {continueReading && (
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={`Continue reading ${continueReading.surah.englishName}, ayah ${continueReading.numberInSurah}`}
                        style={styles.continueCard}
                        onPress={openLastRead}
                    >
                        <View>
                            <Text style={styles.continueEyebrow}>متابعة القراءة</Text>
                            <Text style={styles.continueTitle}>
                                {continueReading.surah.name} • آية {continueReading.numberInSurah}
                            </Text>
                            <Text style={styles.continueSubtitle}>
                                {continueReading.surah.englishName}
                            </Text>
                        </View>
                        <Text style={styles.continueArrow}>‹</Text>
                    </TouchableOpacity>
                )}

                <View style={[styles.menu, wide && styles.grid]}>
                    {SECTIONS.map(({ screen, title, subtitle, color }) => (
                        <Pressable
                            key={screen}
                            style={({ hovered, pressed, focused }) => [
                                styles.card,
                                { borderLeftColor: color },
                                wide && styles.gridCard,
                                (hovered || pressed || focused) && styles.highlightCard,
                            ]}
                            onPress={() => navigation.navigate(screen)}
                            accessibilityRole="button"
                            accessibilityLabel={`فتح ${title}`}
                        >
                            <Text style={styles.cardTitle}>{title}</Text>
                            <Text style={styles.cardSubtitle}>{subtitle}</Text>
                        </Pressable>
                    ))}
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
        gap: spacing.m,
        paddingBottom: spacing.m,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    gridCard: {
        width: '48%',
    },
    continueCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.secondary,
        padding: spacing.l,
        borderRadius: spacing.l,
        marginBottom: spacing.m,
        borderWidth: 1,
        borderColor: colors.accentLight,
        ...shadows.small,
    },
    continueEyebrow: {
        color: colors.primary,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
        marginBottom: spacing.xs,
    },
    continueTitle: {
        color: colors.primaryDark,
        fontSize: typography.fontSize.l,
        fontWeight: 'bold',
        textAlign: 'right',
    },
    continueSubtitle: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.s,
        marginTop: spacing.xs,
    },
    continueArrow: {
        color: colors.accent,
        fontSize: typography.fontSize.xxl,
        fontWeight: 'bold',
    },
    card: {
        backgroundColor: colors.white,
        padding: spacing.l,
        borderRadius: spacing.l,
        borderLeftWidth: 5,
        ...shadows.medium,
    },
    highlightCard: {
        backgroundColor: colors.secondary,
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
