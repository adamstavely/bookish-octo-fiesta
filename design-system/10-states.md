## 10. Loading, empty and error states

> **IMIN prototype standard.** Every data area has three states besides "loaded":
> - **Loading:** keep the area's size and show a skeleton shaped like the content (`SkeletonText`, `SkeletonRows`, `SkeletonCards`, `SkeletonDoc`) only after 300ms (D-031). A `Spinner` is for an action in progress, inside its button. See §7.12.
> - **Empty:** `EmptyState` (§7.11). Say why it's empty: no data yet (with the action that adds some), filters match nothing (with Clear filters), or no access. Use `size="sm"` (one muted line) for a short list inside a card.
> - **Error:** a field error sits under its field with `role="alert"` (§7.3). A failed load uses `EmptyState` with the `alert` icon, what failed, and a **Try again** button.
> - A blank area is always a bug.

---

*Planned production spec, not in the prototype: `design-system/future/10-states.md`.*
