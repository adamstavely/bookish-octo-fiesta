### 7.9 Callouts *(IMIN prototype standard, D-167)*

> **IMIN prototype standard.** A callout is a message that stays on the page until its condition changes: a warning about the item you're looking at, a limit of the current mode, or a hint that changes what you'll do next. Use the shared **`Callout`** (`shared.jsx`). Never hand-build a tinted box.
>
> ```jsx
> <Callout tone="warning" title="2 tasks are due while you're away"
>   action={<button className="btn btn-secondary btn-sm">Reassign</button>}>
>   Your translation manager will see these under Need attention.
> </Callout>
> ```
>
> - **Tones:** `info` (the default; accent), `success`, `warning` and `danger`. Each has its own icon; pass `icon` to use a more specific one (Transversion's hint uses `transversion`).
> - **Parts:** an optional bold `title`, the text, an optional `action` row (secondary or ghost small buttons, or a `.callout__link`), and an optional dismiss × (`onDismiss`). Offer dismiss only for hints, never for warnings that are still true.
> - **Size:** `size="sm"` (12px text, tighter padding) inside a dense panel.
> - **Role:** `note` by default, for a callout that is part of the page. Pass `role="status"` when it appears because of what the user just did (a classification warning that appears after a choice), so screen readers announce it.
> - **Where:** right next to what it's about: above the form, under the field group, or at the top of the panel. Never more than one per section; if you need two, the page needs rethinking.
> - **Not a callout:** the result of an action (toast, §7.14), an empty or failed area (`EmptyState`, §7.11), a field error (§7.3), or a summary card such as the task preview's `.lew-callout`, which only borrows the name.
> - **Words:** say what's true and what to do. "It can stay in the package, but a report can't send it until its justification is approved", not "Warning: justification required".

---

*Planned production spec, not in the prototype: `design-system/future/components/callouts.md`.*
