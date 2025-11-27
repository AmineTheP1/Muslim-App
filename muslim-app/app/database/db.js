import * as SQLite from 'expo-sqlite';
import quranData from '../assets/quran/quran_data.json';

let db;

export const getDBConnection = async () => {
    if (db) {
        return db;
    }
    db = await SQLite.openDatabaseAsync('quran.db');
    return db;
};

export const initDatabase = async () => {
    try {
        const db = await getDBConnection();

        await db.execAsync(`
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
    `);

        console.log('Tables created successfully');
        await seedDatabase(db);
    } catch (error) {
        import * as SQLite from 'expo-sqlite';
        import quranData from '../assets/quran/quran_data.json';

        let db;

        export const getDBConnection = async () => {
            if (db) {
                return db;
            }
            db = await SQLite.openDatabaseAsync('quran.db');
            return db;
        };

        export const initDatabase = async () => {
            try {
                const db = await getDBConnection();

                await db.execAsync(`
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
    `);

                console.log('Tables created successfully');
                await seedDatabase(db);
            } catch (error) {
                console.error('Error initializing database:', error);
            }
        };

        const seedDatabase = async (db) => {
            try {
                // Database version - increment this when you want to force a re-seed
                const DB_VERSION = 2; // Changed from 1 to force re-seed with complete Quran

                // Create version table if it doesn't exist
                await db.execAsync(`
            CREATE TABLE IF NOT EXISTS db_version (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                version INTEGER
            );
        `);

                const versionResult = await db.getFirstAsync('SELECT version FROM db_version WHERE id = 1');
                const currentVersion = versionResult ? versionResult.version : 0;

                if (currentVersion < DB_VERSION) {
                    console.log(`Upgrading database from version ${currentVersion} to ${DB_VERSION}...`);

                    // Clear existing data
                    await db.execAsync(`
                DELETE FROM ayahs;
                DELETE FROM surahs;
            `);

                    console.log('Seeding database with complete Quran data...');

                    // Use transaction for faster inserts
                    await db.withTransactionAsync(async () => {
                        // Insert Surahs
                        for (const surah of quranData.surahs) {
                            await db.runAsync(
                                'INSERT INTO surahs (number, name, englishName, englishNameTranslation, numberOfAyahs, revelationType) VALUES (?, ?, ?, ?, ?, ?)',
                                [surah.number, surah.name, surah.englishName, surah.englishNameTranslation, surah.numberOfAyahs, surah.revelationType]
                            );
                        }

                        // Insert Ayahs
                        for (const ayah of quranData.ayahs) {
                            await db.runAsync(
                                'INSERT INTO ayahs (surahNumber, numberInSurah, text, number, juz) VALUES (?, ?, ?, ?, ?)',
                                [ayah.surahNumber, ayah.numberInSurah, ayah.text, ayah.number, ayah.juz]
                            );
                        }

                        // Update version
                        await db.runAsync(
                            'INSERT OR REPLACE INTO db_version (id, version) VALUES (1, ?)',
                            [DB_VERSION]
                        );
                    });

                    console.log(`Database seeded successfully with ${quranData.surahs.length} surahs and ${quranData.ayahs.length} ayahs`);
                } else {
                    console.log('Database is up to date');
                }
            } catch (error) {
                console.error('Error seeding database:', error);
            }
        };
