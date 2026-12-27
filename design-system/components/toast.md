### 7.14 Toast / Notification *(transient feedback)*

> **IMIN prototype standard.** One toast at a time, shown by `window.__flash(message, tone)` (app.jsx). Most code calls a `flash` prop that does the same.
> - **Tones:** success, info, warning, error. Pass a tone; if you don't, it's inferred from the wording, so "couldn't", "failed" and "too large" show as errors and "coming soon" as info.
> - **Placement and timing:** bottom centre, above everything except tooltips (`--z-toast`). Errors stay 4s, everything else 2.4s.
> - **Accessibility:** the toast sits in a persistent `role="status"` live region, so screen readers announce every message.
> - **When:** confirm something that just happened ("Profile updated"). Never use a toast for an error the user must act on: put that next to its cause (§6.2, Decision 1). Wording rules are in §15.5.

---

*Planned production spec, not in the prototype: `design-system/future/components/toast.md`.*
