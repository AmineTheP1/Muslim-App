import AsyncStorage from '@react-native-async-storage/async-storage';
import { migrateBundledLocation } from '../data/cities';

const KEYS = {
    LOCATION: '@prayer_location',
    CALCULATION_METHOD: '@calculation_method',
    ASR_METHOD: '@asr_method',
    SELECTED_CITY: '@selected_city',
    QURAN_BOOKMARKS: '@quran_bookmarks',
    LAST_READ: '@last_read',
    TASBIH_STATE: '@tasbih_state',
};

const VALID_CALCULATION_METHODS = new Set([
    'MOROCCO',
    'MWL',
    'ISNA',
    'EGYPT',
    'MAKKAH',
    'KARACHI',
    'DUBAI',
    'KUWAIT',
    'QATAR',
    'SINGAPORE',
    'TEHRAN',
    'TURKEY',
]);

const DEFAULT_TASBIH_STATE = {
    count: 0,
    target: 33,
    isVibrationEnabled: true,
};

let bookmarkMutationQueue = Promise.resolve();

const runBookmarkMutation = (mutation) => {
    const result = bookmarkMutationQueue.then(mutation);
    bookmarkMutationQueue = result.catch(() => undefined);
    return result;
};

class StorageService {
    /**
     * Save location
     */
    static async saveLocation(location) {
        if (
            !location ||
            !Number.isFinite(location.latitude) ||
            !Number.isFinite(location.longitude) ||
            location.latitude < -90 ||
            location.latitude > 90 ||
            location.longitude < -180 ||
            location.longitude > 180
        ) {
            throw new Error('Cannot save an invalid location');
        }

        try {
            const migratedLocation = migrateBundledLocation(location);
            await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(migratedLocation));
            return migratedLocation;
        } catch (error) {
            console.error('Error saving location:', error);
            throw error;
        }
    }

    /**
     * Get saved location
     */
    static async getLocation() {
        try {
            const data = await AsyncStorage.getItem(KEYS.LOCATION);
            if (!data) {
                return null;
            }

            const location = JSON.parse(data);
            if (
                !Number.isFinite(location?.latitude) ||
                !Number.isFinite(location?.longitude) ||
                location.latitude < -90 ||
                location.latitude > 90 ||
                location.longitude < -180 ||
                location.longitude > 180
            ) {
                throw new Error('Saved location is invalid');
            }
            const migratedLocation = migrateBundledLocation(location);
            if (migratedLocation !== location) {
                try {
                    await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(migratedLocation));
                } catch (migrationError) {
                    console.warn('Could not persist the migrated location timezone:', migrationError);
                }
            }

            return migratedLocation;
        } catch (error) {
            console.error('Error getting location:', error);
            throw error;
        }
    }

    /**
     * Save calculation method
     */
    static async saveCalculationMethod(method) {
        if (!VALID_CALCULATION_METHODS.has(method)) {
            throw new Error(`Unsupported calculation method: ${method}`);
        }

        try {
            await AsyncStorage.setItem(KEYS.CALCULATION_METHOD, method);
            return method;
        } catch (error) {
            console.error('Error saving calculation method:', error);
            throw error;
        }
    }

    /**
     * Get calculation method
     */
    static async getCalculationMethod(defaultMethod = 'MWL') {
        try {
            const method = await AsyncStorage.getItem(KEYS.CALCULATION_METHOD);
            return VALID_CALCULATION_METHODS.has(method) ? method : defaultMethod;
        } catch (error) {
            console.error('Error getting calculation method:', error);
            throw error;
        }
    }

    static async saveAsrMethod(method) {
        if (method !== 'Standard' && method !== 'Hanafi') {
            throw new Error(`Unsupported Asr method: ${method}`);
        }

        try {
            await AsyncStorage.setItem(KEYS.ASR_METHOD, method);
            return method;
        } catch (error) {
            console.error('Error saving Asr method:', error);
            throw error;
        }
    }

    static async getAsrMethod() {
        try {
            const method = await AsyncStorage.getItem(KEYS.ASR_METHOD);
            return method === 'Hanafi' ? 'Hanafi' : 'Standard';
        } catch (error) {
            console.error('Error getting Asr method:', error);
            throw error;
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
            throw error;
        }
    }

    static async getBookmarks() {
        try {
            const data = await AsyncStorage.getItem(KEYS.QURAN_BOOKMARKS);
            if (!data) {
                return [];
            }

            const bookmarks = JSON.parse(data);
            if (!Array.isArray(bookmarks)) {
                throw new Error('Saved Quran bookmarks are invalid');
            }
            return bookmarks;
        } catch (error) {
            console.error('Error getting bookmarks:', error);
            throw error;
        }
    }

    static addBookmark(bookmark) {
        return runBookmarkMutation(async () => {
            try {
                if (!Number.isInteger(bookmark?.number)) {
                    throw new Error('Cannot save an invalid Quran bookmark');
                }

                const list = await this.getBookmarks();
                if (list.some(b => b.number === bookmark.number)) {
                    return list;
                }

                const next = [{ ...bookmark, createdAt: Date.now() }, ...list];
                await AsyncStorage.setItem(KEYS.QURAN_BOOKMARKS, JSON.stringify(next));
                return next;
            } catch (error) {
                console.error('Error adding bookmark:', error);
                throw error;
            }
        });
    }

    static removeBookmark(ayahNumber) {
        return runBookmarkMutation(async () => {
            try {
                if (!Number.isInteger(ayahNumber)) {
                    throw new Error('Cannot remove an invalid Quran bookmark');
                }

                const list = await this.getBookmarks();
                const next = list.filter(b => b.number !== ayahNumber);
                if (next.length !== list.length) {
                    await AsyncStorage.setItem(KEYS.QURAN_BOOKMARKS, JSON.stringify(next));
                }
                return next;
            } catch (error) {
                console.error('Error removing bookmark:', error);
                throw error;
            }
        });
    }

    static async isBookmarked(ayahNumber) {
        try {
            const list = await this.getBookmarks();
            return list.some(b => b.number === ayahNumber);
        } catch (error) {
            console.error('Error checking bookmark:', error);
            throw error;
        }
    }

    static async saveLastRead({ surahNumber, globalNumber, numberInSurah }) {
        try {
            const payload = { surahNumber, globalNumber, numberInSurah, updatedAt: Date.now() };
            await AsyncStorage.setItem(KEYS.LAST_READ, JSON.stringify(payload));
            return payload;
        } catch (error) {
            console.error('Error saving last read:', error);
            throw error;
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
        const normalizedState = {
            count: Number.isFinite(state?.count) && state.count >= 0
                ? Math.floor(state.count)
                : 0,
            target: state?.target === Infinity ? 'unlimited' : state?.target,
            isVibrationEnabled: state?.isVibrationEnabled !== false,
        };

        if (normalizedState.target !== 33 && normalizedState.target !== 100 && normalizedState.target !== 'unlimited') {
            throw new Error('Unsupported Tasbih target');
        }

        try {
            await AsyncStorage.setItem(KEYS.TASBIH_STATE, JSON.stringify(normalizedState));
            return state;
        } catch (error) {
            console.error('Error saving tasbih state:', error);
            throw error;
        }
    }

    static async getTasbihState() {
        try {
            const data = await AsyncStorage.getItem(KEYS.TASBIH_STATE);
            if (!data) {
                return { ...DEFAULT_TASBIH_STATE };
            }

            const storedState = JSON.parse(data);
            const storedTarget = storedState?.target;
            const target = storedTarget === 'unlimited' || storedTarget === null
                ? Infinity
                : storedTarget;

            return {
                count: Number.isFinite(storedState?.count) && storedState.count >= 0
                    ? Math.floor(storedState.count)
                    : 0,
                target: target === 33 || target === 100 || target === Infinity ? target : 33,
                isVibrationEnabled: storedState?.isVibrationEnabled !== false,
            };
        } catch (error) {
            console.error('Error getting tasbih state:', error);
            throw error;
        }
    }
}

export default StorageService;
