# Future build: 7.14 Toast / Notification

> **Not in the prototype.** This is the planned production spec that used to sit in `components/toast.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/toast.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="toast-container" aria-live="polite">
  <div className="toast toast--success">
    <svg className="toast__icon" aria-hidden="true">...</svg>
    <span className="toast__message">Changes saved successfully</span>
    <button className="btn btn-ghost btn-icon btn-sm toast__close" aria-label="Dismiss">×</button>
  </div>
</div>
```

**Variants:** `.toast--success`, `.toast--info`, `.toast--warning`, `.toast--error`
**Position:** `.toast-container` fixed bottom-right, stack upward
