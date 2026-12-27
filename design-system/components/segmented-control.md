### 7.15 Segmented Control

> **IMIN prototype standard (approved Dec 2026)**
> Also see §7.13 Tabs. All toggles now use `SegControl`. The work-queue scope switch, the LE queue and archive switches, the Term base form switches and the Ask AI tabs moved onto it, and `.tb-seg` / `.seg-tab` are gone (DS-018).

Mutually exclusive view or filter selector. A grey box (`#EEF1F6`, 8px corners, 3px padding) with a white button for the active item (6px corners, `--shadow-sm`, accent text). Every view toggle in the app uses this look. Use when switching between 2–5 related views of the same content.

**Not Tabs.** Tabs switch content panels with `role="tablist"`. Segmented controls switch view modes or filter scope with `role="radiogroup"`. Different semantic role, different context, different placement.

**Exception: file viewer details panel.** The details panel (Metadata, Comments, History, plus workspace tabs like Term base) uses the segmented control look with tab semantics: `<SegControl tabs fill iconOnly="auto">`. It renders `role="tablist"`, stretches to the panel width, and shows icons only until each option has about 100px, then icon + label. Icon-only items carry `aria-label` and `title`; new activity (e.g. unread comments) shows as a 7px red dot (`opt.dot`, `--destructive`) with no number, and clears once that tab is opened. The panel width is `clamp(300px, 24vw, 420px)` (Triage: `clamp(340px, 27vw, 460px)`), so labels appear on larger screens.

#### Variants

| Variant | Example | Use |
|---------|---------|-----|
| Icon + text | Board / List / Calendar | Primary view switcher |
| Text only | Only Mine / My Teams | Scope or ownership filter |
| With Agent item | All / People / Agents | View selector including an AI agent as a first-class option |

#### The Agent Item

`.seg-control__item--agent` is reserved for items representing AI agents (e.g., "Agents" in an All/People/Agents switcher). When active, it uses `--color-accent` instead of `--text-primary` — a deliberate signal that this view is AI-powered. This is the **Agent-First Design** principle (§13) expressed as a concrete UI pattern: agents get a named slot in navigation, not buried in settings.

**Claude Rules for Segmented Control:**
- Always `role="radiogroup"` on wrapper + descriptive `aria-label`
- Always `role="radio"` + `aria-checked` on each item — never just CSS class
- 2–5 items maximum. More than 5 → use a Select or Filter Bar
- Icons are all-or-nothing — all items have icons, or none do
- `.seg-control__item--agent` accent treatment is exclusively for AI agent items
- Use `.seg-control--sm` inside toolbars, card queue headers, and filter bars

> **Folding toggles need room to measure (D-147).** A `SegControl` that folds into ⋮ measures its parent. Give that parent the space the toggle may use (`flex:1 1 auto; min-width:0`), never a wrapper sized to the control, or it folds and never unfolds. **Peek, don't navigate (D-147):** from a task, reference content (a term) opens in a right-side Dialog so the user keeps their place.

> **Toggle groups never overflow (D-118):** every SegControl keeps at least 12px padding each side, then folds options into a ⋮ menu one at a time from the end (the selected option stays visible). It's on by default; icon-only controls don't fold. Rules like this live here; the style guide shows them working.

> **One button-group component (D-119):** every toggle group and tab strip is a `SegControl`, segmented by default or `variant="underline"` for page and panel tabs, so all of them follow the fold rule. Don't hand-build a group of buttons.

---

*Planned production spec, not in the prototype: `design-system/future/components/segmented-control.md`.*
