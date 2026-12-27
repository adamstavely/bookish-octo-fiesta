# Future build: 2. Design Tokens

> **Not in the prototype.** This is the planned production spec that used to sit in `02-tokens.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/02-tokens.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### 2.1 Colors

#### SCSS Variables

```scss
// Brand
$color-primary:        #1D3557;
$color-primary-hover:  #162840;
$color-primary-active: #0f1e30;
$color-accent:         #0073E6;
$color-accent-hover:   #005DC0;
$color-accent-subtle:  #EBF4FF;

// Semantic
$color-success:        #16A34A;
$color-success-subtle: #F0FDF4;
$color-info:           #0EA5E9;
$color-info-subtle:    #F0F9FF;
$color-warning:        #EABA1C;
$color-warning-subtle: #FFFBEB;
$color-danger:         #DC2626;
$color-danger-subtle:  #FEF2F2;
$color-disabled:       #CBD5E1;

// Text
$text-primary:   #24272D;
$text-secondary: #475569;
$text-tertiary:  #64748B;  // corrected v2.1 — was #94A3B8 (2.48:1, WCAG fail)
$text-inverse:   #FFFFFF;
$text-accent:    #0073E6;  // ACTIVE / selected state only — never for links
$text-link:      #3D55B8;  // links & clickable text — 6.6:1 on white, 6.3:1 on #F8FAFC
$text-link-hover:#2E4294;
$text-danger:    #DC2626;
$text-success:   #16A34A;
$text-warning:   #92600A;

// Neutral Scale
$neutral-0:   #FFFFFF;   $neutral-50:  #F8FAFC;  $neutral-100: #F1F5F9;
$neutral-200: #E2E8F0;   $neutral-300: #CBD5E1;  $neutral-400: #94A3B8;
$neutral-500: #64748B;   $neutral-600: #475569;  $neutral-700: #334155;
$neutral-800: #1E293B;   $neutral-900: #0F172A;  $neutral-950: #020617;

// Surface & Border
$surface-page:    #F8FAFC;
$surface-base:    #FFFFFF;
$surface-subtle:  #F1F5F9;
$border-default:  #E2E8F0;
$border-strong:   #CBD5E1;
```

#### globals.css — shadcn/ui OKLCH token convention

This is the authoritative token file. All values use OKLCH. Source hex values are kept as comments for design tool reference.

```css
:root {
  /* ── shadcn/ui Core Tokens ───────────────────────────────── */
  --background:             oklch(0.984 0.004 248.6);  /* #F8FAFC */
  --foreground:             oklch(0.272 0.012 264.4);  /* #24272D */

  --card:                   oklch(1.000 0.000 271.2);  /* #FFFFFF */
  --card-foreground:        oklch(0.272 0.012 264.4);

  --popover:                oklch(1.000 0.000 271.2);
  --popover-foreground:     oklch(0.272 0.012 264.4);

  --primary:                oklch(0.328 0.068 257.3);  /* #1D3557 */
  --primary-foreground:     oklch(1.000 0.000 271.2);  /* #FFFFFF */

  --secondary:              oklch(0.968 0.007 248.3);  /* #F1F5F9 */
  --secondary-foreground:   oklch(0.446 0.037 257.3);  /* #475569 */

  --muted:                  oklch(0.968 0.007 248.3);
  --muted-foreground:       oklch(0.554 0.041 257.4);  /* #64748B */

  --accent:                 oklch(0.569 0.195 256.1);  /* #0073E6 */
  --accent-foreground:      oklch(1.000 0.000 271.2);

  --destructive:            oklch(0.577 0.215 27.3);   /* #DC2626 */
  --destructive-foreground: oklch(1.000 0.000 271.2);

  --border:                 oklch(0.929 0.013 255.6);  /* #E2E8F0 */
  --input:                  oklch(0.929 0.013 255.6);
  --ring:                   oklch(0.569 0.195 256.1);  /* #0073E6 — focus rings */
  --radius:                 0.5rem;

  /* ── IMIN Extensions (no shadcn equivalent) ─────────────── */
  --success:                oklch(0.627 0.170 149.2);  /* #16A34A */
  --success-foreground:     oklch(1.000 0.000 271.2);
  --warning:                oklch(0.809 0.160 89.2);   /* #EABA1C */
  --warning-foreground:     oklch(0.328 0.068 257.3);  /* dark text for contrast */
  --info:                   oklch(0.685 0.148 237.3);  /* #0EA5E9 */
  --info-foreground:        oklch(1.000 0.000 271.2);

  /* Subtle fills — callouts, row highlights, badge backgrounds */
  --accent-subtle:          oklch(0.964 0.017 250);    /* #EBF4FF (corrected) */
  --success-subtle:         oklch(0.971 0.029 149.2);  /* #F0FDF4 */
  --warning-subtle:         oklch(0.987 0.030 89.2);   /* #FFFBEB */
  --destructive-subtle:     oklch(0.981 0.025 27.3);   /* #FEF2F2 */
  --info-subtle:            oklch(0.971 0.030 237.3);  /* #F0F9FF */

  /* Chart tokens — distinct categorical palette. Per §16.1 these never reuse
     brand/semantic colors; a series in --accent would read as interactive. */
  --chart-1: #3B82F6;  /* blue — distinct from --accent (#0073E6) */
  --chart-2: #10B981;  /* emerald */
  --chart-3: #F59E0B;  /* amber   */
  --chart-4: #EF4444;  /* red     */
  --chart-5: #8B5CF6;  /* purple  */

  /* Neutral scale — exposed as runtime CSS vars so components that need a raw
     neutral (tooltip surface, dividers) can use var(--neutral-*). Absolute. */
  --neutral-0:#FFFFFF; --neutral-50:#F8FAFC; --neutral-100:#F1F5F9; --neutral-200:#E2E8F0;
  --neutral-300:#CBD5E1; --neutral-400:#94A3B8; --neutral-500:#64748B; --neutral-600:#475569;
  --neutral-700:#334155; --neutral-800:#1E293B; --neutral-900:#0F172A; --neutral-950:#020617;
}

