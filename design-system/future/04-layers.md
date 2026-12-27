# Future build: 4. Z-Index Layer System

> **Not in the prototype.** This is the planned production spec that used to sit in `04-layers.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/04-layers.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### Layer scale

| Layer | Variable | Value | Elements |
|-------|----------|-------|---------|
| Base | `$z-base` | 0 | Default document flow |
| Sticky | `$z-sticky` | 100 | Sticky headers, fixed top nav |
| Dropdown | `--z-dropdown` | 200 | Dropdown menus, contextual menus |
| Popover | `--z-popover` | 300 | Interactive overlays (click-triggered, contains focusable elements) |
| Overlay | `$z-overlay` | 400 | Modal backdrop / scrim |
| Modal | `--z-modal` | 500 | Modals, dialogs |
| Toast | `--z-toast` | 600 | Toast notifications |
| Tooltip | `--z-tooltip` | 700 | Tooltips — always highest |

### Usage in SCSS

```scss
// Component file
.dropdown__menu {
  z-index: $z-dropdown; // ← always use the variable, never a raw number
}

.modal-overlay {
  z-index: $z-overlay;
}

.modal {
  z-index: $z-modal;
}

.tooltip {
  z-index: $z-tooltip;
}
```

### Utility classes (markup use)

```jsx
<div className="z-sticky">...</div>
<div className="z-dropdown">...</div>
<div className="z-modal">...</div>
<div className="z-tooltip">...</div>
```
