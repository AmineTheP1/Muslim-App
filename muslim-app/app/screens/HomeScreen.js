import React, { useCallback, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity, View, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../components/Screen';
import { colors, typography, spacing, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import { getSurahByNumber } from '../services/QuranService';

const HomeScreen = ({ navigation }) => {
    const [continueReading, setContinueReading] = useState(null);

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
            <ScrollView showsVerticalScrollIndicator={false}>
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

                <View style={styles.menu}>
                    <TouchableOpacity
                        style={[styles.card, styles.cardQuran]}
                        onPress={() => navigation.navigate('QuranList')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح القرآن الكريم"
                    >
                        <Text style={styles.cardTitle}>القرآن الكريم</Text>
                        <Text style={styles.cardSubtitle}>Read the Holy Quran</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardPrayer]}
                        onPress={() => navigation.navigate('PrayerTimes')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح مواقيت الصلاة"
                    >
                        <Text style={styles.cardTitle}>الصلوات</Text>
                        <Text style={styles.cardSubtitle}>View daily prayer schedule</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardAdhkar]}
                        onPress={() => navigation.navigate('Adhkar')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح الأذكار"
                    >
                        <Text style={styles.cardTitle}>الأذكار</Text>
                        <Text style={styles.cardSubtitle}>Daily remembrances and supplications</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardHadithSeerah]}
                        onPress={() => navigation.navigate('HadithSeerah')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح الحديث والسيرة"
                    >
                        <Text style={styles.cardTitle}>حديث وسيرة</Text>
                        <Text style={styles.cardSubtitle}>Authentic hadith and prophetic biography</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardAsma]}
                        onPress={() => navigation.navigate('AsmaUlHusna')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح أسماء الله الحسنى"
                    >
                        <Text style={styles.cardTitle}>أسماء الله الحسنى</Text>
                        <Text style={styles.cardSubtitle}>Explore the 99 Names of Allah</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardQiblah]}
                        onPress={() => navigation.navigate('Qiblah')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح اتجاه القبلة"
                    >
                        <Text style={styles.cardTitle}>القبلة</Text>
                        <Text style={styles.cardSubtitle}>Find Qiblah direction</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.card, styles.cardTasbih]}
                        onPress={() => navigation.navigate('Tasbih')}
                        accessibilityRole="button"
                        accessibilityLabel="فتح عداد التسبيح"
                    >
                        <Text style={styles.cardTitle}>التسبيح</Text>
                        <Text style={styles.cardSubtitle}>Digital Tasbih Counter</Text>
                    </TouchableOpacity>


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
    cardTasbih: {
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
