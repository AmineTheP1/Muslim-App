jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { migrateBundledLocation } from '../app/data/cities';
import PrayerService from '../app/services/PrayerService';
import StorageService from '../app/services/StorageService';

const LOCATION_KEY = '@prayer_location';
const BOOKMARKS_KEY = '@quran_bookmarks';

describe('local prayer calculations and storage migrations', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test('uses the bundled timezone when migrating an old saved city', async () => {
    const legacyMecca = {
      city: 'Mecca',
      country: 'Saudi Arabia',
      latitude: 21.4225,
      longitude: 39.8262,
    };
    await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(legacyMecca));

    const migrated = await StorageService.getLocation();

    expect(migrated.timezone).toBe('Asia/Riyadh');
    expect(JSON.parse(await AsyncStorage.getItem(LOCATION_KEY)).timezone)
      .toBe('Asia/Riyadh');
    expect(migrateBundledLocation(migrated)).toBe(migrated);
  });

  test('does not overwrite corrupt bookmark storage', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    await AsyncStorage.setItem(BOOKMARKS_KEY, '{not valid JSON');
    AsyncStorage.setItem.mockClear();

    try {
      await expect(StorageService.addBookmark({
        number: 1,
        surahNumber: 1,
        numberInSurah: 1,
      })).rejects.toThrow();

      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  test('serializes simultaneous bookmark additions', async () => {
    await Promise.all([
      StorageService.addBookmark({
        number: 1,
        surahNumber: 1,
        numberInSurah: 1,
      }),
      StorageService.addBookmark({
        number: 8,
        surahNumber: 2,
        numberInSurah: 1,
      }),
    ]);

    const stored = JSON.parse(await AsyncStorage.getItem(BOOKMARKS_KEY));
    expect(stored.map(({ number }) => number).sort((a, b) => a - b))
      .toEqual([1, 8]);
  });

  test('applies the selected Asr school and returns valid local calculations', () => {
    const date = new Date('2026-07-24T12:00:00.000Z');
    const standard = PrayerService.calculatePrayerTimes(
      33.5731,
      -7.5898,
      date,
      'MWL',
      'Standard',
      'Africa/Casablanca'
    );
    const hanafi = PrayerService.calculatePrayerTimes(
      33.5731,
      -7.5898,
      date,
      'MWL',
      'Hanafi',
      'Africa/Casablanca'
    );

    for (const prayer of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      expect(standard[prayer]).toBeInstanceOf(Date);
      expect(Number.isNaN(standard[prayer].getTime())).toBe(false);
    }
    expect(hanafi.asr.getTime()).toBeGreaterThan(standard.asr.getTime());
  });

  test('rolls the next prayer over to tomorrow after Isha', () => {
    const date = new Date('2026-07-24T12:00:00.000Z');
    const times = PrayerService.calculatePrayerTimes(
      33.5731,
      -7.5898,
      date,
      'MWL',
      'Standard',
      'Africa/Casablanca'
    );
    const afterIsha = new Date(times.isha.getTime() + 60_000);
    const next = PrayerService.getNextPrayer(
      33.5731,
      -7.5898,
      afterIsha,
      'MWL',
      'Standard',
      'Africa/Casablanca'
    );

    expect(next.name).toBe('fajr');
    expect(next.time.getTime()).toBeGreaterThan(afterIsha.getTime());
  });
});
