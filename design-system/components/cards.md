### 7.4 Cards

> **IMIN prototype standard (approved Dec 2026)**
> - **Shell:** `.card` gives a white `--card` background, `--border`, a 12px radius and `--shadow-sm`. `.card-pad` adds 20px padding.
> - **Clickable cards:** add `.card-hover` (lifts 2px, `--shadow-md`). The whole card is one `<button>` or link with an accessible name.
> - **Header:** every dashboard and page card starts with `SectionHead`:
>   - an `h2.card-title` (16px, weight 600, display tracking)
>   - an optional 13px subtitle explaining the card
>   - an optional right-side action (`.btn-sm` or a `SegControl`).
> - **List rows inside cards:**
>   - 8px vertical padding with a 10px gap and a 28px icon tile (`--secondary` background, 8px radius).
>   - A 13px weight-500 title over a 12px `--muted-foreground` detail line. The action button goes on the right.
>   - Rows are divided by `1px --border`.
> - **CTA cards** (dashboard): an icon tile plus a title and two-line description, then one `.btn-secondary.btn-sm` action. The background pattern comes from `resolveColor()` (SVG data URL).
> - **Don't:** nest cards inside cards, or use shadows larger than `--shadow-sm` at rest.

---

*Planned production spec, not in the prototype: `design-system/future/components/cards.md`.*