/* Dark mode — .dark class on <html>
   Matches Tailwind darkMode: "class" and shadcn/ui convention */
.dark {
  --background:             oklch(0.180 0.032 266.6);  /* #0B1120 */
  --foreground:             oklch(0.968 0.007 248.3);  /* #F1F5F9 */

  --card:                   oklch(0.279 0.037 260.0);  /* #1E293B */
  --card-foreground:        oklch(0.968 0.007 248.3);

  --popover:                oklch(0.279 0.037 260.0);
  --popover-foreground:     oklch(0.968 0.007 248.3);

  --primary:                oklch(0.809 0.096 251.8);  /* #93C5FD — 8.11:1 AAA */
  --primary-foreground:     oklch(0.208 0.040 265.8);  /* #0F172A — dark text  */

  --secondary:              oklch(0.334 0.044 257.9);  /* #28374D */
  --secondary-foreground:   oklch(0.711 0.035 256.8);  /* #94A3B8 */

  --muted:                  oklch(0.308 0.040 260.4);  /* #243044 */
  --muted-foreground:       oklch(0.554 0.041 257.4);

  --accent:                 oklch(0.714 0.143 254.6);  /* #60A5FA — 5.75:1 AA */
  --accent-foreground:      oklch(0.208 0.040 265.8);

  --destructive:            oklch(0.637 0.208 25.3);   /* #EF4444 */
  --destructive-foreground: oklch(1.000 0.000 271.2);

  --border:                 oklch(0.372 0.039 257.3);  /* #334155 */
  --input:                  oklch(0.372 0.039 257.3);
  --ring:                   oklch(0.714 0.143 254.6);  /* #60A5FA */

  /* IMIN extensions — dark */
  --success:            oklch(0.627 0.170 149.2);
  --success-foreground: oklch(1.000 0.000 271.2);
  --warning:            oklch(0.809 0.160 89.2);
  --warning-foreground: oklch(0.208 0.040 265.8);
  --info:               oklch(0.685 0.148 237.3);
  --info-foreground:    oklch(0.208 0.040 265.8);

  /* Subtle fills — low-opacity tints on dark surfaces */
  --accent-subtle:      rgba(0, 115, 230, 0.18);
  --success-subtle:     rgba(16, 185, 129, 0.14);
  --warning-subtle:     rgba(234, 186, 28, 0.14);
  --destructive-subtle: rgba(220, 38, 38, 0.14);
  --info-subtle:        rgba(14, 165, 233, 0.14);
}
```

**Tailwind config mapping** (`tailwind.config.ts`):

```ts
theme: {
  extend: {
    colors: {
      background:  'oklch(var(--background) / <alpha-value>)',
      foreground:  'oklch(var(--foreground) / <alpha-value>)',
      primary: {
        DEFAULT:    'oklch(var(--primary) / <alpha-value>)',
        foreground: 'oklch(var(--primary-foreground) / <alpha-value>)',
      },
      secondary: {
        DEFAULT:    'oklch(var(--secondary) / <alpha-value>)',
        foreground: 'oklch(var(--secondary-foreground) / <alpha-value>)',
      },
      muted: {
        DEFAULT:    'oklch(var(--muted) / <alpha-value>)',
        foreground: 'oklch(var(--muted-foreground) / <alpha-value>)',
      },
      accent: {
        DEFAULT:    'oklch(var(--accent) / <alpha-value>)',
        foreground: 'oklch(var(--accent-foreground) / <alpha-value>)',
      },
      destructive: {
        DEFAULT:    'oklch(var(--destructive) / <alpha-value>)',
        foreground: 'oklch(var(--destructive-foreground) / <alpha-value>)',
      },
      border:  'oklch(var(--border) / <alpha-value>)',
      input:   'oklch(var(--input) / <alpha-value>)',
      ring:    'oklch(var(--ring) / <alpha-value>)',
      card: {
        DEFAULT:    'oklch(var(--card) / <alpha-value>)',
        foreground: 'oklch(var(--card-foreground) / <alpha-value>)',
      },
      // IMIN extensions
      success: {
        DEFAULT:    'oklch(var(--success) / <alpha-value>)',
        foreground: 'oklch(var(--success-foreground) / <alpha-value>)',
      },
      warning: {
        DEFAULT:    'oklch(var(--warning) / <alpha-value>)',
        foreground: 'oklch(var(--warning-foreground) / <alpha-value>)',
      },
      info: {
        DEFAULT:    'oklch(var(--info) / <alpha-value>)',
        foreground: 'oklch(var(--info-foreground) / <alpha-value>)',
      },
    },
    borderRadius: {
      lg: 'var(--radius)',
      md: 'calc(var(--radius) - 2px)',
      sm: 'calc(var(--radius) - 4px)',
    },
  },
},
```

**Claude Rule:** Never use hex values in component code. Always reference a token — either the shadcn name via Tailwind class (`bg-primary`, `text-muted-foreground`) or via CSS custom property (`var(--primary)`, `var(--border)`).

### 2.2 Typography

```scss
$font-sans: 'Inter', system-ui, -apple-system, sans-serif;
$font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

