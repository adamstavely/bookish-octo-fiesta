### 7.22 StatusPill, StatCard, DropZone *(IMIN prototype standard, DS-016; includes the old §7.6 Stat cards)*

> **IMIN prototype standard (approved Dec 2026)** All three live in `shared.jsx`. Don't build local copies.
>
> **StatusPill** shows a state or label from a domain map.
> - Usage: `<StatusPill k="valuable" map={RX_STATUS}/>`, or `m={{label, color, tint}}` directly. It reads `color`/`tint` (or `fg`/`bg`) from the map entry.
> - It renders one `.pill`: fully rounded, text only, no dot (D-038). The old `variant` prop is accepted and ignored.
> - Options: `sm` makes it 20px. `ring` (or `ring:true` in the map) makes the border stronger.
> - Domain wrappers stay as one-liners that pass their map: `RunStatusPill`, `RxStatus`, `TrPill`, `LabStatusPill`, `LePill`, `StatusChip`.
>
> **DatePicker (D-052)** is the one date field. Never use a native `<input type=date>`: its calendar can't be styled.
> - Usage: `<DatePicker id value onChange min placeholder invalid describedBy/>`. Values are `yyyy-mm-dd`.
> - **Field:** 36px tall, with a calendar icon, the date written out ("Thu, Dec 10, 2026") and a chevron.
> - **Calendar:** opens in a `Popover` with a 1px `--border`, `--shadow-lg` and xl corners. Month arrows sit at the top. The week starts on Monday. Today has a thin ring; the selected day has an accent fill. Days before `min` are disabled. A footer has a "Today" button.
> - **Keyboard:** the arrow keys move by a day or a week, PageUp and PageDown by a month, Home and End to the ends of the week. Enter picks a date and Esc closes.
> - Used by: the language request Due date and session Date.
>
> **ListSelect (D-062)** is the dropdown for choices that need a second line, such as people (name, then level · workload). A plain `<select>` stays right for one-line choices.
> - Usage: `<ListSelect id value onChange label placeholder invalid disabled tone options={[{value, label, sub, lead, note, disabled}]}/>`. An empty `value` shows the placeholder; add a `{value:''}` option to let people clear it.
> - **Field:** at least 36px tall, white, `--border-strong`, 8px corners. It shows the chosen option's `lead` (avatar), label, and `sub` in muted text, then a chevron. `tone` colours the border while nothing is chosen (a step that's needed now).
> - **List:** opens in a `Popover` as wide as the field (260px at least). Each option is two rows: a semibold label (with an optional muted `note` such as "(me)"), then the `sub` in `--text-xs` secondary text. The chosen option has `--accent-hover` text and a check. Disabled options (on leave) are dimmed and can't be picked.
> - **Search:** a "Search names" box at the top when there are more than 6 options. `search={false}` turns it off (the package viewer's file picker, D-074).
> - **Keyboard:** ↑/↓ move, Home/End jump, Enter picks, Esc closes and returns focus to the field. The listbox uses `aria-activedescendant`.
> - **People pickers in LE:** row 2 is the person's level in the request's language · active tasks · tasks due within 24 hours, or "On leave · back …". Used for every Translator, QC reviewer and Formatter field.
>
> **RadioCards (D-050)** is the one radio group for forms.
> - Usage: `<RadioCards label value onChange columns options={[{value, label, desc, lead, meta, disabled}]} error/>`.
> - Each choice is a card button with a 1.5px border, 10px corners, a 14px semibold label and a 12px muted description. Selected: `--accent` border, `--accent-subtle` fill, `--accent-hover` label. There's no radio dot.
> - `lead` takes an icon tile; `meta` takes a pill on the right.
> - Arrow keys move and select within the group. On screens under 640px the cards stack in one column.
> - Don't use native `<input type=radio>` or hand-built cards. Use `SegControl` for view toggles, and Menu `radio` items for choices inside a menu or filter panel.
> - Used by: the language request (type, scope, formatting), Feedback category, the Valuable type, File Triage "Starts from" and Add to package.
>
> **StatCard** shows one number and a label.
> - Usage: `<StatCard value label icon color valueColor onClick size="md|sm"/>`.
> - With an icon, a 38px tinted tile sits beside a 20px value and 12px label. Without one, it stacks with a 24px value.
> - With `onClick` it renders as a real `<button>`, so it is keyboard-accessible, with a hover tint and focus ring.
> - Used by Device, Briefings, Subject dossier, My profile and Person profile.
>
> **DropZone** takes files by drag, drop, paste or browse.
> - Usage: `<DropZone onFiles accept multiple title between browse hint layout icon invalid onPaste label>{extra}</DropZone>`.
> - Layouts:
>   - `stack` (centred) is the default.
>   - `row` is compact, with the icon on the left (Feedback screenshot).
>   - `hero` is a large panel with a "Browse files" button (Transversion empty state).
> - States: dragging over shows an `--accent` border on `--accent-subtle`, and `invalid` shows a `--destructive` border.
> - In `stack` and `row`, the whole zone is one keyboard button (Enter or Space opens the picker). Children (thumbnails, errors) go in an area that doesn't open the picker.
> - Used by New request, Feedback, Upload and Transversion.

---

*Planned production spec, not in the prototype: `design-system/future/components/statuspill-statcard-dropzone.md`.*
