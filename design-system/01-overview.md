# IMIN design system

**Version 2.4 · December 2026.** The prototype runs on React 18 (UMD) and plain CSS (`tokens.css` → `styles.css`), with shared components in `shared.jsx` and Inter as the only typeface. Developers will rebuild the product in Angular (D-014); for them, these pages say what to build and why, and the running prototype shows how it behaves.

## 1. Overview

### 1.1 Purpose

A single source of truth for all UI decisions. Every token, component, and pattern in this document is the final answer — not a suggestion. Claude and engineers reference this before generating or writing any interface code.

### 1.2 How to use it

- **Read `CLAUDE.md` first.** It holds the hard rules, type by role, and how to record a change. It's the first page of the in-app design system too.
- **Then open only what you need.** Each section is its own file in `design-system/`, and each component has one in `design-system/components/`. `DESIGN_SYSTEM.md` lists them in reading order.
- **Everything here describes the prototype as it runs.** If a page and the code disagree, the code wins until a decision is recorded (D-007). Blocks headed **IMIN prototype standard** are approved rules.
- **The planned production spec** (SCSS, BEM classes, shadcn/Tailwind, ECharts, the 12-column grid) lives in `design-system/future/`. None of it exists in the prototype, so don't copy its names into the code.
- **Live examples:** `style-guide.html` (avatar menu › Design system › Style guide). It renders the app's own styles and components, so it can't drift. Each style guide section links to its page here.
- **Why things are the way they are:** `ds-audit/DECISIONS.md`. The index at the top gives every decision's status.
- **Tokens as data:** `design-system/tokens.json`, generated from `tokens.css`.

### 1.3 Design principles

Seven principles that govern decisions the system doesn't explicitly answer. When a choice isn't covered by a rule, apply the nearest principle.

1. **Clarity over density.** Show less when in doubt. Every additional element competes for attention. The user's cognitive load is the real constraint.
2. **Consistency over novelty.** Use an existing pattern before inventing a new one. A familiar interaction is faster than a clever one.
3. **Accessibility by default.** WCAG AA is a floor, not a goal. Build for keyboard, screen reader, and high contrast from the start — retrofitting is always harder.
4. **One obvious action per context.** Every view has one primary action. If two actions feel equally important, one of them isn't the primary yet.
5. **Progressive disclosure.** Show what's needed now. Reveal complexity on demand. Never make the simple case harder to serve the advanced case.
6. **Every action has feedback.** The system always responds — loading, success, or error. Silent failures are not acceptable.
7. **Prevent errors before recovering from them.** Constrain inputs, confirm destructive actions, validate inline. Recovery is always more expensive than prevention.

### 1.4 Reading order

| Group | Sections |
|---|---|
| Foundations | §2 Design tokens · §3 Icons and feedback · §4 Layers · §5 Responsive behaviour |
| Choosing | §6 Choosing a component |
| Components | §7.0–§7.24 |
| Patterns | §8 Layout · §9 Navigation · §10 Loading, empty and error states · §11 Workspace patterns |
| Guidelines | §12 Accessibility · §13 Keyboard · §14 Zoom and reflow · §15 UI copy · §16 Data visualisation |
| Before handoff | §17 QA checklists |
| Not in the prototype | `future/`: utilities, theming, and the planned spec for each page |

### 1.5 Old section numbers (before v2.4)

Decisions up to D-165 use the old numbers.

| Old | New | | Old | New |
|---|---|---|---|---|
| §1 Overview | §1 | | §10 Rules and decision trees | §6 |
| §2 Tokens | §2 | | §11 Data visualisation | §16 |
| §3 Utility classes | `future/utilities.md` | | §12 Zoom and reflow | §14 |
| §4.x Components | §7.x | | §13 Keyboard | §13 |
| §5 Layout | §8 | | §14 UI copy | §15 |
| §5a Icons and feedback | §3 | | §15 Z-index | §4 |
| §6 Navigation | §9 | | §16 Responsive grid | §5 |
| §7 States | §10 | | §17 Tooltip | §7.24 |
| §8 Theming | `future/theming.md` | | §18 QA checklists | §17 |
| §9 Accessibility | §12 | | (new) Workspace patterns | §11 |

### 1.6 Changelog

> **v2.6 (Dec 2026, D-168):** §11 Workspace patterns rewritten as current-state guidance, organised by workspace, with each rule's decision in brackets. styles.css now uses tokens for every UI colour.
>
> **v2.5 (Dec 2026, D-167):** shared `Callout` added (§7.9) and the hand-built tinted notes replaced with it. §7.6 Stat cards merged into §7.22 and §7.18 Dropdown menu into §7.21; both numbers are retired.
>
> **v2.4 (Dec 2026, D-166):**
> - Sections regrouped and renumbered into a reading order: foundations, choosing, components, patterns, guidelines, QA. Tooltip joins the components.
> - Every page now describes only what exists in the prototype. About 240 class names, SCSS variables and markup samples that never existed moved to `future/`. Rules that still apply were kept, using the real names (`btn-primary`, `--primary`).
> - New prototype rules where the old ones described something else: callouts (not built), toast, filter bar, workspace switcher, states, responsive behaviour, radius, elevation, type by role and charts.
> - About 60 decision notes that had piled into the Dialogs page moved to where they belong, most into the new §11 Workspace patterns.
> - The style guide is grouped the same way and links each section to its page here.
>
> **v2.3 (Dec 2026, D-165):** split into one file per section and per component; `CLAUDE.md` added; rules matched to the code; every decision given a status; `tokens.json` added.
>
> **Changelog, v2.2 (Dec 2026):**
> - Inter-only typography and the type scale
> - Spacing tokens with half-steps
> - Colour tokens (hue aliases removed)
> - One shared Dialog
> - One meaning per icon, with workspace icons
> - Global tooltip and toast tones
> - Responsive navigation
> - Query builder
> - Categorical palette tokens (`--cat-*`)
> - Drawer variant of Dialog (`side="right"`)
> - Two-stage responsive header (1280 / 1024)
> - Popovers kept on screen
> - One shared Menu (§7.21)
> - Shared StatusPill, StatCard and DropZone (§7.22), and `.field-label`
> - Loading states: 300ms skeleton rule and shared skeletons (§7.12)
> - Popover (§7.23); EmptyState (§7.11); prototype blocks for avatars, page header, tabs, work queues, switch and settings rows
> - Profile as a role-based portfolio (§8.4a); prototype layer tokens; Ask Donovan button class
> - Triage workspace, round 1 (§8.4b)
> - Prototype spec blocks for buttons, badges, forms, cards and tables (§7.1–7.5)
> - Sass generated from tokens.css
> - Live style guide

---

*Planned production spec, not in the prototype: `design-system/future/01-overview.md`.*
