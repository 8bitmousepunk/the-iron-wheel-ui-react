# Feature Specification: React UI Parity

**Feature Branch** — No branch created (React workspace has no Git repository or branch hook).

**Created** — 2026-12-22

**Status** — Draft

**Input** — Create a React front-end project using the completed campaign character and inventory UI specifications, preserving component hierarchy, routing and models.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in and browse the roster (Priority: P1)

As a campaign participant, I want to sign in and see the campaign's characters and their players so I can find the sheet I need during a session.

**Why this priority** — The roster is the main entry point and lets participants identify a character before opening a sheet.

**Independent Test** — Sign in with an existing campaign account and compare the roster with a fixture containing several characters, including two with the same player name and one without a portrait.

**Acceptance Scenarios**

1. **Given** a visitor is signed out, **when** they open the roster or directly visit a character sheet, **then** the app presents sign-in before showing campaign data.
2. **Given** an existing campaign account, **when** the participant signs in with the correct email and password, **then** the roster opens, and refreshing it in the same browser keeps the participant signed in while the session is valid.
3. **Given** incorrect credentials, **when** the visitor submits them, **then** the app shows a sign-in error and allows another attempt. The visitor can reveal or mask the password without changing what they entered.
4. **Given** a populated roster, **when** it loads, **then** every character has a selectable entry showing the character and player names and a portrait when available. Entries with duplicate names still open their respective sheets.
5. **Given** the roster request has finished, **when** the result is empty, **then** the app says there are no characters. If the roster could not be loaded, it shows a failure and the participant can retry.

---

### User Story 2 - Open and navigate character sheets (Priority: P2)

As a signed-in participant, I want to open the full sheet for a character and switch between sheets so I can look up details during play.

**Why this priority** — The roster identifies characters. The full sheet provides the ratings and play state that participants use in a session.

**Independent Test** — Sign in, open a sheet from the roster, switch to a different sheet from its navigation, and return to the roster.

**Acceptance Scenarios**

1. **Given** a signed-in participant and an existing sheet, **when** they select its roster entry or follow its direct link, **then** the app indicates loading while the sheet is pending and displays the selected character's profile, current play state, attributes, skills, and merits when it arrives.
2. **Given** an open sheet, **when** the participant selects another character from the sheet navigation, **then** that character's sheet opens and its navigation entry is marked as selected. The participant can also return to the roster from the sheet.
3. **Given** a sheet link that cannot be opened, **when** loading fails, **then** the app shows that the sheet is unavailable and offers a way back to the roster.

---

### User Story 3 - Update play state and save or revert changes (Priority: P3)

As a participant editing a campaign sheet, I want to adjust play values and choose whether to save or revert them so the shared sheet reflects the session.

**Why this priority** — Session updates are useful once participants can reliably find and read the correct sheet.

**Independent Test** — Open a test sheet, change two editable values, revert them, then make and save a different change. Reopen the sheet and compare it with the original fixture.

**Acceptance Scenarios**

1. **Given** a loaded sheet, **when** the participant changes health, willpower, integrity, armor, beats, an existing merit rating, or a skill rating, **then** the visible value changes and save and revert actions are available before the shared sheet changes.
2. **Given** five beats, **when** the participant converts them, **then** the draft shows zero beats and one additional experience. Raising integrity or a skill rating spends two experience, and raising an existing merit rating spends one. An increase requiring more than the available experience leaves the rating and balance as they were.
3. **Given** unsaved changes, **when** the participant reverts them, **then** the sheet returns to the last loaded values, including any changed experience balance and merit ratings.
4. **Given** changes to multiple values, including two skills in the same group, **when** the participant saves, **then** the app shows progress and reloads the sheet after success. Reopening it shows both skill changes and the other saved changes. Untouched values, including any existing skill specializations, are preserved.
5. **Given** a save that fails, **when** the failure is reported, **then** the app shows an error and keeps the draft available for retry or revert.
6. **Given** a sheet with unsaved edits, **when** the participant leaves the sheet and then returns, **then** the sheet opens without a confirmation prompt and shows the saved values.

---

