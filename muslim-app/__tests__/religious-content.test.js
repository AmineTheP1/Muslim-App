import { NAMES } from '../app/screens/AsmaUlHusnaScreen';
import quranData from '../app/assets/quran/quran_data.json';
import { QURANIC_ADHKAR_DATA } from '../app/data/quranicAdhkar';

describe('religious content invariants', () => {
  test('the Names collection has 99 unique, sequential entries', () => {
    expect(NAMES).toHaveLength(99);
    expect(NAMES.map(({ id }) => id)).toEqual(
      Array.from({ length: 99 }, (_, index) => index + 1)
    );
    expect(new Set(NAMES.map(({ arabic }) => arabic)).size).toBe(99);
  });

  test('Quranic adhkar use unique bundled verses without copied text drift', () => {
    const entries = Object.values(QURANIC_ADHKAR_DATA).flat();
    const bundledAyahs = new Map(quranData.ayahs.map((ayah) => [
      `${ayah.surahNumber}:${ayah.numberInSurah}`,
      ayah.text,
    ]));
    const ids = new Set();
    const verseSelections = new Set();

    expect(entries).toHaveLength(69);
    for (const entry of entries) {
      const selection = entry.verseRefs
        .map(({ surahNumber, numberInSurah }) => `${surahNumber}:${numberInSurah}`);
      expect(entry.content).toBe(
        selection.map((reference) => bundledAyahs.get(reference)).join('\n')
      );
      expect(entry.count).toBe('1');
      expect(entry.description).toBe('');
      expect(ids.has(entry.id)).toBe(false);
      expect(verseSelections.has(selection.join(','))).toBe(false);
      ids.add(entry.id);
      verseSelections.add(selection.join(','));
    }
  });
});
