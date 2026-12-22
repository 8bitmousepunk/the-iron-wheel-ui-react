# React UI Route and Component Contract

## Routes

| URL | React component | Behavior |
| --- | --- | --- |
| /login | Login | Existing account email/password, password visibility toggle, failure feedback/retry, success navigates to roster. |
| / | Main | Authenticated roster; selectable character name, player name and optional portrait; distinguish loading, empty, failure and retry. |
| /:id | CharacterLayout → CharacterSheet | Protected parent and index child; selected character and sheet editor. |
| /:id/inventory | CharacterLayout → CharacterInventory | Same protected parent; selected character inventory. |
| * | Redirect to / | Existing wildcard fallback. |

BrowserRouter with nested routes and Outlet. Protected routes wait for restored Firebase auth before rendering any campaign data. Direct links and refresh resolve the same ID and view. Roster links always target sheets. The character navigation highlights the active ID and links back to roster. Header link returns to roster. The sheet Inventory button uses the same ID and requires one activation. Keep root SPA rewrite for direct links.

## Component ownership

| Component | Children / responsibility |
| --- | --- |
| App | Route outlet, common wrapper, global providers. |
| Login | Header and Icon password visibility; local form. |
| Main | Header, ThemeButton, roster entries. |
| CharacterLayout | Header, ThemeButton, roster navigation, shared character profile including portrait/name/age/virtue/vice/concept, scrollable grid content and routed child. Sheet-only save/revert/progress/recovery controls. |
| CharacterSheet | Stats, Merits, StatsAdditional and six SkillSet sections (three attributes, three skills); Inventory button. |
| Stats | Icon controls for health, willpower, integrity. |
| StatsAdditional | Icon controls for armor, beats, experience and read-only size, speed, defense, initiative. |
| Merits | SkillLevel per existing merit. |
| SkillSet | SkillLevel for each loaded attribute or skill. Attribute ratings read-only. |
| SkillLevel | Rating dots using Icon. |
| CharacterInventory | Category table and InventoryItemDialog shared between Add and Edit. |
| Header / ThemeButton | Icon children. |
| Icon | Existing icon model, paths, theme mapping and corresponding SVG styling. |

Use exact existing source component order and styles, adjusting JSX host selectors. Both routed children show a shared loading and unavailable state and preserve layout. Use the [source templates](../../../../the-iron-wheel-ui/src/app) and [specification](../spec.md) as the hierarchy reference. Model ownership and operation transitions are in [data model](../data-model.md).

## Sheet interaction

- Controls update an in-memory draft and corresponding experience only. Save and Revert appear when dirty. Revert restores every staged value. Leaving sheet discards changes without confirmation.
- Save captures current visit and patch, blocks edits and shows progress. Rejected write retains draft for retry/revert. Confirmed write followed by failed GET shows refresh failure with Reload sheet action that issues a GET only. A new visit loads saved values.
- Attributes are read-only; numeric and specialized skills retain existing representation. Source UI rules and rating bounds are defined in the data model.

## Inventory interaction

| Action | Visible result |
| --- | --- |
| Open | Grouped native table in Weapon, Armor, Consumables, Other order. Name, Description, Weight, Price columns then Edit/Delete. Row identity is item ID. Empty successful list still has Add. |
| Add | Button after table opens labeled native modal with Name, Description, Price, Weight and type dropdown (four values). |
| Edit | Same modal, prefill four fields from selected item, omit type dropdown. |
| Submit | Exact field validation, pending guard, keep form values on rejection, close on confirmed success. |
| Cancel/dismiss | Close unsubmitted dialog; retain confirmed items. Keyboard dismissal before submission, focus within modal and restoration on close. |
| Delete | One activation issues deletion immediately, without confirmation. Remove exact selected ID after confirmation. |
| Failure | Visible error. Known rejection retains confirmed rows/form. Uncertain mutation blocks further writes and offers Reload inventory; GET confirms authoritative data or retains last confirmed list on failure. |
| Change view | End old visit, clear draft/dialog/state, load fresh character. Late responses cannot update subsequent visits. |

Theme control uses existing light default and browser-local preference. Both views apply the theme and share the scrollable content area. Row controls and labels are keyboard accessible. Bundled and absolute portraits work; absent or failed portrait must not hide name/navigation.

Sources: [Campaign UI contract](../../../../the-iron-wheel-ui/specs/001-campaign-character-ui/contracts/campaign-character-ui.md), [Inventory UI contract](../../../../the-iron-wheel-ui/specs/002-character-inventory/contracts/character-inventory-ui.md).
