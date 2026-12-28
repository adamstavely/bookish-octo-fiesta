### 7.8 Page Header

> **IMIN prototype standard (approved Dec 2026)**
> - **Component:** `PageHeader` (`shared.jsx`): `<PageHeader crumbs={[{label:'Explore', page:'explore'}, {label:'Results'}]} title="Results" extra={…} action={…}/>`. A crumb with `page` is a link, and the last crumb is the current page.
> - **Look:** a frosted white band with a hairline bottom border.
> - **Breadcrumbs:** all one grey family. Earlier crumbs are links in `--muted-foreground` that underline on hover. The current page is `--secondary-foreground` at weight 500. No accent blue.
> - **Title:** `h1.t-display.t-page`, 20px semibold, display tracking. One `h1` per page.
> - **Content:** `extra` holds the meta line or badges under the title. `action` holds page actions, right-aligned, with at most one primary button.

> - **Section tabs** (D-132): when a page has sections, they go in an underline `SegControl` on their own row directly under the page header, never inside it. Example: Term base.

**Spec (v2.2)**
- Height **62px**, white background, 1px `--border` bottom divider; full-bleed background, content constrained to the page width.
- **Breadcrumb on top, title (H1) below.** Title: 17px / 700, single line, truncates. The title names the **area** you're in and stays put as you go deeper: the workspace name (e.g. *Clearance*), *Explorer*, or the page itself for single pages (*Tasks*, *Metrics*, *Labs*).
- **Breadcrumb** — 11.5px / 400 (light) — shows **where you are inside that area**, starting at its first page: workspaces start at *Queue*, Explorer's results at *Search*; its start page, Data, Graph and Map have none (e.g. *Search › Results for “finance”*, *Search › Delacroix*). Never repeat the title as the first crumb.
- Earlier crumbs are links in `--link`; the **last crumb is the current subpage, in `--accent` at 500 weight, with `aria-current="page"`** — shown even on an area's first page.
- **Single pages with no subpages have no breadcrumb**, just the title.
- Actions: right-aligned, `.btn-sm` or `.btn` size, vertically centred.
- Don't repeat the page name as a large title in the page body below the header.

```
┌─────────────────────────────────────────────────────────────┐
│  Logo  │  Dashboard    Tasks    Workspaces ▾    Explore     │  ← top nav
├─────────────────────────────────────────────────────────────┤
│  Queue › MSJ press release                                  │  ← breadcrumb (where you are inside it)
│  Clearance                                  [+ New statement] │  ← title (the area) + actions
│                                                             │  ← page content starts here
```

#### SCSS Reference

> **Page header actions (D-154).** One primary button; secondary buttons beside it; occasional or duplicated actions live in a ⋮ "More actions" menu at the end. When space runs out, secondary buttons fold into the top of ⋮ (last first) before the title truncates.

> **Back buttons (D-070, amended by D-146: the back arrow shows only below a section's top page).** Every page-level "Back to …" is an icon-only secondary button (`arrow_left`, 17px) placed before the breadcrumb and title, with its destination as tooltip and label ("Back to queue", "Back to Packages", "Back to Tasks", "Back"). Use `PageHeader lead`, or put it first in `.tg-jhead`. Labelled Back buttons stay where there's no title beside them: empty and not-found states, coming-soon pages, and the stepper's Back between steps.

---

*Planned production spec, not in the prototype: `design-system/future/components/page-header.md`.*
