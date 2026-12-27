## 8. Layout

Compositional patterns built from §7 components. Includes full-page layout shells, reusable structural patterns, and complex multi-component compositions.

### 8.1 App Shell *(Primary — use for every screen)*

The root layout for all screens in this product. A sticky top navigation bar sits above a single scrollable content area. **There is no sidebar in this product.**

### 8.2a Page width: fluid, wide or narrow *(IMIN prototype standard, D-159; replaces D-097)*

Every page declares its width in app.jsx `PAGE_WIDTH`. The class (`pw-fluid` / `pw-wide` / `pw-narrow`) sits on `.main-col` and sets `--maxw`, so the `PageHeader` always lines up with its content. Pick by the page's job, not how much content it has.

| | **Fluid** (no cap) | **Wide** (1600px, the default) | **Narrow** (960px) |
|---|---|---|---|
| Use for | Work surfaces: queues, tables, boards, editors, viewers (Language Support, File Triage, Tasks, Content Explorer results, AI search, Clearance, Memos, Briefings, Data Upload, the term base inside a glossary) | Overviews: Dashboard, Metrics, Explore, Knowledge Share, Tools, Labs, My profile, request page, person/device/topic/entity pages | Settings and forms: Preferences |
| Gutters | `clamp(--space-8, 2.5vw, --space-12)` | `--space-8` | `--space-8` |
| "Use full width" preference | — | Becomes fluid | Stays narrow (forms stay readable) |

Rules
- A page can change width by state with a `pw-*` class on its root (the term base goes fluid inside a glossary).
- In fluid tables, give spare room to the name/file column with a larger `fr` (File 3.2fr; Language, Assignees, Author 1fr; the rest fixed).
- Past ~1440px of room (`.gt1440`), card grids add a column rather than stretch.
- Full-width heights always subtract `--app-top` (notice + nav), never `--header-h` alone, so nothing overflows the window.

### 8.3 Split Panel Layout

> **Collapsible side panels (D-148).** A work page's side panel collapses to a 48px rail of stacked tab icons (same as the file viewer rail), never disappears. Below 1024px the rail is a bottom tab bar and the panel a bottom sheet (72vh, handle, scrim, Escape). A filter `SegControl` in a work bar takes at most 40% of the bar and folds into ⋮ past that. **Comments:** a thing's comments open from its Comment button in a popover headed by what it is (e.g. "Segment 4 · page 2"); a red dot means unread for you; every chain is also listed in a Comments panel tab with a link back to its source.

> **Task panel width (D-150).** Task panel width: 396px at ≥1440px (tabs show icon + label), 340px at 1280–1439, 300px below; icons-only tabs there.

> **Resizable panels (D-151).** Any side-by-side panel or side drawer gets a `PaneResizer` on its shared edge: drag, double-click/Enter to reset, ←/→ 16px, Home/End; width remembered per panel; handle shows only on hover/focus; off below 1024px. New split layouts must read their column width from a CSS variable (`var(--x, default)`) and add the resizer.

### 8.4 Settings Layout

> **IMIN prototype standard (approved Dec 2026)**
> - **Page:** Preferences is one page with a left scrollspy menu: General, Pages, Notifications, Accessibility.
> - **Sections:** each is a `.card` with a 16/600 title and a muted subtitle.
> - **Rows:** `PrefRow` / `.pref-row`. The label (14/500) and an optional 13px description (max 460px) sit on the left, and the control (`SegControl`, switch, select) sits on the right. Rows are divided by 1px rules. A not-yet-available setting gets a small "Soon" badge.
> - **Labels:** link the label to the control with `htmlFor`, or give the control `aria-label` with the row label.
> - **Saving:** changes apply immediately and persist per user. There is no Save button.

### 8.4a Profile as a portfolio *(IMIN prototype standard, D-035)*

