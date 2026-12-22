---

description: "Dependency-ordered implementation tasks for React UI Parity"
---

# Tasks: React UI Parity

**Input** — Design documents in `specs/001-react-ui-parity/`.

**Prerequisites** — [Plan](plan.md), [specification](spec.md), [research](research.md), [data model](data-model.md), [UI route contract](contracts/ui-routes.md), [character service contract](contracts/character-service.md), and [quickstart](quickstart.md).

**Tests** — Implement the planned Vitest/Testing Library reducer, contract and route/component regression checks and browser scenarios in [quickstart.md](quickstart.md). Tests precede the corresponding implementation and are run again after implementation. No source application tests are assumed to pass in the new React project.

**Organization** — Eight stories in priority order, with shared route/load infrastructure in the foundation. Story numbers retain the identifiers from the specification.

## Format — `[ID] [P?] [Story] Description`

- `[P]` identifies tasks on different files that may run concurrently after their listed prerequisites.
- `[US1]`–`[US8]` identify the original specification stories. Setup, foundation and polish use no story label.
- Paths are relative to the React repository root. Source parity references point to `../the-iron-wheel-ui/`. The backend is `../the-iron-wheel-api/`.

## Path Conventions

- React application in `src/app/` with source feature folders and co-located `.test.ts`/`.test.tsx` and component CSS.
- Root build and hosting configuration in `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `firebase.json`; public assets in `public/`.
- Canonical constraints are cited as `Entity.field` in the [data model](data-model.md). Preserve the source model declarations referenced there.


## Phase 1: Setup (Shared Infrastructure)

**Goal** — Initialize the React SPA, confirmed dependencies, test runner and existing build/environment boundaries.

- [X] T001 Initialize `package.json` and `package-lock.json` with Node 22/npm, React 19.3-compatible React DOM, TypeScript 5.9, Vite 8 and React plugin, React Router 8 (`react-router`), Redux Toolkit 2.x, React Redux 9.x, Firebase 11.6.1 baseline, Vitest 4.1, Testing Library React/DOM/user-event and jsdom. Resolve compatible versions, install and lock dependencies. Define `start:local`, `build:local`, `build`, `typecheck`, and one-shot `test` scripts per [plan](plan.md) and [research](research.md).

- [X] T002 Configure `vite.config.ts`, `tsconfig.json`, `index.html`, and `.gitignore` for the React entry, TypeScript, Vitest/jsdom and separate emulator/production mode selection. Use `--mode emulator` for local scripts, 127.0.0.1:4200 with strict port binding, and `dist/` output. Keep production configuration and generated artifacts ignored as appropriate. Typecheck/test with emulator configuration available independently of production credentials.

- [X] T003 Port `../the-iron-wheel-ui/src/environments/environment.local.ts` to `src/environments/environment.local.ts`, preserve the separate ignored `src/environments/environment.ts` configuration contract, and wire the selected mode in `vite.config.ts`. Ensure production builds require authorized production settings and do not select emulator endpoints. Document local/production scripts in `README.md`.

- [X] T004 [P] Copy the existing project-owned public fonts, icons, portraits and background assets from `../the-iron-wheel-ui/public/` to `public/`. Port global `src/reset.css`, `src/variables.css`, `src/fonts.css`, `src/dark-theme.css`, `src/styles.css` in existing order and retain root viewport and theme styling.

- [X] T005 [P] Configure `firebase.json` for existing Firebase Hosting SPA behavior with `dist` and wildcard rewrite to `/index.html`, matching the planned Vite output.


**Checkpoint** — The toolchain, environment modes, static assets and hosting configuration are ready. No production configuration is required for local validation.

---


## Phase 2: Foundational (Blocking Prerequisites)

**Goal** — Establish canonical models, authenticated API reads, a typed Redux store, common components and character route/visit infrastructure for every story. Complete this phase before the story phases.


### Shared contract and lifecycle tests

- [X] T006 [P] Create `src/app/api/api.service.test.ts` with controlled Auth and fetch checks for current bearer token, auth readiness, configured-base scoping, JSON requests and reads, empty 200 write bodies, and preserved HTTP status/rejection body per [character service contract](contracts/character-service.md).

- [X] T007 [P] Create `src/app/characters/characters.service.test.ts` for compact/full roster overloads, compact query presence, full-character read and encoded character IDs per [character service contract](contracts/character-service.md).

- [X] T008 [P] Create `src/app/character-layout/character-visit.slice.test.ts` for fresh serializable visit/request IDs, initial loading/unavailable/ready, route ID or child change, leaving/re-entry to same ID, sparse records and obsolete load results per [data model](data-model.md#state-transitions).


### Shared models, services and application

- [X] T009 Port all canonical Character, CharacterCompact, HealthPoint, HealthPoints, Merit, Merits, Armor, Attributes, Skills, SkillWithSpecification, Skill and CharacterPatch exports verbatim from the existing model into `src/app/characters/characters.model.ts` and `src/app/characters/index.ts`. Implement fields as defined in [data-model.md](data-model.md#entities-and-model-exports): `Character.id`, `Character.name`, `Character.playerName`, `Character.imageUrl`, `Character.age`, `Character.virtue`, `Character.vice`, `Character.concept`, `Character.maxHealth`, `Character.health`, `Character.maxWillpower`, `Character.willpower`, `Character.maxIntegrity`, `Character.integrity`, `Character.merits`, `Character.size`, `Character.speed`, `Character.defense`, `Character.armor`, `Character.initiative`, `Character.beats`, `Character.experience`, `Character.attributes`, `Character.skills`, `Character.inventory`, `CharacterCompact.id`, `CharacterCompact.name`, `CharacterCompact.playerName`, `CharacterCompact.imageUrl`, `HealthPoint.Healthy`, `HealthPoint.Bashing`, `HealthPoint.Lethal`, `HealthPoint.Agravated`, `HealthPoints` element type, `Merit.name`, `Merit.level`, `Merits` element type, `Armor.melee`, `Armor.ranged`, `SkillWithSpecification.level`, `SkillWithSpecification.specification`, and `Skill` union. Preserve `CharacterPatch.health`, `CharacterPatch.willpower`, `CharacterPatch.integrity`, `CharacterPatch.beats`, `CharacterPatch.experience`, `CharacterPatch.merits`, `CharacterPatch` dotted armor and skill key types from that same definition.

- [X] T010 Complete the grouped and inventory declarations in `src/app/characters/characters.model.ts` and barrel from [data-model.md](data-model.md#entities-and-model-exports). Cite `Attributes.mental.intelligence`, `Attributes.mental.wits`, `Attributes.mental.resolve`, `Attributes.physical.strenght`, `Attributes.physical.dextery`, `Attributes.physical.stamina`, `Attributes.social.presence`, `Attributes.social.manipulation`, `Attributes.social.composure`, `Skills.mental.academics`, `Skills.mental.computer`, `Skills.mental.crafts`, `Skills.mental.investigation`, `Skills.mental.medicine`, `Skills.mental.occult`, `Skills.mental.politics`, `Skills.mental.science`, `Skills.physical.athletics`, `Skills.physical.brawl`, `Skills.physical.drive`, `Skills.physical.firearms`, `Skills.physical.larceny`, `Skills.physical.stealth`, `Skills.physical.survival`, `Skills.physical.weaponry`, `Skills.social.animalKen`, `Skills.social.empathy`, `Skills.social.expression`, `Skills.social.intimidation`, `Skills.social.persuasion`, `Skills.social.socialize`, `Skills.social.streetwise`, `Skills.social.subterfuge`. Preserve `InventoryItemType`, `InventoryItemFields.name`, `InventoryItemFields.description`, `InventoryItemFields.price`, `InventoryItemFields.weight`, `CreateInventoryItem.name`, `CreateInventoryItem.description`, `CreateInventoryItem.price`, `CreateInventoryItem.weight`, `CreateInventoryItem.type`, `InventoryItem.id`, `InventoryItem.name`, `InventoryItem.description`, `InventoryItem.price`, `InventoryItem.weight`, `InventoryItem.type`, `InventoryItem.damage`, `InventoryItem.armor`, `UpdateInventoryItem.name`, `UpdateInventoryItem.description`, `UpdateInventoryItem.price`, `UpdateInventoryItem.weight`, `InventoryAdditionResult.added`, `InventoryAdditionResult.rejected`, `InventoryAdditionResult.rejected[].index`, `InventoryAdditionResult.rejected[].errors` per [data-model.md](data-model.md#entities-and-model-exports) and [inventory field rules](data-model.md#inventory-field-rules). Keep source field spellings, optionality and required inventory array. Create full/compact and sparse fixtures in `src/app/character-sheet/character-sheet.fixture.ts` with empty inventory where applicable.

- [X] T011 [P] Implement `src/app/auth/auth.service.ts` and `src/app/auth/auth.slice.ts` for single Firebase initialization, emulator connection before auth operations, browser local persistence, readiness observer, sign-in/sign-out and sessionStorage clearing, and current token acquisition. Use [data-model.md](data-model.md#redux-state-and-lifetime) `Auth` readiness and serializable `Campaign participant` UID; retain SDK user, token and password outside Redux (FR-001).

- [X] T012 [P] Port `Theme.Light`, `Theme.Dark`, existing theme class and localStorage key constants in `src/app/theme/theme.service.ts` and initialize state in `src/app/theme/theme.slice.ts` per [data-model.md](data-model.md#entities-and-model-exports). Implement `Icon`, `IconPathes`, `IconThemeMap` from the same canonical definition in `src/app/icons/icons.model.ts`, `src/app/icons/icons.service.ts`, `src/app/icons/index.ts`, and `src/app/icon/Icon.tsx` plus co-located CSS, retaining SVG fill/stroke styling and theme mappings.

- [X] T013 [P] Port `src/app/characters/character-portrait.ts` from the source and apply [data-model.md](data-model.md#entities-and-model-exports) `Character.imageUrl` and `CharacterCompact.imageUrl` plus the [UI contract](contracts/ui-routes.md) bundled/absolute/missing portrait behavior.

- [X] T014 Implement `src/app/api/api.service.ts` to pass authenticated fetch contract tests against configured API base, with token scoped to that base, JSON request/response and empty-success handling, error status/body and cancellation signal support (depends on auth service).

- [X] T015 Implement `src/app/characters/characters.service.ts` compact/full `getAll` overloads and `get(id)` using the API service, preserving [data-model.md](data-model.md#entities-and-model-exports) `CharacterCompact.id`, `Character.id`, `Character.inventory`; encode the path ID and propagate read failures per [service contract](contracts/character-service.md).

- [X] T016 Implement `src/app/characters/roster.slice.ts` compact record load/retry and request identity, distinct ready-empty vs. failure, order-preserving selectors shared by roster and character navigation. Cite [data-model.md](data-model.md#redux-state-and-lifetime) `Roster` compact records and status and [data-model.md](data-model.md#entities-and-model-exports) `CharacterCompact.id`, `CharacterCompact.name`, `CharacterCompact.playerName`, `CharacterCompact.imageUrl`.

- [X] T017 Implement `src/app/character-layout/character-visit.slice.ts` initial visit/load/leave reducers and GET thunk. Apply [data-model.md](data-model.md#redux-state-and-lifetime) `Active character visit` identity, character ID, view, request ID, saved character, `Sheet draft (visit)` baseline/working copy, and `Confirmed inventory (visit)` loaded character inventory. Initialize from full Character including `Character.inventory`, clear atomically, guard responses by both visit and request IDs, abort obsolete reads, preserve sparse groups and normalize missing armor parts per [data-model.md](data-model.md#sheet-field-rules).

- [X] T018 Configure one typed Redux Toolkit store, typed dispatch/selector hooks, test-store factory in `src/app/store.ts` and common Provider, BrowserRouter, auth-observer lifecycle, global CSS imports and wrapper in `src/main.tsx`, `src/app/App.tsx`, `src/app/app.css`. Register auth, theme, roster and visit slices. Keep all state serializable per [data model](data-model.md#redux-state-and-lifetime).

- [X] T019 [P] Port shared `src/app/header/Header.tsx` and its CSS from source, rendering the canonical Icon child and preserving existing header appearance (depends on icon model/component).

- [X] T020 Implement initial `src/app/auth/RequireAuth.tsx` and `src/app/app.routes.tsx` with `/login`, `/`, protected `/:id` parent and index/inventory children, and wildcard redirect. Create the routed component entry shells in `src/app/login/Login.tsx`, `src/app/main/Main.tsx`, `src/app/character-sheet/CharacterSheet.tsx`, `src/app/character-inventory/CharacterInventory.tsx` to connect subsequent story implementations. With the shared store, wait for resolved auth before mounting protected components and preserve direct-link paths per [UI route contract](contracts/ui-routes.md#routes).

- [X] T021 Implement `src/app/character-layout/CharacterLayout.tsx` and CSS with one shared header/grid/navigation/profile/scroll boundary and routed Outlet, initial load and unavailable/roster-return state. Integrate visit lifetime with ID and child view, key local content/reset portrait by visit, invalidate before display and ignore unrelated query/hash changes. Use compact navigation selectors and same-ID sheet links, route-ID active state and `aria-current`. Render `Character.name`, `Character.age`, `Character.virtue`, `Character.vice`, `Character.concept`, and `Character.imageUrl` per [data-model.md](data-model.md#entities-and-model-exports). Preserve theme-control placement and sheet-only control area for later stories (FR-005–006, FR-013–014, FR-023–024, FR-026–027).

- [X] T022 Run the foundational contract and visit tests in `src/app/api/api.service.test.ts`, `src/app/characters/characters.service.test.ts`, `src/app/character-layout/character-visit.slice.test.ts` and the `package.json` typecheck script. Fix mismatches before starting story implementation.


**Checkpoint** — Authenticated API reads and route lifecycle are shared and tested. The character layout can load a selected character and present the shared profile; routed child content is completed by stories. The roster and login entry shells are ready for US1.

---


## Phase 3: User Story 1 - Sign in and browse the roster (Priority: P1 · MVP)

**Goal** — Let a participant sign in and select a character from the compact roster.


**Independent Test** — With controlled auth and four roster records, check rejected and successful login, restored session, signed-out route guard, duplicate names, missing portraits, empty versus failed roster and retry; each selected record opens its own character route.


### Tests for User Story 1

- [X] T023 [P] [US1] Write auth/route integration tests in `src/app/login/Login.test.tsx` for pending readiness, signed-out protected direct routes, invalid credentials, password visibility, successful roster navigation and restored session (FR-001–002, SC-011).

- [X] T024 [P] [US1] Write roster integration tests in `src/app/main/Main.test.tsx` for compact result order, duplicate names, absent/failed portraits, ID links, successful empty state, failure/retry and wildcard behavior (FR-003–004, SC-002, SC-011).


### Implementation for User Story 1

- [X] T025 [P] [US1] Port the existing login form and CSS to `src/app/login/Login.tsx`, with Header and Icon password visibility child, local controlled email/password fields, pending sign-in state, rejected-credentials feedback and roster navigation after successful Firebase sign-in. Use the existing auth service/guard (FR-001–002).

- [X] T026 [P] [US1] Implement `src/app/main/Main.tsx` and CSS using Header, compact roster selectors and portrait helper, rendered items keyed/linked by ID with character and player names, loading, empty, failure and retry states. Retain theme control placement. Apply `CharacterCompact.id`, `CharacterCompact.name`, `CharacterCompact.playerName`, `CharacterCompact.imageUrl` per [data-model.md](data-model.md#entities-and-model-exports) (FR-003–004).

- [X] T027 [US1] Run `src/app/login/Login.test.tsx` and `src/app/main/Main.test.tsx` and the sign-in/roster portions of [quickstart.md](quickstart.md#1-roster-routes-and-theme); verify auth readiness, roster retry and selectable IDs. Reserve the complete sheet and timed participant walkthrough for later increments (SC-001–002, SC-011).


**Checkpoint** — US1 is the first demoable increment. Signed-in participants can browse and open the selected character route, and the common layout identifies the correct character.

---


## Phase 4: User Story 5 - Open and view a character's inventory (Priority: P1)

**Goal** — Use the shared character layout to show the selected character inventory and provide same-ID sheet-to-inventory navigation.


**Independent Test** — Open a loaded character with all four item types, select Inventory, inspect shared profile and grouped table, reload the direct route, switch characters, check empty inventory, unavailable and signed-out links.


### Tests for User Story 5

- [X] T028 [P] [US5] Write nested route tests in `src/app/character-layout/CharacterLayout.test.tsx` for same-ID sheet/inventory navigation and direct links, shared header/profile/sidebar, loading/unavailable, correct ID on character switch, stale reads and protected routes (FR-012–014, FR-023–024, FR-026–027, SC-005, SC-010–012).

- [X] T029 [P] [US5] Write inventory view tests in `src/app/character-inventory/CharacterInventory.view.test.tsx` for four ordered groups, column order, duplicate item row identities, labeled keyboard-operable row controls and always available Add with empty inventory (FR-015–017, SC-006).


### Implementation for User Story 5

- [X] T030 [P] [US5] Add the Inventory button and same-ID `/:id/inventory` link to the ready `src/app/character-sheet/CharacterSheet.tsx` child, preserving the existing sheet content area for US2. Verify `src/app/app.routes.tsx` routes use the common `CharacterLayout` Outlet and retain roster links to sheets per [UI route contract](contracts/ui-routes.md#routes) (FR-012–014, FR-027).

- [X] T031 [P] [US5] Implement `src/app/character-inventory/CharacterInventory.tsx` and CSS as the inventory routed child with derived confirmed-item groups, native table headers and rows in contract order, identity-keyed Edit/Delete controls and Add below even when empty. Follow [data-model.md](data-model.md#inventory-field-rules) for `InventoryItem.id`, `InventoryItem.name`, `InventoryItem.description`, `InventoryItem.weight`, `InventoryItem.price`, `InventoryItem.type` and `InventoryItemType`, and [data-model.md](data-model.md#redux-state-and-lifetime) `Confirmed inventory (visit)`. Connect the row and Add controls to their operations in US6–US8; retain the existing shared layout and styling (FR-015–017, FR-024, FR-026–027).

- [X] T032 [US5] Run `src/app/character-layout/CharacterLayout.test.tsx` and `src/app/character-inventory/CharacterInventory.view.test.tsx`, and the route/view checks in [quickstart.md](quickstart.md#3-inventory-route-and-grouping). Demonstrate all four groups and two distinct characters independently; mutation and theme-switch actions are completed by later stories (SC-005–006, SC-010–012).


**Checkpoint** — Inventory viewing is independently testable from the shared character route. The three mutation actions are implemented in their own story phases, and the full sheet presentation is implemented next.

---


## Phase 5: User Story 2 - Open and navigate character sheets (Priority: P2)

**Goal** — Complete the read-only sheet display and navigation using the source hierarchy and layout.


**Independent Test** — Open a full character via roster and direct link, compare every profile/trait/track/skill/merit with fixture, switch characters and return to roster; verify loading and unavailable state, including sparse groups.


### Tests for User Story 2

- [X] T033 [US2] Write sheet presentation tests in `src/app/character-sheet/CharacterSheet.test.tsx` for complete character data, capacities including zero active values, read-only attribute groups, five-dot skill/merit display, specialization and sparse groups, selected navigation and unavailable/roster return (FR-005–006, FR-025, SC-002).


### Implementation for User Story 2

- [X] T034 [P] [US2] Port `src/app/character-sheet/stats/Stats.tsx` and CSS with source health icon mapping and health/current/capacity willpower and integrity tracks using [data-model.md](data-model.md#sheet-field-rules) `Character.health`, `Character.maxHealth`, `Character.willpower`, `Character.maxWillpower`, `Character.integrity`, `Character.maxIntegrity`, `HealthPoint` (FR-005, FR-007).

- [X] T035 [P] [US2] Port `src/app/character-sheet/stats-additional/StatsAdditional.tsx` and CSS for size, speed, defense, initiative, melee/ranged armor, beats and experience. Display values from [data-model.md](data-model.md#entities-and-model-exports) `Character.size`, `Character.speed`, `Character.defense`, `Character.initiative`, `Character.armor`, `Character.beats`, `Character.experience`, `Armor.melee`, `Armor.ranged` (FR-005).

- [X] T036 [P] [US2] Port `src/app/character-sheet/skill-level/SkillLevel.tsx` and CSS with source five-dot Icon display, title and editability interface; render `Merit.level` and `SkillWithSpecification.level` per [data-model.md](data-model.md#sheet-field-rules) (FR-025).

- [X] T037 [P] [US2] Port `src/app/character-sheet/merits/Merits.tsx` and CSS with one SkillLevel per existing merit; consume [data-model.md](data-model.md#entities-and-model-exports) `Character.merits`, `Merit.name`, `Merit.level` and preserve original order. Depends on SkillLevel.

- [X] T038 [P] [US2] Port `src/app/character-sheet/skill-set/SkillSet.tsx` and CSS with SkillLevel child for each actual attribute/skill entry, source labels, read-only attributes, numeric or specialized skill display, and sparse group handling. Use [data-model.md](data-model.md#entities-and-model-exports) `Character.attributes`, `Character.skills`, `Attributes.mental`, `Attributes.physical`, `Attributes.social`, `Skills.mental`, `Skills.physical`, `Skills.social`, `SkillWithSpecification.level`, `SkillWithSpecification.specification` and `Skill` union. Depends on SkillLevel (FR-005, FR-025).

- [X] T039 [US2] Complete `src/app/character-sheet/CharacterSheet.tsx` and CSS using Stats, Merits, StatsAdditional, six SkillSet sections in source order and existing Inventory button. Consume the active visit record only, preserve profile ownership in the common parent. Display all FR-005 fields, source grid and scroll behavior without duplicating layout/navigation (FR-005–006, FR-012–014, FR-025, FR-027).

- [X] T040 [US2] Run `src/app/character-sheet/CharacterSheet.test.tsx` and `src/app/character-layout/CharacterLayout.test.tsx`; validate full sheet display and direct/roster navigation against [quickstart.md](quickstart.md#1-roster-routes-and-theme) (SC-002, SC-005, SC-011).


**Checkpoint** — Both children now show their intended main content using the same layout, and all source sheet fields can be inspected.

---


## Phase 6: User Story 6 - Add an inventory item (Priority: P2)

**Goal** — Allow a valid single item to be added to the selected character, with safe validation, confirmed server identity and failure recovery.


**Independent Test** — Add one item of each type to an empty inventory, reload, verify type groups and zero values. Reject invalid numbers, check cancellation, duplicate submit prevention, known rejection and GET reconciliation after uncertain add.


### Tests for User Story 6

- [X] T041 [P] [US6] Extend `src/app/characters/characters.service.test.ts` with POST single-item payload, encoded ID, 201 result identity and 400 rejection details per [character service contract](contracts/character-service.md#inventory-add) (FR-017, FR-019–020, FR-022).

- [X] T042 [P] [US6] Create `src/app/character-inventory/inventory-item-dialog/InventoryItemDialog.test.tsx` for labels, default type, all four type choices, zero/empty strings, raw decimal/exponent validation including rounded fractions, out-of-range/missing/non-numeric values, modal cancellation and pending duplicate protection (FR-017, FR-019, FR-026, SC-009, SC-012).

- [X] T043 [P] [US6] Create `src/app/character-inventory/CharacterInventory.add.test.tsx` with mocked responses for confirmed add, known rejection, malformed/uncertain outcome, failed/retried GET reconciliation, duplicate submits and late A→B→A result isolation (FR-020, FR-022–023, FR-026; SC-007, SC-009–010, SC-012).


### Implementation for User Story 6

- [X] T044 [P] [US6] Implement `addInventoryItem` in `src/app/characters/characters.service.ts` using the [service contract](contracts/character-service.md#inventory-add), applying `Character.id`, `CreateInventoryItem.name`, `CreateInventoryItem.description`, `CreateInventoryItem.price`, `CreateInventoryItem.weight`, `CreateInventoryItem.type`, `InventoryAdditionResult.added`, `InventoryAdditionResult.rejected`, `InventoryAdditionResult.rejected[].index`, `InventoryAdditionResult.rejected[].errors`, and `InventoryItem.id` defined in [data-model.md](data-model.md#entities-and-model-exports).

- [X] T045 [P] [US6] Port shared native modal and CSS to `src/app/character-inventory/inventory-item-dialog/InventoryItemDialog.tsx` with controlled string input, Add default type, all labeled fields, exact pre-conversion numeric validation from existing source, accessible focus/dismissal and pending/reconciliation handling. Apply [data-model.md](data-model.md#inventory-field-rules) `InventoryItemFields.name`, `InventoryItemFields.description`, `InventoryItemFields.price`, `InventoryItemFields.weight`, `CreateInventoryItem.type`, `InventoryItemType` and preserve form on rejection (FR-017, FR-019, FR-026).

- [X] T046 [US6] Extend `src/app/character-layout/character-visit.slice.ts` with inventory operation state, synchronous pending/uncertain gate, add thunk and response reducers; append only a confirmed server-assigned item, handle known rejection and uncertain result, and implement reusable GET-only reconciliation with retry and stale guards. Use [data-model.md](data-model.md#state-transitions) inventory transitions and [data-model.md](data-model.md#inventory-field-rules) `InventoryItem.id` and `InventoryItem.type`, [entities](data-model.md#entities-and-model-exports) `InventoryAdditionResult.added`, `InventoryAdditionResult.rejected`; preserve unrelated items and profile (FR-020, FR-022–023, FR-026).

- [X] T047 [US6] Connect Add, dialog submission/cancel, pending/error and Reload inventory controls in `src/app/character-inventory/CharacterInventory.tsx` and CSS to the visit store and shared dialog. Close only on confirmed success or cancellation when allowed. Preserve last confirmed list during errors and block further mutations while pending or uncertain per [UI contract](contracts/ui-routes.md#inventory-interaction) (FR-017, FR-020, FR-022, FR-026).

- [X] T048 [US6] Run `src/app/characters/characters.service.test.ts`, `src/app/character-inventory/inventory-item-dialog/InventoryItemDialog.test.tsx` and `src/app/character-inventory/CharacterInventory.add.test.tsx`, and the add portion of [quickstart.md](quickstart.md#4-add-and-edit); check persisted items and error/reconciliation behavior against the local fixtures (SC-007, SC-009–010, SC-012).


**Checkpoint** — Viewing and adding items work end to end with shared form, operation gating and reconciliation available for edit and delete.

---


## Phase 7: User Story 3 - Update play state and save or revert changes (Priority: P3)

**Goal** — Implement the source character editor rules and visit-scoped save/revert/reload behavior.


**Independent Test** — Stage multiple controls, two same-group skills, merit and experience effects; revert all, make new edits and save/reopen. Exercise insufficient XP, capacity limits, failed writes, confirmed write/read failure, GET retry, and unsaved departure.


### Tests for User Story 3

- [X] T049 [P] [US3] Create `src/app/character-sheet/character-sheet.service.test.ts` for all edit rules, cumulative grouped skills including sparse groups, specialized skill preservation, rating/experience changes, whole changed array/dotted patch shape and full revert (FR-007–010, FR-025, SC-003).

- [X] T050 [P] [US3] Extend `src/app/characters/characters.service.test.ts` with sheet PATCH request, encoded ID and empty-body response checks per [character service contract](contracts/character-service.md#sheet-save) (FR-010).

- [X] T051 [P] [US3] Create `src/app/character-sheet/CharacterSheet.edit.test.tsx` for dirty Save/Revert, duplicate pending saves, failed PATCH with preserved draft, confirmed PATCH followed by GET failure and GET-only retry, inventory preservation and stale result guards including same-ID re-entry and sheet→inventory→sheet (FR-007–010, FR-023, FR-025–027; SC-003, SC-012).


### Implementation for User Story 3

- [X] T052 [P] [US3] Port pure editor domain logic in `src/app/character-sheet/character-sheet.service.ts` using source baseline/draft rules. Apply [data-model.md](data-model.md#sheet-field-rules) `HealthPoint`, `Character.health`, `Character.maxHealth`, `Character.willpower`, `Character.maxWillpower`, `Character.integrity`, `Character.maxIntegrity`, `Character.armor`, `Armor.melee`, `Armor.ranged`, `Character.beats`, `Character.experience`, `Character.merits`, `Merit.level`, `Character.skills`, `SkillWithSpecification.level`, `SkillWithSpecification.specification`; compose atomic rating and experience changes, revert all draft fields and derive only changed `CharacterPatch` fields per [data-model.md](data-model.md#entities-and-model-exports). Preserve sparse data, untouched specialization strings and exclude inventory from patch (FR-007–010, FR-025).

- [X] T053 [P] [US3] Implement typed `patch(id, changes)` in `src/app/characters/characters.service.ts`, using [data-model.md](data-model.md#entities-and-model-exports) `Character.id`, `CharacterPatch.health`, `CharacterPatch.willpower`, `CharacterPatch.integrity`, `CharacterPatch.beats`, `CharacterPatch.experience`, `CharacterPatch.merits`, and CharacterPatch dotted key types per [service contract](contracts/character-service.md#sheet-save).

- [X] T054 [US3] Integrate editor reducers/selectors and save/refresh thunks in `src/app/character-layout/character-visit.slice.ts`: derive dirty and patch, accept edits/revert only in allowed sheet state, synchronously gate pending write, capture ID/visit/request and payload, keep draft on failed PATCH, after success GET authoritative baseline, and support refresh-only retry. Reset draft on leaving either route and reject stale completions without overwriting confirmed inventory. Follow [data-model.md](data-model.md#state-transitions) `Sheet draft (visit)` and `Active character visit` (FR-007–010, FR-023, FR-026).

- [X] T055 [P] [US3] Wire editable health/willpower/integrity controls in `src/app/character-sheet/stats/Stats.tsx` and armor, beats conversion, experience controls in `src/app/character-sheet/stats-additional/StatsAdditional.tsx` to editor actions. Apply [data-model.md](data-model.md#sheet-field-rules) `Character.health`, `Character.maxHealth`, `Character.willpower`, `Character.maxWillpower`, `Character.integrity`, `Character.maxIntegrity`, `Armor.melee`, `Armor.ranged`, `Character.beats`, `Character.experience` (FR-007–008).

- [X] T056 [P] [US3] Wire `src/app/character-sheet/merits/Merits.tsx`, `src/app/character-sheet/skill-set/SkillSet.tsx`, and `src/app/character-sheet/skill-level/SkillLevel.tsx` to editor actions while keeping attribute ratings read-only; apply [data-model.md](data-model.md#sheet-field-rules) `Merit.level`, `Character.experience`, `Character.skills`, `SkillWithSpecification.level`, `SkillWithSpecification.specification` (FR-007–008, FR-025).

- [X] T057 [US3] Bind the sheet child `src/app/character-sheet/CharacterSheet.tsx` and common parent `src/app/character-layout/CharacterLayout.tsx` to working draft, Save/Revert/retry, pending and write/refresh failure state. Show sheet-specific controls only on sheet route, disable edits while saving/refreshing, implement read-only reload after confirmed write, no leave prompt (FR-007–010, FR-023, FR-026–027).

- [X] T058 [US3] Run the editor, character service and `src/app/character-sheet/CharacterSheet.edit.test.tsx` tests plus sheet save/revert in [quickstart.md](quickstart.md#2-draft-save-and-recovery); verify committed state against backend read and unchanged inventory (SC-003, SC-012).


**Checkpoint** — Participants can edit, revert and save play state, with the same rules and explicit write-versus-refresh recovery as the source.

---


## Phase 8: User Story 4 - Choose a display theme (Priority: P3)

**Goal** — Apply and persist the common light/dark theme and existing themed icons across roster, sheet and inventory.


**Independent Test** — Fresh browser defaults to light, switch from roster to dark, open sheet and inventory, reload direct links, switch back and verify saved preference and themed controls.


### Tests for User Story 4

- [X] T059 [US4] Write `src/app/theme/theme.slice.test.ts` and `src/app/theme-button/ThemeButton.test.tsx` for light default, browser storage, toggle both ways, expected body classes and themed icons across navigation and reload, using fresh store instances (FR-011, FR-027, SC-004).


### Implementation for User Story 4

- [X] T060 [US4] Complete `src/app/theme/theme.service.ts`, `src/app/theme/theme.slice.ts` and `src/app/App.tsx` initialization/effect for light/dark theme switching, source key `theme`, body `light-theme`/`dark-theme` classes and localStorage persistence. Apply [data-model.md](data-model.md#entities-and-model-exports) `Theme.Light`, `Theme.Dark` and [data-model.md](data-model.md#redux-state-and-lifetime) `Theme` preference (FR-011, FR-027).

- [X] T061 [US4] Port `src/app/theme-button/ThemeButton.tsx` and CSS with Icon child and accessible toggle, place it in `src/app/main/Main.tsx` and `src/app/character-layout/CharacterLayout.tsx` using source markup/style placement. Check theme-mapped `IconThemeMap` per [data-model.md](data-model.md#entities-and-model-exports) in `src/app/icon/Icon.tsx`, and existing shared inventory CSS (FR-011, FR-027).

- [X] T062 [US4] Run `src/app/theme/theme.slice.test.ts`, `src/app/theme-button/ThemeButton.test.tsx`, and browser walkthrough theme checks in [quickstart.md](quickstart.md#1-roster-routes-and-theme) and [inventory grouping](quickstart.md#3-inventory-route-and-grouping) (SC-004).


**Checkpoint** — Theme selection is consistent across the roster, sheet and inventory and restored after refresh.

---


## Phase 9: User Story 7 - Edit an inventory item (Priority: P3)

**Goal** — Edit the selected item’s four properties in the shared modal and preserve immutable/optional fields and unrelated records.


**Independent Test** — Edit one duplicate weapon’s four fields, reload, verify identity/type and damage preserved; repeat armor edit with armor rating. Reject invalid/rejected edits and check uncertain result reconciliation and stale visits.


### Tests for User Story 7

- [X] T063 [P] [US7] Extend `src/app/characters/characters.service.test.ts` for item PATCH encoded IDs, exact four-field payload, 200 empty success and known 400/404 rejection status per [service contract](contracts/character-service.md#inventory-editdelete).

- [X] T064 [P] [US7] Extend `src/app/character-inventory/inventory-item-dialog/InventoryItemDialog.test.tsx` and create `src/app/character-inventory/CharacterInventory.edit.test.tsx` for prefilled edit, hidden type, identical-item identity, optional damage/armor retention, validation and confirmed/rejected/uncertain outcomes, duplicate pending submission and late result scope (FR-016, FR-018–020, FR-022–023, FR-026; SC-007, SC-009–010, SC-012).


### Implementation for User Story 7

- [X] T065 [P] [US7] Implement `updateInventoryItem(id,itemId,changes)` in `src/app/characters/characters.service.ts` per [service contract](contracts/character-service.md#inventory-editdelete), using [data-model.md](data-model.md#inventory-field-rules) `InventoryItem.id`, `InventoryItemFields.name`, `InventoryItemFields.description`, `InventoryItemFields.price`, `InventoryItemFields.weight` and [entities](data-model.md#entities-and-model-exports) `UpdateInventoryItem.name`, `UpdateInventoryItem.description`, `UpdateInventoryItem.price`, `UpdateInventoryItem.weight`.

- [X] T066 [P] [US7] Extend shared `src/app/character-inventory/inventory-item-dialog/InventoryItemDialog.tsx` with edit mode, prefill selected four fields and omit type dropdown. Reuse field validation and focus/pending behavior, applying `InventoryItem.name`, `InventoryItem.description`, `InventoryItem.price`, `InventoryItem.weight`, `InventoryItem.type` and `InventoryItemFields` per [data-model.md](data-model.md#inventory-field-rules) (FR-018–019, FR-026).

- [X] T067 [US7] Wire Edit and captured item identity from `src/app/character-inventory/CharacterInventory.tsx` into `src/app/character-layout/character-visit.slice.ts` edit thunk and reducer. Reuse operation gate, known rejection/uncertain GET reconciliation; merge confirmed editable changes only into target ID. Preserve `InventoryItem.id`, `InventoryItem.type`, `InventoryItem.damage`, `InventoryItem.armor` defined in [data-model.md](data-model.md#inventory-field-rules), unrelated item and character data, and reject stale visit results (FR-016, FR-018–020, FR-022–023, FR-026).

- [X] T068 [US7] Run `src/app/characters/characters.service.test.ts`, shared dialog test, and `src/app/character-inventory/CharacterInventory.edit.test.tsx`; execute edit and persistence checks in [quickstart.md](quickstart.md#4-add-and-edit), comparing exact item identity and retained combat fields (SC-007, SC-009–010, SC-012).


**Checkpoint** — Existing items can be modified without changing type or optional combat data, and edit errors retain confirmed rows and form data.

---


## Phase 10: User Story 8 - Delete an inventory item (Priority: P3)

**Goal** — Remove just the targeted item in one activation, with no confirmation and confirmed-state recovery.


**Independent Test** — Delete one of two identical items, reload, verify only that ID disappeared. Delete last item, check Add remains; failed or uncertain deletion retains last confirmed records and provides recovery.


### Tests for User Story 8

- [X] T069 [P] [US8] Extend `src/app/characters/characters.service.test.ts` with item DELETE encoded IDs, no body, 200 empty success including already-absent item, missing-parent 404 and token behavior per [service contract](contracts/character-service.md#inventory-editdelete).

- [X] T070 [P] [US8] Create `src/app/character-inventory/CharacterInventory.delete.test.tsx` for immediate delete, exact duplicate-item identity, last-item empty state, confirmed vs. known failed vs. uncertain delete, duplicate pending action and stale visit results including cross-character isolation (FR-016, FR-021–024, FR-026; SC-008–010, SC-012).


### Implementation for User Story 8

- [X] T071 [US8] Implement `deleteInventoryItem(id,itemId)` in `src/app/characters/characters.service.ts` using `Character.id` and `InventoryItem.id` from [data-model.md](data-model.md#entities-and-model-exports), existing encoded item path and 200 empty-response semantics per [service contract](contracts/character-service.md#inventory-editdelete).

- [X] T072 [US8] Wire immediate Delete control in `src/app/character-inventory/CharacterInventory.tsx` to guarded delete thunk/reducer in `src/app/character-layout/character-visit.slice.ts`. Remove only confirmed target `InventoryItem.id` per [data-model.md](data-model.md#inventory-field-rules), retain last confirmed rows during failures, use shared reconciliation and guard visit/request identities, keep Add on successful empty state (FR-016, FR-021–024, FR-026).

- [X] T073 [US8] Run `src/app/characters/characters.service.test.ts` and `src/app/character-inventory/CharacterInventory.delete.test.tsx`; perform local fixture delete/reload checks from [quickstart.md](quickstart.md#5-delete-and-failure-behavior) (SC-008–010, SC-012).


**Checkpoint** — All eight stories are implemented and independently validated, including same-character and cross-character isolation.

---


## Phase 11: Polish & Cross-Cutting Concerns

**Goal** — Verify integrated React parity against the entire specification and real isolated backend, then record evidence.

- [X] T074 Run complete `npm test`, `npm run typecheck`, and `npm run build:local` from `package.json`, resolve regressions and verify the local Vite output `dist/` and SPA fallback configuration in `firebase.json`. Check separate production environment mode/config behavior, and production build only with supplied authorized configuration.

- [X] T075 Follow the full fixture setup and browser scenarios in `specs/001-react-ui-parity/quickstart.md` using the actual sibling API, Firebase Auth and Firestore emulators. Validate all route, component, model and API parity requirements, including both themes, native modal focus, direct reload, failure/recovery and preserved inventory on sheet save. Record evidence and results for SC-002–012 in `specs/001-react-ui-parity/quickstart.md`.

- [ ] T076 Conduct the SC-001 five-participant first-attempt sign-in/find/open walkthrough using the four-character fixture as detailed in `specs/001-react-ui-parity/quickstart.md#7-measurable-acceptance`; record timings, success count and outcome. Mark the participant check pending if participants are unavailable, with the specific blocker.

