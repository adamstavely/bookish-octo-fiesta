### 7.23 Popover *(IMIN prototype standard, D-033)*

> **IMIN prototype standard (approved Dec 2026).**
> - **When to use it:** a few quick fields tied to one button (Share) inside a dialog or page. It avoids stacking a second modal on top of the first.
> - **When not to use it:** a real form with its own submit, such as a language request. That stays a `Dialog`.
> - **Usage:** `<Popover label width align trigger={({props})=><button {...props}>…</button>}>{close => …}</Popover>`.
> - **Behaviour:**
>   - It is portaled at `--z-popover`, opens under its button and flips above when there's no room.
>   - It is `role="dialog"` without `aria-modal`.
>   - Focus moves to `[data-autofocus]` or the first control, and Tab cycles inside the popover.
>   - Escape closes it and returns focus to the button. An open popover takes Escape before the dialog behind it does.
>   - Clicking outside closes it.
> - **Layout:** a header (title and context), fields, then a footer on `--background` with a secondary action on the left (Copy link) and Cancel and the primary action on the right.
