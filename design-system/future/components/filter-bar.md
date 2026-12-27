# Future build: 7.7 Filter Bar 

> **Not in the prototype.** This is the planned production spec that used to sit in `components/filter-bar.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/filter-bar.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="filter-bar">
  <div className="filter-bar__search">
    <div className="input-icon-wrap">
      <svg className="input-icon" aria-hidden="true">{/* search */}</svg>
      <input className="input input--sm" type="search" placeholder="Search users…" />
    </div>
  </div>

  <div className="filter-bar__filters">
    <div className="select-wrap">
      <select className="select select--sm">
        <option>All status</option>
        <option>Active</option>
        <option>Inactive</option>
      </select>
    </div>
    <div className="select-wrap">
      <select className="select select--sm">
        <option>All roles</option>
        <option>Admin</option>
        <option>Member</option>
      </select>
    </div>
  </div>

  <div className="filter-bar__actions">
    <button className="btn btn-secondary btn-sm">
      <svg aria-hidden="true">{/* download */}</svg>
      Export
    </button>
    <button className="btn btn-primary btn-sm">
      + Add user
    </button>
  </div>
</div>
```

```scss
// .filter-bar: flex items-center gap-3 flex-wrap py-4
// .filter-bar__search: flex-1 min-width 200px max-width 320px
// .filter-bar__filters: flex items-center gap-2
// .filter-bar__actions: flex items-center gap-2 ml-auto
// .input-icon-wrap: relative
// .input-icon: absolute left-3 top-50% transform -50% w-4 h-4 text-tertiary
// inputs inside .input-icon-wrap get pl-9
```
