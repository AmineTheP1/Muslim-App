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

}

export default LocationService;
