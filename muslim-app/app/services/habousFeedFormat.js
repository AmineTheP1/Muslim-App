// Shared with the build-time importer; the ministry's clock times are GMT.
const cities = [
    ['Casablanca', 58, 'الدار البيضاء'], ['Rabat', 1, 'الرباط'],
    ['Fes', 81, 'فاس'], ['Marrakech', 104, 'مراكش'], ['Tangier', 14, 'طنجة'],
    ['Agadir', 117, 'أكادير'], ['Meknes', 99, 'مكناس'], ['Oujda', 31, 'وجدة'],
    ['Kenitra', 7, 'القنيطرة'], ['Tetouan', 15, 'تطوان'],
];
const columns = ['Fajr', 'Chorouq', 'Dhuhr', 'Asr', 'Maghrib', 'Ishae'];
const monthPattern = /^\d{4}-(?:0[1-9]|1[0-2])$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const validDescriptor = value => value && typeof value.month === 'string' &&
    monthPattern.test(value.month) && typeof value.version === 'string' && /^[a-f0-9]{10,64}$/.test(value.version);
const dayCount = month => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
const dateKey = (month, day) => month + '-' + String(day).padStart(2, '0');
const validRow = row => Array.isArray(row) && row.length === columns.length && row.every(
    (time, i) => typeof time === 'string' && timePattern.test(time) && (!i || time > row[i - 1])
);

function parseHabousIndex(html) {
    const months = new Map();
    // Accept only versioned relative filenames. Never follow URLs provided by HTML.
    const scripts = /<script\s+src=["']data\/horaires-(\d{4}-\d{2})\.js\?v=([a-f0-9]{10,64})["']/gi;
    let match;
    while ((match = scripts.exec(html))) {
        const entry = { month: match[1], version: match[2].toLowerCase() };
        if (!validDescriptor(entry) || months.has(entry.month)) throw new Error('Invalid Habous index');
        months.set(entry.month, entry);
    }
    if (months.size === 0) throw new Error('No published Habous months found');
    return Array.from(months.values()).sort((a, b) => a.month.localeCompare(b.month));
}

function parseHabousMonth(text, descriptor, sha256) {
    if (!validDescriptor(descriptor) || !/^[a-f0-9]{64}$/.test(sha256) || !sha256.startsWith(descriptor.version)) {
        throw new Error('Habous timetable checksum mismatch');
    }
    const { month, version } = descriptor;
    const wrapped = text.trim();
    const prefix = '(window.HORAIRES_MOIS=window.HORAIRES_MOIS||[]).push(';
    if (!wrapped.startsWith(prefix) || !wrapped.endsWith(');')) throw new Error('Unexpected Habous file format');
    const data = JSON.parse(wrapped.slice(prefix.length, -2));
    if (data?.annee !== Number(month.slice(0, 4)) || data.mois !== Number(month.slice(5)) ||
        data.fuseau !== 'GMT' || JSON.stringify(data.cols) !== JSON.stringify(columns) || !Array.isArray(data.villes)) {
        throw new Error('Unexpected Habous month, clock or columns');
    }
    const result = { month, version, sha256, cities: {} };
    const days = dayCount(month);
    for (const [name, id, arabic] of cities) {
        const matches = data.villes.filter(city => city?.c === id);
        const city = matches[0];
        if (matches.length !== 1 || city.n !== arabic || !Array.isArray(city.h) || city.h.length !== days) {
            throw new Error('Missing or incomplete Habous timetable for ' + name);
        }
        const rows = {};
        city.h.forEach((row, i) => {
            if (!validRow(row)) throw new Error('Invalid Habous times for ' + name);
            rows[dateKey(month, i + 1)] = row;
        });
        result.cities[name] = rows;
    }
    return result;
}

function isValidHabousMonth(entry) {
    if (!validDescriptor(entry) || typeof entry.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.sha256) ||
        !entry.sha256.startsWith(entry.version) || !entry.cities || Object.keys(entry.cities).length !== cities.length) {
        return false;
    }
    const days = dayCount(entry.month);
    return cities.every(([name]) => {
        const rows = entry.cities[name];
        if (!rows || Object.keys(rows).length !== days) return false;
        for (let day = 1; day <= days; day++) {
            if (!validRow(rows[dateKey(entry.month, day)])) return false;
        }
        return true;
    });
}

module.exports = { parseHabousIndex, parseHabousMonth, isValidHabousMonth, validDescriptor };
