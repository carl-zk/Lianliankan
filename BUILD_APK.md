# Building Lianliankan Deluxe APK

This guide will help you build an APK from your React web app using Capacitor.

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Android Studio** with Android SDK
3. **Java Development Kit (JDK)** 8 or higher

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Install Capacitor Packages
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
```

### 3. Initialize Capacitor
```bash
npx cap init
```
When prompted:
- App name: `Lianliankan Deluxe`
- App ID: `com.lianliankan.deluxe`
- Web directory: `dist`

### 4. Build the Web App
```bash
npm run build
```

### 5. Add Android Platform
```bash
npx cap add android
```

### 6. Sync Web Assets
```bash
npx cap sync
```

### 7. Open in Android Studio
```bash
npx cap open android
```

## Building the APK

### Method 1: Using Android Studio (Recommended)
1. Android Studio will open with your project
2. Wait for Gradle sync to complete
3. Go to **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
4. The APK will be generated in `android/app/build/outputs/apk/debug/`

### Method 2: Using Command Line
```bash
cd android
./gradlew assembleDebug
```

## Creating a Release APK

### 1. Generate Signing Key
```bash
keytool -genkey -v -keystore lianliankan-release-key.keystore -alias lianliankan -keyalg RSA -keysize 2048 -validity 10000
```

### 2. Configure Signing in Android Studio
1. Go to **Build** → **Generate Signed Bundle / APK**
2. Choose **APK**
3. Select your keystore file
4. Choose **release** build variant
5. Click **Finish**

### 3. Or Configure gradle.properties
Add to `android/gradle.properties`:
```
MYAPP_RELEASE_STORE_FILE=../lianliankan-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=lianliankan
MYAPP_RELEASE_STORE_PASSWORD=your_store_password
MYAPP_RELEASE_KEY_PASSWORD=your_key_password
```

## Quick Build Script
Use the npm script for quick builds:
```bash
npm run build:android
```

## Troubleshooting

### Common Issues:

1. **Android SDK not found**
   - Install Android Studio and SDK
   - Set ANDROID_HOME environment variable

2. **Gradle build fails**
   - Check Java version (JDK 8-17 recommended)
   - Clear gradle cache: `./gradlew clean`

3. **App crashes on device**
   - Check Android logs: `adb logcat`
   - Ensure all assets are properly bundled

### Testing on Device
1. Enable Developer Options on Android device
2. Enable USB Debugging
3. Connect device via USB
4. Run: `npx cap run android`

## App Icons
Create app icons and place them in:
- `android/app/src/main/res/mipmap-*/ic_launcher.png`

Recommended sizes:
- mdpi: 48x48
- hdpi: 72x72
- xhdpi: 96x96
- xxhdpi: 144x144
- xxxhdpi: 192x192

## Performance Tips
1. Optimize images and assets
2. Enable code splitting in Vite config
3. Use lazy loading for components
4. Minimize bundle size

## Final APK Location
- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release APK: `android/app/build/outputs/apk/release/app-release.apk`
