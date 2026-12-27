### 7.3 Forms

> **IMIN prototype standard (approved Dec 2026)**
> The prototype uses one input class, `.tb-in`, with no wrapper classes.
>
> - **Inputs:** `.tb-in` on `<input>`, `<textarea>` or `<select>`.
>   - It is 38px tall (textarea at least 78px), with a `--border-strong` border, 8px radius and 14px text.
>   - Focus shows an `--accent` border plus a 3px `--accent-subtle` ring.
>   - Placeholder text is `--ink-4`. A select gets a chevron.
> - **Compact inline inputs** (filters, popovers) may use 32px with the same border and radius rules.
> - **Labels:**
>   - Every field has a visible `<label htmlFor className="field-label">`: 12px, weight 600, `--secondary-foreground`, 8px above the field (D-030).
>   - Optional fields say "(optional)" in muted weight-400 text. Don't mark required fields with an asterisk.
>   - Search boxes may use a visually hidden label (`.sr-only`).
> - **Help and errors:**
>   - Help text sits below the field: 12px, `--muted-foreground`.
>   - An error replaces the help text in `--destructive`, sets `aria-invalid`, and is linked with `aria-describedby`.
> - **Choices:**
>   - Two to five view or filter options use `SegControl` (D-002).
>   - Native radio buttons and checkboxes are for forms (Feedback category, Preferences).
>   - On/off settings use the switch in §7.19.
> - **Pickers:** longer lists use a native `<select>` or a `Menu` with radio items.

#### Controls

**Claude Rules for Forms:**
- Labels always ABOVE controls — never inline or placeholder-as-label
- Error messages always below field with `role="alert"`
- All inputs require visible `<label>` with matching `for`/`id`
- Use `aria-describedby` to link hint/error text to input

#### Validation Timing Rules

These rules are mandatory. Two engineers implementing the same form must produce identical validation behaviour.

| Trigger | Action | Rationale |
|---------|--------|-----------|
| User types in field | No validation | Premature errors during input are hostile |
| User leaves field (blur) | Validate that field only | First opportunity to check without interrupting |
| User corrects a field that had an error | Clear error on next `input` event | Immediate positive feedback on correction |
| User submits form | Validate all fields simultaneously | One complete pass, all errors visible at once |
| 3+ fields fail on submit | Show form-level error summary above submit button | Helps user locate all errors before scrolling |
| Async check (username taken, email exists) | Fire on blur, 300ms debounce | Avoids hammering the server on every keystroke |

**The single most important rule:** Never validate on `change` or `input` for text fields. Always validate on `blur`. This is the rule most frequently violated by AI-generated forms and the one that most damages trust with professional users.

---

*Planned production spec, not in the prototype: `design-system/future/components/forms.md`.*
