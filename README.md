# Campus Shuttle Tracker

Campus Shuttle Tracker is a production-oriented Firebase monorepo with three systems:

- Student mobile app built with Expo + React Native
- Driver mobile app built with Expo + React Native
- Admin dashboard built with React + Vite

## Tech stack

- React Native with Expo SDK 54
- React 19 and TypeScript
- Firebase Authentication
- Firebase Firestore
- Firebase Realtime Database
- Google Maps
- React Navigation
- React Router
- Firebase Hosting-ready admin build

## Workspace structure

```text
.
├─ apps/
│  ├─ admin/
│  │  ├─ src/
│  │  │  ├─ components/
│  │  │  ├─ context/
│  │  │  ├─ firebase/
│  │  │  ├─ layout/
│  │  │  ├─ pages/
│  │  │  └─ services/
│  │  ├─ .env.example
│  │  └─ vite.config.ts
│  ├─ driver/
│  │  ├─ src/
│  │  │  ├─ components/
│  │  │  ├─ context/
│  │  │  ├─ firebase/
│  │  │  ├─ hooks/
│  │  │  ├─ navigation/
│  │  │  ├─ screens/
│  │  │  ├─ services/
│  │  │  ├─ theme/
│  │  │  └─ types/
│  │  ├─ .env.example
│  │  └─ app.config.ts
│  └─ student/
│     ├─ src/
│     │  ├─ components/
│     │  ├─ context/
│     │  ├─ firebase/
│     │  ├─ hooks/
│     │  ├─ navigation/
│     │  ├─ screens/
│     │  ├─ services/
│     │  ├─ theme/
│     │  └─ types/
│     ├─ .env.example
│     └─ app.config.ts
├─ packages/
│  └─ domain/
│     └─ src/
├─ scripts/
│  └─ seed.mjs
├─ seed/
│  ├─ auth.seed.json
│  ├─ database.seed.json
│  └─ firestore.seed.json
├─ docs/
│  ├─ INSTALLATION.md
│  └─ DEPLOYMENT.md
├─ firebase.json
├─ firestore.rules
├─ database.rules.json
└─ package.json
```

## Core capabilities

### Student app
- Email/password login and registration
- Route selection and preferred stop tracking
- Live Google Map with active buses, route polylines, and stop markers
- Realtime Firebase listeners for buses, routes, stations, trips, and notifications
- Local alerts for approaching buses and new notifications
- Dark mode, offline banner, loading skeletons, and profile preferences

### Driver app
- Secure driver login
- Assigned route selection and trip start flow
- Background location sharing via Expo Location + Task Manager
- Retry queue for offline telemetry
- Firestore + Realtime Database sync for active bus state
- Live sharing, route status, and trip ending screens

### Admin dashboard
- Secure admin login with role gating
- Overview metrics and recent trips
- Live monitoring map with buses and route polylines
- CRUD management for routes and stations
- Driver assignment management
- Analytics summary and global settings management

## Firebase data model

Firestore collections:

- `users`
- `drivers`
- `buses`
- `routes`
- `stations`
- `trips`
- `notifications`
- `appConfig`

Realtime Database paths:

- `activeBuses`
- `dispatch`
- `connectionStatus`

## Environment files

Create these files from the provided examples:

- `apps/student/.env`
- `apps/driver/.env`
- `apps/admin/.env`
- `.env.seed`

## Local commands

```bash
npm install
npm run typecheck
npm run dev:admin
npm run dev:student
npm run dev:driver
npm run seed
```

## Verification performed

- `npm run typecheck`
- `npm run build --workspace @campus-shuttle/admin`
- `npx expo config --json --full` in `apps/student`
- `npx expo config --json --full` in `apps/driver`

## Demo credentials

Defined in `seed/auth.seed.json`:

- Admin: `admin@campusshuttle.dev` / `Admin123!`
- Student: `student@campusshuttle.dev` / `Student123!`
- Driver: `driver@campusshuttle.dev` / `Driver123!`

## Setup and deployment guides

- [Installation guide](./docs/INSTALLATION.md)
- [Deployment guide](./docs/DEPLOYMENT.md)