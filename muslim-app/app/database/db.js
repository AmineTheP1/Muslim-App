import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import quranData from '../assets/quran/quran_data.json';

const DATABASE_NAME = 'quran.db';
const DATABASE_VERSION = 3;
const EXPECTED_SURAH_COUNT = 114;
const EXPECTED_AYAH_COUNT = 6236;

let databasePromise = null;
let initializationPromise = null;

export const getDBConnection = async () => {
    if (!databasePromise) {
        databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME).catch((error) => {
            databasePromise = null;
            throw error;
        });
    }

    return databasePromise;
};

const validateBundledQuran = () => {
    if (
        !Array.isArray(quranData.surahs)
        || !Array.isArray(quranData.ayahs)
        || quranData.surahs.length !== EXPECTED_SURAH_COUNT
        || quranData.ayahs.length !== EXPECTED_AYAH_COUNT
    ) {
        throw new Error('The bundled Quran data is incomplete.');
    }

    const ayahNumbers = new Set();
    const ayahCounts = new Map();

    for (const ayah of quranData.ayahs) {
        if (
            !Number.isInteger(ayah.number)
            || !Number.isInteger(ayah.surahNumber)
            || !Number.isInteger(ayah.numberInSurah)
            || typeof ayah.text !== 'string'
            || ayah.text.trim().length === 0
            || ayahNumbers.has(ayah.number)
        ) {
            throw new Error('The bundled Quran data failed its integrity check.');
        }

        ayahNumbers.add(ayah.number);
        ayahCounts.set(ayah.surahNumber, (ayahCounts.get(ayah.surahNumber) || 0) + 1);
    }

    for (const surah of quranData.surahs) {
        if (ayahCounts.get(surah.number) !== surah.numberOfAyahs) {
            throw new Error(`The bundled ayah count for surah ${surah.number} is incorrect.`);
        }
    }
};

const createSchema = async (database) => {
    await database.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS surahs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        number INTEGER UNIQUE,
        name TEXT,
        englishName TEXT,
        englishNameTranslation TEXT,
        numberOfAyahs INTEGER,
        revelationType TEXT
      );
      
      CREATE TABLE IF NOT EXISTS ayahs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        surahNumber INTEGER,
        numberInSurah INTEGER,
        text TEXT,
        number INTEGER,
        juz INTEGER,
        FOREIGN KEY (surahNumber) REFERENCES surahs (number)
      );

      CREATE INDEX IF NOT EXISTS idx_ayahs_surah_number
        ON ayahs (surahNumber, numberInSurah);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_ayahs_global_number
        ON ayahs (number);

      CREATE TABLE IF NOT EXISTS db_version (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        version INTEGER NOT NULL
      );
    `);
};

const seedDatabase = async (database) => {
    const versionResult = await database.getFirstAsync(
        'SELECT version FROM db_version WHERE id = 1'
    );
    const currentVersion = versionResult ? versionResult.version : 0;

    if (currentVersion >= DATABASE_VERSION) {
        return;
    }

    validateBundledQuran();

    const migrate = async (transaction) => {
        await transaction.execAsync(`
          DELETE FROM ayahs;
          DELETE FROM surahs;
        `);

        for (const surah of quranData.surahs) {
            await transaction.runAsync(
                `INSERT INTO surahs (
                    number,
                    name,
                    englishName,
                    englishNameTranslation,
                    numberOfAyahs,
                    revelationType
                ) VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    surah.number,
                    surah.name,
                    surah.englishName,
                    surah.englishNameTranslation,
                    surah.numberOfAyahs,
                    surah.revelationType,
                ]
            );
        }

        for (const ayah of quranData.ayahs) {
            await transaction.runAsync(
                `INSERT INTO ayahs (
                    surahNumber,
                    numberInSurah,
                    text,
                    number,
                    juz
                ) VALUES (?, ?, ?, ?, ?)`,
                [
                    ayah.surahNumber,
                    ayah.numberInSurah,
                    ayah.text,
                    ayah.number,
                    ayah.juz,
                ]
            );
        }

        await transaction.runAsync(
            'INSERT OR REPLACE INTO db_version (id, version) VALUES (1, ?)',
            [DATABASE_VERSION]
        );
    };

    if (Platform.OS === 'web') {
        await database.withTransactionAsync(() => migrate(database));
    } else {
        await database.withExclusiveTransactionAsync(migrate);
    }
};

const initializeDatabase = async () => {
    const database = await getDBConnection();
    await createSchema(database);
    await seedDatabase(database);
    return database;
};

export const initDatabase = () => {
    if (!initializationPromise) {
        initializationPromise = initializeDatabase().catch((error) => {
            initializationPromise = null;
            console.error('Error initializing the local Quran database:', error);
            throw error;
        });
    }

    return initializationPromise;
};
