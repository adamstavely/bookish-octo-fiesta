# Future build: 16. Data Visualization Standards

> **Not in the prototype.** This is the planned production spec that used to sit in `16-data-viz.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/16-data-viz.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

**Chart library:** echarts-for-react (Apache ECharts React wrapper — `<ReactECharts option={…} />`)

### 16.1 The Core Rule

**Never use `--color-primary`, `--color-accent`, or any semantic color token in a chart.** Chart colors live in the `$chart-*` token family exclusively. Mixing brand colors with data series creates false semantic meaning — a chart bar in `--color-accent` (#0073E6) looks like an interactive element, not a data point.

### 16.2 Chart Color Tokens

#### Categorical palette — for comparing distinct series

| Token | Value | Use |
|-------|-------|-----|
| `$chart-cat-1` | `#3B82F6` | First series (blue — distinct from accent) |
| `$chart-cat-2` | `#10B981` | Second series (emerald) |
| `$chart-cat-3` | `#F59E0B` | Third series (amber) |
| `$chart-cat-4` | `#EF4444` | Fourth series (red) |
| `$chart-cat-5` | `#8B5CF6` | Fifth series (purple) |
| `$chart-cat-6` | `#EC4899` | Sixth series (pink) |
| `$chart-cat-7` | `#14B8A6` | Seventh series (teal) |
| `$chart-cat-8` | `#F97316` | Eighth series (orange) |

#### IMIN semantic chart colors — decision type mapping

Use these whenever charting relevance decision breakdowns. Always use in this order so decision types are visually consistent across all charts.

| Token | Value | Decision type |
|-------|-------|--------------|
| `$chart-relevant-a` | `#10B981` | Type A Relevant |
| `$chart-relevant-b` | `#3B82F6` | Type B Relevant |
| `$chart-relevant-c` | `#8B5CF6` | Type C Relevant |
| `$chart-not-rel`    | `#EF4444` | Not Relevant |
| `$chart-no-dec`     | `#94A3B8` | No Decision |

### 16.4 ECharts Option Patterns

All charts must use these base settings. Copy and extend — do not deviate.

```typescript
// Base option — apply to ALL chart types
const baseOption = {
  animation: true,
  backgroundColor: 'transparent',
  textStyle: {
    fontFamily: 'Inter, system-ui, sans-serif',
    color: '#64748B'       // $chart-axis-text
  },
  tooltip: {
    backgroundColor: '#1E293B',   // $chart-tooltip-bg
    borderColor: '#334155',
    textStyle: { color: '#F1F5F9', fontSize: 13 },
    confine: true
  }
};

// Axis base (bar + line charts)
const axisBase = {
  xAxis: {
    type: 'category',
    axisLine:  { lineStyle: { color: '#E2E8F0' } },
    axisTick:  { show: false },
    axisLabel: { color: '#64748B', fontSize: 12 }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: '#F1F5F9', type: 'solid' } },
    axisLine:  { show: false },
    axisLabel: { color: '#64748B', fontSize: 12 }
  }
};

// Donut chart
const donutOption = {
  ...baseOption,
  series: [{
    type: 'pie',
    radius: ['55%', '80%'],
    center: ['50%', '50%'],
    label: { show: false },
    emphasis: { label: { show: true, fontSize: 20, fontWeight: 700 } },
    data: [
      { name: 'Relevant — Type A', value: 42, itemStyle: { color: '#10B981' } },
      { name: 'Relevant — Type B', value: 18, itemStyle: { color: '#3B82F6' } },
      { name: 'Relevant — Type C', value: 9,  itemStyle: { color: '#8B5CF6' } },
      { name: 'Not Relevant',      value: 24, itemStyle: { color: '#EF4444' } },
      { name: 'No Decision',       value: 7,  itemStyle: { color: '#94A3B8' } }
    ]
  }]
};

// Bar chart
const barOption = {
  ...baseOption, ...axisBase,
  series: [{
    type: 'bar',
    barMaxWidth: 48,
    itemStyle: { color: '#3B82F6', borderRadius: [4, 4, 0, 0] }
  }]
};

// Line chart (with area fill)
const lineOption = {
  ...baseOption, ...axisBase,
  series: [{
    type: 'line',
    smooth: 0.3,
    symbol: 'circle', symbolSize: 6,
    lineStyle: { width: 2, color: '#3B82F6' },
    itemStyle: { color: '#3B82F6', borderWidth: 2, borderColor: '#fff' },
    areaStyle: {
      color: {
        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: 'rgba(59,130,246,.15)' },
          { offset: 1, color: 'rgba(59,130,246,0)' }
        ]
      }
    }
  }]
};
```

### 16.5 Chart States

Every chart wrapper must handle four states. Use the `.chart-container` component.

```jsx
<div className="chart-card">
  <div className="chart-card__header">
    <div>
      <div className="chart-card__title">Decision Breakdown</div>
      <div className="chart-card__subtitle">Last 30 days · 143 files</div>
    </div>
    <div className="chart-card__actions">
      <button className="btn btn-ghost btn-sm">Export</button>
    </div>
  </div>

  <div className="chart-container" style={{ height: 240 }}>

    {/* Loading */}
    {loading && (
      <div className="chart-state chart-state--loading">
        <div className="skeleton__line" style={{ height: 200, borderRadius: 8 }}></div>
      </div>
    )}

    {/* Error */}
    {error && !loading && (
      <div className="chart-state chart-state--error">
        <svg className="ds-icon ds-icon--lg" aria-hidden="true"><use href="#icon-alert-circle" /></svg>
        <p>Failed to load chart data.</p>
        <button className="btn btn-secondary btn-sm" onClick={retry}>Try again</button>
      </div>
    )}

    {/* Empty */}
    {!loading && !error && !data?.length && (
      <div className="chart-state chart-state--empty">
        <svg className="ds-icon ds-icon--lg" aria-hidden="true"><use href="#icon-bar-chart-2" /></svg>
        <p>No data available for this period.</p>
      </div>
    )}

    {/* Chart — echarts-for-react */}
    {!loading && !error && data?.length > 0 && (
      <ReactECharts
        option={chartOption}
        role="img"
        aria-label={`${chartTitle}: ${chartSummary}`}
        style={{ height: '100%', width: '100%' }}
      />
    )}

  </div>

  {/* Accessibility: data-table toggle — always provide */}
  <button className="chart-table-toggle" onClick={toggleTable}>
    View as table
  </button>
  <div className={`chart-table-fallback ${tableVisible ? 'is-visible' : ''}`}>
    <table className="data-table" aria-label={`Chart data — ${chartTitle}`}>
      ...
    </table>
  </div>
</div>
```

**Claude Rules for Charts:**
- Every chart must have a visible title and a machine-readable `aria-label` on the echarts element
- Always provide a "View as table" toggle — this is a WCAG requirement, not optional
- Never pass `--color-accent` or `--color-primary` as a chart series color
- The IMIN semantic palette (`$chart-relevant-*`) must be used consistently — Type A is always `#10B981` everywhere it appears
- Tooltip formatting follows §2.7 Formatting Conventions (numbers: commas, dates: Mon D format, percentages: 1 decimal)
- Bar chart series colors follow categorical palette order: `$chart-cat-1` first, `$chart-cat-2` second, etc.
