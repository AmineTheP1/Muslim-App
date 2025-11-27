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
