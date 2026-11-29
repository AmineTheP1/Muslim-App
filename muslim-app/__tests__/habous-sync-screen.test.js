import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import PrayerTimesScreen from '../app/screens/PrayerTimesScreen';
import HabousSync from '../app/services/HabousSync';
import habous from '../app/data/habousTimes.json';

jest.mock('../app/components/Screen', () => require('react-native').View);
jest.mock('../app/services/StorageService', () => ({ getLocation: jest.fn().mockResolvedValue(null) }));
jest.mock('../app/services/HabousSync', () => ({
    subscribe: jest.fn(),
    getSnapshot: jest.fn(),
    setEnabled: jest.fn().mockResolvedValue(undefined),
}));

test('native opt-in is available before choosing a city and can be turned off while waiting for Wi-Fi', async () => {
    let notify;
    let state = { enabled: false, ready: true, status: 'off', timetable: habous };
    HabousSync.getSnapshot.mockImplementation(() => state);
    HabousSync.subscribe.mockImplementation(listener => {
        notify = listener;
        return () => {};
    });
    const navigation = { isFocused: () => true, addListener: () => () => {} };
    await render(<PrayerTimesScreen navigation={navigation} />);
    const toggle = () => screen.getByLabelText('Update Habous times over Wi-Fi');
    expect(toggle().props.value).toBe(false);
    expect(HabousSync.setEnabled).not.toHaveBeenCalled();
    await fireEvent(toggle(), 'valueChange', true);
    expect(HabousSync.setEnabled).toHaveBeenCalledWith(true);

    await act(() => {
        state = { ...state, enabled: true, status: 'waiting-wifi' };
        notify();
    });
    expect(screen.getByText('Waiting for a confirmed Wi-Fi connection.')).toBeTruthy();
    await fireEvent(toggle(), 'valueChange', false);
    expect(HabousSync.setEnabled).toHaveBeenLastCalledWith(false);

    await act(() => {
        state = { ...state, enabled: false, status: 'off', retryOptOut: true, settingError: true };
        notify();
    });
    expect(screen.getByText(/updates may resume after restarting/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Retry saving off'));
    expect(HabousSync.setEnabled).toHaveBeenCalledTimes(3);
    expect(HabousSync.setEnabled).toHaveBeenLastCalledWith(false);
});
