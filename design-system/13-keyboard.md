## 13. Keyboard

Every interactive component must be fully operable by keyboard. This section defines the required keyboard behaviour per component type. These are not optional — they are part of the component specification.

### 13.1 Global Rules

- **Tab** always moves focus forward through interactive elements in DOM order
- **Shift + Tab** always moves focus backward
- **Focus is always visible** — the `--color-accent` 2px outline must appear on every focused element
- **Focus is never trapped** except inside an open Modal or Dialog
- **Escape** always closes overlays (modals, dropdowns, tooltips) and returns focus to the triggering element

### 13.2 Modal / Dialog

| Key | Behaviour |
|-----|-----------|
| `Tab` | Cycles forward through focusable elements inside the modal only |
| `Shift + Tab` | Cycles backward through focusable elements inside the modal only |
| `Escape` | Closes the modal. Focus returns to the element that triggered it |
| `Enter` | Activates the focused button |

**Rules:**
- On open: focus moves to the first focusable element (or the dialog title if nothing is focusable)
- Background content is inert while the modal is open — keyboard cannot reach it
- On close: focus always returns to the element that triggered the modal

### 13.3 Dropdown / Contextual Menu

| Key | Behaviour |
|-----|-----------|
| `Enter` or `Space` on trigger | Opens the dropdown. Focus moves to the first item |
| `Arrow Down` | Moves focus to the next item. Wraps from last to first |
| `Arrow Up` | Moves focus to the previous item. Wraps from first to last |
| `Home` | Moves focus to the first item |
| `End` | Moves focus to the last item |
| `Enter` or `Space` on item | Selects item and closes the dropdown |
| `Escape` | Closes the dropdown. Focus returns to the trigger |
| `Tab` | Closes the dropdown. Focus moves to the next element in the page |

### 13.4 Tabs / Segmented Control

Tabs use **roving tabindex** — only the active tab is in the tab order. Arrow keys move between tabs.

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus into the tab group (to the active tab), then out of it |
| `Arrow Right` or `Arrow Down` | Moves focus to the next tab and activates it |
| `Arrow Left` or `Arrow Up` | Moves focus to the previous tab and activates it |
| `Home` | Moves focus to the first tab and activates it |
| `End` | Moves focus to the last tab and activates it |

**Rule:** Tabs activate on arrow key focus — do not require a separate Enter press to activate.

### 13.5 Data Table

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves between interactive elements: checkboxes, column headers, action buttons |
| `Space` on row checkbox | Toggles row selection |
| `Space` on select-all checkbox | Selects or deselects all rows |
| `Enter` on sortable header | Toggles sort direction |
| `Enter` on row action button | Activates that button |

### 13.6 Form Controls — Text Input

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus in and out of the field |
| `Shift + Tab` | Moves focus backward |
| `Enter` | Submits the nearest form (if no other handler intercepts) |

### 13.7 Form Controls — Select

| Key | Behaviour |
|-----|-----------|
| `Space` or `Arrow Down` | Opens the select |
| `Arrow Down` | Moves focus to the next option |
| `Arrow Up` | Moves focus to the previous option |
| `Enter` | Selects the focused option and closes |
| `Escape` | Closes without changing selection |
| `Home` | Moves to the first option |
| `End` | Moves to the last option |

### 13.8 Board Switcher / Pill Filter Group

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus into the group (to the active item), then out |
| `Arrow Right` | Moves focus to the next item and selects it |
| `Arrow Left` | Moves focus to the previous item and selects it |
| `Home` | Moves to the first item |
| `End` | Moves to the last item |

Uses roving tabindex — same pattern as Tabs.

### 13.9 Toast

| Key | Behaviour |
|-----|-----------|
| `Tab` | If the toast has an action button, Tab moves focus to it |
| `Enter` or `Space` on action | Activates the action |
| `Escape` | Dismisses the toast |

**Rule:** Toasts without action buttons are not keyboard-focusable. They are announced to screen readers via `role="status"` (non-urgent) or `role="alert"` (urgent/error).

### 13.10 Card (Interactive)

| Key | Behaviour |
|-----|-----------|
| `Tab` | Moves focus to the card (or through interactive elements inside it) |
| `Enter` | Activates the card's primary action |
| `Space` | Activates the card if it functions as a toggle |
