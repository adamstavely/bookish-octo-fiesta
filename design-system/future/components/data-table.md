# Future build: 7.5 Data Table 

> **Not in the prototype.** This is the planned production spec that used to sit in `components/data-table.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/data-table.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="data-table-wrap">
  {/* Optional header */}
  <div className="data-table-head">
    <h3 className="data-table-head__title">Users</h3>
    <div className="data-table-head__actions">
      <button className="btn btn-secondary btn-sm">Export</button>
      <button className="btn btn-primary btn-sm">+ Add user</button>
    </div>
  </div>

  {/* Scrollable table */}
  <div className="table-scroll">
    <table className="data-table">
      <thead>
        <tr>
          <th className="col-check">
            <input type="checkbox" aria-label="Select all" />
          </th>
          <th className="col-sortable" aria-sort="ascending">
            Name
            <svg className="sort-icon" aria-hidden="true">...</svg>
          </th>
          <th>Status</th>
          <th>Role</th>
          <th className="col-num">Revenue</th>
          <th className="col-date">Joined</th>
          <th className="col-action"><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr className="row--selected">
          <td><input type="checkbox" defaultChecked /></td>
          <td>
            <div className="flex items-center gap-3">
              <div className="avatar">JD</div>
              <div>
                <div className="font-medium text-base">Jane Doe</div>
                <div className="text-xs text-secondary">jane@example.com</div>
              </div>
            </div>
          </td>
          <td><span className="badge badge--success">Active</span></td>
          <td className="text-secondary text-sm">Admin</td>
          <td className="col-num font-medium">$12,840</td>
          <td className="col-date text-secondary text-sm">Jan 12, 2026</td>
          <td className="col-action">
            <div className="flex gap-1">
              <button className="btn btn-ghost btn-sm btn-icon" aria-label="Edit Jane Doe">
                <svg aria-hidden="true">...</svg>
              </button>
              <button className="btn btn-ghost btn-sm btn-icon" aria-label="More options">
                <svg aria-hidden="true">...</svg>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  {/* Footer with count + pagination */}
  <div className="data-table-foot">
    <span className="table-count">Showing 1–20 of 143 results</span>
    <nav className="pagination" aria-label="Table pagination">
      <button className="pagination__btn" aria-label="Previous page" disabled>‹</button>
      <button className="pagination__btn pagination__btn--active" aria-current="page">1</button>
      <button className="pagination__btn">2</button>
      <button className="pagination__btn">3</button>
      <span className="pagination__ellipsis">…</span>
      <button className="pagination__btn">8</button>
      <button className="pagination__btn" aria-label="Next page">›</button>
    </nav>
  </div>
</div>
```

**Table column classes:**
- `.col-check` — 40px, checkbox column
- `.col-sortable` — has sort icon, cursor pointer
- `.col-num` — right-aligned, tabular figures
- `.col-date` — right-aligned, nowrap
- `.col-action` — right-aligned, action buttons

**Row states:**
- `.row--selected` — light blue background, checked checkbox
- `.row--hover` — applied on hover via CSS
- `.row--disabled` — muted text, no interactions

**Claude Rules for Data Tables:**
- Every table must have a `<thead>` with descriptive `<th>` elements
- Action columns always use `<span className="sr-only">` for accessibility
- Sortable columns use `aria-sort` attribute
- Always wrap in `.table-scroll` for horizontal scrolling
- Pagination always includes `aria-label`
- Numeric columns use `.col-num` class for right-alignment
#### Sorting

- Click a sortable column header to sort ascending (`aria-sort="ascending"`)
- Click again to sort descending (`aria-sort="descending"`)
- Click a third time to clear the sort (`aria-sort="none"`)
- Only one column sorted at a time
- Sorted column header shows a directional chevron at full opacity; unsorted sortable columns show the chevron at 30% on hover only
- `.col-sortable` marks a column as sortable; add `aria-sort` attribute to reflect current state

#### Row Selection

```jsx
{/* Header: select-all checkbox */}
<th className="col-check">
  <input type="checkbox"
         aria-label="Select all rows"
         id="select-all"
         ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }} />
</th>

{/* Body row: selected state */}
<tr className="row--selected">
  <td><input type="checkbox" defaultChecked aria-label="Select Jane Doe" /></td>
  ...
</tr>
```

#### Bulk Actions

```jsx
{/* Shown when rows are selected */}
<div className="data-table-bulk" role="toolbar" aria-label="Bulk actions">
  <span className="data-table-bulk__count">3 rows selected</span>
  <div className="data-table-bulk__actions">
    <button className="btn btn-secondary btn-sm">Export</button>
    <button className="btn btn-secondary btn-sm">Assign</button>
    <button className="btn btn--outline btn-sm" style={{ color: 'var(--color-danger)' }}>
      Delete
    </button>
  </div>
  <button className="btn btn-ghost btn-sm data-table-bulk__clear"
          aria-label="Clear selection">
    Clear
  </button>
</div>
```

#### Density Modes

Control row height via modifier class on `.data-table`:

| Class | Row height | Vertical padding | Use when |
|-------|-----------|-----------------|---------|
| `.data-table--compact` | 32px | 6px | Dense data review, power users |
| `.data-table` (default) | 44px | 12px | Standard — most contexts |
| `.data-table--comfortable` | 56px | 16px | Sparse data, public-facing |

#### Expandable Rows

```jsx
<tr className="row--expandable">
  <td>
    <button className="row-expand-btn" aria-expanded="false"
            aria-controls="row-1-detail" aria-label="Expand Jane Doe">
      <svg className="ds-icon row-expand-icon" aria-hidden="true">
        <use href="#icon-chevron-right"/>
      </svg>
    </button>
  </td>
  ...
</tr>
{/* Expanded detail row — full width */}
<tr className="row--detail" id="row-1-detail" hidden>
  <td colSpan="100%">
    {/* Detail content */}
  </td>
</tr>
```

#### Sticky Column Headers

```css
.data-table thead th {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--surface-base);
  box-shadow: 0 1px 0 var(--border-default); /* visible when scrolling */
}
```

#### Empty and Loading States

```jsx
{/* Loading — skeleton rows */}
<tbody className="table-loading" aria-busy="true" aria-label="Loading data">
  <tr><td colSpan="100%"><div className="skeleton__line" style={{ height: '44px' }}></div></td></tr>
  <tr><td colSpan="100%"><div className="skeleton__line" style={{ height: '44px' }}></div></td></tr>
  <tr><td colSpan="100%"><div className="skeleton__line" style={{ height: '44px' }}></div></td></tr>
</tbody>

{/* Empty — no data */}
<tbody>
  <tr>
    <td colSpan="100%">
      <div className="empty-state">
        <svg className="ds-icon ds-icon--lg" aria-hidden="true">
          <use href="#icon-inbox"/>
        </svg>
        <p className="empty-state__title">No results</p>
        <p className="empty-state__desc">
          No items match your current filters.
        </p>
        <button className="btn btn-secondary btn-sm">Clear filters</button>
      </div>
    </td>
  </tr>
</tbody>
```
