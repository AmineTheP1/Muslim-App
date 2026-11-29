import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import bundled from '../data/habousTimes.json';
import { fetchHabousMonth, isValidHabousMonth, listHabousMonths } from './habousFeed';

const ENABLED = '@habous/wifi-sync-v1';
const CHECKED = '@habous/last-manifest-check-v1';
// One complete, validated month per record. A growing multi-year cache must
// not become a single oversized Android AsyncStorage row.
const MONTH_PREFIX = '@habous/timetable-v1/';
const CHECK_INTERVAL = 12 * 60 * 60 * 1000;
const RETRY_INTERVAL = 15 * 60 * 1000;
const onWifi = state => state?.type === 'WIFI' && state.isConnected === true && state.isInternetReachable !== false;

function withMonth(timetable, month) {
    const cities = { ...timetable.cities };
    for (const [name, days] of Object.entries(month.cities)) {
        cities[name] = { ...cities[name], days: { ...cities[name].days, ...days } };
    }
    return {
        ...timetable, cities,
        sources: { ...timetable.sources, [month.month]: { sha256: month.sha256 } },
    };
}

class HabousSyncStore {
    state = {
        ready: false, enabled: false, status: 'off', lastCheckedAt: null,
        timetable: bundled, revision: 0, settingError: false, retryOptOut: false,
    };
    listeners = new Set();
    preferenceWrite = Promise.resolve();
    mounted = false;
    pendingSetting = 0;
    nextRetry = 0;

