import { Coordinates, CalculationMethod, PrayerTimes, Prayer, Qibla } from 'adhan';
import HijriDate from 'hijri-date';

class PrayerService {
    // Available calculation methods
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

    /**
     * Calculate prayer times for a location
     */
    static calculatePrayerTimes(latitude, longitude, date = new Date(), methodName = 'ISNA', asrMethod = 'Standard') {
        const coordinates = new Coordinates(latitude, longitude);
        const params = CalculationMethod[this.METHODS[methodName]]();

        // Set Asr calculation method
        if (asrMethod === 'Hanafi') {
            params.madhab = 'Hanafi';
        }

        const prayerTimes = new PrayerTimes(coordinates, date, params);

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
    static getCurrentPrayer(latitude, longitude) {
        const coordinates = new Coordinates(latitude, longitude);
        const params = CalculationMethod.NorthAmerica();
        const prayerTimes = new PrayerTimes(coordinates, new Date(), params);

        return prayerTimes.currentPrayer();
    }

    /**
     * Get next prayer name and time
     */
    static getNextPrayer(latitude, longitude) {
        const coordinates = new Coordinates(latitude, longitude);
        const params = CalculationMethod.NorthAmerica();
        let date = new Date();
        let prayerTimes = new PrayerTimes(coordinates, date, params);
        let next = prayerTimes.nextPrayer();
        let nextTime = prayerTimes.timeForPrayer(next);

        // If next prayer is None (after Isha), get Fajr for tomorrow
        if (next === 'none') {
            date.setDate(date.getDate() + 1);
            prayerTimes = new PrayerTimes(coordinates, date, params);
            next = 'fajr';
            nextTime = prayerTimes.fajr;
        }

        return {
            name: next,
            time: nextTime,
        };
    }

    /**
     * Calculate time remaining until next prayer
     */
    static getTimeUntilNextPrayer(nextPrayerTime) {
        const now = new Date();
        let diff = nextPrayerTime - now;

        // If diff is negative, it means next prayer is tomorrow (handled in getNextPrayer, but safety check)
        if (diff < 0) {
            // This shouldn't happen if getNextPrayer returns tomorrow's time, 
            // but if it does, we add 24 hours
            diff += 24 * 60 * 60 * 1000;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        return { hours, minutes, seconds, totalMilliseconds: diff };
    }

    /**
     * Get Hijri date
     */
    static getHijriDate(date = new Date()) {
        try {
            const hijri = new HijriDate(date);
            const day = hijri.getDate();
            const month = hijri.getMonth();
            // Fix for undefined year - try getFullYear, then year property, then estimate
            const year = hijri.getFullYear() || hijri.year || ((date.getFullYear() - 622) * 1.03);

            const weekday = this.getArabicWeekday(date);
            const monthName = this.getHijriMonthNameArabic(month);

            return {
                day: day,
                month: month + 1,
                year: year,
                monthName: this.getHijriMonthName(month),
                monthNameArabic: monthName,
                formatted: `${weekday} ${day} ${monthName} ${Math.floor(year)} هـ`,
            };
        } catch (error) {
            console.error('Error getting Hijri date:', error);
            return {
                day: 1,
                month: 1,
                year: 1446,
                monthName: 'Muharram',
                monthNameArabic: 'محرم',
                formatted: 'الخميس 1 محرم 1446 هـ',
            };
        }
    }

    static getHijriMonthName(month) {
        const months = [
            'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
            'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
            'Ramadan', 'Shawwal', 'Dhul-Qadah', 'Dhul-Hijjah'
        ];
        return months[month];
    }

    static getHijriMonthNameArabic(month) {
        const months = [
            'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
            'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان',
            'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
        ];
        return months[month];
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
    static formatTime(date, use24Hour = true) {
        const hours = date.getHours();
        const minutes = date.getMinutes();

        if (use24Hour) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }

        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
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
