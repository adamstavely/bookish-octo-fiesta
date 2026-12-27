### 7.2a Avatars

> **IMIN prototype standard (approved Dec 2026)**
> - **Component:** `Avatar` (`shared.jsx`): `<Avatar id="lena" size={26}/>`. Groups use `<AvatarStack ids max={3}/>`, which shows the rest as "+n".
> - **Colour:** everyone is grey, except the signed-in user (`.av-me`, accent).
> - **Names:** shown as "First L.".
> - **Person card:** hovering or focusing an avatar opens it (`data-person`). Turn it off where the avatar *is* the trigger for something else, as the header avatar is for the account menu.
> - **Sizes:** 22 in table cells, 26 in lists (the default), 32 in the header, 38 in menu headers.
> - **Accessibility:** the avatar has `aria-label` with the full name. A decorative repeat next to a visible name uses `aria-hidden`.

**Two color states only.** Color is not used to distinguish between different people — it is used to distinguish the current authenticated user from everyone else.

**Sizes:** `avatar--sm` (24px) · default (32px) · `avatar--lg` (40px) · `avatar--xl` (56px)

---

*Planned production spec, not in the prototype: `design-system/future/components/avatars.md`.*
