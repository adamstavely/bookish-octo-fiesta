# Future build: 01-overview.md

> **Not in the prototype.** This is the planned production spec that used to sit in `01-overview.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/01-overview.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

## 1. System Overview

### Framework

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | React | Component architecture |
| Component library | shadcn/ui | Unstyled, composable primitives |
| Styling | Tailwind CSS v4 | Utility-first, token-aware |
| Token format | OKLCH | Perceptually uniform, wide-gamut ready |
| Dark mode | `.dark` class on `<html>` | Matches Tailwind `darkMode: "class"` |
| Global CSS | `globals.css` | All CSS custom properties defined here |

### Architecture

```
globals.css (OKLCH tokens)
    ↓
tailwind.config.ts (maps tokens to Tailwind classes)
    ↓
shadcn/ui primitives (use Tailwind classes: bg-primary, text-foreground, etc.)
    ↓
IMIN components (compose shadcn primitives + custom patterns)
    ↓
Pages / layouts
```

### Token naming convention

shadcn/ui names govern. IMIN extends with `--success`, `--warning`, `--info`, and chart tokens where shadcn has no equivalent. Backward-compat aliases (`--color-primary`, `--surface-base`, etc.) exist during migration but will be removed in v3.

### Naming Conventions

Component class names use BEM: `.block__element--modifier`. Token names use kebab-case. CSS custom properties use `--kebab-case`. Tailwind classes use the shadcn mapping: `bg-primary`, `text-primary-foreground`, `border-border`, etc.
