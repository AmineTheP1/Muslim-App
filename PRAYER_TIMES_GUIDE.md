# Prayer Times Implementation Guide

## Overview

This guide provides step-by-step implementation details with code samples for adding Prayer Times to the Muslim App.

## Table of Contents

1. [Dependencies Installation](#dependencies-installation)
2. [Prayer Time Calculations](#prayer-time-calculations)
3. [Location Services](#location-services)
4. [Notification System](#notification-system)
5. [UI Components](#ui-components)
6. [Data Storage](#data-storage)
7. [Integration](#integration)

---

## 1. Dependencies Installation

### Install Required Packages

```bash
# Core prayer time calculation
npm install adhan

# Location services
npx expo install expo-location

# Notifications
npx expo install expo-notifications

# Data persistence
npm install @react-native-async-storage/async-storage

# Hijri calendar
npm install hijri-date
```

### Update app.json

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow $(PRODUCT_NAME) to access your location for accurate prayer times."
        }
      ],
      [
        "expo-notifications",
        {
          "sounds": ["./assets/sounds/adhan.mp3"]
        }
      ]
    ]
  }
}
```

---

## 2. Prayer Time Calculations

### PrayerService.js - Core Calculation Service

```javascript
import { Coordinates, CalculationMethod, PrayerTimes, Prayer, Qibla } from 'adhan';
import HijriDate from 'hijri-date';

class PrayerService {
  // Available calculation methods
  static METHODS = {
    MWL: 'MuslimWorldLeague',
    ISNA: 'NorthAmerica',
    EGYPT: 'Egyptian',
    MAKKAH: 'UmmAlQura',
    KARACHI: 'Karachi',
    DUBAI: 'Dubai',
    KUWAIT: 'Kuwait',
    QATAR: 'Qatar',
    SINGAPORE: 'Singapore',
    TEHRAN: 'Tehran',
    TURKEY: 'Turkey',
  };

  /**
   * Calculate prayer times for a location
   * @param {number} latitude
   * @param {number} longitude
   * @param {Date} date
   * @param {string} methodName - One of METHODS keys
   * @param {string} asrMethod - 'Standard' or 'Hanafi'
   * @returns {Object} Prayer times object
   */
  static calculatePrayerTimes(latitude, longitude, date = new Date(), methodName = 'ISNA', asrMethod = 'Standard') {
    const coordinates = new Coordinates(latitude, longitude);
    const params = CalculationMethod[this.METHODS[methodName]]();
    
    // Set Asr calculation method
    if (asrMethod === 'Hanafi') {
      params.madhab = 'Hanafi';
    }
    
    const prayerTimes = new PrayerTimes(coordinates, date, params);
    
    return {
      fajr: prayerTimes.fajr,
      sunrise: prayerTimes.sunrise,
      dhuhr: prayerTimes.dhuhr,
      asr: prayerTimes.asr,
      maghrib: prayerTimes.maghrib,
      isha: prayerTimes.isha,
      qibla: Qibla(coordinates),
    };
  }

  /**
   * Get current prayer name
   */
  static getCurrentPrayer(latitude, longitude) {
    const coordinates = new Coordinates(latitude, longitude);
    const params = CalculationMethod.NorthAmerica();
    const prayerTimes = new PrayerTimes(coordinates, new Date(), params);
    
    return prayerTimes.currentPrayer();
  }

  /**
   * Get next prayer name and time
   */
  static getNextPrayer(latitude, longitude) {
    const coordinates = new Coordinates(latitude, longitude);
    const params = CalculationMethod.NorthAmerica();
    const prayerTimes = new PrayerTimes(coordinates, new Date(), params);
    
    return {
      name: prayerTimes.nextPrayer(),
      time: prayerTimes.timeForPrayer(prayerTimes.nextPrayer()),
    };
  }

  /**
   * Calculate time remaining until next prayer
   */
  static getTimeUntilNextPrayer(nextPrayerTime) {
    const now = new Date();
    const diff = nextPrayerTime - now;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return { hours, minutes, seconds, totalMilliseconds: diff };
  }

  /**
   * Get Hijri date
   */
  static getHijriDate(date = new Date()) {
    const hijri = new HijriDate(date);
    return {
      day: hijri.getDate(),
      month: hijri.getMonth() + 1,
      year: hijri.getFullYear(),
      monthName: this.getHijriMonthName(hijri.getMonth()),
      formatted: `${hijri.getDate()} ${this.getHijriMonthName(hijri.getMonth())} ${hijri.getFullYear()} AH`,
    };
  }

  static getHijriMonthName(month) {
    const months = [
      'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
      'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
      'Ramadan', 'Shawwal', 'Dhul-Qadah', 'Dhul-Hijjah'
    ];
    return months[month];
  }

  /**
   * Format time for display
   */
  static formatTime(date, use24Hour = false) {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    
    if (use24Hour) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
    
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  }
}

export default PrayerService;
```

---

## 3. Location Services

### LocationService.js - GPS and Permissions

```javascript
import * as Location from 'expo-location';

class LocationService {
  /**
   * Request location permissions
   */
  static async requestPermissions() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  }

  /**
   * Get current location coordinates
   */
  static async getCurrentLocation() {
    try {
      const hasPermission = await this.requestPermissions();
      
      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      throw error;
    }
  }

  /**
   * Reverse geocode to get city name
   */
  static async getCityFromCoordinates(latitude, longitude) {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (results && results.length > 0) {
        const location = results[0];
        return {
          city: location.city || location.subregion || 'Unknown',
          country: location.country || 'Unknown',
          region: location.region,
          timezone: location.timezone,
        };
      }

      return null;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return null;
    }
  }

  /**
   * Get complete location info (coordinates + city)
   */
  static async getCompleteLocation() {
    try {
      const coords = await this.getCurrentLocation();
      const cityInfo = await this.getCityFromCoordinates(coords.latitude, coords.longitude);

      return {
        ...coords,
        ...cityInfo,
      };
    } catch (error) {
      console.error('Error getting complete location:', error);
      throw error;
    }
  }
}

