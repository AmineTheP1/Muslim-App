import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';
import QuranListScreen from '../screens/QuranListScreen';
import QuranReaderScreen from '../screens/QuranReaderScreen';
import PrayerTimesScreen from '../screens/PrayerTimesScreen';
import CitySelectionScreen from '../screens/CitySelectionScreen';
import { colors } from '../styles/theme';

const Stack = createStackNavigator();

const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colors.primary,
                    },
                    headerTintColor: colors.white,
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                    cardStyle: { backgroundColor: colors.background },
                }}
            >
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{ title: 'Muslim App', headerShown: false }}
                />
                <Stack.Screen
                    name="QuranList"
                    component={QuranListScreen}
                    options={{ title: 'Surahs' }}
                />
                <Stack.Screen
                    name="QuranReader"
                    component={QuranReaderScreen}
                    options={{ title: 'Read' }}
                />
                <Stack.Screen
                    name="PrayerTimes"
                    component={PrayerTimesScreen}
                    options={{ title: 'Prayer Times' }}
                />
                <Stack.Screen
                    name="CitySelection"
                    component={CitySelectionScreen}
                    options={{ title: 'Select City' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
