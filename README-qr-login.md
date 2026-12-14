# Mediginis QR login

This adds a standalone responsive Vite sign-in page and Firebase callable function without replacing the existing admin pages.

## Configure

1. In Firebase Console, open **Project settings → General → Your apps** and copy the Web App config values.
2. Copy `qr-login/.env.example` to `qr-login/.env.local`; replace each `VITE_FIREBASE_*` value. Set the Functions region to the region where you deploy `approveQrLogin`.
3. Enable Firebase Authentication and configure the providers needed by your Android app. The web app uses Firebase custom-token authentication.
4. Install dependencies with `npm install` and `npm --prefix functions install`.
5. Run locally using `npm run dev` and open the Vite URL. Build with `npm run build`.
6. Merge the `qr_sessions` and `admins` matches from `firestore.rules` into the project's existing rules, preserving rules for the admin site's other collections. If Android calls `approveQrLogin`, deploy it with `firebase deploy --only functions:approveQrLogin`. Deploy the static app using `firebase deploy --only hosting`.

The web page checks the session document every second. When `unlocked: true` or `status: "unlocked"` appears, it signs in with Firebase email/password using the credentials in `admin-login.html`, then deletes that consumed session document. For callable-based Android approval, the Android client signs into Firebase Auth and calls `approveQrLogin` with `{ qrSessionId }`; the function verifies the caller and writes the unlocked status. For example, with Android Firebase Functions SDK: `Firebase.functions(region).getHttpsCallable("approveQrLogin").call(mapOf("qrSessionId" to scannedQrText))`.

All root HTML pages except `admin-login.html` include `auth-guard.js`. A tab-scoped `sessionStorage` marker is set only after a successful QR/password login, so closing the tab clears the login requirement marker. Each page checks that marker and the Firebase account email; a fresh browser tab must scan and log in again.

## Security notes

Session documents are created with a cryptographically random UUID and expire after two minutes. Firestore denies all client updates and collection queries. `get` is permitted for a known session path because the browser listener and the Android callable need to reference that path; the random QR session ID is the capability. The custom token is therefore visible to a party that already knows the session ID. The web app signs in immediately and then attempts to delete the document; rules allow that delete only after authentication as the UID that approved the login. An expired or consumed code must be refreshed. The function validates state and expiry transactionally, so only one approval can succeed.

The existing root `firestore.indexes.json` is retained and referenced by the Firebase CLI configuration.
