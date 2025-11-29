# How to Change the App Icon 🎨

Follow these steps to customize your Muslim App icon:

## Step 1: Prepare Your Icon

Create an icon image with these specifications:
- **Size**: 1024x1024 pixels (minimum)
- **Format**: PNG with transparency
- **Design**: Should look good at small sizes
- **Colors**: Consider using your app's theme colors (green tones)

### Design Tips:
- Keep it simple and recognizable
- Use high contrast
- Avoid small details that won't be visible when scaled down
- Consider Islamic geometric patterns or calligraphy

## Step 2: Generate Required Sizes

You can use online tools to generate all required sizes:
- [App Icon Generator](https://www.appicon.co/)
- [MakeAppIcon](https://makeappicon.com/)
- Or use Expo's built-in icon generation

## Step 3: Replace Icon Files

Replace these files in the `assets/` folder:

1. **icon.png** (1024x1024)
   - Main app icon
   - Used for iOS and Android

2. **adaptive-icon.png** (1024x1024)
   - Android adaptive icon
   - Should have important content in the center circle (safe zone)

3. **splash-icon.png** (optional)
   - Shown on the splash screen while app loads

## Step 4: Update app.json (if needed)

The `app.json` file already references these icons:

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash-icon.png"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    }
  }
}
```

You can change the `backgroundColor` for Android adaptive icon if needed.

## Step 5: Clear Cache and Rebuild

After replacing the icons:

```bash
# Clear Expo cache
npx expo start -c

# For production builds, rebuild the app
npx expo build:android
npx expo build:ios
```

## Quick Method: Using Expo's Icon Generator

Expo can automatically generate all icon sizes from one image:

1. Create a single 1024x1024 PNG icon
2. Place it as `assets/icon.png`
3. Run:
```bash
npx expo-optimize
```

This will automatically generate all required sizes!

## Testing Your Icon

1. **Development**: 
   - Restart Expo with `npx expo start -c`
   - The new icon should appear in Expo Go

2. **Production**:
   - Build a new version of the app
   - Install on a real device to see the final result

## Icon Design Resources

### Free Icon Makers:
- [Canva](https://www.canva.com/) - Easy drag-and-drop
- [Figma](https://www.figma.com/) - Professional design tool
- [GIMP](https://www.gimp.org/) - Free Photoshop alternative

### Islamic Design Resources:
- Islamic geometric patterns
- Arabic calligraphy (e.g., "القرآن" - Al-Quran)
- Mosque silhouettes
- Crescent moon and star
- Islamic art patterns

### Color Suggestions:
- **Primary Green**: #1A5D1A (matches your app theme)
- **Gold Accent**: #D4AF37
- **White**: #FFFFFF
- Consider gradients for a modern look

## Example Icon Ideas:

1. **Quran Book Icon**
   - Open book with Arabic text
   - Green and gold colors

2. **Geometric Pattern**
   - Islamic geometric star pattern
   - Centered design with green background

3. **Calligraphy**
   - "القرآن" in beautiful Arabic calligraphy
   - Minimalist design

4. **Mosque Silhouette**
   - Simple mosque dome and minaret
   - Sunset/gradient background

---

Need help designing an icon? Let me know what style you prefer!
