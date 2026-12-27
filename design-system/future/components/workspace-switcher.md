# Future build: 7.17 Workspace Switcher

> **Not in the prototype.** This is the planned production spec that used to sit in `components/workspace-switcher.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/workspace-switcher.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

#### HTML Pattern

```jsx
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

    {/* Optional label when workspaces are grouped */}
    <span className="workspace-switcher__section-label">Your workspaces</span>

    {/* Active workspace */}
    <button className="workspace-switcher__item workspace-switcher__item--active"
            role="menuitem" aria-current="true">
      <div className="workspace-switcher__icon ws-icon--green" aria-hidden="true">
        <svg className="ds-icon"><use href="#icon-layers"/></svg>
      </div>
      <div className="workspace-switcher__item-text">
        <span className="workspace-switcher__item-name">Collection Review — Q3</span>
        <span className="workspace-switcher__item-desc">Review and classify incoming files</span>
      </div>
    </button>

    {/* Available workspaces (role-scoped — excluded roles are not rendered) */}
    <button className="workspace-switcher__item" role="menuitem">
      <div className="workspace-switcher__icon ws-icon--purple" aria-hidden="true">
        <svg className="ds-icon"><use href="#icon-edit-3"/></svg>
      </div>
      <div className="workspace-switcher__item-text">
        <span className="workspace-switcher__item-name">Translation Queue</span>
        <span className="workspace-switcher__item-desc">Assign and track translation work</span>
      </div>
    </button>

    <button className="workspace-switcher__item" role="menuitem">
      <div className="workspace-switcher__icon ws-icon--teal" aria-hidden="true">
        <svg className="ds-icon"><use href="#icon-check-circle"/></svg>
      </div>
      <div className="workspace-switcher__item-text">
        <span className="workspace-switcher__item-name">Senior Review Pool</span>
        <span className="workspace-switcher__item-desc">Confirm relevance decisions and set priorities</span>
      </div>
    </button>

    <div className="workspace-switcher__divider" role="separator"></div>

    {/* Footer utility action — no icon, no description */}
    <button className="workspace-switcher__item" role="menuitem"
            style={{ gap: '10px', padding: '10px 20px' }}>
      <svg className="ds-icon ds-icon--sm" aria-hidden="true"><use href="#icon-settings"/></svg>
      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Manage workspaces</span>
    </button>

  </div>
</div>
```

#### Icon Color Themes

| Class | Background | Icon color | Use for |
|-------|-----------|-----------|---------|
| `.ws-icon--green`  | `#E8F5F0` | `#1B7A4E` | Review / collection work |
| `.ws-icon--blue`   | `#EBF0FF` | `#3B5BDB` | General / admin |
| `.ws-icon--purple` | `#F0EBFF` | `#7048E8` | Drafting / prep work |
| `.ws-icon--rose`   | `#FFE8F0` | `#C2255C` | Teams / people |
| `.ws-icon--amber`  | `#FFF3E0` | `#D6840A` | Flagged / priority |
| `.ws-icon--teal`   | `#E0F8F5` | `#0E9684` | Translation / language |