- [X] T077 Verify `src/app/characters/characters.model.ts` and `src/app/icons/icons.model.ts` against source declarations, and `src/app/app.routes.tsx` and feature JSX hierarchy against [UI route contract](contracts/ui-routes.md). Review all FR-001–027 and SC-001–012 against `specs/001-react-ui-parity/spec.md`, source layouts and recorded validation evidence. Update `README.md` with actual local/test/build commands and `specs/001-react-ui-parity/quickstart.md` with final outcomes, including any pending checks.


**Checkpoint** — The integrated React app meets the parity specification when every acceptance check is verified and any blocked external validation is explicitly reported.

---


## Dependencies & Execution Order

### Phase Dependencies

- Setup → Foundational → US1 (P1) → US5 (P1) → US2 (P2) → US6 (P2) → US3 (P3) → US4 (P3) → US7 (P3) → US8 (P3) → Polish is the ordered execution path.
- Complete T001, T002, T003, T004, T005 before foundational tasks. Shared auth, models, API, layout and store are blocking prerequisites. Complete T022 before the story phases.
- Within a phase, implement shared model/service dependencies before components. Write and run the corresponding regression tests before the implementation they exercise, then rerun them at the checkpoint.
- The shared `character-visit.slice.ts`, `characters.service.ts`, `CharacterInventory.tsx` and its shared modal receive sequential edits across story phases. Do not schedule concurrent changes to the same file.
- User-facing runtime verification uses disposable local fixtures from the quickstart; the final real-backend checks depend on all eight stories.

