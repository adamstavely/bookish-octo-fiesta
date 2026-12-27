### 7.13 Tabs

> **IMIN prototype standard (approved Dec 2026)**
> - **Component:** tabs are `SegControl` with `tabs` (D-002): `<SegControl tabs label="File details" value onChange options/>`. That renders `role="tablist"` with `role="tab"` buttons and `aria-selected`. Arrow keys move between tabs.
> - **Panels:** each panel needs `role="tabpanel"` and `aria-labelledby` set to its tab.
> - **Side panels:** use `fill` and `iconOnly="auto"`. Labels appear when there's room, and icons alone when it's narrow.
> - **Unread:** marked with `opt.dot` (a red dot, no number). It clears when the tab opens (D-006).
> - **Not tabs:** use a plain `SegControl` (a radiogroup) when the choice filters or re-sorts the same content.

> **D-149.** Panel tabs show icon + label, no counts, and switch to icons only (`iconOnly="auto"`) when tight. In a work bar, secondary text (progress labels) hides before a filter toggle folds; the toggle's 40% cap rises to 60% once that text is gone.

> **Stable tabs (D-125):** nothing above a tab strip changes size when the tab changes. Text that describes the active tab belongs inside that tab's content.

---

*Planned production spec, not in the prototype: `design-system/future/components/tabs.md`.*
