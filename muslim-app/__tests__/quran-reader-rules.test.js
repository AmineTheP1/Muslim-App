import quranData from '../app/assets/quran/quran_data.json';
import {
  matchesArabicText,
  shouldShowBismillah,
} from '../app/utils/textUtils';

const ayah = (surahNumber, numberInSurah) => quranData.ayahs.find(
  (item) => (
    item.surahNumber === surahNumber
    && item.numberInSurah === numberInSurah
  )
);

describe('Quran reader rules', () => {
  test.each([
    ['الله', 1, 1],
    ['الرحمن', 1, 3],
    ['العالمين', 1, 2],
  ])('matches the common Arabic query %s', (query, surahNumber, numberInSurah) => {
    expect(matchesArabicText(ayah(surahNumber, numberInSurah).text, query)).toBe(true);
  });

  test('does not duplicate or misplace the Bismillah', () => {
    expect(shouldShowBismillah(1)).toBe(false);
    expect(shouldShowBismillah(9)).toBe(false);
    expect(shouldShowBismillah(2)).toBe(true);
    expect(shouldShowBismillah(114)).toBe(true);
  });
});
