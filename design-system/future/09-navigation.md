# Future build: 9. Navigation Patterns

> **Not in the prototype.** This is the planned production spec that used to sit in `09-navigation.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/09-navigation.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### 9.1 Top Nav Item States

```scss
.app-topnav__item {
  // Default:  color: text-secondary, background: transparent
  // Hover:    color: text-primary,   background: surface-subtle
  // Active:   color: text-primary,   background: surface-subtle, font-weight: 500
  //           aria-current="page" on the active <a> element
  // Focus:    2px accent outline, offset 2px
}
```

### 9.2 Workspace Switcher States

```scss
.workspace-switcher__trigger {
  // Closed:   same as .app-topnav__item default
  // Open:     aria-expanded="true", color: text-primary, bg: surface-subtle
  //           chevron rotates 180deg via .workspace-switcher__chevron
}

.workspace-switcher__item {
  // Default:  color: text-primary, background: transparent
  // Hover:    background: surface-subtle
  // Active:   background: accent-subtle, color: accent, font-weight: 500
  //           aria-current="true" on the active item
}
```

### 9.3 Navigation Rules

**Workspace switching:** Selecting a workspace updates only `.app-content`. The top nav, page title region, and URL update. The page does not fully reload. Scroll position resets to top.

**Skip navigation:** Required on every screen above the `.app-topnav`:

```jsx
<a href="#main-content" className="skip-nav">Skip to main content</a>
```

```scss
.skip-nav {
  position: absolute;
  top: -100%;
  left: 24px;
  z-index: 9999;
  background: $color-primary;
  color: #fff;
  padding: 8px 16px;
  border-radius: 0 0 $radius-md $radius-md;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  &:focus { top: 0; }
}
```