### User Story 4 - Choose a display theme (Priority: P3)

As a participant using the app during a session, I want to switch between light and dark themes so I can read the roster and sheets in my preferred theme.

**Why this priority** — Theme preference supports reading during play. The roster and sheet journeys work with either theme.

**Independent Test** — Switch themes on the roster, open a sheet, refresh, and switch back.

**Acceptance Scenarios**

1. **Given** a browser with no stored preference, **when** a participant opens the roster, **then** it uses the light theme.
2. **Given** the roster or a sheet is open, **when** the participant changes the theme, **then** the new theme is applied and persists when they navigate or reload in the same browser.

---

### User Story 5 - Open and view a character's inventory (Priority: P1)

As a signed-in campaign participant, I want to open a character's inventory from their sheet so I can review their possessions during a session.

**Why this priority** — Viewing the inventory is the foundation for managing items.

**Independent Test** — Open a sheet for a character with items of all four types, select Inventory, and compare the table, header, and character information with the character's saved data. Open the direct inventory link and repeat for another character.

**Acceptance Scenarios**

1. **Given** a loaded character sheet at `/:id`, **when** the participant selects the Inventory button, **then** the inventory opens at `/:id/inventory` for that same character.
2. **Given** a character with items of all four types, **when** the inventory opens, **then** the table shows Weapon, Armor, Consumables, and Other groups, with each item in its corresponding group and Name, Description, Weight, and Price columns in that order. Each item has Edit and Delete controls at the end of its row.
3. **Given** the character sheet and inventory for the same character, **when** both views are opened, **then** both present the same header, navigation, character information section, and overall layout. Each route presents its own main content.
4. **Given** a signed-in participant with a direct inventory link, **when** they open or reload it, **then** the selected character's inventory is displayed. Opening the sheet route displays the character sheet.
5. **Given** two characters with different inventories, **when** the participant opens the second character's inventory, **then** its profile and items correspond to the second character.
6. **Given** a character with an empty inventory, **when** the inventory opens, **then** there are no item rows and the Add button remains available.
7. **Given** a signed-out visitor or an unavailable character, **when** they open the inventory route, **then** the existing sign-in or character-unavailable behavior applies.

---

### User Story 6 - Add an inventory item (Priority: P2)

As a participant, I want to record an item my character acquires so I can find it in their inventory.

**Why this priority** — Adding an item allows participants to keep inventories up to date.

**Independent Test** — Open an empty inventory and add one item of each supported type using the Add dialog. Reload the page and verify that each item appears in its corresponding group.

**Acceptance Scenarios**

1. **Given** an open inventory, **when** the participant selects the Add button at the end of the table, **then** an Add dialog opens with Name, Description, Price, Weight, and a type selection dropdown.
2. **Given** the Add dialog, **when** the participant inspects the type dropdown, **then** the choices correspond to weapon, armor, consumable, and other.
3. **Given** valid item details and a selected type, **when** the participant submits the form successfully, **then** the new item appears in the matching group and remains present after reloading the inventory.
4. **Given** item details with zero price or weight, **when** the participant submits a valid form, **then** those zero values are retained. Negative, fractional, non-numeric, or out-of-range numeric values are rejected.
5. **Given** an unsuccessful addition, **when** the result is reported, **then** the participant sees an error and the UI does not present a rejected item as saved.

---

### User Story 7 - Edit an inventory item (Priority: P3)

As a participant, I want to update a particular item's details so its recorded properties remain accurate.

**Why this priority** — Existing items can change during play.

**Independent Test** — Open an existing weapon, edit its name, description, price, and weight, then reload the inventory and verify the updated values and retained type.

**Acceptance Scenarios**

1. **Given** an existing item, **when** the participant selects Edit on its row, **then** an Edit dialog opens with Name, Description, Price, and Weight populated from that specific item.
2. **Given** the Edit dialog, **when** the participant submits valid changes successfully, **then** the targeted row shows the new values, remains in its original type group, and retains the saved edits after reload.
3. **Given** a weapon with optional damage or armor with an optional armor rating, **when** the participant edits its name, description, price, or weight, **then** the existing optional combat value is retained.
4. **Given** two items with identical properties, **when** the participant edits one of them, **then** only that item changes.
5. **Given** an invalid or unsuccessful edit, **when** the result is reported, **then** the participant sees an error and the saved item is retained.

