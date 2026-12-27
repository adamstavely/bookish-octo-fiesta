# Future build: 8. Layout Patterns

> **Not in the prototype.** This is the planned production spec that used to sit in `08-layout.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/08-layout.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### 8.1 App Shell *(Primary — use for every screen)*

```jsx
<div className="app-shell">

  {/* Sticky top navigation */}
  <header className="app-topnav" role="banner">

    {/* Brand */}
    <a href="/" className="app-topnav__brand" aria-label="Go to home">
      <img className="app-topnav__logo" src="logo.svg" alt="" />
      <span className="app-topnav__name">ProductName</span>
    </a>

    {/* Primary navigation — all four items visible to all roles */}
    <nav className="app-topnav__nav" aria-label="Primary navigation">

      <a href="/dashboard" className="app-topnav__item app-topnav__item--active"
         aria-current="page">Dashboard</a>

      <a href="/tasks" className="app-topnav__item">Tasks</a>

      {/* Workspace switcher — role-scoped dropdown */}
      <div className="workspace-switcher">
        <button className="app-topnav__item workspace-switcher__trigger"
                aria-haspopup="true"
                aria-expanded="false"
                aria-controls="workspace-dropdown">
          Workspaces
          <svg className="workspace-switcher__chevron ds-icon" aria-hidden="true">
            <use href="#icon-chevron-down"/>
          </svg>
        </button>
        <div className="workspace-switcher__dropdown"
             id="workspace-dropdown"
             role="menu"
             aria-label="Workspaces">
          <span className="workspace-switcher__section-label">Your workspaces</span>
          {/* Role-scoped items — not rendered for excluded roles, never disabled */}
          <button className="workspace-switcher__item workspace-switcher__item--active"
                  role="menuitem" aria-current="true">
            <svg className="ds-icon ds-icon--sm" aria-hidden="true"><use href="#icon-layers"/></svg>
            Active Workspace
          </button>
          <button className="workspace-switcher__item" role="menuitem">
            <svg className="ds-icon ds-icon--sm" aria-hidden="true"><use href="#icon-layers"/></svg>
            Another Workspace
          </button>
          <div className="workspace-switcher__divider"></div>
          <button className="workspace-switcher__item" role="menuitem">
            <svg className="ds-icon ds-icon--sm" aria-hidden="true"><use href="#icon-settings"/></svg>
            Manage workspaces
          </button>
        </div>
      </div>

      <a href="/explore" className="app-topnav__item">Explore</a>

    </nav>

    {/* Right-side utility actions */}
    <div className="app-topnav__right">
      <button className="btn btn-ghost btn-icon" aria-label="Notifications">
        <svg className="ds-icon" aria-hidden="true"><use href="#icon-bell"/></svg>
      </button>
      <div className="avatar" aria-label="My account">JD</div>
    </div>

  </header>

  {/* Scrollable main content — changes when workspace is switched */}
  <main className="app-content" id="main-content" tabIndex="-1">
    <div className="page-container">
      {/* Page content goes here */}
    </div>
  </main>

</div>
```

```scss
// .app-shell          — flex-col, height:100vh, overflow:hidden
// .app-topnav         — sticky top:0 z:200, height:56px, bg:surface-base, border-bottom
// .app-topnav__brand  — flex, gap:10px, margin-right:20px
// .app-topnav__nav    — flex, gap:2px, flex:1
// .app-topnav__item   — inline-flex, 14px, color:text-secondary, hover:bg-surface-subtle
// .app-topnav__item--active — font-weight:500, color:text-primary, bg:surface-subtle
// .app-topnav__right  — flex, gap:8px, margin-left:auto
// .workspace-switcher — position:relative
// .app-content        — flex:1, overflow-y:auto
// .page-container     — max-width:1280px, mx:auto, padding:32px 32px 64px
```

**Claude Rules for the App Shell:**
- Always start every screen with `.app-shell` → `.app-topnav` → `.app-content`
- Never generate a sidebar. No `.app-sidebar`, no `.sidebar-nav`. These do not exist.
- The active nav item uses `aria-current="page"` and `.app-topnav__item--active`
- Workspace dropdown items for excluded roles are conditionally rendered — never `disabled`
- `main#main-content` receives focus on route change (`tabIndex={-1}`, focus via router)
- Skip navigation link must precede the top nav: `<a href="#main-content" className="skip-nav">Skip to content</a>`

### 8.3 Split Panel Layout

