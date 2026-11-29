import React, { useState, useEffect, useCallback, useRef, useSyncExternalStore } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, Platform, Switch, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import HabousDateBrowser from '../components/HabousDateBrowser';
import { colors, spacing, typography, shadows } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import HabousSync from '../services/HabousSync';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';
import { getDeviceTimeZone } from '../data/cities';

const METHOD_OPTIONS = Object.keys(PrayerService.METHODS);
const ASR_OPTIONS = [
    { value: 'Standard', label: 'Standard (Shafi)' },
    { value: 'Hanafi', label: 'Hanafi' },
];

const getDateKey = date => (
    `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
);

const SYNC_MESSAGES = {
    'waiting-wifi': 'Waiting for a confirmed Wi-Fi connection.',
    unavailable: 'Wi-Fi detection is unavailable here. Updates are paused.',
    syncing: 'Checking the ministry’s published timetables…',
    current: 'Saved timetables are up to date.',
    error: 'Update unsuccessful. Saved times are still available. The app will retry on Wi-Fi.',
};

function HabousSyncSettings({ sync }) {
    return (
        <View style={[styles.settingsCard, styles.syncCard]}>
            <View style={styles.settingsHeader}>
                <Text style={[styles.settingsTitle, styles.settingsSummary]}>Update Habous times over Wi-Fi</Text>
                <Switch
                    accessibilityLabel="Update Habous times over Wi-Fi"
                    accessibilityHint="Check Morocco’s Ministry of Habous for new timetables while using the app."
                    disabled={!sync.ready || (Platform.OS === 'web' && !sync.enabled)}
                    value={sync.enabled}
                    onValueChange={value => {
                        // Storage errors are surfaced in the shared sync state.
                        HabousSync.setEnabled(value).catch(() => {});
                    }}
                />
            </View>
            <Text style={styles.settingsValue}>
                {Platform.OS === 'web'
                    ? 'Wi-Fi updates are available in the installed mobile app. The ministry does not allow direct downloads from this browser preview.'
                    : 'When enabled, the app checks the ministry directly for new Moroccan timetables while open on Wi-Fi. Saved times and local calculations work offline.'}
            </Text>
            {sync.enabled && SYNC_MESSAGES[sync.status] && (
                <Text style={styles.syncStatus} accessibilityLiveRegion="polite">{SYNC_MESSAGES[sync.status]}</Text>
            )}
            {!!sync.lastCheckedAt && (
                <Text style={styles.settingsValue}>
                    Last successful check: {new Date(sync.lastCheckedAt).toLocaleString()}
                </Text>
            )}
            {sync.retryOptOut ? (
                <View>
                    <Text style={styles.errorText} accessibilityRole="alert">
                        Updates are paused. The off setting could not be saved, so updates may resume after restarting the app.
                    </Text>
                    <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton}
                        onPress={() => HabousSync.setEnabled(false)}>
                        <Text style={styles.secondaryButtonText}>Retry saving off</Text>
                    </TouchableOpacity>
                </View>
            ) : sync.settingError && (
                <Text style={styles.errorText} accessibilityRole="alert">Could not save the Wi-Fi setting. Please try again.</Text>
            )}
        </View>
    );
}

const PrayerTimesScreen = ({ navigation }) => {
    const sync = useSyncExternalStore(HabousSync.subscribe, HabousSync.getSnapshot, HabousSync.getSnapshot);
    const timetable = sync.timetable;
    const [prayerTimes, setPrayerTimes] = useState(null);
    const [source, setSource] = useState(null);
    const [displayZone, setDisplayZone] = useState(null);
    const [location, setLocation] = useState(null);
    const [hijriDate, setHijriDate] = useState(null);
    const [nextPrayer, setNextPrayer] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [calculationMethod, setCalculationMethod] = useState(PrayerService.DEFAULT_METHOD);
    const [asrMethod, setAsrMethod] = useState(PrayerService.DEFAULT_ASR_METHOD);
    const [calculationDay, setCalculationDay] = useState(null);
    const [settingsExpanded, setSettingsExpanded] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [error, setError] = useState(null);
    const requestIdRef = useRef(0);
    const mountedRef = useRef(true);

    const calculateForLocation = useCallback((
        selectedLocation,
        selectedMethod,
        selectedAsrMethod,
        instant = new Date()
    ) => {
        const { times, next, source, timeZone, civilDay } = PrayerService.getSchedule(
            selectedLocation, instant, selectedMethod, selectedAsrMethod, timetable
        );
        setSource(source);
        setDisplayZone(timeZone);
        setPrayerTimes(times);
        setNextPrayer(next);
        setTimeRemaining(PrayerService.getTimeUntilNextPrayer(next.time));
        setHijriDate(PrayerService.getHijriDate(instant, timeZone));
        setCalculationDay(getDateKey(civilDay));
    }, [timetable]);

    const loadPrayerTimes = useCallback(async ({ showLoading = true, requestGps = false } = {}) => {
        const requestId = ++requestIdRef.current;
        try {
            if (showLoading) {
                setLoading(true);
            }
            setError(null);

            let savedLocation = await StorageService.getLocation();
            let storageWarning = null;

            if (!savedLocation) {
                if (!requestGps) return;
                try {
                    const coordinates = await LocationService.getCurrentLocation();
                    savedLocation = {
                        ...coordinates,
                        city: 'Current location',
                        country: 'Device GPS',
                        timezone: getDeviceTimeZone(),
                    };
                    try {
                        await StorageService.saveLocation(savedLocation);
                    } catch (saveError) {
                        console.error('Could not persist current location:', saveError);
                        storageWarning = 'Prayer times are available, but the location could not be saved.';
                    }
                } catch (locationError) {
                    console.info('A location must be selected before calculating prayer times.', locationError);
                    if (mountedRef.current && requestId === requestIdRef.current) {
                        setLocation(null);
                        setPrayerTimes(null);
                        setNextPrayer(null);
                        setTimeRemaining(null);
                        setError('Location access is unavailable. Choose a city from the offline list or try GPS again.');
                    }
                    return;
                }
            }

            const [selectedMethod, selectedAsrMethod] = await Promise.all([
                StorageService.getCalculationMethod(PrayerService.defaultMethodFor(savedLocation)),
                StorageService.getAsrMethod(),
            ]);

            if (!mountedRef.current || requestId !== requestIdRef.current) {
                return;
            }

            setLocation(savedLocation);
            setCalculationMethod(selectedMethod);
            setAsrMethod(selectedAsrMethod);
            calculateForLocation(savedLocation, selectedMethod, selectedAsrMethod);
            setError(storageWarning);
        } catch (error) {
            console.error('Error loading prayer times:', error);
            if (mountedRef.current && requestId === requestIdRef.current) {
                setError('Prayer times could not be loaded from local storage. Pull to retry.');
            }
        } finally {
            if (mountedRef.current && requestId === requestIdRef.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, [calculateForLocation]);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            requestIdRef.current += 1;
        };
    }, []);

    useEffect(() => {
        const handleFocus = () => loadPrayerTimes();
        const unsubscribe = navigation.addListener('focus', handleFocus);

        if (navigation.isFocused()) {
            handleFocus();
        }

        return unsubscribe;
    }, [navigation, loadPrayerTimes]);

    useEffect(() => {
        let timeoutId;

        const updateCountdown = () => {
            if (!nextPrayer?.time) {
                setTimeRemaining(null);
                return;
            }

            const now = new Date();
            const cityDate = PrayerService.getCalculationDate(now, PrayerService.displayTimeZone(location, now));
            if (calculationDay && getDateKey(cityDate) !== calculationDay) {
                calculateForLocation(location, calculationMethod, asrMethod, now);
                return;
            }

            const remaining = PrayerService.getTimeUntilNextPrayer(nextPrayer.time);
            if (remaining.totalMilliseconds <= 0) {
                setTimeRemaining(null);
                calculateForLocation(location, calculationMethod, asrMethod, now);
                return;
            }

            setTimeRemaining(remaining);
            timeoutId = setTimeout(updateCountdown, Math.min(1000, remaining.totalMilliseconds));
        };

        updateCountdown();
        return () => clearTimeout(timeoutId);
    }, [
        nextPrayer,
        location,
        calculationMethod,
        asrMethod,
        calculationDay,
        calculateForLocation,
    ]);

    const onRefresh = () => {
        setRefreshing(true);
        loadPrayerTimes({ showLoading: false });
    };

    const handleCalculationMethodChange = async method => {
        if (method === calculationMethod || savingSettings) {
            return;
        }

        setSavingSettings(true);
        setError(null);
        try {
            await StorageService.saveCalculationMethod(method);
            setCalculationMethod(method);
            if (location) {
                calculateForLocation(location, method, asrMethod);
            }
        } catch (saveError) {
            console.error('Error saving calculation method:', saveError);
            setError('The calculation method could not be saved.');
        } finally {
            setSavingSettings(false);
        }
    };

    const handleAsrMethodChange = async method => {
        if (method === asrMethod || savingSettings) {
            return;
        }

        setSavingSettings(true);
        setError(null);
        try {
            await StorageService.saveAsrMethod(method);
            setAsrMethod(method);
            if (location) {
                calculateForLocation(location, calculationMethod, method);
            }
        } catch (saveError) {
            console.error('Error saving Asr method:', saveError);
            setError('The Asr method could not be saved.');
        } finally {
            setSavingSettings(false);
        }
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
                    {PrayerService.formatTime(time, true, displayZone)}
                </Text>
            </View>
        );
    };

    const formatGregorianDate = () => {
        try {
            return new Intl.DateTimeFormat('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                ...(displayZone ? { timeZone: displayZone } : {}),
            }).format(new Date());
        } catch (formatError) {
            console.warn('Could not format Gregorian date.', formatError);
            return new Date().toLocaleDateString();
        }
    };

    if (loading && !prayerTimes && !error) {
        return (
            <Screen style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>Loading prayer times...</Text>
                </View>
            </Screen>
        );
    }

    if (!location || !prayerTimes) {
        return (
            <Screen style={styles.container}>
                <ScrollView
                    contentContainerStyle={styles.emptyStateContainer}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                >
                    <Text style={styles.emptyStateTitle}>Choose a location</Text>
                    <Text style={styles.emptyStateText}>
                        Choose a city to use its offline timetable. GPS uses a local calculation for your coordinates.
                    </Text>
                    {error && <Text style={styles.emptyStateError}>{error}</Text>}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => navigation.navigate('CitySelection')}
                        accessibilityRole="button"
                        accessibilityLabel="Choose a city"
                    >
                        <Text style={styles.primaryButtonText}>Choose City</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => loadPrayerTimes({ requestGps: true })}
                        accessibilityRole="button"
                        accessibilityLabel="Use current GPS location"
                    >
                        <Text style={styles.secondaryButtonText}>Use GPS</Text>
                    </TouchableOpacity>
                    <HabousSyncSettings sync={sync} />
                </ScrollView>
            </Screen>
        );
    }

    return (
        <Screen style={styles.container}>
            <ScrollView
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={styles.scrollContent}
            >
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => navigation.navigate('CitySelection')}
                    accessibilityRole="button"
                    accessibilityLabel={`Location: ${location.city || 'selected coordinates'}. Change location`}
                >
                    <View>
                        <Text style={styles.cityName}>{location.city || 'Selected coordinates'}</Text>
                        <Text style={styles.countryName}>{location.country || 'Local location'}</Text>
                        {location.timezone && (
                            <Text style={styles.timezoneText}>{displayZone === 'UTC' ? 'GMT' : displayZone}</Text>
                        )}
                    </View>
                    <Text style={styles.changeLocationText}>Change</Text>
                </TouchableOpacity>

                {error && (
                    <View style={styles.errorCard}>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                )}

                {hijriDate && (
                    <View style={styles.dateCard}>
                        <Text style={styles.hijriDate}>{hijriDate.formatted}</Text>
                        <Text style={styles.gregorianDate}>{formatGregorianDate()}</Text>
                        <Text style={styles.offlineNote}>
                            {source === 'habous' ? 'Habous · Official city timetable' : 'Calculated on this device'}
                        </Text>
                    </View>
                )}

                {nextPrayer && timeRemaining && (
                    <View style={styles.countdownCard}>
                        <Text style={styles.countdownLabel}>
                            {nextPrayer.tomorrow ? 'Tomorrow' : 'Next prayer'} · {PrayerService.getArabicPrayerName(nextPrayer.name)}
                            {' · '}{PrayerService.formatTime(nextPrayer.time, true, displayZone)}
                            {nextPrayer.source !== source && (nextPrayer.source === 'habous' ? ' (Habous)' : ' (calculated)')}
                        </Text>
                        <Text style={styles.countdownTime}>
                            {String(timeRemaining.hours).padStart(2, '0')}:
                            {String(timeRemaining.minutes).padStart(2, '0')}:
                            {String(timeRemaining.seconds).padStart(2, '0')}
                        </Text>
                    </View>
                )}

                <View style={styles.timesCard}>
                    {renderPrayerTime('Fajr', prayerTimes.fajr, nextPrayer?.name === 'fajr' && !nextPrayer.tomorrow)}
                    {renderPrayerTime('Sunrise', prayerTimes.sunrise)}
                    {renderPrayerTime('Dhuhr', prayerTimes.dhuhr, nextPrayer?.name === 'dhuhr')}
                    {renderPrayerTime('Asr', prayerTimes.asr, nextPrayer?.name === 'asr')}
                    {renderPrayerTime('Maghrib', prayerTimes.maghrib, nextPrayer?.name === 'maghrib')}
                    {renderPrayerTime('Isha', prayerTimes.isha, nextPrayer?.name === 'isha')}
                </View>

                {location.country === 'Morocco' && (
                    <HabousDateBrowser key={location.city} city={location.city} days={timetable.cities[location.city]?.days} />
                )}

                <View style={styles.settingsCard}>
                    <TouchableOpacity
                        style={styles.settingsHeader}
                        onPress={() => setSettingsExpanded(expanded => !expanded)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: settingsExpanded }}
                        accessibilityLabel="Prayer calculation settings"
                    >
                        <View style={styles.settingsSummary}>
                            <Text style={styles.settingsTitle}>{source === 'habous' ? 'Fallback calculation settings' : 'Calculation settings'}</Text>
                            <Text style={styles.settingsValue}>
                                {PrayerService.METHOD_LABELS[calculationMethod]} · {asrMethod}
                            </Text>
                        </View>
                        {savingSettings ? (
                            <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                            <Text style={styles.settingsAction}>
                                {settingsExpanded ? 'Hide' : 'Change'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {settingsExpanded && (
                        <View style={styles.settingsBody}>
                            <Text style={styles.settingLabel}>Calculation method</Text>
                            <View style={styles.chipGrid}>
                                {METHOD_OPTIONS.map(method => {
                                    const selected = calculationMethod === method;
                                    return (
                                        <TouchableOpacity
                                            key={method}
                                            style={[styles.chip, selected && styles.selectedChip]}
                                            onPress={() => handleCalculationMethodChange(method)}
                                            disabled={savingSettings}
                                            accessibilityRole="radio"
                                            accessibilityState={{ checked: selected, disabled: savingSettings }}
                                        >
                                            <Text style={[styles.chipText, selected && styles.selectedChipText]}>
                                                {PrayerService.METHOD_LABELS[method]}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <Text style={[styles.settingLabel, styles.asrLabel]}>Asr method</Text>
                            <View style={styles.chipGrid}>
                                {ASR_OPTIONS.map(option => {
                                    const selected = asrMethod === option.value;
                                    return (
                                        <TouchableOpacity
                                            key={option.value}
                                            style={[styles.chip, selected && styles.selectedChip]}
                                            onPress={() => handleAsrMethodChange(option.value)}
                                            disabled={savingSettings}
                                            accessibilityRole="radio"
                                            accessibilityState={{ checked: selected, disabled: savingSettings }}
                                        >
                                            <Text style={[styles.chipText, selected && styles.selectedChipText]}>
                                                {option.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    <Text style={styles.offlineNote}>
                        {source === 'habous'
                            ? 'This official city timetable is saved on your device. Settings apply only to calculated dates.'
                            : 'No official timetable is saved for this location and date. These times use the selected calculation method.'}
                    </Text>
                </View>
                <HabousSyncSettings sync={sync} />
            </ScrollView>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.backgroundAlt,
    },
    scrollContent: {
        paddingBottom: spacing.xl,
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
    timezoneText: {
        fontSize: typography.fontSize.xs,
        color: colors.white,
        opacity: 0.7,
        marginTop: spacing.xs,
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
    errorCard: {
        backgroundColor: '#FDECEE',
        borderColor: colors.error,
        borderWidth: 1,
        borderRadius: spacing.s,
        marginHorizontal: spacing.m,
        marginTop: spacing.m,
        padding: spacing.m,
    },
    errorText: {
        color: colors.error,
        fontSize: typography.fontSize.s,
        textAlign: 'center',
    },
    emptyStateContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    emptyStateTitle: {
        color: colors.primaryDark,
        fontSize: typography.fontSize.xl,
        fontWeight: 'bold',
        marginBottom: spacing.s,
    },
    emptyStateText: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.m,
        lineHeight: 24,
        textAlign: 'center',
        marginBottom: spacing.m,
    },
    emptyStateError: {
        color: colors.error,
        fontSize: typography.fontSize.s,
        lineHeight: 20,
        textAlign: 'center',
        marginBottom: spacing.l,
    },
    primaryButton: {
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderRadius: spacing.s,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.m,
        width: '100%',
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
    },
    secondaryButton: {
        alignItems: 'center',
        borderColor: colors.primary,
        borderRadius: spacing.s,
        borderWidth: 1,
        marginTop: spacing.m,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.m,
        width: '100%',
    },
    secondaryButtonText: {
        color: colors.primary,
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
    },
    settingsCard: {
        backgroundColor: colors.white,
        borderRadius: spacing.l,
        marginHorizontal: spacing.m,
        padding: spacing.m,
        ...shadows.small,
    },
    settingsHeader: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    syncCard: {
        alignSelf: 'stretch',
        marginTop: spacing.m,
    },
    syncStatus: {
        color: colors.primaryDark,
        marginTop: spacing.s,
        fontSize: typography.fontSize.s,
    },
    settingsSummary: {
        flex: 1,
        paddingRight: spacing.m,
    },
    settingsTitle: {
        color: colors.text,
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
    },
    settingsValue: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.s,
        marginTop: spacing.xs,
    },
    settingsAction: {
        color: colors.primary,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
    },
    settingsBody: {
        borderTopColor: colors.border,
        borderTopWidth: 1,
        marginTop: spacing.m,
        paddingTop: spacing.m,
    },
    settingLabel: {
        color: colors.text,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
        marginBottom: spacing.s,
    },
    asrLabel: {
        marginTop: spacing.m,
    },
    chipGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.s,
    },
    chip: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: spacing.l,
        borderWidth: 1,
        paddingHorizontal: spacing.m,
        paddingVertical: spacing.s,
    },
    selectedChip: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    chipText: {
        color: colors.text,
        fontSize: typography.fontSize.s,
    },
    selectedChipText: {
        color: colors.white,
        fontWeight: 'bold',
    },
    offlineNote: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.xs,
        lineHeight: 18,
        marginTop: spacing.m,
    },
});

export default PrayerTimesScreen;
