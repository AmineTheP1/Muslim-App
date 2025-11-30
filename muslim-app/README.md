<<<<<<< HEAD
# بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ

**In the name of Allah, the Most Gracious, the Most Merciful**

---

# Muslim Resources Repository 🕌

A comprehensive collection of Islamic resources and applications for the Muslim community.

## 📚 Repository Contents

This repository contains:

### 1. **The Holy Quran** 📖
- Complete Quran text in JSON format
- All 114 Surahs with 6,236 Ayahs
- Arabic text with English transliteration
- Structured data ready for integration

### 2. **Hadith Collection** 📜
- Authentic Hadith compilations
- Organized and accessible format
- Ready for study and reference

### 3. **Muslim Mobile App** 📱
A beautiful, offline-first React Native mobile application featuring:
- Complete offline Quran reader
- Clean and spiritual user interface
- Arabic text with proper typography
- Fast and responsive performance
- Built with Expo and React Native

## 🗂️ Repository Structure

```
Muslim-App/
├── القرآن_الكريم.pdf        # Complete Quran (PDF format)
├── أحاديث.pdf              # Hadith collection (PDF format)
└── muslim-app/            # Mobile application
    ├── app/               # App source code
    │   ├── assets/        # Quran JSON data
    │   ├── components/    # Reusable components
    │   ├── database/      # SQLite setup
    │   ├── navigation/    # Navigation config
    │   ├── screens/       # App screens
    │   ├── services/      # Database services
    │   └── styles/        # Theme configuration
    ├── assets/            # App icons and images
    └── README.md          # App documentation
```

## 🚀 Getting Started

### For the Mobile App

Navigate to the `muslim-app` folder and follow the instructions in its README:

```bash
cd muslim-app
npm install
npx expo start
```

For detailed app documentation, see [muslim-app/README.md](./muslim-app/README.md)

### For Quran & Hadith PDFs

The repository includes:
- **القرآن_الكريم.pdf** - Complete Holy Quran in PDF format
- **أحاديث.pdf** - Hadith collection in PDF format

These can be downloaded and used for reading, study, or reference.

## 🎯 Purpose

This repository serves as a comprehensive Islamic resource hub, providing:
- Easy access to authentic Islamic texts
- A modern mobile application for daily use
- Structured data for developers building Islamic applications
- Educational resources for the Muslim community

## 🤝 Contributing

Contributions are welcome! Whether it's:
- Improving the mobile app
- Adding more Hadith collections
- Enhancing data quality
- Fixing bugs or issues

Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Quran data from [quran-json](https://github.com/risan/quran-json)
- Built with love for the Muslim community
- May Allah accept this work and make it beneficial

## 📞 Contact

For questions, suggestions, or issues, please open an issue on GitHub.

---

**جَزَاكَ ٱللَّٰهُ خَيْرًا** - May Allah reward you with goodness

**Made with ❤️ for the Ummah**
=======
# Muslim App 🕌

A beautiful, offline-first React Native mobile application for Muslims, featuring the complete Holy Quran with a clean and spiritual user interface.

## Features ✨

- **Complete Offline Quran** 📖
  - All 114 Surahs with 6,236 Ayahs
  - Arabic text with proper typography
  - English transliteration for each Surah
  - Revelation type (Meccan/Medinan)
  - Beautiful reading interface with Bismillah display

- **Spiritual Design** 🎨
  - Clean, modern UI with spiritual green theme
  - Smooth navigation and transitions
  - Optimized for reading comfort
  - Dark mode friendly

- **Offline First** 📱
  - SQLite database for complete offline access
  - No internet required after installation
  - Fast and responsive

## Tech Stack 🛠️

- **Framework**: React Native (Expo)
- **Navigation**: React Navigation (Stack Navigator)
- **Database**: SQLite (expo-sqlite)
- **Language**: JavaScript
- **State Management**: React Hooks

## Installation 🚀

### Prerequisites

- Node.js (v20.14.0 or higher recommended)
- npm or yarn
- Expo Go app on your mobile device (for testing)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/AmineTheP1/Muslim-App
cd muslim-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npx expo start
```

4. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

## Project Structure 📁

```
muslim-app/
├── app/
│   ├── assets/
│   │   └── quran/
│   │       └── quran_data.json      # Complete Quran data
│   ├── components/
│   │   └── Screen.js                # Reusable screen wrapper
│   ├── database/
│   │   └── db.js                    # SQLite database setup
│   ├── navigation/
│   │   └── AppNavigator.js          # Navigation configuration
│   ├── screens/
│   │   ├── HomeScreen.js            # Home screen
│   │   ├── QuranListScreen.js       # Surah list
│   │   └── QuranReaderScreen.js     # Ayah reader
│   ├── services/
│   │   └── QuranService.js          # Database queries
│   └── styles/
│       └── theme.js                 # App theme configuration
├── assets/                          # App icons and splash screens
├── App.js                           # Main app entry
└── package.json                     # Dependencies

```

## Database Schema 💾

### Surahs Table
- `number`: Surah number (1-114)
- `name`: Arabic name
- `englishName`: English transliteration
- `englishNameTranslation`: English translation
- `numberOfAyahs`: Total verses
- `revelationType`: Meccan or Medinan

### Ayahs Table
- `surahNumber`: Reference to Surah
- `numberInSurah`: Verse number within Surah
- `text`: Arabic text
- `number`: Global verse number
- `juz`: Juz number

## Customization 🎨

### Theme Colors

Edit `app/styles/theme.js` to customize colors:

```javascript
export const colors = {
  primary: '#1A5D1A',      // Deep spiritual green
  primaryLight: '#4CAF50', // Lighter green
  secondary: '#F1F8E9',    // Light background
  // ... more colors
};
```

### Changing App Icon

1. Create your icon (1024x1024 PNG recommended)
2. Replace these files in the `assets/` folder:
   - `icon.png` (1024x1024)
   - `adaptive-icon.png` (1024x1024, for Android)
   - `splash-icon.png` (for splash screen)
3. Update `app.json` if needed
4. Rebuild the app

## Building for Production 📦

### Android APK

```bash
npx expo build:android
```

### iOS IPA

```bash
npx expo build:ios
```

## Data Source 📚

The Quran data is sourced from [quran-json](https://github.com/risan/quran-json) package, providing accurate and complete Quranic text.

## Contributing 🤝

Contributions are welcome! Please feel free to submit a Pull Request.

## License 📄

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments 🙏

- Quran data from quran-json package
- Built with Expo and React Native
- Inspired by the need for a beautiful, offline Quran app

## Support 💬

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Made with ❤️ for the Muslim community**
>>>>>>> origin/main
