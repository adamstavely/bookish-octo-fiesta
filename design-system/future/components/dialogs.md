# Future build: 7.10 Modals

> **Not in the prototype.** This is the planned production spec that used to sit in `components/dialogs.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/dialogs.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="modal-overlay" role="presentation" aria-hidden="false">
  <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div className="modal__header">
      <h2 className="modal__title" id="modal-title">Confirm deletion</h2>
      <button className="btn btn-ghost btn-icon" aria-label="Close dialog">
        <svg aria-hidden="true">{/* x */}</svg>
      </button>
    </div>
    <div className="modal__body">
      <p className="text-secondary">This action cannot be undone. All data will be permanently deleted.</p>
    </div>
    <div className="modal__footer">
      <button className="btn btn-secondary">Cancel</button>
      <button className="btn btn-danger">Delete permanently</button>
    </div>
  </div>
</div>
```

**Sizes:** `.modal--sm` (480px) · `.modal` (560px default) · `.modal--lg` (720px) · `.modal--xl` (960px)
