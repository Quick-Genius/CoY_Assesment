# Coy Discover — React Native (iOS & Android) + Express/SQLite

Standalone implementation of **Part B** of the Coy SDE Intern Assignment: a cross-platform **React Native (Expo)** mobile app (iOS, Android, and Web) backed by a **Node.js + Express + SQLite** API.

## Project Structure

- `backend/` — Express API (`GET /feed`, `POST /swipe`, `GET /matches`, `GET /health`), SQLite persistence (`node:sqlite`), 32 seeded mock profiles, and automated API/privacy tests (`node --test` + `supertest`).
- `mobile/` — React Native (Expo SDK 58, TypeScript) mobile app for **iOS** and **Android**:
  - Bottom tab bar with a blank **Home** tab and the **Discover** tab.
  - **Cards** view: one card at a time, smooth drag gestures (`PanResponder` + `Animated`), `LIKE`/`PASS` stamps, desktop/tap buttons, empty state when exhausted.
  - **It's a match!** modal on mutual likes.
  - **Matches** view listing all mutual matches with pull-to-refresh and profile detail modal.

## Privacy Design

- **Zero incoming-like leakage:** Incoming likes are stored in a server-only `incoming_likes` table in SQLite.
- `GET /feed` projects only public profile attributes (`id`, `name`, `age`, `photo`, `bio`, `location`, `interests`).
- `POST /swipe` returns `{ recorded: true, matched: false }` on all passes and non-mutual likes, revealing a match (`matched: true`) **only** when both sides like each other.
- Swiped profiles are persisted in `swipes` and never reappear in `GET /feed`. Duplicate swipes return `409 Conflict`.

## Getting Started

### Prerequisites
- Node.js `>= 22.5.0` (uses built-in `node:sqlite`)
- Expo Go app on iOS/Android, or Xcode (iOS Simulator) / Android Studio (Android Emulator)

### 1. Start the Backend API

```bash
cd backend
npm install
npm start
```

The API listens on `http://0.0.0.0:3001` and automatically seeds 32 mock profiles into `backend/data/coy.db` (12 of which have pre-seeded incoming likes).

To reset the database back to the initial 32 unswiped profiles:

```bash
cd backend
npm run seed -- --reset
```

Run backend tests:

```bash
cd backend
npm test
```

### 2. Start the React Native App (iOS & Android)

```bash
cd mobile
npm install
npm start
```

Then choose:
- Press **`i`** for iOS Simulator
- Press **`a`** for Android Emulator
- Scan the QR code with **Expo Go** on a physical iPhone or Android device (the app automatically resolves the Metro host LAN IP to reach port `3001`; you can also override via `EXPO_PUBLIC_API_URL=http://<your-ip>:3001`)
- Press **`w`** for Web preview
# CoY_Assesment
