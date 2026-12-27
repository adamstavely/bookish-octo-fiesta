## 9. Navigation

**IMIN top navigation — responsive (prototype, D-027).** The header collapses in two stages (D-027), least-used first. At 1280px and wider it shows the main pages inline (Explore, Tasks, Workspaces ▾, Metrics, Tools) plus Term base, Help and Feedback icons. Below 1280px the utility icons (Term base, Help, Feedback, Apps) fold into the hamburger menu, Ask Donovan becomes an icon-only button, and the hamburger appears. The main pages stay inline. Below 1024px the main pages fold away too. The hamburger button (`menu` icon, `aria-expanded`, `aria-controls="hdr-drawer"`) sits at the far left before the logo and opens a full-height slide-out panel from the left (`width: min(320px, 86vw)`, scrim behind). The panel lists Home, the main pages, Workspaces as an expandable group of enabled workspaces (+ a Labs link), then Term base, Help and tutorials, Submit feedback. Notifications and the avatar stay in the bar. The panel is `role="dialog" aria-modal="true"`, traps Tab, closes on Escape, scrim click, choosing an item, or widening past 1280px, and returns focus to the hamburger. The current page is marked with `aria-current="page"` and the accent left bar. Rows are at least 44px tall. The panel always lists every destination, so it reads the same at either stage.

### 9.1 Top nav item states

Nav items are `.navlink` buttons in header.jsx: 32px tall, `--text-base`, weight 500, `--secondary-foreground`. Hover fills with `--secondary`. The current page (`.navlink.active`) is accent text, weight 600, on white with a `--border` outline. Workspaces ▾ is active when any workspace is open; its chevron turns 180° while the panel is open.

### 9.2 Workspace switcher states

See §7.17. Items the role can't use are not rendered, never shown disabled.

### 9.3 Navigation Rules

**Role scoping:** Workspace items not available to the current role are not rendered (conditional rendering). They are never shown as disabled. A user should not see destinations they cannot access.

**Active state:** The nav item matching the current route always has `aria-current="page"` (for `<a>` elements) or `aria-current="true"` (for workspace dropdown items). This drives both the visual active state and screen reader announcement.

**Keyboard navigation:** Tab moves through nav items. Enter/Space activates. Workspace dropdown opens on Enter/Space, arrow keys navigate items, Escape closes and returns focus to the trigger.

### 9.4 In-page section jumps *(IMIN prototype standard, D-164)*

A section menu that jumps down the page (My profile, Preferences, My requests' "View all") calls `scrollToAnchor(el)` from shared.jsx and gives each section `scroll-margin-top: var(--anchor-top)`. The section title lands 20px below the privilege notice and header. A sticky section menu sits at `top: var(--anchor-top)`. Don't use a bare `scrollIntoView` for this: it lands under the header. Smooth scrolling turns off with reduced motion.

### 9.5 What's on this page

> **Page overview (D-152).** Every page has a "What's on this page" entry in `PO_PAGES` (page_overview.jsx): areas with a priority (p1 can't be understood or found without help · p2 useful · p3 nice to know), a target selector, a 1–3 word title and a ≤110-character description. Never call out the obvious (titles, greetings, breadcrumbs); point at one example or the working part, not a whole region. At most 5 per screen and callouts never overlap anything: one that can't fit is dropped (D-155). Opened from Help › What's on this page or ?; never auto-opens (first visit only pulses the Help button). When a page gains or renames a main area, update its overview.

---

*Planned production spec, not in the prototype: `design-system/future/09-navigation.md`.*
