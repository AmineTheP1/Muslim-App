import React, { memo, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing, typography } from '../styles/theme';

const LABELS = ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

function HabousDateBrowser({ city, days }) {
    const dates = useMemo(() => Object.keys(days || {}).sort(), [days]);
    const [selectedDate, setSelectedDate] = useState(null);
    const index = selectedDate === null ? -1 : dates.indexOf(selectedDate);
    if (!dates.length) return null;

    const toggleOpen = () => {
        if (index !== -1) {
            setSelectedDate(null);
            return;
        }
        const today = new Date().toISOString().slice(0, 10);
        const position = dates.findIndex(date => date >= today);
        setSelectedDate(dates[position < 0 ? dates.length - 1 : position]);
    };

    return (
        <View style={styles.card}>
            <TouchableOpacity accessibilityRole="button" onPress={toggleOpen}
                accessibilityState={{ expanded: index !== -1 }} style={styles.button}>
                <Text style={styles.action}>{index === -1 ? 'Browse Habous dates' : 'Close Habous dates'}</Text>
            </TouchableOpacity>
            {index !== -1 && (
                <View style={styles.details}>
                    <Text accessibilityRole="header" style={styles.title}>{city} · Habous timetable (GMT)</Text>
                    <Text style={styles.coverage}>{dates[0]} – {dates[dates.length - 1]}</Text>
                    <View style={styles.nav}>
                        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Previous published date"
                            disabled={index === 0} accessibilityState={{ disabled: index === 0 }}
                            onPress={() => setSelectedDate(dates[index - 1])} style={styles.button}>
                            <Text style={[styles.action, index === 0 && styles.disabled]}>‹ Previous</Text>
                        </TouchableOpacity>
                        <Text accessibilityLiveRegion="polite" style={styles.title}>{dates[index]}</Text>
                        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Next published date"
                            disabled={index === dates.length - 1} accessibilityState={{ disabled: index === dates.length - 1 }}
                            onPress={() => setSelectedDate(dates[index + 1])} style={styles.button}>
                            <Text style={[styles.action, index === dates.length - 1 && styles.disabled]}>Next ›</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.times}>
                        {days[dates[index]].map((time, i) => (
                            <View key={LABELS[i]} style={styles.time}>
                                <Text style={styles.coverage}>{LABELS[i]}</Text>
                                <Text style={styles.title}>{time}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: colors.white, borderRadius: spacing.m, marginHorizontal: spacing.m, marginBottom: spacing.m },
    button: { minHeight: 44, paddingHorizontal: spacing.s, alignItems: 'center', justifyContent: 'center' },
    action: { color: colors.primary, fontWeight: 'bold', fontSize: typography.fontSize.s },
    disabled: { color: colors.textSecondary, fontWeight: 'normal' },
    details: { borderTopWidth: 1, borderTopColor: colors.border, padding: spacing.s, gap: spacing.xs },
    title: { color: colors.primaryDark, textAlign: 'center', fontWeight: 'bold' },
    coverage: { color: colors.textSecondary, textAlign: 'center' },
    nav: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' },
    times: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.s },
    time: { minWidth: 65, flexGrow: 1, borderRadius: spacing.s, backgroundColor: colors.secondary, padding: spacing.s },
});

export default memo(HabousDateBrowser);
