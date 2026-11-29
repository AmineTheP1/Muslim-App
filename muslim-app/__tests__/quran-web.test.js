import { getAyahsByGlobalNumbers, getAyahsBySurah, getSurahByNumber, getSurahs } from '../app/services/QuranService.web';

test('the browser reader and bookmarks use the bundled text and numbering', async () => {
    expect(await getSurahs()).toHaveLength(114);
    const surah = await getSurahByNumber(2);
    const verses = await getAyahsBySurah(2);
    expect(verses).toHaveLength(surah.numberOfAyahs);
    const verse = verses[254];
    expect(verse.numberInSurah).toBe(255);
    expect(await getAyahsByGlobalNumbers([verse.number, verse.number, -1])).toEqual([
        { ...verse, surahName: surah.name },
    ]);
    expect(await getSurahByNumber(115)).toBeNull();
    expect(await getAyahsBySurah(115)).toEqual([]);
    await expect(getAyahsBySurah('2')).rejects.toThrow(TypeError);
});
