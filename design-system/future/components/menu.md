# Future build: menu

> **Not in the prototype.** The planned production spec for `components/menu.md`. The classes and markup below don't exist in the prototype code; don't copy them into it.

#### HTML Pattern

```jsx
<div className="dropdown">
  {/* Trigger — usually a ghost icon button */}
  <button className="btn btn-ghost btn-icon dropdown__trigger"
          aria-haspopup="true"
          aria-expanded="false"
          aria-controls="menu-id"
          aria-label="More options for [item name]">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-more-horizontal"/></svg>
  </button>

  <div className="dropdown__menu" id="menu-id" role="menu">

    {/* Optional group label */}
    <span className="dropdown__label">Actions</span>

    <button className="dropdown__item" role="menuitem">
      <svg aria-hidden="true"><use href="#icon-edit-3"/></svg>
      Edit
    </button>
    <button className="dropdown__item" role="menuitem">
      <svg aria-hidden="true"><use href="#icon-download"/></svg>
      Export
    </button>
    <button className="dropdown__item" role="menuitem">
      <svg aria-hidden="true"><use href="#icon-user"/></svg>
      Assign
    </button>

    <div className="dropdown__divider" role="separator"></div>

    {/* Danger item — always last, always after a divider */}
    <button className="dropdown__item dropdown__item--danger" role="menuitem">
      <svg aria-hidden="true"><use href="#icon-trash-2"/></svg>
      Delete
    </button>

  </div>
</div>

{/* Left-aligned variant (when trigger is on the right side of the screen) */}
<div className="dropdown__menu dropdown__menu--left is-open">...</div>
```

**Claude Rules for Dropdown:**
- Trigger `aria-label` must name the specific item: `"More options for Jane Doe"` not `"More options"`
- Danger actions always appear last, always preceded by a divider
- Never put more than 8 items in a dropdown — use a modal for complex action sets
- `role="menu"` on the container, `role="menuitem"` on each item, `role="separator"` on dividers
- Keyboard: Arrow keys navigate items, Escape closes and returns focus to trigger
