### 7.11 Empty States

> **IMIN prototype standard (approved Dec 2026)**
> - **Component:** `EmptyState` (`shared.jsx`, DS-031).
>   - `md` (the default): `<EmptyState icon title action>One line.</EmptyState>`. It shows a 44px icon tile, a 14/600 title, one 13px muted line, and an optional action button, all centred. Use it for a card body or a page area.
>   - `sm`: `<EmptyState size="sm" title="Nothing here right now."/>` is one muted line, for a short list inside a card.
> - **Copy:** say what is empty in plain words ("No files match these filters"). Then, where you can, say what to do ("Try removing a filter…"), or offer the action. Don't write "No data".
> - **Accessibility:** it announces as `role="status"`.
> - **Used in:** search results, search categories, work queues, the dashboard task card, the translation queue groups and the LE archive. Also used in briefing books, the briefing library, subject dossiers, saved searches, My requests, Prep, Term base, topics, the command palette and the profile. A few illustrated empty states stay custom: Transversion "Nothing to translate", the clearance "No issues found" success state, the map, the Query builder start state, and "No human translation yet".

---

*Planned production spec, not in the prototype: `design-system/future/components/empty-states.md`.*
