import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import LocationService from '../services/LocationService';
import NotificationService from '../services/NotificationService';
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

        // Update countdown every second
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, []);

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

            // Calculate prayer times
            const times = PrayerService.calculatePrayerTimes(
                savedLocation.latitude,
                savedLocation.longitude
            );
            <Text style={styles.loadingText}>Loading prayer times...</Text>
                </View >
            </Screen >
        );
    }

return (
    <Screen style={styles.container}>
        <ScrollView
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {/* Location Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.cityName}>{location?.city}</Text>
                    <Text style={styles.countryName}>{location?.country}</Text>
                </View>
            </View>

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
            {nextPrayer && timeRemaining && timeRemaining.totalMilliseconds > 0 && (
                <View style={styles.countdownCard}>
                    <Text style={styles.countdownLabel}>Next Prayer: {nextPrayer.name}</Text>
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
        backgroundColor: colors.background,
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
        padding: spacing.m,
        backgroundColor: colors.primary,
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
    dateCard: {
        backgroundColor: colors.secondary,
        padding: spacing.m,
        margin: spacing.m,
        borderRadius: spacing.s,
        alignItems: 'center',
    },
    hijriDate: {
        fontSize: typography.fontSize.l,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: spacing.xs,
    },
    gregorianDate: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
    },
    countdownCard: {
        backgroundColor: colors.primary,
        padding: spacing.l,
        margin: spacing.m,
        borderRadius: spacing.m,
        alignItems: 'center',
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
        borderRadius: spacing.m,
        padding: spacing.m,
    },
    prayerRow: {
        flexDirection: 'row',
        import Screen from '../components/Screen';
        import { colors, spacing, typography } from '../styles/theme';
        import PrayerService from '../services/PrayerService';
        import LocationService from '../services/LocationService';
        import NotificationService from '../services/NotificationService';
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

                // Update countdown every second
                const interval = setInterval(updateCountdown, 1000);
                return () => clearInterval(interval);
            }, []);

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

                    // Calculate prayer times
                    const times = PrayerService.calculatePrayerTimes(
                        savedLocation.latitude,
                        savedLocation.longitude
                    );
                    <Text style={styles.loadingText}>Loading prayer times...</Text>
                </View >
            </Screen >
        );
    }

return (
    <Screen style={styles.container}>
        <ScrollView
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {/* Location Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.cityName}>{location?.city}</Text>
                    <Text style={styles.countryName}>{location?.country}</Text>
                </View>
            </View>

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
            {nextPrayer && timeRemaining && timeRemaining.totalMilliseconds > 0 && (
                <View style={styles.countdownCard}>
                    <Text style={styles.countdownLabel}>Next Prayer: {nextPrayer.name}</Text>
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
        backgroundColor: colors.background,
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
        padding: spacing.m,
        backgroundColor: colors.primary,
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
    dateCard: {
        backgroundColor: colors.secondary,
        padding: spacing.m,
        margin: spacing.m,
        borderRadius: spacing.s,
        alignItems: 'center',
    },
    hijriDate: {
        fontSize: typography.fontSize.l,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: spacing.xs,
    },
    gregorianDate: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
    },
    countdownCard: {
        backgroundColor: colors.primary,
        padding: spacing.l,
        margin: spacing.m,
        borderRadius: spacing.m,
        alignItems: 'center',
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
        borderRadius: spacing.m,
        padding: spacing.m,
    },
    prayerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    nextPrayerRow: {
        backgroundColor: colors.secondary,
        marginHorizontal: -spacing.m,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.s,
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
    prayerName: {
        fontSize: typography.fontSize.m,
        color: colors.text,
        fontWeight: '500',
    },
    prayerTime: {
        fontSize: typography.fontSize.l,
        color: colors.text,
        fontWeight: 'bold',
    },
    nextPrayerText: {
        color: colors.primary,
        fontWeight: 'bold',
    },
});

export default PrayerTimesScreen;
