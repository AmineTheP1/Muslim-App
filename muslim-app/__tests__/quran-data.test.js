const quranData = require('../app/assets/quran/quran_data.json');

describe('bundled Quran data integrity', () => {
  test('contains the complete expected structure', () => {
    expect(quranData.surahs).toHaveLength(114);
    expect(quranData.ayahs).toHaveLength(6236);
    expect(quranData.surahs.map(({ number }) => number)).toEqual(
      Array.from({ length: 114 }, (_, index) => index + 1)
    );
    expect(quranData.ayahs.map(({ number }) => number)).toEqual(
      Array.from({ length: 6236 }, (_, index) => index + 1)
    );
    expect(quranData.ayahs.every(({ text }) => typeof text === 'string' && text.trim())).toBe(true);
  });

  test('declared verse counts match every surah', () => {
    const counts = quranData.ayahs.reduce((result, ayah) => {
      result[ayah.surahNumber] = (result[ayah.surahNumber] || 0) + 1;
      return result;
    }, {});

    for (const surah of quranData.surahs) {
      expect(counts[surah.number]).toBe(surah.numberOfAyahs);
    }
  });

  test('does not expose placeholder translations', () => {
    for (const surah of quranData.surahs) {
      expect(
        !surah.englishNameTranslation ||
        surah.englishNameTranslation !== surah.englishName
      ).toBe(true);
    }
  });

  test('contains all thirty Juz values', () => {
    const juzValues = [...new Set(quranData.ayahs.map(({ juz }) => juz))].sort((a, b) => a - b);
    expect(juzValues).toEqual(Array.from({ length: 30 }, (_, index) => index + 1));
  });

  test('preserves the special Bismillah boundaries', () => {
    const firstFatihahAyah = quranData.ayahs.find(
      ({ surahNumber, numberInSurah }) => surahNumber === 1 && numberInSurah === 1
    );
    const firstTawbahAyah = quranData.ayahs.find(
      ({ surahNumber, numberInSurah }) => surahNumber === 9 && numberInSurah === 1
    );

    expect(firstFatihahAyah.text).toContain('بِس');
    expect(firstTawbahAyah.text).toContain('بَرَا');
    expect(firstTawbahAyah.text).not.toContain('بِسْمِ');
  });
});
