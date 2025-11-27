import React from 'react';
import { SafeAreaView, StyleSheet, View, StatusBar, Platform } from 'react-native';
import { colors } from '../styles/theme';

const Screen = ({ children, style, backgroundColor = colors.background }) => {
    return (
        <SafeAreaView style={[styles.screen, { backgroundColor }]}>
            <StatusBar barStyle="dark-content" backgroundColor={backgroundColor} />
            <View style={[styles.view, style]}>
                {children}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    view: {
        flex: 1,
    },
});

export default Screen;
