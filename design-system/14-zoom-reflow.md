## 14. Zoom and reflow

IMIN is a desktop-first product. WCAG 1.4.4 (Resize Text) and 1.4.10 (Reflow) compliance is required.

### Effective viewport widths at common zoom levels

| Zoom | 1440px screen | 1280px screen | Behavior |
|------|--------------|--------------|---------|
| 100% | 1440px | 1280px | Full layout |
| 125% | 1152px | 1024px | Reduced padding (1024px breakpoint) |
| 150% | 960px  | 853px  | Reduced padding, compact nav |
| 200% | 720px  | 640px  | 768px breakpoint triggers — compact layout |
| 400% | 360px  | 320px  | WCAG minimum — single column, scrollable |

### Behavior at each breakpoint

**At 1024px (125% zoom on 1440px):**
- `page-container` padding reduces to 24px
- Stat grid: 2 columns
- Dashboard split: narrows to 300px activity panel

**At 768px (200% zoom on 1440px):**
- Top nav: product name hidden, item padding reduces
- File list panel narrows to 240px
- Dashboard split: stacks to single column
- Stat grid: 2 columns
- All tables retain horizontal scroll

**At 480px (400% zoom on 720px):**
- Stat grid: single column
- Modals: bottom sheet (border-radius top only)

### WCAG 1.4.10 Reflow

At 320px CSS width (400% zoom on 1280px), all content must be available in a single column without horizontal scrolling. Exceptions: data tables and Kanban boards may scroll horizontally — these are two-dimensional data structures exempt from reflow under WCAG.

### What NOT to do at zoom

- Never use `overflow: hidden` on the `<body>` — this breaks zoom reflow
- Never use fixed pixel widths on text containers — use `max-width` with `%` or `ch` units
- Never rely on absolute positioning for layout at small effective widths
- The Kanban board and data tables MUST have horizontal scroll — they are exempt from reflow by WCAG definition
