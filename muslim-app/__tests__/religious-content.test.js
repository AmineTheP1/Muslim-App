import { NAMES } from '../app/screens/AsmaUlHusnaScreen';
import quranData from '../app/assets/quran/quran_data.json';
import { ADHKAR_DATA } from '../app/data/adhkar';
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
      const firstAyah = quranData.ayahs[entry.readerTarget.highlightGlobalNumber - 1];
      expect(entry.readerTarget.surah.number).toBe(entry.verseRefs[0].surahNumber);
      expect(firstAyah).toMatchObject(entry.verseRefs[0]);
      expect(ids.has(entry.id)).toBe(false);
      expect(verseSelections.has(selection.join(','))).toBe(false);
      ids.add(entry.id);
      verseSelections.add(selection.join(','));
    }
  });

  test.each(['أذكار الصباح', 'أذكار المساء'])('%s starts with the three cited Quran recitations', (category) => {
    const entries = ADHKAR_DATA[category];
    const daily = entries.slice(0, 3);
    expect(daily.map((entry) => entry.readerTarget.surah.number)).toEqual([112, 113, 114]);
    for (const entry of daily) {
      const verses = quranData.ayahs.filter((ayah) => ayah.surahNumber === entry.readerTarget.surah.number);
      expect(entry.content).toBe(verses.map((ayah) => ayah.text).join('\n'));
      expect(entry.count).toBe('3');
      expect(entry.practiceReference).toContain('٥٠٨٢');
    }
    expect(entries[3].id).toBe(`${category}_0`);
  });

  test('bedtime opens at Ayat al-Kursi; reading counters are separate for each routine', () => {
    const bedtime = ADHKAR_DATA['أذكار النوم'][0];
    expect(bedtime.verseRefs).toEqual([{ surahNumber: 2, numberInSurah: 255 }]);
    expect(bedtime.practiceReference).toContain('٢٣١١');
    const ids = Object.values(ADHKAR_DATA).flat().map((entry) => entry.id).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
