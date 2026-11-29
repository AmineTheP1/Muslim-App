import { createHash } from 'node:crypto';
import { TextDecoder as NodeDecoder } from 'node:util';
import { fetch } from 'expo/fetch';
import { listHabousMonths, fetchHabousMonth, isValidHabousMonth } from '../app/services/habousFeed';
import { parseHabousIndex } from '../app/services/habousFeedFormat';

jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
const originalDecoder = global.TextDecoder;
beforeAll(() => { global.TextDecoder = NodeDecoder; });
afterAll(() => { global.TextDecoder = originalDecoder; });
beforeEach(() => { fetch.mockReset(); });

function ministryFile() {
    const cities = [
        [58, 'الدار البيضاء'], [1, 'الرباط'], [81, 'فاس'], [104, 'مراكش'], [14, 'طنجة'],
        [117, 'أكادير'], [99, 'مكناس'], [31, 'وجدة'], [7, 'القنيطرة'], [15, 'تطوان'],
    ];
    return {
        annee: 2028, mois: 2, fuseau: 'GMT',
        cols: ['Fajr', 'Chorouq', 'Dhuhr', 'Asr', 'Maghrib', 'Ishae'],
        villes: cities.map(([c, n]) => ({
            c, n, h: Array.from({ length: 29 }, () => ['05:00', '06:00', '12:00', '15:00', '18:00', '20:00']),
        })),
    };
}

function response(bytes, length = bytes.length) {
    const read = jest.fn().mockResolvedValueOnce({ done: false, value: bytes }).mockResolvedValue({ done: true });
    return {
        ok: true, headers: { get: () => String(length) },
        body: { getReader: () => ({ read, releaseLock: jest.fn() }) },
    };
}

function feed(data, transform = value => value) {
    const text = transform('(window.HORAIRES_MOIS=window.HORAIRES_MOIS||[]).push(' + JSON.stringify(data) + ');');
    const bytes = Buffer.from(text);
    const hash = createHash('sha256').update(bytes).digest('hex');
    fetch.mockResolvedValueOnce(response(bytes));
    return { month: '2028-02', version: hash.slice(0, 10) };
}

test('uses only official relative index links and refuses redirects and credentials', async () => {
    const html = '<script src="data/horaires-2028-02.js?v=abcdef1234"></script>' +
        '<script src="https://example.com/data/horaires-2028-03.js?v=0000000000"></script>';
    fetch.mockResolvedValue(response(Buffer.from(html)));
    expect(await listHabousMonths()).toEqual([{ month: '2028-02', version: 'abcdef1234' }]);
    expect(fetch).toHaveBeenCalledWith('https://www.habous.gov.ma/', expect.objectContaining({
        redirect: 'error', credentials: 'omit',
    }));
    expect(() => parseHabousIndex(html + html)).toThrow();
    expect(() => parseHabousIndex('Site under maintenance')).toThrow();
});

test('verifies published version and decodes a full GMT leap month for all ten cities', async () => {
    const descriptor = feed(ministryFile());
    const data = await fetchHabousMonth(descriptor);
    expect(fetch.mock.calls[0][0]).toBe('https://www.habous.gov.ma/data/horaires-2028-02.js?v=' + descriptor.version);
    expect(isValidHabousMonth(data)).toBe(true);
    expect(data.cities.Casablanca['2028-02-29'][0]).toBe('05:00');
    delete data.cities.Casablanca['2028-02-01'];
    expect(isValidHabousMonth(data)).toBe(false);
});

test.each([
    data => { data.fuseau = 'GMT+1'; },
    data => { data.mois = 3; },
    data => { data.cols.reverse(); },
    data => { data.villes.pop(); },
    data => { data.villes[0].n = 'Wrong city'; },
    data => { data.villes.push(data.villes[0]); },
    data => { data.villes[0].h.pop(); },
    data => { data.villes[0].h[0][2] = '15:01'; },
])('rejects incorrect ministry data (%#)', async mutate => {
    const data = ministryFile();
    mutate(data);
    await expect(fetchHabousMonth(feed(data))).rejects.toThrow();
});

test('rejects changed bytes and non-JSON wrappers', async () => {
    const descriptor = feed(ministryFile());
    await expect(fetchHabousMonth({ ...descriptor, version: 'abcd123456' })).rejects.toThrow(/checksum/i);
    await expect(fetchHabousMonth(feed(ministryFile(), text => text + 'unexpected();'))).rejects.toThrow();
});

test('blocks forged URLs, pre-cancelled jobs, and oversized bodies with or without a length header', async () => {
    await expect(fetchHabousMonth({ month: '//example.com', version: 'abcd123456' })).rejects.toThrow();
    const controller = new AbortController();
    controller.abort();
    await expect(listHabousMonths(controller.signal)).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(response(Buffer.from('x'), 10_000_000));
    await expect(listHabousMonths()).rejects.toThrow();
    fetch.mockResolvedValueOnce(response(new Uint8Array(600_000), 0));
    await expect(listHabousMonths()).rejects.toThrow(/size/);
});

test('cancels a download already in flight on opt-out or timeout', async () => {
    fetch.mockImplementation((_, { signal }) => new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('transport cancelled')));
    }));
    const controller = new AbortController();
    const cancelled = expect(listHabousMonths(controller.signal)).rejects.toThrow('transport cancelled');
    controller.abort();
    await cancelled;
    jest.useFakeTimers();
    try {
        const timedOut = expect(listHabousMonths()).rejects.toThrow('transport cancelled');
        jest.advanceTimersByTime(20_000);
        await timedOut;
    } finally {
        jest.useRealTimers();
    }
});
