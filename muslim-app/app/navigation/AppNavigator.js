import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';
import QuranListScreen from '../screens/QuranListScreen';
import QuranReaderScreen from '../screens/QuranReaderScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import PrayerTimesScreen from '../screens/PrayerTimesScreen';
import CitySelectionScreen from '../screens/CitySelectionScreen';
import AsmaUlHusnaScreen from '../screens/AsmaUlHusnaScreen';
import AdhkarScreen from '../screens/AdhkarScreen';
import HadithSeerahScreen from '../screens/HadithSeerahScreen';
import QiblahScreen from '../screens/QiblahScreen';
import TasbihScreen from '../screens/TasbihScreen';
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
                    options={{ title: 'إقرأ', headerShown: false }}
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
                    name="Bookmarks"
                    component={BookmarksScreen}
                    options={{ title: 'Bookmarks' }}
                />
                <Stack.Screen
                    name="PrayerTimes"
                    component={PrayerTimesScreen}
                    options={{ title: 'Prayer Times' }}
                />
                <Stack.Screen
                    name="AsmaUlHusna"
                    component={AsmaUlHusnaScreen}
                    options={{ title: 'Asma Ul Husna' }}
                />
                <Stack.Screen
                    name="Adhkar"
                    component={AdhkarScreen}
                    options={{ title: 'Adhkar' }}
                />
                <Stack.Screen
                    name="HadithSeerah"
                    component={HadithSeerahScreen}
                    options={{ title: 'Hadith & Seerah' }}
                />
                <Stack.Screen
                    name="CitySelection"
                    component={CitySelectionScreen}
                    options={{ title: 'Select City' }}
                />
                <Stack.Screen
                    name="Qiblah"
                    component={QiblahScreen}
                    options={{ title: 'Qiblah Direction' }}
                />
                <Stack.Screen
                    name="Tasbih"
                    component={TasbihScreen}
                    options={{ title: 'Tasbih' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
