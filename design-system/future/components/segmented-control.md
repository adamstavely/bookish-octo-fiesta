# Future build: 7.15 Segmented Control

> **Not in the prototype.** This is the planned production spec that used to sit in `components/segmented-control.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/segmented-control.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

#### HTML Pattern

```jsx
{/* Icon + text (Board/List/Calendar) */}
<div className="seg-control" role="radiogroup" aria-label="View mode">
  <button className="seg-control__item seg-control__item--active"
          role="radio" aria-checked="true">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-columns"/></svg>
    Board
  </button>
  <button className="seg-control__item" role="radio" aria-checked="false">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-list"/></svg>
    List
  </button>
  <button className="seg-control__item" role="radio" aria-checked="false">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-calendar"/></svg>
    Calendar
  </button>
</div>

{/* Text only (Only Mine / My Teams) */}
<div className="seg-control" role="radiogroup" aria-label="Scope">
  <button className="seg-control__item" role="radio" aria-checked="false">Only Mine</button>
  <button className="seg-control__item seg-control__item--active" role="radio" aria-checked="true">My Teams</button>
</div>

{/* With Agent item — .seg-control__item--agent on the Agents button */}
<div className="seg-control" role="radiogroup" aria-label="View type">
  <button className="seg-control__item seg-control__item--active" role="radio" aria-checked="true">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-list"/></svg>All
  </button>
  <button className="seg-control__item" role="radio" aria-checked="false">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-users"/></svg>People
  </button>
  <button className="seg-control__item seg-control__item--agent" role="radio" aria-checked="false">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-cpu"/></svg>Agents
  </button>
</div>

{/* Small — for toolbar or card-queue header use */}
<div className="seg-control seg-control--sm" role="radiogroup" aria-label="Filter">
  <button className="seg-control__item seg-control__item--active" role="radio" aria-checked="true">All</button>
  <button className="seg-control__item" role="radio" aria-checked="false">Mine</button>
</div>
```

#### SCSS

```scss
.seg-control {
  display: inline-flex;
  background: #EEF1F6;
  border-radius: 8px;
  padding: 3px;
  gap: 2px;

  &__item {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    height: 28px; padding: 0 12px;
    font-size: 13px; font-weight: 500;
    color: var(--muted-foreground);
    background: transparent; border: none; border-radius: 6px;
    cursor: pointer; white-space: nowrap;
    &:hover:not(&--active) { color: var(--foreground); }

    // active = the app's active state: white surface, accent text
    &--active { background: #fff; color: var(--accent); font-weight: 600; box-shadow: var(--shadow-sm); }
  }

  &--sm   .seg-control__item { height: 24px; padding: 0 10px; font-size: 12px; }
  &--icon .seg-control__item { width: 32px; padding: 0; }   // icon-only: each item needs aria-label
}
```