---

### User Story 8 - Delete an inventory item (Priority: P3)

As a participant, I want to remove a consumed, lost, or sold item from my character's inventory with a single action.

**Why this priority** — Removing possessions keeps the inventory accurate during play.

**Independent Test** — Open a character with two identical items, select Delete on one row, and reload the inventory to verify that only the selected item was removed.

**Acceptance Scenarios**

1. **Given** an inventory item, **when** the participant selects Delete on its row, **then** deletion proceeds without a confirmation dialog and the item disappears from the list on success.
2. **Given** multiple items, including identical items or items belonging to another character, **when** a deletion succeeds, **then** all items other than the targeted item are retained.
3. **Given** an inventory with one item, **when** that item is successfully deleted, **then** the table has no item rows and the Add button remains available.
4. **Given** a failed deletion, **when** the result is reported, **then** the participant sees an error and the item remains available in the list.

### Edge Cases

- A missing or unavailable portrait leaves the character and player names visible and the roster entry usable.
- Character and player names can repeat. Sheet links consistently resolve to the selected record.
- A failed or unavailable sheet lookup has a visible failure state distinct from loading.
- A sheet with zero active willpower or integrity still shows its current value and capacity. Armor cannot be reduced below zero through the sheet controls.
- A save followed by an unsuccessful reload is shown as a sheet refresh problem. The participant can reload the saved sheet without resubmitting its edits.
- New characters and older characters without items have an empty inventory.
- Items can have identical names and properties. Row actions target the selected item by its identity.
- Price and weight can be zero and must be non-negative integers within the supported exact integer range (0 through 9,007,199,254,740,991).
- An unsupported type or missing required item property is rejected. Item name and description follow the existing inventory field rules.
- Weapons and armor may already have optional combat values. Editing the fields exposed by this UI preserves those values.
- Inventory loading, unavailable character, and successful empty inventory are distinguishable.
- Character changes or delayed inventory operation results must never display or modify the inventory of the wrong character.
- Inventory imposes no game-rule limit on item count or total weight.
- Leaving a character view and returning to the same ID creates a new visit. Late results from a previous visit cannot change its profile, draft, inventory, dialogs or errors.
- A network or unexpected server failure during an inventory mutation can leave the saved outcome uncertain. Retain the last confirmed rows, display the failure, and reconcile by reading the character before allowing another attempt.
- Bundled portrait filenames and absolute portrait URLs are supported.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — The app MUST require sign-in before showing the roster or a directly opened character sheet. It MUST support sign-in with an existing email and password, land on the roster after success, and restore a valid session after refresh.
- **FR-002** — The sign-in form MUST allow password visibility to be toggled and MUST show a visible error after rejected credentials while allowing another attempt.
- **FR-003** — The roster MUST show every returned character with their character name, player name, and portrait when available. Each entry MUST open its corresponding sheet even when names repeat or the portrait is unavailable.
- **FR-004** — The roster MUST distinguish an empty result from a load failure and allow the participant to retry a failed load.
- **FR-005** — The sheet MUST show the selected character's name, portrait when available, age, virtue, vice, concept, health, willpower, integrity, merits, size, speed, defense, initiative, melee and ranged armor, beats, experience, and mental, physical, and social attributes and skills. Health, willpower, and integrity MUST show their current state and capacity.
- **FR-006** — The sheet view MUST show loading while the selected sheet is pending, show an unavailable message if it fails to open, and provide navigation back to the roster. From a loaded sheet the participant MUST be able to select another sheet and see which one is active.
- **FR-007** — The sheet MUST stage changes to health, willpower, integrity, armor, beats, existing merit ratings, and skill ratings until the participant saves. Health boxes MUST represent healthy, bashing, lethal, and aggravated states. Willpower and integrity MUST stay within their displayed capacities, and armor MUST stay at or above zero.
- **FR-008** — The sheet MUST allow converting five beats into one experience. It MUST charge two experience for each integrity or skill rating increase and one for each existing merit rating increase. It MUST prevent increases that exceed the available experience.
- **FR-009** — The participant MUST be able to revert all staged changes and see the last loaded sheet values restored. Leaving a sheet MUST discard its unsaved edits without a confirmation prompt.
- **FR-010** — Saving MUST show progress, persist all staged changes for the selected character, preserve untouched sheet data, and reload the saved sheet after confirmation. The app MUST keep the draft available on failure and MUST allow reloading without resubmission when the save is confirmed and the reload fails.
- **FR-011** — The roster and sheet views MUST offer light and dark themes. The app MUST default to light when the browser has no preference and remember the participant's selection across navigation and reloads in that browser.
- **FR-012** — The app MUST provide an Inventory button on each loaded character sheet, opening the inventory for the same character.
- **FR-013** — The route `/:id` MUST display the character sheet and `/:id/inventory` MUST display the inventory of the character identified by `:id`. Both MUST support direct navigation and refresh under the existing sign-in requirements.
- **FR-014** — Both routes MUST use the existing character sheet layout, including its header, navigation, and character information section (portrait when available, name, age, virtue, vice, and concept).
- **FR-015** — The inventory MUST display the selected character's full inventory in a table grouped by Weapon, Armor, Consumables, and Other, corresponding to the supported types `weapon`, `armor`, `consumable`, and `other`. The displayed data columns MUST be Name, Description, Weight, and Price, in that order.
- **FR-016** — Each item row MUST provide Edit and Delete controls at its end. Each action MUST target the specific item of the current character, including when multiple items have identical properties.
- **FR-017** — An Add button MUST appear at the end of the table, including for an empty inventory. It MUST open an Add dialog with Name, Description, Price, Weight, and a dropdown containing the four supported item types.
- **FR-018** — The Edit control MUST open an Edit dialog populated with the targeted item's current Name, Description, Price, and Weight. The Add and Edit dialogs MUST share the same four editable fields, with type selection available only on Add.
- **FR-019** — The Add and Edit forms MUST enforce the existing inventory field rules. Name and description are required string properties, price and weight are required non-negative exact integers, and creation requires one supported type. Editing MUST preserve the item's identity, type, and any optional combat values.
- **FR-020** — Successful additions and edits MUST appear in the table in their corresponding groups and persist across navigation and reload. The existing character inventory is the source of saved item data.
- **FR-021** — Selecting Delete MUST initiate deletion of the targeted item without confirmation. A successful deletion MUST remove the item from the table and persist across navigation and reload.
- **FR-022** — The app MUST present a visible failure when an inventory operation is unsuccessful and reflect its confirmed saved result. A rejected addition or edit MUST leave the saved inventory unchanged. A failed deletion MUST retain the item in the list.
- **FR-023** — Inventory actions MUST affect only the selected character's inventory and MUST preserve unrelated items and character sheet data. Existing character sheet editing, saving, reverting, roster navigation, sign-in, and theme behavior MUST remain available, including the existing behavior of discarding unsaved sheet edits when leaving the sheet.
- **FR-024** — The inventory view MUST distinguish loading, unavailable character, and empty inventory states, following the existing character sheet loading and unavailable behavior.
- **FR-025** — Attributes MUST be displayed read-only. Skill rating changes MUST preserve any existing specialization. Skill and merit controls MUST display the existing five-dot rating scale.
- **FR-026** — Both character routes MUST load the selected character per visit and isolate pending operation results, including when leaving and returning to the same ID. The inventory MUST prevent duplicate pending submissions, retain form values on rejection, close the dialog after confirmed success, and offer reconciliation before retrying an uncertain mutation. Dismissing an unsubmitted dialog MUST preserve confirmed items. All form fields MUST have visible labels, row actions MUST be keyboard-operable, and modal focus handling MUST support keyboard dismissal before submission.
- **FR-027** — The inventory MUST apply the common theme and scrollable layout. The character layout MUST show sheet-specific save, revert and refresh-retry controls only on the sheet route. Roster navigation from either view MUST target character sheets.

