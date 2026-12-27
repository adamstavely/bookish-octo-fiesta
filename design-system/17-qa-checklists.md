## 17. QA checklists

Two separate checklists for two separate audiences. One answers "Does it feel like the product?" The other answers "Can it ship safely?" Never combine them into one.

### 17.1 Design Review Checklist

**Audience:** Designers, Claude Design output review
**Question it answers:** Does this feel right?

#### States

- [ ] Loading state shown (skeleton matches the loaded layout)
- [ ] Empty state shown (title + description + action)
- [ ] Error state shown (recoverable — has a retry path)
- [ ] All interactive component states visible: hover, focus, active, disabled

#### Content

- [ ] Error messages follow the formula: [what went wrong] + [how to fix it]
- [ ] Confirmation dialog titles state the consequence, not the action
- [ ] Toast copy is past tense for success, present tense for error
- [ ] Empty states have a next action (except permission-denied)

#### Theme

- [ ] Reviewed in both light and dark mode
- [ ] No hardcoded colour values visible in dark mode
- [ ] Neutral scale light values (0–200) are visible in dark mode

#### Responsive

- [ ] Layout adapts gracefully at 1024px
- [ ] No content is hidden at tablet — only restructured
- [ ] Overflow behaviour defined for all data-heavy components

### 17.2 Engineering QA Checklist

**Audience:** Engineers, PR reviewers, AI-generated implementation review
**Question it answers:** Can this ship safely?

#### Accessibility

- [ ] All interactive elements reachable by keyboard (Tab / Shift+Tab)
- [ ] Focus ring visible on every focused element — `outline` never suppressed without replacement
- [ ] Contrast AA verified: text on background ≥ 4.5:1, large text ≥ 3:1
- [ ] Form inputs have associated `<label>` elements (not just `placeholder`)
- [ ] Images have meaningful `alt` text (or `alt=""` if decorative)
- [ ] ARIA roles and states implemented per §13 keyboard specs
- [ ] Modal: focus trapped, background inert, focus returns to trigger on close
- [ ] Dropdown: `aria-expanded`, `aria-haspopup` on trigger; `role="menu"` on container

#### Functionality

- [ ] Validation fires on blur — not on keystroke
- [ ] Disabled states use `disabled` attribute or `aria-disabled` — not CSS only
- [ ] Loading states use `aria-busy="true"` on the loading container
- [ ] Read-only inputs remain focusable
- [ ] All error states are recoverable — every error has a path forward

#### Responsive

- [ ] Tested at 1440px, 1280px, 1024px, 768px
- [ ] Data tables and Kanban boards scroll horizontally at narrow widths
- [ ] Touch targets ≥ 44×44px on any touchable element
- [ ] No content hidden at tablet (768–1023px) — only restructured

#### Performance

- [ ] `prefers-reduced-motion` respected — no animation when user has reduced motion enabled
- [ ] Animations use `transform` and `opacity` only — no layout-triggering properties
- [ ] No `box-shadow` animation on large surfaces (use `opacity` instead)

---

*Planned production spec, not in the prototype: `design-system/future/17-qa-checklists.md`.*
