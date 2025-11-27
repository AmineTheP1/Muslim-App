import * as Notifications from 'expo-notifications';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

class NotificationService {
    /**
     * Request notification permissions
     */
    static async requestPermissions() {
        try {
            const { status } = await Notifications.requestPermissionsAsync();
            return status === 'granted';
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return false;
        }
    }

    /**
     * Schedule notification for a specific prayer time
     */
    static async schedulePrayerNotification(prayerName, prayerTime, offsetMinutes = 0) {
        try {
            const hasPermission = await this.requestPermissions();

            if (!hasPermission) {
                console.log('Notification permission denied');
                return null;
            }

            // Calculate trigger time with offset
            const triggerTime = new Date(prayerTime);
            triggerTime.setMinutes(triggerTime.getMinutes() + offsetMinutes);

            // Don't schedule if time has passed
            if (triggerTime < new Date()) {
                return null;
            }

            const notificationId = await Notifications.scheduleNotificationAsync({
                content: {
                    title: `${prayerName} Prayer Time`,
                    body: `It's time for ${prayerName} prayer`,
                    sound: 'default',
                    priority: Notifications.AndroidNotificationPriority.HIGH,
                    vibrate: [0, 250, 250, 250],
                },
                trigger: {
                    date: triggerTime,
                },
            });

            return notificationId;
        } catch (error) {
            console.error('Error scheduling notification:', error);
            return null;
        }
    }

    /**
     * Schedule all daily prayer notifications
     */
    static async scheduleAllPrayerNotifications(prayerTimes, preferences = {}) {
        try {
            // Cancel all existing notifications first
            await this.cancelAllNotifications();

            const notificationIds = {};
            const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

            for (const prayer of prayers) {
                // Check if notifications are enabled for this prayer
                if (preferences[`${prayer}Enabled`] !== false) {
                    const offset = preferences[`${prayer}Offset`] || 0;
                    const id = await this.schedulePrayerNotification(
                        prayer.charAt(0).toUpperCase() + prayer.slice(1),
                        prayerTimes[prayer],
                        offset
                    );

                    if (id) {
                        notificationIds[prayer] = id;
                    }
                }
            }

            console.log('Scheduled notifications:', notificationIds);
            return notificationIds;
        } catch (error) {
            console.error('Error scheduling all notifications:', error);
            return {};
        }
    }

    /**
     * Cancel all scheduled notifications
     */
    static async cancelAllNotifications() {
        try {
            await Notifications.cancelAllScheduledNotificationsAsync();
            console.log('All notifications cancelled');
        } catch (error) {
            console.error('Error cancelling notifications:', error);
        }
    }

    /**
     * Cancel specific notification
     */
    static async cancelNotification(notificationId) {
        try {
            await Notifications.cancelScheduledNotificationAsync(notificationId);
        } catch (error) {
            console.error('Error cancelling notification:', error);
        }
    }

    /**
     * Get all scheduled notifications
     */
    static async getScheduledNotifications() {
        try {
            return await Notifications.getAllScheduledNotificationsAsync();
        } catch (error) {
            console.error('Error getting scheduled notifications:', error);
            return [];
        }
    }
}

export default NotificationService;
