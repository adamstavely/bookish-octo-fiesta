## 4. Layers (z-index)

Named semantic layers. Never use raw z-index values in component CSS — always reference a layer variable. This prevents the collision bugs that occur when two independently-developed components both use `z-index: 1000`.

### 4.1 Layer tokens

> **IMIN prototype standard (approved Dec 2026)** The prototype's layer tokens (tokens.css):
>
> | Token | Value | Used by |
> |---|---|---|
> | `--z-header` | 100 | Top bar |
> | `--z-dropdown` | 200 | (reserved) |
> | `--z-drawer` | 340 | `Dialog side="right"` drawers |
> | `--z-modal` | 460 | Dialogs |
> | `--z-nav` | 480 | Left navigation menu |
> | `--z-popover` | 500 | `Menu`, `Popover`, version picker: above dialogs so they work inside them |
> | `--z-toast` | 600 | Toasts |
> | `--z-hovercard` | 1000 | Person card |
> | `--z-tooltip` | 1200 | Tooltips, always on top |
>
> Small local values (1–60) for stacking inside one component are fine. Anything that floats over the page uses a token (DS-035).

### 4.2 Why tooltips are on top

A tooltip triggered on a button **inside a modal** must appear above the modal. At any z-index below `--z-modal`, it would be buried. Tooltip is non-interactive (hover-triggered, no focusable elements) so it can safely sit above everything without blocking interaction.

### 4.3 Popover or tooltip

These are frequently confused. The distinction determines keyboard behaviour, ARIA, and dismissal rules:

| Attribute | Tooltip | Popover |
|-----------|---------|---------|
| Trigger | Hover / focus | Click |
| Interactive | No | Yes — can contain buttons, links |
| ARIA role | `role="tooltip"` | `role="dialog"` or contextual |
| Focus managed | No | Yes — focus moves into popover |
| Dismiss | Cursor-out / blur | Explicit close or click outside |
| Max width | 220px | Content-driven |

**Never put interactive content in a tooltip.** If a user needs to click something inside the overlay, it's a Popover, not a Tooltip.

---

*Planned production spec, not in the prototype: `design-system/future/04-layers.md`.*