> **IMIN prototype standard (approved Dec 2026).** My profile is a personal portfolio: history and performance, not live work (that's the dashboard). It is role-based and follows the "Viewing as" role.
> - **Layout (D-163):** the standard `PageHeader` ("My profile"; Preferences secondary, **Edit profile** primary), a left scrollspy menu like Preferences, and an identity card above Overview: avatar and status, name + "You", job title · department · reports to, location, time zone, member since, languages (translators and translation managers only), and email and phone with copy.
> - **Edit profile** is a Dialog: photo, name, phone, location, time zone, and languages with a level (Native, Fluent, Working; language roles only). Job title, department, email and reports to are read-only under "Managed by your organization". Unsaved changes are guarded.
> - **Sections:**
>   - **Overview:** 4 output `StatCard`s for the role; a 12-week "completed per week" bar chart with a text summary; 3 quality cards, each against the team median or a target; then My work (active tasks).
>   - **Archive:** every finished item for the role, searchable, filterable by type (`SegControl` with counts). Items open read-only.
>   - **Requests:** the full My requests table.
>   - **Notifications:** every notification grouped Today, Yesterday and Earlier, filterable by All, Mentions, Approvals and Requests. The bell shows only the latest five.
> - **Metrics by role:**
>   - Investigator: files reviewed, justifications, packages released, folders cleared.
>   - Operations Lead: justifications decided, packages approved, items returned, triage sessions.
>   - Translator: requests completed, words, QC reviews, languages.
>   - Translation Manager: assigned, closed, linguists, languages.

### 8.4b Triage workspace *(IMIN prototype standard, D-037)*

> **IMIN prototype standard (approved Dec 2026), round 1.** Triage is the valuable → justified → packaged workflow, in `triage.jsx`.
> - **Roles:** taken from "Viewing as".
>   - Investigators author justifications: Justify, Continue, Rework, Send for approval, Recall, Add to package.
>   - Operations Leads review them: Approve, Request rework, Deny. Deny and Request rework need a note.
>   - The page has no Author/Reviewer toggle.
> - **Entry:** the file viewer's Valuable dialog.
>   - Type A needs reasons (12 to pick from) and lands as Needs justification.
>   - Types B and C are auto-approved and land as Ready to package.
>   - After marking, the viewer shows a button that follows the state: Add justification, then Awaiting approval, then Add to package, then In package.
> - **Statuses (as written):**
>   - Files: Needs justification, Draft saved, Sent for approval, Rework requested, Denied, Ready to package, Complete.
>   - Packages: Open (collecting approved files) → Drafting (reports started) → Released (sent, read-only). No review stages (D-040). Archived: Deleted, Denied, Not threshold.
>   - Any valuable file can join a package (row action on Ready files, ⋮ menu on the rest). An unapproved file keeps its justification status inside the package and needs approval only before a report uses it. Released packages can have unwritten reports.
>   - Archived packages: Deleted, Denied, Not threshold.
>   - Colours come from the categorical palette.
> - **Queue:**
>   - The page header holds a filter box, Archive (with count) and Create package (primary). Four activity `StatCard`s each open a `Popover` of events that jump to the file or package.
>   - Files and Packages are switched with a `SegControl` with counts, plus a second `SegControl` for status.
>   - **Naming (D-045):** the workspace is **File Triage** everywhere: nav, dashboard, Labs, preferences and buttons ("Send to File Triage"). Every page in it is titled "File Triage". The breadcrumb names the page: the queue has none, then "File Triage › Justification" (or "› Review" for Operations Leads), "File Triage › Archive" and "File Triage › <package>". The last crumb is plain text with `aria-current="page"`, never a switcher.
>   - On the justification page, the status pill and Added date sit beside "Justify this file" at the top of the left panel. The file name is shown in the viewer header.
>   - Files, packages and the archive use the shared `Queue` (§7.16, D-038). File columns: File, Type, Added, Status, plus Author for Operations Leads. Reason chips are not shown in the queue.
>   - Each row has one action, navy when it waits on you (Justify, Continue, Rework, Add to package, Review), and a ⋮ menu (Edit group, Ungroup, View package, Remove from package). Groups list their files as plain text in the meta line.
>   - The ⋮ menu ends with a separator and **Remove valuable** (danger). It asks to confirm, then takes the file or the whole group out of Triage and any package, and sets it back to Unprocessed in the file viewer.
>   - The page header holds only Archive and Create package; search is in the queue toolbar.
>   - Rework and denied notes show as a callout under the title. A file in a package links to it, and package rows expand to list their files.
> - **Groups:**
>   - Select two or more files, then choose Add to group. The dialog takes a name, the file list, "Add files" and a "Starts from" anchor. A group needs at least 2 files, and a sent group is frozen.
>   - The group shares one justification. Each answer can say whether it is about the whole group or one file, and text from the other files' drafts is kept under "From other drafts".
> - **Justification page:**
>   - The header has Back to queue, breadcrumbs with a file switcher (`Menu`), the title, Added date, status, and actions for the role.
>   - The left third is the form, the right two-thirds is IMIN's file viewer, with prev/next for groups (J and K keys). Below 1024px the panes stack behind a `SegControl`.
>   - The four required questions show inline errors. Send for approval is `aria-disabled` until complete; pressing it highlights the gaps and scrolls to the first.
>   - The footer shows the save state: Unsaved changes, Draft saved at, or Not saved yet.
> - **Round 2 (pending screenshots):** the package workspace. "Start drafting reports" and "Review package" open a placeholder for now.

### 8.5 Board Switcher

A category-based board selector used on the Tasks page. Each item represents a workflow category. Selecting one changes which Kanban board (and its column set) is displayed. Items wrap to multiple rows when many categories exist.

**Distinct from Segmented Control.** A Segmented Control changes HOW content is viewed (Board/List/Calendar). A Board Switcher changes WHICH content is shown (which board/category). They are different components with different semantic roles — do not substitute one for the other.

**Claude Rules for Board Switcher:**
- Always `role="radiogroup"` on wrapper + `role="radio"` + `aria-checked` on each item
- "All" is always the first item, always shows the total count across all categories
- Category items and their icons are data-driven — never hardcode specific categories
- When a category is selected, the Kanban board re-renders with that category's column configuration
- Items that contain no tasks for the current user may be hidden (role-scoped — not rendered)

### 8.6 Kanban Board

A dynamic column-based task board. Column names, count, and order are **always** data-driven — provided by the selected board category and the user's role. Never hardcode column names in templates.

> **Narrow space (D-120):** components respond to the width of their container, not the screen. Card headers wrap their actions under the title (the title keeps at least 240px). List rows drop their trailing pill, date or button under the text below 460px. Tables hide `.tbl-opt` columns below 640px and stack each row below 480px. Nothing is ever clipped, and nothing scrolls sideways except the kanban board.

> **Tool actions rail (D-046).** Full-screen tools keep their header to the title, description and close button. Actions go in a 56px rail on the right:
> - **Position:** it starts under the header, beside the tool's controls row and panes, with a 1px `--border` on its left.
> - **Buttons:** 36px icon buttons, each with a `title` tooltip and `aria-label`. The main action comes first as `btn-primary`, then a short divider, then `btn-ghost` actions. A toggle like Ask Donovan shows `.is-on` (accent tint).
> - **Visibility:** the rail appears only once there's something to act on (in Transversion, after a file has finished uploading). Keep disabled time short: a disabled button can't show its tooltip.
> - **Used by:** Transversion (Create language request, Ask Donovan, Share, Export PDF).

---

*Planned production spec, not in the prototype: `design-system/future/08-layout.md`.*
