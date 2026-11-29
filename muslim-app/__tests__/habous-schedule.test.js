import PrayerService from '../app/services/PrayerService';
import habous from '../app/data/habousTimes.json';
import { MAJOR_CITIES } from '../app/data/cities';

const moroccanCities = MAJOR_CITIES.filter(location => location.country === 'Morocco');
const casablanca = moroccanCities.find(location => location.city === 'Casablanca');
const columns = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

test('Casablanca shows the November 29 Habous clock times even on phones with old timezone rules', () => {
    const schedule = PrayerService.getSchedule(casablanca, new Date('2026-11-29T07:30:00Z'), 'ISNA', 'Hanafi');
    expect(schedule.source).toBe('habous');
    expect(columns.map(key => PrayerService.formatTime(schedule.times[key], true, schedule.timeZone)))
        .toEqual(['05:42', '07:11', '12:24', '15:04', '17:27', '18:45']);
    expect(schedule.next.name).toBe('dhuhr');
    expect(schedule.next.time).toEqual(schedule.times.dhuhr);
});

test('every listed Moroccan city uses its own official row; GPS and other places calculate locally', () => {
    const now = new Date('2026-11-29T12:00:00Z');
    for (const city of moroccanCities) {
        const schedule = PrayerService.getSchedule(city, now);
        expect(schedule.source).toBe('habous');
        expect(schedule.times.fajr.toISOString().slice(11, 16)).toBe(habous.cities[city.city].days['2026-11-29'][0]);
    }
    for (const location of [
        MAJOR_CITIES.find(city => city.city === 'Mecca'),
        { ...casablanca, city: 'Current location', country: 'Device GPS' },
    ]) {
        const schedule = PrayerService.getSchedule(location, now);
        expect(schedule.source).toBe('calculated');
        expect(schedule.next.time.getTime()).toBeGreaterThan(now.getTime());
    }
});

test('a downloaded month supplies both tomorrow’s Fajr and the following day’s live times', () => {
    const day = '2026-12-01';
    const row = ['05:44', '07:14', '12:25', '15:03', '17:26', '18:46'];
    const saved = {
        ...habous,
        cities: {
            ...habous.cities,
            Casablanca: { days: { ...habous.cities.Casablanca.days, [day]: row } },
        },
    };
    const eve = PrayerService.getSchedule(casablanca, new Date('2026-11-30T23:00:00Z'), 'MWL', 'Standard', saved);
    expect(eve.next).toEqual({ name: 'fajr', time: new Date(day + 'T05:44:00Z'), tomorrow: true, source: 'habous' });
    const morning = PrayerService.getSchedule(casablanca, new Date(day + 'T10:00:00Z'), 'MWL', 'Standard', saved);
    expect(morning.source).toBe('habous');
    expect(morning.next.time.toISOString()).toBe(day + 'T12:25:00.000Z');
});

test('after Isha, resolves tomorrow independently, also at the end of published coverage', () => {
    const late = PrayerService.getSchedule(casablanca, new Date('2026-11-28T23:30:00Z'));
    expect(late.times.fajr.toISOString().slice(0, 10)).toBe('2026-11-28');
    expect(late.next).toEqual({ tomorrow: true, source: 'habous', name: 'fajr', time: new Date('2026-11-29T05:42:00Z') });

    const lastDay = Object.keys(habous.cities.Casablanca.days).sort().pop();
    const boundary = PrayerService.getSchedule(casablanca, new Date(lastDay + 'T23:30:00Z'));
    const nextDay = new Date(lastDay + 'T12:00:00Z');
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const future = PrayerService.getSchedule(casablanca, nextDay);
    expect(boundary.source).toBe('habous');
    expect(future.source).toBe('calculated');
    expect(boundary.next).toEqual({ tomorrow: true, source: 'calculated', name: 'fajr', time: future.times.fajr });
});

test('Casablanca estimated times calibrated on October stay within one minute of November 2026 Habous rows', () => {
    const november = Object.entries(habous.cities.Casablanca.days).filter(([day]) => day.startsWith('2026-11-'));
    expect(november).toHaveLength(30);
    for (const [day, published] of november) {
        const times = PrayerService.calculatePrayerTimes(
            casablanca.latitude, casablanca.longitude, new Date(day + 'T12:00:00Z'), 'MOROCCO', 'Standard', 'UTC'
        );
        columns.forEach((key, i) => {
            expect(Math.abs(times[key] - Date.parse(day + 'T' + published[i] + ':00Z'))).toBeLessThanOrEqual(60_000);
        });
    }
});
