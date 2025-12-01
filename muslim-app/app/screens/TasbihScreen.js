import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration } from 'react-native';
import Screen from '../components/Screen';
import { colors, typography, spacing, shadows } from '../styles/theme';

const TasbihScreen = () => {
    const [count, setCount] = useState(0);
    const [target, setTarget] = useState(33);

    const handleIncrement = () => {
        const newCount = count + 1;
        setCount(newCount);

        if (target !== Infinity && newCount % target === 0) {
            Vibration.vibrate(500);
        } else {
            Vibration.vibrate(50);
        }
    };

    const handleReset = () => {
        setCount(0);
        Vibration.vibrate(100);
    };

    const toggleTarget = () => {
        if (target === 33) setTarget(100);
        else if (target === 100) setTarget(Infinity);
        else setTarget(33);
    };

    return (
        <Screen style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Tasbih</Text>
                <TouchableOpacity onPress={toggleTarget} style={styles.targetButton}>
                    <Text style={styles.targetText}>
                        Target: {target === Infinity ? '∞' : target}
                    </Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={styles.counterContainer}
                onPress={handleIncrement}
                activeOpacity={0.8}
            >
                <View style={styles.circle}>
                    <Text style={styles.countText}>{count}</Text>
                    <Text style={styles.tapText}>Tap to Count</Text>
                </View>
            </TouchableOpacity>

            <View style={styles.controls}>
                <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                    <Text style={styles.resetText}>Reset</Text>
                </TouchableOpacity>
            </View>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.backgroundAlt,
        padding: spacing.m,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: typography.fontSize.xxl,
        fontWeight: 'bold',
        color: colors.primary,
    },
    targetButton: {
        padding: spacing.s,
        backgroundColor: colors.surface,
        borderRadius: spacing.s,
        ...shadows.small,
    },
    targetText: {
        fontSize: typography.fontSize.m,
        color: colors.primaryDark,
        fontWeight: 'bold',
    },
    counterContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    circle: {
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...shadows.large,
        borderWidth: 8,
        borderColor: colors.accent,
    },
    countText: {
        fontSize: 80,
        fontWeight: 'bold',
        color: colors.white,
    },
    tapText: {
        fontSize: typography.fontSize.m,
        color: colors.accentLight,
        marginTop: spacing.s,
    },
    controls: {
        paddingVertical: spacing.xl,
        alignItems: 'center',
    },
    resetButton: {
        paddingVertical: spacing.m,
        paddingHorizontal: spacing.xl,
        backgroundColor: colors.error,
        borderRadius: spacing.l,
        ...shadows.medium,
    },
    resetText: {
        color: colors.white,
        fontSize: typography.fontSize.l,
        fontWeight: 'bold',
    },
});

export default TasbihScreen;
