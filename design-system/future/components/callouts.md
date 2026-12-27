# Future build: 7.9 Callouts

> **Not in the prototype.** This is the planned production spec that used to sit in `components/callouts.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/callouts.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="callout callout--info">
  <svg className="callout__icon" aria-hidden="true">{/* info */}</svg>
  <div className="callout__body">
    <strong className="callout__title">New feature available</strong>
    <p>Advanced filtering is now available in your dashboard.</p>
  </div>
</div>
```

Variants: `.callout--info`, `.callout--success`, `.callout--warning`, `.callout--danger`
