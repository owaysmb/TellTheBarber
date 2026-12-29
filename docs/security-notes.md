# Security notes and remaining work

## Current access model

- The owner console has no login screen and does not use Firebase Authentication.
- Firestore rules are intentionally open: any client that can reach the project can read and write every collection.
- There is no owner identity, role check, or session to revoke.
- This configuration is suitable only for local development, demos, or a trusted network.

## Security work required before public deployment

- Add authentication or another access-control layer that can read and write Firestore safely without exposing public write access.
- Replace public Firestore rules with authenticated, least-privilege rules.
- Add automated Firebase Rules Unit Testing for owner and customer scenarios.
- Validate that appointment `data.date` is not a closed day or outside the booking window.
- Validate service prices and durations server-side when customers create appointments.
- Prevent overlapping customer bookings.
- Add rate limiting or App Check for callable and scheduled functions.
- Add Cloud Function validation for availability generation using working hours, buffers, breaks, and closed days.

## Environment

- Firebase client configuration uses `EXPO_PUBLIC_*` variables and no private credentials are committed.
- `EXPO_PUBLIC_OWNER_DISPLAY_NAME` is compiled into the client bundle and is not a secret.
- The public Firestore rules are a deliberate temporary tradeoff for the no-login console, not a production security model.
- The Firebase Admin service account for functions must be provided by the deployment environment; never commit it.
- `.env`, `google-services.json`, and `GoogleService-Info.plist` are ignored by git.
