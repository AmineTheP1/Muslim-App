import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './app/navigation/AppNavigator';
import { getSurahs } from './app/services/QuranService';
import HabousSync from './app/services/HabousSync';
import { colors, spacing, typography } from './app/styles/theme';

export default function App() {
  const [databaseStatus, setDatabaseStatus] = useState('loading');

  const initialize = useCallback(async () => {
    setDatabaseStatus('loading');

    try {
      await getSurahs();
      setDatabaseStatus('ready');
    } catch (error) {
      setDatabaseStatus('error');
    }
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => HabousSync.start(), []);

  return (
    <SafeAreaProvider>
      {databaseStatus === 'ready' ? (
        <AppNavigator />
      ) : (
        <>
          <View style={styles.startup}>
            {databaseStatus === 'loading' ? (
              <>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.startupTitle}>جاري تجهيز القرآن الكريم</Text>
                <Text style={styles.startupSubtitle}>
                  يتم تحميل النسخة المحفوظة على جهازك
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.startupTitle}>تعذر فتح القرآن الكريم</Text>
                <Text style={styles.startupSubtitle}>
                  لم يتم تغيير بياناتك. حاول فتح قاعدة البيانات المحلية مرة أخرى.
                </Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.retryButton}
                  onPress={initialize}
                >
                  <Text style={styles.retryText}>إعادة المحاولة</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
          <StatusBar style="dark" />
        </>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  startup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.backgroundAlt,
  },
  startupTitle: {
    marginTop: spacing.m,
    color: colors.primaryDark,
    fontSize: typography.fontSize.l,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  startupSubtitle: {
    marginTop: spacing.s,
    color: colors.textSecondary,
    fontSize: typography.fontSize.s,
    lineHeight: 22,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderRadius: spacing.m,
    backgroundColor: colors.primary,
  },
  retryText: {
    color: colors.white,
    fontSize: typography.fontSize.m,
    fontWeight: 'bold',
  },
});
