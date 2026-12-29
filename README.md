# TellTheBarber

Owner app and shared Firebase backend for the TellTheBarber barber-shop appointment system. The customer app is not part of this repository yet; the shared schema and rules are designed so it can be added against the same Firebase project later.

## Stack

- Expo SDK 58, React Native, React 19, Expo Router
- TypeScript across the app, shared schema, and Cloud Functions
- Cloud Firestore with a no-login owner console
- Firebase Cloud Functions (Node.js) for future availability generation
- Jest configured in `frontend/shared`
- EAS Build configuration in `frontend/apps/owner/eas.json`

## Structure

```text
frontend/
├── apps/owner/
│   ├── app/              Expo Router routes and screens
│   ├── components/       Reusable presentation components
│   ├── constants/        Theme, status labels, schedule defaults
│   ├── hooks/            Firestore realtime hooks
│   ├── services/         Firebase client and Firestore data access
│   ├── types/            App-level type re-exports
│   ├── utils/            Date, time, price, and error helpers
│   ├── assets/
│   └── package.json
├── shared/
│   ├── src/types/        Shared Firestore document types and collections
│   ├── src/firebase/     Shared Firebase client initialization
│   └── src/scheduling/   Reserved for slot-calculation logic
├── android/              Native Android project
├── app.json              Native app config
└── tsconfig.base.json    Shared TypeScript base config

backend/
├── firebase/
│   ├── firestore.rules
│   └── firestore.indexes.json
├── functions/            Cloud Functions package
├── scripts/              Emulator seed scripts
├── firebase.json
└── .firebaserc

docs/                     Setup and security notes
```

Screens live in `frontend/apps/owner/app` because Expo Router uses file-based routing. A separate `screens/` folder is not needed and would duplicate the router structure.

## First-time setup

```bash
npm install
cp frontend/apps/owner/.env.example frontend/apps/owner/.env
```

The included `frontend/apps/owner/.env.example` defaults to the local Firebase Emulator Suite. Copying it to `frontend/apps/owner/.env` creates the local configuration; that file is ignored by git.

For a real Firebase project, set `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=false` and fill the `EXPO_PUBLIC_FIREBASE_*` values from the Firebase web app configuration. Replace `demo-tellthebarber` in `backend/.firebaserc` with the real Firebase project ID before deploying.

## Local Firebase emulators

Start the Auth and Firestore emulators in one terminal:

```bash
npm run emulators:owner
```

Seed sample services, working hours, a closed day, and demo appointments:

```bash
npm run seed:emulator
```

Then start the web app in another terminal:

```bash
npm run web:owner
```

Open `http://localhost:8081`. The owner console opens directly without a login screen.

The Emulator UI is available at `http://localhost:5000`. Auth runs on port `9099` and Firestore on `8082`; Firestore uses `8082` because Expo Web uses `8081`. Restart the Expo dev server after changing `.env`. Emulator data is reset when the emulators stop, so rerun `npm run seed:emulator` after restarting them.

## Run the owner app

```bash
npm run start:owner      # Expo dev server
npm run android:owner    # Android emulator/device
npm run ios:owner        # iOS simulator (macOS)
npm run web:owner        # Browser preview
```

Quality checks:

```bash
npm run typecheck
npm run lint
npm test
npm run functions:build
npm run emulators
```

Expo SDK 58 requires Node.js 22.13 or newer.

## Firestore data model

| Collection | Document ID | Purpose |
| --- | --- | --- |
| `users` | Customer ID | Customer profile for the future customer app |
| `services` | Auto ID | Name, description, price, duration, active flag |
| `appointments` | Auto ID | Customer reference, services, totals, date/time, status |
| `workingHours` | `main` | Weekly schedule, slot interval, buffer, booking window |
| `closedDays` | `YYYY-MM-DD` | Specific closed dates and reasons |
| `availability` | `YYYY-MM-DD` | Reserved for generated customer-facing availability |

Appointment statuses: `pending`, `confirmed`, `cancelled`, `completed`.

Shared TypeScript interfaces are in `frontend/shared/src/types/index.ts`.

## Access model

The owner console has no sign-in screen and does not use Firebase Authentication. Only the display name is configurable:

```text
EXPO_PUBLIC_OWNER_DISPLAY_NAME=Shop Owner
```

Firestore rules are intentionally open in this version so the owner console can read and write without a user session. This means anyone who can reach the site can modify shop data. Treat this as a temporary local/demo configuration and add authentication or another access-control layer before exposing it publicly.

## Firebase setup still required

See `docs/firebase-setup.md` and `docs/security-notes.md` for the deployment checklist, emulator usage, and rules that still need testing.

## Implemented vs prepared

Implemented:

- No-login owner console with direct dashboard access
- Dashboard with today, pending, upcoming, and revenue summaries
- Appointment list, filters, detail view, and confirm/cancel/complete actions
- Service create, edit, delete, and activate/deactivate
- Weekly working hours and booking settings editing
- Closed-day add and remove
- Realtime Firestore hooks with loading, empty, and error states
- Shared schema, Firestore rules, indexes, and emulator config

Prepared for later:

- Customer app screens
- Customer booking writes and availability generation
- Break-period editing UI (breaks are stored in the schema)
- Push notifications, payments, and multi-shop support (out of scope)
- Automated Firestore rules tests
- Authentication and access control for public deployments
