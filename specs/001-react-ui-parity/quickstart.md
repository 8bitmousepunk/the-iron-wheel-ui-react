# Quickstart: React UI Parity

Use this guide after implementation. The commands target disposable local fixtures. Production settings and live campaign data are not required for these checks.

## Prerequisites and startup

Node 22.24.0 (available via nvm), npm, Firebase CLI, Java 21 or later, curl, jq, Chrome or Chromium. The sibling API repository contains the implemented sheet and inventory backend. Ensure the local mode uses the [source local Firebase configuration](../../../the-iron-wheel-ui/src/environments/environment.local.ts), demo-iron-wheel project, Auth emulator 9099 and API 3000. Vite must use 127.0.0.1:4200 with strictPort because the API permits that origin.

From the API repository:

```sh
npm ci
npm run start:local
```

From the React repository (after package and scripts are implemented):

```sh
npm ci
npm run start:local
```

Open http://127.0.0.1:4200. Create a local email/password account using the command below in a separate terminal, then attempt incorrect credentials followed by correct credentials. Verify sign-in error, password visibility toggle, empty roster, refresh session restoration and protection of /, /:id and /:id/inventory in a signed-out browser.

```sh
set -eu
base=http://127.0.0.1:3000/characters
id_token=$(curl -fsS 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-iron-wheel' \
  -H 'Content-Type: application/json' \
  -d '{"email":"quickstart@example.test","password":"quickstart-password","returnSecureToken":true}' | jq -er '.idToken')
api() { curl -H "Authorization: Bearer $id_token" "$@"; }
api -fsS "$base?compact=true" | jq -e '. == []'
```

Sign in as quickstart@example.test with quickstart-password. These are example credentials for the isolated local emulator. Verify an unauthenticated request returns 401. Keep the shell session for subsequent commands. If repeating fixture setup, restart with a fresh emulator store.

## Seed four character sheets and inventory

Use the source backend sample profile (with current inventory response expectations) and add duplicate names, bundled/missing/absolute portraits and a specialized skill. This keeps the original four-sheet walkthrough compatible with the newer inventory model.

```sh
profile=$(cat <<'JSON'
{
  "name": "Rowan",
  "playerName": "Morgan",
  "age": 28,
  "virtue": "Loyal",
  "vice": "Reckless",
  "concept": "Scout",
  "maxHealth": 5,
  "maxWillpower": 4,
  "maxIntegrity": 7,
  "merits": [],
  "size": 5,
  "speed": 9,
  "defense": 3,
  "initiative": 5,
  "attributes": {
    "mental": {"intelligence": 2, "wits": 2, "resolve": 2},
    "physical": {"strenght": 2, "dextery": 3, "stamina": 2},
    "social": {"presence": 2, "manipulation": 2, "composure": 2}
  },
  "skills": {
    "mental": {"academics": 0, "computer": 0, "crafts": 0, "investigation": 0, "medicine": {"level": 1, "specification": "First aid"}, "occult": 0, "politics": 0, "science": 0},
    "physical": {"athletics": 1, "brawl": 0, "drive": 0, "firearms": 0, "larceny": 0, "stealth": 1, "survival": 1, "weaponry": 0},
    "social": {"animalKen": 0, "empathy": 0, "expression": 0, "intimidation": 0, "persuasion": 0, "socialize": 0, "streetwise": 0, "subterfuge": 0}
  }
}
JSON
)
created=$(api -fsS -H 'Content-Type: application/json' -d "$profile" "$base")
id=$(printf '%s' "$created" | jq -er '.id')
printf '%s' "$created" | jq -e '.inventory == []'
other=$(printf '%s' "$profile" | jq '. + {playerName:"Taylor",imageUrl:"https://example.com/rowan.png"}' |
  api -fsS -H 'Content-Type: application/json' --data-binary @- "$base" | jq -er '.id')
printf '%s' "$profile" | jq '. + {name:"Vale",imageUrl:"daniel_walker.jpg"}' |
  api -fsS -H 'Content-Type: application/json' --data-binary @- "$base"
printf '%s' "$profile" | jq '. + {name:"Ash",imageUrl:"missing-validation-portrait.jpg"}' |
  api -fsS -H 'Content-Type: application/json' --data-binary @- "$base"
api -fsS -X PATCH -H 'Content-Type: application/json' \
  -d '{"beats":4,"experience":8,"merits":[{"name":"Contacts","level":1}]}' "$base/$id"
api -fsS "$base?compact=true" | jq -e 'length == 4 and all(.[]; has("inventory") | not)'
weapon='{"name":"Knife","description":"Utility knife","price":10,"weight":1,"type":"weapon","damage":2}'
batch=$(jq -nc --argjson weapon "$weapon" '[$weapon,$weapon,{name:"Coat",description:"Protective coat",price:0,weight:0,type:"armor",armor:1},{name:"Snack",description:"Rations",price:1,weight:1,type:"consumable"},{name:"Map",description:"Paper map",price:0,weight:0,type:"other"},{name:"Spare blade",description:"Blade",price:1,weight:1,type:"weapon"},{name:"Vest",description:"Vest",price:1,weight:1,type:"armor"}]')
api -fsS -H 'Content-Type: application/json' -d "$batch" "$base/$id/inventory" | jq -e '(.added | length == 7) and .rejected == []'
api -fsS "$base/$id" | jq -e '(.inventory | length == 7) and (.inventory | map(.id) | unique | length == 7)'
api -fsS "$base/$other" | jq -e '.inventory == []'
```

