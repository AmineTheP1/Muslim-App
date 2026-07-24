import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration, Switch, ActivityIndicator } from 'react-native';
import Screen from '../components/Screen';
import { colors, typography, spacing, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';

const TasbihScreen = () => {
    const [count, setCount] = useState(0);
    const [target, setTarget] = useState(33);
    const [isVibrationEnabled, setIsVibrationEnabled] = useState(true);
    const [loading, setLoading] = useState(true);
    const [storageError, setStorageError] = useState(null);
    const persistenceReadyRef = useRef(false);
    const mountedRef = useRef(true);
    const saveQueueRef = useRef(Promise.resolve());

    useEffect(() => {
        let active = true;
        mountedRef.current = true;

        const loadState = async () => {
            try {
                const state = await StorageService.getTasbihState();
                if (active) {
                    setCount(state.count);
                    setTarget(state.target);
                    setIsVibrationEnabled(state.isVibrationEnabled);
                    persistenceReadyRef.current = true;
                }
            } catch (error) {
                console.error('Error loading Tasbih state:', error);
                if (active) {
                    setStorageError('The saved counter could not be loaded. Changes will not be stored in this session.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadState();
        return () => {
            active = false;
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!persistenceReadyRef.current || loading) {
            return;
        }

        const snapshot = {
            count,
            target,
            isVibrationEnabled
        };

        // Serialize writes so rapid taps can never leave an older count stored
        // after a newer one. StorageService encodes Infinity as "unlimited".
        saveQueueRef.current = saveQueueRef.current
            .catch(() => undefined)
            .then(async () => {
                try {
                    await StorageService.saveTasbihState(snapshot);
                    if (mountedRef.current) {
                        setStorageError(null);
                    }
                } catch (error) {
                    console.error('Error saving Tasbih state:', error);
                    if (mountedRef.current) {
                        setStorageError('The counter changed, but it could not be saved on this device.');
                    }
                }
            });
    }, [count, target, isVibrationEnabled, loading]);

    const handleIncrement = () => {
        setCount(currentCount => {
            if (target !== Infinity && currentCount >= target) {
                if (isVibrationEnabled) Vibration.vibrate(50);
                return 0;
            }

            const nextCount = currentCount + 1;
            if (isVibrationEnabled) {
                Vibration.vibrate(target !== Infinity && nextCount === target ? 200 : 10);
            }
            return nextCount;
        });
    };

    const handleReset = () => {
        setCount(0);
        if (isVibrationEnabled) Vibration.vibrate(50);
    };

    const toggleTarget = () => {
        setTarget(currentTarget => {
            if (currentTarget === 33) return 100;
            if (currentTarget === 100) return Infinity;
            return 33;
        });
    };

    if (loading) {
        return (
            <Screen style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>Loading counter…</Text>
                </View>
            </Screen>
        );
    }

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
                            accessibilityLabel="Vibration"
                        />
                    </View>
                    <TouchableOpacity
                        onPress={toggleTarget}
                        style={styles.targetButton}
                        accessibilityRole="button"
                        accessibilityLabel={`Counter target ${target === Infinity ? 'unlimited' : target}. Change target`}
                    >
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
                accessibilityRole="button"
                accessibilityLabel={`Tasbih count ${count}. Tap to add one`}
            >
                <View style={styles.circle}>
                    <Text style={styles.countText}>{count}</Text>
                    <Text style={styles.tapText}>اضغط لزيادة العد</Text>
                </View>
            </TouchableOpacity>

            <View style={styles.controls}>
                {storageError && <Text style={styles.storageError}>{storageError}</Text>}
                <TouchableOpacity
                    style={styles.resetButton}
                    onPress={handleReset}
                    accessibilityRole="button"
                    accessibilityLabel="Reset Tasbih count"
                >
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
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.m,
        marginTop: spacing.m,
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
    storageError: {
        color: colors.error,
        fontSize: typography.fontSize.s,
        lineHeight: 20,
        marginBottom: spacing.m,
        textAlign: 'center',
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
