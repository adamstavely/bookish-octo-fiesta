## 12. Accessibility

**Standard:** WCAG 2.1 AA minimum.

| Pair | Ratio | Level |
|------|-------|-------|
| `--text-primary` on white | 15.1:1 | AAA |
| `--text-secondary` on white | 5.9:1 | AA |
| `--text-tertiary` on white | 4.84:1 | AA *(corrected v2.1 — was #94A3B8 at 2.48:1)* |
| White on `--color-primary` | 10.2:1 | AAA |
| White on `--color-accent` | 4.6:1 | AA |

**Required on all interactive elements:**

```scss
&:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
```

**Never use:** `outline: none` without a visible replacement.
**Touch targets:** min 44×44px on mobile.

### Windows High Contrast Mode

WCAG 2.1 AA requires content to be functional in Windows High Contrast Mode (`forced-colors: active`). In this mode, the OS replaces all custom colors with a restricted system palette. Every state that is currently communicated via background color must also be communicated via border, outline, or text.

**Required for all components:**
- Active/selected states must use a visible border in `Highlight` system color, not background color alone
- All badges must show a visible border — background color will be stripped
- Form controls must show borders in `ButtonText` system color
- Focus rings must use `Highlight` system color

The `@media (forced-colors: active)` block in `_design-system.scss` implements these requirements. Do not remove or override it.

### Zoom Compliance

See **§14: Zoom and Reflow** for full specification.
