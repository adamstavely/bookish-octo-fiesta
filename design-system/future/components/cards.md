# Future build: 7.4 Cards

> **Not in the prototype.** This is the planned production spec that used to sit in `components/cards.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/cards.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
{/* Standard card */}
<div className="card">
  <div className="card__header">
    <div className="card__logo">...</div>
    <div>
      <div className="card__title">Card Title</div>
      <div className="card__subtitle">Supporting text</div>
    </div>
  </div>
  <div className="card__body">Content</div>
  <div className="card__footer">
    <span className="card__meta">Meta info</span>
    <span className="badge badge--success">Active</span>
  </div>
</div>

{/* Clickable card */}
<div className="card card--clickable" tabIndex="0" role="article">...</div>

{/* Card grid */}
<div className="card-grid">
  <div className="card">...</div>
</div>
```

```scss
// Card grid uses:
grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
gap: 16px;
// Card: padding 17px 18px 16px · min-height 168px · radius 12px
// Logo: 38×38px · radius 9px
// Hover (clickable): translateY(-2px) · shadow-md · border-strong
```
