import { fetch } from 'expo/fetch';
import { sha256 } from 'js-sha256';
import { parseHabousIndex, parseHabousMonth, validDescriptor } from './habousFeedFormat';

export { isValidHabousMonth } from './habousFeedFormat';

const HOME = 'https://www.habous.gov.ma/';
const TIMEOUT_MS = 20_000;
// November 2026 was ~21 KiB for the index and ~285 KiB for a full-country month.
const INDEX_LIMIT = 512 * 1024;
const MONTH_LIMIT = 2 * 1024 * 1024;

async function download(url, limit, signal) {
    const request = new AbortController();
    const abort = () => request.abort();
    if (signal?.aborted) throw new Error('Timetable sync cancelled');
    signal?.addEventListener('abort', abort);
    const timer = setTimeout(abort, TIMEOUT_MS);
    try {
        const response = await fetch(url, {
            signal: request.signal, credentials: 'omit', redirect: 'error', cache: 'no-cache',
        });
        if (!response.ok || !response.body || Number(response.headers.get('content-length')) > limit) {
            throw new Error('Habous timetable download unavailable');
        }
        const reader = response.body.getReader();
        const chunks = [];
        let size = 0;
        try {
            while (true) {
                const { value, done } = await reader.read();
                if (request.signal.aborted) throw new Error('Timetable sync cancelled');
                if (done) break;
                size += value.byteLength;
                if (size > limit) throw new Error('Habous response exceeds size limit');
                chunks.push(value);
            }
        } finally {
            reader.releaseLock();
        }
        const bytes = new Uint8Array(size);
        let offset = 0;
        for (const chunk of chunks) {
            bytes.set(chunk, offset);
            offset += chunk.length;
        }
        return bytes;
    } catch (error) {
        abort();
        throw error;
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
    }
}

export async function listHabousMonths(signal) {
    const bytes = await download(HOME, INDEX_LIMIT, signal);
    return parseHabousIndex(new TextDecoder().decode(bytes));
}

export async function fetchHabousMonth(descriptor, signal) {
    if (!validDescriptor(descriptor)) throw new Error('Invalid Habous month or version');
    const { month, version } = descriptor;
    const url = HOME + 'data/horaires-' + month + '.js?v=' + version;
    const bytes = await download(url, MONTH_LIMIT, signal);
    return parseHabousMonth(new TextDecoder().decode(bytes), descriptor, sha256(bytes));
}
