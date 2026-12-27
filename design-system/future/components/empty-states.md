# Future build: 7.11 Empty States

> **Not in the prototype.** This is the planned production spec that used to sit in `components/empty-states.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/empty-states.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="empty-state">
  <div className="empty-state__icon">
    <svg aria-hidden="true">{/* contextual icon */}</svg>
  </div>
  <h3 className="empty-state__title">No users yet</h3>
  <p className="empty-state__desc">
    Invite your first team member to get started.
  </p>
  <button className="btn btn-primary">Invite a user</button>
</div>
```

**Variants:**
- Default: icon + title + description + optional CTA
- `.empty-state--table`: inline with table (smaller, centered in table body)
- `.empty-state--filtered`: "No results match your filters" + Clear filters button