### User Story Dependencies

| Story | Depends on | Increment / completion task |
| --- | --- | --- |
| US1 (P1) | Foundation | Authenticated roster and ID navigation (T027) |
| US5 (P1) | Foundation shared character route, US1 for roster navigation | Inventory table and same-ID route (T032) |
| US2 (P2) | Foundation; US5 adds the Inventory link in the same sheet child | Full read-only sheet (T040) |
| US6 (P2) | US5; foundation character data and shared API | Add, shared modal and reconciliation (T048) |
| US3 (P3) | US2 and US5; US6 precedes edits to shared visit/service files in scheduled order | Sheet editor and save recovery (T058) |
| US4 (P3) | US1, US5, US2 for the roster/sheet/inventory views | Theme switching and persistence (T062) |
| US7 (P3) | US5, US6 shared modal and operation lifecycle | Edit confirmed item (T068) |
| US8 (P3) | US5, US6 shared operation lifecycle; US7 precedes edits to the shared files | Delete confirmed item (T073) |

The priority order deliberately establishes the read-only inventory before the full detailed sheet. The foundational common character layout supplies the loaded profile and route outlets, allowing US5 to be validated without the later sheet-editing functionality. The full set of story phases wires all controls.

### Parallel Opportunities

- Setup: after T001, T004, T005 can proceed independently of mode/configuration work.
- Foundation: write T006, T007, T008 independently. After T010 and setup, T011, T012, T013 use distinct feature files. Header can be ported after T012 while service/store work proceeds, with shared layout integration following all its prerequisites.
- Story tests in separate files may be authored together before their related changes. Where tasks share a slice, service, or component, follow the listed order.
- Execute the browser walkthrough on isolated fixtures after relevant story checkpoints. Final integration and measurements follow the ordered path.

