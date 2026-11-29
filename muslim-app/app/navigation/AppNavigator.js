import React from 'react';
import { Platform } from 'react-native';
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
                    headerTitleAlign: 'center',
                    cardStyle: {
                        backgroundColor: colors.background,
                        // Expo clips the document body. Keep the stack within the
                        // viewport so each screen's list receives wheel events.
                        ...Platform.select({ web: { flex: 1, minHeight: 0, overflow: 'hidden' } }),
                    },
                }}
            >
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{ title: 'اقرأ', headerShown: false }}
                />
                <Stack.Screen
                    name="QuranList"
                    component={QuranListScreen}
                    options={{ title: 'سور القرآن الكريم' }}
                />
                <Stack.Screen
                    name="QuranReader"
                    component={QuranReaderScreen}
                    options={{ title: 'القراءة' }}
                />
                <Stack.Screen
                    name="Bookmarks"
                    component={BookmarksScreen}
                    options={{ title: 'المفضلة' }}
                />
                <Stack.Screen
                    name="PrayerTimes"
                    component={PrayerTimesScreen}
                    options={{ title: 'مواقيت الصلاة' }}
                />
                <Stack.Screen
                    name="AsmaUlHusna"
                    component={AsmaUlHusnaScreen}
                    options={{ title: 'أسماء الله الحسنى' }}
                />
                <Stack.Screen
                    name="Adhkar"
                    component={AdhkarScreen}
                    options={{ title: 'الأذكار' }}
                />
                <Stack.Screen
                    name="HadithSeerah"
                    component={HadithSeerahScreen}
                    options={{ title: 'الحديث والسيرة' }}
                />
                <Stack.Screen
                    name="CitySelection"
                    component={CitySelectionScreen}
                    options={{ title: 'اختيار المدينة' }}
                />
                <Stack.Screen
                    name="Qiblah"
                    component={QiblahScreen}
                    options={{ title: 'اتجاه القبلة' }}
                />
                <Stack.Screen
                    name="Tasbih"
                    component={TasbihScreen}
                    options={{ title: 'التسبيح' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
