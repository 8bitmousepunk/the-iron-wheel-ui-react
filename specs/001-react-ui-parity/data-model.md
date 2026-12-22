# Data Model: React UI Parity

The existing [character model declarations](../../../the-iron-wheel-ui/src/app/characters/characters.model.ts) are canonical for the React TypeScript model. Port the exports and field names verbatim to src/app/characters/characters.model.ts, including the character barrel. Backend [sheet data model](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/data-model.md) and [inventory data model](../../../the-iron-wheel-api/specs/002-character-inventory/data-model.md) define persisted data. This document describes field shapes and browser ownership.

## Entities and model exports

| Model | Fields and relationships |
| --- | --- |
| Campaign participant | Firebase user/session; serializable user identity (UID) and auth readiness in Redux. Email/password sign-in is handled by Firebase. Player display names are independent of account identity. |
| Character | id, name, playerName, optional imageUrl (strings); age, maxHealth, maxWillpower, willpower, maxIntegrity, integrity, size, speed, defense, initiative, beats, experience (numbers); virtue, vice, concept (strings); health: HealthPoints, merits: Merits, armor: Armor, attributes: Attributes, skills: Skills, inventory: InventoryItem[]. |
| CharacterCompact | Pick of Character id, name, playerName, imageUrl. No inventory. |
| HealthPoint / HealthPoints | Enum Healthy=healthy, Bashing=bashing, Lethal=lethal, Agravated=agravated; array of HealthPoint. |
| Merit / Merits | { name: string, level: number }; array of Merit. |
| Armor | melee and ranged numbers. |
| Attributes | Three numeric groups. Mental intelligence, wits, resolve; physical strenght, dextery, stamina; social presence, manipulation, composure. |
| Skills | Three groups of Skill. Mental academics, computer, crafts, investigation, medicine, occult, politics, science; physical athletics, brawl, drive, firearms, larceny, stealth, survival, weaponry; social animalKen, empathy, expression, intimidation, persuasion, socialize, streetwise, subterfuge. |
| SkillWithSpecification / Skill | { level: number, specification: string }; Skill is number or SkillWithSpecification. |
| CharacterPatch | Partial health, willpower, integrity, beats, experience, merits and numeric dotted keys for armor members and skill paths. Preserve exact source type. |
| InventoryItemType | weapon, armor, consumable, other. |
| InventoryItemFields | name, description (strings); price, weight (numbers). |
| CreateInventoryItem | InventoryItemFields + type. |
| InventoryItem | CreateInventoryItem + id (immutable server string), optional damage or armor (number). |
| UpdateInventoryItem | Partial InventoryItemFields. |
| InventoryAdditionResult | added: InventoryItem[]; rejected: { index: number, errors: string[] }[]. |
| Theme | Enum Light=light, Dark=dark, with theme key and body classes from source. |
| Icon | Preserve exact enum, IconPathes and IconThemeMap from [icon model](../../../the-iron-wheel-ui/src/app/icons/icons.model.ts). |

Although the canonical model declares full skill and attribute groups, existing API records may have sparse groups; render existing entries and guard missing groups in editor derivation. Do not invent ratings. Normalize absent armor components to zero in the editor baseline as the source does. Legacy characters are returned by the API with inventory: [].

## Sheet field rules

- Health cycles healthy → bashing → lethal → agravated → healthy, with one control per existing health box. Preserve wire spelling.
- Willpower and integrity adjacent-dot controls respect capacity and zero floor. Increasing integrity costs two experience; decreasing integrity has no refund. Armor melee/ranged steps by one with a zero floor.
- Beats have five adjacent controls, and converting exactly five adds one experience and clears beats.
- Skill/merit dots have a five-rating maximum; a raise costs two/one experience respectively, and only a staged raise above the loaded rating can be undone for its corresponding refund. Insufficient experience prevents a raise. Attributes are read-only. Preserve names, profile, capacities and specialization strings.
- Derive CharacterPatch from baseline/draft differences. Whole changed health and merit arrays are sent. Numeric skills use skills.<group>.<key>, specialized skills use skills.<group>.<key>.level. Armor uses armor.melee or armor.ranged. Exclude inventory and unchanged fields. A successful save reloads the authoritative baseline.

## Inventory field rules

