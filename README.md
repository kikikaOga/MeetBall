# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Firebase Authentication and Cloud Firestore

Copy `.env.example` to `.env.local` and add the Firebase web app config from **Project settings → General → Your apps**. Enable **Email/Password** in **Authentication → Sign-in method**. The app keeps Firebase Authentication for accounts, asks new users to choose a display name, and stores that name with court comments and replies in Firestore at `courts/{courtId}/comments/{commentId}`. Shared court chat messages are stored at `courtChats/{courtId}/messages/{messageId}`; each signed-in user's inbox metadata and last-read timestamps are private at `users/{uid}/courtChats/{courtId}`. The chat inbox shows live unread message counts per court and in the navigation tab. Existing accounts without a display name can set one from the profile page.

Create the Firestore database in the Firebase console before using comments in production. Choose its location carefully because it cannot be changed later; `asia-southeast1` (Singapore) is a reasonable choice for users in Thailand. Deploy the security rules with:

```bash
npx --yes firebase-tools@latest deploy --only firestore:rules --project meetball-76d57
```

For local development, the example env file enables emulator connections. Start the Firebase Auth and Firestore emulators:

```bash
npx --yes firebase-tools@latest emulators:start --only auth,firestore
```

In another terminal, run `npm run dev`. Do not set `VITE_USE_FIREBASE_EMULATORS=true` in Vercel production environment variables. The app no longer uses SQL Connect; its existing Cloud SQL resources are left untouched and can be reviewed or removed separately in Firebase after checking billing and confirming they are no longer needed.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
"# MeetBall" 
