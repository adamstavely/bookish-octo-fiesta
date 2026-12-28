### 7.5 Data Table 

> **IMIN prototype standard (approved Dec 2026)**
> The prototype uses `.tbl` on a native `<table>`.
>
> - **Header cells:** 12px, weight 500, `--muted-foreground`, sentence case (no uppercase, D-021), with 14px side padding.
> - **Body cells:**
>   - 13px `--secondary-foreground`, with 12px × 14px padding and a 1px `--border` top rule.
>   - Numbers use tabular figures and are right-aligned.
>   - The first column carries the item name in `--foreground`, weight 500.
> - **Rows:** hover shows `--background`. A clickable row must also have a focusable control (a link or button on the name), so it works from the keyboard.
> - **Status and actions:** a status column uses `.st`. Row actions go in the last column as a `.btn-ghost.btn-icon.btn-sm` that opens a `Menu`.
> - **Empty and loading:** use a single full-width row with the empty state (§7.11) or skeleton rows (§7.12).
> - Wrap wide tables in a scroll container. Don't shrink text below 12px.

The primary data display component. Used for all list/tabular data.

#### Row Selection

**Select-all checkbox states:**
- **Unchecked** — no rows selected
- **Checked** — all visible rows selected
- **Indeterminate** — some but not all rows selected — set via `.indeterminate = true` in JS, never via HTML alone

#### Bulk Actions

Appears above the table when one or more rows are selected. Replaces the table header actions area while active.

**Bulk action rules:**
- Always show the selected count
- Destructive bulk actions (Delete) always require a confirmation modal before executing
- Never more than 4 bulk actions — use a dropdown for additional actions
- Clear button always present on the right

#### Expandable Rows

**Expandable row rules:**
- Maximum one level of nesting — never nest expandable rows
- `aria-expanded` on the trigger reflects open/closed state
- Detail row uses `colspan="100%"` to span all columns
- Expansion toggle lives in the first column, before the checkbox if both are present

#### Sticky Column Headers

Always apply when the table height exceeds its container:

#### Empty and Loading States

**Updated Claude Rules for Data Tables:**
- Every sortable column must have `aria-sort` reflecting current state
- Select-all indeterminate state must be set via JavaScript, not HTML
- Bulk action bar replaces table header actions — never show both simultaneously
- Destructive bulk actions always require confirmation before executing
- Expandable rows never nest more than one level deep
- Sticky headers always include `background` to prevent content showing through
- Table loading state uses `aria-busy="true"` on the tbody
- Empty state within a table uses `colspan="100%"` on the single cell

> **Results table (D-145).** The Explorer Table view uses `RxDataTable` (results_table.jsx). Table views (`RxTableViews` split button + `RxTableEditor` dialog) save columns, order and default sort only, never filters; Standard and Key details are built in and read-only; Name is always first and sticky. Header filters sit in a second header row, fitted to the column (text contains, pick list, date/size presets), each with an inline ×, plus Clear all filters. Type and Status header filters are the same state as the left filter panel; every other header filter also shows as a page-header chip. Reordering always has a keyboard path (up/down buttons) beside drag.

> **Details read from the files (D-172).** The same table holds two kinds of column: facts the system has, and details Ask Donovan reads from inside the files (`results_content.jsx`). There is no separate view for them.
>
> - **Built-in table views:** Standard shows facts in compact rows. Key details shows what the files say in full rows. Any table view can mix both.
> - **Content columns carry a sparkle** in the header: Key takeaway, Summary, People and organizations, Amounts, Dates mentioned, Actions and requests, and any question the reader types. They can be filtered but not sorted.
> - **Every value shows its source** (page, time, line or message). The source opens the passage, with its translation when there is one, and then the file.
> - **A cell is never blank:** skeleton while reading, "Not found in this file", or "Couldn't read this file" with Try again. A question with no direct answer shows the closest passage and says so.
> - **Say how much has been read.** The line above the table gives the count and offers to read the rest. When a filter on a content column covers only some files, that line turns into a warning.
> - **Row size:** Compact is one line per row, and clicking a row opens the file. Full shows everything, and only the name opens the file, so text can be selected. The table view decides which: Standard is compact, Key details is full, and your own views set it in Edit table view. There is no switch on the results page [D-174].
> - **Adding or removing a column** marks the table view as changed. The view menu offers Save changes (your own views), Save as new view and Undo.
> - **Checkboxes are always shown.** Ticking one opens the bulk bar.
> - A `Popover` or `Menu` inside the table closes when the table scrolls (`closeOnScroll`).

> **Graph (D-170, D-173).** Not a results view any more: it is one of Explorer's three views (§11.9), for how names connect rather than the files themselves. It uses `GxExplorer` (graph_view.jsx). Its side panel must list every connection the lines show, so the graph can be read without seeing it.

---

*Planned production spec, not in the prototype: `design-system/future/components/data-table.md`.*
