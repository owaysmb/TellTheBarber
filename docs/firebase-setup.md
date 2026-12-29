# Firebase setup

## 1. Create the Firebase project

1. Create one Firebase project in the Firebase console.
2. Add a Web app to obtain the client configuration.
3. Create the Firestore database in production mode.

The owner app and the future customer app must use this same project and database.

## 2. Configure the app

Copy `frontend/apps/owner/.env.example` to `frontend/apps/owner/.env`. The example defaults to the local emulators:

```text
EXPO_PUBLIC_USE_FIREBASE_EMULATORS=true
EXPO_PUBLIC_FIREBASE_EMULATOR_HOST=localhost
EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT=9099
EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT=8082
```

For a real Firebase project, set `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=false` and fill:

```text
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

The owner console display name is optional:

```text
EXPO_PUBLIC_OWNER_DISPLAY_NAME=Shop Owner
```

Update the default project in `backend/.firebaserc` from `demo-tellthebarber` to the real project ID.

## 3. Owner access

The owner console has no login. It opens directly on the dashboard and does not use Firebase Authentication or a `users/{uid}` owner document.

`backend/firebase/firestore.rules` is intentionally public in this version so the console can read and write without a session. Anyone who can reach the deployed site can change shop data. Add authentication or another access-control layer before a public production launch.

## 4. Deploy rules and indexes

```bash
npm run emulators:owner           # local Auth, Firestore, and UI
npm run emulators                 # local Auth, Firestore, Functions, and UI

cd backend
npx firebase deploy --only firestore
npx firebase deploy --only functions
```

The Firestore emulator uses port 8082 because ports 8080 and 8081 are commonly occupied by other local services. Adjust `backend/firebase.json` if needed.

## 5. Seed sample data

For local development, start the emulators and run:

```bash
npm run seed:emulator
```

This creates:

- Customer login `customer@tellthebarber.local` / `customer1234` for the future customer app
- `services/haircut`, `services/beard-trim`, and `services/hair-wash`
- `workingHours/main`
- One upcoming closed day
- One pending and one confirmed demo appointment

Open the owner app directly; there is no owner login.

Rerun the script after restarting the emulators because emulator data is reset when they stop.

For a real project, create the same documents manually in the Firebase console. At minimum, create `services/*` and `workingHours/main`; closed days are optional.

## 6. Functions

Cloud Functions currently contain the scheduled availability-generation placeholder. Deploy after selecting a Firebase project and confirming the Node.js runtime is supported by the project plan.
