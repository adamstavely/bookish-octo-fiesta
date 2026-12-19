# IMIN clickable prototype

`IMIN-prototype.html` is a single, self-contained build of the **current app** (`index.html` and the 60 JSX modules it loads, plus `styles.css`, `tokens.css` and the onboarding tours). It is not one of the older bundled HTML exports in the repo root.

Open it in any browser by double-clicking. It needs no server and no network: React, the compiled JSX, the fonts (Inter, Bricolage Grotesque, Plus Jakarta Sans, Source Serif 4, Material Design Icons) and the logo are all inlined.

## Rebuild after changing the app

```bash
cd prototype/build
npm install
npm run build
```

The build compiles each JSX file ahead of time with Babel, in the same order as `index.html`. Like the in-browser Babel it replaces, it turns `const` and `let` into `var`, because some top-level names are declared in more than one file (for example `LE_SEEN_KEY` in `le2.jsx` and `le_editor.jsx`). The build needs network access once to fetch the Google Fonts.
