# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Firebase Authentication and SQL Connect

Copy `.env.example` to `.env.local` and add the Firebase web app config from **Project settings → General → Your apps**. Enable **Email/Password** in **Authentication → Sign-in method**.

The local setup uses the Firebase Auth and SQL Connect emulators. Start them with:

```bash
npx --yes firebase-tools@latest emulators:start --only auth,dataconnect
```

In another terminal, run `npm run dev`. The local env example enables emulator connections; do not enable that flag in production. The schema and operations are in `dataconnect/schema/schema.gql` and `dataconnect/example/queries.gql`. After changing them, run `npx --yes firebase-tools@latest dataconnect:compile --project meetball-76d57` to validate and regenerate the SDK.

Production SQL Connect requires a deployed Cloud SQL for PostgreSQL instance and may incur costs. Review Firebase billing and deployment settings before deploying it.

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