References: [Backend sheet quickstart](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/quickstart.md), [Backend inventory quickstart](../../../the-iron-wheel-api/specs/002-character-inventory/quickstart.md). The source campaign quickstart was written before inventory arrays were required; the seeded responses here explicitly check that array.

## 1. Roster, routes and theme

- Reload signed-in roster. All four sheets are distinct by ID, including duplicated character names, bundled and absolute links and omitted or missing portraits. Character/player names remain usable.
- Open first sheet from roster, switch to second from navigation, verify selected entry and return to roster. Directly open a valid sheet, reload, and open a missing ID. Verify unavailable state and return path. Open an unmatched multi-segment path and verify redirect to roster. Check signed-out direct inventory/sheet links require sign-in.
- Block local API requests and reload roster; expect failure distinct from empty. Unblock and retry. Verify API network requests carry current Firebase bearer token and compact navigation excludes inventory.
- Use fresh browser profile, verify initial light, switch to dark, navigate roster → sheet → inventory, reload, switch back. Confirm all views use common styles and theme persists.
- Compare header, profile, resources/traits, control order, icons, backgrounds, grid and scrolling with source UI. Verify attributes are read-only and all sheet sections from the specification are present.

Covers FR-001–006, FR-011–014, FR-024–027; SC-001–002, SC-004–005, SC-011.

## 2. Draft, save and recovery

1. Open first sheet. Increase Academics and Medicine in same group and Contacts by one, add a beat and convert five beats. Eight experience becomes four (two skill purchases, merit purchase, conversion). Revert restores all edits, experience and beats. Exercise health cycle, willpower/integrity capacity, armor zero floor, skill/merit staged refunds, insufficient experience and read-only attributes.
2. Stage an edit then leave for roster, different sheet, and inventory on the same ID in separate checks. Reopen the sheet each time and verify saved value, with no confirmation.
3. Increase Academics and Medicine again and decrease willpower from four to three. Save, verify one PATCH and following same-ID GET in network log. Reopen and compare saved state:

```sh
api -fsS "$base/$id" | jq -e '
  .skills.mental.academics == 1 and
  .skills.mental.medicine == {level:2,specification:"First aid"} and
  .skills.mental.science == 0 and .willpower == 3 and .experience == 4 and
  (.inventory | length == 7)'
```

4. Stage edit and block API before Save. Verify failed write retains draft. Unblock, retry or revert. For confirmed PATCH followed by failed GET, controlled tests below verify refresh-only retry; never repeat the confirmed PATCH.

Covers FR-005–010, FR-023, FR-025–027; SC-003, SC-012.

## 3. Inventory route and grouping

1. From first sheet select Inventory once. URL ends in /<id>/inventory and header, selected navigation, profile, theme and scrollable layout match sheet. Sheet actions are absent. Table has Weapon, Armor, Consumables, Other groups with Name, Description, Weight, Price and row controls.
2. Compare table to `api -fsS "$base/$id" | jq '.inventory | group_by(.type)'`. Seven items, including duplicate Knives, match their groups. Reload direct inventory URL, open /<id> directly and verify sheet. Navigate to /<other>/inventory and verify empty with Add button. Missing character shows unavailable.
3. Switch themes on inventory, open modal, observe theme and keyboard navigation. Cancel with Escape before submitting and verify focus returns and confirmed rows stay unchanged.

Covers FR-012–016, FR-023–027; SC-005–006, SC-010–011.

## 4. Add and edit

Open second character inventory and add each type using the shared form.

| Type | Name | Description | Price | Weight |
| --- | --- | --- | --- | --- |
| weapon | Torch | Improvised weapon | 5 | 1 |
| armor | Jacket | Padded jacket | 20 | 2 |
| consumable | Water | Drinking water | 0 | 1 |
| other | Note | Written note | 0 | 0 |

