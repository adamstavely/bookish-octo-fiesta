# Future build: 17. QA Checklists

> **Not in the prototype.** This is the planned production spec that used to sit in `17-qa-checklists.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/17-qa-checklists.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

### 17.1 Design Review Checklist

#### Visual

- [ ] Spacing uses system tokens — no hardcoded pixel values
- [ ] Typography uses semantic role classes (`.t-display`, `.t-title`, `.t-body`, etc.)
- [ ] Exactly one `.btn-primary` per view — never two
- [ ] Alignment is consistent — elements share axis lines
- [ ] Truncation rules applied — long text uses `overflow: hidden; text-overflow: ellipsis`
- [ ] Icon sizes match context — `ds-icon--sm` in compact areas, default in standard

### 17.2 Engineering QA Checklist

#### Dark mode

- [ ] Component renders correctly in `.dark`
- [ ] No hardcoded hex or RGB colours in component CSS
- [ ] All colour values reference CSS custom properties
- [ ] Z-index values use the layer tokens (`--z-modal`, `--z-tooltip`, etc.)
