# Future build: 7.1 Buttons

> **Not in the prototype.** This is the planned production spec that used to sit in `components/buttons.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/buttons.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

#### Variants
| Class | Background | Text | Use |
|-------|-----------|------|-----|
| `.btn-primary`   | `--color-primary` (#1D3557) | white | Main CTA — one per section |
| `.btn-secondary` | white | `--text-primary` | Secondary action |
| `.btn--outline`   | transparent | `--color-primary` | Tertiary |
| `.btn-ghost`     | transparent | `--text-secondary` | Toolbar, low-priority |
| `.btn-danger`    | `--color-danger` | white | Destructive actions only |
| `.btn--link`      | transparent | `--link` (#3D55B8) | Inline navigation — never the accent blue |

#### Sizes
| Class | Height | Padding (left/right) | Radius | Font |
|-------|--------|----------------------|--------|------|
| `.btn-sm` | 26px | 10px | 6px | 12px |
| `.btn`     | 32px | 12px | 6px | 14px |
| `.btn--lg` | 42px | 18px | 6px | 14px |

#### HTML Pattern

```jsx
{/* Default primary */}
<button type="button" className="btn btn-primary">Save changes</button>

{/* Small with icon */}
<button type="button" className="btn btn-secondary btn-sm">
  <svg aria-hidden="true">...</svg>
  Export
</button>

{/* Icon-only ghost */}
<button type="button" className="btn btn-ghost btn-icon" aria-label="More options">
  <svg aria-hidden="true">...</svg>
</button>

{/* Loading */}
<button type="button" className="btn btn-primary is-loading" aria-busy="true">
  <span className="btn__spinner" aria-hidden="true"></span>
  Saving…
</button>
```

**Claude Rules for Buttons:**
- `--color-accent` is NEVER a button background — only `--color-primary` or white
- Only one `.btn-primary` per visible screen section
- Always `type="button"` unless inside a `<form>` for submission
- Disabled via `disabled` attribute — never just `pointer-events: none`
- Loading state uses `.is-loading` class + `aria-busy="true"`