Verify modal closes after success, item appears in correct group with server ID, and reload persists all four. Test zero, empty strings, negative/fractional/nonnumeric/missing numbers, max safe integer and values exceeding it, including fractional text rounded by numeric conversion. Invalid submissions show feedback and preserve confirmed list. Verify duplicate pending activation sends one request.

```sh
api -fsS "$base/$other" | jq -e '(.inventory | length == 4) and (.inventory | map(.type) | sort == ["armor","consumable","other","weapon"]) and (.inventory | map(select(.type == "other" and .weight == 0 and .price == 0)) | length == 1)'
before=$(api -fsS "$base/$id" | jq -c '.inventory | sort_by(.id)')
```

On first inventory edit one duplicate Knife. Confirm modal prefilled with four fields only and update name to Sharpened Knife, description to Sharpened utility knife, price 15, weight 2. Reload and check one duplicate remained unmodified, targeted identity and damage retained.

```sh
api -fsS "$base/$id" | jq -e --argjson before "$before" '
  (.inventory | sort_by(.id)) as $after |
  ($after | map(select(.name == "Sharpened Knife"))) as $edited |
  ($edited | length == 1) and ($edited[0].damage == 2) and
  ($after == ($before | map(if .id == $edited[0].id then
    .name="Sharpened Knife" | .description="Sharpened utility knife" |
    .price=15 | .weight=2 else . end)))'
```

Repeat edit on Coat; optional armor remains 1. Invalid edit retains saved item and form feedback. Only the targeted character/item changes.

Covers FR-015–020, FR-022–023, FR-026; SC-006–007, SC-009–010, SC-012.

## 5. Delete and failure behavior

On first inventory choose Delete for Sharpened Knife once, no confirmation. Reload and verify 6 items, one original Knife. Remove four disposable added items from second inventory, verify Add remains after last deletion and first inventory unchanged.

```sh
api -fsS "$base/$id" | jq -e '(.inventory | length == 6) and (.inventory | map(select(.name == "Knife")) | length == 1) and all(.inventory[]; .name != "Sharpened Knife")'
api -fsS "$base/$other" | jq -e '.inventory == []'
```

Known failed add/edit/delete and uncertain mutation behavior are tested below using controlled HTTP responses. Verify user-visible failures and reconciliation before retry. Covers FR-016, FR-021–024, FR-026; SC-008–010, SC-012.

## 6. Automated controlled-response checks and build

Run after implementation from React root:

```sh
npm test
npm run typecheck
npm run build:local
```

The npm test script runs Vitest once (vitest run); typecheck runs TypeScript checking. The local build uses Vite emulator mode and existing loopback fixture settings. The planned start:local and build:local scripts select --mode emulator. Production build selects the separate environment.ts configuration. The typecheck and test setup must work with the emulator configuration without requiring production credentials. Verify production build only with supplied authorized production environment; verify output dist and Firebase Hosting rewrite without deploying.

- Test canonical wire values, model compatibility and exact service calls (encoded IDs, token only to configured API, compact query, empty success bodies, add result and 400 rejection details).
- Test auth observer readiness, valid/invalid credentials, login fallback, route matching, protected direct routes, wildcard, active links and common layout, roster empty/failure states and portrait fallback.
- Test editor reducer for every supported control, multi-skill edits including sparse groups, specialization preservation, experience adjustment and full revert. Test PATCH failure, confirmed PATCH with failed GET and GET-only retry, discard on route changes and same-ID re-entry.
- Test add/edit shared dialog, keyboard labels and modal focus/dismissal, default type, edit type omitted, exact numeric validation with raw decimal/scientific text, empty string and zero, duplicate items, optional combat values, single-item response validation, confirmed edit/delete empty bodies.
- Test rejected 4xx add/edit/delete and uncertain network/5xx/malformed success, retaining rows/forms and displaying failure. GET-only reconciliation replaces confirmed data; failed reconciliation remains retryable. Test duplicate pending submissions emit only one request.
- Delay old GET, save, refresh, add/edit/delete and reconciliation results through A → B → A and sheet → inventory → sheet. Verify no stale outcome affects active visit, profile, draft, inventory, errors or dialog. Ensure correct captured IDs, and inventory preserved on generic sheet save.

The tests use a fresh Redux store per scenario with controlled auth and fetch responses. Use browser walkthrough for native dialog focus behavior, actual emulator integration, direct refresh, visual comparison and both themes.

## 7. Measurable acceptance

