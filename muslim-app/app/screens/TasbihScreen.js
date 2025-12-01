import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration, Switch } from 'react-native';
import Screen from '../components/Screen';
import { colors, typography, spacing, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';

const TasbihScreen = () => {
    const [count, setCount] = useState(0);
    const [target, setTarget] = useState(33);
    const [isVibrationEnabled, setIsVibrationEnabled] = useState(true);
    const isMounted = useRef(false);

    useEffect(() => {
        loadState();
    }, []);

    useEffect(() => {
        if (isMounted.current) {
            saveState();
        } else {
            isMounted.current = true;
        }
    }, [count, target, isVibrationEnabled]);

    const loadState = async () => {
        const state = await StorageService.getTasbihState();
        if (state) {
            setCount(state.count);
            setTarget(state.target);
            setIsVibrationEnabled(state.isVibrationEnabled ?? true);
        }
    };

    const saveState = async () => {
        await StorageService.saveTasbihState({
            count,
            target,
            isVibrationEnabled
        });
    };

    const handleIncrement = () => {
        if (target !== Infinity && count >= target) {
            setCount(0);
            if (isVibrationEnabled) Vibration.vibrate(50);
            return;
        }

        const newCount = count + 1;
        setCount(newCount);

        if (isVibrationEnabled) {
            if (target !== Infinity && newCount === target) {
                Vibration.vibrate(200); // Longer vibration for target reached
            } else {
                Vibration.vibrate(10); // Very subtle vibration for tap
            }
        }
    };

    const handleReset = () => {
        setCount(0);
        if (isVibrationEnabled) Vibration.vibrate(50);
    };

    const toggleTarget = () => {
        if (target === 33) setTarget(100);
        else if (target === 100) setTarget(Infinity);
        else setTarget(33);
    };

    return (
        <Screen style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>التسبيح</Text>
                <View style={styles.headerControls}>
                    <View style={styles.vibrationControl}>
                        <Text style={styles.vibrationLabel}>الاهتزاز</Text>
                        <Switch
                            value={isVibrationEnabled}
                            onValueChange={setIsVibrationEnabled}
                            trackColor={{ false: colors.border, true: colors.primaryLight }}
                            thumbColor={isVibrationEnabled ? colors.primary : colors.surface}
                        />
                    </View>
                    <TouchableOpacity onPress={toggleTarget} style={styles.targetButton}>
                        <Text style={styles.targetText}>
                            Target: {target === Infinity ? '∞' : target}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <TouchableOpacity
                style={styles.counterContainer}
                onPress={handleIncrement}
                activeOpacity={0.8}
            >
                <View style={styles.circle}>
                    <Text style={styles.countText}>{count}</Text>
                    <Text style={styles.tapText}>اضغط لزيادة العد</Text>
                </View>
            </TouchableOpacity>

            <View style={styles.controls}>
                <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                    <Text style={styles.resetText}>إعادة تعيين العد</Text>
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
    headerControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.m,
    },
    title: {
        fontSize: typography.fontSize.xxl,
        fontWeight: 'bold',
        color: colors.primary,
    },
    vibrationControl: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: spacing.m,
    },
    vibrationLabel: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
        marginRight: spacing.xs,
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
