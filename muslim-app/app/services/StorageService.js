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
