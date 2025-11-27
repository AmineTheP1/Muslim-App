import * as Location from 'expo-location';

class LocationService {
    /**
     * Request location permissions
     */
    static async requestPermissions() {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            return status === 'granted';
        } catch (error) {
            console.error('Error requesting location permission:', error);
            return false;
        }
    }

    /**
     * Get current location coordinates
     */
    static async getCurrentLocation() {
        try {
            const hasPermission = await this.requestPermissions();

            if (!hasPermission) {
                throw new Error('Location permission denied');
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            return {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                accuracy: location.coords.accuracy,
            };
        } catch (error) {
            console.error('Error getting location:', error);
            throw error;
        }
    }

    /**
     * Reverse geocode to get city name
     */
    static async getCityFromCoordinates(latitude, longitude) {
        try {
            const results = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            if (results && results.length > 0) {
                const location = results[0];
                return {
                    city: location.city || location.subregion || 'Unknown',
                    country: location.country || 'Unknown',
                    region: location.region,
                    timezone: location.timezone,
                };
            }

            return null;
        } catch (error) {
            console.error('Error reverse geocoding:', error);
            return null;
        }
    }

    /**
     * Get complete location info (coordinates + city)
     */
    static async getCompleteLocation() {
        try {
            const coords = await this.getCurrentLocation();
            const cityInfo = await this.getCityFromCoordinates(coords.latitude, coords.longitude);

            return {
                ...coords,
                ...cityInfo,
            };
        } catch (error) {
            console.error('Error getting complete location:', error);
            throw error;
        }
    }
}

export default LocationService;
