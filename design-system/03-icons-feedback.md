## 3. Icons and feedback

**Two icon styles (D-009).** Stroke icons (`ICON_PATHS`, 1.75px, round caps) are the default for everything. Filled Material Design icons (`MDI_PATHS`) are allowed only where a filled glyph reads better at small sizes: the kebab (`dots-vertical`) and the translate glyph. Any unknown name falls back to the MDI webfont class `mdi-<name>`. A name that exists in neither renders blank, so always add new icons to `icons.jsx`. New icon names use snake_case.

**One meaning per icon.**

| Meaning | Icon |
|---|---|
| More actions (kebab) | `dots-vertical`, never horizontal dots |
| Term base | `termbase` |
| Feedback: Issue | `issue` |
| Flag for review | `flag` |
| Information | `info` |
| AI (search, drafting, agents) | `sparkle`: filled sparkles (one large and one small four-point star). Used only for AI. |
| Resume / re-run | `sync` |
| Delegate / route work | `route` |
| Board view | `columns` |
| All or grouped items | `layers` |
| Past activity, timeline | `history` |
| Dashboard / overview | `grid` |
| Several files | `files` |
| Idea / research | `bulb` |
| Transversion | `transversion` |
| Autonomous run | `autonomous` |
| Split | `split` |
| Copy / duplicates | `copy` |
| Spreadsheet | `sheet` |
| Page layout | `layout` |
| Archive / zip | `archive` |
| Send back / undo / reset | `undo` |
| Linked / connected / chain | `link` |
| Pending review | `clock` |
| Workspaces (each used only for its workspace) | Clearance `ws_clearance` · Memos `ws_memos` · Briefing Books `ws_briefings` · Language Support `ws_language` · Knowledge Share `ws_knowledge` · Data Upload `ws_upload` · Teams `ws_teams` · Requests `ws_requests` · Triage `ws_triage` · Content `ws_content` |

**Icon-only buttons** must have an accessible name: `aria-label` plus `title` (the global tooltip shows the title). Dialog close buttons are labelled "Close".

**Toasts.** One global toast: `window.__flash(message, tone)`. Tones are `success` (green check), `info` (accent `i`), `warning` and `error` (alert icon). If no tone is passed, it's inferred from the wording, and errors stay up for 4s. The toast sits in a persistent `role="status"` live region, so screen readers announce it. Errors are prefixed "Error:" for screen readers.
