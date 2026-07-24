import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import Screen from '../components/Screen';
import { colors, spacing, typography } from '../styles/theme';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';
import { getDeviceTimeZone, MAJOR_CITIES } from '../data/cities';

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
            // GPS coordinates are enough for prayer calculations. Avoid reverse
            // geocoding so this flow remains fully local and works offline.
            const coordinates = await LocationService.getCurrentLocation();
            const location = {
                ...coordinates,
                city: 'Current location',
                country: 'Device GPS',
                timezone: getDeviceTimeZone(),
            };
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
            accessibilityRole="button"
            accessibilityLabel={`Select ${item.city}, ${item.country}`}
        >
            <View>
                <Text style={styles.cityName}>{item.city}</Text>
                <Text style={styles.countryName}>{item.country}</Text>
            </View>
            <Text style={styles.timezone}>{item.timezone}</Text>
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
                    autoCorrect={false}
                    accessibilityLabel="Search cities"
                />
            </View>

            <TouchableOpacity
                style={styles.currentLocationButton}
                onPress={handleUseCurrentLocation}
                disabled={loadingLocation}
                accessibilityRole="button"
                accessibilityLabel="Use current GPS location"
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
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No offline city matches your search.</Text>
                }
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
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
    timezone: {
        fontSize: typography.fontSize.xs,
        color: colors.textSecondary,
        marginLeft: spacing.m,
        textAlign: 'right',
        flexShrink: 1,
    },
    emptyText: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.m,
        textAlign: 'center',
        paddingVertical: spacing.xl,
    },
});

export default CitySelectionScreen;
