import React from 'react';
import { View, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import QiblahCompass from '../components/QiblahCompass';
import { colors, spacing } from '../styles/theme';

const QiblahScreen = () => {
    return (
        <Screen style={styles.container}>
            <View style={styles.content}>
                <QiblahCompass />
            </View>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.backgroundAlt,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: spacing.m,
    },
});

export default QiblahScreen;
