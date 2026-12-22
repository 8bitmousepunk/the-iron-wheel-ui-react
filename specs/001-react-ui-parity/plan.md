# Implementation Plan: React UI Parity

**Branch** — `001-react-ui-parity` (spec-kit feature reference, no Git repository initialized) | **Date** — 2026-12-22 | **Spec** — [React UI Parity](spec.md)

**Input** — `specs/001-react-ui-parity/spec.md`

**Status** — Phase 1 design complete

## Summary

Build the browser front end in React with TypeScript, Vite and React Router using the completed Campaign Character UI and Character Inventory requirements. Preserve the source feature folders, component hierarchy, visual assets and layouts, routes, canonical models, Firebase authentication, theme and existing API interfaces. Use Redux Toolkit for shared state, visit-scoped lifecycle and atomic editor operations, with Vitest and Testing Library for regression checks. Implement the sheet and inventory as separate routed children of one authenticated character layout.

## Technical Context

**Language/Version** — TypeScript 5.9, React 19.3-compatible release, Node 22.24.0 and npm 10.9.9 (available via nvm). React Router 8, Vite 8, Redux Toolkit 2.x and React Redux 9.x. Resolve compatible exact versions and lockfile during project initialization.

**Primary Dependencies** — React, React DOM, React Router, Redux Toolkit and React Redux, Firebase modular SDK (existing 11.6.1 baseline), Vite React plugin, browser fetch, native forms/dialog and existing CSS/assets. The user selected the Vite/TypeScript/React Router/Vitest/Testing Library stack and Redux Toolkit.

**Storage** — Existing character service owns persisted character and inventory data. Firebase Auth browser-local persistence owns session. Keep theme in localStorage key theme. Redux contains serializable roster, account readiness, theme, and one active visit's character, sheet draft and confirmed inventory/operation state. Local form input and DOM dialog refs remain component-local.

**Testing** — Vitest 4.1, React Testing Library, DOM Testing Library and user-event, jsdom. Test reducer transitions, request contracts and route/component interactions with a fresh store per test and controlled fetch/auth results. Local browser validation in Chrome/Chromium uses actual Firebase Auth, Firestore and the existing Nest API emulators. Use the [quickstart](quickstart.md) to record all SC-001–012, including representative participant walkthrough.

**Target Platform** — Browser-only SPA, Vite static dist build and existing Firebase Hosting rewrite to index.html. Scripts start:local and build:local select Vite emulator mode; build selects production mode. Local UI 127.0.0.1:4200 with strictPort; API 127.0.0.1:3000, Auth emulator 127.0.0.1:9099. Production build requires separately supplied authorized configuration.

**Project Type** — Single-page application consuming separately maintained backend.

**Performance Goals** — Preserve SC-001: at least 80% of five participants sign in/find/open a sheet within 60 seconds on first attempt. Open inventory and delete an item in one activation. Use complete compact roster summaries and one full character GET for each new production visit, plus explicit save/reconciliation reads. No additional latency target is specified.

**Constraints** — Preserve all four URL patterns plus wildcard fallback, auth readiness barrier, current bearer-token API contract, common grid and nested children, canonical model/Wire spellings, sparse record handling, source assets/styles/theme, sheet save vs. refresh recovery, inventory item identity and dedicated mutations. Guard every asynchronous outcome by unique visit and request IDs. Keep production and local emulator config separate. Existing backend CORS limits local origins to localhost:4200 and 127.0.0.1:4200.

**Scale/Scope** — One existing campaign roster; sign-in, roster, sheet, theme, full character-specific inventory with four groups, single-item add, four-field edit and single deletion. No pagination or inventory game-rule quantity limit. Preserve existing feature/contract scope.

## Constitution Check

The React workspace constitution is an unfilled template with no ratified principles or specific gates. Before research, the proposed scope was checked against the existing UI specs and current backend contracts. No violations identified.