### Requested implementation constraints

React MUST be the main UI framework for the new browser application. Preserve the feature-folder organization, shared layout ownership, nested component hierarchy, route paths, TypeScript model names and shapes, and the existing service contracts. The newer inventory spec's shared-parent routing and full character model supersede the earlier sheet-only structure. Framework-specific build tooling, router package, state management and test runner belong to the planning phase.

#### Route parity

| URL | Routed component | Access and navigation |
| --- | --- | --- |
| `/login` | Login | Existing email/password sign-in, success opens `/` |
| `/` | Main | Authenticated roster |
| `/:id` | CharacterLayout → CharacterSheet | Authenticated parent with default child |
| `/:id/inventory` | CharacterLayout → CharacterInventory | Same authenticated parent with inventory child |
| Unmatched path | Redirect to `/` | Existing wildcard fallback |

Direct navigation, refresh, selected character identification and sign-in requirements MUST match the existing route contract.

#### Component hierarchy parity

The following hierarchy uses existing component names with React naming conventions. Shared header, navigation, character profile and grid/scroll layout are owned by CharacterLayout, and its routed child supplies main content.

```text
App
├── Login
│   ├── Header → Icon
│   └── Icon (password visibility)
├── Main
│   ├── Header → Icon
│   └── ThemeButton → Icon
└── CharacterLayout
    ├── Header → Icon
    ├── ThemeButton → Icon
    ├── CharacterSheet (default routed child)
    │   ├── Stats → Icon
    │   ├── Merits → SkillLevel → Icon
    │   ├── StatsAdditional → Icon
    │   └── SkillSet (mental, physical, social attributes and skills)
    │       └── SkillLevel → Icon
    └── CharacterInventory (inventory routed child)
        └── InventoryItemDialog (shared Add/Edit dialog)
```

