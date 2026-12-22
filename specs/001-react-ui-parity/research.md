# Research: React UI Parity

## 1. React application and toolchain

**Decision** — Use React 19, TypeScript 5.9, Vite 8 and npm with Node 22.24.0. Target React Router 8 with React 19.3-compatible releases, Vitest 4.1, React Testing Library, DOM Testing Library/user-event and jsdom. Resolve compatible exact package versions and commit the npm lockfile during implementation. The user approved Vite, TypeScript, React Router and Vitest/Testing Library. Node 22.24.0 and npm 10.9.9 are installed through nvm. Vite's Node 22.12 minimum and React Router 8's Node 22.22 minimum are satisfied.

**Rationale** — A client-side application matches the existing browser-only UI and static hosting. The source models already use TypeScript. Nested routes and index routes preserve the shared character layout. Vitest integrates with Vite and Testing Library supports observable user interactions and controlled responses.

**Alternatives considered** — React Router 7 also provides nested routing. The current supported router major is the selected baseline. Server-rendered frameworks would add a server lifecycle to the existing static application. Reusing Angular's Jasmine/Karma harness would require Angular-specific machinery. Browser walkthroughs supplement the component tests using Chrome/Chromium and the actual local emulators.

References: [React versions](https://react.dev/versions), [Vite 8](https://vite.dev/blog/announcing-vite8.html), [React Router changelog](https://reactrouter.com/start/changelog), [Declarative routing](https://reactrouter.com/start/declarative/routing), [TypeScript 5.9](https://devblogs.microsoft.com/typescript/announcing-typescript-5-9/), [Vitest 4.1](https://vitest.dev/blog/vitest-4-1), [Testing Library](https://testing-library.com/docs/react-testing-library/intro/).

## 2. Centralized state ownership

**Decision** — Use Redux Toolkit 2.x and React Redux 9.x, as the user selected Redux Toolkit. Configure one typed store with auth, theme, roster and active-character-visit slices. Organize slice code with existing feature folders. The visit slice owns the current character, sheet baseline/draft, request status and confirmed inventory operation state. Use reducers for atomic edits and typed thunks for API orchestration. Derive dirty state, patch and category groups with selectors. Keep transient input values and native dialog handles in component state. Store only serializable values. Firebase SDK instances, credentials, tokens, promises and abort controllers stay in their respective service or request lifecycle.

**Rationale** — Shared layout and descendants need consistent access to the same character and editing state. Reducers can update a rating and its experience balance together, and guard network outcomes by visit and request identity. One store facilitates deterministic regression tests. Firebase manages its own session persistence, while browser storage continues to hold the theme.

**Alternatives considered** — React Context/hooks, Zustand and Jotai were considered for shared state. The user chose Redux Toolkit. RTK Query's general caching lifecycle would need custom treatment for the source's explicit visit reset, save-versus-refresh and mutation reconciliation behavior. Typed thunks allow those existing semantics to be expressed directly.

References: [Redux Toolkit TypeScript quickstart](https://redux-toolkit.js.org/tutorials/typescript-quick-start), [Redux style guide](https://redux.js.org/style-guide/), [State organization](https://redux.js.org/faq/organizing-state), [Async thunks](https://redux-toolkit.js.org/api/createAsyncThunk).

## 3. Nested routes and visit lifetime

**Decision** — Use BrowserRouter, Routes, a protected-route wrapper and nested CharacterLayout with an index CharacterSheet and an inventory CharacterInventory child through Outlet. Resolve the authenticated user before mounting protected content. Observe the route's character ID and child view. On entry or either change create a fresh serializable visit ID and synchronously invalidate previous state before rendering loaded content. Leaving the character area closes the visit. A keyed visit boundary resets component-local dialog and portrait state. Ignore unrelated query/hash changes. Fetch the full character once per production visit and load compact navigation independently. Abort obsolete reads on cleanup and verify visit ID and request ID on every response before changing Redux state. Aborting a request cannot guarantee cancellation of a submitted server write. Development StrictMode may restart a canceled read.

**Rationale** — The existing layout persists across nested route changes. Identical character IDs can be revisited, so matching the ID alone is insufficient. The source requires draft discard on leaving the sheet and rejects outdated reads, writes, refreshes and dialog operations. The reducer guards and keyed boundary preserve this without duplicated loaders in child views.

**Alternatives considered** — Separate top-level layouts duplicate identical UI. ID-only guards miss same-ID revisits. Persistent character cache risks displaying stale saved data on return.

References: [Source layout](../../../the-iron-wheel-ui/src/app/character-layout/character-layout.component.ts), [Inventory design](../../../the-iron-wheel-ui/specs/002-character-inventory/research.md), [React state reset](https://react.dev/learn/preserving-and-resetting-state), [React effect cleanup](https://react.dev/reference/react/useEffect).

## 4. Authentication, API and environments

**Decision** — Use the existing modular Firebase JavaScript SDK 11.6.1 baseline directly. Initialize Auth once, establish browser-local persistence, use the auth observer for initial readiness and email/password sign-in, and connect Auth emulator before any auth operations in local mode. Preserve sign-out behavior and clear session storage on sign-out. API service awaits auth readiness and obtains the current Firebase ID token per character request; only the configured API receives its bearer token. Use native fetch, URL encoding for IDs, JSON for reads/addition and JSON request bodies, and response-status-aware parsing for empty successful writes. Retain the checked-in local environment fixture and a separately supplied ignored production environment through Vite mode selection (emulator mode selects environment.local.ts, production selects environment.ts). Local UI uses 127.0.0.1:4200 with strict port binding. API 3000 and Auth 9099 use the existing demo project. Hosting keeps the static SPA rewrite to index.html and Vite's dist output.

**Rationale** — The current backend contracts require Firebase authentication for all character endpoints. The older campaign UI contract predates that requirement. The source interceptor now attaches a token. Local API CORS permits only localhost:4200 and 127.0.0.1:4200. Reusing the current mode-separated configuration and SDK behavior preserves the existing local and production workflows. Source production values must be supplied by an authorized operator.

**Alternatives considered** — A new identity provider, API proxy, changed backend authorization or changed port would alter the existing integration. Using a local emulator configuration for production would target the wrong service.

References: [Character REST contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md), [Inventory REST contract](../../../the-iron-wheel-api/specs/002-character-inventory/contracts/inventory-rest.md), [Source interceptor](../../../the-iron-wheel-ui/src/app/auth/auth.interceptor.ts), [Local API CORS](../../../the-iron-wheel-api/src/main.local.ts), [Local environment](../../../the-iron-wheel-ui/src/environments/environment.local.ts), [Auth persistence](https://firebase.google.com/docs/auth/web/auth-state-persistence), [Auth emulator](https://firebase.google.com/docs/emulator-suite/connect_auth), [Hosting configuration](https://firebase.google.com/docs/hosting/full-config), [Vite CLI](https://vite.dev/guide/cli), [Vite modes](https://vite.dev/guide/env-and-mode).

## 5. Sheet editing and inventory operations

**Decision** — Port the source model and framework-independent edit semantics. Preserve separate saved baseline and working draft, atomic rating/experience adjustments and dotted patch generation. Use the current visit and request ID to guard each save and subsequent refresh. After a confirmed PATCH, GET the authoritative sheet; if that read fails, offer only read retry until it succeeds. Use dedicated inventory operations with a pending/uncertain gate checked synchronously against the Redux state before sending requests. Confirm successful single-item adds from server results, merge accepted edits and remove confirmed deletes by ID. Known 4xx rejections leave the last confirmed rows, retain form values and provide feedback. Transport/5xx or malformed success results require a full-character GET reconciliation before further mutations. Validate raw number text before conversion, including decimal precision and exponent notation, and retain exact integer range validation.

**Rationale** — This retains existing source behavior, protects duplicate item identity, preserves optional combat fields and handles unknown write outcomes. The source inventory quickstart found sparse skill groups in older records. Diffs traverse existing entries and normalize missing armor components to zero for editing, preserving unrelated data. Native dialog behavior and text validation can be ported from the current form.

**Alternatives considered** — Replacing entire sheets or skill groups could overwrite untouched fields. Blind repeating an uncertain add may create duplicates. Checking only the converted numeric value can accept a fractional string rounded to an integer.

References: [Source sheet editor](../../../the-iron-wheel-ui/src/app/character-sheet/character-sheet.service.ts), [Source inventory](../../../the-iron-wheel-ui/src/app/character-inventory/character-inventory.component.ts), [Source item dialog](../../../the-iron-wheel-ui/src/app/character-inventory/inventory-item-dialog/inventory-item-dialog.component.ts), [Inventory validation results](../../../the-iron-wheel-ui/specs/002-character-inventory/quickstart.md).

## 6. Visual and component parity

**Decision** — Preserve the source feature folders, shared grid, header, controls, profiles, scroll boundaries, existing icons, fonts, backgrounds, images, and light/dark CSS. Port templates to JSX and component styles with scoped selectors. Import global CSS in source order (reset, variables, fonts, dark-theme, styles). Keep the typed icon enum/path/theme map and inline SVG styling behavior. Keep theme local storage key theme, values light/dark, and body classes light-theme/dark-theme. Retain native dialog focus and keyboard behavior. Bundled portraits use /images/<reference>, absolute HTTP(S) links remain absolute and errors remove only the image.

**Rationale** — The user explicitly requires component hierarchy and routing parity. Reusing project-owned assets and style rules keeps visual and interaction behavior consistent. Angular's host and component tag selectors require corresponding JSX root selectors to maintain scope.

**Alternatives considered** — A new design system or layout component tree would change component/visual behavior. A plain external SVG image may change fill and stroke styling.

References: [Existing source](../../../the-iron-wheel-ui/src/app), [Global styles](../../../the-iron-wheel-ui/src/styles.css), [Assets](../../../the-iron-wheel-ui/public), [Icon model](../../../the-iron-wheel-ui/src/app/icons/icons.model.ts), [Theme service](../../../the-iron-wheel-ui/src/app/theme/theme.service.ts).

All planning decisions have been resolved. Package installation and runtime checks belong to implementation.
