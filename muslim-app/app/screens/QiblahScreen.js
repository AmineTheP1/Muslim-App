import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Screen from '../components/Screen';
import QiblahCompass from '../components/QiblahCompass';
import { colors, spacing, typography } from '../styles/theme';

const QiblahScreen = () => {
    return (
        <Screen style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <QiblahCompass />
                <View style={styles.instructions}>
                    <Text style={styles.instructionsTitle}>For a reliable reading</Text>
                    <Text style={styles.instructionsText}>
                        Hold the phone flat and keep it away from metal, magnets, speakers, and electronics.
                        If calibration is low, move the phone in a figure-eight.
                    </Text>
                    <Text style={styles.offlineText}>
                        اتجاه القبلة يُحسب محليًا ولا يرسل التطبيق إحداثياتك إلى خادم أو خدمة خرائط.
                        قد يعتمد طلب الموقع الاختياري على خدمات الموقع في نظام جهازك.
                    </Text>
                </View>
            </ScrollView>
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.backgroundAlt,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: spacing.m,
    },
    instructions: {
        paddingHorizontal: spacing.s,
    },
    instructionsTitle: {
        color: colors.text,
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
        marginBottom: spacing.s,
    },
    instructionsText: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.s,
        lineHeight: 21,
    },
    offlineText: {
        color: colors.primary,
        fontSize: typography.fontSize.xs,
        lineHeight: 18,
        marginTop: spacing.m,
    },
});

export default QiblahScreen;
