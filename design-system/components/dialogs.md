### 7.10 Dialogs (modals and drawers)

> **IMIN prototype standard (approved Dec 2026)**
> Every modal uses the shared **`Dialog`** shell (`shared.jsx`). Never hand-build a fixed overlay.
>
> | Prop | Values |
> |---|---|
> | `size` | `sm` 440 (confirmations) · `md` 600 (forms, default) · `lg` 880 (wide content) · `full` (near-full-screen tools such as Transversion and the style guide) |
> | `label` / `labelledBy` | Accessible name, required: a string, or the id of the visible title |
> | `role` | `dialog` (default) or `alertdialog` for destructive confirmations |
> | `align` | `top` (default, 8vh from the top) or `center` (short confirmations) |
> | `dirty` | Optional. By default, clicking outside closes the dialog only while nothing has been typed in it. Once something is typed, an outside click gives a small shake and the dialog stays open. `dirty={true}` always blocks outside-click closing; `dirty={false}` always allows it |
> | `panelStyle` | Max height or padding only. Sizes come from `size` |
>

> **Behaviour.**
> - Rendered in a portal, over a `rgba(36,39,45,.40)` scrim, at `--z-modal`. Background scroll is locked.
> - Focus moves to the first control, or the element marked `data-autofocus`. Tab is trapped inside, and focus returns to the opener on close.
> - **Escape** closes only the top dialog, and only after any open menu inside it has closed.
> - The header holds the title with an optional subtitle, plus a Close (×) button labelled "Close". The footer holds actions right-aligned: secondary, then primary.
>

> **Popovers stay on screen (D-028).** Dropdowns, menus, popovers and hover cards (`.pop`, `[role=menu]`, `[role=listbox]`, or `data-keep-in-view`) are kept 8px inside the viewport automatically. They shift sideways first, then cap their size and scroll. Give wide menus `width: min(Npx, calc(100vw - 16px))`.
>

> **Drawers (D-026).** Side panels use the same shell: `<Dialog side="right" size={540} label="…">`. `size` is the panel width (a number, or `sm`/`md`/`lg`), capped at 96vw. A drawer runs full height with square corners, slides in from its edge, and sits at `--z-drawer` over a lighter scrim (.28), so a dialog opened from it stacks on top. Focus, Tab trap, Escape and the outside-click rule are the same as a dialog. Used by Task details, Ask AI, Folder details, Collection details, Search preview, Tool details, the language request workspace and the LE drawers. The left-hand navigation menu keeps its own shell (it sits above dialogs at `--z-nav`).

> **Stepper (D-047).** For a dialog where you build something in order, such as a language request. Numbered steps run across the top under the dialog header (`.stepper`):
> - **Step markers:** the current step has a navy number and bold label. Finished steps show a green tick. Steps not reached yet are inactive.
> - **Moving around:** you can click any step you've already reached. On narrow screens only the current step's label shows.
> - **Body:** each step opens with its title, followed by its fields. A step with something missing keeps you there and shows one line in red saying what's needed.
> - **Footer:** "Step n of N" on the left, then Cancel, Back (`chevron_left`) and Next (arrow after the text). The last step's button is the real action, e.g. "Send request" with `send`.
> - **Last step:** always a Review, with one card per earlier step and an Edit link back to it.
> - **Pre-filled entry:** when the dialog opens with something already chosen (e.g. a file from Transversion), that step shows as done and you can still go back to it.
> - **Used by:** the new language request: Type → File (Materials for interpretation) → Details → Instructions → Review. For QC, the File step starts with "What are you sending?": Upload an original, Valuable file or Already translated. Only the last asks for both files (D-049). There's no paste option.

**Claude Rules for Modals:**
- Always `role="dialog"` + `aria-modal="true"` + `aria-labelledby`
- Focus must be trapped inside modal when open
- Escape key must close
- Footer always: cancel (secondary) left, primary action right

---

*Planned production spec, not in the prototype: `design-system/future/components/dialogs.md`.*
