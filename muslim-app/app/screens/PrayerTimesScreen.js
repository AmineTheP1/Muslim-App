import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography, shadows } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';

const PrayerTimesScreen = ({ navigation }) => {
    const [prayerTimes, setPrayerTimes] = useState(null);
    const [location, setLocation] = useState(null);
    const [hijriDate, setHijriDate] = useState(null);
    const [nextPrayer, setNextPrayer] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadPrayerTimes();

        // Add focus listener to reload when returning from CitySelection
        const unsubscribe = navigation.addListener('focus', () => {
            loadPrayerTimes();
        });

        // Update countdown every second
        const interval = setInterval(updateCountdown, 1000);

        return () => {
            clearInterval(interval);
            unsubscribe();
        };
    }, [navigation]);

    const loadPrayerTimes = async () => {
        try {
            setLoading(true);

            // Try to get saved location first
            let savedLocation = await StorageService.getLocation();

            if (!savedLocation) {
                // Get current location
                try {
                    savedLocation = await LocationService.getCompleteLocation();
                    await StorageService.saveLocation(savedLocation);
                } catch (error) {
                    // If location fails, use a default location (Mecca)
                    console.log('Location permission denied, using default location');
                    savedLocation = {
                        latitude: 21.4225,
                        longitude: 39.8262,
                        city: 'Mecca',
                        country: 'Saudi Arabia',
                    };
                    await StorageService.saveLocation(savedLocation);
                }
            }

            setLocation(savedLocation);

            const times = await PrayerService.calculatePrayerTimes(
                savedLocation.latitude,
                savedLocation.longitude,
                new Date(),
                await StorageService.getCalculationMethod(),
                'Standard',
                savedLocation
            );
            setPrayerTimes(times);

            // Get Hijri date
            const hijri = PrayerService.getHijriDate();
            setHijriDate(hijri);

            // Get next prayer
            const next = await PrayerService.getNextPrayer(
                savedLocation.latitude,
                savedLocation.longitude,
                savedLocation
            );
            setNextPrayer(next);

        } catch (error) {
            console.error('Error loading prayer times:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const updateCountdown = () => {
        if (nextPrayer && nextPrayer.time) {
            const remaining = PrayerService.getTimeUntilNextPrayer(nextPrayer.time);
            setTimeRemaining(remaining);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadPrayerTimes();
    };

    const renderPrayerTime = (englishName, time, isNext = false) => {
        const arabicName = PrayerService.getArabicPrayerName(englishName);
        return (
            <View key={englishName} style={[styles.prayerRow, isNext && styles.nextPrayerRow]}>
                <View style={styles.prayerNameContainer}>
                    <Text style={[styles.prayerNameArabic, isNext && styles.nextPrayerText]}>{arabicName}</Text>
                    <Text style={[styles.prayerNameEnglish, isNext && styles.nextPrayerTextSecondary]}>{englishName}</Text>
                </View>
                <Text style={[styles.prayerTime, isNext && styles.nextPrayerText]}>
                    {PrayerService.formatTime(time)}
                </Text>
            </View>
        );
    };

    if (loading) {
        return (
            <Screen style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>Loading prayer times...</Text>
                </View>
            </Screen>
        );
    }

    return (
        <Screen style={styles.container}>
            <ScrollView
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {/* Location Header */}
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => navigation.navigate('CitySelection')}
                >
                    <View>
                        <Text style={styles.cityName}>{location?.city}</Text>
                        <Text style={styles.countryName}>{location?.country}</Text>
                    </View>
                    <Text style={styles.changeLocationText}>Change</Text>
                </TouchableOpacity>

                {/* Hijri Date */}
                {hijriDate && (
                    <View style={styles.dateCard}>
                        <Text style={styles.hijriDate}>{hijriDate.formatted}</Text>
                        <Text style={styles.gregorianDate}>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </Text>
                    </View>
                )}

                {/* Next Prayer Countdown */}
                {nextPrayer && timeRemaining && (
                    <View style={styles.countdownCard}>
                        <Text style={styles.countdownLabel}>Next Prayer: {PrayerService.getArabicPrayerName(nextPrayer.name)}</Text>
                        <Text style={styles.countdownTime}>
                            {String(timeRemaining.hours).padStart(2, '0')}:
                            {String(timeRemaining.minutes).padStart(2, '0')}:
                            {String(timeRemaining.seconds).padStart(2, '0')}
                        </Text>
                    </View>
                )}

                {/* Prayer Times List */}
                {prayerTimes && (
                    <View style={styles.timesCard}>
                        {renderPrayerTime('Fajr', prayerTimes.fajr, nextPrayer?.name === 'fajr')}
                        {renderPrayerTime('Sunrise', prayerTimes.sunrise)}
                        {renderPrayerTime('Dhuhr', prayerTimes.dhuhr, nextPrayer?.name === 'dhuhr')}
                        {renderPrayerTime('Asr', prayerTimes.asr, nextPrayer?.name === 'asr')}
                        {renderPrayerTime('Maghrib', prayerTimes.maghrib, nextPrayer?.name === 'maghrib')}
                        {renderPrayerTime('Isha', prayerTimes.isha, nextPrayer?.name === 'isha')}
                    </View>
                )}
            </ScrollView>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.backgroundAlt,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: spacing.xxl,
    },
    loadingText: {
        textAlign: 'center',
        marginTop: spacing.m,
        fontSize: typography.fontSize.m,
        color: colors.textSecondary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.l,
        backgroundColor: colors.primary,
        borderBottomLeftRadius: spacing.l,
        borderBottomRightRadius: spacing.l,
        ...shadows.large,
    },
    cityName: {
        fontSize: typography.fontSize.xl,
        fontWeight: 'bold',
        color: colors.white,
    },
    countryName: {
        fontSize: typography.fontSize.s,
        color: colors.white,
        opacity: 0.8,
    },
    changeLocationText: {
        color: colors.white,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: spacing.s,
        paddingVertical: spacing.xs,
        borderRadius: spacing.s,
    },
    dateCard: {
        backgroundColor: colors.white,
        padding: spacing.l,
        marginHorizontal: spacing.m,
        marginTop: spacing.m,
        borderRadius: spacing.l,
        alignItems: 'center',
        ...shadows.small,
    },
    hijriDate: {
        fontSize: typography.fontSize.l,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: spacing.xs,
    },
    gregorianDate: {
        fontSize: typography.fontSize.m,
        color: colors.textSecondary,
    },
    countdownCard: {
        backgroundColor: colors.primary,
        padding: spacing.l,
        marginHorizontal: spacing.m,
        marginTop: spacing.m,
        borderRadius: spacing.l,
        alignItems: 'center',
        ...shadows.medium,
    },
    countdownLabel: {
        fontSize: typography.fontSize.m,
        color: colors.white,
        marginBottom: spacing.s,
    },
    countdownTime: {
        fontSize: 40,
        fontWeight: 'bold',
        color: colors.white,
        fontFamily: 'monospace',
    },
    timesCard: {
        backgroundColor: colors.white,
        margin: spacing.m,
        borderRadius: spacing.l,
        padding: spacing.m,
        ...shadows.small,
    },
    prayerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    nextPrayerRow: {
        backgroundColor: colors.secondary,
        marginHorizontal: -spacing.m,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.m,
        borderLeftWidth: 4,
        borderLeftColor: colors.accent,
    },
    prayerNameContainer: {
        flexDirection: 'column',
    },
    prayerNameArabic: {
        fontSize: typography.fontSize.l,
        color: colors.text,
        fontWeight: 'bold',
    },
    prayerNameEnglish: {
        fontSize: typography.fontSize.xs,
        color: colors.textSecondary,
        marginTop: 2,
    },
    prayerTime: {
        fontSize: typography.fontSize.l,
        color: colors.text,
        fontWeight: 'bold',
    },
    nextPrayerText: {
        color: colors.primary,
    },
    nextPrayerTextSecondary: {
        color: colors.primary,
        opacity: 0.7,
    },
});

export default PrayerTimesScreen;