Record results against [all success criteria](spec.md#measurable-outcomes). For SC-001, use four seeded characters and at least five representative campaign participants. Record each first unaided attempt, sign-in to named sheet in seconds; at least four of five must complete within 60 seconds. The other criteria are mapped in the sections above. Record pass/fail, observed outcome and evidence for each criterion. React automated and local browser validation results are recorded below. Stop local UI and API/emulators with Ctrl+C after the walkthrough.


## 8. Implementation verification results (2026-12-22)

Node 22.24.0 / npm 10.9.9. Clean `npm ci` succeeded. All 39 Vitest tests across 16 files passed. `npm run typecheck` and `npm run build:local` passed. Canonical character and icon model files and the local environment fixture match the Angular source byte-for-byte. The hosting configuration uses `dist` with a wildcard rewrite to `/index.html`. The production build correctly requires a separately supplied production environment; authorized production settings were unavailable, so a production bundle was not built.

The browser acceptance run used isolated `demo-iron-wheel` Firebase Auth and Firestore emulators, the sibling Nest API and headless Chromium at `127.0.0.1:4200`. The four-character and seven-item quickstart fixture was seeded through authenticated API requests. The browser checks confirmed persisted values through independent API reads. Controlled-response tests supplemented the browser checks for timing and backend failure scenarios.

| Criterion | Outcome | Evidence |
| --- | --- | --- |
| SC-001 | Pending | Five representative campaign participants were unavailable. Record first unaided sign-in/find/open timings and count within 60 seconds before closing T076. |
| SC-002 | Pass | Four roster records including duplicate names loaded by identity, missing portraits retained selectable names, unavailable character provided roster return; empty roster, missing image and retry covered by component tests. |
| SC-003 | Pass | Browser multi-field save persisted Academics 1, specialized Medicine 2 (First aid), Willpower 3/4, experience 4 and seven unchanged inventory items. Revert restored values; blocked PATCH showed failure. Tests covered refresh-only recovery and rating/experience rules. |
| SC-004 | Pass | Light default, dark/light toggle, shared view theme and persistence across direct reload verified in Chromium. Theme and SVG tests passed. |
| SC-005 | Pass | One Inventory activation from the loaded sheet, same ID and shared header/profile; direct sheet and inventory reloads verified. |
| SC-006 | Pass | Seven inventory rows, four groups in order, five column headers (four data fields plus actions) and 14 row controls. Empty inventory retained Add. |
| SC-007 | Pass | Browser added all four categories with server identities and verified persistence after reload. Edited duplicate Knife and Coat by ID with damage/armor and unrelated items preserved. |
| SC-008 | Pass | Single activation deleted the selected duplicate without confirmation. Reload showed six retained rows; deletion of the four second-character items left an empty inventory with Add. |
| SC-009 | Pass | Browser rejected empty, negative, fractional, out-of-range and nonnumeric values and accepted zero. Controlled tests covered rounded decimal/exponent values, known write rejection and uncertain mutation feedback. |
| SC-010 | Pass | Browser exercised distinct selected characters and read both inventories after mutations; no cross-character changes. |
| SC-011 | Pass | Fresh signed-out browser redirected all protected paths to login, incorrect credentials showed feedback, successful login opened roster, session restored on reload, and unmatched multi-segment path returned to roster. Unauthenticated API returned 401. |
| SC-012 | Pass | Controlled tests covered obsolete reads and A→B→A write/reconciliation results, same-ID sheet/inventory transitions, duplicate submissions, malformed add results, known rejections and failed/retried GET-only reconciliation. Native modal Escape and focus restoration were exercised in Chromium. |

The pinned Firebase 11.6.1 dependency tree reports four high-severity npm audit findings (`firebase`, `@firebase/firestore`, `@firebase/firestore-compat`, `@grpc/grpc-js`). The planned SDK baseline remains selected. No production deployment was performed.


## 9. Convergence verification (2026-12-22)

T078–T080 completed. All 53 Vitest tests across 16 files passed with Node 22.24.0. TypeScript checking and the local emulator-mode build passed. New controlled-response tests verify exact inventory mutation statuses and bodies, malformed addition arrays and fields, rejection indexes, valid optional combat values, and GET-only recovery after unexpected success for Add, Edit and Delete. Routed component tests verify visible errors, retained rows, blocked writes, retryable unavailable reconciliation, and successful sparse-character reconciliation (FR-019–024, FR-026, SC-012). The earlier browser acceptance results above remain the recorded browser evidence. SC-001 / T076 remains pending because five representative campaign participants and their first-attempt timings are unavailable.
