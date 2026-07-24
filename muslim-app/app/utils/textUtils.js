/**
 * Normalizes Arabic text by removing diacritics (Tashkeel) and unifying characters.
 * @param {string} text - The Arabic text to normalize.
 * @returns {string} - The normalized text.
 */
const normalizeArabicForm = (text, expandDaggerAlef) => {
    if (!text) return '';

    return String(text)
        .normalize('NFKD')
        .replace(/و\u0670ة/g, 'اة')
        .replace(/ٱ/g, 'ا')
        .replace(/\u0670/g, expandDaggerAlef ? 'ا' : '')
        .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g, '')
        .replace(/ـ/g, '')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[^\u0621-\u063A\u0641-\u064A\u0660-\u0669\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
};

export const normalizeArabic = (text) => normalizeArabicForm(text, false);

/**
 * Quranic orthography uses a dagger Alef where modern Arabic spelling may either
 * include or omit a full Alef. Searching both local forms keeps common queries
 * such as "الرحمن" and "العالمين" accurate without making every Alef optional.
 */
export const getArabicSearchForms = (text) => (
    [...new Set([
        normalizeArabicForm(text, false),
        normalizeArabicForm(text, true),
    ])].filter(Boolean)
);

export const matchesArabicText = (text, query) => {
    const queryForms = getArabicSearchForms(query);
    if (queryForms.length === 0) {
        return !String(query || '').trim();
    }

    const textForms = getArabicSearchForms(text);
    return queryForms.some((queryForm) => (
        textForms.some((textForm) => textForm.includes(queryForm))
    ));
};

export const shouldShowBismillah = (surahNumber) => (
    surahNumber !== 1 && surahNumber !== 9
);

/**
 * Converts Eastern Arabic numerals (٠-٩) to Western Arabic numerals (0-9).
 * @param {string} text - The text containing Arabic numerals.
 * @returns {string} - The text with Western numerals.
 */
export const toEnglishDigits = (text) => {
    if (!text) return '';
    return text.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
};
