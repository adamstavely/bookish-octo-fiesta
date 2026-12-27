### 7.16 Card Queue

> **IMIN prototype standard (approved Dec 2026, D-038) — the reusable queue.**
> Every work queue uses `Queue` from `queue.jsx`, taken from Language Support's queue. Used by: Language Support, Triage (files, packages, archive).
> - **Order on the page:** summary `StatCard`s (optional) → `QueueToolbar` → column header → row cards.
> - **Toolbar:** scope `SegControl` (with counts) and any filters on the left; the search box on the right, 280px. Search lives here, not in the page header.
> - **Sorting (D-144):** every column sorts from its header (give it `value`); first click = natural order, second = reverse; one `defaultSort` per queue; status sorts in workflow order.
> - **Header:** 12px medium muted labels, no fill. Sortable columns are buttons with a chevron and `aria-sort`; the active sort's chevron is solid, others faint.
> - **Rows:** each row is its own white card (10px radius, `#E9EDF2` border, darker on hover), 8px apart.
> - **Columns — just enough to choose what to open, no more:**
>   - The first column is the item (`QueueTitle`): a 34px icon tile (`QueueTile`), the name as the row's link (15px semibold), and **one** muted meta line (kind · ID · count). No chips or reason lists under the name.
>   - Then three to five short columns: a type or priority pill, a person, a date (`QueueDate`: date plus a muted relative line) and the status pill.
>   - Columns set `hide` (a queue width in px) to drop out on narrow screens. The item, status and actions never hide.
> - **Actions:** one button per row, then a ⋮ `Menu` for everything else. Row buttons are `QueueAction`: the label, then a right arrow (`arrow_right`, 15px) after the text (D-041). Assign and Claim are the exception: a person icon (`user`) before the text and no arrow (`icon="user"`, D-043). Expand toggles ("3 tasks") keep their chevron and aren't actions. The button is navy primary when the row is waiting on the viewer (Assign, Justify, Review, Add to package), secondary otherwise (View). One primary per row card.
> - **Sub-rows (D-040):** a row expands only when its children can be acted on separately from the parent. Each child has its own status, owner or action, like LE's split tasks. A "3 tasks" secondary button opens them as sub-rows inside the card (`below={(row, SubRow)=>…}`), on the same columns. If the children just share the parent's state, they're contents: put a count in the meta line ("4 files") and list them on the item's page. Triage packages and groups don't expand.
> - **Notes on a row** (e.g. a rework note) sit inside the card under the grid (`.queue__note`), tinted, cut off after two lines; the full text is on hover and on the item's page.
> - **Empty:** a `.card` with `EmptyState`, worded for the scope and search ("No files match").
>
> **Not a queue:** a card that holds a table, like the dashboard's `WorkQueue` (workqueue.jsx), is a separate component and stays one. Use `Queue` for a full-page list of work items; use a table in a `.card` for a compact list inside a dashboard or panel.
>

A sortable list where each row reads as an individual work item rather than a data record. Use for queues, inboxes, approval flows, and task lists where users review and act on items one at a time.

**Not a Data Table.** Use this decision:

| | Data Table | Card Queue |
|--|-----------|------------|
| Primary use | Analytics, user management | Queues, inboxes, approvals |
| Row treatment | Flat, dense, dividers | Each row is a floating card |
| Primary action | Bulk select + batch action | Per-item CTA (Review, Open, Approve) |
| Key CSS | `border-collapse: collapse` | `border-collapse: separate` |
| Row hover | Background tint | `translateY(-1px)` + shadow-md |
| Semantics | `<table>` with flat rows | `<table>` with `border-spacing: 0 6px` |

The `border-collapse: separate` + `border-spacing: 0 6px` creates row gaps. Border-radius on the first and last cell of each row creates the card shape. `box-shadow` on `<tr>` provides elevation.

**Column header row: no background.** Queue column headers sit directly on the page or card surface, with no fill. Use 11px, weight 600, uppercase, letter-spacing `.05em`, `--muted-foreground`. Don't add a divider under the header when rows are separate cards. When rows share one card (a flat queue such as `WorkQueue`), a single 1px `--border` line under the header is enough. This is the default for every queue in the app: Language Support, Triage, Clearance, Memos, Requests. Sticky table headers (4.5) are the exception: they keep a surface fill so rows don't show through while scrolling.

---

*Planned production spec, not in the prototype: `design-system/future/components/card-queue.md`.*