#### Semantic Type Roles *(use in all new code)*

| Role | Class | Size | Weight | Line-height | Use |
|------|-------|------|--------|-------------|-----|
| Display | `.t-display` | 28px | 700 | 1.2 | Page H1 titles |
| Title | `.t-title` | 20px | 600 | 1.3 | Sections, panels, card headings |
| Body | `.t-body` | 14px | 400 | 1.6 | Default prose, **form labels** |
| Body Small | `.t-body-small` | 13px | 400 | 1.5 | Tables, supporting copy |
| Label | `.t-label` | 12px | 500 | 1.4 | Badges, metadata, timestamps |
| Caption | `.t-caption` | 11px | 400 | 1.4 | Helper text, footnotes |

**Form label rule:** Form labels always use `.t-body` (14px) — never `.t-label` (12px). Enterprise users spend their working lives in forms. 14px labels improve scannability and pass WCAG 1.4.4 at 200% zoom.

**Claude Rules for Typography:**
- New page-level markup always uses semantic role classes (`.t-*`)
- Size utilities (`.text-xl`, `.text-base`, etc.) are implementation internals — do not use in new page code
- Never go below `.t-caption` (11px) for any readable text — decorative use only below this size
- Letter-spacing for uppercase labels: add `.tracking-wide` alongside `.t-label`

