# IMIN — start here

IMIN is a clickable prototype of an attorney-client file review and workflow platform. **Read this file before building or changing UI.** It holds the rules that apply to every change. The details live in `design-system/`; open only the section you need (the map is at the end).

People read this too: it is the first page of the design system in the app (avatar menu › Design system).

## How the prototype runs

- React 18 (UMD) with Babel in the browser. Every `.jsx` file is a classic script, so top-level functions are globals shared across files. Script order is in `index.html`.
- Plain CSS: `tokens.css` (every token) → `styles.css` (shared classes). `_design-system.scss` is generated from `tokens.css` by `ds-audit/sync_scss.py`, so don't edit it by hand (D-007, D-019).
- Shared components are in `shared.jsx`, with `Icon` in `icons.jsx` and `QueueToolbar` in `queue.jsx`.
- **The running code is the standard (D-007).** If this file or `design-system/` disagrees with the code, the code wins until someone records a decision, and the docs then get fixed.

## Hard rules

1. **Tokens, not raw values.** Colour, spacing, type, radius, shadow and z-index come from `tokens.css` as `var(--…)`: colour (`--primary`, `--foreground`, `--muted-foreground`, `--border`, `--accent`…), spacing (`--space-*`, with half-steps; D-010, D-022), type (`--text-xs` to `--text-2xl`, `--weight-*`), radius (`--radius-sm`/`-md`/`-lg`/`-xl`/`-pill`) and z-index (`--z-*`). Raw `px` is fine only for one-off geometry: icon and avatar sizes, hairline borders, a fixed control width. Never use a raw hex colour in new code.
2. **Buttons (D-001, D-034, D-146, D-154).** Primary is `btn btn-primary` (navy). Accent `--accent` (#0073E6) means active or selected only and is never a button fill. One primary per section. In a page header: one primary, secondaries beside it, and occasional actions in a ⋮ "More actions" menu; secondaries fold into ⋮ before the title truncates. Toolbar toggles and dropdown triggers are `btn btn-secondary`, with `aria-pressed` for toggles.
3. **Use the shared component before building one; never hand-build a second version.** `Dialog` for every modal and drawer (`side="right"` for drawers; D-015, D-026). `Menu` for every dropdown menu (D-029) and `Popover` for anchored panels (D-033). `SegControl` for every toggle or button group: it folds into ⋮ instead of overflowing, so give its parent the room (D-002, D-118, D-147). `ListSelect` for selects, `DatePicker`, `RadioCards` for radio groups (D-050), `FilterPopover` (D-108). `PageHeader` for every page header: crumbs above the title, and a `lead` back arrow only below a section's top page (D-146). `Callout` for a message that stays on the page until its condition changes (D-167). Also `EmptyState`, `StatusPill`, `StatCard`, `DropZone`, `Avatar`, `Icon` and `PaneResizer` (D-151). For loading: `Loading`, `SkeletonText`, `SkeletonRows`, `SkeletonCards`, `SkeletonDoc` and `Spinner`; show a skeleton only after 300ms (D-031).
4. **Forms.** The label sits above the field as `.field-label` (D-030). A placeholder is never the label. Validate a field when the user leaves it and the whole form on submit; never while typing. Clear an error as soon as it's corrected. Errors sit under the field with `role="alert"` (§7.3).
5. **Semantics.** `<button type="button">` for actions, `<a>` for navigation. Icon-only buttons need an `aria-label` that names the target. Every drag has a keyboard path. Text meets 4.5:1 (D-044).
6. **Every data area has three states:** loading, empty (no data, filtered, or no permission: §7.11) and error. A blank area is a bug.
7. **Page width.** Every page declares fluid, wide (the default) or narrow in `PAGE_WIDTH` in app.jsx (D-159). Full-height layouts subtract `--app-top`, never `--header-h` alone.
8. **Sticky offsets.** Anything that sticks or scrolls to an anchor clears the privilege notice and the header: use `--app-top` for full-height panes and `--anchor-top` for section menus and in-page jumps (`scrollToAnchor`, D-164).
9. **Styling.** Shared looks go in `styles.css` classes. Inline `style={{…}}` is accepted in the prototype for one-off layout, using tokens only; a production build moves it into classes. No `!important` in new code.
10. **Motion and focus.** Honour reduced motion (the system setting and the Preferences option). Moving focus must not scroll unexpectedly (`focus({preventScroll:true})`).

## Type, by role

| Use | Class or token |
|---|---|
| Page title | `PageHeader` (renders `.t-page`, `--text-lg`) |
| Card or section title | `.card-title` |
| Dialog title | `.dlg-title` |
| Field label | `.field-label` |
| Secondary text | `.muted` |
| Read-only attribute chip | `.attr` |
| Body | `--text-base` (14px); secondary `--text-sm`; meta `--text-xs` |

Inter is the only typeface (D-023). 11px is for badges only (D-020).

## Words

Sentence case. Name the thing, not the system: "Save", not "Submit form". Button labels are verbs. Error messages say what to do next. More in `design-system/15-ui-copy.md`.

## When you change something

1. Make the change in code.
2. **Update the rule where it lives.** Edit the right file in `design-system/` (for example a new page-header behaviour goes in `components/page-header.md`). Don't add decision notes to the end of a file.
3. **Record a decision** in `ds-audit/DECISIONS.md`: `### D-nnn — Title`, a `Status:` line, what was asked, what was decided and why, and what changed. If it replaces or changes an older decision, add **"Superseded by D-nnn"** or **"Amended by D-nnn"** to the older one's status line, and add a row to the index at the top.
4. If a token changed, run `python3 ds-audit/sync_scss.py` and `python3 ds-audit/export_tokens.py`.
5. Check syntax before shipping. For JSX: `esbuild --loader=jsx`. For CSS: `esbuild --loader=css`. Run `python3 ds-audit/tokenize_colors.py --check` too: it lists any raw colour in styles.css, and without `--check` it replaces them with tokens.

## Map of `design-system/`

Open the file for what you're doing. `DESIGN_SYSTEM.md` lists them in reading order.

| Doing… | Open |
|---|---|
| Colours, spacing, type, radius, motion | `02-tokens.md`, `tokens.json` (machine-readable) |
| Icons, layers (z-index), responsive behaviour | `03-icons-feedback.md`, `04-layers.md`, `05-responsive.md` |
| Choosing a component, a message type, a loading or empty pattern | `06-choosing-components.md` |
| A specific component | `components/<name>.md` (states, buttons, badges, avatars, forms, cards, data-table, filter-bar, page-header, callouts, dialogs, empty-states, loading, tabs, toast, segmented-control, card-queue, workspace-switcher, switch, query-builder, menu, statuspill-statcard-dropzone, popover, tooltip) |
| Page structure, widths, split panels, settings pages, profile, triage, boards | `08-layout.md` |
| Navigation, section menus, page overview | `09-navigation.md` |
| Loading, empty and error states | `10-states.md` |
| A rule for one workspace (Language Support, term base, requests, Tasks, package viewer, drafting, Knowledge Share) | `11-workspaces.md` |
| Accessibility, keyboard, zoom | `12-accessibility.md`, `13-keyboard.md`, `14-zoom-reflow.md` |
| Copy | `15-ui-copy.md` |
| Charts | `16-data-viz.md` |
| Before handing off | `17-qa-checklists.md` |

`design-system/future/` holds the planned production spec (SCSS, BEM classes, shadcn/Tailwind). None of it exists in the prototype: don't copy its names into the code.
