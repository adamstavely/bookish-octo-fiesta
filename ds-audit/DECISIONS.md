# IMIN design system — decision log

Owner: Tyler · Recorded 2026-12-07 · Artifact version `1796652016-fc95`

## Index

Every decision with its status. **Current** decisions are in force. **Amended** ones are in force except where a later decision changed part of them. **Superseded** ones are kept only for history: follow the decision that replaced them. The rules themselves live in `CLAUDE.md` and `design-system/`; this log says why.

| ID | Decision | Status |
|---|---|---|
| D-001 | Buttons, accent and links | Current |
| D-002 | Toggles use SegControl | Current |
| D-003 | Tooltips and avatars | Current |
| D-004 | Unread indicator and queue headers | Current |
| D-005 | Kebab menus | Current |
| D-006 | Typography and responsive header | Partly superseded by D-023 (fonts) and D-027 (header) |
| D-007 | The running code is the standard | Current |
| D-008 | Retire `components.css`; rebuild the style guide | Current |
| D-009 | Icon styles: keep both | Current |
| D-010 | Spacing tokens everywhere | Current |
| D-011 | Future-tech spec sections | Current |
| D-012 | Workspace icons | Current |
| D-013 | Handoff files | Current |
| D-014 | Spec first | Current |
| D-015 | Dialog sizes and outside click | Current |
| D-016 | Generic icons keep their main meaning | Current |
| D-017 | New colour tokens | Current |
| D-018 | Retire hue-named aliases | Current |
| D-019 | Sass is generated | Current |
| D-020 | 11px only for badges | Current |
| D-021 | Type migration rounding | Current |
| D-022 | Spacing half-steps | Current |
| D-023 | Inter everywhere (supersedes the font part of D-006) | Current |
| D-024 | Bold welcome line | Current |
| D-025 | Categorical palette | Current |
| D-026 | Drawers are Dialogs | Current |
| D-027 | Header collapses in two stages | Current |
| D-028 | Popovers stay on screen | Current |
| D-029 | One shared Menu | Current |
| D-030 | Field labels | Current |
| D-031 | Loading states | Current |
| D-032 | Transversion: translates automatically; the main action is a language request | Current |
| D-033 | Popover for quick actions inside dialogs | Current |
| D-034 | One button size | Current |
| D-035 | My profile is a role-based portfolio | Amended by D-163 |
| D-036 | Ask Donovan button is a class | Current |
| D-037 | Triage becomes the valuable → justify → package workflow (round 1) | Current |
| D-038 | Pills vs chips, and one queue layout | Current |
| D-039 | Pill or plain text | Current |
| D-040 | Packages have no review stages; when a queue row expands | Current |
| D-041 | Queue row actions end with a right arrow | Amended by D-043 |
| D-042 | Every action button has an icon | Current |
| D-043 | Right arrows go after the text; Assign uses the person icon | Current |
| D-044 | Pill text meets 4.5:1 | Current |
| D-045 | The workspace is "File Triage"; breadcrumbs name the page | Current |
| D-046 | Transversion actions move to a right rail | Current |
| D-047 | The language request is a five-step stepper | Current |
| D-048 | Prototype-only "Fill sample" in the request stepper | Current |
| D-049 | QC review: what are you sending? | Current |
| D-050 | Request details; RadioCards for every radio group | Current |
| D-051 | Team on file requests | Current |
| D-052 | IMIN DatePicker | Current |
| D-053 | LE queue: split requests are assigned by task | Current |
| D-054 | Translators see their own work; only managers claim | Current |
| D-055 | Transversion shows a sent request; the dashboard puts it on top | Current |
| D-056 | Request drawer, row menu and full request page (requester) | Current |
| D-057 | No Reviewer column in request lists | Current |
| D-058 | LE round 1: translator work and manager QC | Current |
| D-059 | Due and Priority on separate lines | Current |
| D-060 | No "Mark translation complete" on the request panel | Current |
| D-061 | LE round 2: more segment work and the translator's cards | Current |
| D-062 | LE round 3: translator tabs, your task first, two-row people picker, team member view | Current |
| D-063 | LE Archive: Completed · Cancelled · Stopped | Current |
| D-064 | Requester notifications | Current |
| D-065 | Tasks: one board per built workflow | Current |
| D-066 | Translators add leave on the Tasks calendar | Amended by D-160 |
| D-067 | File Triage package viewer, round 1 | Amended by D-077 |
| D-068 | Package viewer fixes: no page scroll, icon Back, tab overflow | Current |
| D-069 | Package viewer: files as formatted text, quote into reports or Ask Donovan | Current |
| D-070 | Icon-only Back buttons; foreign-language samples in the package viewer | Amended by D-146 |
| D-071 | File line shows language and versions, not folders | Current |
| D-072 | Spelling and house-style checker in package reports | Current |
| D-073 | Report Details: attachment count is an indicator; expanded row lists files and versions | Current |
| D-074 | No search in the package viewer's file picker | Current |
| D-075 | Folding tabs keep 12px padding | Current |
| D-076 | The package viewer's file pane collapses to a rail | Current |
| D-077 | Ask Donovan closed by default; Reading chip | Amended by D-078 |
| D-078 | Ask Donovan: open on packages, closed elsewhere by default | Current |
| D-079 | Dark selection toolbar and menu | Current |
| D-080 | Report Suggestions and Sources in a slide-up panel; dark suggestion popover | Current |
| D-081 | Straight blue underline; browser spellcheck off in reports | Current |
| D-082 | Adding to a report shows it | Current |
| D-083 | Report Details in the footer, active attachment, linked quotes | Current |
| D-084 | Edit package from the header; package-level classification | Current |
| D-085 | File picker field | Current |
| D-086 | Summary details, classification banner, footer legend | Current |
| D-087 | Findings and Actions: classification only; PM is a report description | Current |
| D-088 | Page titles use the room they have | Current |
| D-089 | Sourced text: yellow underline, fill on hover, switch the file on hover | Current |
| D-090 | Summary Subject on its own line, growing | Current |
| D-091 | Click quoted text in the file to open it in the report | Current |
| D-092 | Documents show full pages of text | Current |
| D-093 | Suggestion rows: actions below the text; Writing rules out of the sheet footer | Current |
| D-094 | Tasks board: ListSelect workflow picker; Language Exploitation card structure | Current |
| D-095 | Board cards: request ID, "2d" days, Details button, stacked split requests | Current |
| D-096 | Stack = the request, parts = who has them; spacing tokens everywhere; tighter board columns | Current |
| D-097 | Page width: centered vs full-width | Superseded by D-159 |
| D-098 | Package viewer file picker takes half the file row | Current |
| D-099 | Drafting tab in Ask Donovan (package viewer) | Current |
| D-100 | Drafting: the form and the drafts take turns | Current |
| D-101 | Drafts belong to numbered Summary paragraphs, grouped by version | Current |
| D-102 | Drafting: Format before Paragraph; choose the target, then send | Current |
| D-103 | Drafting: no paragraph picker on the draft | Current |
| D-104 | Key findings: one card each, linked to its passage, add some or all | Current |
| D-105 | Undo and redo in the report editor | Current |
| D-106 | Tasks workflow picker: no icon | Current |
| D-107 | Board card top row: type icon, then ID; "View full request" | Current |
| D-108 | Filters on the Tasks board; one shared FilterPopover | Current |
| D-109 | "Style guide" in the avatar menu; the modal says it isn't the design system | Superseded by D-121 |
| D-110 | Tasks header: coloured, clickable due counts with scope | Current |
| D-111 | Folder details: pick several topics or file types, then search | Current |
| D-112 | "Due soon" never includes overdue; demo shows 4 overdue; demo times stay current | Current |
| D-113 | Board: min column width, sideways scroll, icon-only Details on narrow cards | Current |
| D-114 | "Language Exploitation" is now "Language Support" | Current |
| D-115 | Every file shows its 10-character file ID | Current |
| D-116 | Knowledge Share: strength test and direction (in planning, not built) | Superseded by D-117 |
| D-117 | Knowledge Share, core build | Current |
| D-118 | Every SegControl folds instead of overflowing | Amended by D-119 and D-147 |
| D-119 | The fold rule applies to every button group | Current |
| D-120 | Narrow space: headers wrap, rows stack, tables never clip | Current |
| D-121 | Design system, style guide and decisions in one modal | Amended by D-122 and D-123 |
| D-122 | Design docs modal: tabs on their own row | Current |
| D-123 | Decisions log is repo-only | Current |
| D-124 | Design docs readable on phones | Current |
| D-125 | Tabs never move when you switch them | Current |
| D-126 | Translation editor: the file as it is, segment settings, side by side | Current |
| D-127 | The segment button says "Confirm" | Current |
| D-128 | Translator speed, batch 1: memory, repeats, pre-fill, resume, review | Current |
| D-129 | A confirmed segment shows "Confirmed", not a button | Current |
| D-130 | Translator speed, batch 2a: active term base and term requests | Current |
| D-131 | Translator speed, batch 2b: quality checks and shortcuts | Current |
| D-132 | Term base uses the standard page header | Current |
| D-133 | One term base, built for Language Support | Current |
| D-134 | Glossaries inside the term base | Current |
| D-135 | Supplied glossary versions; matter glossaries made automatically | Current |
| D-136 | Archiving a matter glossary | Current |
| D-137 | Safer promotion, quiet disagreement, plain names, even cards | Current |
| D-138 | Comparison: "By matter + table" vs cards on the Glossaries tab | Superseded by D-139 |
| D-139 | Glossary cards follow Explore › Folders; list view; favorites (replaces D-138) | Current |
| D-140 | Term base: back arrow, clearer requests, term in a side panel | Current |
| D-141 | One signal, one colour: priority is plain text | Current |
| D-142 | More demo requests in the term base | Current |
| D-143 | QC stages are violet, not amber | Current |
| D-144 | Every queue column sorts from its header | Current |
| D-145 | Results table: header filters and saved table views | Current |
| D-146 | Toolbar buttons are secondary buttons; back arrow only below the top level | Current |
| D-147 | Terms open beside the task; Explore browse toggle uses its room | Current |
| D-148 | Translation page: filter toggle cap, side rail and sheet, segment comments | Current |
| D-149 | Panel tabs: icons, no counts; work bar gives the filter toggle room first | Current |
| D-150 | Wider task panel on wide screens | Current |
| D-151 | Every panel is click-and-drag resizable | Current |
| D-152 | "What's on this page": a one-screen overview of every page | Amended by D-153, D-155, D-161 and D-162 |
| D-153 | Page overview readability; Help center placeholder | Current |
| D-154 | Language Support header: Language tools into ⋮; secondary actions fold | Current |
| D-155 | Page overview: never overlap; call out only what matters; scroll with the overlay | Current |
| D-156 | Content Explorer header: Search › Results; search chip is a search box; one Filters chip | Current |
| D-157 | Explore search field is fully rounded | Current |
| D-158 | Content Explorer search opens with a question | Current |
| D-159 | Page widths by page type, plus "Use full width" | Current |
| D-160 | Team calendar: people panel, agenda, out of office and holidays | Current |
| D-161 | Design system reader starts at the edge; first-visit tip stays under dialogs | Current |
| D-162 | The welcome modal is a Labs feature, off by default | Current |
| D-163 | My profile: standard header, identity card, Edit profile dialog; Preferences links back | Amended by D-167 |
| D-164 | In-page section jumps land below the header | Current |
| D-165 | Design system split into files; rules match the code; decision statuses; tokens.json | Amended by D-166 |
| D-166 | Design system regrouped and renumbered; prototype-only pages; planned spec in future/; style guide grouped and linked | Current |
| D-167 | Shared Callout; working hours removed from My profile; duplicate component pages merged | Current |
| D-168 | §11 rewritten as current-state guidance; every UI colour in styles.css is a token | Current |
| D-169 | Content Explorer: Extract view | Superseded by D-172 |
| D-170 | Content Explorer: Graph view | Amended by D-173 |
| D-171 | AI answers: one rich conversation page | Proposed |
| D-172 | Content Explorer: Extract folded into Table | Amended by D-174 |
| D-173 | Explorer: start page, one search in three views, and a preference | Proposed |
| D-174 | Results table: the table view sets the row size | Proposed |

---

### D-001 — Buttons, accent and links
Status: Approved (standing rule)
Rule: Primary buttons are navy (`--primary`). Accent `#0073E6` is for active/selected state only. Links use `--link`.

### D-002 — Toggles use SegControl
Status: Approved (standing rule)
Rule: All toggles use `SegControl`. Details-panel tabs use `SegControl tabs fill iconOnly="auto"`.

### D-003 — Tooltips and avatars
Status: Approved (standing rule)
Rule: Global dark tooltip (`--foreground` background, white text). Avatars are grey except the current user's; names show as "First L.".

### D-004 — Unread indicator and queue headers
Status: Approved (standing rule)
Rule: Unread is a red dot with no number. Queue and table headers have no background.

### D-005 — Kebab menus
Status: Approved (standing rule)
Rule: "More actions" menus use the vertical-dots icon.

### D-006 — Typography and responsive header
Status: **Partly superseded by D-023 (fonts) and D-027 (header).** Approved (2026-12-07)
Rule: Inter for UI; Bricolage Grotesque for page, section and welcome titles. Type scale 12/13/14/16/20/24/32, weights 400/500/600, sentence-case labels. Below 1200px, the nav folds into a left hamburger drawer.

### D-007 — The running code is the standard
Status: Approved (2026-12-07)
Rule: `tokens.css` + `styles.css` + `shared.jsx` define the standard. `tokens.css` owns all tokens. `_design-system.scss` is generated from `tokens.css` or marked unmaintained; it is never hand-synced.
Related: DS-001–004, DS-011

### D-008 — Retire `components.css`; rebuild the style guide
Status: Approved (2026-12-07)
Rule: Archive `components.css` (a note, not deletion until confirmed). Rebuild `style-guide.html` examples on the real classes and components.
Related: DS-011, DS-024

### D-009 — Icon styles: keep both
Status: Approved (2026-12-07)
Rule: Stroke and filled (MDI) icons are both allowed, with documented rules for when to use each (DESIGN_SYSTEM.md §5a). New icon names use snake_case; existing kebab-case MDI names stay.
Related: DS-022 (changes from "replace" to "document")

### D-010 — Spacing tokens everywhere
Status: Approved (2026-12-07)
Rule: All padding, margins and gaps use `--space-*` tokens, in shared components and screens alike.
Related: DS-005 (scope: all files; Complexity L)

### D-011 — Future-tech spec sections
Status: Approved (2026-12-07)
Rule: Keep the shadcn, Tailwind, OKLCH and dark-mode sections, labelled "Future build — not in the prototype".

### D-012 — Workspace icons
Status: Approved (2026-12-07)
Rule: Each workspace gets a unique icon that is used for nothing else. This is done in the first icon batch.
Related: DS-013

### D-013 — Handoff files
Status: Approved (2026-12-07)
Rule: Archive `handoff_components.jsx` and `handoff_doc.jsx`: out of audit scope, with a note, not deleted.
Related: DS-023

### D-014 — Spec first
Status: Approved (2026-12-07)
Rule: Fix docs and tokens first, then migrate the most-used screens. Devs will rebuild in Angular.

---
## Remediation log
### Batch 1 — 2026-12-07 (authorized by Tyler: "go")
Resolved: DS-006, DS-010, DS-012, DS-014, DS-019, DS-020; DS-013 partly (workspace identities + Term base; action icons `sync`/`route`/`columns`/`layers`/`history`/`grid`/`files` still open).
Also: the search results layout toggle now uses SegControl (part of DS-018).

### D-015 — Dialog sizes and outside click
Status: Approved (2026-12-07)
Rule: Dialog sizes are sm 440 · md 600 · lg 880 · full. Clicking outside closes a dialog only while nothing has been typed in it. Every centered modal uses the shared `Dialog`.

### D-016 — Generic icons keep their main meaning
Status: Approved (2026-12-07)
Rule: Each generic icon keeps one main meaning; other uses get purpose-specific icons.
- `sync`: resume / re-run
- `route`: delegate / route work
- `columns`: board view
- `layers`: all or grouped items
- `history`: past activity / timeline
- `grid`: dashboard / overview
- `files`: several files
- `bulb`: idea / research
New icons: `transversion`, `autonomous`, `split`, `copy`, `sheet`, `layout`. Other replacements use existing icons: `link`, `undo`, `clock`, `archive`, `chart`, `flag`, `phone`, `calendar`, `translate`, `globe`, `database`, `check_circle`, `shield_check`.

### Batch 2 — 2026-12-07 (authorized by Tyler: "continue")
Resolved: DS-013 (remaining action icons); DS-015 for centered modals; DS-008 partly (z-index tokens added, used by Dialog and the toast).
Dialogs migrated (15 shells, 18 dialogs):
- TBModal, plus New term and New glossary
- Info, Team workload, New subscription, Create task
- Code document, Valuable, Remove-valuable confirm
- New language request, Feedback, Transversion
- New request and Start an agent (via ModalShell)
- Attach evidence, Chain of custody, Style guide
Open: side drawers sharing the Dialog's focus handling; the command palette (Labs) still uses its own overlay.

### D-017 — New colour tokens
Status: Approved (2026-12-07)
Rule: Add `--brand-gold`, `--success-foreground`, `--destructive-hover`, `--purple`/`--purple-subtle`, `--seg-track` and `--warning-tint`.

### D-018 — Retire hue-named aliases
Status: Approved (2026-12-07)
Rule: Replace every use with the semantic token, then delete the alias.

### D-019 — Sass is generated
Status: Approved (2026-12-07)
Rule: `_design-system.scss` token variables are generated from `tokens.css` by `ds-audit/sync_scss.py`.

### D-020 — 11px only for badges
Status: Approved (2026-12-07)
Rule: The type scale minimum is 12px, except `--text-2xs` (11/14), which is used only inside badges and counters.

### Batch 3 — 2026-12-07 (authorized by Tyler: "continue")
Resolved:
- DS-002 (192 alias uses replaced; aliases deleted)
- DS-003 (new tokens)
- DS-004 (Sass regenerated: 174 variables, 59 hand-written duplicates removed; shadows and fonts now match)
- DS-001 mostly: 1,175 hex literals now `var(--token)`; 79 alpha concatenations moved to `withAlpha()`