| Field | Validation and usage |
| --- | --- |
| id | Server-generated stable identity, immutable, scoped to owning character. Duplicate values in other fields are permitted. |
| name, description | Required string properties, including empty strings. |
| price, weight | Required nonnegative exact integers, 0–9007199254740991 inclusive. Keep raw input strings until validated; reject missing, nonnumeric, negative, fractional and out-of-range values, including fractions rounded away by conversion. |
| type | Four supported values, required on addition and immutable later. Default Add selection weapon as in source. |
| damage, armor | Optional nonnegative safe integers specific to weapon/armor respectively. Preserve on edit. Inventory armor differs from character armor. |

Groups are derived in Weapon, Armor, Consumables, Other order. Within-group order unspecified. No game-rule count or total weight limit.

## Redux state and lifetime

Single store via configureStore. Use slice reducers and event-driven thunks with selectors for derived data. Only serializable records in Redux.

| Slice or owner | State and lifetime |
| --- | --- |
| Auth | checking / signed-in / signed-out plus serializable account identity. Restored by Firebase. Firebase SDK user, token and password remain outside Redux. |
| Theme | light/dark value; persisted only through existing localStorage key theme. Body class applied consistently. |
| Roster | Compact records and loading/ready/failed, request ID. Successful empty is ready with empty list. Retain returned order. Navigation uses IDs. |
| Active character visit | Unique visit ID, character ID, sheet/inventory view, request ID, loading/unavailable/ready and saved character. Fresh visit on route ID or child change or remount. Clear on departure. |
| Sheet draft (visit) | Baseline and working Character, sheet write/refresh status. Dirty status and CharacterPatch derived from differences. Use one atomic reducer for rating plus XP changes. |
| Confirmed inventory (visit) | The loaded character inventory updated by confirmed mutations only. Derive category groups. Share full-character data with layout. |
| Inventory operation (visit) | Dialog mode/selected item ID, pending/uncertain/error state, mutation request ID. Capture character and item IDs plus submitted fields; no duplicate pending operations. |
| Item dialog (local component) | Controlled input strings and selected type, validation messages, DOM dialog ref. Prefill on edit and reset for a fresh dialog/visit. Retain values on rejection. |

The active visit reducer owns sheet and inventory transitions together to ensure they reset atomically. Thunks capture the visit and request IDs, check status before starting and dispatch results tagged with both. Reducers ignore mismatched IDs and invalid transitions. A component keyed by visit ID resets local UI state. Selectors require the active route ID/view to match the loaded visit before rendering its content.

## State transitions

| Start | Event | Result |
| --- | --- | --- |
| Route entry / ID or child change | Begin visit | Discard previous draft/dialog/error and reset portrait. Load selected full character. |
| Loading | Current GET success/failure | Ready with baseline/draft or unavailable, offering roster return. |
| Ready | Valid edit | Compose draft change and XP effect; derive dirty/patch. |
| Dirty/write failed | Revert | Restore baseline and clear error. |
| Dirty/write failed | Save accepted by pending gate | Capture visit/patch and set saving, disable edits. |
| Saving | PATCH rejected | Write failed, preserve draft, allow retry/revert. |
| Saving | PATCH confirmed | Refreshing, issue same-character GET only. |
| Refreshing | GET success | Ready with fresh baseline/draft, clear dirty. |
| Refreshing | GET failure | Refresh failed, read-only retry available. |
| Inventory ready | Open add/edit | Form initialized from defaults or selected item. |
| Dialog | Cancel before pending | Close, retain confirmed data. |
| Inventory ready/dialog | Add/edit/delete accepted by pending gate | Capture visit, target ID, payload; pending. |
| Pending | Confirmed add/edit/delete | Append server item, merge submitted fields, or remove target ID. Close successful dialog; ready. |
| Pending | Known rejection | Retain confirmed rows and form, visible failure; correction/retry available. |
| Pending | Transport/5xx/unexpected result | Uncertain, retain confirmed rows and require reconciliation. |
| Uncertain | Reconcile | GET same character. On success replace saved character and inventory, close dialog, ready; on failure retain rows and retry read. |
| Any | Leave active visit | Invalidate visit, clear state, abort obsolete reads. Old callbacks must be ignored, even returning to same ID. A previously submitted write may still persist on server. |

References: [Campaign UI data model](../../../the-iron-wheel-ui/specs/001-campaign-character-ui/data-model.md), [Inventory UI data model](../../../the-iron-wheel-ui/specs/002-character-inventory/data-model.md), [UI contract](contracts/ui-routes.md), [Service contract](contracts/character-service.md).
