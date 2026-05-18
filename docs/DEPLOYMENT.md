# Deployment Guide

## Firebase configuration

Apply the provided Firebase files from the repository root:

```bash
firebase use <your-project-id>
firebase deploy --only firestore:rules,firestore:indexes,database
```

## Admin dashboard deployment

The admin app is configured for static hosting via Firebase Hosting.

### Build

```bash
npm run build --workspace @campus-shuttle/admin
```

### Deploy

```bash
firebase deploy --only hosting
```

`firebase.json` already points Hosting to `apps/admin/dist`.

## Student and driver app deployment

Use EAS Build for production Android releases.

### Recommended steps

1. Install EAS CLI.
2. Authenticate with Expo.
3. Set environment variables for each mobile app.
4. Build Android binaries.

Example commands:

```bash
cd apps/student
npx eas build --platform android

cd ../driver
npx eas build --platform android
```

## Security checklist

- Keep Firebase API keys in app env files, not hard-coded.
- Keep `.env.seed` and service account values out of source control.
- Seed auth users with custom claims before giving them production access.
- Restrict Firestore and Realtime Database using the included rules.
- For production driver accounts, create Auth users and assign `role: driver` custom claims.

## White-label readiness

To support multiple universities in production:

- Use `universityId` across Firestore entities.
- Add additional app branding in `appConfig`.
- Provision separate Firebase projects or tenant-aware data partitioning as needed.
- Keep route/station/bus ids namespaced per campus if sharing one backend.