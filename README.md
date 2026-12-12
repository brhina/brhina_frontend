# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## Email links and admin tools

Point `VITE_API_BASE_URL` at the backend including its API prefix. Set the backend’s `FRONTEND_URL` to this site’s origin. Keep Resend credentials on the backend. Changes to Vite environment variables require a new build.

The host must serve the SPA for `/reset-password`, `/newsletter/confirm` and `/newsletter/unsubscribe`. New links use a URL fragment for the token. Opening a newsletter link shows a confirmation step before the browser submits the token.

In **Settings → Email & Resend**, users with `settings:read` can inspect the sender configuration. Users with `settings:write` can send one test to `delivered@resend.dev` and look up its ID in Resend. Each test consumes one send.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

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