## Parallel Examples by User Story

| Story | Independent tasks that can run together once prerequisites are met |
| --- | --- |
| US1 | T023, T024; then T025, T026 |
| US5 | T028, T029; then T030, T031 |
| US2 | After sheet presentation tests, T034, T035, T036; then T037, T038 after SkillLevel |
| US6 | T041, T042, T043; then T044, T045 before shared operation integration |
| US3 | T049, T050, T051; then T052, T053; after editor state, T055, T056 |
| US4 | Theme persistence and UI wiring are sequential; theme slice and button test cases use separate test files and may be authored independently within T059. |
| US7 | T063, T064; then T065, T066 before shared edit integration |
| US8 | T069, T070; deletion service and integration follow sequentially |

## Implementation Strategy

### MVP First (User Story 1)

1. Complete setup and foundation.
2. Deliver US1 sign-in and compact roster with ID-based navigation and verify authentication and roster states.
3. Demonstrate opening the selected common character profile. Full sheet presentation and inventory management arrive in later increments; complete SC-001 timed named-sheet walkthrough after US2 and integrated validation.

### Incremental Delivery

1. Add US5 grouped inventory and shared route navigation.
2. Complete US2 detailed sheet and US6 shared Add modal, confirmed server addition and reconciliation.
3. Add US3 sheet editing and save/revert/recovery, US4 persistent themes, US7 edit and US8 delete.
4. Run final build, contract, component, emulator and participant acceptance checks. Record results against all success criteria.

