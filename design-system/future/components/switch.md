# Future build: 7.19 Toggle / Switch

> **Not in the prototype.** This is the planned production spec that used to sit in `components/switch.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/switch.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

#### HTML Pattern

```jsx
{/* Default — label right */}
<label className="toggle">
  <input className="toggle__input" type="checkbox" role="switch" aria-checked="false" />
  <span className="toggle__track"><span className="toggle__thumb"></span></span>
  <div className="toggle__content">
    <span className="toggle__label">Email notifications</span>
    <span className="toggle__hint">Receive updates about your assignments</span>
  </div>
</label>

{/* Row variant — full width, label left, toggle right */}
<label className="toggle toggle--row">
  <input className="toggle__input" type="checkbox" role="switch" aria-checked="true" />
  <span className="toggle__track"><span className="toggle__thumb"></span></span>
  <div className="toggle__content">
    <span className="toggle__label">Auto-assign new files</span>
  </div>
</label>

{/* Small */}
<label className="toggle toggle--sm">
  <input className="toggle__input" type="checkbox" role="switch" />
  <span className="toggle__track"><span className="toggle__thumb"></span></span>
  <span className="toggle__label">Compact mode</span>
</label>

{/* Disabled */}
<label className="toggle">
  <input className="toggle__input" type="checkbox" role="switch" disabled />
  <span className="toggle__track"><span className="toggle__thumb"></span></span>
  <span className="toggle__label">Disabled feature</span>
</label>
```

**Claude Rules for Toggle:**
- Always `role="switch"` — not `role="checkbox"` — on the input
- `aria-checked` must reflect current state (`"true"` / `"false"`)
- The `<label>` wraps the entire component — clicking the label text must activate the toggle
- Use `.toggle--row` on settings pages where toggles run full-width
- Never show a loading state on a toggle — the action must be instant
