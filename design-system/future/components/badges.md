# Future build: 7.2 Badges

> **Not in the prototype.** This is the planned production spec that used to sit in `components/badges.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/badges.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

**Class pattern:** `.badge .badge--[variant] (.badge--pill)`

```jsx
<span className="badge badge--success">Active</span>
<span className="badge badge--pill badge--warning">Pending</span>
<span className="badge badge--danger">Error</span>
```

| Class | Background | Text |
|-------|-----------|------|
| `.badge--neutral` | `--neutral-100` | `--neutral-700` |
| `.badge--primary` | `--color-accent-subtle` | `--color-accent` |
| `.badge--success` | `--color-success-subtle` | `--color-success` |
| `.badge--info`    | `--color-info-subtle` | `--color-info` |
| `.badge--warning` | `--color-warning-subtle` | `--text-warning` |
| `.badge--danger`  | `--color-danger-subtle` | `--color-danger` |
