# Future build: 7.16 Card Queue

> **Not in the prototype.** This is the planned production spec that used to sit in `components/card-queue.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/card-queue.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

> **Previous standard (approved Dec 2026) — kept for reference.**
> The prototype's work queues use `WorkQueue` (workqueue.jsx): a table inside a `.card`, not cards. The card markup below is the future build.
> - **Scope switch:** sits above the table (Assigned to me · My team · All, with counts), plus an item count on the right.
> - **Columns:**
>   - The first column is the item: a 28px icon tile, a 13/500 title and a 12px detail line (`QTitle`).
>   - People appear as avatar + first name (`QPerson`).
>   - Status is a `StatusPill`.
>   - Numbers are right-aligned, in tabular figures.
> - **Rows:** clicking a row opens the item. The title must also be reachable from the keyboard. Row actions go in a ⋮ `Menu` in the last column.
> - **Empty:** `EmptyState icon="inbox" title="Nothing assigned here right now"`.

#### HTML Pattern

```jsx
<div className="card-queue-wrap">

  {/* Header: title + optional seg-control filter + actions */}
  <div className="card-queue-head">
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span className="card-queue-head__title">Review Requests</span>
      <span className="badge badge--neutral">12</span>
    </div>
    <div className="card-queue-head__actions">
      <div className="seg-control seg-control--sm" role="radiogroup" aria-label="Filter">
        <button className="seg-control__item seg-control__item--active" role="radio" aria-checked="true">All</button>
        <button className="seg-control__item" role="radio" aria-checked="false">Mine</button>
        <button className="seg-control__item" role="radio" aria-checked="false">Unassigned</button>
      </div>
      <button className="btn btn-ghost btn-sm">
        <svg aria-hidden="true"><use href="#icon-filter"/></svg>Filter
      </button>
    </div>
  </div>

  {/* Table: border-collapse separate gives card rows */}
  <div className="card-queue-table-wrap">
    <table className="card-queue" aria-label="Review requests">
      <thead>
        <tr>
          <th className="col-sortable" aria-sort="ascending" style={{ width: '38%' }}>
            Request <svg className="sort-icon" aria-hidden="true">...</svg>
          </th>
          <th>Status</th>
          <th>Assignee</th>
          <th className="col-sortable" style={{ textAlign: 'right' }}>Submitted</th>
          <th className="col-action"><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <div className="font-medium text-base">Issue title</div>
            <div className="text-xs text-tertiary">Company · Plan</div>
          </td>
          <td><span className="badge badge--danger">Urgent</span></td>
          <td>
            <div className="flex items-center gap-2">
              <div className="avatar avatar--sm">JD</div>
              <span className="text-sm text-secondary">Jane D.</span>
            </div>
          </td>
          <td className="col-date">2h ago</td>
          <td className="col-action">
            <div className="flex gap-1 justify-end">
              <button className="btn btn-primary btn-sm">Review</button>
              <button className="btn btn-ghost btn-sm btn-icon"
                      aria-label="More options for Issue title">
                <svg aria-hidden="true"><use href="#icon-more-horizontal"/></svg>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  {/* Footer: count + pagination */}
  <div className="card-queue-foot">
    <span className="table-count">Showing 1–4 of 12 requests</span>
    <nav className="pagination" aria-label="Queue pagination">...</nav>
  </div>

</div>
```

#### SCSS

```scss
.card-queue-wrap {
  @include card-base;
  overflow: hidden;
}
.card-queue-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-default);
  &__title   { font-size: 15px; font-weight: 600; color: var(--text-primary); }
  &__actions { display: flex; align-items: center; gap: 8px; }
}
.card-queue-table-wrap { padding: 0 12px 12px; }
.card-queue {
  width: 100%;
  border-collapse: separate;   // ← the key property
  border-spacing: 0 6px;       // ← gap between card rows
  font-size: 14px;

  thead th {
    text-align: left;
    font-size: 11px; font-weight: 600;
    letter-spacing: .06em; text-transform: uppercase;
    color: var(--text-tertiary);
    padding: 4px 16px 6px;
    white-space: nowrap; cursor: pointer;
    @include transition(color);
    &:hover { color: var(--text-secondary); }
  }
  tbody {
    td {
      padding: 14px 16px;
      background: var(--surface-base);
      vertical-align: middle;
      border-top: 1px solid var(--border-default);
      border-bottom: 1px solid var(--border-default);
      @include transition(background, border-color);
    }
    td:first-child { border-left: 1px solid var(--border-default); border-radius: 10px 0 0 10px; }
    td:last-child  { border-right: 1px solid var(--border-default); border-radius: 0 10px 10px 0; }
    tr {
      box-shadow: $shadow-sm;
      cursor: pointer;
      @include transition(transform, box-shadow);
      &:hover { transform: translateY(-1px); box-shadow: $shadow-md;
        td { background: $neutral-50; border-color: var(--border-strong); }
      }
    }
  }
}
.card-queue-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 20px 16px;
}
```

**Claude Rules for Card Queue:**
- Always `border-collapse: separate` — never `collapse`. This is non-negotiable for the card row effect.
- Never use `<ul>` or `<div>` rows — column header alignment requires `<table>` semantics
- Every action button `aria-label` must identify the specific item: `"Review [item name]"`, not just `"Review"`
- Sortable headers always carry `aria-sort` attribute
- The `.seg-control--sm` filter in the header is the recommended pattern for queue-level filtering
- Primary action ("Review", "Open", "Approve") always on the right. Never more than one primary CTA per row.
