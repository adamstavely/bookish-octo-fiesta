# Future build: 5. Responsive Grid

> **Not in the prototype.** This is the planned production spec that used to sit in `05-responsive.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/05-responsive.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### HTML usage

```jsx
{/* Grid container — use instead of page-container for grid-based layouts */}
<div className="grid-container">
  <div className="grid-row">

    {/* Span columns using .col-{n} (1–12) */}
    <div className="col-8">Main content</div>
    <div className="col-4">Sidebar</div>

  </div>
</div>

{/* Preset layouts */}
<div className="grid-container">
  <div className="grid-halves">...</div>    {/* 1:1 two-column */}
  <div className="grid-thirds">...</div>   {/* 1:1:1 three-column (2-up at tablet) */}
  <div className="grid-sidebar">...</div>  {/* 280px fixed + flex content */}
  <div className="grid-sidebar-r">...</div>{/* flex content + 320px fixed */}
</div>
```

### SCSS variables

```scss
$grid-cols-lg:    12;        // 1024px+
$grid-cols-md:     8;        // 768–1023px
$grid-cols-sm:     4;        // <768px

$grid-gutter-xl:  24px;     // 1024px+
$grid-gutter-md:  16px;     // 768–1023px

$grid-margin-xl:  32px;     // 1440px+
$grid-margin-lg:  24px;     // 1024–1439px
$grid-margin-md:  24px;     // 768–1023px
$grid-margin-sm:  16px;     // <768px
```

**Claude Rules for Grid:**
- Use `.grid-container` instead of `.page-container` when the layout uses column spans
- Never hardcode column widths in pixels — use `.col-{n}` or preset layouts
- Never suppress functionality at tablet — only adapt the layout
- Data tables and Kanban boards are exempt from the 4-column mobile reflow (WCAG exception for two-dimensional data)
