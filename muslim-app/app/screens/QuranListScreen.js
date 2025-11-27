import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing } from '../styles/theme';

const QuranListScreen = () => {
    return (
        <Screen style={styles.container}>
            <Text style={styles.text}>Quran List (Coming Soon)</Text>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.m,
    },
    text: {
        color: colors.textSecondary,
    },
});

export default QuranListScreen;