export default LocationService;
```

---

## 4. Notification System

### NotificationService.js - Local Push Notifications

```javascript
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import PrayerService from './PrayerService';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  /**
   * Request notification permissions
   */
  static async requestPermissions() {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  /**
   * Schedule notification for a specific prayer time
   */
  static async schedulePrayerNotification(prayerName, prayerTime, offsetMinutes = 0) {
    try {
      const hasPermission = await this.requestPermissions();
      
      if (!hasPermission) {
        console.log('Notification permission denied');
        return null;
      }

      // Calculate trigger time with offset
      const triggerTime = new Date(prayerTime);
      triggerTime.setMinutes(triggerTime.getMinutes() + offsetMinutes);

      // Don't schedule if time has passed
      if (triggerTime < new Date()) {
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `${prayerName} Prayer Time`,
          body: `It's time for ${prayerName} prayer`,
          sound: 'default', // or custom sound file
          priority: Notifications.AndroidNotificationPriority.HIGH,
          vibrate: [0, 250, 250, 250],
        },
        trigger: {
          date: triggerTime,
        },
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  /**
   * Schedule all daily prayer notifications
   */
  static async scheduleAllPrayerNotifications(prayerTimes, preferences = {}) {
    try {
      // Cancel all existing notifications first
      await this.cancelAllNotifications();

      const notificationIds = {};
      const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

      for (const prayer of prayers) {
        // Check if notifications are enabled for this prayer
        if (preferences[`${prayer}Enabled`] !== false) {
          const offset = preferences[`${prayer}Offset`] || 0;
          const id = await this.schedulePrayerNotification(
            prayer.charAt(0).toUpperCase() + prayer.slice(1),
            prayerTimes[prayer],
            offset
          );
          
          if (id) {
            notificationIds[prayer] = id;
          }
        }
      }

      console.log('Scheduled notifications:', notificationIds);
      return notificationIds;
    } catch (error) {
      console.error('Error scheduling all notifications:', error);
      return {};
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  static async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  }

  /**
   * Cancel specific notification
   */
  static async cancelNotification(notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  /**
   * Get all scheduled notifications
   */
  static async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }
}

export default NotificationService;
```

---

## 5. UI Components

### PrayerTimesScreen.js - Main Display

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography } from '../styles/theme';
import PrayerService from '../services/PrayerService';
import LocationService from '../services/LocationService';
import NotificationService from '../services/NotificationService';
import StorageService from '../services/StorageService';

const PrayerTimesScreen = ({ navigation }) => {
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [location, setLocation] = useState(null);
  const [hijriDate, setHijriDate] = useState(null);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPrayerTimes();
    
    // Update countdown every second
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadPrayerTimes = async () => {
    try {
      setLoading(true);
      
      // Try to get saved location first
      let savedLocation = await StorageService.getLocation();
      
      if (!savedLocation) {
        // Get current location
        savedLocation = await LocationService.getCompleteLocation();
        await StorageService.saveLocation(savedLocation);
      }

      setLocation(savedLocation);

      // Calculate prayer times
      const times = PrayerService.calculatePrayerTimes(
        savedLocation.latitude,
        savedLocation.longitude
      );
      setPrayerTimes(times);

      // Get Hijri date
      const hijri = PrayerService.getHijriDate();
      setHijriDate(hijri);

      // Get next prayer
      const next = PrayerService.getNextPrayer(
        savedLocation.latitude,
        savedLocation.longitude
      );
      setNextPrayer(next);

      // Schedule notifications
      const preferences = await StorageService.getNotificationPreferences();
      await NotificationService.scheduleAllPrayerNotifications(times, preferences);

    } catch (error) {
      console.error('Error loading prayer times:', error);
      // Show manual city selection if location fails
      navigation.navigate('CitySelection');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updateCountdown = () => {
    if (nextPrayer && nextPrayer.time) {
      const remaining = PrayerService.getTimeUntilNextPrayer(nextPrayer.time);
      setTimeRemaining(remaining);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPrayerTimes();
  };

  const renderPrayerTime = (name, time, isNext = false) => (
    <View style={[styles.prayerRow, isNext && styles.nextPrayerRow]}>
      <Text style={[styles.prayerName, isNext && styles.nextPrayerText]}>{name}</Text>
      <Text style={[styles.prayerTime, isNext && styles.nextPrayerText]}>
        {PrayerService.formatTime(time)}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Text style={styles.loadingText}>Loading prayer times...</Text>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Location Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.cityName}>{location?.city}</Text>
            <Text style={styles.countryName}>{location?.country}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('CitySelection')}>
            <Text style={styles.changeButton}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Hijri Date */}
        {hijriDate && (
          <View style={styles.dateCard}>
            <Text style={styles.hijriDate}>{hijriDate.formatted}</Text>
            <Text style={styles.gregorianDate}>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
          </View>
        )}

        {/* Next Prayer Countdown */}
        {nextPrayer && timeRemaining && timeRemaining.totalMilliseconds > 0 && (
          <View style={styles.countdownCard}>
            <Text style={styles.countdownLabel}>Next Prayer: {nextPrayer.name}</Text>
            <Text style={styles.countdownTime}>
              {String(timeRemaining.hours).padStart(2, '0')}:
              {String(timeRemaining.minutes).padStart(2, '0')}:
              {String(timeRemaining.seconds).padStart(2, '0')}
            </Text>
          </View>
        )}

        {/* Prayer Times List */}
        {prayerTimes && (
          <View style={styles.timesCard}>
            {renderPrayerTime('Fajr', prayerTimes.fajr, nextPrayer?.name === 'fajr')}
            {renderPrayerTime('Sunrise', prayerTimes.sunrise)}
            {renderPrayerTime('Dhuhr', prayerTimes.dhuhr, nextPrayer?.name === 'dhuhr')}
            {renderPrayerTime('Asr', prayerTimes.asr, nextPrayer?.name === 'asr')}
            {renderPrayerTime('Maghrib', prayerTimes.maghrib, nextPrayer?.name === 'maghrib')}
            {renderPrayerTime('Isha', prayerTimes.isha, nextPrayer?.name === 'isha')}
          </View>
        )}

        {/* Settings Button */}
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate('PrayerSettings')}
        >
          <Text style={styles.settingsButtonText}>Prayer Settings</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: typography.fontSize.m,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.m,
    backgroundColor: colors.primary,
  },
  cityName: {
    fontSize: typography.fontSize.xl,
    fontWeight: 'bold',
    color: colors.white,
  },
  countryName: {
    fontSize: typography.fontSize.s,
    color: colors.white,
    opacity: 0.8,
  },
  changeButton: {
    color: colors.white,
    fontSize: typography.fontSize.m,
    textDecorationLine: 'underline',
  },
  dateCard: {
    backgroundColor: colors.secondary,
    padding: spacing.m,
    margin: spacing.m,
    borderRadius: spacing.s,
    alignItems: 'center',
  },
  hijriDate: {
    fontSize: typography.fontSize.l,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  gregorianDate: {
    fontSize: typography.fontSize.s,
    color: colors.textSecondary,
  },
  countdownCard: {
    backgroundColor: colors.primary,
    padding: spacing.l,
    margin: spacing.m,
    borderRadius: spacing.m,
    alignItems: 'center',
  },
  countdownLabel: {
    fontSize: typography.fontSize.m,
    color: colors.white,
    marginBottom: spacing.s,
  },
  countdownTime: {
    fontSize: typography.fontSize.xxl,
    fontWeight: 'bold',
    color: colors.white,
    fontFamily: 'monospace',
  },
  timesCard: {
    backgroundColor: colors.white,
    margin: spacing.m,
    borderRadius: spacing.m,
    padding: spacing.m,
  },
  prayerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  nextPrayerRow: {
    backgroundColor: colors.secondary,
    marginHorizontal: -spacing.m,
    paddingHorizontal: spacing.m,
    borderRadius: spacing.s,
  },
  prayerName: {
    fontSize: typography.fontSize.m,
    color: colors.text,
    fontWeight: '500',
  },
  prayerTime: {
    fontSize: typography.fontSize.m,
    color: colors.text,
  },
  nextPrayerText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  settingsButton: {
    backgroundColor: colors.surface,
    padding: spacing.m,
    margin: spacing.m,
    borderRadius: spacing.m,
    alignItems: 'center',
  },
  settingsButtonText: {
    color: colors.primary,
    fontSize: typography.fontSize.m,
    fontWeight: 'bold',
  },
});

export default PrayerTimesScreen;
```

---

## 6. Data Storage

### StorageService.js - AsyncStorage Wrapper

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  LOCATION: '@prayer_location',
  CALCULATION_METHOD: '@calculation_method',
  ASR_METHOD: '@asr_method',
  NOTIFICATION_PREFS: '@notification_prefs',
  SELECTED_CITY: '@selected_city',
};

class StorageService {
  /**
   * Save location
   */
  static async saveLocation(location) {
    try {
      await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(location));
    } catch (error) {
      console.error('Error saving location:', error);
    }
  }

  /**
   * Get saved location
   */
  static async getLocation() {
    try {
      const data = await AsyncStorage.getItem(KEYS.LOCATION);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  /**
   * Save calculation method
   */
  static async saveCalculationMethod(method) {
    try {
      await AsyncStorage.setItem(KEYS.CALCULATION_METHOD, method);
    } catch (error) {
      console.error('Error saving calculation method:', error);
    }
  }

  /**
   * Get calculation method
   */
  static async getCalculationMethod() {
    try {
      const method = await AsyncStorage.getItem(KEYS.CALCULATION_METHOD);
      return method || 'ISNA'; // Default to ISNA
    } catch (error) {
      console.error('Error getting calculation method:', error);
      return 'ISNA';
    }
  }

  /**
   * Save notification preferences
   */
  static async saveNotificationPreferences(prefs) {
    try {
      await AsyncStorage.setItem(KEYS.NOTIFICATION_PREFS, JSON.stringify(prefs));
    } catch (error) {
      console.error('Error saving notification preferences:', error);
    }
  }

  /**
   * Get notification preferences
   */
  static async getNotificationPreferences() {
    try {
      const data = await AsyncStorage.getItem(KEYS.NOTIFICATION_PREFS);
      return data ? JSON.parse(data) : {
        fajrEnabled: true,
        dhuhrEnabled: true,
        asrEnabled: true,
        maghribEnabled: true,
        ishaEnabled: true,
        fajrOffset: 0,
        dhuhrOffset: 0,
        asrOffset: 0,
        maghribOffset: 0,
        ishaOffset: 0,
      };
    } catch (error) {
      console.error('Error getting notification preferences:', error);
      return {};
    }
  }

  /**
   * Clear all data
   */
  static async clearAll() {
    try {
      await AsyncStorage.multiRemove(Object.values(KEYS));
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
}

export default StorageService;
```

---

## 7. Integration

### Update AppNavigator.js

```javascript
import PrayerTimesScreen from '../screens/PrayerTimesScreen';
import CitySelectionScreen from '../screens/CitySelectionScreen';
import PrayerSettingsScreen from '../screens/PrayerSettingsScreen';

// Add to Stack.Navigator
<Stack.Screen 
  name="PrayerTimes" 
  component={PrayerTimesScreen}
  options={{ title: 'Prayer Times' }}
/>
<Stack.Screen 
  name="CitySelection" 
  component={CitySelectionScreen}
  options={{ title: 'Select City' }}
/>
<Stack.Screen 
  name="PrayerSettings" 
  component={PrayerSettingsScreen}
  options={{ title: 'Prayer Settings' }}
/>
```

### Update HomeScreen.js

```javascript
// Add Prayer Times card
<TouchableOpacity
  style={styles.card}
  onPress={() => navigation.navigate('PrayerTimes')}
>
  <Text style={styles.cardTitle}>Prayer Times</Text>
  <Text style={styles.cardSubtitle}>View daily prayer schedule</Text>
</TouchableOpacity>
```

---

## Testing

### Test Prayer Calculations

```javascript
// Test in a component or console
import PrayerService from './services/PrayerService';

// New York coordinates
const times = PrayerService.calculatePrayerTimes(40.7128, -74.0060);
console.log('Prayer Times:', times);

// Hijri date
const hijri = PrayerService.getHijriDate();
console.log('Hijri Date:', hijri.formatted);
```

### Test Notifications

```javascript
import NotificationService from './services/NotificationService';

// Schedule test notification in 10 seconds
const testTime = new Date();
testTime.setSeconds(testTime.getSeconds() + 10);

NotificationService.schedulePrayerNotification('Test', testTime);
```

---

## Next Steps

1. Install all dependencies
2. Create service files
3. Create screen components
4. Update navigation
5. Test on physical device (location and notifications require real device)
6. Add cities.json data
7. Implement CitySelectionScreen
8. Implement PrayerSettingsScreen

This implementation provides a solid foundation for a full-featured prayer times module!