Use the existing layout, imagery, icons, styles and theme behavior as the parity reference. Keep the character API, authentication, character data, sheet editor and theme responsibilities represented by the existing feature areas.

#### Model and service parity

The canonical model is [characters.model.ts](../../../the-iron-wheel-ui/src/app/characters/characters.model.ts). Preserve the declarations and wire field names, optionality and value types for Character, CharacterCompact, HealthPoint, HealthPoints, Merit, Merits, Attributes, Skills, SkillWithSpecification, Skill, CharacterPatch, Armor, InventoryItemType, InventoryItemFields, CreateInventoryItem, InventoryItem, UpdateInventoryItem and InventoryAdditionResult. Preserve the existing typed icon model as well. Character includes the required inventory array and compact records exclude it. Existing wire spellings such as `agravated`, `strenght`, `dextery` and `specification` MUST be retained. Inventory text properties may be empty strings, but must be present. Optional weapon damage and armor rating are preserved. See the [campaign data model](../../../the-iron-wheel-ui/specs/001-campaign-character-ui/data-model.md) and [inventory data model](../../../the-iron-wheel-ui/specs/002-character-inventory/data-model.md) for validation and state transitions.

Use the same campaign accounts and backend service with the existing Firebase session behavior, API base configuration and documented request authentication behavior. Preserve compact roster reads, full character reads, draft-derived partial saves with dotted numeric/specialized skill updates and whole changed health/merit arrays. Inventory uses dedicated item mutations with encoded character and item identifiers. A confirmed empty PATCH or DELETE response is success, and an already absent item under an existing parent is a successful deletion. An add consumes the server-assigned identity and rejection details. The exact request and response shapes, failure semantics and lifecycle rules are defined by the [campaign UI contract](../../../the-iron-wheel-ui/specs/001-campaign-character-ui/contracts/campaign-character-ui.md) and [inventory UI contract](../../../the-iron-wheel-ui/specs/002-character-inventory/contracts/character-inventory-ui.md). The backend contracts remain authoritative.

### Key Entities

