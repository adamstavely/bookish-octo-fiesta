### 7.19 Toggle / Switch

> **IMIN prototype standard (approved Dec 2026)**
> - **Component:** `LabToggle` (labs.jsx): `<LabToggle on onChange aria-label size="md|lg"/>`.
> - **Look:** a 42×24 track (52×30 for `lg`). `--accent` when on, `--border-strong` when off, with a white knob.
> - **Semantics:** a `<button role="switch" aria-checked>`. It needs `aria-label`, or a visible label linked to it.
> - **Use it for:** an on/off setting that takes effect immediately (Preferences, Labs). For a choice between named options, use `SegControl`. Inside a form that's submitted later, use a checkbox.
> - **Disabled:** 40% opacity with a not-allowed cursor. Say why nearby.

Binary on/off control. Use instead of a checkbox when the action takes effect **immediately** without a form submission. Use a checkbox when the selection is part of a submit flow.

| Attribute | Toggle | Checkbox |
|-----------|--------|---------|
| Effect timing | Immediate | On submit |
| ARIA | `role="switch"` | `role="checkbox"` |
| Common use | Settings, feature flags | Form multi-select |

---

*Planned production spec, not in the prototype: `design-system/future/components/switch.md`.*