    getSnapshot = () => this.state;
    subscribe = listener => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };
    update(values) {
        if (Object.entries(values).every(([key, value]) => this.state[key] === value)) return;
        this.state = { ...this.state, ...values };
        this.listeners.forEach(listener => listener());
    }

    async restore() {
        let enabled = false;
        let lastCheckedAt = null;
        let timetable = bundled;
        let settingError = false;
        try {
            enabled = (await AsyncStorage.getItem(ENABLED)) === 'true';
            const last = Number(await AsyncStorage.getItem(CHECKED));
            if (last > 0 && last <= Date.now()) lastCheckedAt = last;
            const keys = (await AsyncStorage.getAllKeys()).filter(key => key.startsWith(MONTH_PREFIX));
            for (const key of keys) {
                try {
                    const { data, baseSha } = JSON.parse(await AsyncStorage.getItem(key));
                    if (key !== MONTH_PREFIX + data.month || !isValidHabousMonth(data)) {
                        lastCheckedAt = null;
                        continue;
                    }
                    // A newer APK may carry a revised timetable. An override
                    // downloaded against an older bundled month must not mask it.
                    if ((bundled.sources[data.month]?.sha256 ?? null) === baseSha) {
                        timetable = withMonth(timetable, data);
                    }
                } catch {
                    // An unreadable record cannot invalidate other valid months.
                    lastCheckedAt = null;
                }
            }
        } catch {
            settingError = true;
        }
        this.update({ ready: true, enabled, settingError, lastCheckedAt, timetable, revision: 1 });
    }

    start = () => {
        this.mounted = true;
        this.active = AppState.currentState === 'active';
        const sub = AppState.addEventListener('change', state => {
            this.active = state === 'active';
            this.configure();
        });
        this.initialized ??= this.restore();
        this.initialized.then(() => this.configure());
        return () => {
            this.mounted = false;
            sub.remove();
            this.pause();
            this.releaseListener();
        };
    };

    setEnabled = async enabled => {
        if (!this.state.ready || typeof enabled !== 'boolean') return;
        const request = ++this.pendingSetting;
        this.pause();
        // Expo Network on iOS 8.x cancels its one NWPathMonitor on unsubscribe.
        // Keep that listener dormant until root cleanup so a later opt-in works.
        if (!enabled && Platform.OS !== 'ios') this.releaseListener();
        this.update({ enabled, status: enabled ? 'waiting-wifi' : 'off', settingError: false, retryOptOut: false });
        // Serialize toggles so a slower previous write cannot revert an opt-out.
        const write = this.preferenceWrite.then(() => enabled
            ? AsyncStorage.setItem(ENABLED, 'true')
            : AsyncStorage.removeItem(ENABLED).catch(() => AsyncStorage.setItem(ENABLED, 'false')));
        this.preferenceWrite = write.catch(() => {});
        try {
            await write;
        } catch {
            if (request === this.pendingSetting) {
                this.update({ enabled: false, status: 'off', settingError: true, retryOptOut: !enabled });
            }
        }
        if (request === this.pendingSetting) {
            this.pendingSetting = 0;
            this.nextRetry = 0;
            this.configure();
        }
    };

    stopRequest() {
        this.job?.abort();
        this.job = null;
    }
    pause() {
        this.stopRequest();
        clearInterval(this.timer);
        this.timer = null;
    }
    releaseListener() {
        this.networkListener?.remove();
        this.networkListener = null;
        this.network = null;
    }
    eligible() {
        return this.mounted && this.active && this.state.ready && this.state.enabled && !this.pendingSetting;
    }

    configure() {
        if (!this.eligible()) {
            this.pause();
            return;
        }
        // Browsers cannot reliably inspect their transport, and the ministry
        // does not support cross-origin reads. Never infer Wi-Fi from "online".
        if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
            this.update({ status: 'unavailable' });
            return;
        }
        try {
            if (!this.networkListener) {
                this.network = require('expo-network');
                this.networkListener = this.network.addNetworkStateListener(state => {
                    if (!this.eligible()) return;
                    if (onWifi(state)) {
                        this.check();
                    } else {
                        this.stopRequest();
                        this.update({ status: 'waiting-wifi' });
                    }
                });
            }
            this.timer ??= setInterval(() => this.check(), RETRY_INTERVAL);
            this.check();
        } catch {
            this.pause();
            this.update({ status: 'unavailable' });
        }
    }

    async check() {
        if (!this.eligible() || !this.network || this.job) return;
        const controller = new AbortController();
        const network = this.network;
        this.job = controller;
        const canDownload = async () => {
            const state = await network.getNetworkStateAsync();
            if (controller.signal.aborted || this.job !== controller) return false;
            if (onWifi(state)) return true;
            this.update({ status: 'waiting-wifi' });
            return false;
        };
        try {
            if (!await canDownload()) return;
            const now = Date.now();
            const elapsed = now - this.state.lastCheckedAt;
            if (this.state.lastCheckedAt && elapsed >= 0 && elapsed < CHECK_INTERVAL) {
                this.update({ status: 'current' });
                return;
            }
            if (now < this.nextRetry && this.nextRetry - now <= RETRY_INTERVAL) {
                this.update({ status: 'error' });
                return;
            }
            this.update({ status: 'syncing' });
            const months = await listHabousMonths(controller.signal);
            for (const entry of months) {
                if (this.state.timetable.sources[entry.month]?.sha256.startsWith(entry.version)) continue;
                if (!await canDownload()) return;
                const data = await fetchHabousMonth(entry, controller.signal);
                if (controller.signal.aborted) return;
                const baseSha = bundled.sources[data.month]?.sha256 ?? null;
                await AsyncStorage.setItem(MONTH_PREFIX + data.month, JSON.stringify({ data, baseSha }));
                this.update({ timetable: withMonth(this.state.timetable, data), revision: this.state.revision + 1 });
                if (controller.signal.aborted) return;
            }
            if (controller.signal.aborted) return;
            const checked = Date.now();
            await AsyncStorage.setItem(CHECKED, String(checked));
            this.update({ lastCheckedAt: checked });
            if (!controller.signal.aborted) this.update({ status: 'current' });
            this.nextRetry = 0;
        } catch {
            if (!controller.signal.aborted) {
                this.nextRetry = Date.now() + RETRY_INTERVAL;
                this.update({ status: 'error' });
            }
        } finally {
            if (this.job === controller) this.job = null;
        }
    }
}

export default new HabousSyncStore();