- **Character roster entry** — A summary of a single character sheet containing a unique sheet identifier, the character and player names, and an optional portrait.
- **Character sheet** — The full profile and play state for one character, including traits, ratings, optional skill specializations, health and resource tracks, armor, and advancement counters.
- **Sheet draft** — The changes made since the sheet was loaded or last saved, including any related changes to experience. The participant can save or revert the draft.
- **Theme preference** — The light or dark choice remembered for the current browser.
- **Character** — An existing campaign character identified by a unique character ID, with profile, play state, and its own inventory.
- **Inventory** — The collection of zero or more items belonging to one character.
- **Inventory item** — A possession with a unique identity, name, description, weight, price, and immutable type. Weapons may also have damage and armor items may have an armor rating, which this inventory UI preserves.
- **Item type** — One of the four existing inventory categories: weapon, armor, consumable, or other.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — In a walkthrough with at least five representative campaign participants and a four-character test roster, at least 80% of participants can sign in, find a named character, and open its sheet within 60 seconds on their first attempt without assistance.
- **SC-002** — In acceptance checks using duplicate names, an omitted portrait, an empty roster, and an unavailable sheet, every selectable roster entry opens the correct sheet and every unavailable or empty view shows the appropriate state.
- **SC-003** — In acceptance checks covering a multi-field save, two skill updates in the same group, a revert, and a rejected save, 100% of tested updates match the expected saved or draft values when the sheet is inspected or reopened.
- **SC-004** — In a browser walkthrough, both theme choices persist across navigation from the roster to a sheet and a subsequent reload.
- **SC-005** — A participant can open the correct inventory in one button activation from a loaded character sheet. Both direct routes show the requested character and shared header and profile in every route acceptance check.
- **SC-006** — In an inventory fixture containing all four item types, 100% of items appear in the correct group with all four requested property columns and both row controls.
- **SC-007** — In acceptance checks adding one item of each supported type, editing all four editable fields, and reloading the inventory, 100% of successful changes are retained and all untouched items and properties retain their saved values.
- **SC-008** — Selecting Delete requires one activation and zero confirmation steps. In every successful deletion check, only the selected item disappears and remains absent after reload.
- **SC-009** — Every tested invalid numeric value is rejected and every tested valid zero value is retained. In checks for rejected edits, additions, and deletions, the participant receives visible feedback.
- **SC-010** — Both views continue to display the correct profile when navigating between at least two characters with different inventories, with zero cross-character item changes in the tested operations.
- **SC-011** — In parity acceptance checks, all four existing URL patterns open the intended view, unmatched paths return to the roster, and signed-out access to all protected views opens sign-in.
- **SC-012** — In checks covering route changes, re-entry to the same character, rejected writes, uncertain inventory outcomes and duplicate form submissions, zero obsolete responses change the active view, zero duplicate pending submissions are issued, and each reconciliation displays the saved inventory.

## Assumptions

- Both existing UI specifications establish the complete functional scope. The React application serves the same campaign and consumes the existing character service. Source acceptance outcomes and implementation task completion do not establish React runtime validation.
- The existing sign-in, session, portrait, roster order, sheet editing and local theme rules apply. Player display names are independent of sign-in accounts.
- Inventory supports one item per addition, editing four fields, and individual deletion. Bulk addition, transfers, type changes, combat-value editing, and carrying-capacity calculations are outside the UI scope. Item ordering within each category is unspecified.
- Existing campaign account access and authorized Firebase web configuration, local API and isolated test data are prerequisites for acceptance testing. No project-specific constitution principles have been ratified in the React workspace.
- The two source specifications and their associated plans, research, models, contracts, quickstarts and task lists provide the baseline for planning and validation. Framework-specific instructions in those artifacts will be adapted during React planning.
- [Campaign Character UI specification](../../../the-iron-wheel-ui/specs/001-campaign-character-ui/spec.md) and [Character Inventory specification](../../../the-iron-wheel-ui/specs/002-character-inventory/spec.md) are the source requirements. Original campaign FR-001–011 map to FR-001–011 here; original inventory FR-001–013 map to FR-012–024. Original campaign SC-001–004 map to SC-001–004; original inventory SC-001–006 map to SC-005–010.
- [Character Sheets REST Contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md) and [Inventory REST Contract](../../../the-iron-wheel-api/specs/002-character-inventory/contracts/inventory-rest.md) define the backend boundary.
