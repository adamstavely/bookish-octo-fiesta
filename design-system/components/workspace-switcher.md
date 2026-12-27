### 7.17 Workspace Switcher

> **IMIN prototype standard.** Workspaces ▾ in the top nav opens a panel (header.jsx): two columns, up to 800px wide, with `--shadow-lg` and 12px corners.
> - Each workspace is a button: a 34px grey icon tile (`--secondary`, `--secondary-foreground`; workspaces aren't colour-coded), then the name (`--text-base`, semibold) over a one-line description.
> - Hover fills the row with `--secondary`. Choosing a workspace opens it and closes the panel; Escape and clicking outside close it too.
> - Below 1024px, workspaces move into the menu drawer as a group under Workspaces.

The Workspace Switcher opens from the Workspaces nav item as a rich dropdown picker. Each workspace is presented as a two-line item: a colored icon square on the left, bold workspace name on top, brief description below. This is a workspace launcher, not a compact list.

#### Key Behaviours
- Items unavailable to the current role are **not rendered** (conditional render) — never disabled, never shown as locked
- The active workspace shows an accent left border + tinted background + accent-colored name
- Dropdown width is fixed at 320px minimum to accommodate descriptions
- Dropdown closes on: item selection, Escape key, click outside, focus leaving the component
- Chevron rotates 180° when open (`[aria-expanded="true"]` CSS selector)

#### Icon Color Themes

Applied as modifier class on `.workspace-switcher__icon`. Each workspace has a defined color in application configuration.

**Claude Rules for Workspace Switcher:**
- Every item must have both a name and a description — never a single-line workspace item
- Icon color is assigned per workspace — do not choose it arbitrarily, use the workspace's defined theme
- Never render workspace items as disabled — omit role-restricted items from the render instead
- The footer utility action (Manage workspaces) has no icon square and no description — it is a plain text action
- `aria-haspopup="true"` and `aria-expanded` are required on the trigger button
- `role="menu"` on the dropdown, `role="menuitem"` on each item, `role="separator"` on dividers

---

*Planned production spec, not in the prototype: `design-system/future/components/workspace-switcher.md`.*
