# IMIN clickable prototype

`IMIN-prototype.html` is a single, self-contained build of the **current app** (`index.html` and the 74 JSX modules it loads, plus `styles.css`, `tokens.css` and the onboarding tours). It also includes the files the app opens at runtime: `DESIGN_SYSTEM.md` and every file it links (`CLAUDE.md`, `design-system/…`), `ds-audit/DECISIONS.md` and `style-guide.html`. Those appear in the avatar menu under **Design system & style guide**. It is not one of the older bundled HTML exports in the repo root.

Open it in any browser by double-clicking. It needs no server and no network: React, the compiled JSX, the fonts (Inter, Bricolage Grotesque, Plus Jakarta Sans, Source Serif 4, Material Design Icons) and the logo are all inlined.

## Rebuild after changing the app

```bash
cd prototype/build
npm install
npm run build
```

The build compiles each JSX file ahead of time with Babel, in the same order as `index.html`. Like the in-browser Babel it replaces, it turns `const` and `let` into `var`, because some top-level names are declared in more than one file (for example `LE_SEEN_KEY` in `le2.jsx` and `le_editor.jsx`). The design-docs window normally `fetch`es the markdown files and loads `style-guide.html` in an iframe, which doesn't work from a single file opened with `file://`. The build embeds those files and serves the `fetch` calls from memory. It points the iframe at a copy of the style guide that reuses the prototype's own inlined styles, React and component code, so the guide still renders the app's real components. If the app starts loading another file at runtime, add it to `embedded.files` in `build.mjs`.

The build needs network access once to fetch the Google Fonts.

## Test the build

```bash
cd prototype/build
npm test
```

`prototype/tests/click-through.cjs` opens the built file in Google Chrome and clicks through every structured-data variant, the Requirements pages, and each workspace queue from alert to closed. It lists any script error, blank page or step that no longer works, in about 30 seconds. Pass a build and a folder to save screenshots: `node ../tests/click-through.cjs ../IMIN-prototype.html /path/to/shots`.