#### Size utilities *(internal / legacy — do not use in new page markup)*

| Class | Size | Weight | Use |
|-------|------|--------|-----|
| `.text-hero`  | 58px | 800 | Hero headings only |
| `.text-4xl`   | 40px | 700 | Display headings |
| `.text-3xl`   | 32px | 700 | Page H1 |
| `.text-2xl`   | 24px | 600 | Section H2 |
| `.text-xl`    | 20px | 600 | Section H3 |
| `.text-lg`    | 16px | 400 | Body large |
| `.text-md`    | 15px | 400 | Body default |
| `.text-base`  | 14px | 400 | Body compact |
| `.text-sm`    | 13px | 400 | Supporting text |
| `.text-xs`    | 12px | 400 | Meta, captions |
| `.text-label` | 11px | 600 | Uppercase labels |
| `.text-mono`  | 13px | 400 | Code, tokens |

### 2.3 Spacing

```scss
$spacing: (0: 0, 1: 4px, 2: 8px, 3: 12px, 4: 16px,
           6: 24px, 8: 32px, 10: 40px, 12: 48px,
           14: 56px, 16: 64px, 18: 72px, 20: 80px, 24: 96px);
```

### 2.4 Border Radius

| SCSS Variable | Value | Class | Use |
|---------------|-------|-------|-----|
| `--radius-sm`  | 4px   | `.rounded-sm`  | Badges, sm buttons |
| `--radius-md`  | 6px   | `.rounded-md`  | Buttons, inputs |
| `--radius-lg`  | 9px   | `.rounded-lg`  | Avatars, logos |
| `--radius-xl`  | 12px  | `.rounded-xl`  | Cards, modals |
| `--radius-pill`| 9999px| `.rounded-full`| Chips, toggles |

### 2.5 Elevation

| SCSS Variable | Value | Class | Use |
|---------------|-------|-------|-----|
| `--shadow-sm`  | `0 1px 2px rgba(15,23,42,.04)` | `.shadow-sm` | Cards, inputs default |
| `--shadow-md`  | `0 4px 12px rgba(15,23,42,.07)` | `.shadow-md` | Hover, dropdowns |
| `--shadow-lg`  | `0 10px 24px rgba(15,23,42,.10)` | `.shadow-lg` | Modals, drawers |

### 2.6 Motion

```scss
$duration-fast: 120ms;
$duration-base: 180ms;
$duration-slow: 240ms;
$ease-out: cubic-bezier(0.0, 0.0, 0.2, 1);
```

```scss
// Required in all stylesheets:
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0.01ms !important; }
}
```

## Appendix B: Quick Token Reference

```scss
// Colors
$color-primary: #1D3557  $color-accent: #0073E6  $color-danger: #DC2626
$color-success: #16A34A  $color-warning: #EABA1C  $color-info: #0EA5E9
$text-primary: #24272D   $text-secondary: #475569  $text-tertiary: #64748B
$surface-base: #FFFFFF   $surface-page: #F8FAFC   $border-default: #E2E8F0

// Chart tokens — IMIN decision types
$chart-relevant-a: #10B981   $chart-relevant-b: #3B82F6
$chart-relevant-c: #8B5CF6   $chart-not-rel: #EF4444   $chart-no-dec: #94A3B8

// Chart tokens — categorical (in order of use)
$chart-cat-1: #3B82F6  $chart-cat-2: #10B981  $chart-cat-3: #F59E0B
$chart-cat-4: #EF4444  $chart-cat-5: #8B5CF6  $chart-cat-6: #EC4899

// Chart surface
$chart-axis-text: #64748B   $chart-tooltip-bg: #1E293B   $chart-grid-line: #F1F5F9

// Spacing (select)
4px · 8px · 12px · 16px · 24px · 32px · 40px · 48px · 64px

// Radius
sm:4px · md:6px · lg:9px · xl:12px · pill:9999px

// Shadow
sm: 0 1px 2px rgba(15,23,42,.04)
md: 0 4px 12px rgba(15,23,42,.07)
lg: 0 10px 24px rgba(15,23,42,.10)

// Motion
fast:120ms · base:180ms · slow:240ms · ease-out:cubic-bezier(0,0,0.2,1)
```
