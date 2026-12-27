### 7.7 Filter Bar 

> **IMIN prototype standard.** A list's toolbar is `QueueToolbar` (queue.jsx): controls on the left, search on the right.
> - **Filters:** a secondary **Filter** button opens `FilterPopover` (shared.jsx): checkbox groups with counts and Clear all. The button reads "Filter · N" while filters are on. Applied filters show as removable chips under the toolbar.
> - **Views and scopes:** two to five options are a `SegControl` (§7.15), not a filter.
> - **Header filters:** tables can also filter from their column headers (§7.5, D-145).

Appears above data tables. Combines search, filters, and actions.

> **Filters (D-108):** lists and boards that need more than a SegControl use `FilterPopover`: a secondary "Filter · N" button opening checkbox groups (with counts) and Clear all. Applied filters appear as removable chips under the toolbar. Within a group options are OR; across groups AND. Used by the Language Support queue and the Tasks board (language, person, request type, due).

---

*Planned production spec, not in the prototype: `design-system/future/components/filter-bar.md`.*
