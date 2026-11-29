jest.mock('react-native', () => ({
    AppState: { currentState: 'active', addEventListener: jest.fn(() => ({ remove: jest.fn() })) },
    Platform: { OS: 'android' },
}));
jest.mock('expo-network', () => ({
    addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })),
    getNetworkStateAsync: jest.fn(),
}));
jest.mock('@react-native-async-storage/async-storage', () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../app/services/habousFeed', () => ({
    listHabousMonths: jest.fn(), fetchHabousMonth: jest.fn(),
    isValidHabousMonth: require('../app/services/habousFeedFormat').isValidHabousMonth,
}));

import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import * as feed from '../app/services/habousFeed';
import bundled from '../app/data/habousTimes.json';
import sync from '../app/services/HabousSync';

const wifi = { type: 'WIFI', isConnected: true, isInternetReachable: true };
const sha256 = 'a'.repeat(64);
const entry = { month: '2026-12', version: sha256.slice(0, 10) };
const data = { ...entry, sha256, cities: Object.fromEntries(Object.keys(bundled.cities).map(name => [
    name, Object.fromEntries(Array.from({ length: 31 }, (_, i) => [
        '2026-12-' + String(i + 1).padStart(2, '0'), ['05:00', '07:00', '12:00', '15:00', '18:00', '20:00'],
    ])),
])) };
const flush = () => new Promise(resolve => setImmediate(resolve));
const Store = sync.constructor;
let store;
let cleanup;
const launch = async () => {
    store = new Store();
    cleanup = store.start();
    await flush();
};
const changeNetwork = async state => {
    Network.getNetworkStateAsync.mockResolvedValue(state);
    Network.addNetworkStateListener.mock.lastCall[0](state);
    await flush();
};

beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    Platform.OS = 'android';
    AppState.currentState = 'active';
    Network.getNetworkStateAsync.mockResolvedValue(wifi);
    feed.listHabousMonths.mockResolvedValue([entry]);
    feed.fetchHabousMonth.mockResolvedValue(data);
});
afterEach(() => cleanup?.());

test('fresh install does not check the host; unsupported or unknown transports cannot fetch', async () => {
    await launch();
    expect(store.getSnapshot()).toMatchObject({ enabled: false, status: 'off', ready: true });
    expect(Network.addNetworkStateListener).not.toHaveBeenCalled();
    for (const type of ['CELLULAR', 'ETHERNET', 'UNKNOWN', 'NONE']) {
        Network.getNetworkStateAsync.mockResolvedValue({ ...wifi, type });
        await store.setEnabled(true);
        await flush();
        expect(store.getSnapshot().status).toBe('waiting-wifi');
    }
    expect(feed.listHabousMonths).not.toHaveBeenCalled();
    expect(feed.fetchHabousMonth).not.toHaveBeenCalled();
});

test('enabled browser fails closed before contacting the ministry', async () => {
    Platform.OS = 'web';
    await launch();
    await store.setEnabled(true);
    expect(store.getSnapshot().status).toBe('unavailable');
    expect(feed.listHabousMonths).not.toHaveBeenCalled();
});

test('reconnect downloads only new versions, keeps old days, restores cache on disabled offline launch', async () => {
    Network.getNetworkStateAsync.mockResolvedValue({ type: 'NONE', isConnected: false });
    feed.listHabousMonths.mockResolvedValue([
        { month: '2026-11', version: bundled.sources['2026-11'].sha256.slice(0, 10) }, entry,
    ]);
    await launch();
    await store.setEnabled(true);
    await flush();
    await changeNetwork(wifi);
    expect(feed.fetchHabousMonth).toHaveBeenCalledTimes(1);
    const { timetable, status } = store.getSnapshot();
    expect(status).toBe('current');
    expect(timetable.cities.Casablanca.days['2026-12-01']).toEqual(data.cities.Casablanca['2026-12-01']);
    expect(timetable.cities.Casablanca.days['2026-11-29']).toEqual(bundled.cities.Casablanca.days['2026-11-29']);
    await changeNetwork(wifi);
    expect(feed.listHabousMonths).toHaveBeenCalledTimes(1);
    await store.setEnabled(false);
    cleanup();
    await launch();
    expect(store.getSnapshot()).toMatchObject({ status: 'off', enabled: false, timetable });
    expect(feed.listHabousMonths).toHaveBeenCalledTimes(1);
});

test.each(['opt-out', 'cellular', 'background'])('%s cancels an in-flight check and prevents the month download', async reason => {
    let finish;
    feed.listHabousMonths.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    await launch();
    await store.setEnabled(true);
    await flush();
    const [signal] = feed.listHabousMonths.mock.lastCall;
    if (reason === 'opt-out') await store.setEnabled(false);
    if (reason === 'cellular') await changeNetwork({ ...wifi, type: 'CELLULAR' });
    if (reason === 'background') AppState.addEventListener.mock.lastCall[1]('background');
    expect(signal.aborted).toBe(true);
    finish([entry]);
    await flush();
    expect(feed.fetchHabousMonth).not.toHaveBeenCalled();
});

test('re-reads the active transport before every file even if no connectivity change event arrives', async () => {
    Network.getNetworkStateAsync.mockResolvedValueOnce(wifi).mockResolvedValue({ ...wifi, type: 'CELLULAR' });
    await launch();
    await store.setEnabled(true);
    await flush();
    expect(feed.listHabousMonths).toHaveBeenCalledTimes(1);
    expect(feed.fetchHabousMonth).not.toHaveBeenCalled();
    expect(store.getSnapshot().status).toBe('waiting-wifi');
});

test('a failed month keeps the existing data and retries on a later foreground session', async () => {
    const clock = jest.spyOn(Date, 'now');
    const start = Date.now();
    try {
        clock.mockReturnValue(start);
        feed.fetchHabousMonth.mockRejectedValueOnce(new Error('offline'));
        await launch();
        await store.setEnabled(true);
        await flush();
        expect(store.getSnapshot()).toMatchObject({ status: 'error', timetable: bundled });
        AppState.addEventListener.mock.lastCall[1]('background');
        clock.mockReturnValue(start + 16 * 60 * 1000);
        AppState.addEventListener.mock.lastCall[1]('active');
        await flush();
        expect(store.getSnapshot().status).toBe('current');
    } finally {
        clock.mockRestore();
    }
});

test('failed opt-out uses a second storage operation and offers a safe retry if both fail', async () => {
    await launch();
    await store.setEnabled(true);
    await flush();
    AsyncStorage.removeItem.mockRejectedValueOnce(new Error('write failed'));
    AsyncStorage.setItem.mockRejectedValueOnce(new Error('write failed'));
    await store.setEnabled(false);
    expect(store.getSnapshot()).toMatchObject({ enabled: false, status: 'off', retryOptOut: true });
    expect(Network.addNetworkStateListener.mock.results[0].value.remove).toHaveBeenCalled();
    const calls = feed.listHabousMonths.mock.calls.length;
    // If deletion still fails, writing "false" is sufficient to persist opt-out.
    AsyncStorage.removeItem.mockRejectedValueOnce(new Error('delete failed'));
    await store.setEnabled(false);
    cleanup();
    await launch();
    expect(store.getSnapshot()).toMatchObject({ enabled: false, status: 'off', retryOptOut: false });
    expect(feed.listHabousMonths).toHaveBeenCalledTimes(calls);
});
