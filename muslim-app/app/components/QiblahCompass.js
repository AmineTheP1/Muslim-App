import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Platform } from 'react-native';
import { Magnetometer } from 'expo-sensors';
import { colors, spacing, shadows, typography } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import LocationService from '../services/LocationService';

const QiblahCompass = () => {
    const [subscription, setSubscription] = useState(null);
    const [magnetometer, setMagnetometer] = useState(0);
    const [qiblahBearing, setQiblahBearing] = useState(0);
    const [error, setError] = useState(null);

    useEffect(() => {
        _subscribe();
        calculateQiblah();
        return () => _unsubscribe();
    }, []);

    const _subscribe = () => {
        setSubscription(
            Magnetometer.addListener(data => {
                setMagnetometer(_angle(data));
            })
        );
        Magnetometer.setUpdateInterval(100);
    };

    const _unsubscribe = () => {
        subscription && subscription.remove();
        setSubscription(null);
    };

    const _angle = magnetometer => {
        let angle = 0;
        if (magnetometer) {
            let { x, y } = magnetometer;
            if (Math.atan2(y, x) >= 0) {
                angle = Math.atan2(y, x) * (180 / Math.PI);
            } else {
                angle = (Math.atan2(y, x) + 2 * Math.PI) * (180 / Math.PI);
            }
        }
        return Math.round(angle);
    };

    const calculateQiblah = async () => {
        try {
            const location = await LocationService.getCompleteLocation();
            if (location) {
                const { latitude, longitude } = location;
                const bearing = PrayerService.calculatePrayerTimes(latitude, longitude).qibla;
                setQiblahBearing(bearing);
            }
        } catch (err) {
            setError('Could not get location');
            console.error(err);
        }
    };

    // Calculate rotation: Qiblah Bearing - Device Heading
    // We want the arrow to point to Qiblah. 
    // If device is pointing North (0), arrow should point to Qiblah Bearing.
    // If device rotates right (90), arrow should rotate left (-90) relative to device to stay pointing at Qiblah.
    // So rotation = qiblahBearing - magnetometer
    const getDirection = () => {
        let direction = qiblahBearing - magnetometer;
        while (direction < 0) direction += 360;
        while (direction >= 360) direction -= 360;
        return direction;
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Qiblah Direction</Text>
            <View style={styles.compassContainer}>
                {/* Compass Dial (Static or rotating with device - simplified here as static background) */}
                <View style={styles.dial}>
                    <Text style={[styles.cardinal, styles.north]}>N</Text>
                    <Text style={[styles.cardinal, styles.east]}>E</Text>
                    <Text style={[styles.cardinal, styles.south]}>S</Text>
                    <Text style={[styles.cardinal, styles.west]}>W</Text>

                    {/* Arrow pointing to Qiblah */}
                    <View
                        style={[
                            styles.arrowContainer,
                            { transform: [{ rotate: `${getDirection()}deg` }] }
                        ]}
                    >
                        <View style={styles.arrow} />
                    </View>
                </View>
            </View>
            <Text style={styles.bearingText}>
                Qiblah: {Math.round(qiblahBearing)}° | Heading: {magnetometer}°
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
        marginBottom: spacing.m,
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
        transform: [{ translateY: -20 }], // Move pivot point to center
    },
    bearingText: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
    },
});

export default QiblahCompass;
