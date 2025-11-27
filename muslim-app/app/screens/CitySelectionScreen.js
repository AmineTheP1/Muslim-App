import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography } from '../styles/theme';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';

// A small list of major cities for demonstration
// In a real app, this would come from an API or a larger local database
const MAJOR_CITIES = [
    { city: 'Casablanca', country: 'Morocco', latitude: 33.5731, longitude: -7.5898 },
    { city: 'Rabat', country: 'Morocco', latitude: 34.0209, longitude: -6.8416 },
    { city: 'Fes', country: 'Morocco', latitude: 34.0331, longitude: -5.0003 },
    { city: 'Marrakech', country: 'Morocco', latitude: 31.6295, longitude: -7.9811 },
    { city: 'Tangier', country: 'Morocco', latitude: 35.7595, longitude: -5.8340 },
    { city: 'Agadir', country: 'Morocco', latitude: 30.4278, longitude: -9.5981 },
    { city: 'Meknes', country: 'Morocco', latitude: 33.8935, longitude: -5.5547 },
    { city: 'Oujda', country: 'Morocco', latitude: 34.6814, longitude: -1.9076 },
    { city: 'Kenitra', country: 'Morocco', latitude: 34.2610, longitude: -6.5802 },
    { city: 'Tetouan', country: 'Morocco', latitude: 35.5785, longitude: -5.3684 },
    { city: 'Mecca', country: 'Saudi Arabia', latitude: 21.4225, longitude: 39.8262 },
    { city: 'Medina', country: 'Saudi Arabia', latitude: 24.5247, longitude: 39.5692 },
    { city: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
    { city: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.0060 },
    { city: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522 },
    { city: 'Istanbul', country: 'Turkey', latitude: 41.0082, longitude: 28.9784 },
    { city: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708 },
    { city: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357 },
    { city: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456 },
    { city: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.1390, longitude: 101.6869 },
    { city: 'Riyadh', country: 'Saudi Arabia', latitude: 24.7136, longitude: 46.6753 },
    { city: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011 },
    { city: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125 },
    { city: 'Tehran', country: 'Iran', latitude: 35.6892, longitude: 51.3890 },
    { city: 'Baghdad', country: 'Iraq', latitude: 33.3152, longitude: 44.3661 },
    { city: 'Doha', country: 'Qatar', latitude: 25.2854, longitude: 51.5310 },
    { city: 'Kuwait City', country: 'Kuwait', latitude: 29.3759, longitude: 47.9774 },
    { city: 'Amman', country: 'Jordan', latitude: 31.9454, longitude: 35.9284 },
    { city: 'Muscat', country: 'Oman', latitude: 23.5859, longitude: 58.4059 },
    { city: 'Manama', country: 'Bahrain', latitude: 26.2285, longitude: 50.5860 },
    { city: 'Tunis', country: 'Tunisia', latitude: 36.8065, longitude: 10.1815 },
    { city: 'Algiers', country: 'Algeria', latitude: 36.7538, longitude: 3.0588 },
    { city: 'Berlin', country: 'Germany', latitude: 52.5200, longitude: 13.4050 },
    { city: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832 },
    { city: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093 },
    { city: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
    { city: 'Moscow', country: 'Russia', latitude: 55.7558, longitude: 37.6173 },
];

const CitySelectionScreen = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredCities, setFilteredCities] = useState(MAJOR_CITIES);
    const [loadingLocation, setLoadingLocation] = useState(false);

    useEffect(() => {
        if (searchQuery) {
            const lower = searchQuery.toLowerCase();
            const filtered = MAJOR_CITIES.filter(
                item =>
                    item.city.toLowerCase().includes(lower) ||
                    item.country.toLowerCase().includes(lower)
            );
            setFilteredCities(filtered);
        } else {
            setFilteredCities(MAJOR_CITIES);
        }
    }, [searchQuery]);

    const handleSelectCity = async (cityData) => {
        try {
            await StorageService.saveLocation(cityData);
            navigation.goBack();
        } catch (error) {
            console.error('Error saving location:', error);
            Alert.alert('Error', 'Failed to save selected location.');
        }
    };

    const handleUseCurrentLocation = async () => {
        setLoadingLocation(true);
        try {
            const location = await LocationService.getCompleteLocation();
            await StorageService.saveLocation(location);
            navigation.goBack();
        } catch (error) {
            console.error('Error getting current location:', error);
            Alert.alert(
                'Location Error',
                'Could not get your current location. Please check permissions or select a city manually.'
            );
        } finally {
            setLoadingLocation(false);
        }
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.cityItem}
            onPress={() => handleSelectCity(item)}
        >
            <Text style={styles.cityName}>{item.city}</Text>
            <Text style={styles.countryName}>{item.country}</Text>
        </TouchableOpacity>
    );

    return (
        <Screen style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Select City</Text>
            </View>

            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search city or country..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor={colors.textSecondary}
                />
            </View>

            <TouchableOpacity
                style={styles.currentLocationButton}
                onPress={handleUseCurrentLocation}
                disabled={loadingLocation}
            >
                {loadingLocation ? (
                    <ActivityIndicator size="small" color={colors.white} />
                ) : (
                    <Text style={styles.currentLocationText}>Use Current Location</Text>
                )}
            </TouchableOpacity>

            <FlatList
                data={filteredCities}
                renderItem={renderItem}
                keyExtractor={item => `${item.city}-${item.country}`}
                contentContainerStyle={styles.listContent}
            />
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        padding: spacing.m,
        backgroundColor: colors.primary,
    },
    title: {
        fontSize: typography.fontSize.xl,
        fontWeight: 'bold',
        color: colors.white,
    },
    searchContainer: {
        padding: spacing.m,
        backgroundColor: colors.primary,
        paddingBottom: spacing.l,
    },
    searchInput: {
        backgroundColor: colors.white,
        borderRadius: spacing.s,
        padding: spacing.m,
        fontSize: typography.fontSize.m,
        color: colors.text,
    },
    currentLocationButton: {
        backgroundColor: colors.secondary,
        padding: spacing.m,
        margin: spacing.m,
        borderRadius: spacing.s,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    currentLocationText: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: typography.fontSize.m,
    },
    listContent: {
        paddingHorizontal: spacing.m,
    },
    cityItem: {
        paddingVertical: spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    cityName: {
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
        color: colors.text,
    },
    countryName: {
        fontSize: typography.fontSize.s,
        color: colors.textSecondary,
        marginTop: 2,
    },
});

export default CitySelectionScreen;