### Parallel Team Strategy

Use the marked independent file tasks within each phase after the listed prerequisites. Coordinate shared service/slice/component changes in sequence and run each story's checkpoint tests before the next dependent story. All implementation belongs in the React workspace; the Angular source and backend are references and local validation dependencies.

## Notes

- The data model is authoritative for field constraints; implement the cited declarations and source behaviors exactly. Both route and service contracts are authoritative for interaction and request semantics.
- A single Redux store owns shared visit state, but form values remain local per the design. No persisted draft or invented campaign rules.
- React implementation and automated/local browser validation are complete. T076 remains open because five representative campaign participants and their first-attempt timings were unavailable. See quickstart.md for acceptance outcomes.


## Phase 12: Convergence

- [X] T078 Enforce the documented inventory mutation success status and body contracts in `src/app/api/api.service.ts` and `src/app/characters/characters.service.ts` (POST 201 JSON; item PATCH and DELETE 200 empty). Route unexpected successful responses through the existing uncertain-operation recovery in `src/app/character-layout/character-visit.slice.ts` so confirmed rows are retained, a visible error is shown, and a GET is required before retry. Extend transport and inventory regression tests per FR-020–022, FR-026, SC-012, T044, T046, T065, T067, T071, T072 and [service contract](contracts/character-service.md).

- [X] T079 Complete runtime validation of the single-item addition response in `src/app/character-layout/character-visit.slice.ts`: require actual `added` and `rejected` arrays, a valid server-assigned item with the documented fields (including any optional combat values), and a well-formed rejection for the submitted item. Treat malformed or mixed results as uncertain, retain confirmed rows and require reconciliation. Add regression cases for malformed array shapes, item fields and rejection indexes per FR-019–020, FR-022, FR-026, SC-012, T046 and [service contract](contracts/character-service.md#inventory-add).

- [X] T080 Apply consistent sparse-character normalization to `reconciled` in `src/app/character-layout/character-visit.slice.ts` and ensure shared layout rendering and patch derivation in `src/app/character-layout/CharacterLayout.tsx` remain safe for absent armor components and legacy empty inventory; preserve confirmed rows and keep reconciliation retryable if the read cannot supply the selected character. Extend visit and inventory regression tests for sparse records, unsuccessful reconciliation and subsequent successful recovery per FR-023–024, FR-026, SC-012, T017, T046 and [data model](data-model.md#state-transitions).
