import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { colors, spacing, shadows, typography } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';

const QiblahCompass = () => {
    const [heading, setHeading] = useState(null);
    const [headingAccuracy, setHeadingAccuracy] = useState(null);
    const [qiblahBearing, setQiblahBearing] = useState(null);
    const [locationLabel, setLocationLabel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState(null);
    const subscriptionRef = useRef(null);
    const rotationAnim = useRef(new Animated.Value(0)).current;
    const lastValue = useRef(0);

    useEffect(() => {
        let active = true;

        const startCompass = async () => {
            setLoading(true);
            setError(null);
            setNotice(null);

            let savedLocation = null;
            try {
                savedLocation = await StorageService.getLocation();
            } catch (storageError) {
                console.error('Could not read the saved Qiblah location:', storageError);
                if (active) {
                    setNotice('The saved location could not be read.');
                }
            }

            let qiblahLocation = null;
            try {
                const currentLocation = await LocationService.getCurrentLocation();
                qiblahLocation = currentLocation;
                if (active) {
                    setLocationLabel('Current GPS location');
                }
            } catch (locationError) {
                console.info('Current GPS location is unavailable for Qiblah.', locationError);
                if (savedLocation) {
                    qiblahLocation = savedLocation;
                    if (active) {
                        setLocationLabel(savedLocation.city || 'Saved location');
                        setNotice('GPS is unavailable. The bearing below uses your saved location.');
                    }
                } else if (active) {
                    setError('Location is required to calculate Qiblah. Allow location access or select a city first.');
                }
            }

            if (qiblahLocation && active) {
                try {
                    const bearing = PrayerService.getQiblahDirection(
                        qiblahLocation.latitude,
                        qiblahLocation.longitude
                    );
                    setQiblahBearing(bearing);
                } catch (calculationError) {
                    console.error('Could not calculate Qiblah:', calculationError);
                    setError('The Qiblah direction could not be calculated for this location.');
                }
            }

            try {
                const permission = await Location.getForegroundPermissionsAsync();
                if (permission.status !== 'granted') {
                    if (active) {
                        setNotice(currentNotice => (
                            currentNotice
                                ? `${currentNotice} Allow location access to use the live compass.`
                                : 'Allow location access to use the live compass heading.'
                        ));
                    }
                    return;
                }

                const subscription = await Location.watchHeadingAsync(
                    headingData => {
                        if (!active) {
                            return;
                        }

                        const measuredHeading = headingData.trueHeading >= 0
                            ? headingData.trueHeading
                            : headingData.magHeading;
                        if (Number.isFinite(measuredHeading)) {
                            setHeading((measuredHeading + 360) % 360);
                        }
                        setHeadingAccuracy(
                            Number.isFinite(headingData.accuracy) ? headingData.accuracy : null
                        );
                    },
                    reason => {
                        if (active) {
                            setError(`Compass sensor error: ${reason}`);
                        }
                    }
                );

                if (!active) {
                    subscription.remove();
                    return;
                }
                subscriptionRef.current = subscription;
            } catch (sensorError) {
                console.error('Error subscribing to compass heading:', sensorError);
                if (active) {
                    setError('The compass sensor is unavailable on this device.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        startCompass();

        return () => {
            active = false;
            rotationAnim.stopAnimation();
            if (subscriptionRef.current) {
                subscriptionRef.current.remove();
                subscriptionRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!Number.isFinite(heading) || !Number.isFinite(qiblahBearing)) {
            return;
        }

        const target = qiblahBearing - heading;
        let diff = target - lastValue.current;

        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;

        const newValue = lastValue.current + diff;
        lastValue.current = newValue;

        rotationAnim.stopAnimation();
        Animated.timing(rotationAnim, {
            toValue: newValue,
            duration: 250,
            useNativeDriver: true,
        }).start();
    }, [heading, qiblahBearing]);

    const spin = rotationAnim.interpolate({
        inputRange: [0, 360],
        outputRange: ['0deg', '360deg']
    });

    const angularDifference = Number.isFinite(heading) && Number.isFinite(qiblahBearing)
        ? Math.abs((((qiblahBearing - heading) + 540) % 360) - 180)
        : null;
    const isAligned = angularDifference !== null && angularDifference <= 5;
    const calibrationMessage = heading === null
        ? 'Waiting for a compass reading…'
        : headingAccuracy >= 2
            ? 'Compass calibrated'
            : 'Calibration needed: move your phone in a figure-eight away from metal.';

    return (
        <View style={styles.container}>
            <Text style={styles.title}>القبلة</Text>
            {locationLabel && <Text style={styles.locationText}>{locationLabel}</Text>}

            {error && (
                <View style={styles.errorCard}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
            {notice && <Text style={styles.noticeText}>{notice}</Text>}

            <View style={styles.compassContainer}>
                <View style={styles.dial}>
                    <Text style={[styles.cardinal, styles.north]}>N</Text>
                    <Text style={[styles.cardinal, styles.east]}>E</Text>
                    <Text style={[styles.cardinal, styles.south]}>S</Text>
                    <Text style={[styles.cardinal, styles.west]}>W</Text>

                    {Number.isFinite(heading) && Number.isFinite(qiblahBearing) ? (
                        <Animated.View
                            accessible
                            accessibilityLabel={`Qiblah arrow, ${Math.round(angularDifference)} degrees from alignment`}
                            style={[
                                styles.arrowContainer,
                                { transform: [{ rotate: spin }] }
                            ]}
                        >
                            <View style={styles.kaabaContainer}>
                                <View style={styles.kaabaGoldLine} />
                            </View>
                            <View style={styles.arrow} />
                        </Animated.View>
                    ) : (
                        <ActivityIndicator size="large" color={colors.primary} />
                    )}
                </View>
            </View>

            {Number.isFinite(qiblahBearing) && (
                <Text style={styles.bearingText}>
                    Qiblah bearing: {Math.round(qiblahBearing)}°
                    {Number.isFinite(heading) ? ` · Heading: ${Math.round(heading)}°` : ''}
                </Text>
            )}
            {isAligned && <Text style={styles.alignedText}>Aligned with Qiblah</Text>}
            <Text style={[
                styles.calibrationText,
                headingAccuracy !== null && headingAccuracy < 2 && styles.calibrationWarning,
            ]}>
                {loading ? 'Starting compass…' : calibrationMessage}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        padding: spacing.l,
        borderRadius: spacing.l,
        marginBottom: spacing.m,
        ...shadows.medium,
        alignItems: 'center',
        borderLeftWidth: 5,
        borderLeftColor: colors.primary,
    },
    title: {
        fontSize: typography.fontSize.xl,
        color: colors.primaryDark,
        fontWeight: 'bold',
        marginBottom: spacing.xs,
    },
    locationText: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.s,
        marginBottom: spacing.m,
    },
    errorCard: {
        backgroundColor: '#FDECEE',
        borderColor: colors.error,
        borderRadius: spacing.s,
        borderWidth: 1,
        marginBottom: spacing.m,
        padding: spacing.s,
        width: '100%',
    },
    errorText: {
        color: colors.error,
        fontSize: typography.fontSize.s,
        lineHeight: 20,
        textAlign: 'center',
    },
    noticeText: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.s,
        lineHeight: 20,
        marginBottom: spacing.m,
        textAlign: 'center',
    },
    compassContainer: {
        width: 200,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.m,
    },
    dial: {
        width: '100%',
        height: '100%',
        borderRadius: 100,
        borderWidth: 2,
        borderColor: colors.border,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.surface,
    },
    cardinal: {
        position: 'absolute',
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
        color: colors.textSecondary,
    },
    north: { top: 10 },
    south: { bottom: 10 },
    east: { right: 10 },
    west: { left: 10 },
    arrowContainer: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
    },
    arrow: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 10,
        borderRightWidth: 10,
        borderBottomWidth: 40,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: colors.primary,
        transform: [{ translateY: -10 }],
    },
    kaabaContainer: {
        width: 24,
        height: 24,
        backgroundColor: '#000',
        borderRadius: 2,
        transform: [{ translateY: -40 }],
        position: 'absolute',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 4,
    },
    kaabaGoldLine: {
        width: '100%',
        height: 3,
        backgroundColor: '#FFD700',
    },
    bearingText: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    alignedText: {
        color: colors.primary,
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
        marginTop: spacing.s,
    },
    calibrationText: {
        color: colors.primary,
        fontSize: typography.fontSize.s,
        lineHeight: 20,
        marginTop: spacing.s,
        textAlign: 'center',
    },
    calibrationWarning: {
        color: colors.error,
    },
});

export default QiblahCompass;
