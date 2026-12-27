# Future build: 10. State Patterns

> **Not in the prototype.** This is the planned production spec that used to sit in `10-states.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/10-states.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### Loading States
| Context | Pattern |
|---------|---------|
| Full page | Skeleton layout matching page structure |
| Table | 5–8 skeleton rows |
| Cards | Skeleton cards in same grid |
| Button | `.is-loading` with spinner |
| Inline | Small spinner + "Loading…" text |

### Empty States
| Context | Pattern |
|---------|---------|
| Empty table (no data) | `.empty-state` centered in table body |
| Filtered empty (no results) | "No results" + "Clear filters" button |
| Error loading | Error icon + "Failed to load" + Retry button |
| First use (onboarding) | Illustration (optional) + descriptive CTA |

### Error States

```jsx
{/* Inline field error */}
<span className="field__error" role="alert">...</span>

{/* Page-level error */}
<div className="callout callout--danger">
  <svg className="callout__icon" aria-hidden="true">...</svg>
  <div className="callout__body">
    <strong className="callout__title">Failed to load data</strong>
    <p>There was a problem fetching your data.</p>
    <button className="btn btn-secondary btn-sm mt-3">Try again</button>
  </div>
</div>
```
