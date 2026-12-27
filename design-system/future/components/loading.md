# Future build: 7.12 Loading / Skeleton

> **Not in the prototype.** This is the planned production spec that used to sit in `components/loading.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/loading.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
{/* Skeleton lines */}
<div className="skeleton">
  <div className="skeleton__line skeleton__line--title"></div>
  <div className="skeleton__line"></div>
  <div className="skeleton__line skeleton__line--short"></div>
</div>

{/* Skeleton stat card */}
<div className="card skeleton-card">
  <div className="skeleton__line skeleton__line--label"></div>
  <div className="skeleton__line skeleton__line--value"></div>
  <div className="skeleton__line skeleton__line--short"></div>
</div>

{/* Skeleton table row */}
<tr className="row--skeleton">
  <td><div className="skeleton__block skeleton__block--sm"></div></td>
  <td><div className="skeleton__line"></div></td>
  <td><div className="skeleton__block skeleton__block--badge"></div></td>
  <td><div className="skeleton__line skeleton__line--short"></div></td>
</tr>
```

```scss
// Skeleton animation: shimmer left-to-right
// Background: linear-gradient(90deg, $neutral-100 25%, $neutral-200 50%, $neutral-100 75%)
// background-size: 400% 100%
// animation: shimmer 1.5s ease-in-out infinite
```
