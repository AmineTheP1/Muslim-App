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

export const getAyahsByGlobalNumbers = async (numbers) => {
    try {
        if (!numbers || numbers.length === 0) return [];
        const db = await getDBConnection();
        const placeholders = numbers.map(() => '?').join(',');
        const sql = `SELECT a.*, s.name AS surahName FROM ayahs a JOIN surahs s ON a.surahNumber = s.number WHERE a.number IN (${placeholders})`;
        const rows = await db.getAllAsync(sql, numbers);
        return rows;
    } catch (error) {
        console.error('Error fetching ayahs by numbers:', error);
        return [];
    }
};

export const getSurahByNumber = async (number) => {
    try {
        const db = await getDBConnection();
        const rows = await db.getAllAsync('SELECT * FROM surahs WHERE number = ? LIMIT 1', [number]);
        return rows && rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error('Error fetching surah:', error);
        return null;
    }
};
