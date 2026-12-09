# Building & Installing the VU CS101 (Modules 1–81) Android APK

This project includes both **offline PWA support** and a preconfigured **Capacitor Android Gradle project** (`/android`, `capacitor.config.json`).

## Option 1: Zero-PC Cloud APK (PWABuilder)
1. Open the deployed/shared web URL of this app.
2. Go to [pwabuilder.com](https://www.pwabuilder.com), paste the URL, and click **Start**.
3. Click **Package for Stores -> Android -> Generate** to download an installable `.apk` file.

## Option 2: Automated GitHub Actions APK Build
1. Push this repository to GitHub (the workflow `.github/workflows/build-android-apk.yml` is preconfigured).
2. Open the repository's **Actions** tab and select **Build Android APK**.
3. Download the `cs101-modules-1-81-debug-apk` artifact (`app-debug.apk`).

## Option 3: Local Android Studio / CLI Build
Prerequisites: **Node.js 22+**, **Java 21**, and **Android SDK** (via Android Studio).

```bash
npm install --legacy-peer-deps
npm run apk:debug
```

The compiled APK is output to:
`android/app/build/outputs/apk/debug/app-debug.apk`
