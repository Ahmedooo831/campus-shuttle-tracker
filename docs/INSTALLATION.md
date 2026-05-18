# Installation Guide

## 1. Prerequisites

- Node.js 20+
- npm 10+
- Expo Go or Android emulator
- Firebase project with Authentication, Firestore, and Realtime Database enabled
- Google Maps API key with Android SDK and Maps JavaScript API enabled

## 2. Install dependencies

From the repository root:

```bash
npm install
```

## 3. Configure environment variables

Create local env files by copying:

```bash
cp apps/student/.env.example apps/student/.env
cp apps/driver/.env.example apps/driver/.env
cp apps/admin/.env.example apps/admin/.env
cp .env.seed.example .env.seed
```

Populate each file with your Firebase project values.

## 4. Enable Firebase products

In Firebase Console:

1. Enable Email/Password authentication.
2. Create Firestore in production mode.
3. Create Realtime Database in production mode.
4. Apply `firestore.rules`, `firestore.indexes.json`, and `database.rules.json`.

## 5. Seed sample data

The seed script uses Firebase Admin credentials.

1. Download a service account key.
2. Fill `.env.seed`.
3. Run:

```bash
npm run seed
```

This creates:

- Auth users with custom claims
- Firestore sample collections
- Realtime Database sample bus states

## 6. Start the apps

### Admin dashboard

```bash
npm run dev:admin
```

Open `http://localhost:4173`.

### Student app

```bash
npm run dev:student
```

Then press `a` in Expo CLI for Android or scan with Expo Go.

### Driver app

```bash
npm run dev:driver
```

Use an Android device or emulator for background location behavior.

## 7. Android-first notes

- Add your Google Maps API key to both mobile app env files.
- For background tracking, test on a real Android device when possible.
- Ensure the Firebase project region matches your Realtime Database URL.

## 8. Production checks

Already validated in this workspace:

```bash
npm run typecheck
npm run build --workspace @campus-shuttle/admin
```