Still literal:
- white (#fff, allowed)
- onboarding.js / onboarding-tours.js (vanilla, uses hex-keyed lookups)
- the archived handoff files
- about 245 palette colours with no token (agent and category hues such as #E1574F, #0E7C9E, #C2410C)

### D-021 — Type migration rounding
Status: Approved (2026-12-07)
Rule: Hand-set sizes round to the nearest scale step:
- 11.5→12, 12.5→13, 13.5→14, 14.5→14
- 15–17→16, 18–21→20, 22–27→24, 28+→32
- Below 12 → 12, except badges and counters, which go to `--text-2xs` 11

### D-022 — Spacing half-steps
Status: Approved (2026-12-07)
Rule: Add spacing tokens for 2, 6, 10, 14 and 20px alongside the 4/8 scale. Other values snap to the nearest step.

### Checkpoint — 2026-12-07
Owner clicks through Batches 1–3 before Batch 4 (type) starts.

### D-023 — Inter everywhere (supersedes the font part of D-006)
Status: Approved (2026-12-07)
Rule: Inter is the only typeface. Titles are set apart by weight 600 and tracking −0.02em: page titles, section and card titles, dialog titles and the welcome line. `--font-display` = `--font-sans`. The Tweaks title-font switcher stays as a preview tool only (Inter is the default; Bricolage Grotesque, Plus Jakarta Sans and Source Serif 4 are alternates).

### D-024 — Bold welcome line
Status: Approved (2026-12-07)
Rule: The dashboard welcome line / hero (`.t-hero`) uses `--weight-bold` 700 with tracking −0.025em. It is the only 700 in the type system.

### Batch 4 — 2026-12-07 (authorized by Tyler: "Batch 4: type scale")
Resolved: DS-007, mostly.
- 1,513 hand-set font sizes in screens now use `var(--text-*)`, rounded per D-021. Badges and counters use `--text-2xs` (11); everything else is at least 12.
- 31 font sizes in styles.css now use tokens.
- 886 font weights moved onto the 400/500/600 tokens (450→400, 550→500, 650/700/800→600). The welcome line stays at 700 (D-024).
- 48 small uppercase, letter-spaced labels changed to sentence case.
Left as is:
- 16 avatar initials and labels inside tight boxes (30px or less), which keep their size so they fit
- sizes above 34px (big numerals)
- onboarding scripts, archived handoff files and the Tweaks host panel

### Batch 5 — 2026-12-07 (authorized by Tyler: "move forward with batch 5")
Resolved: DS-005.
- Added `--space-0-5` 2, `--space-1-5` 6, `--space-2-5` 10, `--space-3-5` 14 and `--space-5` 20.
- 3,618 padding, margin and gap values across 47 files plus styles.css now use `var(--space-*)`, snapped to the nearest step.
- Most common snaps: 9→10 (212), 11→12 (204), 7→8 (149), 18→20 (148), 5→6 (139), 13→14 (125), 3→4 (101), 22→24 (89).
- Page gutters go from 28px to 32px. A few large section paddings moved further: 56/60/72→64 and 80→96.
Left literal: 0, 1px, negative margins, %/vh/auto/calc, and the files left out of the earlier batches.

### Documentation update — 2026-12-07 (authorized by Tyler: "proceed")
Resolved: DS-011, DS-024; D-008, D-011 and D-013 carried out.
- `style-guide.html` was rebuilt as a live guide. It loads styles.css, icons.jsx, shared.jsx, labs.jsx and querybuilder.jsx, and renders the real components: colours read live from tokens, the type and spacing scales, radius/elevation/layers, the icon meanings plus the full icon set, buttons, form controls, SegControl variants, badges, avatars, cards and list rows, the page header, Dialog demos, toast tones, tooltip, navigation and the Query builder.
- The old guide is archived as `ds-audit/style-guide-legacy.html`.
- `DESIGN_SYSTEM.md` is now v2.2, with a "how to read" note and changelog. The Framework, Utility classes and Theming sections are labelled *Future build*.
- `components.css` has a RETIRED header; `ds-audit/ARCHIVE.md` lists the archived files.
Next: a parity check against this baseline.

### Parity check — 2026-12-07
Report: `ds-audit/PARITY-2026-12-07.md`.
- 0 Critical / 0 High open.
- Open Medium: DS-016, DS-017, DS-021, DS-026 (drawers) and DS-027 (spec component sections).
- Decision needed for DS-028: a categorical palette for agent and category colours.

### D-025 — Categorical palette
Status: Approved (2026-12-07, Tyler: "Categorical palette tokens")
Rule: Agent, category, request-type and chart colours use `--cat-{red,orange,amber,green,teal,blue,violet,pink}` with a matching `-subtle` tint. Text in red, amber or green uses the `-fg` variant. Status meaning keeps the status tokens. Slate literals map to `--neutral-*`.

### D-026 — Drawers are Dialogs
Status: Approved (2026-12-07, Tyler: "Drawers on Dialog")
Rule: Side panels use `<Dialog side="right" size={width}>`: full height, `--z-drawer`, lighter scrim, the same focus, Escape and outside-click rules as dialogs. The left navigation menu keeps its own shell.

### D-027 — Header collapses in two stages
Status: Approved (2026-12-07, Tyler: "Icons <1280, nav <1024"; utilities go in the hamburger menu)
Rule: Below 1280px Term base, Help and Feedback leave the bar and the hamburger appears. Below 1024px the main pages leave too. The menu always lists every destination.

### Batch 6 — 2026-12-07
Resolved: DS-026, DS-028.
- Added 8 categorical hues with tints, plus 3 text-safe `-fg` variants (tokens.css; Sass regenerated).
- 110 colour literals now use tokens: exact palette values, 24 near-duplicates snapped to the nearest hue, #C58A1E → `--brand-gold`, and 9 slate values → `--neutral-*`.
- Two missed alpha concatenations in termbase.jsx now use withAlpha.
- 8 side drawers now use `Dialog side="right"`: Task details, Ask AI, Folder details, Collection details, Search preview, Tool details, the language request workspace and LeDrawer. Their own Escape handlers are gone, and focus trap and return now come from Dialog. Old z-index values (200–420) now all use `--z-drawer`.
- Header breakpoints updated per D-027.
Still open: DS-029 (new). Some badges still set red, amber or green palette text on its tint; move them to the `-fg` variants when each screen is touched. About 145 one-off literals remain (illustrations, logo gradient stops, deep accent shades).

### D-028 — Popovers stay on screen
Status: Approved (2026-12-07, Tyler: "The popups need to stay within the screen")
Rule: Every dropdown, menu, popover and hover card stays 8px inside the viewport. A global helper in shared.jsx watches `.pop`, `[role=menu]`, `[role=listbox]` and `[data-keep-in-view]`. It shifts each one sideways first, then caps its size and makes it scroll if it is still too big. It checks again when the window or the popover resizes. New popovers get this automatically if they use `.pop` or a menu/listbox role. Wide menus also set `width: min(Npx, calc(100vw - 16px))`.

### D-029 — One shared Menu
Status: Approved (2026-12-07, Tyler's choices: action and choice menus; built new; full ARIA keyboard; icon, check/radio, groups and separators; descriptions optional)
Rule: Every dropdown of actions or choices uses `Menu` from shared.jsx (DESIGN_SYSTEM.md §4.21). The Workspaces mega-menu, rich popovers (translation version pickers, notifications) and native selects are separate patterns.

### Batch 7 — 2026-12-07
Resolved: DS-017.
- New `Menu` in shared.jsx and `.menu*` styles in styles.css, plus a new `--z-popover` 500 token (above dialogs, drawers and the nav, below toasts).
- 8 menus migrated: account (avatar), LE row options, Request actions and Language tools (`LeMenu` is now a thin adapter), Results options, Flags, Device actions, Transversion "Convert to".
- Gains: every menu now has the full keyboard pattern, focus returns to its button, it flips above near the bottom of the screen, opens above dialogs, and uses consistent danger styling.
- Small behaviour changes:
  - Bulk mode is now a checkbox item and keeps the menu open.
  - The "Viewing as" role tiles are now standard radio items with an icon and description.
- Style guide: new Menu section with three live examples.
Not changed: `RxVersionMenu` (a popover with stars and actions inside), the Tasks workflow `<select>`, and three placeholder "More actions" buttons (profile, topics, entity profile) that don't open anything yet.

### Batch 8 — 2026-12-07 (Tyler: "Spec blocks (DS-027)"; "Give them real menus")
Resolved: DS-027.
- DESIGN_SYSTEM.md now has IMIN prototype standard blocks for §4.1 Buttons, §4.2 Badges (`.badge` / `.st` / `.chip`), §4.3 Forms, §4.4 Cards and §4.5 Tables, each tied to the real classes in styles.css. §4.18 now points to the shared Menu.
- Found while writing them, and fixed: `.btn` had no disabled style. `.btn:disabled` now drops to 45% opacity with a not-allowed cursor.
- Four placeholder ⋮ buttons now open real Menus:
  - Person profile: copy link, watch, add to workspace, export contact card, history
  - Topic: copy link, watch, share, export items, edit lens
  - Subject dossier: copy link, watch, add to package, export PDF, history
  - Task drawer: duplicate, move, watch, delete
- The task drawer's link button now copies the link.
New: DS-030 (Low). Form labels are inline styles in three different colours; add a `.field-label` class.

### D-030 — Field labels
Status: Approved (2026-12-07, Tyler: "Secondary grey")
Rule: Form labels use `.field-label`: 12px, weight 600, `--secondary-foreground`, 8px above the field.

### Batch 9 — 2026-12-07 (Tyler: "Shared components (DS-016)")
Resolved: DS-016, DS-030.
- New in shared.jsx: `StatusPill` (generalised: domain maps, `dot` / `label` variants, `sm`, `ring`), `StatCard` and `DropZone`. Their styles are in styles.css, and they are documented in DESIGN_SYSTEM.md §4.22 and the style guide.
- Stat cards: DevStat, FbStat, DossierStat, MyProfileStat and ProfileStat now render `StatCard`. Clickable ones are real buttons, so they now work from the keyboard. `LeStatCard` stays separate: it's an expanding list card, not a stat.
- Pills: RunStatusPill, RxStatus, TrPill, LabStatusPill, LePill and StatusChip now render `StatusPill`. This also drops two half-pixel font sizes (10.5 and 11.5).
- Drop zones: New request, Feedback, Upload and Transversion now use `DropZone`.
  - Drag highlighting no longer flickers over child elements.
  - The Upload zone is now keyboard-accessible.
  - The old `.fb-drop` styles are removed.
- Labels: `.field-label` added. 43 labels moved onto it, so their 12px labels now share one colour. Labels at other sizes, checkbox rows and visually hidden labels were left as they are.

### D-031 — Loading states
Status: Approved (2026-12-07, Tyler: "Loading states", "Show after 300ms")
Rule: A loading content area holds its space, then shows a content-shaped skeleton once loading passes 300ms. Spinners are for actions only. Screen readers hear "Loading …" through `aria-busy` and a status message. The prototype simulates load time (Tweaks: Off, 0.8s or 2.5s; default 0.8s).

### Batch 10 — 2026-12-07
Resolved: DS-021.
- New in shared.jsx: `usePhase`, `Loading`, `Skel`, `SkeletonText`, `SkeletonRows`, `SkeletonCards`, `SkeletonDoc` and `Spinner`. Styles: `.skel` (sheen, off with reduced motion), `.skel-row`, `.spinner`.
- Applied to:
  - search results (on any query or filter change; the skeleton matches the card, grid or list view)
  - the file viewer (on each new file)
  - the dashboard My tasks card
  - the AI Search answer (now uses the shared skeleton)
  - Donovan and Transversion "thinking" (now a spinner with a status message)
  - Transversion steps and translation-version generation (Spinner replaces `.tv-spin` markup)
- Tweaks: a new "Load time" setting.
- Separately, per Tyler: the dashboard summary line stays on one line (wraps only at 760px and below).

### D-032 — Transversion: translates automatically; the main action is a language request
Status: Approved (2026-12-07, Tyler: "Tools shouldn't need a convert button… the main button should be to create a language request… Translation or QC review")
Rule:
- Transversion has no Convert button. Uploading a file starts the formatted machine translation, and changing From or To translates again.
- The primary action is **Create language request**, available once the machine translation is ready. It opens the request dialog limited to **QC review** (the default: a linguist checks the machine translation is correct) or **Translation** (a linguist translates from scratch).
- A QC request shows the machine translation to check and carries it with the request.
- Formatted, Summary and Plain text remain as a small version switch on the "Machine translation" pane. I added this so those versions weren't lost.
- `SendToTranslatorModal` gains `types` (limit and order the kinds) and `source.mt` / `source.mtTo`.
- Update (Tyler): the request dialog opened from Transversion is titled "Create language request" with a one-line description. The body shows:
  - request type
  - the **file** (name, type, size, and "machine translation attached" for QC)
  - source language and "Into"
  - priority
  - **Requestor notes**
  The large Original and Machine translation text blocks are gone, though the machine translation still goes with a QC request.
- Update (Tyler): in Transversion, the Original and Machine translation panes each have a collapse button in their header. A collapsed pane becomes a side rail you can click to expand it. Opening Ask Donovan collapses the Original pane; closing Donovan restores it to how it was. A new file resets both panes to open.
- Update (Tyler): Transversion makes the Formatted, Summary and Plain text versions in one pass, so switching between them is instant with no loader. The version switch now sits at the left of the pane header, followed by the target-language badge; the "Machine translation" heading is removed (screen readers still get the name). The Summary tab shows key points, people and organisations, and amounts and dates. The Plain text tab shows the translation as continuous text without the page layout.

### D-033 — Popover for quick actions inside dialogs
Status: Approved (2026-12-07). Tyler asked whether a dialog on a dialog is poor UX. Yes, for quick actions, so Share is a popover instead.
Rule: Quick, few-field actions tied to a button use `Popover` (non-modal, anchored, Escape and outside click close it). Full forms with their own submit stay `Dialog`s. See DESIGN_SYSTEM.md §4.23.

### Transversion: audio/video, Share, header — 2026-12-07 (Tyler's choices: keep actions in header; player + transcript; QC, Transcription, Translation)
- Audio (MP3, WAV, M4A, OGG, AAC, FLAC) and video (MP4, MOV, WEBM, MKV, AVI) are accepted, up to 500 MB.
- The Original pane shows a player (the real file, or a simulated bar for the sample) and the timestamped transcript in the source language. The playing line is highlighted, and clicking a line jumps there.
- The Formatted tab shows the translated transcript with speakers and timestamps. Summary and Plain text work as for documents. There is a new sample phone call.
- Language requests for media offer QC review (machine transcript and translation, the default), Transcription and Translation.
- Header actions, all in one row: Ask Donovan, Share, Export PDF, and Create language request (primary). Create language request moved up from the toolbar row.
- Share is a popover: people, what to include (original, machine translation, summary), an optional note, Copy link, and Share.
- The dashboard Requests Queue now lists the language requests you create (New request, search results, Transversion), newest first, then the existing requests. Language requests show as "Unassigned" until a linguist picks them up.
- Update (Tyler, D-027): below 1280px, Apps also moves into the hamburger menu, and the top bar's Ask Donovan becomes an icon-only button (its name stays for screen readers). Inside Transversion it keeps its label.

### Parity check #2 — 2026-12-08 (Tyler: "Re-run parity check")
Report: `ds-audit/PARITY-2026-12-08.md`.
- No Critical, High or Medium findings are open.
- Inventory: 85% in the guide, 73% with spec blocks.
- Colours equal to a token: 0. Type: 97%. Spacing: ~99%. Behavioral: 100% of 97 checks.
- Fixed in this pass: an unnamed trash icon button in agents_run.jsx.
- New Low findings: DS-031 to DS-035.

### Batch 11 — 2026-12-08 (Tyler: "proceed")
Resolved: DS-031, DS-032. Inventory is now 26/26 in the live guide and 26/26 with prototype spec blocks.
- New `EmptyState` in shared.jsx (`md` and `sm` sizes, `role="status"`) with `.empty*` styles. Six empty states now use it: search results, search categories, work queues, the dashboard task card, translation queue groups and the LE archive. About 20 older inline ones remain; move them when each screen is touched.
- Style guide: new sections for Tables & queue rows, Empty states and Settings rows. The Navigation note now mentions Apps and the icon-only Ask Donovan below 1280px.
- DESIGN_SYSTEM.md: new prototype blocks for:
  - §4.2a Avatars, §4.8 Page Header, §4.11 Empty States, §4.13 Tabs, §4.16 work queues, §4.19 Switch, §5.4 Settings rows
  - pointers in §4.6 (StatCard) and §4.15 (ScopeTabs and LeSeg are look-alikes, see DS-018)
- §4.21–4.23 moved back under §4, before §5 Layout Patterns, and put in order.

### D-034 — One button size
Status: Approved (2026-12-08, Tyler: "default button size for just about all buttons should be 32px height, 14px font, padding 0 12px"; exceptions: "Only icon buttons in dense rows")
Rule: Every button uses the default size: 32px tall, 14px text, `padding: 0 12px`. `.btn-sm` (26px) is only for icon-only buttons inside dense rows.
Change:
- 183 text buttons and 35 icon buttons (dialog closes, panel headers, toolbars) moved from 26px to 32px. 24 icon buttons in dense rows stay small.
- Three inline `height:26` overrides and one `height:30` override were removed.
Also (Tyler): on the dashboard Requests Queue, "View all" now sits to the right of "New request" and uses the same `arrow_right` icon as "Open Explore" and "Manage".

### D-035 — My profile is a role-based portfolio
Status: **Amended by D-163.** Approved (2026-12-08). Tyler: "should be role based… all notifications… archive of all completed work… Think of it as their portfolio… personal metrics and archive". Choices: left section menu; output, quality and trend metrics; everything finished, filterable; keep both the account cards and My work.
Rule: see DESIGN_SYSTEM.md §5.4a. The data lives in the new `portfolio.jsx`, and the page follows the "Viewing as" role.

### D-036 — Ask Donovan button is a class
Status: Approved (2026-12-08, Tyler: batch choice "Ask Donovan + command palette")
Rule: `.ask-donovan` (with `--open` and `--resp`) and the `--brand-ring` gradient token replace the inline styles.

### Batch 12 — 2026-12-08 (not pushed yet, per Tyler)
Resolved: DS-018, DS-025, DS-029, DS-033, DS-034, DS-035. Most empty states have moved onto EmptyState.
- **Type:** badge-type sizes (10–11.5px) now use `--text-2xs`; text sizes (12–14.5px) now use the scale. Exempt: avatar initials (they scale with the avatar), the zoom-scaled document view, the handwriting illustration, and the small counters on icon tiles.
- **Layers:**
  - The version picker now uses `--z-popover`, the person card the new `--z-hovercard`, the tooltip `--z-tooltip`, and the nav menu `--z-nav`.
  - The command palette is now a `Dialog`, as a combobox with a listbox and `aria-activedescendant`.
- **Contrast:** the clearance "High" priority label, the agents "Needs your approval" label and the Tasks "Brief review" label now use the `-fg` text colours.
- **Toggles:** ScopeTabs, LeSeg, TBSeg and the Ask AI tabs now use `SegControl`. `.tb-seg` and `.seg-tab` are deleted.
- **Empty states:** 15 more moved onto `EmptyState`. Five illustrated ones stay custom.
- **Ask Donovan:** now a class, with the `--brand-ring` token.
- **Profile:** rebuilt as the portfolio (D-035).
Still open: DS-009 (unused tokens), held until dark mode is decided.

### D-037 — Triage becomes the valuable → justify → package workflow (round 1)
Status: Approved (2026-12-08). Tyler: "Time to update the Triage workspace", with the File Finder Review write-up and four screenshots as a guide, not a spec.
Choices:
- Replace the coding workbench (`review.jsx` archived).
- Roles from "Viewing as": Investigator authors, Operations Lead reviews.
- Round 1 covers files end to end plus the package list; the package workspace comes in round 2.
- Entry from the existing file viewer.
- Keep status labels as written.
- Keep the Files and Packages views, with links between them.
- Activity cards open a list.
- Use IMIN's file viewer on the justification page.
- Turn on Types B and C (auto-approved).
- Merge the reasons lists to 12 (IMIN's 10 plus Regulatory relevance and Unique or irreplaceable).
Design-system calls (where IMIN differs from the screenshots):
- Navy primary, used once per page. Row actions are secondary or ghost buttons.
- Status colours come from the categorical palette.
- The real package-created dates replace the prototype's "86452304y ago" bug.
- Rework notes use the orange tint.

### D-038 — Pills vs chips, and one queue layout
Status: Approved (2026-12-08). Tyler: "In IMIN pills should be static and fully rounded with no interactivity… Reserve the 6px border semi rounded corner chips for button toggles and interactive elements. Neither of them should use icons." and "The reusable queue design should follow the one used in Language Exploitation."
Choices (asked in chat):
- Status dots go too: pills are text only.
- Apply app-wide and record it in the design system.
- Assumed (not answered): one shared `Queue` component (queue.jsx) that LE and Triage both use; Triage file columns File, Type, Added, Status, plus Author for Operations Leads.
- Add to package is the row action only on Ready rows.
- Rework notes stay in the row, cut off after two lines.
- Groups list their files as plain text.
Changes:
- `.pill` is the one pill class: 999px, deep text on a faint tint, 1px border at 20% of the text colour. `.badge` and `.st` became aliases, and all 137 uses were renamed to `.pill`. Icons and dots inside pills were removed (about 30 places). Inline heights and font sizes were removed, so pills come in two sizes: 22px, and 20px with `.pill--sm`.
- `StatusPill` renders `.pill` only. LE's hand-built status pill now uses it.
- `.chip` has 6px corners. Its selected state is accent (subtle fill, accent border and text), not navy. Toggle buttons that were styled as badges (LE team languages, Explore "Notify me by", workspace tags) are now chips. Icons in chips were removed. The removable × (`.chip__x`) is the one control a chip may hold. `.tg-chip` is deleted.
- The workspace "Filters" dropdown trigger is now a secondary button, since it opens a panel.
- The trend delta in `StatCard` is `.delta`, not a pill.
- `Queue`, `QueueToolbar`, `QueueTitle`, `QueueTile` and `QueueDate` in queue.jsx. LE's queue moved onto it without visible change. Triage's files, packages and archive moved off `.tbl`.
- Row cards may carry one navy primary each (one per card), matching LE.
Confirmed later the same day (Tyler):
- "Chips are interactive, so yes they can have an x." The remove × (`.chip__x`) is allowed.
- "Cards with tables are different than Queues, so they can remain a separate component." The dashboard `WorkQueue` stays a table in a card.

### D-039 — Pill or plain text
Status: Approved (2026-12-08). Tyler: "how we determine what gets put in a pill vs just text… Type shouldn't get a pill, status should."
Choices (asked in chat):
- The rule as proposed: a pill marks a state, meaning something that changes as the work moves and changes what you do next. Anything describing what the item is stays text.
- Urgent attribute values use coloured text at medium weight, not semibold and not a pill.
- Apply app-wide.
Changes:
- New `.attr`, `.attr--sm` and `.attr--tone` classes in styles.css.
- About 65 attribute pills became text. These cover:
  - Type columns: Triage, the requests tables, Portfolio and the dashboard.
  - File kinds, languages (`TrLang` and Transversion), tags (`Tag`), reasons and flags in the file viewer.
  - Termbase kinds, register, region and related terms.
  - Entity kinds, roles and sources.
  - Knowledge tags, briefing sections, the agents' autonomy mode, 1st- or 3rd-party labels, the AI-generated label, and IDs.
- Scale values became toned text:
  - Priority (`TrPriority` replaces `TrPill` with `TR_PRIORITY`; Routine stays plain).
  - Risk (`RiskBadge`), classification (`ClsTag`), finding severity, feedback verdicts, password strength, changelog type and the Urgent label on memos.
- Removable query tokens and the search-term token are now chips with `.chip__x`.
- The last leftover dots inside status pills were removed.

### D-040 — Packages have no review stages; when a queue row expands
Status: Approved (2026-12-08). Tyler: "There isn't a first/second review. It moves from Justify, to Review Justification/Add to package, then draft all the reports in the package (no review required), to release/send package."
Choices (asked in chat):
- Package statuses are Open → Drafting → Released. Archived packages are Deleted, Denied and Not threshold.
- The package's creator and collaborators can draft and release it.
- A package can be released with reports unwritten.
- Any valuable file can join a package, of any type and at any justification status (confirmed). A file needs an approved justification only before a report uses it. Ready files keep "Add to package" as their row action; every other valuable file has it in the ⋮ menu. An unapproved file keeps its status inside the package, and the add dialog says so.
- Queue rows expand only when their children can be acted on separately (§4.16).
Changes:
- The simulated advance button and `tgAdvance` are removed.
- Package rows:
  - One action: Draft reports (Open), Continue drafting (Drafting) or View.
  - The ⋮ menu is for the creator and collaborators only.
  - The meta line shows the file count and the people on the package.
  - Rows no longer expand.
- Packages gain `collaborators`. Stored data from the old statuses is migrated on load.
- "Add to package" offers only open or drafting packages you're on.
- "In <package>" links open the package page.
- The queue intro copy is updated.

### D-041 — Queue row actions end with a right arrow
Status: **Amended by D-043.** Approved (2026-12-08). Tyler: "All the queue action buttons should use a right arrow icon after the text."
- New `QueueAction` in queue.jsx renders the label followed by `arrow_right`. Primary when the row is waiting on you; secondary otherwise.
- It is used for every row action in the LE queue (Assign, Claim, Assign QC, Assign formatter, View) and in Triage files, packages and the archive (Justify, Continue, Rework, Review, Add to package, Draft reports, Continue drafting, View, Restore).
- LE's leading hand and person icons are removed.
- Expand toggles and ⋮ menus are unchanged.

### D-042 — Every action button has an icon
Status: Approved (2026-12-08). Tyler: "all action buttons (except cancel) through out the app need to have an icon. Primary and Secondary." and "that's a rule to add to the design-system as well".
Choices (asked in chat):
- The icon goes before the text. Queue row actions keep the arrow after the text (D-041).
- One icon per verb, written as a table in DESIGN_SYSTEM.md §4.1. Save uses a save-disc icon.
- Only Cancel stays text-only. Close, Not now and Back get icons.
Changes:
- New `save`, `pause` and `play` icons in icons.jsx.
- 54 primary, secondary and danger buttons got icons. The style guide demos got them too.
- Save buttons that used bookmark, check, bell or plus now use `save`. These are Save area, Save on prep, Save as subscription, Save / Subscribe, Save on search, Save & add another, and Save lens.
- Cancel (7 buttons) is unchanged.
- Buttons that already had icons were checked against the verb table, and 13 were changed:
  - Assign to team → `user_plus`.
  - Share, Share with contributors and Share feedback → `share-variant`.
  - Send to translator and Submit to ingest → `send`.
  - Import and Upload another → `upload`.
  - Add to package (×2), Add to group, Create glossary and Create language request → `plus`.
- Kept on purpose:
  - "Send back with notes" keeps `undo`, since it returns the work.
  - "Propose edit" keeps `pen`.

### D-043 — Right arrows go after the text; Assign uses the person icon
Status: Approved (2026-12-08). Tyler: "anytime there is a right arrow put that icon on the right. Assign should use the person icon". Asked: in queues, Assign and Claim show the person icon instead of the arrow.
- Buttons that led with `arrow_right` now have it after the text. These are:
  - the dashboard "needs you" buttons and LE's next-stage button
  - Labs "Go to Triage" and the Ask AI run suggestions
  - the Tools "Open" buttons (external links keep a leading `external` icon)
  - the style guide demos
- Assign, Assign to me, Assign to team and Assign *n* tasks use `user` instead of `user_plus`.
- `QueueAction` takes an `icon` prop. LE's Assign, Claim, Assign QC and Assign formatter row actions use `icon="user"`, with no arrow.

### D-044 — Pill text meets 4.5:1
Status: Approved (2026-12-08). Tyler asked whether the pill colours are accessible, then said "yes" to the fix.
Finding: 64 of 110 status and label colour pairs were under 4.5:1. They used the base hue for text instead of its text step. The worst were `--info` (2.6:1), `--brand-gold` (2.9–3.2:1), `--success` (3.15:1), `--accent` (4.12:1), and `--cat-teal`, `--destructive`, `--cat-blue` and `--muted-foreground` (4.1–4.4:1).
Changes:
- New tokens: `--info-fg` #0A78AA, `--cat-blue-fg` #1C68CA and `--cat-teal-fg` #0D7393. Each is the darkest step that still reads as its hue, and passes on its tint and on white.
- About 100 status-map and pill lines now use the text tokens. These are `--accent-hover`, `--success-foreground`, `--warning-foreground`, `--destructive-hover`, the new `-fg` tokens, and `--secondary-foreground` for neutral.
- Selected chips use `--accent-hover` text, since 4.12:1 failed.
- Other fixes:
  - Device "Pending": was 1.42:1.
  - Tools "Financial" tag.
  - Agents stop button: white on amber was 2.46:1; it now uses `--cat-amber-fg`.
  - Avatar "+n" counts.
  - Memo classification banners: white on `--success` was 3.3:1.
- New `ds-audit/pill_contrast.py` checks every pair. It now reports 193 pairs, 0 under 4.5:1.

### D-045 — The workspace is "File Triage"; breadcrumbs name the page
Status: Approved (2026-12-08). Tyler: "Triage and Queue go to the same spot. The page title… should say the name of the workspace which is File Triage." Asked: rename it everywhere. Tyler also proposed "Remove the file dropdown and have a static Justification link."
- Renamed in the nav, dashboard (card, workflow, filters), command palette, Labs, Portfolio, the start-page preference and the file viewer's "Send to / Add to File Triage" button.
- All Triage pages are titled "File Triage". The crumbs are:
  - Queue: none
  - Justification page: File Triage › Justification (or › Review)
  - Archive: File Triage › Archive
  - Package page: File Triage › <package>
  The last crumb is static.
- The file-switcher dropdown in the breadcrumb is removed. On the justification page, the status pill and Added date move to the top of the left panel.
- The single-file box stacks its text above "Group with other files", so the button can't overflow at narrow pane widths.
- Follow-ups (asked):
  - Keep both "Back to queue" and the File Triage crumb.
  - Sending a justification returns you to the queue, with the "Sent to … for approval" toast.

### D-046 — Transversion actions move to a right rail
Status: Approved (2026-12-08). Tyler: "I wouldn't put the buttons in the main header of the Transversion tool… Try a right actions panel with tooltips. The actions panel should start under the header to the right of the files and from/to section. It should only appear after a file has been uploaded."
- The header now has only the tool's name, its description and Close.
- New `.tv-rail`: 56px wide, below the header, right of the From/To and file row and the panes. It appears once a file has finished uploading.
- The rail holds icon buttons with tooltips, in this order:
  - Create language request (primary, `plus`)
  - a divider
  - Ask Donovan (`sparkle`, a toggle)
  - Share (`share-variant`; its popover opens to the left)
  - Export PDF (`download`)
- Note: disabled buttons get no hover or focus in browsers, so their "available once…" tooltip can't show. Translation finishes automatically after upload, so they are disabled only briefly.

### D-047 — The language request is a five-step stepper
Status: Approved (2026-12-08). Tyler: "When I create a new request and select QC review this is the same workflow. I would make that modal more of a stepper. Select the Request type, add the file or select from valuable files, fill out the form, add additional instructions, review the request and send."
Choices (asked in chat):
- QC collects the original plus the translation to check. The translation can be uploaded, pasted, or the machine translation already on the file.
- "Valuable files" lists everything marked Valuable in File Triage, searchable, newest first.
- The same stepper is used everywhere. When it opens from a file (Transversion, a subject, an intercept), the File step is pre-filled and shows as done.
- Interpretation's step 2 is "Materials": any number of optional supporting files. The session details go in Details.
- One original per request.
- "Paste text" is kept.
- Numbered steps run across the top.
Changes:
- `SendToTranslatorModal` was rebuilt in translation.jsx with the same props, so every entry point (dashboard, My requests, LE, Transversion, subject profile) gets it.
- New pieces: `TrSourcePicker` (Upload / Valuable files / Paste) and `TrFileCard`.
- Steps check what they need before you can go on. Transcription needs audio or video.
- Requests now store `file`, `mtFile` (for QC) and `materials` (for interpretation) when given.
- The dialog is now `lg` (880px). New `.stepper` and `.tr-*` styles.
- The "Try Transversion" link inside the modal was dropped, so a dialog no longer opens on top of a dialog. The hint text stays.
- Follow-up (Tyler):
  - The hint gets "Open Transversion in a new tab" (external icon, `target=_blank`). The app opens Transversion on load when the address ends in `#transversion`.
  - The steps' fixed 360px minimum height was removed, so short steps like Request type no longer leave a gap.

### D-048 — Prototype-only "Fill sample" in the request stepper
Status: Approved (2026-12-08). Tyler: "add a quick click button that uploads a file or fills out the forms for prototype only."
- The footer of the File, Details and Instructions steps has a ghost "Fill sample" button with a dashed outline (`.proto-fill`, flask icon).
- It fills that step with sample data. The sample depends on the request type:
  - a French lease PDF for Translation, plus an English draft for QC
  - an Arabic phone call for Transcription
  - three briefing files and a session two days out for Interpretation
- The dashed `.proto-fill` style marks any prototype-only control; remove these before build. It is not part of the product spec.

### D-049 — QC review: what are you sending?
Status: Approved (2026-12-08). Tyler: "The QC review needs a toggle first… The QCer will need the original and translation to be able to do the work."
Choices (asked in chat):
- IMIN machine-translates when only an original is given, with a callout saying so.
- In "Already translated", the original can come from the computer or from valuable files.
- Paste is dropped everywhere; machine translation will be its own tool.
- "Already translated" asks which language the translation is in.
Changes:
- For QC, the File step opens with a full-width toggle, "What are you sending?":
  - **Upload an original**: original from my computer; IMIN translates it.
  - **Valuable file**: picked from File Triage; IMIN translates it.
  - **Already translated**: an original (computer or valuable files) plus a required translation upload.
- When the request comes from a record with text, the toggle reads "Translate it in IMIN" / "Already translated". From Transversion it keeps the machine translation already made, with no toggle.
- A callout appears when IMIN will translate. The review step shows "Machine translation · made by IMIN when you send".
- Details adds "Translation is in" (English by default) for Already translated.
- Requests store `mtAuto`, `mtFile` and `mtLang`.
- `TrSourcePicker` now offers "From my computer" and "Valuable files" only, and takes a `modes` list.
- QC's description is now "Check a translation against its original".

### D-050 — Request details; RadioCards for every radio group
Status: Approved (2026-12-08). Tyler set out the Details fields: request title, language from and to (dropdowns), due date (a date picker that drives priority), knowledge (optional dropdown), scope (Gist/Summary, Partial, Full) and formatting (No formatting – quicker, Exact match – takes longer). "Our radio buttons should be styled like the current priority is."
Choices (asked in chat):
- The due date sets the priority: under 24 hours is Flash, under 3 days is Priority, otherwise Routine. It's shown as coloured text under the date.
- Partial asks "Which parts?", and that answer is required.
- Scope and Formatting apply to Translation, QC and Transcription. Interpretation uses its session date and time in place of a due date.
- RadioCards is the app-wide rule, swept now.
Changes:
- Details now has:
  - Title, which defaults to the file name until you edit it.
  - From and To. To replaces "Translation is in" for QC. Transcription defaults To to the source language.
  - Due date, with no past dates.
  - Knowledge: Legal, Financial, Technical / IT, Medical, Military, Maritime & shipping, Regional dialect, or Slang & coded language.
  - Scope, plus "Which parts?" when Partial is picked.
  - Formatting.
  - The manual priority picker is gone.
- Requests store `langTo`, `knowledge`, `scope`, `parts`, `formatting` and `dueAt`.
- New `RadioCards` in shared.jsx. It's used for the request type, scope and formatting, the Feedback category (which replaces `.fb-choice` radios), the Valuable type cards, File Triage "Starts from", and the Add to package list.
- Kept as they are:
  - view toggles (search results View and Group by, the workspace sort), which are segmented controls
  - the flag colour swatches
  - the radio rows inside the search and workspace filter panels, which are compact filter lists

### D-051 — Team on file requests
Status: Approved (2026-12-08). Tyler: "For files add a team dropdown before the notes, that's what office the request will go to." Asked: use placeholder offices; required, with no default.
- The Instructions step for Translation, Transcription and QC opens with a required **Team** dropdown. The options are HQ Language Services, Lyon Field Office, Gulf Regional Office and Rapid Response Cell, all placeholders.
- Interpretation has no Team field.
- Next is blocked until a team is picked. The review step and the footer ("goes to …") show the team. Requests store `team`.

### D-052 — IMIN DatePicker
Status: Approved (2026-12-08). Tyler: "the date picker needs a thin light border and elevation." The browser's own calendar can't be styled, and Tyler chose to build one.
- New `DatePicker` and `DpCalendar` in shared.jsx, with `.dp-field` and `.dp*` styles. The calendar opens in a `Popover`, which has the 1px `--border` and `--shadow-lg`.
- It replaces the native date inputs for the request Due date and the interpretation session Date.
- Dates before today are disabled. It has a Today button and full keyboard support (arrows, PageUp/PageDown, Home/End, Enter, Esc).

### D-053 — LE queue: split requests are assigned by task
Status: Approved (2026-12-08). Tyler: "A language request that is split creates multiple tasks, assign from those tasks not the request level. It should also be auto expanded. The request should take the status of the lowest…" There were also screenshot marks on the LE queue.
- A split request (two or more tasks) has no Assign button on the request row. Each task sub-row has its own Assign or Claim.
- Split requests start expanded. "n tasks" collapses them, and the choice is remembered while the page is open.
- The request's status is its least-advanced task's status. The new order is: unassigned → awaiting translator or transcriber → pre-event → assigned → translation, transcription, session or notes → awaiting QC → QC → awaiting formatting → formatting → complete. So a request with one task in Translation and one Awaiting QC shows **Translation**.
- Row actions read "Assign" (or "Claim" for translators) at every stage, instead of "Assign QC" or "Assign formatter". The status pill already says which stage it is.
- Following the marks on the screenshot:
  - The Archive count and the My team chevron are removed.
  - The "New" pill beside file names is removed; the status pill and the New requests card already cover it.
  - Assignees moves to the right of Status.

### D-054 — Translators see their own work; only managers claim
Status: Approved (2026-12-08). Tyler: "A translator cannot claim a request unless they are a translation manager. As a translator I should only see the work I am assigned, have in work, are a part of that request's workflow… when I complete my translation I should still see it… Claim can be added to the ellipsis menu for managers."
- With "Viewing as" set to Translator, the LE queue lists only requests where you're on a task, as translator, QC reviewer or formatter. A request stays listed after your part is done, until the whole request is complete.
- The translator's tabs are:
  - **With me**: a task is waiting on you.
  - **Passed on**: your part is done and the request is still moving.
  - **All mine**
  The summary cards count only those requests.
- Translators have no Claim anywhere. Their row action is "Continue" (primary) on their own open task, otherwise "View". On the request page, an open slot reads "Waiting for a translation manager to assign".
- Managers keep the Assign row action. The ⋮ menu gains **Claim** ("Assign it to yourself"). It puts you on whatever the request needs next. A split request opens the request page so you can pick the task.
- New `LE_ME` and `leClaim()`.

### D-055 — Transversion shows a sent request; the dashboard puts it on top
Status: Approved (2026-12-08). Tyler: "For the Transversion when a request has been created I should see a visual indicator for this and it should be added to my dashboard at the top of the requests queue."
- In Transversion, once the file has a language request, a green strip under the language row shows it. The strip reads "Language request sent · <type> · <id> · due <date>", with its status pill and a "View in My requests" link. If the file has more than one request, the strip gives the count.
- The rail's Create language request button gets a small green tick badge, and its tooltip changes to "Request sent · create another". You can still send another request.
- On the dashboard, the Requests Queue sorts your requests newest first, at the top. A request sent in the last 10 minutes shows a "Just sent" marker, and Transversion requests say "from Transversion" under the ID.

### D-056 — Request drawer, row menu and full request page (requester)
Status: Approved (2026-12-08). Tyler chose option D (drawer + ⋮ + full page, each with its own job), requester-only notes, and reopening for 7 days. Steps 1 and 2 are built. Step 3 (translators and LE managers on the same page) is still to come.
- New request.jsx: `reqModel` (one shape for language requests and other request types), `RequestDrawer`, `ReqTracker`, `ReqNotes`, `ReqDue`, `ReqCancelDialog`, `ReqRowMenu` and `RequestPage`. App routes: the `request` page, `window.__openRequest(id, {focus})`, `window.__openRequestPage(id)`, and the `#req-<id>` deep link.
- Dashboard Requests Queue and My requests:
  - Rows are clickable, with the title as a keyboard-reachable button and a new ⋮ column.
  - Status pills come from `reqModel`, so they match the drawer.
  - The Open/Closed filter in My requests follows it too.
  - My requests rows used to jump to the LE page; they now open the drawer.
- Language requests store `notes`, `history`, `hold` (cancelled), `accepted` and `flag`. Other types keep notes and cancellation in `imin_req_local_v1`.
- Follow-up (Tyler):
  - Change due date became an **Edit** button beside Due in Details (`ReqDueRow`), in both the drawer and the page. The editor opens inline there.
  - Fixed "Open full request" rendering tiny. The drawer and page columns scroll as flex columns, so their children were shrinking. `.rdrawer > *` and `.rpage__left > *` now get `flex-shrink:0`.
  - On the full page, from screenshot marks:
    - The summary line (status pill · type · language · due) is removed; the tracker and Details already cover it.
    - **Cancel request** moved from the bottom actions into the tracker, under the current step. `ReqTracker` takes `onCancel`.
  - The drawer drops its footer, including Done, and uses the same treatment: Cancel request under the current step, and Reopen request under the cancelled note. Its top button reads "Open translation" (primary) once the request is delivered.
  - The full page's file side now uses the app's one viewer, `RxViewer`, with the same file header as the LE request page. Its Original, Machine and Human views and its version menus replace the custom Original / Translation / Side by side preview.

### D-057 — No Reviewer column in request lists
Status: Approved (2026-12-08). Tyler struck out the Reviewer column: "I can get this info from the request slideout/full request."
- The Reviewer column is removed from the dashboard Requests Queue and from My requests. Who has the request now shows in the tracker in the drawer and on the full page.
- Due dates no longer wrap. The overdue colour uses `--destructive-hover`, which meets contrast.

### D-058 — LE round 1: translator work and manager QC
Status: Approved (2026-12-08). Tyler shared the File Finder Translation write-up and screenshots as wireframes, to be rebuilt in IMIN's design system.
Choices (asked in chat):
- This round covers translator work and manager QC.
- Offices wait for Tyler's team-view image.
- No AI tab; Ask Donovan already covers it.
- Translators keep New request, and there's no office picker.
- After QC: follow the request. Exact match goes to formatting, no formatting goes straight to complete.
- Documents and audio/video this round; images next.
- Each segment shows its own machine translation, a confidence score and a Copy button. The target is not pre-filled. A planned setting will auto-fill targets at 85% confidence or higher.
- QC is reviewed in the same editor, in review mode.
Changes:
- New le_editor.jsx: `LeTaskWork` (preview, editor, review), `leMakeSegs` (3 segments a page, up to 10 pages; 8-second cues, up to 30), `LeHl` and `LeTaskFacts`. It opens with `window.__leWork(id, n)` from LE2Workspace.
- Queue buttons:
  - Translators: Preview (assigned, not started), Continue (theirs in translation), Review (theirs in QC), otherwise View.
  - Managers: Review on tasks in QC.
- Tasks gain `started`, `startedAt`, `segs`, `qcNote` and `submittedAt`. A started task shows "In translation" even at 0%. New hold state `stopped`. `leFromTr` now passes `formatting`, `knowledge`, `scope`, `parts` and `team`. `leTaskUpdate` without a message doesn't log to history (for autosaves).
- `RxViewer` gains `noHuman`, used in the preview, following the screenshot mark.
- My team is hidden for translators.
Next round: images, segmentation failure (translate without segments), offices (after the team image), Archive tabs (Complete / Cancelled / Stopped), the auto-fill setting.

### D-059 — Due and Priority on separate lines
Status: Approved (2026-12-08). Tyler: "Separate due and priority into separate lines in the request/assignment panel."
- The LE request and assignment panel now lists Due (date plus relative time) and Priority as two rows.
- The requester's drawer and full request page do the same: Due with its Edit, then Priority on its own row.

### D-060 — No "Mark translation complete" on the request panel
Status: Approved (2026-12-08). Tyler: "Remove the mark translation complete button from this panel. That won't happen here."
- The task card on the LE request page no longer shows the advance button while a task is in Translation (Mark translation complete or transcription complete) or in QC (QC passed — send to formatting). Both happen in the task editor: Submit for QC, and Approve QC or Return to translator.
- Formatting ("Mark complete") and the interpretation steps (Start session, End session, Submit notes) still advance from the panel, because they have no other screen.

### D-061 — LE round 2: more segment work and the translator's cards
Status: Approved (2026-12-08). Tyler picked all four segment features (auto-fill at 85%, images plus the can't-segment fallback, segment comments, bulk actions), the translator's own summary cards, and showing QC changes since the machine translation. He also reported "There's currently no way for me to confirm a segment." A manager assigned to a task had no way into the editor once the panel's advance button was removed (D-060), so the request panel and the manager queue now open it.
Changes:
- le2.jsx:
  - `regions` units for images.
  - Three demo requests for Tyler, added once to stored data: LX-2071 (a sign photo, image regions), LX-2072 (a Signal export that can't be segmented) and LX-2073 (returned from QC).
  - The translator's summary cards.
  - Editor entry from the task card and the manager queue.
- le_editor.jsx:
  - Message and region segments.
  - `leAutofill` / `leUnfill`, with the switch remembered in `imin_le_autofill`.
  - Bulk menu, per-segment comments, and `leDiff` / `LeDiff` for QC.
  - The can't-segment pane, with retry succeeding on the second try. `free` / `freeText` mode.
  - Earlier progress is kept as confirmed segments.
  - Preview applies to anyone's own task.

### D-062 — LE round 3: translator tabs, your task first, two-row people picker, team member view
Status: Approved (2026-12-08). Tyler: "With me is alright, but passed on is a weird toggle", "The translation assignment is the main task … it gets mixed in and lost", "see their workload under their name as a two row option in the dropdown", "click on a name in the my team slide out … more info … tabs for assigned, in work, and completed." He picked With me / In review / Completed; a "Your task" card at the top; row 2 = language level plus active and due-soon counts; member view with workload, languages, and contact and office.
Changes:
- shared.jsx: new `ListSelect` (two-row dropdown, popover listbox, search over 6 options, keyboard). styles.css `.ls-*`.
- le2.jsx:
  - Translator tabs `withme` / `review` / `done`; `LeDueCell` shows the completion date for complete requests.
  - Two more demo requests for Tyler: LX-2074 (completed 5 days ago) and LX-2075 (in QC with Claire).
  - `LeMyTask` and the assignment section moved above the request details (`.le-psec--task`); `LeTaskPeople` no longer repeats the button for your own task.
  - Every people `<select>` (task panel and assignment plan) is now `ListSelect` via `leWhoOption`; `leDueSoon` counts tasks due within 24h.
  - Team members get `email` and `office` (`LE_OFFICE`, using the request Team names). `leMemberWork` sorts each person's steps into assigned / in work / completed. `LeTeam` rows open `LeMember`; `LeDrawer` gains `lead`, `onBack`, `backLabel`.
- le_editor.jsx: opening a QC review sets `qcStarted` (so it moves to In work).

### D-063 — LE Archive: Completed · Cancelled · Stopped
Status: Approved (2026-12-08). Tyler picked the tabs Completed · Cancelled · Stopped, reopen back where it was (not for Completed), and keeping the slide-out with queue rows. Offices: he wasn't sure what was meant, so nothing changed beyond the D-062 placeholders.
Changes:
- le2.jsx:
  - `LeArchive` rebuilt from `QueueToolbar`, `Queue`, `QueueTitle`, `QueueDate`, `QueueAction` and `.queue__note`; search; translators see only their own requests. Fixes stopped requests never appearing in the Archive.
  - On hold stays in the queue (`live` list) with an On hold pill and a Resume action; split rows on hold don't expand. Place on hold no longer leaves the request page.
  - Holds record `heldBy`. New demo request LX-2076 (stopped).
- le_editor.jsx: Stop work records `heldBy`.
- The earlier question about the Archive Restore arrow is settled: Reopen uses a leading `undo` icon and no arrow (D-041 / D-042).

### D-064 — Requester notifications
Status: Approved (2026-12-08). Tyler picked all four events (delivered, due date or priority changed, on hold/cancelled/stopped, started/assigned), the bell plus a marker on the request, opening the request drawer, and per-event toggles in Preferences. Offices were skipped for now.
Changes:
- request.jsx: notification store (`imin_req_notifs_v1`, two seeded), `reqNotify` (respects Preferences), `reqNotifRead`, `useReqNotifs`, `ReqNotifText`, `ReqUpdated`; What's new in `RequestDrawer`.
- le2.jsx: `leNotifyRequester` called from `leUpdate` for requests from Tyler C.; Change due date… in the request actions menu.
- header.jsx: "Your requests" group in the bell; unread dot, count and Mark all read include it.
- dashboard.jsx, myrequests.jsx: Updated pill on rows.
- preferences.jsx: the single "Request updates" row becomes four (`req_assigned`, `req_delivered`, `req_due`, `req_hold`).
- translation.jsx: two of Tyler's own sample requests (TR-1050 in translation with Lucía, TR-1051 delivered), added once to stored data.

### D-065 — Tasks: one board per built workflow
Status: Approved (2026-12-08). Tyler: "every workspace should get a workflow option in the dropdown … File Triage and Language Exploitation … should be the only options … no all workflows since they don't have the same steps." Columns he set: File Triage = Justify, Review, Prep, Sent; Language Exploitation = Assigned, In Work, In QC, Finalize, Complete. He didn't answer the default or the older tasks, so: last picked (File Triage first), and the older sample tasks aren't shown. He added that the Calendar is where translators will add their leave, so it stays.
Changes:
- tasks.jsx: `WF_ORDER = ['triage','translation']`, no "All workflows", remembered choice (`imin_tasks_wf`), board always uses the workflow's columns, older `WF_TASKS` not shown, cards with `tg` open via `openTriage`.
- triage.jsx: `WF.triage`, `tgTaskCards` / `useTgTaskCards`; `openTriage('pkg:<id>')` opens a package.
- le2.jsx: `WF.translation` renamed Language Exploitation with the new columns; `leTaskCards` places tasks by started/stage.

### D-066 — Translators add leave on the Tasks calendar
Status: **Amended by D-160.** Approved (2026-12-08). Tyler: "The calendar is where translators will add their leave." He picked an Add leave button with a small dialog, no approval, showing leave in My team and the pickers, warning about work due during leave, and translators seeing their own leave while managers see the whole team.
Changes:
- le2.jsx: leave store with two seeds (Yusuf away now, Amira's training in 2 days); `m.leave` is now a getter over the store (Yusuf's fixed "Back Mon 15 Jun" removed); `LeLeaveDialog`; the picker notes upcoming leave before the due date; Need attention adds "Due while … is away".
- tasks.jsx: `CalendarView` rebuilt (real month and week, leave + due dates, role-aware, Add leave); `WeekView` and the June sample events removed from it.
- app.jsx: Tasks gets `role`.

### D-067 — File Triage package viewer, round 1
Status: **Amended by D-077.** Approved (2026-12-09). From Tyler's diagram and answers: title "File Triage | package name", last crumb "Package viewer", no status pill or avatars in the header; status only in Info; collaborators added in Info with no × and no removing for now; Release with a checklist dialog; red dots = new since you last looked; the ‹ › arrows step through attachments and the file name is a dropdown (name, ellipsed secondary line, faded "1 of 4"); dropdown rows flag files needing approval; unapproved files get Send for justification; + Secondary / + Redacted create versions; Add all / Remove all hidden; Ask Donovan opens by default with Chat · Drafting (empty for now) · History, showing who asked, past chats, and the file list; reports are optional; autosave with "edited by"; every panel resizes and collapses like Explore results; after release, read-only with a banner in place of the header buttons.
Changes:
- New package.jsx: `TgPackageViewer`, `PkDetails`, `PkInfo`, `PkComments`, `PkAttachments`, `PkHistory`, `PkReport`, `PkReleaseDialog`, `PkCreateVersion`, `PkDonovan`; `pkEnsure` seeds viewer data once per package (Acme Corp — Q4 Findings gets four files, two reports, comments, history and chats).
- triage.jsx routes the package screen to it. index.html loads package.jsx.
- shared.jsx: `ListSelect` gains `renderTrigger`, `triggerClass`, `minWidth`.
- results.jsx: `RxViewer` gains `toolbarExtra` (and hides its details toggle without `setShowDetails`); `RxDetails` gains `sheet`.
- donovan.jsx: package mode (`useDonovanPkg`, renders `PkDonovan`). app.jsx publishes `window.__donovanOpen`.
- styles.css `.pk-*`.

### D-068 — Package viewer fixes: no page scroll, icon Back, tab overflow
Status: Approved (2026-12-09). Tyler: no page scrolling (each panel scrolls; a minimum height later); Back becomes a left-arrow icon button before the title and breadcrumbs with a "Back to Packages" tooltip; the first crumb reads Queue; Details tabs fold into an ellipsis menu one or two at a time when narrow; keep Original · Machine · Human, but drop it when the original is English; shrink Create version; remove the left panel footer.
Changes:
- tokens.css `--app-top`; used by `.tg-justify`, `.rpage`, `.lew`, review.jsx, search.jsx, donovan.jsx and the package viewer (they were 22px too tall).
- shared.jsx: `PageHeader` `lead`; `SegControl` `overflow`. icons.jsx: `arrow_left`.
- results.jsx: no "Original · English" label when there's nothing to switch.
- package.jsx: header, crumbs, footer removed, Create version as an icon menu, Details tabs use `overflow`; the Acme demo gains the French email (F-103) so the version switch shows.

### D-069 — Package viewer: files as formatted text, quote into reports or Ask Donovan
Status: Approved (2026-12-09). Tyler: "We no longer need the file viewer. All documents should get turned into formatted plain text … highlight the text and have a popup that will allow me to add it to one of my reports with citation or add it to my ai chat." He picked: package viewer only; popup = Add to report and Ask Donovan; numbered footnotes; transcripts and OCR text cited by time or page. He added that a file can have several versions, so the header shows more than the +.
Changes (package.jsx): `RxViewer` replaced by `PkText` (`pkDoc`, selection popup), `PkVersionSwitch` (`pkFileVersions`), `pkAddQuote` (report `sources`, `rev` so an open report refreshes), Sources list in `PkReport` with `pk:goto`, Ask Donovan prefill through `pk:ask`. The viewer's panel toggle row is gone: file, versions and + share one row. styles.css `.pk-text`, `.pk-doc*`, `.pk-pick`, `.pk-fn`, `.pk-sources`.

### D-070 — Icon-only Back buttons; foreign-language samples in the package viewer
Status: **Amended by D-146.** Approved (2026-12-09). Tyler: "Change all back to x buttons in the app to the left arrow icon only buttons positioned left of the page title and breadcrumbs." Labelled buttons kept in empty / not-found / coming-soon states and the stepper (his choice). Then: "Show examples of files that aren't just English and have a Machine and/or human translation."
Changes:
- Icon Back before the title on: File Triage Justify and Archive, the package placeholder, the full request page, the LE task editor, the agent run page (package viewer already had it).
- package.jsx: `PK_RX` demo files and `pkAddForeign` add to Acme Corp — Q4 Findings a Spanish contract (machine only), an Arabic call recording (machine + human, right to left) and a Russian ledger (machine + human), already sent in reports; `pkDoc` reads each version's own text; the switch shows only versions that exist. triage.jsx `tgResult` also looks in `PK_RX`.

### D-071 — File line shows language and versions, not folders
Status: Approved (2026-12-09). Tyler: "I don't care about the folder structure, so the second line under the file name can be Language, versions, etc." package.jsx `pkFileLine`: language · versions · size · Needs approval, in the file picker and its options.

### D-072 — Spelling and house-style checker in package reports
Status: Approved (2026-12-09). Tyler: "I need a spell checker … certain writing rules and specific ways my office writes … find anything wrong in the WYSIWYG editor. Call them out and allow the user to accept/deny the edits." He picked: rules built into the checker but editable in a settings modal; check as you type plus a review list; the popup shows the suggestion with Accept / Dismiss and which rule and why; package reports first.
Changes (package.jsx): `PK_SPELL`, rules store (`pkRulesLoad/Save`, `usePkRules`), `pkFindIssues`, `pkPaint` (CSS highlights), `PkRulesDialog`; `PkReport` gains the suggestions button and list, the click popover, accept / dismiss (stored as `dismissed` on the report). The Acme Summary gains a sentence with sample slips. styles.css `::highlight(pk-spell|pk-style)`, `.pk-checks`, `.pk-fix`, `.pk-rule`.

### D-073 — Report Details: attachment count is an indicator; expanded row lists files and versions
Status: Approved (2026-12-09). Tyler: the paperclip count "should not take you to attachments, but instead just be an indicator. When you expand there should be an attachments section with a bullet list of all the files and versions currently attached to this report. It should be clickable and change to that file/version active in the center pane." package.jsx: `.pk-attcount` span; Attachments list in the expanded Details; `pk:view` event opens a file at a version.

Fix to D-068 (2026-12-09): `SegControl overflow` measured the space including its container's padding and folded one option too late, so the Details tabs overlapped (Comments/Attachments). It now measures the container's content width, keeps a little room, and counts the options left plus ⋮ correctly, so Attachments and History fold into ⋮ before anything touches.

### D-074 — No search in the package viewer's file picker
Status: Approved (2026-12-09). Tyler: "No need for a search inside the file dropdown in the file viewer pane." shared.jsx `ListSelect` gains `search` (default: over 6 options); package.jsx passes `search={false}`.

### D-075 — Folding tabs keep 12px padding
Status: Approved (2026-12-09). Tyler: the Details tabs should fold sooner, and buttons should never have less than 12px padding. `SegControl overflow` items always have 12px padding each side, and their widths are measured with it, so a tab folds into ⋮ before its padding would shrink.

### D-076 — The package viewer's file pane collapses to a rail
Status: Approved (2026-12-09). Tyler: "I have no way of collapsing the file viewer." Hide file (panel icon) in the file row; the center becomes a File rail and the package panel widens; opening anything in the file reopens it; the package and file panes can't both be collapsed. Remembered in `imin_pk_file_open`.

### D-077 — Ask Donovan closed by default; Reading chip
Status: **Amended by D-078.** Approved (2026-12-09). Tyler: "Ask Donovan shouldn't be on by default" and the Reading X files section should look like the "Looking at" chip because it gets overlooked. Replaces D-067's open-by-default. package.jsx no longer opens it on mount; `.pk-reading` is the chip.

### D-078 — Ask Donovan: open on packages, closed elsewhere by default
Status: Approved (2026-12-09). Tyler: "Ask Donovan should be on in the package by default, but it's currently on on my dashboard by default and it shouldn't." The cause was the open state being remembered across visits. app.jsx starts it closed and remembers only the width; the package viewer opens it on arrival and restores the previous state on leaving. Replaces the open-state part of D-077 (the Reading chip stays).

### D-079 — Dark selection toolbar and menu
Status: Approved (2026-12-09). Tyler: "the menu should use our text black color as a background with white text. Same with the popup and make it longer." `.pk-pick` is dark and longer; `Menu` gains `dark` (`.menu--dark`) for its Add to report menu. It also sits a little higher so it doesn't cover the line above.

### D-080 — Report Suggestions and Sources in a slide-up panel; dark suggestion popover
Status: Approved (2026-12-09). Tyler: "Sources, Suggestions, etc can be a slide up panel inside of the left panel. Also, the popover for suggestions needs the same style as the highlight options panel." package.jsx `PkReport`: bottom bar + `.pk-sheet` with Suggestions · Sources; the inline list and Sources section are gone; `.pk-fix` is dark.

### D-081 — Straight blue underline; browser spellcheck off in reports
Status: Approved (2026-12-09). Tyler: "use a blue underline instead of the squiggles. There is also a double red squiggle." The second squiggle was the browser's own spellchecker on the contentEditable; it's now `spellCheck={false}`. Both highlight kinds draw a straight 2px `--accent` underline.
Note on off-the-shelf editors: CKEditor 5, TinyMCE and Froala offer spell, grammar and style checking only through paid add-ons (WProofreader by WebSpellChecker; TinyMCE Spell Checker Pro) that need a licence and their cloud service, so the prototype keeps its own checker. Worth evaluating for the Angular build, mainly for style-guide rules and custom dictionaries.

### D-082 — Adding to a report shows it
Status: Approved (2026-12-09). Tyler: "When you add something to a report the left panel should switch to that panel and do some temporary indicator to let you know it was added." `pkAddQuote` fires `pk:added`; the viewer opens the package panel on that report; `PkReport` scrolls to the new footnote's paragraph and plays `.pk-added`.

### D-083 — Report Details in the footer, active attachment, linked quotes
Status: Approved (2026-12-09). Tyler: an active state for report attachments; last edited inside Details; Details as a footer option so the editor gets the room; report and document quotes hoverable with linked highlighting. He picked: a third footer button Details · Suggestions · Sources; a faint tint on quoted text in the file; hovering a quote from another file does nothing (click its footnote).
Changes (package.jsx): `PkRepDetails` (autosaving fields, Attachments with `is-on` for the shown file · version, last edit); the top Details row is gone and the editor fills the panel; `PkText` paints `pk-cited` / `pk-cited-hot` highlights, shows `.pk-linktip`, and trades `pk:hoverdoc` / `pk:hoverquote` events with `PkReport` (`.pk-linked`).

### D-084 — Edit package from the header; package-level classification
Status: Approved (2026-12-09). Tyler: an edit icon next to the package name, editing Classification, Subject name and Description (a modal: it keeps your place). "Subject name" is the package name, relabelled. Classification is package-level and reports follow it, "but the reports can never be a higher classification than the package, or we have to give a way to confirm and update the package on save."
Changes (package.jsx): `PkEditDialog`; header `extra` pen button; `pkPkgClass` / `pkClsRank`; report Details asks before raising the package; lowering the package lowers higher reports (with a warning first); Info shows Classification.

### D-085 — File picker field
Status: Approved (2026-12-09). Tyler: the file name dropdown gets a thin light grey border, 6px radius and 12px padding left and right. `.pk-filepick`: 1px `--border`, 6px radius, `--space-3` sides; hover darkens to `--border-strong`.
Update (2026-12-09): the hover look is now the default: `.pk-filepick` always has a 1px `--border-strong` border, and hovering doesn't change it.

### D-086 — Summary details, classification banner, footer legend
Status: Approved (2026-12-09). Tyler: Summary Details are Classification; PM (dropdown) | Subject (text box, matches the package name); Date of info | Originating office. The classification is a thin centered banner right above the editor. Suggestions come out of the editor header; Suggestions gets a blue legend dot and Sources a yellow one; no attachment count on Details; the Lucide settings icon in the editor header.
Assumed (not stated): the new fields apply to the Summary only; PM lists the package's people; Originating office uses the request Team office names; Subject edits rename the package so they always match; quoted text and footnotes turn yellow to match the Sources legend.

### D-087 — Findings and Actions: classification only; PM is a report description
Status: Approved (2026-12-09). Tyler: "Summary is the only one with all those fields. The other reports only need a classification." and "PM is really just a list of 6 options … a one word description of the report. Nothing needs to be searchable." Placeholders until he sends the real six: Initial, Update, Interim, Final, Correction, Alert (`PK_PM`).

### D-088 — Page titles use the room they have
Status: Approved (2026-12-09). Tyler: show more of the package name before the ellipsis. `PageHeader` no longer caps the title at 40% when there's something after it; the title takes the free space and truncates only when it must, and the item after it (pill, edit icon) never shrinks.

### D-089 — Sourced text: yellow underline, fill on hover, switch the file on hover
Status: Approved (2026-12-09). Tyler: sourced text gets a yellow underline even without hover; hovering fills it and shows the match in the file "even if it means changing what file is shown". He picked: underline in both report and file; switch after a short pause and stay; open the collapsed file pane on hover (to try); underline only the quoted words.
Changes (package.jsx): report `paintSrc` / `hotSrc` / `moveSrc` with `pk-src` and `pk-src-hot` highlights (replacing the paragraph `.pk-linked`); `pk:showquote` makes the viewer open that file and version; `PkText.showHot` scrolls to the passage; new quotes store their version id (`lens`). styles.css: `pk-cited` / `pk-src` underline, `-hot` fill.

### D-090 — Summary Subject on its own line, growing
Status: Approved (2026-12-09). Tyler: "Move subject to its own line and make it grow with the subject name." PM stays on its own line at half width (his pick). Subject is a one-line textarea that grows to fit (`.pk-autogrow`); Enter finishes instead of adding a line.

### D-091 — Click quoted text in the file to open it in the report
Status: Approved (2026-12-09). Tyler: "I should be able to click and have it open that report in the panel and scroll to where that text is in the report." `PkText.clickDoc` → `pk:openquote`; the viewer opens the panel on that report; `PkReport.focusQuote` scrolls and plays `.pk-added`.

### D-092 — Documents show full pages of text
Status: Approved (2026-12-09). Tyler: "Documents should have full pages of text, so that should be reflected on the file viewer." package.jsx `PK_BANK` (English, Spanish, Russian paragraphs in parallel) and `pkFill`; each document page has five paragraphs around its key line; pages render as separate sheets (`.pk-doc--pages`, aspect-ratio 8.5/11, page number at the foot).


### D-093 — Suggestion rows: actions below the text; Writing rules out of the sheet footer
Status: Approved (2026-12-09). Tyler: "Move the accept/dismiss buttons to the bottom of the rows and allow the text to flow across. remove the writing rules from the footer." package.jsx suggestions list: Dismiss and Accept sit in `.pk-check-actions` (right-aligned, under the reason) so the rule, change and reason use the full row width. Writing rules stays reachable from the editor toolbar's settings icon only.

### D-094 — Tasks board: ListSelect workflow picker; Language Exploitation card structure
Status: Approved (2026-12-09). Tyler asked whether the board's dropdown matched the design system (it was a native select), said cards must not overflow, and set a structure for Language Exploitation cards. Answers: use ListSelect; keep the file name as the title under the top row, and clicking it opens the task at its step (editable if you're on it, read-only otherwise); one person shows avatar + name, more than one show stacked avatars; Scope is the request's scope setting.
- tasks.jsx `TasksWfMenu` → `ListSelect` (workflow icon, "N open", no search). `LECard`: request type | Details · file name (link; hit area covers the card) · "Since <day, time>" it reached this column · Language · Scope · dotted rule · people · due. No workspace name on the card.
- Due colours: red = overdue ("Overdue 20h", never "Due overdue"), orange `--cat-orange` = under 48 hours, gray = 2 days or more (`leBoardDue`).
- Details opens `LeCardDetails` in the existing right-side `LeDrawer`: This task (step and since, part, due, progress, people per step), Request (language, scope, priority, size, requester, case, requested, instructions), Recent activity; Continue working / Open task and Open request.
- le2.jsx: `leBoardCol`, `stageAt` stamped in `leUpdate` when a task changes column (older tasks fall back to the latest activity), `leOpenTask` (Back returns to Tasks; the editor's back label reads "Back to Tasks"). Interpretation cards open the request page.
- All board cards wrap long file names (`overflow-wrap:anywhere`) so nothing overflows the card.

### D-095 — Board cards: request ID, "2d" days, Details button, stacked split requests
Status: Approved (2026-12-09). Tyler: days read as "2d"; Details gets a panel icon on the left in the secondary button style; bring in the request ID; a split request appears as a stacked card. Answers: ID first in the top row ("LX-2058 · Transcription"); stack per column (parts at the same step stack; a part at another step is its own card marked "Part 2 of 3 · range"); the stack expands in place.
- `leBoardDue`: overdue reads "Overdue 20h" / "Overdue 2d" (no "days", no "Yesterday").
- `.kcard__details` = `btn btn-secondary btn-sm` with the new `panel_right` icon (Lucide panel-right).
- tasks.jsx `leGroups`, `LEStack`: the top card shows the file name, "N of M parts" with a chevron, the earliest "Since", everyone on those parts as stacked avatars, and the most urgent part's due line; two sheets peek out beneath it. Clicking the name fans the parts out under it on a rail (each part card: range, part number, since, people, due; clicking a part opens that task). Details stays on the stack's top card.

### D-096 — Stack = the request, parts = who has them; spacing tokens everywhere; tighter board columns
Status: Approved (2026-12-09). Tyler: "The main card should be the request and the expanded parts should be whose assigned. Make sure this page an all pages are using the spacing from the design system. Decrease the gap between kanban sections."
- tasks.jsx `LEStack`: the top card is the request (ID · type + Details, file name, Language · Scope, then "N of M parts" toggle and the request's most urgent due line). Open, each part (`LEPart`) leads with the person who has it (avatar + name, the link to that part's task; "+1" when someone else is also on it), then "Part n of M · range" and when it reached the step.
- Board column gap: `--space-4` → `--space-2-5`.
- Spacing sweep across every .jsx and styles.css: padding, margin and gap values in px now use `--space-*` tokens (negative values as `calc(-1 * var(--space-N))`). Off-scale values went to the nearest step (ties to the smaller step; 3px → `--space-1`). Kept on purpose: 1px optical nudges and −1px border overlaps (below the scale), `auto`, percentages and vh. Border widths, radii, shadows and sizes are not spacing and were left alone.

### D-097 — Page width: centered vs full-width
Status: **Superseded by D-159.** Approved (2026-12-09). Tyler asked when pages use the full-width spacing (Content Explorer) versus the centered spacing (Tasks), then: "Document it and audit pages."
- Rule (DESIGN_SYSTEM.md §5.2a, style guide "Page width"): centered `.page` (max 1320px, 32px gutters) for pages that scroll as one column; full-width (20px gutters, `PageHeader wide` or `.tg-jhead`) for workspaces sized to the window with side-by-side panels that scroll independently. Full-width heights subtract `--app-top`.
- Audit: centered — dashboard, Tasks (board, list, calendar), workspace queues, File Triage queue and archive, Language Exploitation queue, profile, preferences. Full-width — Content Explorer results, package viewer, Language Exploitation request, task editor, request page, file review, Justify. All already followed the rule. Fixed two heights that used `--header-h` instead of `--app-top`: Content Explorer results body (was 22px too tall, so the page scrolled) and the Language Exploitation request panes.

### D-098 — Package viewer file picker takes half the file row
Status: Approved (2026-12-09). Tyler: "the file dropdown and ellipse the file name and should only use half the width of the file viewer allowing for more room for the version toggle." package.jsx: the file `ListSelect` sits in a `flex: 0 1 50%` (max 50%) wrapper; the name and its detail line truncate with an ellipsis (full name on hover); the version toggle, Create version and Hide file sit to the right, so the Original · Machine · Human toggle has room before it folds into ⋮.

### D-099 — Drafting tab in Ask Donovan (package viewer)
Status: Approved (2026-12-09), after three rounds of questions. Tyler asked for a form to pick a formatted output and write an objective, a button to generate, and a result below that can be edited and moved to the Summary.
- Form: "Reading" chip (the Chat one) that opens a checklist of the package's files, all ticked by default · Format (`ListSelect`, two rows): Summary paragraph, Detailed paragraph, Executive summary, Bulleted list, Key findings, Timeline · Objective (required textarea; three starter prompts while it's empty; ⌘/Ctrl+Enter generates) · Generate (sparkle). Length comes from the format.
- Drafts: shared with collaborators (`p.drafts`), newest first; each card shows format, the package's classification, objective, who and when; the newest is open, older ones collapse. While writing: a skeleton, then the full draft.
- On a draft: edit (B, I, bulleted and numbered lists), writing checker (same rules and blue underline as reports, its own highlight names `pk-dspell`/`pk-dstyle`, Accept all or one by one), refine chips (Shorter · Longer · More formal · Plainer), Regenerate, Copy.
- Move to Summary: always the Summary, always at the end, no citations; the Summary opens and the new text glows. The draft stays, marked "Added to Summary · who · when", and the button becomes "Add again". History lists drafts too and opens them in Drafting.
- Released packages: the Drafting tab is hidden.
- Prototype text is canned per format, written from the demo files (Helios, Cyprus transfer, pricing change, termination clause) with a spelling slip and a month-first date so the checker has something to show.

### D-100 — Drafting: the form and the drafts take turns
Status: Approved (2026-12-09). Tyler: "The format and section of drafting should get replaced by the drafts section, but have a button to edit and switch back to the format section." Answers: Edit fills the form from the newest draft (with a Clear button); generating from it adds a new draft on top; Cancel next to Generate returns to the drafts.
- package.jsx `PkDrafting` `view`: 'form' until a draft exists, then 'drafts'. Generating switches to the drafts.
- Drafts view: a sticky bar ("Drafts · N", "Last: format · objective") with a secondary Edit button (pen), then the draft cards.
- Form: Clear (ghost, only when something differs from the defaults) · Cancel (secondary, only when drafts exist) · Generate (primary).

### D-101 — Drafts belong to numbered Summary paragraphs, grouped by version
Status: Approved (2026-12-09), after three rounds of questions. Tyler: each draft has a paragraph number in the form; drafts are labelled; all versions of a paragraph are grouped. Answers: the number is a slot in the Summary; chosen from a dropdown of existing paragraphs plus "New paragraph (N)"; the label is just "Paragraph N"; versions sit in a collapsible group per paragraph, each version its own card; a slot holds the whole draft whatever the format; the Summary shows the number only (no name or heading); drafts are edited in the right panel and sent left, and the Summary stays editable as the master copy; numbers follow Summary order; the send button names its slot and can target any slot; every draft has a paragraph.
- Summary blocks carry `data-para`; `pkParaList` numbers slots in Summary order, then slots not in it yet. `pkNumberSlots` sets `data-num` on each slot's first block; CSS draws the number in a left gutter (`.pk-editor__body--paras`). Text typed outside slots is untouched; Enter inside a slot extends it.
- Form: Paragraph `ListSelect` (Paragraph N with its first words, or "Not in the Summary yet"; "New paragraph (N)") above Format.
- Drafts view: groups "Paragraph N · 3 versions · v2 in Summary" (collapsible, "Draft again" prefills the form for that paragraph); inside, version cards newest first labelled "v3 · Executive summary", with "In Summary" on the live one.
- Send: split button "Send to paragraph N" (replaces that slot in place, or adds it at the end if it isn't in the Summary) + a menu of every paragraph and "New paragraph". The live version shows a disabled "In Summary". If the slot was edited by hand in the Summary since its last send, a dialog asks before replacing.
- Drafts made before paragraphs each get their own paragraph (migration).

### D-102 — Drafting: Format before Paragraph; choose the target, then send
Status: Approved (2026-12-09). Tyler: Format should come before Paragraph; the send button's arrow wasn't read as part of a button group, so picking a paragraph unexpectedly sent the draft.
- Form order: Reading · Format · Paragraph · Objective.
- Draft actions: a ghost "To Paragraph N ⌄" menu only sets the target (check mark on the current one, "Its paragraph" on the draft's own); a separate primary button does the sending and says what will happen: "Replace paragraph N" or "Add to Summary" (new paragraph, or one not in the Summary yet). The version already in its paragraph shows a disabled "In Summary" until another target is picked. No split buttons.

### D-103 — Drafting: no paragraph picker on the draft
Status: Approved (2026-12-09). Tyler: "we can get rid of the paragraph dropdown now that we ask for the paragraph in the form before generation." The "To Paragraph N ⌄" menu (D-102) is removed. Each version sends to its own paragraph: "Replace paragraph N" when that paragraph is in the Summary, "Add paragraph N to Summary" when it isn't, and a disabled "In Summary" once it is. To draft for another paragraph, use Draft again / Edit and pick it in the form. The D-102 rule (a destination menu never performs the action) stands.

### D-104 — Key findings: one card each, linked to its passage, add some or all
Status: Approved (2026-12-09). Tyler: each key finding in its own card showing which file it came from; clicking the card shows where it is in the document; add one to all findings into the paragraph. Answers: checkbox on each card plus Select all (all on by default); selected findings are added to the end of the paragraph (nothing replaced); clicking opens the file at the passage and highlights it; findings stay editable inline.
- Data: a Key findings draft holds `findings` [{head, text, fileId, file, cite, quote, lens, on, added}], built from each file's key passage (`pkKeyPassage`: first sentence of the key line, in English where there's a translation). Older findings drafts are rebuilt the same way.
- Card (`PkFindings`): checkbox · editable heading and text (checker underlines apply) · source line "file · p. 2" (and "Added" once sent). Clicking a card or its source fires `pk:showquote` + `pk:hoverquote` with the quote; `PkText` finds the words and fills them with the same yellow as hovered quotes; the card gets a matching yellow ring. Clicking elsewhere clears it.
- Send: "Add all 4 findings to paragraph N" / "Add 3 of 4 findings…", disabled at 0. Appends after the paragraph's last block (or adds the paragraph at the end); no replace confirmation since nothing is overwritten.
- Refine on findings: Shorter, More formal, Plainer apply to each finding's text; Longer is hidden; Regenerate rebuilds the findings from the files.

### D-105 — Undo and redo in the report editor
Status: Approved (2026-12-09). Tyler: "add an undo feature in the WYSIWYG header next to the settings button."
- Toolbar, right side: Undo · Redo · divider · Writing rules (Lucide undo-2 / redo-2 icons, ghost icon buttons, disabled when there's nothing to undo or redo). ⌘Z / Ctrl+Z undoes; ⇧⌘Z / Ctrl+Y redoes.
- The report keeps its own history (up to 100 steps), so undo covers what the browser's built-in undo misses: typing (grouped into bursts that pause for 0.8 s), accepted suggestions, formatting, and quotes or Donovan drafts sent into the report from elsewhere. Each undo saves like an edit.

### D-106 — Tasks workflow picker: no icon
Status: Approved (2026-12-10). Tyler: "on the task page remove the icon from the dropdown." `TasksWfMenu`'s ListSelect options drop the `lead` workflow icon; each row is the workflow name with "N open" under it.

### D-107 — Board card top row: type icon, then ID; "View full request"
Status: Approved (2026-12-10). Tyler asked what separates "Continue working" from "Open request" in the Details panel (the first opens this task in the editor at its step; the second opens the whole request page) and chose to keep both with the second relabelled "View full request". He also asked for the request type before the request ID on cards, as its icon only.
- Card top row: `LeTypeIcon` (22px tinted tile; the type name is its tooltip and accessible name) · request ID · Details. The type label text is gone.
- `LeCardDetails`: secondary button reads "View full request" (tooltip: every part, the requester, history and manager actions).

### D-108 — Filters on the Tasks board; one shared FilterPopover
Status: Approved (2026-12-10). Tyler: "We need filters, use the style guide to determine how we handle filters and have it by language, by person, by type, due soon, etc."
- Pattern (already in the Language Exploitation queue, now shared as `FilterPopover` in shared.jsx; `LeFilter` uses it): a secondary "Filter" button (filter icon; reads "Filter · N" and turns accent when filters are on, per "Not a chip: a control that opens a menu is a .btn btn-secondary") opens a popover of checkbox groups with counts and "Clear all". Applied filters show below the toolbar as removable chips (`.chip` + `.chip__x`) with a ghost "Clear all".
- Tasks (board and list): Language Exploitation groups Language · Person (anyone on the card) · Request type · Due (Overdue / Due within 48 hours / Due in 2 days or more); File Triage groups Person · Kind (Files / Packages). Options and counts come from the current workflow's tasks; values within a group are OR, groups are AND. Filters reset when the workflow changes. The header summary reads "N open in X (of M)" while filtered. Hidden on Calendar.

### D-109 — "Style guide" in the avatar menu; the modal says it isn't the design system
Status: **Superseded by D-121.** Approved (2026-12-10). Tyler: "Update the link in the avatar menu to Style Guide. and make sure its clear in the modal that this is the style guide not the design system."
- Avatar menu item: "Style guide" (was "Design system").
- Modal header: "Style guide", with a muted line: "Live examples of the components as they ship. The written rules are in the design system (DESIGN_SYSTEM.md), not here." Dialog and iframe labels read "IMIN style guide".
- style-guide.html: page title "IMIN · Style guide"; the first section is "IMIN style guide" and opens "This is the style guide, not the design system: a live reference…".
- Naming: the design system is the written rules (DESIGN_SYSTEM.md + DECISIONS.md); the style guide is the live page of examples.

### D-110 — Tasks header: coloured, clickable due counts with scope
Status: Approved (2026-12-10). Tyler chose coloured counts that set the Due filter, and naming the scope.
- Header reads "N open for you in X" (or "for your teams"), then "· 1 overdue" in red and "· 2 due soon" in orange, each only when above 0. Counts use the cards' rule (`dueBand`: overdue, under 48 hours) and follow scope and every filter except Due.
- Each count is a toggle button (`.tasks-duebtn`, aria-pressed): clicking adds that Due filter (it appears as a chip), clicking again removes it. Hidden on Calendar.

### D-111 — Folder details: pick several topics or file types, then search
Status: Approved (2026-12-10). Tyler: topics should toggle on and allow several at once instead of click-and-go, with a button in the card heading to search with them; use the interactive chip style; same for folder composition.
- File topics are `.chip` toggles (aria-pressed; accent when on) with the file count in a small tag. Folder composition tiles are toggle buttons (`.fd-kind`: accent border and tint, check icon when on; disabled when a type has 0 files).
- When anything is picked, the card heading swaps its note for Clear (ghost) and "Search 3 topics" (primary, search icon; "+ 2" when the other card also has picks). One search uses both: topics as Include filters, file types as Type filters on Content Explorer, opened on that folder.
- results.jsx accepts lists for `__searchInclude` and `__searchTypes`; picked kinds (Documents, Videos…) narrow the results to those types and show in the File type filter.

### D-112 — "Due soon" never includes overdue; demo shows 4 overdue; demo times stay current
Status: Approved (2026-12-10). Tyler: "Due soon should exclude overdue. Also change it so there's only 4 overdue."
- Every "due soon" / "due in 24 hours" count now starts at now (`dueAt >= now`): the translator's Due soon card, the manager's Due in 24 hours card, `leDueSoon` (team workload) and the card tone. Overdue is only ever counted as overdue.
- Seeds give exactly 4 overdue tasks across steps: TR-1039 (Assigned, 4h), LX-2043 (In work, 1d), LX-2052 (In work, 2d), LX-2050 (In QC, 12h). TR seeds now carry `createdAt`; TR-1039 used to read as overdue by decades.
- `demoFresh` (translation.jsx): the translation and Language Exploitation stores save a `_at` time; on load, every stored timestamp moves forward by the time since that save, so relative due times don't go stale between visits. A store saved before this has no `_at` and is reset to the seeds once.

### D-113 — Board: min column width, sideways scroll, icon-only Details on narrow cards
Status: Approved (2026-12-10). Tyler: "At smaller sizes remove the details label and leave just the details logo. Also … set a min width of the board columns and add a horizontal scroll."
- Board columns are `minmax(240px, 1fr)` inside `.kboard-scroll` (overflow-x auto, keyboard-focusable, labelled "Board columns").
- Language Exploitation cards are size containers; under 236px wide the Details button drops its label and becomes a 26px square with the panel icon (aria-label "Details for LX-…", tooltip "Details").

### D-114 — "Language Exploitation" is now "Language Support"
Status: Approved (2026-12-11). Tyler: "Change language exploitation every where in the app to Language Support: Workspace dropdown, tasks dropdown, page header, etc."
- Renamed in every visible place: workspace menu and list (data.jsx), Tasks workflow picker and header (`WF.translation.label`), the workspace page header, the task editor breadcrumb, Preferences (start page, notification group), Labs, Ask Donovan's summary, onboarding tour copy, the File Triage note about cancelling translations, and the style guide. DESIGN_SYSTEM.md uses the new name; entries above this one keep the old name as history.
- Code names stay (`le2`, `LE_*`, `leTaskCards`…), so stored data and links are unaffected.

### D-115 — Every file shows its 10-character file ID
Status: Approved (2026-12-11). Tyler: every file has a unique 10-character identifier, used almost more than the file name; it should appear on Content Explorer cards, in the metadata and wherever a file is named, and be searchable.
- Format: 10 uppercase letters and digits without the look-alikes 0, O, 1, I and L, e.g. TWYR5CN45N. The prototype derives it from the file name (`fileUid`), so one file has one ID everywhere.
- Shown as `FileUid` (shared.jsx): a quiet mono tag (`.fuid`); with `copy`, a copy button beside it.
- Where: Content Explorer list, compact, grid and table views; Metadata (first row "File ID", with copy); package viewer file picker, Attachments, report Details attachments, Sources list and key-finding sources; File Triage queue rows (replacing the internal F- number) and the Justify header (with copy); Language Support queue rows, request page header (with copy), board cards, stacks and the Details panel.
- Search: a query that is exactly a file ID shows just that file and opens it.

### D-116 — Knowledge Share: strength test and direction (in planning, not built)
Status: **Superseded by D-117.** In planning (2026-12-11). Tyler asked to strength-test the workspace's original ideas and his own (highlight text, add it with a note, share with the team; help a successor take over).
- Today the workspace is a static mockup: banner totals, six article cards, connected sources (Notion, Confluence, OneNote, Slack, SharePoint, local notes), "Suggested to capture" from personal notes, and a Capture button that only shows a toast.
- Decided so far: capture from the package viewer's text popup only for now; items hold know-how (methods, patterns, sources, contacts, pitfalls); facts about a subject go to its entity profile; items sit in collections by topic or case, plus optional tags; visible to my team by default, private as an option; handover through a pinned "Start here" path and ownership transfer.
- Assumed (Tyler didn't choose; open to change): replace live source sync with a one-off "Import a note"; keep suggestions but source them from in-app signals (often-cited passages, repeated Donovan questions, translator notes), not personal notes; keep articles, built from items; swap banner totals for reuse numbers; items inherit the source file's classification and readers without access see the note and "Source restricted"; team notes show as a marker on files, feed Ask Donovan, and the capture form suggests a collection.
- Risks to design around: a pile of fragments with no synthesis; overlap with report quotes; classification across need-to-know; staleness.
- Update 2026-12-11 (round 2–3): Tyler confirmed the assumptions above. An item holds quote (with file ID, page, version), a required note, a kind (Method · Pattern · Source · Contact · Pitfall), its binder, optional tags, author, date and classification. Groups of items are called **binders** (not collections). Binder access: Can view · Can add · Can manage, granted to people, my team, or everyone; a new binder defaults to "My team can add; I manage". Success is judged by reuse (items opened, cited or used by Donovan in 30 days) and handover readiness (a Start here path per role, its age and owner). Still in planning; not built.

### D-117 — Knowledge Share, core build
Status: Built (2026-12-11), first pass of D-116. Replaces the static mockup (articles, connected sources, suggested capture, banner totals).
- Capture: the package viewer's text popup gains "Knowledge Share" (bulb). The dialog shows the quote with its classification, file, file ID, page and version; a required note ("The note is what makes the quote reusable"); Kind (Method · Pattern · Source · Contact · Pitfall); Binder (last used preselected, or "New binder…"); optional tags. Hint: facts about a person or company belong on their profile.
- Marker: in the package viewer's file row, "N team notes" (ghost) opens a menu of the items on that file; picking one highlights its passage; "Open Knowledge Share" goes to the binder.
- Workspace: binder cards (name, description, owner, item count, Start here count, access summary, uses in 30 days); right rail with Reuse (uses in 30 days, most-used items) and Handover (each binder I own: Start here set up or not).
- Binder page (`PageHeader` with Back): owner, access line, my level; Start here (numbered, pinned, reorderable by managers); All items with `QueueToolbar` search (notes, quotes, file IDs) and `FilterPopover` (kind, added by, tag). Item card: kind, author, age, uses; the note first; the quote (classification band; "Source restricted" when I lack access); source link opens the package at that file and version with the passage highlighted (`__pkOpenAt`) and counts a use.
- Access dialog: owner with "Hand over to…" (the old owner keeps Can manage); My team, Everyone and named people each at No access / Can view / Can add / Can manage. New binders: team can add, I manage.
- Store `imin_ks_v1` (kept current with `demoFresh`), seeded with three binders and six items on PKG-0412's files.
- Second pass (not built): suggestions from in-app signals, articles built from items, Import a note, Ask Donovan using items, handover readiness by role.

### D-118 — Every SegControl folds instead of overflowing
Status: **Amended by D-119 and D-147.** Approved (2026-12-12). Tyler: the dashboard's My tasks toggle (All · Folders · Justifications · Packages) overflowed its card on a phone; buttons should keep at least 12px padding each side and fold into ⋮ one at a time, as the package viewer's Details tabs do (D-074/D-075). He asked whether this belongs in the design system or the style guide.
- Where it lives: the **rule** is in the design system (DESIGN_SYSTEM.md: how a toggle group behaves when space runs out; the 12px minimum); the **style guide** shows a live, resizable example of it. The component (`SegControl`) carries the behavior, so screens get it without opting in.
- `SegControl`: `overflow` now defaults on (off for icon-only controls; `overflow={false}` opts out). Fold order: from the end, one at a time; the selected option always stays visible.
- Space available: in a one-line flex row, other non-growing items' widths are subtracted first, so a toggle sharing a toolbar folds before it overflows. In a wrapping row it gets its own line first, then folds.

### D-119 — The fold rule applies to every button group
Status: Approved (2026-12-12). Tyler: "This rule should be adopted on all button groups within the application."
- Hand-built groups replaced by `SegControl`, so they share D-118's behavior (12px minimum padding, fold into ⋮ one at a time, selected option stays visible): Content Explorer result-type tabs (were a scrolling strip), review-status tabs, results View (icon-only), Overview "Group by"; Explore Browse tabs, Explore layout (icon-only), folder filter toggles; People & entities kind tabs; Metrics date range; package viewer Details · Summary · Findings · Actions tabs (with the "new" dot); Ask Donovan Chat · Drafting · History.
- New `variant="underline"` on SegControl draws the same control as underlined tabs for page and panel tab strips (`.seg-control--underline`; counts as pills). `.seg-host` gives a strip the full row so it measures the right space.
- Left as they are: the notifications/agent fleet tabs (two tabs in a fixed 360px popover, can't run out of room) and the package viewer's version switch (already folds, D-073).

### D-120 — Narrow space: headers wrap, rows stack, tables never clip
Status: Approved (2026-12-12). Tyler showed the dashboard on a phone: "Requests Queue" squeezed to one word per line beside its buttons, Files watching names truncated beside full-width pills, and the requests table clipped its Type column. He asked whether this is just responsive design or a rule. Answers: tables drop optional columns, then stack; rules respond to the container's width, not the screen; build them into the shared components.
- Card header (`SectionHead`, `.sec-head`): title block has a 240px minimum; the actions wrap onto their own line beneath it instead of squeezing the title.
- List rows (`.lrows` container, `.lrow`, `.lrow__main`, `.lrow__trail`): under 460px the trailing pill, date or button drops under the text, lined up with it; the name gets the full row. Applied to the dashboard's My tasks and Files watching.
- Tables (`.tbl`): any element that directly holds a `.tbl` is a size container. Columns marked `.tbl-opt` hide under 640px; under 480px each row stacks (first cell full width, the other cells as one wrapped line, the actions cell at the end; the header stays for screen readers). The dashboard's Submitted column is optional.
- `Queue` tables: same stacking under 480px (they already drop columns marked `hide`).
- Style guide: "Narrow space" section with a resizable example of all three.

### D-121 — Design system, style guide and decisions in one modal
Status: **Amended by D-122 and D-123.** Approved (2026-12-12). Tyler asked where the design system lives (the avatar menu opened only the style guide). It lived only as DESIGN_SYSTEM.md and ds-audit/DECISIONS.md in the project and repo. Answers: one modal with tabs; the decisions log as a third tab.
- Avatar menu: "Design system & style guide" opens `DesignDocsModal` (docs_reader.jsx) with underline tabs **Design system · Style guide · Decisions**; the header line under the title says what each tab is and its source file.
- Design system: DESIGN_SYSTEM.md rendered by a small markdown reader (`dsMarkdown`: headings, lists, tables, code, quotes, bold, links), with a contents rail of sections and a search that jumps to the first match and flashes it.
- Style guide: the existing live page.
- Decisions: every "D-nnn" entry, newest first, collapsible, searchable by number or keyword.
- The files stay the source; the modal always reads the current versions. Supersedes D-109's single "Style guide" link.

### D-122 — Design docs modal: tabs on their own row
Status: Approved (2026-12-12). Tyler on a phone: "I can't see the top tabs." The title, subtitle, tabs and close button shared one row, so the tabs were pushed off screen. The header is now two rows: icon, title, subtitle (wraps) and Close; then the Design system · Style guide · Decisions tabs across the full width, folding into ⋮ if they still don't fit (D-118/D-120).

### D-123 — Decisions log is repo-only
Status: Approved (2026-12-12). Tyler: "move decisions to the repo only." The Decisions tab is removed from the design docs modal; it now has Design system · Style guide. ds-audit/DECISIONS.md stays in the project and repo. Supersedes the third tab in D-121.

### D-124 — Design docs readable on phones
Status: Approved (2026-12-12). Tyler: the style guide's text was mis-sized on his phone and cards ran off the side. Causes: iOS inflates text it thinks is too small ("text autosizing") and lets an iframe grow to its content's width.
- `text-size-adjust:100%` on the app (styles.css) and the style guide, so text renders at its set size.
- The style guide iframe is pinned to the modal's width (`width:1px; min-width:100%`); the style guide page hides sideways overflow, its single-column phone layout uses `minmax(0,1fr)`, and its resizable demos start at `min(…px, 100%)`.

### D-125 — Tabs never move when you switch them
Status: Approved (2026-12-12). Tyler: the modal's subtitle changed with each tab and wrapped to a different number of lines, so the tabs jumped up and down. The subtitle is now one fixed line ("The rules and the live examples, side by side"), cut with an ellipsis if it doesn't fit. Each tab's own content says what it is.
- Rule: nothing above a set of tabs may change size when the tab changes. Text that describes the active tab goes inside the tab's content, not above the tabs.

### D-126 — Translation editor: the file as it is, segment settings, side by side
Status: Approved (2026-12-12). Tyler: the left side should be a file viewer; a document can't realistically be rebuilt so that every line is a segment. Translators need a choice between original and text box side by side, or stacked as today.
- **File viewer (documents and email):** shows the pages as they are: letterhead, tables, stamps, sentences sharing paragraphs. Page X of N, zoom 80–150%, and a hide button that leaves a 48px rail. Below 1280px the file starts as the rail. Media, images and messages keep their own source views (player and cues, region boxes, numbered messages).
- **Highlights:** the active segment is strong (accent); the others are tinted faintly by status (to do grey, draft amber, confirmed green), so the page doubles as a progress map. Clicking a highlight opens that segment; selecting text still works. Production: Apryse WebViewer. Segmentation saves each segment's page and text range, and `getTextPosition` gives the quads for a `TextHighlightAnnotation`; text search is only the fallback. Prototype: CSS Custom Highlight API.
- **Can't find it:** a page with no text layer (a scan without OCR) can't be marked. A warning band says so and the viewer goes to the page (or offers "Go to page N" when following is off).
- **Segment settings:** a settings icon in the segment bar opens a Popover (not a modal: changes apply live). Saved per translator (`imin_le_segset`). Layout (Stacked · Side by side), Highlights in the file (All, by status · Current · Off), Keep the file in step (Off · Follow · Lock scroll), After Confirm, go to (Next segment · Next unconfirmed), Auto-fill ≥85% (moved out of the bar). Highlights and file sync show only for documents. Five settings is the ceiling.
- **Lock scroll** was asked for alongside "Follow in the file"; they're one setting with three values rather than two that contradict each other.
- **Side by side:** original left, translation right. Closed rows show both, up to three lines each. The open row has the original and term chips on the left, and the text box with the machine translation under it on the right. Under 560px of column it stacks (container query, D-120).
- **Side panel** (Terms · Request · History) now starts closed.

### D-127 — The segment button says "Confirm"
Status: Approved (2026-12-13). Tyler: "The confirm button on a segment should only say confirm." It was "Confirm & next" or "Re-confirm & next". Where it goes next is a setting (After Confirm, go to), so the label shouldn't promise it; the tooltip names the shortcut and the destination.

### D-128 — Translator speed, batch 1: memory, repeats, pre-fill, resume, review
Status: Approved (2026-12-13). Tyler asked how to make translators faster with the term base and AI. Agreed priorities: translation memory and repeats first, then the active term base (batch 2). Nothing is ever confirmed for the translator.
- **Translation memory:** on the open segment, a "Past translation" box sits above the machine translation: "Exact match" or "93% match", where it came from (LX-2041 · this matter, or Approved library), and Use. A fuzzy match shows the original then → now with the changed words marked. Matches under 70% are hidden.
- **Privilege boundary:** memory only draws on the same matter (caseId) plus an approved library of generic phrases cleared for reuse anywhere. Other matters' translations are never shown, not even as a count. (Demo: LX-1873 is in another matter, so segment 4 gets no match.)
- **Repeats:** confirming a segment fills every identical sentence in the file that is empty (or holds an older repeat) as a draft, "repeat of 3", with a notice saying how many.
- **Pre-fill at task start:** exact memory matches, then repeats, then machine translation ≥85% (auto-fill) are filled in as drafts when the task's segments are made. "To do" then counts only segments that need translating from scratch.
- **Where the editor opens:** the segment a QC note names, else the first to do, else the first draft.
- **Review drafts:** a button in the segment bar (with count) opens a review screen in place of the list: every draft side by side with where it came from (exact match, repeat, machine %, edited, your draft). Open takes you to the segment. Confirm N is enabled only after you've scrolled to the end. It replaces the bulk "Confirm all drafts", which let people confirm text they hadn't read.
- The segment bar stays on one line: the progress label gives way first.
- Known gap, for batch 2: a fuzzy match can carry an old number ("Section 9" vs 7). The quality checks for numbers will flag it.

### D-129 — A confirmed segment shows "Confirmed", not a button
Status: Approved (2026-12-13). Tyler: after Confirm, the button should go away and come back if the segment changes. A confirmed segment shows a green "✓ Confirmed" status and Next (instead of Skip). Editing the text turns it back into a draft, and Confirm returns.

### D-130 — Translator speed, batch 2a: active term base and term requests
Status: Approved (2026-12-13). Tyler: translators can add terms, but a translation manager must approve them. Pending terms are visible to nobody, the proposer included. Requests live in the term base; managers get a summary card on the queue, not rows in it; translators see their own requests in the editor's Terms panel.
- **Only approved terms are used** anywhere in the editor (chips, underlines, checks). Approved requests join the base entries.
- **Term chips** are numbered: click or Alt+1–9 inserts the English at the cursor, with spacing handled. "Propose a term" on the segment opens the Terms panel with the form filled from the words you selected in the original, and the sentence kept as context.
- **Machine translation** says "Uses N approved terms" when the suggestion contains them. Production: terms are sent with the text as an MT glossary, so the suggestion uses them in the first place.
- **Proposal form:** "Send for approval", warns about duplicates (already in the base or already waiting), says it can't be used until approved.
- **Your requests** (Terms panel): Waiting for approval · Approved (by whom) · Not approved, with the manager's reason.
- **Term base → Term requests tab** (count badge): Waiting · Decided. Each request shows the term, the sentence it came from (term marked), proposer, request and age. Approve, Edit then "Approve with edits", or Don't approve, which needs a reason that goes back to the translator. A manager can't approve their own request.
- **Queue card** for translation managers: "Term requests" with the waiting count, hidden at zero; its list ends with "Review in the term base", which opens the tab. The card row now fits five cards (auto-fit, min 200px).
- Store: `imin_le_termreq`.

### D-131 — Translator speed, batch 2b: quality checks and shortcuts
Status: Approved (2026-12-13).
- **Checks on every translated segment:** a required term missing ("“Chipre” should be “Cyprus”", with Insert "Cyprus"), a number in the original but not the translation or the reverse (142.500,00 and 142,500.00 count as the same), and a translation identical to the original. Shown in an amber list under the text box, as "· N issues" on closed rows, on the review screen, and as an Issues filter (shown only when there are issues).
- **Submit for QC with issues** opens a dialog listing them: Fix them (opens the Issues filter at the first) or Send anyway. It warns; it doesn't block, because some flags will be wrong.
- **Shortcuts:** ⌘/Ctrl+Enter confirm, Alt+↓/↑ move, Alt+1–9 insert term, Alt+M copy machine translation, Alt+P use past translation, Alt+I next issue, ? shows the list (outside a text box). A "Shortcuts" link sits in the hint line under the text box; Copy and Use show their shortcut on hover.
- Demo: LX-2073 segment 4 carries the text Lucía returned ("…the Helios account."), so the missing-term check shows out of the box. Applied once.
- Known limits: the term check is a substring match, so inflected forms ("Cyprus's") pass but a correct synonym fails; and confirming isn't blocked by an issue.

### D-132 — Term base uses the standard page header
Status: Approved (2026-12-14). Tyler: match the term base header to every other page. It had two headers: the app's title-only "Term base" band, then a hand-built band with its own crumbs, a hand-built tab strip and the primary action.
- One `PageHeader`: title "Term base"; breadcrumb shows where you are inside it (Glossaries › Literary Gold Copy · Term requests · Review queue); the primary action (New glossary / New term) on the right.
- The sections are an underline `SegControl` with icons and counts on their own row under the header, at page width (D-119).
- "Review Queue" → "Review queue" (sentence case).
- The app skips its generic header for this page, as it does for Tasks.

### D-133 — One term base, built for Language Support
Status: Approved (2026-12-14). Tyler asked whether the term base still held up after the Language Support work. It didn't: it was English → Spanish, literary and medical content, voted variants and expert ratification, and a separate store from the editor's Terms panel, so an approved term never reached translators. Decisions:
- **Into English only.** Content replaced: finance, corporate, shipping and legal terms plus names, for Arabic, French, German, Russian, Spanish and Turkish.
- **Scope:** a shared library plus a list per matter (Helios 22-1187, Henderson 21-0934). A task sees the library and its own matter, never another matter (same rule as translation memory, D-128). The usage section of a term follows the same rule.
- **One approved translation**, then "Also acceptable" (with when) and "Don't use" (with why). No votes, no "Gold Copy" or "Level-Expert" labels.
- **Names are their own type:** original script, approved English spelling, spellings seen in files, and "keep as is" for registered names. The editor's quality check flags any "don't use" translation or seen spelling, and an acceptable alternative satisfies the missing-term check.
- **One queue, Requests:** new terms, changes, retirements and imported rows. Managers edit and retire directly (logged in the history); translators propose and suggest. A manager can't approve their own request; an import can be approved by the manager who imported it, one row at a time.
- **Import:** a spreadsheet becomes requests; rows already in the base are skipped.
- **Term detail:** approved translation and note, also acceptable, don't use and spellings seen, How it's doing (inserted by translators, flagged missing; a warning when it's often missed), Where it's used (open requests and past translations in scope), History.
- **Page vs panel:** the page is where terms are managed; the editor's Terms panel is where they're used (library + this matter, with "Open in term base" on each term). Both read one store (`imin_tb_v2`) and one request store (`imin_le_termreq_v2`), and "Propose a term" uses the same form in both places.
- The editor counts usage: inserting a term chip adds to "inserted"; confirming a segment that misses a term adds to "flagged missing".
- Translator role (dashboard role "translator") sees Propose a term, Suggest a change, Suggest retiring and "My requests"; managers see Import, New term, Edit, Retire and the full queue.

### D-134 — Glossaries inside the term base
Status: Approved (2026-12-14). Tyler questioned dropping the glossary cards in D-133. We checked how memoQ, Phrase and Trados handle it: a term base is the same thing as a glossary, and a project uses several, ranked, with one place new terms go. Decisions:
- **Naming:** the page stays "Term base"; its units are glossaries.
- **Four kinds, owned by people:**
  - **Matter glossary**: one per matter (people, companies, accounts, nicknames). Owners: translation managers + the matter lead.
  - **Supplied glossary**: a list handed over from outside (client, co-counsel, regulator). Records who supplied it, the file and the version; kept exactly as supplied (read-only); attached to matters; "Load new version" adds a version. Replaces "client glossary", because IMIN has no client record and the client isn't the only outside source.
  - **Office glossary**: an office's own list (HQ, Gulf…). Applies to work by that office's linguists.
  - **Shared library**: general terms for every matter. Owners: translation managers.
- **Order when glossaries disagree:** matter, then supplied, then office, then shared library. The answer from a higher glossary wins, but translators always see the others: in the Terms panel ("Helios client glossary says payer. Shared library…"), as ≠ on the term chip with a tooltip, and in the term's detail ("Where both apply, … wins"). Using a lower-ranked answer is flagged by the quality check.
- **Disagreeing with a supplied term:** add the term to the matter glossary; the form requires "Why this matter differs", shown to translators and reviewers. Example: the client says "Helios Trading Ltd", the matter keeps "Helios Trading S.L." because filings use the registered name.
- **Owners:** each glossary names its approvers (one or more people). Owners edit directly (logged); others propose. Requests go to that glossary's owners only; nobody approves their own request. The Language Support queue card counts only requests you can approve.
- **Where proposals go:** the matter glossary by default (safest for privilege); the translator can choose the library or their own office instead. Supplied glossaries never take proposals.
- **Landing:** one search across every glossary, the ordering rule in a line, then glossary cards (kind, name, scope, term count, languages, waiting requests, "often missed", owners or attached matters). A card opens the glossary: its header (kind, description, approvers or supplier/file/version), search, filters, list and term detail.
- **Import:** "A list from outside" creates a supplied glossary (name, supplier, matters); "Terms for our glossary" turns rows into requests for a glossary you own.
- **Privilege:** usage sentences come only from the approved library and the glossary's own matter(s).
- Stores: `imin_tb_gloss_v1`, `imin_tb_v3`, `imin_le_termreq_v3`.

### D-135 — Supplied glossary versions; matter glossaries made automatically
Status: Approved (2026-12-14). Tyler wanted a history of changes and the ability to revert.
- **Every version keeps its full list** (file, who loaded it, when, terms). "Versions · N" on a supplied glossary lists them, newest first, with what each changed (added · changed · removed) and which is in use.
- **Load new version** shows what will change before it goes live: added (green), changed (amber, old struck through → new), removed (grey). If a matter override touches a changed term it says so (e.g. the client now uses “Helios Trading S.L.”, so the Helios matter's override may no longer be needed).
- **Restore** any earlier version: it becomes the newest version (v4 = copy of v2); nothing is deleted. Removed terms are retired, not erased, so their history stays.
- **Matter glossaries are created with the matter's first task**, empty, owned by the translation managers and that task's linguist. Translators always have somewhere to propose matter terms.
- Open: what happens to a matter's glossary when the matter is closed (asked separately).

### D-136 — Archiving a matter glossary
Status: Approved (2026-12-14). Closed ≠ deleted: a closed matter's records still exist (read-only) until its retention period ends; only then are they destroyed. A matter glossary follows the same path.
- **Owners archive it by hand** ("Archive glossary") until IMIN matters have an Open/Closed status; then closing the matter will do it.
- **Before archiving**, owners can keep general terms (type Term, not names, and not already in the library) by moving them to the shared library or their office glossary: added directly if they own it, otherwise sent as requests. A warning asks them to check a term reveals nothing about the matter.
- **Archived:** read-only, used by no task, hidden from the main cards (under "Archived glossaries · N"), with a banner saying who archived it and when.
- **Unarchive** by its owners if the matter reopens; logged.
- Deletion follows the matter's retention policy later; it isn't built here.

### D-137 — Safer promotion, quiet disagreement, plain names, even cards
Status: Approved (2026-12-14).
- **Promoting a matter term** (when archiving) can't carry matter detail across: only the term moves, never its note (the person promoting writes a new, general one); a scan blocks the term if its text or new note mentions the matter's names (its glossary's people, companies and spellings), its case number or name, or a 10-character file ID; and it always goes to Requests, so a different owner approves it, even if you own the destination.
- **Glossaries may disagree.** Using another glossary's answer is a quiet note under the text box ("Helios client glossary says “payer”. Shared library says “originator”, shown first here."), not an issue, and doesn't warn at Submit. Wording elsewhere says "comes first", not "wins".
- **Plain names for the four types:** Matter, From outside, Office, Shared ("From outside" replaces "Supplied"; the glossary itself is still called "Shared library").
- **Glossary cards:** no grouping by type; type is a label on each card. Every card has the same rows, each one line (type, name, where it's used, terms and languages, status line, owners or supplier), so the grid lines up. Sorted A to Z by default; Sort offers Recently updated, Most terms and Waiting requests, remembered per person.

### D-138 — Comparison: "By matter + table" vs cards on the Glossaries tab
Status: **Superseded by D-139.** Prototype comparison (2026-12-14). Tyler asked to see the recommended landing next to the cards. A View switch (By matter · Cards) sits next to the search; the choice is remembered. Not decided yet: pick one, then remove the switch.
- **By matter:** "What applies to a matter". Pick a matter (yours first, marked "your tasks"). The chain shows the glossaries a task on that matter uses, in order, each clickable with its term count. Then one list of every term that applies, starting on the language of your tasks there: each row shows the first answer with its glossary tag, and any other glossaries' answers under it. "Only terms with more than one answer" filters to disagreements. The list scrolls inside a 460px box so the table below stays in reach. A row opens the term in its glossary.
- **All glossaries table:** Name, Type, Used on, Terms, Owners, Waiting, Updated. A to Z by default; every column but Used on and Owners sorts (click again to reverse). Narrow: optional columns drop (D-120).
- **Cards:** unchanged (D-137).

### D-139 — Glossary cards follow Explore › Folders; list view; favorites (replaces D-138)
Status: Approved (2026-12-14). Tyler: each glossary is a card, with the option to view as a list; clean up the cards; favorites; style like the Folders cards on Explore. The "By matter" view is removed: it wasn't clear what it meant, which is a sign users wouldn't get it either.
- **Card** (same structure as a folder card): favorite star · name (one line) · "Type · Updated 2mo ago" (or "· v2" for lists from outside); a meta row with dot separators (terms · languages · where it's used · waiting); then **View terms** (primary) and **Details**.
- **List view** (same as the folder list): star · name and type line (260px) · meta row · View terms / Details. Narrow: the meta row drops (same breakpoints as folders).
- **Browse bar:** count on the left; Favorites chip, Filter (type), Sort (A to Z default; Recently updated, Most terms, Waiting requests), and Card/List layout on the right. Layout, sort and favorites are remembered per person. Default favorites: Helios matter and Shared library.
- **Details:** a side panel like a folder's: star, name, type; description; Terms / Waiting / Updated tiles; Used on, Approvers (or Supplied by and file/version), Languages with counts; an "Often missed" warning; View terms.
- The search across every glossary stays above the bar. The note about disagreeing glossaries moves under the cards.

### D-140 — Term base: back arrow, clearer requests, term in a side panel
Status: Approved (2026-12-14).
- **Back arrow** before the breadcrumb and title (the same secondary icon button as the task editor). Inside a glossary it goes back to the glossaries; otherwise to where you came from ("Back to the task" from the editor's Terms panel, which reopens that task; "Back to Language Support", "Back to Dashboard", …). The app now remembers the previous page for this.
- **Request cards:** the primary button is always **Approve** (or "Approve with edits"); "Retire" as a button on an unapproved request was confusing. The type label says what the request is (New term · Change to a term · Retire a term), and a sentence says what approving does: "Dmitri asks to retire this term (“licence plates”). If you approve, translators stop seeing it; it stays in the history."
- **View term** (was "Open term") opens the term in a side panel instead of leaving Requests: the term as it is now, read-only, with Close and "Open in glossary". You decide the request when you close it.
- **Request views:** To approve (what's waiting on you; matches the tab count) · Yours (what you sent) · Decided. Translators see Yours and Decided.

### D-141 — One signal, one colour: priority is plain text
Status: Approved (2026-12-14). Tyler: the Language Support queue had colour on Priority, Due and Status. Priority follows the due date (D-050), so the due date is the signal and gets the colour; priority uses the regular text colour.
- `TrPriority` renders plain text everywhere (queue, request details, editor, investigator views). The design-system rule allowing Flash/Priority in tone colour is narrowed: when one value is derived from another in the same row, only the source gets colour.
- The queue's Due column now uses the same bands as the Tasks board (D-112): overdue red, under 48 hours orange, later plain. It previously turned orange only under 24 hours.
- Status stays a pill (one per row, D-039). Open question: the QC stages use the warning (amber) tokens, the same colour as "due soon".

### D-142 — More demo requests in the term base
Ten more requests across the shared library, the Helios matter and the HQ office glossary: new terms (German, Turkish, Arabic, Russian, Spanish), changes (a translation and a spelling seen), and a retirement (a Spanish word filed under French). Store renamed `imin_le_termreq_v4` so they appear.

### D-143 — QC stages are violet, not amber
Status: Approved (2026-12-14). Amber (warning tokens) and red mean time and real problems: due soon, overdue, on hold, a missing reviewer. Awaiting QC, In QC, the QC stage and the interpretation Notes stage used amber too, so a row could show amber twice for different reasons. They now use the violet category colour (`--cat-violet` on `--cat-violet-subtle`, 5.3:1), as does the "Ready for QC" card.

### D-144 — Every queue column sorts from its header
Status: Approved (2026-12-14). Tyler: all queues should allow sorting by column headers.
- Built into the shared `Queue`: any column with `value:r=>…` is a sort button. The first click uses the column's natural order (`dir0`: A to Z, soonest, lowest; newest first for Added/Created/Completed), a second click reverses it. The sorted column's chevron is solid, the others faint. `aria-sort` on every sortable header. Empty values always sort last; ties keep the queue's own order (so priority sorting keeps due dates in order within Flash/Priority/Routine).
- `defaultSort={key, dir}` sets the starting order: Language Support by Due (soonest), its archive by date (newest), File Triage files by Added and packages by Created (newest).
- Applied to all five queues: Language Support (File, Language, Priority, Due, Status, Assignees), its Archive (File, date), File Triage files (File, Type, Author, Added, Status), packages and archived packages (Package, Created, Status). The old per-queue sort code is gone.
- Status sorts in workflow order, not alphabetically.

### D-145 — Results table: header filters and saved table views
Status: Approved (2026-12-14). Tyler: the Content Explorer table needs column header filters with inline clear, and a way to create, pick and edit tables (name, columns from a list, drag to reorder, default sort). Answers: views are mine, optionally shared; a view saves columns, order and default sort; filters are fitted to the column type; all four column groups.
- **Called "table views"**, not tables: the data is the same search, only the columns change. Picker is a split button in the Results toolbar, shown only in Table view: `[⊞ View name ▾][+]`. The menu groups Built in / Yours / Shared with you; yours have Edit, others have Copy.
- **Standard** (the old six columns) is built in: it can be copied, never edited or deleted. Name is always the first column and can't be removed; it stays pinned on the left when the table scrolls sideways.
- **Editor** (Dialog lg): Name, Share with my team, then two panes: column checklist by group (Current, File details, Case details, Processing) with search on the left; the chosen columns in order on the right, reordered by drag **or** the up/down buttons (keyboard and screen reader path), × to remove; Sort by default (Relevance or any chosen column) and its order in plain words (Newest first, A to Z, Largest first). Duplicate names are blocked.
- **A view saves no filters**: filters belong to the search, so switching views never hides files silently.
- **Header filters**: a second header row, one control per column, fitted to its kind: text → "Contains…"; pick list (Author, Status, Type, Matter, Language…) → checkbox popover; Modified/Created → date presets; Size → size presets; Duplicates → None / 1 or more. Each active filter has an inline ×, and the toolbar shows **Clear all filters** while any is on.
- **One set of filters**: Type and Status in the header *are* the left panel's file-type and review-status filters, so they stay in step both ways. The other header filters show as chips in the page header like every other filter, and the panel's Clear all clears them too.
- Header click sorts (D-144 rules). The toolbar Sort select shows only in Card and Gallery.
- Demo values for columns the data doesn't have (matter, custodian, language…) are derived from the file name so they stay stable.

### D-146 — Toolbar buttons are secondary buttons; back arrow only below the top level
Status: Approved (2026-12-15). Tyler: the term base toolbar buttons each had a different style; the button and dropdown should use our secondary button, the view toggle is fine. The main term base page doesn't need a back arrow: it appears only on internal pages, the second, third or fourth level of the breadcrumb.
- Term base toolbar: **Favorites** is a `btn btn-secondary` toggle (`aria-pressed`), no longer a chip. **Sort** is a `Menu` opened from a `btn btn-secondary` (sort icon, current order, chevron), no longer a form-field select. **Filter** was already secondary. The Card/List `SegControl` is unchanged.
- New shared rule: `.btn-secondary[aria-pressed="true"]` shows the on state (accent border and text, accent-subtle fill), the same look as an active Filter. Bulk mode on Content Explorer now uses it instead of inline styles.
- Chips stay for removable filter values only (e.g. "Approved ×"), not for toolbar toggles.
- `PageHeader` `lead` back arrow: shown only when the page sits below the top of its breadcrumb. Term base: only inside a glossary (goes back to Glossaries); not on Glossaries or Requests.

### D-147 — Terms open beside the task; Explore browse toggle uses its room
Status: Approved (2026-12-15). Follows D-146: with no back arrow on the term base's main page, "Open in term base" from a task stranded the translator. Tyler chose the side panel. Separately, Tyler: the Explore browse toggle had plenty of room but showed only Searches and ⋮.
- Editor term panel: each term's link is now **View term**. It opens a right-side `Dialog` with `TbDetail peek` (as "View term" in Requests, D-140): title is the term, subtitle "In <glossary>. Your task stays open behind this." Footer: Close and **Suggest a change** (`TbTermForm` mode suggest; not offered for glossaries from outside or archived ones). The translator never leaves the segment, so there is nothing to return to; `__tbReturn` is no longer set.
- Explore browse toggle: its wrapper was sized to its own content, so once the toggle folded into ⋮ it measured only that folded width and never unfolded. The wrapper now takes the row's free space (`flex:1 1 auto`, `display:flex`), so `SegControl` folds only when the row truly runs out of room. Rule: a `SegControl` that can fold must sit in a host that has the available width, not one sized to the control.
- Explore Favorites (Devices, People) is a secondary toggle button, per D-146.

### D-148 — Translation page: filter toggle cap, side rail and sheet, segment comments
Status: Approved (2026-12-15). Tyler's asks plus his answers: review lives only in ⋮; bottom tab bar + sheet on small screens; the dot means unread for you; general comments have their box at the bottom of the panel with no header; nothing is resolved, sortable newest or oldest first, segment order by default; the Request tab becomes Details (request + file).
- **Top bar:** the "Review drafts N" button is gone; the Draft filter covers finding drafts, and "Review and confirm drafts" stays in the ⋮ menu. The filter toggle sits in a host capped at **40% of the bar** (`.lew-bar__seg`), so it folds into ⋮ past that, like every other toggle (D-118). The side-panel toggle button left the bar (the rail replaces it).
- **Settings icon** is Lucide's "settings" everywhere (`settings` now draws it; `settings_lucide` kept as an alias).
- **Side panel** tabs: Terms · Comments · Details · History. Closed, it is a **48px rail of stacked icons** on the right, mirroring the file viewer's rail; each icon opens the panel on that tab, and Comments carries the red unread dot. Open, its header has the tabs and a collapse button.
- **Small screens (< 1024px):** the rail becomes a **bottom tab bar** (icon + label). Tapping a tab slides the panel up as a **sheet** over the view (72% height, handle, scrim, × and Escape close it, tapping the active tab lowers it). The bar is the tab control, so the sheet shows only the tab's name.
- **Segment comments:** no longer a list inside the segment. The segment's **Comment** button shows the count and a **red dot when something is new for you**; it opens a popover headed "Segment N · page P" with the chain and a Comment/Reply box (Enter sends, Shift+Enter new line). Opening it marks it read.
- **Comments panel:** every segment chain as a card whose header links to the segment ("Segment 4 →", scrolls it into view and makes it active) with a "New" tag if unread on arrival and a Reply link; general comments on the task appear as plain comments with no header; the "Comment on this task" box is pinned at the bottom. Sort: Segment order (default), Newest first, Oldest first, remembered. Nothing is resolved or hidden.
- **Details** tab: the request facts plus a File section (name, file ID, kind, length, original language, matter, added).
- Red is used for the unread dot only, as on the header's notification bell.

### D-149 — Panel tabs: icons, no counts; work bar gives the filter toggle room first
Status: Approved (2026-12-15). Tyler, after D-148: hide the progress text before folding the filter toggle; drop the panel tab counts, add icons, and go to icons only when space is short.
- Translation side panel tabs carry an icon each (Terms, Comments, Details, History) and no counts (unread comments are the red dot on the rail). `SegControl iconOnly="auto"`: label + icon when each tab has about 78px, icons only (with tooltips and labels for screen readers) below that. At the standard 340px panel that is icons only; labels return if the panel gets wider.
- Work bar: when it is 620px or narrower, "N of M confirmed" is hidden (the bar stays) and the filter toggle's cap rises from 40% to 60% of the bar, so it folds into ⋮ only after that.

### D-150 — Wider task panel on wide screens
Status: Approved (2026-12-15). Tyler chose a wider panel so the tabs show icon + label on desktop.
- At 1440px and wider the translation task panel is **396px** (not 380: measured, four icon + label tabs plus the collapse button need about 396px). Its tabs sit a little tighter (8px side padding) and the collapse button is the small icon button. Below 1440 the panel stays 340/300px and the tabs show icons only, with tooltips.
- To make room, the file viewer column at 1440+ is 36% (was 40%) of the page, so the segments column stays about 520px at 1440.

### D-151 — Every panel is click-and-drag resizable
Status: Approved (2026-12-15). Tyler: all panels inside the app need to be click-and-drag resizable. Answers: panes and side drawers; remember per panel; handle hidden until hover; no resizing below 1024px.
- One shared component, `PaneResizer` (shared.jsx). It sits on the edge a panel shares with its neighbour and sets a CSS variable in px, on the grid (`on="grid"`) or the panel itself (`on="self"`); layouts read `var(--x, default)`, so the defaults and breakpoints are unchanged until someone drags.
- Behaviour: drag to resize (pointer events, so mouse, pen and trackpad), clamped to a min/max and a share of the space so the middle column never collapses. Widths are remembered per panel (`imin_pane_w`). Double-click or Enter resets to the default. Keyboard: Tab to the handle, ←/→ move 16px, Home/End jump to min/max; it is a `role="separator"` with its value announced.
- Look: the divider line stays as it is; on hover or focus a 3px accent line and a small grip appear, and the cursor becomes col-resize. Hidden below 1024px, where panels stack or become sheets.
- Applied to: translation editor (file or source panel, task panel), translation preview (summary panel), request page (left panel), File Triage (form panel, file details column), term base (term list when a term is open), Content Explorer (filters, results list when a file is open, file details), every side drawer (`Dialog side=…`, remembered per drawer), and Ask Donovan (already draggable; now the same handle look and the same reset).

### D-152 — "What's on this page": a one-screen overview of every page
Status: **Amended by D-153, D-155, D-161 and D-162.** Approved (2026-12-15). Tyler, after Adobe's overlay: a quick snapshot of what everything on a page does, alongside the click-through tutorials, for every page. Answers: Help menu + shortcut; a nudge once per page, never auto-open; callouts are read-only with "Show me" where a tutorial covers the area; numbered markers + list on small screens.
- **Opening it:** the header's ? is now a Help menu: "What's on this page" (shortcut ?) and "Tutorials" (the existing tours). The nav drawer has both. Shift+/ opens it anywhere except while typing, inside a dialog, or on the translation editor, where ? already opens the keyboard shortcuts (the Help menu still works there).
- **The overlay:** the page dims; each described area is cut out with a white ring; a white callout (title + one or two lines) sits beside it. Callouts are placed in reading order, choosing the spot that covers the least, then pushed apart using their real size; if one had to move away from its area, a dashed line joins them. Close with ×, Esc or a click anywhere. Focus goes to × and returns to where it was.
- **Show me:** on the callout for the area a tutorial covers (Explore, search results, Tasks, File Triage, Knowledge Share, Dashboard), it starts that tutorial.
- **First visit:** the first time someone opens a page that has an overview, the ? button pulses and a dark tip says "New here? See what's on this page." with Show me and ×. It hides after ~10s, appears once per page, and never shows before the welcome tour has been seen.
- **Small screens (< 1024px):** numbered markers on the areas and a numbered list in a bottom sheet, with "Take the tutorial" when one exists.
- **Content:** `PO_PAGES` in page_overview.jsx: Dashboard, Tasks, Content Explorer, search results, Language Support queue and translation editor, Term base (glossaries and a glossary), File Triage, Knowledge Share, Metrics, Tools, My profile, Preferences, Labs. Any other page gets the shared parts (breadcrumb, title, page actions, Ask Donovan). Areas that aren't on screen are skipped, so one entry covers a page's states.
- Writing rule for callouts: a 1–3 word title naming the area, then what it does for the user in one or two plain sentences (≤ ~110 characters). No UI jargon, no "Click here".

### D-153 — Page overview readability; Help center placeholder
Status: Approved (2026-12-15). Tyler: white callouts and white dashed lines get lost over white areas; queues, request lists and rows like "At a glance" should call out one item, not the whole row; add Help center to the ? menu. Answers: try dark callouts; blue solid line + dot; first item; Help center as a placeholder for now.
- Callouts are **dark** (`--foreground`, white title, 82% white body, light-blue "Show me"), with a faint light edge and a deeper shadow, so they read on the dimmed page and on white highlighted areas alike.
- Area rings are **accent blue** (2.5px). A callout that had to move away from its area is joined to it by a **solid 2px blue line ending in a blue dot** on the area.
- Lists point at **one example**: the first row of a queue ("A request", "A file"), the first sort header ("Sort"), the first "At a glance" card, the first task row on the Dashboard (plus its kind filter), the first board column and card on Tasks, the first term row, and the term base's Favorites and Sort buttons instead of the whole toolbar. Callout text speaks about "each row/card".
- Help menu: What's on this page · Tutorials · **Help center** (external-link icon, "Coming soon"; for now it says so in a toast and points to the other two). Same in the nav drawer.

### D-154 — Language Support header: Language tools into ⋮; secondary actions fold
Status: Approved (2026-12-15). Tyler: Language tools is overkill in the page header. Recommendation accepted: a trimmed ⋮ menu; Archive and My team fold into it when they don't fit.
- Why: of its three items, Term base is already the header's book icon and All tools is the Tools nav link. Only Transversion is unique, and it's an occasional do-it-yourself task, not queue work.
- Header: Archive · My team (managers) · **New request** (the one primary) · **⋮ More actions**. ⋮ holds "Translate a file yourself" (Transversion), then Term base and All tools as shortcuts.
- Folding: when the title and buttons would collide, My team folds first, then Archive, into the top of ⋮ (above a divider). Measured against the space actually visible, not a fixed breakpoint, like toggles (D-118).
- Rule for page headers: one primary action; occasional or duplicated actions go in ⋮; secondary buttons fold into ⋮ before the title truncates.
- Also: the first-visit "What's on this page" tip now opens rightward when the Help button is on the left half of the screen (the nav burger on small screens), so it no longer runs off-screen.

### D-155 — Page overview: never overlap; call out only what matters; scroll with the overlay
Status: Approved (2026-12-15). Tyler: avoid overlapping at all costs; "Welcome back" doesn't need a callout, so review what's worth calling out; how to handle important things below the scroll. Answers: the page scrolls under the overlay with a "More below" pill; a callout that can't fit is dropped; at most 5 per screen.
- **Priorities.** Every callout has p1 (a newcomer wouldn't understand or find it), p2 (useful) or p3 (nice to know). Obvious things are no longer called out: page titles, greetings ("Welcome back"), breadcrumbs, plain headings. Large areas point at their working part instead (the translation box, not the whole segment).
- **Strict placement.** Highest priority first, at most 5 on screen. A callout is only placed where it overlaps nothing: no other callout, no highlighted area (p1 areas are protected before they're placed), not the ×, not the "More below" pill, and it's never pushed off its spot to fit. Its own area may hold it only when that area is large. If no clean spot exists, it's dropped, and so is its highlight. Real callout heights are measured after the first paint and the layout re-run with them. Areas hidden under the sticky header or another layer are skipped.
- **Below the scroll.** The wheel passes through the overlay to whatever scrolls under the pointer; callouts re-place for what's now on screen. A "More below ↓" pill appears when a described area is further down, and scrolls to it.

### D-156 — Content Explorer header: Search › Results; search chip is a search box; one Filters chip
Status: Approved (2026-12-15). Tyler: the breadcrumb should be Search › Results; the search chip should truncate and be an interactive chip; active filters become one chip with a dropdown that lists them and turns each on and off; remove Keywords from Common filters. Answers: chip with ▾ (amend the rule); off filters stay listed, unticked; keep the search icon, because the chip is a real search box.
- Breadcrumb: **Search › Results** (the query is already in the search chip).
- **Search chip:** a selected-style `.chip` holding a real text box with a search icon. It sizes to the query and truncates with … (≤ 26ch, full text on hover); focused, it widens (≤ 40ch, ring). Enter searches, Esc cancels, × leaves the search.
- **Filters chip:** "Filters N ▾" (accent when any are on; "N of M" when some are switched off). Its menu lists every applied filter as a checkbox row: label, value; untick switches it off but keeps it listed; × (on hover) removes it; Clear all at the bottom. Covers folder, type, source, review status, date, include/exclude, group and table column filters.
- **Keywords** removed from Common filters; the search box is the keyword.
- Chip rule amended: a chip may open a menu **of its own tokens**, shown with ▾. A chip may carry a leading icon only when it is a text input (the search chip). Every other menu opener stays a secondary button.

### D-157 — Explore search field is fully rounded
Status: Approved (2026-12-15). Tyler: the Content Explorer search box looks dated; give just the search portion fully rounded corners.
- The search field is a 56px pill (999px radius): white, 1px border, medium shadow, search icon, input, AI Mode toggle when on, and a round 40px primary Search button. Focus: accent border plus a 3px accent-subtle ring.
- The card around it is gone. "Search within file contents", Query builder and Search history sit on the page directly beneath the field, aligned to its inner padding.

### D-158 — Content Explorer search opens with a question
Status: Approved (2026-12-15). Tyler: a text header above the search, "What are you looking for?", with the subtext "Topic, name, or keyword."
- Centered above the search field: the question (`--text-xl`, semibold, foreground) and the hint (`--text-sm`, secondary text), then the field. Plain text, no gradient, so it doesn't compete with the page title.
- Update (same day): the question, hint and the options row are **left-aligned to the search field's edge**. The question is bold at `--text-2xl`; the hint sits 2px under it.
- Update (2026-12-21): the hint now says what the search covers, on one line: "Search file names and contents, folders, people and devices." (It never wraps; if space runs out it ends in …)

### D-159 — Page widths by page type, plus "Use full width"
Status: Approved (2026-12-21). Tyler: content has one max width on large screens; is that standard? Scoped first: caps are standard but depend on the page's job. Agreed: three widths by page type, a "Use full width" preference that widens overview pages but keeps forms narrow, checked for laptops through 27" monitors (1440/1920/2560).
- Widths, set per page on the main column (`pw-fluid` / `pw-wide` / `pw-narrow` → `--maxw`), so the PageHeader always matches its content:
  - **Fluid (no cap)** for work surfaces: Language Support, File Triage, Tasks, Content Explorer results, AI search results, Clearance, Memos, Briefings, Data Upload, and the term base inside a glossary. Side gutters scale (32–48px).
  - **Wide (1600px)** for overviews (the default): Dashboard, Metrics, Explore, Knowledge Share, Tools, Labs, My profile, request page, person/device/topic/entity pages, term base glossary cards. Past ~1440px of room, card grids add a column (glossary cards go 3 → 4).
  - **Narrow (960px)** for settings and forms: Preferences.
- **Use full width** (Preferences › General, off by default): wide pages become fluid; narrow pages stay narrow. "Dashboards and lists use the whole screen. Forms stay readable."
- Fluid queues give spare room to the file column (File 3.2fr; Language, Assignees and Author 1fr; the rest fixed). The term base list in list+detail is capped at min(40%, 560px) (still resizable) so the term detail gets the room.
- Deviation from the scope: My profile is **wide**, not narrow: its overview is charts and lists, not a form.

### D-160 — Team calendar: people panel, agenda, out of office and holidays
Status: Approved (2026-12-21). Tyler: the translation manager's calendar needs a left panel that defaults to their own calendar, with each team member listed (click a name to see their calendar); a way to add events; translators get the panel too, as a list of their upcoming work, leave and so on. Answers: hovering a name keeps that person in full colour and dims everything else; panel = My calendar · Whole team · members; events are **Leave** and **Out of office** only, plus **Holidays**, which only managers can add (multi-lingual teams observe different holidays); managers add for anyone, translators for themselves; translator panel is an agenda grouped by day.
- **Manager panel** (Tasks › Calendar, 272px, sticky): "Calendars" → **My calendar** (default) · **Whole team** (N away today) · "Your team": each member with initials and today's status (Available / On leave · back Tue / Out 1–5 PM / a holiday name). Click shows only that calendar; **hover dims everyone else's entries to 25%** (in any view, most useful on Whole team).
- **Translator panel**: "Coming up", grouped **Overdue · Today · Tomorrow · This week · Later** (60 days): work due (opens the request), leave and out of office (opens to change), holidays.
- **Add ▾** (primary, in the calendar bar): Leave · Out of office · Holiday (managers only). For managers it's pre-set to the person being viewed. Clicking a future day number adds leave from that day.
- **Leave**: annual, sick or training, first–last day (as before). **Out of office**: all day (a date range) or part of a day (one day, from–to times). All-day out of office and leave mark the person away for assignment; part-day doesn't. Notes are visible only to the person and managers.
- **Holiday**: name, first–last day, applies to the **whole team** or **chosen people**. People it applies to show as away and aren't offered work.
- Chips: away (leave, out of office, holiday) grey with calendar / clock / flag icons; work due blue (accent). Names prefix chips only when more than one person is shown.

### D-161 — Design system reader starts at the edge; first-visit tip stays under dialogs
Status: Approved (2026-12-21). Tyler: a strange empty strip to the left of the design system's contents.
- Cause: the reader was capped at 1200px and centred, so in the wide dialog it left a gutter on the left. Now the contents list starts at the dialog's edge, aligned with the tabs, and only the text column is capped (980px) for reading.
- Also: the "New here? See what's on this page." tip showed on top of open dialogs. It now sits below dialogs and drawers (still above the header).

### D-162 — The welcome modal is a Labs feature, off by default
Status: Approved (2026-12-21). Tyler: add the welcome modal to Labs and hide it.
- New Labs feature **Welcome on first visit** (Workspace & Productivity, beta), off by default. Only when someone is enrolled in Labs and switches it on does the four-step welcome open on a first visit (still once, and "Don't show again" still applies).
- Tutorials are unaffected: Help › Tutorials and the Dashboard's Help center card still open them.
- The first-visit "What's on this page" tip no longer waits for the welcome when the welcome is off.

### D-163 — My profile: standard header, identity card, Edit profile dialog; Preferences links back
Status: **Amended by D-167.** Approved (2026-12-22). Tyler: the My profile header differs from every other page (breadcrumbs belong above the title); Edit profile should open a dialog with editable fields; Preferences has no way back to the profile. Answers: identity moves to a card above Overview; languages only for language roles; remove the Security card; the Account section is what Edit profile edits, so fold it into the top card; Preferences keeps its own page with a link to it; directory fields locked.
- **Header:** the standard `PageHeader`, title "My profile", actions Preferences (secondary) and **Edit profile** (primary). No custom band.
- **Identity card** (top of the content, above Overview): avatar with status dot, name + "You", job title · department · reports to, location, time zone + working hours, member since, languages (translators and translation managers only), and Email / Phone with copy on the right.
- **Account section and Security card removed.** Their details live in the identity card; preferences live on the Preferences page.
- **Edit profile** (dialog): photo (upload/remove), name, phone, location, time zone, working hours; **languages with a level each** (native, fluent, working; add/remove) only for language roles. "Managed by your organization" (read-only, with a lock): job title, department, email, reports to, with "To change these, contact your administrator." Unsaved changes are guarded.
- **Preferences:** breadcrumb **My profile › Preferences** (My profile is a link) and a back arrow "Back to My profile", per the deeper-page rule (D-146).
- Also: Preferences' Theme, Density and other toggles were folding into ⋮ despite plenty of room (their row host is sized to the control, D-147); they no longer fold.

### D-164 — In-page section jumps land below the header
Status: Approved (2026-12-22). Tyler: on My profile, picking a section in the left menu scrolled the section title behind the top bar.
- Cause: the offset left out the 22px privilege notice, and `scrollIntoView` was ignoring `scroll-margin-top` here, so sections landed at the very top of the window, under the sticky notice and header.
- **New token `--anchor-top`** = `--app-top` + `--space-5` (the notice, the header and 20px of air). Section anchors use it as `scroll-margin-top`, and sticky section menus use it as their `top`.
- **`scrollToAnchor(el, smooth)`** (shared.jsx) scrolls the window to the section's top minus its scroll margin. It is used by My profile, Preferences and My requests' "View all". It respects reduced motion (the system setting and the Preferences option).

### D-165 — Design system split into files; rules match the code; decision statuses; tokens.json
Status: **Amended by D-166.** Approved (2026-12-23). Tyler asked why IMIN's design system is different, whether its decisions belong in a design system, and whether AI can read it. Answer: the decision log (like an architecture decision record, for UX) is a strength, but the format was working against it. DESIGN_SYSTEM.md was one 240 KB file (about 60,000 tokens), so AI tools rarely read all of it. Decision notes were piling up after Appendix B. The "Claude Rules" described an SCSS build (`$color-accent`, `p-4`, `.btn--primary`, "no inline styles") that doesn't exist. §5.2a and §5.4a contradicted D-159 and D-163. Nothing marked replaced decisions. He chose the full restructure plus the tokens export.
- **`CLAUDE.md`** (project root) is the always-read rules page: how the prototype runs, 10 hard rules that match the code, type by role, how to record a change, and a map of the files. It is also the first page of the in-app design system.
- **`design-system/`**: one file per section (00–18) and one per component (`components/*.md`). The section numbers are unchanged, so §4.21 and the like still work. **`DESIGN_SYSTEM.md` is now the index**, and the in-app reader loads every file it links, in order, as one document (`useDocBundle`, docs_reader.jsx).
- The notes after Appendix B (D-145–D-164) moved into their sections. §5.2a is rewritten for D-159 (fluid / wide / narrow). §5.4a is updated for D-163. §6.4 covers in-page jumps (D-164) and §6.5 What's on this page (D-152).
- §10's SCSS-era hard rules are replaced by a pointer to `CLAUDE.md`. The decision trees stay, with a map from pattern names to prototype names (`.btn--primary` → `btn btn-primary`, Badge → `StatusPill`, and so on). The QA checklist uses `--z-*`.
- **Decision statuses:** replaced or changed decisions say "Superseded by" or "Amended by" on their status line, and the log opens with an index.
- **`design-system/tokens.json`** in the W3C Design Tokens format, generated from `tokens.css` by `ds-audit/export_tokens.py`. References stay references (`{color.primary}`), comments become descriptions, and dark values sit under `$extensions.imin.modes.dark`. `tokens.css` is still the only place to edit values (D-007).
- Removed the unused `.btn-accent` class (it broke D-001).
- Not done: SCSS code samples inside *Future build* sections are left as they are and flagged in the overview. 145 raw hex values in styles.css predate the tokens; new code must not add more.

### D-166 — Design system regrouped and renumbered; prototype-only pages; planned spec in future/; style guide grouped and linked
Status: Approved (2026-12-23). Tyler asked for an audit of the design system and style guide, so that both read well for people and AI and the flow is right. He chose "regroup and renumber". He asked whether to change the code to match the ~240 documented classes that don't exist, and agreed not to: the code's names are the standard (D-007, DS-027), renaming would touch 60+ files for no visible change, aliases would give each thing two names, and the Angular rebuild (D-014) needs intent, not prototype class names. So the old planned spec moved to `design-system/future/`.
- **Reading order and numbers.** The sections now run:
  - Start here (`CLAUDE.md`), then §1 Overview.
  - Foundations: §2 Tokens, §3 Icons and feedback, §4 Layers, §5 Responsive behaviour.
  - §6 Choosing a component.
  - §7 Components, including §7.24 Tooltip.
  - Patterns: §8 Layout, §9 Navigation, §10 Loading, empty and error states, §11 Workspace patterns (new).
  - Guidelines: §12 Accessibility, §13 Keyboard, §14 Zoom and reflow, §15 UI copy, §16 Data visualisation.
  - §17 QA checklists.

  File names carry the numbers. §1.5 maps old numbers to new; decisions before D-166 keep the old ones.
- **Every page describes only what exists.**
  - Moved to `future/` (same file names): paragraphs, tables and samples that use classes not in the code (`.btn--primary`, `.badge--*`, `.data-table`, utilities), SCSS or `globals.css`/shadcn/Tailwind setup, ECharts, and the 12-column grid. Old §3 Utilities and §8 Theming moved whole.
  - Kept, using real names: rules that still apply (`$color-primary` → `--color-primary`, `.btn--danger` → `btn-danger`).
  - `future/README.md` says not to copy any of it.
- **New prototype rules where the old ones described something else:**
  - callouts: not built, so don't hand-build one
  - toast (`flash`, tones, timing, live region)
  - filter bar (`QueueToolbar` + `FilterPopover`)
  - workspace switcher: the real two-column panel; workspaces aren't colour-coded
  - §5 responsive behaviour: two-stage header, container classes, panels below 1024px
  - §10 states
  - radius and elevation tables, type by role, motion tokens
  - §16.1 charts: SVG components, `--cat-*`, text summaries
- **About 60 notes re-homed from the Dialogs page.** Most went to §11 Workspace patterns: across every workspace, Language Support, term base, requests, Tasks, package viewer, drafting, Knowledge Share and Content Explorer. Shared ones went to their component: back buttons → page header, choose-then-act → menu, filters → filter bar, fold rules → segmented control, stable tabs → tabs, narrow space and tool rail → layout. D-121's note was dropped, since D-165 supersedes it. The Dialogs page went from 287 lines to 45.
- **Fixed:**
  - D-165's edit had cut the decision tree heading to "ision Tree".
  - Decision 9 (button variant) is back in §6.2, with real names.
  - `CLAUDE.md` form validation now matches §7.3: validate on blur and on submit, never while typing.
- **Style guide:**
  - Sections grouped in the nav as Foundations, Components and Patterns, in the design system's order.
  - Each section links to its rules page.
  - Page width updated from D-097 (two widths) to D-159 (fluid, wide, narrow).
  - The page header example shows the back arrow and the action rules (D-146, D-154).
  - New Popover section.
  - The overview points to `CLAUDE.md`.
- Code comments in shared.jsx point to the new paths.

### D-167 — Shared Callout; working hours removed from My profile; duplicate component pages merged
Status: Approved (2026-12-24). Answers to the open questions after D-166:
- **Working hours are removed** from My profile (the card and Edit profile). As free text nothing could use them, and Tyler chose to drop them rather than build a schedule. Values saved earlier are ignored.
- **`Callout` (shared.jsx, §7.9)** is a message that stays on the page until its condition changes.
  - **Tones and parts:** info (default), success, warning and danger, each with its own icon; an optional title, an action row and dismiss (hints only); `size="sm"` for dense panels; `role="note"`, or `status` when it appears because of something the user just did.
  - **Replaced:** the hand-built `.tr-hint` boxes (and their four inline warning overrides) in translation, the task editor, the package viewer (2), cancel request and the leave dialog, plus the evidence-note box on entity profiles. The `.tr-hint` CSS is gone; its link style is now `.callout__link`.
  - **Not replaced:** the task preview's `.lew-callout`, which is a summary card, and the request page's "What's new", which is a feed.
  - No toast was found standing in for a lasting message.
  - Added to the style guide, `CLAUDE.md` and §6.2's name map.
- **Duplicate pages merged.** §7.6 Stat cards went into §7.22 and §7.18 Dropdown menu into §7.21, with their future specs too. Both numbers are retired and noted at the top of §7.
- Not pushed (Tyler: wait).

### D-168 — §11 rewritten as current-state guidance; every UI colour in styles.css is a token
Status: Approved (2026-12-24). The two smaller jobs left after D-167.
- **§11 Workspace patterns** (design-system/11-workspaces.md) is rewritten from ~60 copied decision notes (240 lines, 39 KB) into guidance that describes how each workspace works now, organised by workspace and then by flow, with the source decisions in brackets.
  - Where a later decision changed an earlier one, only the current behaviour is kept:
    - documents show the real file (D-126), not rebuilt source cards
    - Review drafts replaces Confirm all (D-129)
    - yellow linked-quote underlines (D-089) replace the accent tint (D-083)
    - Writing rules open only from the toolbar (D-093)
    - the report footer is Details · Suggestions · Sources (D-083, D-086)
    - the calendar has the people panel, out of office and holidays (D-160)
    - the leave warning is a Callout (D-167)
  - The SegControl overflow notes and the `--app-top` rule were dropped from §11; they're already in §7.15 and `CLAUDE.md`.
- **Colours in styles.css.** 137 hard-coded colours, plus 7 hex fallbacks inside `var()`, now use tokens. The script `ds-audit/tokenize_colors.py` does it and can be run again, for example after merging someone else's styles.css; `--check` reports anything left.
  - **White by property:** text becomes `--text-inverse`; surfaces, rings and lines become `--card`.
  - **Near-matches** (a few RGB steps away) become their token. The rest become a `color-mix` of tokens, with the reason listed in the script.
  - **Kept on purpose (18):** the pictures of paper documents in the task editor (a printed page stays white with black ink in any theme) and the high-contrast preference's own value.
  - No visible change; checked on the dashboard, the Language Support queue and the Tasks board.
- **Working alongside someone else.** Tyler mentioned another person may be changing the same files. GitHub shows nothing from them yet: main ends at PR #5 (D-155), and every commit is Tyler's. Pushing small, separate commits keeps any merge easy, and the colour change can be redone mechanically with the script rather than merged by hand.

### D-169 — Content Explorer: Extract view
Status: Superseded by D-172 (2026-12-27). First proposed the same day. Asked for: a view beside the card, gallery and table views with more detail about each file, like the extraction tables in research tools (a file column, a key takeaway, folders, an abstract).
- **Name:** "Extract" is a working name. It says what the view does and doesn't clash with Table.
- **Rows** hold the file's name, author, date, size, path, ID and status, with Add to folder and flags. The name opens the file.
- **Columns** are what Ask Donovan read in the file, plus Folders and tags. Readers can add ready-made columns or ask every file a question, and remove any column.
- **Trust:** every extracted value carries a source that opens the passage first. Not found, still reading and couldn't read are three different messages.
- Extracted text, answers and the one failed file are demo data. A typed question is matched to that data by keyword; anything else shows the closest passage.
- Changed: results_extract.jsx (new), results.jsx (fourth view), styles.css (`.rxx-*`), shared.jsx (`Popover` gains `closeOnScroll`, and a left-aligned one stays inside the window), page_overview.jsx, components/data-table.md.

### D-170 — Content Explorer: Graph view
Status: Proposed (2026-12-27), amended by D-173. Asked for: a graph explorer view in Explore, like a node-link graph with a panel that explains the picked connection.
- **Where:** the last Content Explorer view, and "See how these connect" on the All tab. File filters, sorting and bulk actions step aside, because the graph shows names, not files.
- **Reading it:** a bigger circle has more connections, a thicker line has more evidence, a dashed line is possible but not confirmed. One hue: strong when picked, pale when not. Kind is an icon and a label, never a colour.
- **The panel** explains a name, a connection or the shortest route between two names. Every connection lists what it rests on, and says what isn't known.
- **Without a mouse:** circles are buttons, arrow keys move them, and the panel lists every connection the lines show.
- **States:** loading, everything hidden, no such name, loading more, and couldn't load more.
- Names, connections and wording are demo data; the counts come from the demo records. The graph isn't narrowed by the search beyond picking the matching name first.
- Changed: graph_view.jsx and sources_data.jsx (new), results.jsx, sd_explore.jsx, page_overview.jsx, styles.css (`.gx-*`), components/data-table.md.

### D-171 — AI answers: one rich conversation page
Status: Proposed (2026-12-27). Asked for: AI search results and the conversation to be as rich as research tools, with figures, inline citations and a references panel.
- **One page** (aisearch.jsx) replaces the separate AI Mode page and the older question page. Every AI question opens it.
- **An answer** has a title, cited text, and figures that suit the question: chart, ranking, timeline, map, connections, table, or a count of which sources support the point. Charts have a table view.
- **Citations** name the source and its number. They open the passage first, then the whole source beside the thread. A figure lists its sources underneath.
- **References** show the takeaway, the passages used, and what was found but not used. Readers can add a map, timeline or connections, and compare picked sources in a table.
- **Honest limits:** each answer says what it doesn't show. Restricted sources are named but not read, unread files are listed, and counts come from the records with the search shown.
- **States:** working (step by step), stopped, failed, nothing found, unread file, restricted source, empty. Quick answer shows only the main point.
- Answers are written in advance and matched to the question by keyword. The map is a sketch.
- `Popover` with `closeOnScroll` now closes only when its own trigger scrolls.
- Changed: aisearch.jsx (rewritten), answers_data.jsx (new), sd_ask.jsx, app.jsx, agents_tweaks.jsx (a switch to make the next answer fail), shared.jsx, styles.css (`.an-*`).

### D-172 — Content Explorer: Extract folded into Table
Status: Proposed (2026-12-27), amended by D-174. Asked for: a way to converge the Extract and Table views. Extends D-145 and replaces D-169.
- **Why:** both were one row per file with columns you choose. Apart, readers couldn't filter by date or status and read the takeaways in the same place.
- **One table, two kinds of column:** file facts, and details read from the content. Extract is now the built-in table view "Key details". Views are Card, Gallery, Table and Graph.
- **Row size** (Compact or Full) is a switch, remembered for each table view and saved with your own.
- **Changing columns in place** is new for every table view. Nothing is saved until the reader chooses Save changes, Save as new view or Undo.
- **Filtering content columns** only covers files that have been read. The table says so and offers to read the rest. Content columns don't sort.
- **Folders and tags** are now two columns, so each can be filtered. The column group "Current" is merged into "File details".
- **Fixed on the way:** typing in a header filter no longer redraws the table and loses the cursor. File names are buttons, so the table works from the keyboard. Both header rows stay visible when scrolling.
- Reading the rest is simulated: the count moves, but no more sample files appear.
- Changed: results_extract.jsx became results_content.jsx, results_table.jsx, results.jsx, icons.jsx (`rows_full`), styles.css, answers_data.jsx, page_overview.jsx, components/data-table.md.

### D-173 — Explorer: start page, one search in three views, and a preference
Status: Proposed (2026-12-27). Asked for: pull the graph out of the search results to the top level, add graph-led and map-led ways to explore beside the data-led one, keep power users off any extra page, and drop "Content" from the name. Amends D-170. Chosen from four mockups (G, H, I and M; this is M).
- **Name:** "Content Explorer" is now "Explorer", because people explore names and places too. Older decisions keep the old name.
- **Three views, one search:** Data, Graph and Map share a switch at the end of the page header, on search results as well. A search or a picked name stays when you switch. Graph is no longer one of the results views.
- **Start page:** three cards ask what you have: words, a name or number, or a place. It is what Explore opens on until you set a preference.
- **Preference:** "Explorer opens on" (Start page, Data, Graph, Map) is in Preferences, in the welcome as a new step, and offered once after the first start. Switching view never changes it. A dropdown for it on the page itself was tried and removed as clutter: the switch already covers a one-off change.
- **Deep links skip it:** searches, names, AI answers and breadcrumbs go straight to what they name.
- **Map:** places from the travel, aircraft, vessel, account and address records, with a list of what happened at each and the source behind it. Unconfirmed matches say so. States: loading, couldn't load, everything hidden, no match, and a name with no place (with the reason).
- **Searching for a name** in the graph moved from its own box to the page header, so there is one search box.
- **Results header:** when there isn't room, the actions fold into More actions and the switch stays.
- The map is a sketch of the Mediterranean. The start page's "Pick up where you left off" items are demo data. The Labs map (draw an area) is unchanged and separate.
- Changed: explorer.jsx (new), graph_view.jsx, results.jsx, app.jsx, header.jsx, preferences.jsx, onboarding.js, page_overview.jsx, labs.jsx, aisearch.jsx, agents_tweaks.jsx (a switch to make the next map fail), styles.css (`.ex-*`), and links in several pages. Docs: §11.9, components/page-header.md, components/data-table.md.

### D-174 — Results table: the table view sets the row size
Status: Proposed (2026-12-28). Asked for: remove the Compact / Full switch above the table. Amends D-172.
- **Why:** the table view already answers it. People open Key details to read the detail, and Standard is already condensed, so the switch only repeated the choice.
- Standard is always compact and Key details is always full. Your own views keep a Row size setting, in Edit table view.
- Row sizes remembered from the old switch are ignored.
- Changed: results.jsx, icons.jsx (`rows_full` removed), components/data-table.md.
