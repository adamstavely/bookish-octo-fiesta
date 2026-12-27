## 16. Data visualisation

### 16.1 Charts in the prototype

> **IMIN prototype standard.** Charts are small SVG components, not a charting library:
> - `BarChart` and `AreaChart` (shared.jsx), and `FdDonut` (folder_details.jsx) for proportions.
> - A single series uses `--accent`. Several categories use the categorical palette, `--cat-*` with its `-subtle` tints (D-025), in a fixed order so a category keeps its colour across charts. Amber and red mean urgency or problems, never just "another series" (D-143).
> - Every chart has a title and a one-line text summary of what it shows ("12 completed this week, up from 9"), so it can be understood without seeing it. Give the SVG `role="img"` and an `aria-label` with that summary.
> - Tabular figures (`.tnum`) for every number next to a chart.
> - A chart area has loading, empty and error states like any data area (§10).

### 16.2 Choosing a chart type

| Chart type | Use when | IMIN use cases |
|-----------|----------|---------------|
| **Donut** | Showing proportions of a whole | Decision breakdown, file status distribution |
| **Bar** | Comparing values across discrete categories | Files by collection, team workload |
| **Line** | Showing trends over time | Review throughput, daily file volume |

**Decision tree:**
- Is the question "what proportion?" → Donut
- Is the question "which is largest?" → Bar
- Is the question "how has this changed?" → Line

---

*Planned production spec, not in the prototype: `design-system/future/16-data-viz.md`.*

## Figures in AI answers (D-171)

- Wrap every figure in `AnFig` (aisearch.jsx): title, the figure, "How to read it", its sources, and a numbered caption.
- Charts offer Show table. Chart colours are `--cat-blue`, then `--cat-orange`.
- Connection graphs use one hue. Show kind with an icon and a name, and certainty with a solid or dashed line.
- Say in the figure when something is a sketch or an estimate.
