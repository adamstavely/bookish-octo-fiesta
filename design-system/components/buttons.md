### 7.1 Buttons

> **IMIN prototype standard (approved Dec 2026)**
> The prototype uses `.btn` plus one variant and an optional size and shape (DS-027).
>
> | Class | Look | Use |
> |---|---|---|
> | `.btn-primary` | Navy `--primary`, white text. Hover `--primary-700`, active `--primary-900` | The main action. At most one per card, dialog footer or page header |
> | `.btn-secondary` | White, `--border`, `--shadow-sm` | Other actions next to a primary |
> | `.btn-ghost` | No fill, `--secondary-foreground` text. Hover `--secondary` | Toolbars, icon buttons, low-emphasis actions |
> | `.btn-danger` | `--destructive`, hover `--destructive-hover` | Destructive confirmation only, inside a dialog |
> | `.btn-accent` | `--accent` | **Not used.** Accent blue is for active and selected states (D-001) |
>
> | Modifier | Size |
> |---|---|
> | (none) | **The default for every button:** 32px tall, 14px text, `padding: 0 12px` |
> | `.btn-sm` | 26px. **Only** for icon-only buttons inside dense rows (table and list rows, file chips, condition rows, reorder controls), so rows don't grow (D-034). Never on text buttons |
> | `.btn-icon` | Square: 32px, or 26px with `.btn-sm` in a dense row. It **must** have `aria-label`, and `title` gives the tooltip |
>
> - **Content:** an icon, then a verb-first, sentence-case label. Navigation actions ("Open Explore", "Manage", "View all") and queue row actions end with `arrow_right` instead of starting with an icon (D-041).
> - **Every primary, secondary and danger button has an icon (D-042).** **Cancel** is the only exception. The icon goes before the text at 15px, and is chosen by the verb, so the same action looks the same everywhere:
>
>   | Verb | Icon |
>   |---|---|
>   | Save, Save draft, Save as… | `save` (the disc) |
>   | Create, Add, New, Propose (a new item) | `plus` · Propose edit `pen` |
>   | Send, Submit, Post, Comment, Share by message | `send` |
>   | Share | `share-variant` |
>   | Apply, Done, Approve, Keep, Confirm, Acknowledge | `check` |
>   | Edit, Rename, Draft | `pen` |
>   | Delete, Remove | `trash` |
>   | Deny, Decline, Close, Clear, Dismiss, Not now | `x` |
>   | Restore, Recall, Request rework, Send back, Undo | `undo` |
>   | Assign, Claim | `user` (the person). Invite `user_plus` |
>   | Export, Download | `download` |
>   | Upload, Import | `upload` |
>   | Back, Back to … | `chevron_left` |
>   | Open, View, Go to, Continue, Review, Next (navigation) | `arrow_right`. **The right arrow always goes after the text**, on every button (D-043) |
>   | Group | `layers` · Split `split` · Hold `clock` · Block `lock` · Pause/Resume `pause`/`play` · Ask Donovan `sparkle` · Release/clear `shield_check` · Filter `filter` · Search `search` · Copy `copy` · Notify/subscribe `bell` |
>
>   A verb not in the table gets the closest match, and is added here. Ghost buttons and icon-only buttons are outside this rule..
> - **States:**
>   - Focus shows a 2px `--accent` ring offset by 2px.
>   - `:disabled` drops to 45% opacity with a not-allowed cursor. Don't fake it with inline opacity.
> - **Text links:**
>   - `.linkish` styles a link in `--link` with an underline on hover.
>   - `.inline-link` is a bold in-sentence link (e.g. "**2 folders** to review").
> - **Split button:** a primary button joined to a `.btn-primary.btn-icon` chevron that opens a `Menu`. Not in use at the moment.

**Class pattern:** `.btn .btn--[variant] .btn--[size]`

Icon-only buttons are square: 32×32 (default) and 26×26 (small). Tokens: `--btn-md-h`, `--btn-md-px`, `--btn-md-r`, `--btn-sm-h`, `--btn-sm-px`, `--btn-sm-r`.

**Dropdowns (`select`)** use a single custom chevron, 14px, 10px from the right edge, with **32px right padding** so the value never runs into it.

#### HTML Pattern

> **Toolbar buttons and back arrow (D-146).** Toolbar toggles and dropdown triggers are `btn btn-secondary`; a toggle uses `aria-pressed`, and `.btn-secondary[aria-pressed="true"]` gives its on state (same as an active Filter). Dropdowns that change an order or view are a `Menu` opened from a secondary button, not a form-field `ListSelect`. Chips are only for removable filter values. The `PageHeader` back arrow (`lead`) appears only on pages below the top of their breadcrumb, never on a section's main page.

---

*Planned production spec, not in the prototype: `design-system/future/components/buttons.md`.*
