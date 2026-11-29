import quran from '../assets/quran/quran_data.json';

// The Quran is read-only. Browsers can use the bundled text directly, without
// a SQLite worker, SharedArrayBuffer, or special localhost server headers.
export const getSurahs = async () => quran.surahs;

export const getSurahByNumber = async (number) => {
    if (!Number.isInteger(number)) throw new TypeError('A valid surah number is required.');
    return quran.surahs.find((surah) => surah.number === number) ?? null;
};

export const getAyahsBySurah = async (number) => {
    if (!Number.isInteger(number)) throw new TypeError('A valid surah number is required.');
    return quran.ayahs.filter((ayah) => ayah.surahNumber === number);
};

export const getAyahsByGlobalNumbers = async (numbers) => {
    if (!Array.isArray(numbers) || !numbers.length) return [];
    const wanted = new Set(numbers.filter(Number.isInteger));
    const names = new Map(quran.surahs.map((surah) => [surah.number, surah.name]));
    return quran.ayahs
        .filter((ayah) => wanted.has(ayah.number))
        .map((ayah) => ({ ...ayah, surahName: names.get(ayah.surahNumber) }));
};
