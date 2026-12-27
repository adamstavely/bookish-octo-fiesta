# Future build: 7.8 Page Header

> **Not in the prototype.** This is the planned production spec that used to sit in `components/page-header.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/page-header.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

Every internal page in IMIN (everything except the dashboard) opens with a page header. It sits directly below the top nav, inside `.page-container`. It contains: a breadcrumb, the page title (H1), and right-aligned actions.

#### HTML Pattern

```jsx
<div className="page-header">
  <div className="page-header__main">

    {/* Breadcrumb — always present on internal pages */}
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol className="breadcrumb__list">
        <li className="breadcrumb__item">
          <a href="/workspaces" className="breadcrumb__link">Workspaces</a>
        </li>
        <li className="breadcrumb__item" aria-hidden="true">›</li>
        <li className="breadcrumb__item">
          <span className="breadcrumb__current" aria-current="page">Clearance</span>
        </li>
      </ol>
    </nav>

    <h1 className="page-title">Clearance</h1>
    {/* Description is optional — omit if the title is self-explanatory */}
    <p className="page-desc">Screen and clear public statements before release.</p>

  </div>
  <div className="page-header__actions">
    {/* Secondary action left, primary action right */}
    <button className="btn btn-secondary">Secondary action</button>
    <button className="btn btn-primary">
      <svg className="ds-icon" aria-hidden="true"><use href="#icon-plus"/></svg>
      Primary action
    </button>
  </div>
</div>
```

#### SCSS Reference

```scss
// .page-header: flex items-start justify-between gap-6 margin-bottom:28px
// .page-header__main: flex-1 min-width:0
// .page-header__actions: flex items-center gap-2 flex-shrink-0 padding-top:4px
// .page-title: font-size:28px font-weight:700 color:text-primary letter-spacing:-0.02em (composes the .t-display role)
// .page-desc: font-size:14px color:text-secondary margin-top:4px
// .breadcrumb__list: flex items-center gap-6px list-style:none margin-bottom:8px
// .breadcrumb__item: font-size:12px color:text-tertiary
// .breadcrumb__link: color:text-secondary text-decoration:none hover:color:text-primary
// .breadcrumb__current: color:text-primary font-weight:500
```

**Claude Rules for Page Header:**
- Page header appears on every internal page — it is never optional
- Breadcrumb is always present on pages 2+ levels deep — never omit it
- H1 always matches the last breadcrumb segment exactly
- Maximum one `.btn-primary` in the actions area
- Description is optional — use only when the title alone doesn't convey enough context
- Actions are role-scoped — hide unavailable actions with conditional rendering, never disable them
