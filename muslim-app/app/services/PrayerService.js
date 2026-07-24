import { Coordinates, CalculationMethod, PrayerTimes, Madhab, Qibla } from 'adhan';

class PrayerService {
    static METHODS = {
        MWL: 'MuslimWorldLeague',
        ISNA: 'NorthAmerica',
        EGYPT: 'Egyptian',
        MAKKAH: 'UmmAlQura',
        KARACHI: 'Karachi',
        DUBAI: 'Dubai',
        KUWAIT: 'Kuwait',
        QATAR: 'Qatar',
        SINGAPORE: 'Singapore',
        TEHRAN: 'Tehran',
        TURKEY: 'Turkey',
    };

    static METHOD_LABELS = {
        MWL: 'Muslim World League',
        ISNA: 'ISNA (North America)',
        EGYPT: 'Egyptian Authority',
        MAKKAH: 'Umm al-Qura (Makkah)',
        KARACHI: 'University of Karachi',
        DUBAI: 'Dubai',
        KUWAIT: 'Kuwait',
        QATAR: 'Qatar',
        SINGAPORE: 'Singapore',
        TEHRAN: 'Tehran',
        TURKEY: 'Türkiye (Diyanet)',
    };

    static DEFAULT_METHOD = 'MWL';

    static DEFAULT_ASR_METHOD = 'Standard';

    static PRAYER_ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

