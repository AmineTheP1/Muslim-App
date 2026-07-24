const fs = require('fs');
const path = require('path');

const JUZ_STARTS = [
    [1, 1],
    [2, 142],
    [2, 253],
    [3, 93],
    [4, 24],
    [4, 148],
    [5, 82],
    [6, 111],
    [7, 88],
    [8, 41],
    [9, 93],
    [11, 6],
    [12, 53],
    [15, 1],
    [17, 1],
    [18, 75],
    [21, 1],
    [23, 1],
    [25, 21],
    [27, 56],
    [29, 46],
    [33, 31],
    [36, 28],
    [39, 32],
    [41, 47],
    [46, 1],
    [51, 31],
    [58, 1],
    [67, 1],
    [78, 1],
];

// Read the downloaded Quran data
const quranData = JSON.parse(fs.readFileSync(path.join(__dirname, 'app/assets/quran/quran_full.json'), 'utf8'));

// Transform to our app's schema
const transformedData = {
    surahs: [],
    ayahs: []
};

let globalAyahNumber = 1;
let currentJuz = 1;
const juzAtAyah = new Map(
    JUZ_STARTS.map(([surahNumber, numberInSurah], index) => [
        `${surahNumber}:${numberInSurah}`,
        index + 1,
    ])
);

quranData.forEach((surah) => {
    // Add surah info
    transformedData.surahs.push({
        number: surah.id,
        name: surah.name,
        englishName: surah.transliteration,
        // The local source includes a transliteration, not a translated meaning.
        englishNameTranslation: '',
        numberOfAyahs: surah.total_verses,
        revelationType: surah.type.charAt(0).toUpperCase() + surah.type.slice(1)
    });

    // Add ayahs for this surah
    surah.verses.forEach((verse) => {
        currentJuz = juzAtAyah.get(`${surah.id}:${verse.id}`) || currentJuz;

        transformedData.ayahs.push({
            surahNumber: surah.id,
            numberInSurah: verse.id,
            text: verse.text,
            number: globalAyahNumber,
            juz: currentJuz
        });
        globalAyahNumber++;
    });
});

const validateTransformedData = () => {
    if (transformedData.surahs.length !== 114 || transformedData.ayahs.length !== 6236) {
        throw new Error('Quran transformation produced an incomplete dataset.');
    }

    const representedJuz = new Set(transformedData.ayahs.map((ayah) => ayah.juz));
    if (representedJuz.size !== 30 || Math.min(...representedJuz) !== 1 || Math.max(...representedJuz) !== 30) {
        throw new Error('Quran transformation produced invalid Juz metadata.');
    }

    for (const surah of transformedData.surahs) {
        const ayahCount = transformedData.ayahs.filter(
            (ayah) => ayah.surahNumber === surah.number
        ).length;
        if (ayahCount !== surah.numberOfAyahs) {
            throw new Error(`Quran transformation produced an invalid ayah count for surah ${surah.number}.`);
        }
    }
};

validateTransformedData();

// Write the transformed data
fs.writeFileSync(
    path.join(__dirname, 'app/assets/quran/quran_data.json'),
    JSON.stringify(transformedData, null, 4),
    'utf8'
);

console.log(`Transformation complete!`);
console.log(`Total Surahs: ${transformedData.surahs.length}`);
console.log(`Total Ayahs: ${transformedData.ayahs.length}`);
