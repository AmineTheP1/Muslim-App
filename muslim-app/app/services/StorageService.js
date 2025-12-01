import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    LOCATION: '@prayer_location',
    CALCULATION_METHOD: '@calculation_method',
    ASR_METHOD: '@asr_method',
    NOTIFICATION_PREFS: '@notification_prefs',
    SELECTED_CITY: '@selected_city',
    QURAN_BOOKMARKS: '@quran_bookmarks',
    LAST_READ: '@last_read',
    TASBIH_STATE: '@tasbih_state',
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

    static async getBookmarks() {
        try {
            const data = await AsyncStorage.getItem(KEYS.QURAN_BOOKMARKS);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting bookmarks:', error);
            return [];
        }
    }

    static async addBookmark(bookmark) {
        try {
            const list = await this.getBookmarks();
            const exists = list.some(b => b.number === bookmark.number);
            const next = exists ? list : [{ ...bookmark, createdAt: Date.now() }, ...list];
            await AsyncStorage.setItem(KEYS.QURAN_BOOKMARKS, JSON.stringify(next));
            return next;
        } catch (error) {
            console.error('Error adding bookmark:', error);
            return [];
        }
    }

    static async removeBookmark(ayahNumber) {
        try {
            const list = await this.getBookmarks();
            const next = list.filter(b => b.number !== ayahNumber);
            await AsyncStorage.setItem(KEYS.QURAN_BOOKMARKS, JSON.stringify(next));
            return next;
        } catch (error) {
            console.error('Error removing bookmark:', error);
            return [];
        }
    }

    static async isBookmarked(ayahNumber) {
        try {
            const list = await this.getBookmarks();
            return list.some(b => b.number === ayahNumber);
        } catch (error) {
            console.error('Error checking bookmark:', error);
            return false;
        }
    }

    static async saveLastRead({ surahNumber, globalNumber, numberInSurah }) {
        try {
            const payload = { surahNumber, globalNumber, numberInSurah, updatedAt: Date.now() };
            await AsyncStorage.setItem(KEYS.LAST_READ, JSON.stringify(payload));
            return payload;
        } catch (error) {
            console.error('Error saving last read:', error);
            return null;
        }
    }

    static async getLastRead() {
        try {
            const data = await AsyncStorage.getItem(KEYS.LAST_READ);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error getting last read:', error);
            return null;
        }
    }
    static async saveTasbihState(state) {
        try {
            await AsyncStorage.setItem(KEYS.TASBIH_STATE, JSON.stringify(state));
        } catch (error) {
            console.error('Error saving tasbih state:', error);
        }
    }

    static async getTasbihState() {
        try {
            const data = await AsyncStorage.getItem(KEYS.TASBIH_STATE);
            return data ? JSON.parse(data) : { count: 0, target: 33, isVibrationEnabled: true };
        } catch (error) {
            console.error('Error getting tasbih state:', error);
            return { count: 0, target: 33, isVibrationEnabled: true };
        }
    }
}

export default StorageService;
