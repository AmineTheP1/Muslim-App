// Bundled coordinates and IANA timezones keep city selection fully offline.
export const MAJOR_CITIES = [
    { city: 'Casablanca', country: 'Morocco', latitude: 33.5731, longitude: -7.5898, timezone: 'Africa/Casablanca' },
    { city: 'Rabat', country: 'Morocco', latitude: 34.0209, longitude: -6.8416, timezone: 'Africa/Casablanca' },
    { city: 'Fes', country: 'Morocco', latitude: 34.0331, longitude: -5.0003, timezone: 'Africa/Casablanca' },
    { city: 'Marrakech', country: 'Morocco', latitude: 31.6295, longitude: -7.9811, timezone: 'Africa/Casablanca' },
    { city: 'Tangier', country: 'Morocco', latitude: 35.7595, longitude: -5.8340, timezone: 'Africa/Casablanca' },
    { city: 'Agadir', country: 'Morocco', latitude: 30.4278, longitude: -9.5981, timezone: 'Africa/Casablanca' },
    { city: 'Meknes', country: 'Morocco', latitude: 33.8935, longitude: -5.5547, timezone: 'Africa/Casablanca' },
    { city: 'Oujda', country: 'Morocco', latitude: 34.6814, longitude: -1.9076, timezone: 'Africa/Casablanca' },
    { city: 'Kenitra', country: 'Morocco', latitude: 34.2610, longitude: -6.5802, timezone: 'Africa/Casablanca' },
    { city: 'Tetouan', country: 'Morocco', latitude: 35.5785, longitude: -5.3684, timezone: 'Africa/Casablanca' },
    { city: 'Mecca', country: 'Saudi Arabia', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh' },
    { city: 'Medina', country: 'Saudi Arabia', latitude: 24.5247, longitude: 39.5692, timezone: 'Asia/Riyadh' },
    { city: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London' },
    { city: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.0060, timezone: 'America/New_York' },
    { city: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris' },
    { city: 'Istanbul', country: 'Turkey', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul' },
    { city: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
    { city: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo' },
    { city: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456, timezone: 'Asia/Jakarta' },
    { city: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.1390, longitude: 101.6869, timezone: 'Asia/Kuala_Lumpur' },
    { city: 'Riyadh', country: 'Saudi Arabia', latitude: 24.7136, longitude: 46.6753, timezone: 'Asia/Riyadh' },
    { city: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011, timezone: 'Asia/Karachi' },
    { city: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka' },
    { city: 'Tehran', country: 'Iran', latitude: 35.6892, longitude: 51.3890, timezone: 'Asia/Tehran' },
    { city: 'Baghdad', country: 'Iraq', latitude: 33.3152, longitude: 44.3661, timezone: 'Asia/Baghdad' },
    { city: 'Doha', country: 'Qatar', latitude: 25.2854, longitude: 51.5310, timezone: 'Asia/Qatar' },
    { city: 'Kuwait City', country: 'Kuwait', latitude: 29.3759, longitude: 47.9774, timezone: 'Asia/Kuwait' },
    { city: 'Amman', country: 'Jordan', latitude: 31.9454, longitude: 35.9284, timezone: 'Asia/Amman' },
    { city: 'Muscat', country: 'Oman', latitude: 23.5859, longitude: 58.4059, timezone: 'Asia/Muscat' },
    { city: 'Manama', country: 'Bahrain', latitude: 26.2285, longitude: 50.5860, timezone: 'Asia/Bahrain' },
    { city: 'Tunis', country: 'Tunisia', latitude: 36.8065, longitude: 10.1815, timezone: 'Africa/Tunis' },
    { city: 'Algiers', country: 'Algeria', latitude: 36.7538, longitude: 3.0588, timezone: 'Africa/Algiers' },
    { city: 'Berlin', country: 'Germany', latitude: 52.5200, longitude: 13.4050, timezone: 'Europe/Berlin' },
    { city: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto' },
    { city: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
    { city: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo' },
    { city: 'Moscow', country: 'Russia', latitude: 55.7558, longitude: 37.6173, timezone: 'Europe/Moscow' },
];

export const getDeviceTimeZone = () => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) {
        console.warn('Could not determine the device timezone.', error);
        return undefined;
    }
};

const normalizeName = (value) => String(value || '').trim().toLocaleLowerCase();

export const findBundledCity = (location) => {
    const cityName = normalizeName(location?.city);
    const countryName = normalizeName(location?.country);

    return MAJOR_CITIES.find((candidate) => {
        const sameName = cityName
            && normalizeName(candidate.city) === cityName
            && (!countryName || normalizeName(candidate.country) === countryName);
        const sameCoordinates = (
            Math.abs(candidate.latitude - location.latitude) < 0.02
            && Math.abs(candidate.longitude - location.longitude) < 0.02
        );
        return sameName || sameCoordinates;
    });
};

export const migrateBundledLocation = (location) => {
    if (!location || location.timezone) {
        return location;
    }

    const bundledCity = findBundledCity(location);
    const timezone = bundledCity?.timezone || getDeviceTimeZone();
    return timezone ? { ...location, timezone } : location;
};
