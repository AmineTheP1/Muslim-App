import React from 'react';
import { Text, StyleSheet, TouchableOpacity, View } from 'react-native';
import Screen from '../components/Screen';
import { colors, typography, spacing } from '../styles/theme';

const HomeScreen = ({ navigation }) => {
    return (
        <Screen style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.greeting}>السلام عليكم</Text>
                <Text style={styles.title}>Muslim App</Text>
            </View>

            <View style={styles.menu}>
                <TouchableOpacity
                    style={[styles.card, { marginTop: spacing.m }]}
                    onPress={() => navigation.navigate('QuranList')}
                >
                    <Text style={styles.cardTitle}>Al-Quran</Text>
                    <Text style={styles.cardSubtitle}>Read the Holy Quran</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.card}
                    onPress={() => navigation.navigate('PrayerTimes')}
                >
                    <Text style={styles.cardTitle}>Prayer Times</Text>
                    <Text style={styles.cardSubtitle}>View daily prayer schedule</Text>
                </TouchableOpacity>

            </View>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: spacing.m,
    },
    header: {
        marginTop: spacing.xl,
        marginBottom: spacing.xxl,
    },
    greeting: {
        fontSize: typography.fontSize.l,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    title: {
        fontSize: typography.fontSize.xxl,
        color: colors.primary,
        fontWeight: 'bold',
    },
    menu: {
        flex: 1,
    },
    card: {
        backgroundColor: colors.surface,
        padding: spacing.l,
        borderRadius: spacing.m,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardTitle: {
        fontSize: typography.fontSize.xl,
        color: colors.text,
        fontWeight: 'bold',
        marginBottom: spacing.xs,
    },
    cardSubtitle: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
    },
});

export default HomeScreen;