```jsx
<div className="split-layout">
  <div className="split-layout__list">
    {/* List panel: filters + table/list */}
  </div>
  <div className="split-layout__detail">
    {/* Detail panel: selected item */}
  </div>
</div>
```

```scss
// .split-layout: flex gap-6 h-full
// .split-layout__list: flex flex-col w-96 flex-shrink-0
// .split-layout__detail: flex-1 min-w-0
```

### 8.4 Settings Layout

```jsx
<div className="settings-layout">
  <nav className="settings-nav">
    <a className="settings-nav__item settings-nav__item--active" href="#">General</a>
    <a className="settings-nav__item" href="#">Security</a>
    <a className="settings-nav__item" href="#">Notifications</a>
    <a className="settings-nav__item" href="#">Billing</a>
  </nav>
  <div className="settings-content">
    <div className="settings-section">
      <h2 className="settings-section__title">General settings</h2>
      <p className="settings-section__desc">...</p>
      <div className="settings-section__body">
        {/* Form fields */}
      </div>
    </div>
  </div>
</div>
```

### 8.5 Board Switcher

```jsx
<div className="board-switcher" role="radiogroup" aria-label="Task category">

  {/* "All" always first, shows total count across all categories */}
  <button className="board-switcher__item board-switcher__item--active"
          role="radio" aria-checked="true">
    All
    <span className="board-switcher__count">8</span>
  </button>

  {/* Category items — role-scoped, dynamic, driven by user's workspaces */}
  <button className="board-switcher__item" role="radio" aria-checked="false">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-[category-icon]"/></svg>
    Press clearance
    <span className="board-switcher__count">2</span>
  </button>

  <button className="board-switcher__item" role="radio" aria-checked="false">
    <svg className="ds-icon" aria-hidden="true"><use href="#icon-[category-icon]"/></svg>
    Relevance coding
    <span className="board-switcher__count">2</span>
  </button>

  {/* Additional categories rendered dynamically — no maximum */}
</div>
```

### 8.6 Kanban Board

#### HTML Pattern

```jsx
{/* Column configuration comes from the selected board category */}
{/* columns = [{ id, name, count, cards: [] }, ...] — provided by the data layer */}

<div className="kanban-board" aria-label={`${categoryName} board`}>

  {columns.map((col) => (
    <div className="kanban-col" key={col.id}>
      <div className="kanban-col__header">
        <span className="kanban-col__name">{col.name}</span>
        <span className="kanban-col__count" aria-label={`${col.count} tasks`}>
          {col.count}
        </span>
        <button className="kanban-col__add" aria-label={`Add task to ${col.name}`}>+</button>
      </div>

      <div className="kanban-col__cards" role="list" aria-label={`${col.name} tasks`}>

        {/* Card — structure is consistent, content is dynamic */}
        {col.cards.map((card) => (
          <div
            className="kanban-card"
            role="listitem"
            key={card.id}
            tabIndex={0}
            onClick={() => openCard(card)}
            onKeyDown={(e) => e.key === 'Enter' && openCard(card)}
          >
            {/* Optional workspace/collection context label */}
            <div className="kanban-card__workspace">{card.workspace}</div>

            <div className="kanban-card__title">{card.title}</div>

            <div className="kanban-card__tags">
              {card.tags.map((tag) => (
                <span className="kanban-card__tag" key={tag}>{tag}</span>
              ))}
            </div>

            <div className="kanban-card__footer">
              <div className="kanban-card__assignees">
                {card.assignees.map((a) => (
                  <div className="avatar avatar--sm" key={a.name} aria-label={a.name}>{a.initials}</div>
                ))}
              </div>
              <div className={`kanban-card__due ${card.isUrgent ? 'kanban-card__due--urgent' : ''}`}>
                <svg className="ds-icon" aria-hidden="true"><use href="#icon-clock" /></svg>
                {card.dueLabel}
              </div>
            </div>
          </div>
        ))}

        {/* Empty column state */}
        {col.cards.length === 0 && (
          <div className="kanban-col__empty">No tasks in {col.name}</div>
        )}

      </div>
    </div>
  ))}

</div>
```

**Claude Rules for Kanban:**
- Never hardcode column names — columns come from data
- Every column needs an empty state (`.kanban-col__empty`)
- Cards navigate to the Entity Detail page on click — never open a modal
- The board scrolls horizontally — always wrap in a container with `overflow-x: auto`
- `max-height: calc(100vh - 320px)` on `.kanban-col` prevents the board from pushing below the viewport
