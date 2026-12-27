# Future build: 7.2a Avatars

> **Not in the prototype.** This is the planned production spec that used to sit in `components/avatars.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/avatars.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

| State | Class | Background | Text | When |
|-------|-------|-----------|------|------|
| Other users | `.avatar` (default) | `--neutral-200` (#E2E8F0) | `--neutral-700` (#334155) | Any user that is not the current user |
| Current user | `.avatar--current` | `--color-accent` (#0073E6) | white | The authenticated user — their own avatar only |

```jsx
{/* Current authenticated user */}
<div className="avatar avatar--current">JD</div>

{/* Any other user */}
<div className="avatar">MC</div>

{/* Avatar group — current user gets --current, others stay default */}
<div className="avatar-group">
  <div className="avatar avatar--current">JD</div>
  <div className="avatar">MC</div>
  <div className="avatar">SW</div>
  <div className="avatar">+3</div>
</div>
```

**Claude Rules for Avatars:**
- Never use inline `style="background:..."` on an avatar
- Never vary colors between different "other" users — everyone except the current user is gray
- `.avatar--current` is for the authenticated user only — never apply it to other people's avatars
- Avatar groups always show `.avatar--current` first if the current user is in the group
