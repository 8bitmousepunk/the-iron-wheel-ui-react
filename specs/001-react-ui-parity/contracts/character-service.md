# Character Service Contract

The React application consumes the existing API. All character requests require the current Firebase ID token in Authorization: Bearer <token>. Attach the token only to the configured API base. Wait for authentication readiness and use the SDK to obtain the current token for each request. Requests with JSON bodies set Content-Type: application/json. Encode both path IDs. Use existing endpoint names and preserve exact model and payload shapes.

| CharactersService operation | HTTP | Success |
| --- | --- | --- |
| getAll({ compact: true }) | GET /characters?compact=true | 200 JSON CharacterCompact[]; empty array valid |
| getAll() | GET /characters | 200 JSON Character[] |
| get(id) | GET /characters/{id} | 200 JSON Character with required inventory array |
| patch(id, changes) | PATCH /characters/{id} | 200 empty body; follow with GET same ID |
| addInventoryItem(id, item) | POST /characters/{id}/inventory | 201 InventoryAdditionResult |
| updateInventoryItem(id, itemId, changes) | PATCH /characters/{id}/inventory/{itemId} | 200 empty body |
| deleteInventoryItem(id, itemId) | DELETE /characters/{id}/inventory/{itemId} | 200 empty body, including already absent item under existing parent |

Keep typed operation names and getAll compact/full overloads. Implement asynchronous results suitable for Redux thunks. The compact query selects compact results by presence, using true in the UI. Preserve returned roster order. Full reads include old or new characters with empty inventory arrays. No generic sheet PATCH sends inventory or dotted inventory keys.

## Sheet save

For example, PATCH body with two skill changes and an armor change:

```json
{"skills.mental.academics":1,"skills.mental.medicine.level":2,"armor.melee":1}
```

Changed health and merit arrays are submitted whole. Scalars are included only when changed; preserve specialization and neighboring values. Parse empty successful responses without JSON body decoding. Initial GET failure yields unavailable; PATCH failure retains draft; GET failure after confirmed PATCH yields refresh-only retry. Backend may return 500 for missing full sheet. Each accepted save operates on captured ID and visit, followed by same-ID GET when the visit remains active.

## Inventory add

Send a single object:

```json
{"name":"Knife","description":"Utility knife","price":10,"weight":1,"type":"weapon"}
```

A single successful add returns server-assigned identity:

```json
{"added":[{"id":"generated-item-id","name":"Knife","description":"Utility knife","price":10,"weight":1,"type":"weapon"}],"rejected":[]}
```

Append exactly one returned item on confirmed result with no rejections. A 400 may return {"added":[],"rejected":[{"index":0,"errors":["weight must be a non-negative integer"]}]}; surface rejection detail. A result with zero added and explicit rejections is a known rejection. Mixed or malformed success results for the single-item UI are uncertain.

## Inventory edit/delete

Edit sends only four editable fields:

```json
{"name":"Knife","description":"Sharpened utility knife","price":15,"weight":1}
```

On confirmed empty PATCH response merge fields into selected item by ID, preserving type, ID, damage and armor. Delete sends no body and removes only that selected ID after an empty 200 response. Missing or foreign item under an existing parent is a successful already-absent deletion. A missing parent returns 404 for item mutations. Known 4xx failures retain confirmed list and display feedback. Network errors and unexpected server errors require a fresh full-character GET before retry. Reconciliation that fails remains retryable; no mutation replay. Every completion is guarded by active visit and request identity.

## Authentication and environment

Local demo uses [source local environment](../../../../the-iron-wheel-ui/src/environments/environment.local.ts), API http://127.0.0.1:3000 and Auth emulator http://127.0.0.1:9099. UI origin http://127.0.0.1:4200 matches existing CORS. Production uses authorized Firebase web settings and API base in separate ignored environment configuration. Firebase browserLocalPersistence owns session storage. Auth readiness, token acquisition and SDK lifecycle stay in auth service. Do not persist credentials or tokens in Redux. Character requests without valid token return 401.

Authoritative contracts: [Current character REST contract](../../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md), [Inventory REST contract](../../../../the-iron-wheel-api/specs/002-character-inventory/contracts/inventory-rest.md). The older campaign UI contract's no-auth-header statement is superseded by current backend auth requirements. See [data model](../data-model.md) and [UI contract](ui-routes.md).
