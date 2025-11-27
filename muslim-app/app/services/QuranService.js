import { getDBConnection } from '../database/db';

export const getSurahs = async () => {
    try {
        const db = await getDBConnection();
        const surahs = await db.getAllAsync('SELECT * FROM surahs ORDER BY number ASC');
        return surahs;
    } catch (error) {
        console.error('Error fetching surahs:', error);
        return [];
    }
};

export const getAyahsBySurah = async (surahNumber) => {
    try {
        const db = await getDBConnection();
        const ayahs = await db.getAllAsync(
            'SELECT * FROM ayahs WHERE surahNumber = ? ORDER BY numberInSurah ASC',
            [surahNumber]
        );
        return ayahs;
    } catch (error) {
        console.error(`Error fetching ayahs for surah ${surahNumber}:`, error);
        return [];
    }
};