    static validateCoordinates(latitude, longitude) {
        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            throw new Error('Invalid coordinates');
        }
    }

    static getCalculationParameters(methodName = this.DEFAULT_METHOD, asrMethod = this.DEFAULT_ASR_METHOD) {
        const normalizedMethod = Object.prototype.hasOwnProperty.call(this.METHODS, methodName)
            ? methodName
            : this.DEFAULT_METHOD;
        const factoryName = this.METHODS[normalizedMethod];
        const factory = CalculationMethod[factoryName];

        if (typeof factory !== 'function') {
            throw new Error(`Unsupported calculation method: ${normalizedMethod}`);
        }

        const params = factory();
        params.madhab = asrMethod === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;
        return params;
    }

    /**
     * Adhan expects the year, month and day for the location whose prayer times
     * are being calculated. Convert the instant to that city's civil date, but
     * keep it as a local Date because Adhan reads it with getFullYear/getMonth.
     */
    static getCalculationDate(date = new Date(), timeZone) {
        if (!timeZone) {
            return date;
        }

        try {
            const parts = new Intl.DateTimeFormat('en-CA', {
                timeZone,
                year: 'numeric',
                month: 'numeric',
                day: 'numeric',
            }).formatToParts(date);
            const values = parts.reduce((result, part) => {
                if (part.type !== 'literal') {
                    result[part.type] = Number(part.value);
                }
                return result;
            }, {});

            if (!values.year || !values.month || !values.day) {
                return date;
            }

            // Noon avoids daylight-saving transitions that can occur at midnight.
            return new Date(values.year, values.month - 1, values.day, 12, 0, 0, 0);
        } catch (error) {
            console.warn(`Could not use timezone "${timeZone}", using the device date instead.`, error);
            return date;
        }
    }

    static buildPrayerTimes(latitude, longitude, calculationDate, methodName, asrMethod) {
        this.validateCoordinates(latitude, longitude);
        const coordinates = new Coordinates(latitude, longitude);
        const params = this.getCalculationParameters(methodName, asrMethod);
        return {
            coordinates,
            prayerTimes: new PrayerTimes(coordinates, calculationDate, params),
        };
    }

    /**
     * Calculate prayer times for a location
     */
    static calculatePrayerTimes(
        latitude,
        longitude,
        date = new Date(),
        methodName = this.DEFAULT_METHOD,
        asrMethod = this.DEFAULT_ASR_METHOD,
        timeZone
    ) {
        const calculationDate = this.getCalculationDate(date, timeZone);
        const { coordinates, prayerTimes } = this.buildPrayerTimes(
            latitude,
            longitude,
            calculationDate,
            methodName,
            asrMethod
        );

        return {
            fajr: prayerTimes.fajr,
            sunrise: prayerTimes.sunrise,
            dhuhr: prayerTimes.dhuhr,
            asr: prayerTimes.asr,
            maghrib: prayerTimes.maghrib,
            isha: prayerTimes.isha,
            qibla: Qibla(coordinates),
        };
    }

    /**
     * Get current prayer name
     */
    static getCurrentPrayer(
        latitude,
        longitude,
        date = new Date(),
        methodName = this.DEFAULT_METHOD,
        asrMethod = this.DEFAULT_ASR_METHOD,
        timeZone
    ) {
        const calculationDate = this.getCalculationDate(date, timeZone);
        const { prayerTimes } = this.buildPrayerTimes(
            latitude,
            longitude,
            calculationDate,
            methodName,
            asrMethod
        );
        return prayerTimes.currentPrayer(date);
    }

    /**
     * Get next prayer name and time
     */
    static getNextPrayer(
        latitude,
        longitude,
        date = new Date(),
        methodName = this.DEFAULT_METHOD,
        asrMethod = this.DEFAULT_ASR_METHOD,
        timeZone
    ) {
        const calculationDate = this.getCalculationDate(date, timeZone);
        const { prayerTimes } = this.buildPrayerTimes(
            latitude,
            longitude,
            calculationDate,
            methodName,
            asrMethod
        );
        const nextName = this.PRAYER_ORDER.find(name => {
            const prayerTime = prayerTimes[name];
            return prayerTime instanceof Date &&
                !Number.isNaN(prayerTime.getTime()) &&
                prayerTime.getTime() > date.getTime();
        });

        if (nextName) {
            return {
                name: nextName,
                time: prayerTimes[nextName],
            };
        }

        const tomorrow = new Date(
            calculationDate.getFullYear(),
            calculationDate.getMonth(),
            calculationDate.getDate() + 1,
            12,
            0,
            0,
            0
        );
        const { prayerTimes: tomorrowPrayerTimes } = this.buildPrayerTimes(
            latitude,
            longitude,
            tomorrow,
            methodName,
            asrMethod
        );

        return {
            name: 'fajr',
            time: tomorrowPrayerTimes.fajr,
        };
    }

    /**
     * Calculate time remaining until next prayer
     */
    static getTimeUntilNextPrayer(nextPrayerTime) {
        const now = new Date();
        const prayerTimestamp = nextPrayerTime instanceof Date
            ? nextPrayerTime.getTime()
            : new Date(nextPrayerTime).getTime();

        if (Number.isNaN(prayerTimestamp)) {
            throw new Error('Invalid next prayer time');
        }

        const diff = Math.max(0, prayerTimestamp - now.getTime());
        const totalSeconds = Math.ceil(diff / 1000);
        const hours = Math.floor(totalSeconds / (60 * 60));
        const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
        const seconds = totalSeconds % 60;

        return { hours, minutes, seconds, totalMilliseconds: diff };
    }

    /**
     * Get Hijri date using Intl.DateTimeFormat 
     */
    static getHijriDate(date = new Date(), timeZone) {
        try {
            const options = {
                calendar: 'islamic-umalqura',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                weekday: 'long',
                ...(timeZone ? { timeZone } : {}),
            };
            const formatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', options);
            const formattedDate = formatter.format(date);

            return {
                formatted: formattedDate + ' هـ'
            };
        } catch (error) {
            console.error('Error getting Hijri date:', error);
            return {
                formatted: 'التاريخ الهجري غير متاح'
            };
        }
    }

    static getArabicWeekday(date = new Date()) {
        const weekdays = [
            'الأحد',    // Sunday
            'الإثنين',  // Monday
            'الثلاثاء', // Tuesday
            'الأربعاء', // Wednesday
            'الخميس',   // Thursday
            'الجمعة',   // Friday
            'السبت'     // Saturday
        ];
        return weekdays[date.getDay()];
    }

    /**
     * Format time for display - defaults to 24-hour format
     */
    static formatTime(date, use24Hour = true, timeZone) {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
            return '--:--';
        }

        try {
            return new Intl.DateTimeFormat(use24Hour ? 'en-GB' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: !use24Hour,
                ...(timeZone ? { timeZone } : {}),
            }).format(date);
        } catch (error) {
            console.warn(`Could not format time in timezone "${timeZone}".`, error);
            const hours = date.getHours();
            const minutes = date.getMinutes().toString().padStart(2, '0');
            if (use24Hour) {
                return `${hours.toString().padStart(2, '0')}:${minutes}`;
            }
            const period = hours >= 12 ? 'PM' : 'AM';
            return `${hours % 12 || 12}:${minutes} ${period}`;
        }
    }

    static getQiblahDirection(latitude, longitude) {
        this.validateCoordinates(latitude, longitude);
        return Qibla(new Coordinates(latitude, longitude));
    }

    /**
     * Get Arabic prayer name
     */
    static getArabicPrayerName(englishName) {
        const arabicNames = {
            'fajr': 'الفجر',
            'sunrise': 'الشروق',
            'dhuhr': 'الظهر',
            'asr': 'العصر',
            'maghrib': 'المغرب',
            'isha': 'العشاء',
        };
        return arabicNames[englishName.toLowerCase()] || englishName;
    }
}

export default PrayerService;
