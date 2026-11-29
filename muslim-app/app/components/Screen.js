import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../styles/theme';

const Screen = ({
    children,
    style,
    edges = ['left', 'right', 'bottom'],
    statusBarStyle = 'light',
}) => {
    return (
        <SafeAreaView style={[styles.screen, style]} edges={edges}>
            <StatusBar style={statusBarStyle} />
            <View style={styles.view}>
                {children}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    view: {
        flex: 1,
        ...Platform.select({
            web: { minHeight: 0, width: '100%', maxWidth: 1000, alignSelf: 'center' },
        }),
    },
});

export default Screen;
