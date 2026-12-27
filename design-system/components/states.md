## 7. Components

One page per component. Two numbers are retired: **§7.6 Stat cards** merged into §7.22, and **§7.18 Dropdown menu** merged into §7.21 (D-167).

### 7.0 States every component has

Every interactive component must implement the states relevant to it. This table defines which states apply to each component and what they look like.

#### Universal state definitions

| State | Trigger | Visual treatment |
|-------|---------|-----------------|
| **Default** | Initial render | Base styles — no modifier |
| **Hover** | Mouse over | Subtle background shift — `surface-subtle` or `border-strong` |
| **Focus** | Keyboard focus | 2px `--color-accent` outline, 2px offset — never removed |
| **Active / Pressed** | Mouse down or touch | Darker background — same hue, 10–15% darker |
| **Selected** | User chose this item | Accent fill, check indicator, or `aria-selected="true"` |
| **Disabled** | `disabled` attr or `[aria-disabled]` | 40% opacity, `cursor: not-allowed`, no hover/focus styles |
| **Read-only** | `readonly` attr | No border, no hover, `cursor: default` — visually inert but still focusable |
| **Loading** | Async operation in progress | Spinner or skeleton, `aria-busy="true"` on container |
| **Error** | Validation failure | `--color-danger` border and icon, error message below |
| **Success** | Validation pass | `--color-success` border and icon — use sparingly |

#### State applicability matrix

✓ = required  ·  — = not applicable  ·  ○ = optional

| Component | Default | Hover | Focus | Active | Selected | Disabled | Read-only | Loading | Error | Success |
|-----------|:-------:|:-----:|:-----:|:------:|:--------:|:--------:|:---------:|:-------:|:-----:|:-------:|
| Button | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — |
| Text input | ✓ | ✓ | ✓ | — | — | ✓ | ✓ | ○ | ✓ | ✓ |
| Select | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | — |
| Checkbox | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | — |
| Radio | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | — |
| Toggle / Switch | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| Data table row | ✓ | ✓ | ✓ | — | ✓ | — | — | — | — | — |
| Nav item | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — |
| Card (interactive) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | — |
| Dropdown item | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| Tab item | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| Badge | ✓ | — | — | — | — | — | — | — | — | — |
| Collection card | ✓ | ✓ | ✓ | ✓ | — | — | — | ✓ | — | — |

**Claude Rules for States:**
- Disabled elements must use `disabled` attribute or `aria-disabled="true"` — never fake disabled with CSS only
- Focus style must always be visible — `outline: none` without a replacement is a hard rule violation
- Error state always pairs color with an icon and text — never color alone
- Loading state requires `aria-busy="true"` on the loading container
- Read-only inputs remain focusable — they are not disabled
