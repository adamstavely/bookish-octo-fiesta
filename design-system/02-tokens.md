## 2. Design tokens

### 2.1 Colors

> **IMIN prototype standard (approved Dec 2026)**
> - **Source of truth:** `tokens.css` owns every token (D-007). `_design-system.scss` variables are generated from it by `ds-audit/sync_scss.py`; never edit them by hand.
> - **Colours in code:** always use `var(--token)`. The one exception is white, which may be written `#fff`.
> - **Categorical palette (D-025).** For things told apart by colour rather than meaning: agents, request and task types, signal types, chart series. Eight hues, each a mark colour plus a `-subtle` tint:
>
>   | Token | Mark | `-subtle` |
>   |---|---|---|
>   | `--cat-red` | #E1574F | #FDEBEA |
>   | `--cat-orange` | #C2410C | #FFF1EB |
>   | `--cat-amber` | #E8920C | #FCF0DC |
>   | `--cat-green` | #1F8A5B | #E4F3EC |
>   | `--cat-teal` | #0E7C9E | #E0F1F5 |
>   | `--cat-blue` | #1D6BD0 | #E3EFFD |
>   | `--cat-violet` | #7A4FB5 | #F1EEFB |
>   | `--cat-pink` | #B4537A | #FDE2E7 |
>
>   Marks are for dots, icons, bars and chip borders. For text, red, amber and green are too light, so use `--cat-red-fg` #BE3A32, `--cat-amber-fg` #92600A or `--cat-green-fg` #18764E (each at least 4.5:1 on white and on its tint). The others pass as text. Status meaning (success, warning, danger) still uses the status tokens, not the palette.
> - **Slate literals** map to `--neutral-*` (for example #334155 is `--neutral-700`).
> - **Hue-named aliases removed** (`--violet`, `--cyan`, `--blue`, `--pink`, `--teal`, `--lime`, `--coral`, `--indigo`, `--orange` and their `-t` tints). Use the semantic tokens: `--accent`, `--accent-subtle`, `--primary`, `--primary-tint`, `--secondary`, `--secondary-foreground`, `--success`, `--success-subtle`, `--info`, `--info-subtle`, `--destructive`, `--destructive-subtle`, `--warning-subtle`, `--brand-gold`.
> - **Added:**
>   - `--brand-gold` #B5851C
>   - `--success-foreground` #15803D
>   - `--destructive-hover` #B91C1C
>   - `--purple` #7364C2 and `--purple-subtle` #EEEBFA (Triage and Labs)
>   - `--seg-track` #EEF1F6 (segmented control track)
>   - `--warning-tint` #F8EFD9
> - **Translucent colours:** use `withAlpha(colour, 'hh')` (in `shared.jsx`), never `colour + '1a'`. With a token it returns `color-mix(in srgb, var(--x) N%, transparent)`.
> - **SVG data URLs** can't read CSS variables. Pass colours through `resolveColor()` first.

#### Semantic alias token layer

A three-tier token architecture. Changing a base token propagates everywhere. Changing an alias token affects only that semantic role — enabling independent theming of buttons, navigation, and focus states without touching the base palette.

| Alias token | Maps to | Used by |
|-------------|---------|---------|
| `--action-primary-bg` | `--color-primary` | Primary buttons |
| `--action-primary-text` | `#ffffff` | Primary button labels |
| `--action-danger-bg` | `--color-danger` | Danger buttons |
| `--interactive-default` | `--link` (#3D55B8) | Link text, clickable text, breadcrumb links |
| `--interactive-hover` | `--link-hover` (#2E4294) | Link hover |
| `--interactive-focus` | `--color-accent` | Focus rings (all components) |
| `--interactive-selected-bg` | `--color-accent-subtle` | Selected rows, active pills |
| `--interactive-selected-text` | `--color-accent` | Selected item labels |
| `--nav-active-indicator` | `--color-accent` | Nav item left border / underline |
| `--nav-active-bg` | `#FFFFFF` + 1px `--border` | Nav item active: white fill, thin light-gray border |
| `--nav-active-text` | `--color-accent` | Nav item active text |

#### Accent vs. link — one blue means one thing

Bright blue (`--accent`, #0073E6) is reserved for **active and selected state**: the current nav item, the selected tab or segment, the current page in a breadcrumb, selected rows, focus rings. It is **never** used for links or other clickable text, so users can always tell "where I am" from "where I can go".

Clickable text — inline links, "View all", "Mark all read", breadcrumb links, text buttons like *Query Builder* and *Search History* — uses `--link` (#3D55B8), an indigo-leaning blue that reads as clearly different from the accent. Hover darkens to `--link-hover` (#2E4294) and adds an underline.

| Use | Token | Hex | Contrast on white |
|-----|-------|-----|-------------------|
| Active / selected | `--accent` | #0073E6 | 4.6:1 (4.4:1 on #F8FAFC — use 13px+ semibold) |
| Link / clickable text | `--link` | #3D55B8 | 6.6:1 |
| Link hover | `--link-hover` | #2E4294 | 9.0:1 |
| `--form-focus-ring` | `--color-accent` | Input/select focus outline |
| `--form-error` | `--color-danger` | Error state color |
| `--form-success` | `--color-success` | Success state color |
| `--form-label-color` | `--text-primary` | Form label text (14px) |
| `--surface-overlay` | `rgba(15,23,42,.5)` | Modal / drawer scrim |

**Claude Rules for alias tokens:**
- Always use alias tokens in component CSS — never raw base tokens for role-specific properties
- Example: focus rings always use `var(--form-focus-ring)` not `var(--color-accent)` directly
- This makes it possible to change focus ring colour system-wide in one line

### 2.2 Typography

> **IMIN prototype standard (approved Dec 2026)**
>
> **Fonts.** **Inter everywhere** (`--font-sans`, with `cv11` + `ss03` for a warmer single-storey *a*). Hierarchy comes from size and weight, not a second typeface. Titles use **weight 600** with tracking `-0.02em` (`.t-display`). That covers page titles (`PageHeader` h1), section and card titles (`SectionHead`, `.card-title`), dialog titles and the dashboard welcome line. Body copy is 400; labels, buttons and table headers are 500. `--font-display` equals `--font-sans`; it exists only so the Tweaks panel can preview other title fonts (Bricolage Grotesque, Plus Jakarta Sans, Source Serif 4). Mono stays JetBrains Mono.
>
> **Type scale** (tokens in `tokens.css`; no half-pixel sizes, nothing below 12px):
>
> | Token | Size / leading | Role | Font · weight |
> |---|---|---|---|
> | `--text-xs` | 12 / 16 | Captions, meta, timestamps, labels, table headers | Inter 500–600 |
> | `--text-sm` | 13 / 18 | Secondary text, table cells, subtitles | Inter 400–500 |
> | `--text-base` | 14 / 20 | Body and UI default | Inter 400 |
> | `--text-md` | 16 / 24 | Card and section titles | Inter 600 |
> | `--text-lg` | 20 / 28 | Page titles, dialog titles | Inter 600 |
> | `--text-xl` | 24 / 32 | Large page headings | Inter 600 |
> | `--text-2xl` | 32 / 40 | Dashboard welcome, hero | Inter 700 (`--weight-bold`) |
>
> **Weights:** `--weight-regular` 400 (text), `--weight-medium` 500 (labels, buttons, table headers), `--weight-semibold` 600 (titles, emphasis), `--weight-bold` 700 (only the hero / dashboard welcome line).
> **Labels and table headers** are sentence case at `--text-xs`, no uppercase, no extra letter-spacing.
> **Numbers** in tables and stat cards use tabular figures (`.tnum`; `.tbl td` has it by default).
> **Classes:** `.t-display` (title weight 600 + tracking), `.t-page` (20/28), `.t-hero` (32/40), `.card-title` (display 16/24), `.eyebrow` (12/16 label).
> Screens still contain hand-set sizes from before this scale; the design system audit reports them and remediation moves them onto the scale.

**Font:** Inter (Google Fonts) · Weights 100–900
**Mono:** JetBrains Mono

#### Type by role

| Use | Class or token |
|---|---|
| Page title | `PageHeader` (renders `.t-page`, `--text-lg`, 20/28) |
| Hero number or welcome line | `.t-hero` (32/40), `.t-display` for title weight and tracking |
| Card or section title | `.card-title` |
| Dialog title | `.dlg-title` |
| Field label | `.field-label` |
| Secondary text | `.muted` |
| Read-only attribute | `.attr` (`.attr--sm` 12px) |
| Body | `--text-base` (14px); secondary `--text-sm` (13px); meta `--text-xs` (12px) |

### 2.3 Spacing

> **IMIN prototype standard (approved Dec 2026)**
> All padding, margins and gaps use `--space-*` tokens, in shared components and screens alike (D-010).
>
> | Token | px | Typical use |
> |---|---|---|
> | `--space-0-5` | 2 | Hairline gaps inside dense controls |
> | `--space-1` | 4 | Icon-to-text in badges, tight stacks |
> | `--space-1-5` | 6 | Button icon gap, chip padding |
> | `--space-2` | 8 | Default gap between related items |
> | `--space-2-5` | 10 | List-row padding, compact cards |
> | `--space-3` | 12 | Form field gaps, card header spacing |
> | `--space-3-5` | 14 | Dense card padding |
> | `--space-4` | 16 | Section gaps inside cards |
> | `--space-5` | 20 | Card padding, dialog padding |
> | `--space-6` | 24 | Gaps between cards |
> | `--space-8` | 32 | Page gutters, section spacing |
> | `--space-10`, `-12`, `-16`, `-24` | 40, 48, 64, 96 | Page-level spacing |
>
> The half-steps (0-5, 1-5, 2-5, 3-5, 5) were added for dense UI (D-022). Other values snap to the nearest step, ties rounding up.
> **Exceptions that stay literal:** `0`, `1px` hairlines, negative margins (border-overlap tricks) and non-px units (`%`, `vh`, `auto`, `calc()`).

**System:** 8-point grid. All values are multiples of 4px.

Utility classes auto-generated: `.p-{n}`, `.px-{n}`, `.py-{n}`, `.pt-{n}`, `.pr-{n}`, `.pb-{n}`, `.pl-{n}`, `.m-{n}`, `.mx-{n}`, `.my-{n}`, `.mt-{n}`, `.mr-{n}`, `.mb-{n}`, `.ml-{n}`, `.gap-{n}`

**Claude Rule:** All padding, margin, and gap values must use spacing utilities. Never write `padding: 15px` or `margin: 20px`.

### 2.4 Border radius

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 4px | Small tags, focus rings on small controls |
| `--radius` / `--radius-md` | 6px | Buttons, inputs, chips (the two names are the same value) |
| `--radius-lg` | 9px | Icon tiles, list rows, small panels |
| `--radius-xl` | 12px | Cards (`--card-radius`), dialogs, popovers |
| `--radius-pill` | 9999px | Pills, avatars, the Explore search field |

### 2.5 Elevation

| Token | Use |
|---|---|
| `--shadow-none` | Flat surfaces |
| `--shadow-sm` | Secondary buttons, the active segment of a SegControl |
| `--shadow` | Cards at rest |
| `--shadow-md` | Raised cards, hover cards |
| `--shadow-lg` | Popovers, menus, dialogs |

Layers (which surface sits above which) are in §4.

### 2.6 Motion

Tokens: `--duration-fast` 120ms, `--duration-base` 180ms, `--duration-slow` 240ms, `--ease-out`. Everything respects reduced motion (§12).

**Permitted:** `opacity`, `box-shadow`, `border-color`, `background-color`, `transform: translateY/translateX`
**Never:** bounce, elastic, parallax, decorative animation

### 2.7 Formatting Conventions

> **For Claude and engineers:** These are not suggestions. Inconsistent formatting within a single screen is a bug. Apply these rules to every value rendered in the UI.

#### Numbers

| Value type | Correct | Never |
|------------|---------|-------|
| Integer | 1,284 | 1284 · 1.284 |
| Currency (table cell) | $48,291 | $48.3K · $48k · 48,291 |
| Currency (KPI/summary) | $48.3K (above $10K only) | $48291 · 48.3k |
| Currency (above 1M) | $1.2M | $1,200,000 in a KPI |
| Percentage | 12.4% | 12.40% · 12% (when decimal matters) · .124 |
| Large integers | 1,284,000 | 1.28M (below 1B in tables) |
| Zero | 0 | 0.0 · — · blank |

**Claude Rule:** Currency in data tables is always full precision with commas. Abbreviations are only acceptable in KPI stat cards and above $10,000. Never mix abbreviated and full precision in the same table.

#### Dates and Times

| Context | Format | Example |
|---------|--------|---------|
| Within last 60 minutes | X min ago | 14 min ago |
| Within last 24 hours | Xh ago | 3h ago |
| Same calendar year | Mon D | Jun 12 |
| Prior calendar year | Mon D, YYYY | Jun 12, 2025 |
| Full precision needed | Mon D, YYYY at H:MM AM/PM | Jun 12, 2025 at 2:34 PM |
| Date input fields | YYYY-MM-DD placeholder | 2026-06-12 |
| Date ranges | Mon D – Mon D, YYYY | Jun 1 – Jun 12, 2026 |

**Claude Rule:** Never mix relative ("3h ago") and absolute ("Jun 12") date formats within the same list, table, or card group. Choose one format per context and apply it to every item.

#### Empty and Null Values

| Context | Display | Never use |
|---------|---------|-----------|
| Table cell — no data | — (em dash, `&mdash;`) | blank · N/A · null · — · undefined |
| Table cell — zero value | 0 | — · blank |
| Optional field not completed | — | blank · N/A |
| Value is unknown/unavailable | — | ? · unknown · N/A · TBD |
| Field the user hasn't filled yet | (placeholder text) | — |

**Claude Rule:** Every empty table cell renders an em dash (—). A blank cell is always a rendering error, not a design decision. Zero and null are different — zero displays as `0`, null displays as `—`.

#### Text Truncation

| Context | Rule |
|---------|------|
| Table name/title column | Truncate with ellipsis at column edge. Full value in `title` attribute tooltip. |
| Badge or chip label | Never truncate. Shorten the label text itself instead. |
| Page title (`<h1>`) | Never truncate under any circumstances. |
| Breadcrumb | Truncate middle segments only. First and last segment always visible. |
| Sidebar nav item | Truncate at 180px. Full label in tooltip. |
| Card title | Two-line clamp maximum. Never single-line truncate. |
| Stat card value | Never truncate a number. Abbreviate it (see Numbers above). |

**Claude Rule:** Truncation in a table cell always requires a `title` attribute containing the full untruncated value. This is both an accessibility requirement and a usability requirement.

### 2.8 Quick token reference

Every token, its value and its dark-theme value, is in `tokens.css` (the source) and `design-system/tokens.json` (the same tokens as data). Read those rather than a copied list, which goes stale.

---

*Planned production spec, not in the prototype: `design-system/future/02-tokens.md`.*
