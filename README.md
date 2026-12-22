# The Iron Wheel React UI

Use Node 22.24.0 and npm. Run `npm ci` to install the locked packages.

- `npm run start:local` starts the local application at http://127.0.0.1:4200 with Firebase Auth emulator on port 9099 and the API on port 3000.
- `npm run build:local` produces an emulator-mode bundle in `dist/`.
- `npm run typecheck` and `npm test` run local checks without production configuration.
- `npm run build` builds for production. Supply authorized Firebase and API settings in `src/environments/environment.ts`, matching the local environment shape and omitting the emulator URL. Production settings are ignored by Git.

See [Quickstart](specs/001-react-ui-parity/quickstart.md) for emulator startup, fixtures and acceptance scenarios.
