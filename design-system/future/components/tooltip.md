# Future build: 7.24. Tooltip

> **Not in the prototype.** This is the planned production spec that used to sit in `components/tooltip.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/tooltip.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### HTML Pattern

```jsx
{/* The trigger element */}
<button
  className="btn btn-ghost btn-icon"
  aria-label="Download file"
  aria-describedby="tooltip-download"
  data-tooltip="Download">
  <svg className="ds-icon" aria-hidden="true"><use href="#icon-download"/></svg>
</button>

{/* The tooltip — rendered via JS, positioned absolutely */}
<div className="tooltip"
     id="tooltip-download"
     role="tooltip"
     aria-hidden="true">
  Download
</div>
```

### SCSS

```scss
.tooltip {
  position: absolute;
  z-index: $z-tooltip;   // 700 — always above everything
  background: var(--foreground);   /* #24272D — same black as body text */
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  padding: 5px 9px;
  border-radius: $radius-md;
  max-width: 220px;
  white-space: normal;
  word-break: break-word;
  pointer-events: none;   // tooltip itself is never interactive
  user-select: none;

  // Arrow
  &::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top-color: var(--neutral-900);
    border-bottom: none;
  }

  // Position variants (JS sets these based on available space)
  &--bottom::after {
    top: -5px; bottom: auto;
    border-top: none;
    border-bottom: 5px solid var(--neutral-900);
  }
}
```

### Mobile behaviour

```scss
@media (hover: none) {
  .tooltip { display: none !important; }
}
```
