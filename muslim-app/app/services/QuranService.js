import { initDatabase } from '../database/db';

const getReadyDatabase = async () => initDatabase();

export const getSurahs = async () => {
    const db = await getReadyDatabase();
    return db.getAllAsync('SELECT * FROM surahs ORDER BY number ASC');
};

export const getAyahsBySurah = async (surahNumber) => {
    if (!Number.isInteger(surahNumber)) {
        throw new TypeError('A valid surah number is required.');
    }

    const db = await getReadyDatabase();
    return db.getAllAsync(
        'SELECT * FROM ayahs WHERE surahNumber = ? ORDER BY numberInSurah ASC',
        [surahNumber]
    );
};

export const getAyahsByGlobalNumbers = async (numbers) => {
    if (!Array.isArray(numbers) || numbers.length === 0) {
        return [];
    }

    const uniqueNumbers = [...new Set(numbers.filter(Number.isInteger))];
    if (uniqueNumbers.length === 0) {
        return [];
    }

    const db = await getReadyDatabase();
    const rows = [];
    const chunkSize = 500;

    for (let index = 0; index < uniqueNumbers.length; index += chunkSize) {
        const chunk = uniqueNumbers.slice(index, index + chunkSize);
        const placeholders = chunk.map(() => '?').join(',');
        const matches = await db.getAllAsync(
            `SELECT a.*, s.name AS surahName
             FROM ayahs a
             JOIN surahs s ON a.surahNumber = s.number
             WHERE a.number IN (${placeholders})`,
            chunk
        );
        rows.push(...matches);
    }

    return rows;
};

export const getSurahByNumber = async (number) => {
    if (!Number.isInteger(number)) {
        throw new TypeError('A valid surah number is required.');
    }

    const db = await getReadyDatabase();
    return db.getFirstAsync(
        'SELECT * FROM surahs WHERE number = ? LIMIT 1',
        [number]
    );
};
