# Free WiFi Bangladesh — by Al SAKIB

A production-ready Android & Web platform for discovering verified public Wi-Fi hotspots across all **64 districts of Bangladesh**, viewing locations on **OpenStreetMap**, inspecting real Android hardware signal metrics, and connecting safely with **WifiNetworkSpecifier / WifiNetworkSuggestion**.

---

## Core Architecture

- **Web & Hybrid UI (`/src`)**: React 19, TypeScript, Tailwind CSS v4, Leaflet + OpenStreetMap, Firebase Auth & Firestore, Bengali (default) + English i18n, Light & Dark modes, and all 22 screens including an RBAC-protected Administrator Dashboard.
- **Native Android Kotlin Layer (`/android`)**:
  - `WifiScannerManager.kt`: Uses Android `WifiManager` & `SCAN_RESULTS_AVAILABLE_ACTION` (API 26–35), parses dBm, MHz frequency, and security capabilities, and handles Android 9+ foreground scan throttling (4 scans / 2 min).
  - `WifiConnectorManager.kt`: Uses `WifiNetworkSpecifier` + `ConnectivityManager.NetworkCallback` & `WifiNetworkSuggestion` on Android 10+ (API 29+), detects captive portals (`NET_CAPABILITY_CAPTIVE_PORTAL`), and launches Android's captive portal sign-in flow.
  - `FreeWifiMessagingService.kt`: Firebase Cloud Messaging receiver with granular notification channels.
  - `AndroidManifest.xml`: Strictly scoped permissions (`ACCESS_WIFI_STATE`, `CHANGE_WIFI_STATE`, `ACCESS_FINE_LOCATION`, `NEARBY_WIFI_DEVICES` with `neverForLocation`, `POST_NOTIFICATIONS`).

---

## Running the Web Companion Locally

```bash
npm install
npm run dev
```

Run unit & security invariant tests:
```bash
npx --yes tsx --test src/utils/wifiLogic.test.ts
npx --yes tsx --test firestore.rules.test.ts
npx eslint firestore.rules
```

---

## Building the Android APK & Google Play AAB

### 1. Firebase Android Configuration
1. Open the [Firebase Console](https://console.firebase.google.com/) for your project.
2. Register an Android app with package name `com.alsakib.freewifibangladesh`.
3. Download `google-services.json` and place it at `android/app/google-services.json` (see `android/app/google-services.json.example`).
4. Enable **Google Sign-In**, **Email/Password**, and **Cloud Messaging** in Firebase Console.

### 2. Build Web Bundle into Android Assets
```bash
npm run build
rm -rf android/app/src/main/assets
mkdir -p android/app/src/main/assets
cp -r dist/* android/app/src/main/assets/
```

### 3. Build APK / AAB in Android Studio or CLI
Open `/android` in Android Studio, or run via Gradle:
```bash
cd android
# Debug APK
gradle assembleDebug

# Release APK (requires keystore env vars)
gradle assembleRelease

# Google Play Store App Bundle (.aab)
gradle bundleRelease
```

### 4. GitHub Actions CI/CD
`.github/workflows/android-build.yml` automatically builds Debug APK, Release APK, and Play Store `.aab` artifacts. Configure these repository secrets in GitHub for signed releases:
- `GOOGLE_SERVICES_JSON` (base64-encoded `google-services.json`)
- `ANDROID_KEYSTORE_BASE64` (base64-encoded `.jks`/`.keystore`)
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

---

## Security & Privacy Commitments
- No Wi-Fi passwords are ever stored in publicly readable Firestore records.
- Unknown open Wi-Fi networks are never assumed to be safe or officially free.
- Community hotspot submissions start as `unverified` and require verified administrator approval (`firestore.rules`).
