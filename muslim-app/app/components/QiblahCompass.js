import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Platform, Animated } from 'react-native';
import * as Location from 'expo-location';
import { colors, spacing, shadows, typography } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import LocationService from '../services/LocationService';

const QiblahCompass = () => {
    const [subscription, setSubscription] = useState(null);
    const [heading, setHeading] = useState(0);
    const [qiblahBearing, setQiblahBearing] = useState(0);
    const [error, setError] = useState(null);
    const rotationAnim = React.useRef(new Animated.Value(0)).current;
    const lastValue = React.useRef(0);

    useEffect(() => {
        _subscribe();
        calculateQiblah();
        return () => _unsubscribe();
    }, []);

    useEffect(() => {
        // Calculate target rotation
        let target = qiblahBearing - heading;

        // Calculate difference from last value
        let diff = target - lastValue.current;

        // Normalize difference to shortest path (-180 to 180)
        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;

        const newValue = lastValue.current + diff;
        lastValue.current = newValue;

        Animated.timing(rotationAnim, {
            toValue: newValue,
            duration: 500,
            useNativeDriver: true,
        }).start();
    }, [heading, qiblahBearing]);

    const _subscribe = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setError('Permission to access location was denied');
                return;
            }

            const sub = await Location.watchHeadingAsync(obj => {
                let { trueHeading, magHeading } = obj;
                // Use trueHeading if available (requires location), else magHeading
                let heading = trueHeading !== -1 ? trueHeading : magHeading;
                setHeading(heading);
            });
            setSubscription(sub);
        } catch (err) {
            console.error('Error subscribing to heading:', err);
        }
    };

    const _unsubscribe = () => {
        subscription && subscription.remove();
        setSubscription(null);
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

    const spin = rotationAnim.interpolate({
        inputRange: [-360, 360],
        outputRange: ['-360deg', '360deg']
    });

    return (
        <View style={styles.container}>
            <Text style={styles.title}>القبلة</Text>
            <View style={styles.compassContainer}>
                {/* Compass Dial (Static or rotating with device - simplified here as static background) */}
                <View style={styles.dial}>
                    <Text style={[styles.cardinal, styles.north]}>N</Text>
                    <Text style={[styles.cardinal, styles.east]}>E</Text>
                    <Text style={[styles.cardinal, styles.south]}>S</Text>
                    <Text style={[styles.cardinal, styles.west]}>W</Text>

                    {/* Arrow pointing to Qiblah */}
                    <Animated.View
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
                </View>
            </View>
            <Text style={styles.bearingText}>
                Qiblah: {Math.round(qiblahBearing)}° | Heading: {Math.round(heading)}°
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
    },
});

export default QiblahCompass;