Post-design check passed. The route contract establishes the exact hierarchy and shared layout ownership. The data model preserves existing character, icon and inventory types including sparse legacy records, separate baseline/draft and confirmed inventory, serializable Redux visit state and atomic reset. The service contract preserves API operations and current authentication requirements, precise patch/empty-response behavior and stale/uncertain-operation recovery. Both source feature specs are covered by the validation guide. No constitution violation requires justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-react-ui-parity/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   ├── ui-routes.md
│   └── character-service.md
└── quickstart.md
```

### Source Code (repository root)

```text
package.json
package-lock.json
index.html
vite.config.ts
tsconfig.json
firebase.json
public/
├── fonts/
├── icons/
├── images/
└── existing background assets
src/
├── main.tsx
├── reset.css
├── variables.css
├── fonts.css
├── dark-theme.css
├── styles.css
├── environments/
│   ├── environment.local.ts
│   └── environment.ts (ignored, supplied for production)
└── app/
    ├── App.tsx
    ├── app.css
    ├── app.routes.tsx
    ├── store.ts
    ├── api/
    │   └── api.service.ts
    ├── auth/
    │   ├── auth.service.ts
    │   ├── auth.slice.ts
    │   └── RequireAuth.tsx
    ├── characters/
    │   ├── characters.model.ts
    │   ├── characters.service.ts
    │   ├── character-portrait.ts
    │   ├── roster.slice.ts
    │   └── index.ts
    ├── login/
    │   └── Login.tsx
    ├── main/
    │   └── Main.tsx
    ├── header/
    │   └── Header.tsx
    ├── theme/
    │   ├── theme.service.ts
    │   └── theme.slice.ts
    ├── theme-button/
    │   └── ThemeButton.tsx
    ├── icons/
    │   ├── icons.model.ts
    │   ├── icons.service.ts
    │   └── index.ts
    ├── icon/
    │   └── Icon.tsx
    ├── character-layout/
    │   ├── CharacterLayout.tsx
    │   └── character-visit.slice.ts
    ├── character-sheet/
    │   ├── CharacterSheet.tsx
    │   ├── character-sheet.service.ts
    │   ├── stats/Stats.tsx
    │   ├── stats-additional/StatsAdditional.tsx
    │   ├── merits/Merits.tsx
    │   ├── skill-set/SkillSet.tsx
    │   └── skill-level/SkillLevel.tsx
    └── character-inventory/
        ├── CharacterInventory.tsx
        └── inventory-item-dialog/InventoryItemDialog.tsx
```

**Structure Decision** — Preserve source feature-folder and component boundaries; use co-located JSX styles and regression tests with the corresponding features. The root provides Redux and routing, while shared layout owns the active visit and routed children own their respective content. Store configuration uses typed dispatch/selector hooks. Keep model and API service exports adjacent to the original feature responsibilities. The shared visit slice coordinates sheet and inventory transitions with feature-domain logic. Existing Angular source is the reference for markup, control order, style rules and assets. Only the React workspace is in implementation scope.

## Implementation Outline

| Area | Planned design | Requirements and validation |
| --- | --- | --- |
| Project initialization | Vite/TypeScript React SPA and npm lockfile, Redux Toolkit store, Router, Testing Library/Vitest, emulator/production mode selection, start/build scripts, static SPA rewrite. Port global CSS, existing assets, component CSS and typed icon model. | All parity constraints |
| Authentication and API | Firebase modular SDK initialization and observer, auth-ready guarded routes, local persistence, login form and visibility/error state. API service obtains bearer token per request, handles JSON and empty responses, encodes IDs. | FR-001–002, 013, 019–024; SC-001, 011 |
| Models and roster | Preserve canonical model declarations verbatim, typed character service, compact roster with error/empty/retry and ID-based selection, portrait fallback. Theme selection uses existing values/classes/local storage. | FR-003–004, 011, 025; SC-001–002, 004 |
| Routes and shared layout | BrowserRouter/Routes; authenticated :id parent, index sheet, inventory child; fallback to /. Shared grid/header/profile/navigation/scroll and sheet-only controls. Start fresh visit on ID/view change or re-entry, invalidate old state synchronously and guard all results. | FR-005–006, 012–014, 023–024, 026–027; SC-005, 010–012 |
| Sheet editor | Port source edit semantics into pure reducer logic and selectors, preserve existing Stats, StatsAdditional, Merits, SkillSet, SkillLevel and Icon hierarchy. Atomic XP/rating edits, derived patch, revert, discard on navigation, single pending write with subsequent GET and refresh-only retry. | FR-005–010, 025–027; SC-003, 012 |
| Inventory table and form | Derive four grouped table sections, target rows by item ID, common native dialog for add/edit with labeled inputs and exact numeric validation. Use captured visit/target, confirm server add/edit/delete outcomes, retain confirmed rows on failures, reconcile uncertain outcomes with GET. | FR-012–024, 026–027; SC-005–010, 012 |
| Regression and acceptance | Run co-located reducer, component, fetch contract and route tests; test stale visits, duplicate submits, auth tokens, exact fields, sparse records, save/revert and uncertain results. Build local bundle and validate against real local API and emulators. | SC-001–012 |

## Design Artifacts

- [Research](research.md) — Confirmed toolchain and state decisions, source evidence and alternatives.
- [Data model](data-model.md) — Canonical model exports, field constraints and Redux lifecycle.
- [UI route contract](contracts/ui-routes.md) — Routes, component hierarchy, view ownership and visible behaviors.
- [Character service contract](contracts/character-service.md) — Authenticated API methods, payloads and recovery.
- [Quickstart](quickstart.md) — Local setup, fixture seeding, test commands and acceptance checks.

## Complexity Tracking

No constitution violations requiring justification.
