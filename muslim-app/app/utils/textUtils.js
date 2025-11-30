/**
 * Normalizes Arabic text by removing diacritics (Tashkeel) and unifying characters.
 * @param {string} text - The Arabic text to normalize.
 * @returns {string} - The normalized text.
 */
export const normalizeArabic = (text) => {
    if (!text) return '';
    return text
        .replace(/([^\u0621-\u064A\u0660-\u0669\s])/g, '') // Remove Tashkeel
        .replace(/ٱ/g, 'ا') // Normalize Alef Wasl
        .replace(/آ/g, 'ا') // Normalize Alef Madda
        .replace(/أ/g, 'ا') // Normalize Alef Hamza
        .replace(/إ/g, 'ا') // Normalize Alef Hamza below
        .replace(/ى/g, 'ي') // Normalize Alif Maqsura
        .replace(/ة/g, 'ه'); // Normalize Ta Marbuta
};

/**
 * Converts Eastern Arabic numerals (٠-٩) to Western Arabic numerals (0-9).
 * @param {string} text - The text containing Arabic numerals.
 * @returns {string} - The text with Western numerals.
 */
export const toEnglishDigits = (text) => {
    if (!text) return '';
    return text.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
};
