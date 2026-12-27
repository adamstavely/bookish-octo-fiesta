### 7.24 Tooltip

**In the IMIN prototype:** tooltips are global. Give any element a `title` (or `data-tip`) and `shared.jsx` shows the IMIN tooltip instead of the browser's: `--foreground` (#24272D) background, white 12px/500 text, 6px radius, 8px arrow, max 260px. It shows after 300ms on hover and immediately on keyboard focus, hides on leave, blur, click, scroll or Escape, sits above the trigger and flips below when clipped. The `title` is moved to `data-tip`, and icon-only controls with no other label get it as their `aria-label`. Elements with `data-person` show the person card instead. Use `data-tip=""` to opt out.

Non-interactive contextual label triggered on hover or keyboard focus. The most commonly misimplemented component. Read the Popover vs Tooltip distinction in §4 before building anything overlay-like.

#### Anatomy

- **Trigger:** any interactive element (`button`, `a`, form control, icon button)
- **Content:** one short phrase — max 220px wide, wraps if needed
- **Positioning:** prefer top-center; flip to bottom if clipped; flip to right if near left edge
- **Arrow:** 6px triangle pointing at the trigger

#### Timing

| Event | Delay | Reason |
|-------|-------|--------|
| Show (mouse) | 300ms | Prevents flicker on cursor transit |
| Show (focus) | 0ms | Keyboard users need immediate feedback |
| Hide (mouse-out) | 0ms | Remove immediately on cursor leave |
| Hide (blur) | 0ms | Remove immediately on focus leave |

#### Accessibility rules

- `role="tooltip"` on the tooltip element
- `aria-describedby="{tooltip-id}"` on the trigger — not `aria-label` (that replaces the label; this supplements it)
- `aria-hidden="true"` on the tooltip when not visible
- Tooltip content must never be the **only** source of critical information — it is supplementary
- Never put links, buttons, or any interactive element inside a tooltip
- On mobile / touch: suppress the tooltip entirely — touch devices have no hover state

#### Mobile behaviour

Suppressing on touch devices is the correct behaviour. If the information is important enough to show on mobile, it belongs in the UI itself — not in a tooltip.

**Claude Rules for Tooltip:**
- Always use `--z-tooltip` (700) — never a lower value
- Always use `aria-describedby` on the trigger, not `aria-label`
- Never put interactive content inside a tooltip — that is a Popover
- Always suppress on touch devices with `@media (hover: none)`
- Show delay: 300ms on hover, 0ms on focus
- Max width: 220px

---

*Planned production spec, not in the prototype: `design-system/future/components/tooltip.md`.*
