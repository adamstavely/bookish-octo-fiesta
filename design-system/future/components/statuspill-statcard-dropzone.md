# Future build: statuspill-statcard-dropzone

> **Not in the prototype.** The planned production spec for `components/statuspill-statcard-dropzone.md`. The classes and markup below don't exist in the prototype code; don't copy them into it.

```jsx
{/* Stats row */}
<div className="stat-grid">
  <div className="stat-card">
    <div className="stat-card__label">Total Revenue</div>
    <div className="stat-card__value">$48,291</div>
    <div className="stat-card__delta stat-card__delta--up">
      <svg aria-hidden="true">{/* up arrow */}</svg>
      12.4% vs last month
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-card__label">Active Users</div>
    <div className="stat-card__value">1,284</div>
    <div className="stat-card__delta stat-card__delta--down">
      <svg aria-hidden="true">{/* down arrow */}</svg>
      3.1% vs last month
    </div>
  </div>

  <div className="stat-card stat-card--featured">
    <div className="stat-card__label">Conversion Rate</div>
    <div className="stat-card__value">8.7%</div>
    <div className="stat-card__delta stat-card__delta--neutral">No change</div>
  </div>
</div>
```

```scss
// .stat-grid: grid auto-fill minmax(200px, 1fr), gap 16px
// .stat-card: white · border · shadow-sm · radius-xl · p-6
// .stat-card__label: text-xs uppercase tracking-wide text-secondary
// .stat-card__value: text-3xl font-bold text-primary mt-2
// .stat-card__delta: text-sm flex items-center gap-1 mt-2
// .stat-card__delta--up: text-success
// .stat-card__delta--down: text-danger
// .stat-card__delta--neutral: text-secondary
// .stat-card--featured: border-accent border-2 (highlighted KPI)
```
