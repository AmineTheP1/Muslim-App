const fs = require('fs');
const path = require('path');

// Read the downloaded Quran data
const quranData = JSON.parse(fs.readFileSync(path.join(__dirname, 'app/assets/quran/quran_full.json'), 'utf8'));

// Transform to our app's schema
const transformedData = {
    surahs: [],
    ayahs: []
};

let globalAyahNumber = 1;

quranData.forEach((surah) => {
    // Add surah info
    transformedData.surahs.push({
        number: surah.id,
        name: surah.name,
        englishName: surah.transliteration,
        englishNameTranslation: surah.transliteration,
        numberOfAyahs: surah.total_verses,
        revelationType: surah.type.charAt(0).toUpperCase() + surah.type.slice(1)
    });

    // Add ayahs for this surah
    surah.verses.forEach((verse) => {
        transformedData.ayahs.push({
            surahNumber: surah.id,
            numberInSurah: verse.id,
            text: verse.text,
            number: globalAyahNumber,
            juz: 1 // We'll use 1 as default since juz info isn't in the source
        });
        globalAyahNumber++;
    });
});

// Write the transformed data
fs.writeFileSync(
    path.join(__dirname, 'app/assets/quran/quran_data.json'),
    JSON.stringify(transformedData, null, 2),
    'utf8'
);

console.log(`Transformation complete!`);
console.log(`Total Surahs: ${transformedData.surahs.length}`);
console.log(`Total Ayahs: ${transformedData.ayahs.length}`);
