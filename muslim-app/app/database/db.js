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
        const result = await db.getFirstAsync('SELECT count(*) as count FROM surahs');
        if (result.count === 0) {
            console.log('Seeding database...');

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
            });

            console.log('Database seeded successfully');
        } else {
            console.log('Database already seeded');
        }
    } catch (error) {
        console.error('Error seeding database:', error);
    }
};
