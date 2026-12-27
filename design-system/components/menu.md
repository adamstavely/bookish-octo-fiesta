### 7.21 Menu *(IMIN prototype standard, D-029; includes the old §7.18 Dropdown menu)*

> **IMIN prototype standard (approved Dec 2026)**
> Every dropdown of actions or choices uses the shared **`Menu`** (`shared.jsx`). Never hand-build one. Popovers with rich content (version pickers, notifications, the Workspaces mega-menu) and native `<select>` are separate patterns.
>
> ```jsx
> <Menu label="Row options" width={220} align="end"
>   trigger={({props, open}) => <button {...props} className="btn btn-ghost btn-icon btn-sm" aria-label="More options">…</button>}
>   items={[ {icon:'eye', label:'View details', onSelect},
>            {group:'Sort by'}, {type:'radio', label:'Newest', checked, onSelect},
>            {type:'checkbox', label:'Bulk mode', checked, onSelect},
>            'sep', {icon:'trash', label:'Delete', danger:true, onSelect} ]}/>
> ```
>
> | Item field | Use |
> |---|---|
> | `icon`, `iconColor` | Optional 16px leading icon |
> | `label` | Required. Sentence case, verb first for actions |
> | `description` | Optional second line, used only where the choice needs explaining (Language tools, Viewing as) |
> | `meta` | Optional right-side count or badge |
> | `type` | `radio` (choose one, closes) or `checkbox` (toggle, stays open). A check shows on the right |
> | `danger` | Red text and icon, red tint on hover. Always last, after a separator |
> | `disabled`, `keepOpen` | Greyed and skipped by the keyboard; or run without closing (e.g. "Create flag") |
> | `{group:'…'}` / `'sep'` | Section label (a labelled `role="group"`) / divider |
>
> Also: `header` (non-interactive block on top, e.g. the account identity) and `footer` (a small form, e.g. new flag).
>
> **Behaviour.**
> - The menu is portaled to the body at `--z-popover` (above dialogs and drawers), 6px under its button, aligned to the button's `end` (default) or `start`.
> - It flips above when there's no room below and stays on screen (D-028).
> - The trigger gets `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`.
> - Keyboard follows the ARIA menu pattern:
>   - Enter, Space or ↓ opens on the first item (or the checked radio); ↑ opens on the last.
>   - ↑ ↓ wrap around. Home and End jump to the ends. Typing a letter jumps to the next matching item.
>   - Escape closes and returns focus to the button. Tab closes and moves on.
> - Pointer: hovering moves focus. Clicking outside or scrolling the page closes the menu.
> - Using today: account menu, LE row menu, Request actions, Language tools, Results options, Flags, Device actions, plus the ⋮ menus on Person profile, Topic, Subject dossier and the task drawer.

> **Choose, then act (D-102):** a menu that picks a destination never performs the action. In Drafting, "To Paragraph N ⌄" only sets the target; the primary button beside it names the result ("Replace paragraph 2", "Add to Summary") and does it. Format comes before Paragraph in the form.

**When to use.** A list of actions for one item (a table row, a card, a page header's ⋮), opened from a button and right-aligned by default. The workspace switcher (§7.17) is not a menu: it's a picker with its own structure.

---

*Planned production spec, not in the prototype: `design-system/future/components/menu.md`.*
