# ClassConnect

Offline-first Android classroom management app built with **Expo**, **Expo Router**, **React Native**, and **TypeScript**.

## Demo Account
- **Email:** `student@classconnect.app`
- **Password:** `Class@123`

## Tech Stack
- React Native + Expo (`expo-router`, `expo-crypto`, `expo-font`, `@expo-google-fonts/inter`, `react-native-svg`, `@react-native-community/datetimepicker`)
- Zustand + `@react-native-async-storage/async-storage` (local on-device persistence, zero network calls)
- `date-fns` + Jest (`jest-expo`)

## Run Locally
```bash
npm install
npx expo start
```
Scan the QR code in **Expo Go** on Android.

## Quality Checks & APK Build
```bash
npx tsc --noEmit
npx expo lint
npm test
eas build -p android --profile preview
```
