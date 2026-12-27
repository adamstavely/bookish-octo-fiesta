### 7.2 Badges

> **IMIN prototype standard (approved Dec 2026, D-038)**
> Two small shapes, never mixed up. **A pill shows something. A chip does something.**
>
> | | Pill — `.pill` / `StatusPill` | Chip — `.chip` |
> |---|---|---|
> | Job | Static status, type or label. Never clickable | Interactive: toggles, filters, removable tokens |
> | Shape | Fully rounded (999px), 22px tall (`.pill--sm` 20px) | 6px corners, 28px tall, 12px text |
> | Colour | Deep text colour; a very faint tint of that colour behind; a thin 1px border a shade darker than the tint (`color-mix(currentColor 20%)`, built into `.pill`) | White with `--border-strong`. Selected (`.on` or `aria-pressed="true"`): `--accent-subtle` fill, `--accent` border and text |
> | Text | `--text-2xs` 11px, semibold (the only place 11px is allowed, D-020) | `--text-xs` 12px, medium |
> | Icons | **None.** No leading dot, no icon | **None**, except the remove × (`.chip__x`) on a removable token. Chips are interactive, so the × is allowed (confirmed by Tyler) |
>
> **Pill or plain text? (D-039)** A pill is for a **state**; everything that describes **what the item is** stays text.
> - **The test:** "Will this change while the item sits here, and does it change what I do next?" Yes → pill. No → text.
> - **Pill (state):** workflow status, review stage, New, Returned, Overdue-as-a-status, Not shared, Approval required, availability (Beta, Coming soon), alert flags that need action.
> - **Text (attribute):** type, kind, file format, language, priority, category, tags, classification, risk or severity band, role, source, author, date, ID, version.
>   - `.attr` (14px regular, secondary text; `.attr--sm` 12px) for plain attributes.
>   - `.attr--tone` (medium weight) with a colour, only for a value on a scale that needs to stand out: Flash in red, Priority in amber, High risk. The everyday value (Routine, Low) stays plain. Colour text, never bold, never a pill.
>   - **One signal, one colour (D-141):** when one value is derived from another in the same row, only the source gets colour. Priority follows the due date, so priority is plain text everywhere and the due date carries the urgency (overdue red, under 48 hours orange, later plain, D-112).
>   - **Amber and red are for urgency and problems (D-143):** due soon, overdue, on hold, missing people. Workflow stages use the accent, navy or a category hue (QC is violet), never the warning or destructive tokens.
> - **At most one status pill per row**, plus a New marker if needed. Two pills side by side usually means one of them is an attribute.
> - **Counts** (unread, waiting) are a separate badge, not covered by this rule.
>
> - **Always use the shared pieces.** `StatusPill` for anything from a status map; `<span className="pill">` for a one-off label. `.badge` and `.st` are retired aliases of `.pill`: don't write them in new code.
> - **Contrast (D-044):** pill text is small text, so it must reach **4.5:1 on its tint**. Pill text always uses the hue's text token, never the base colour:
>
>   | Hue | Pill text | On its tint |
>   |---|---|---|
>   | Accent | `--accent-hover` | 5.69:1 |
>   | Success | `--success-foreground` | 4.79:1 |
>   | Warning / gold | `--warning-foreground` | 5.19:1 (4.7:1 on `--warning-tint`) |
>   | Danger | `--destructive-hover` | 5.91:1 |
>   | Info | `--info-fg` (new) | 4.6:1 |
>   | Blue / Teal | `--cat-blue-fg` / `--cat-teal-fg` (new) | 4.6:1 |
>   | Red / Amber / Green | `--cat-red-fg` / `--cat-amber-fg` / `--cat-green-fg` | 4.5:1 or more |
>   | Neutral | `--secondary-foreground` on `--secondary` (not `--muted-foreground`) | 6.92:1 |
>   | Orange / Violet | `--cat-orange` / `--cat-violet` (already dark enough) | 4.69:1 / 5.08:1 |
>
>   The thin border needs no minimum: the text and tint carry the meaning. Selected chips use `--accent-hover` text for the same reason. Run `python3 ds-audit/pill_contrast.py` after adding a status map; it fails on any pair under 4.5:1.
> - **Colour pairs:**
>   - Status meanings use the status tokens: `--success-subtle` with `--success-foreground`, `--warning-subtle` with `--warning-foreground`, `--destructive-subtle` with `--destructive-hover`, and `--info-subtle` with `--info-fg`.
>   - Types and categories use the categorical palette: `--cat-*-subtle` with `--cat-*`, or `--cat-*-fg` for red, amber and green (D-025).
>   - Neutral: `--secondary` background with `--secondary-foreground` text.
> - **Not a pill:** a trend delta (↑ 12) is `.delta`, a coloured number with its arrow, no background.
> - **Not a chip:** a control that opens a menu or dialog is a `.btn btn-secondary`. Buttons may carry icons; chips may not.
>   - **Exceptions (D-156):** a chip may open a menu **of its own tokens** (Content Explorer's "Filters N ▾", listing applied filters to switch off or remove), shown with ▾. A chip that **is a text input** (the search chip) keeps its leading search icon.
> - **Unread:** an unread marker is a dot, not a number, unless the count matters (D-006). It sits on its own, never inside a pill.

---

*Planned production spec, not in the prototype: `design-system/future/components/badges.md`.*
