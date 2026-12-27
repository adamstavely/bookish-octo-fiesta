# Future build

## F1. Utility Class System

> **Future build: not in the prototype (D-011).** This section describes the planned production stack (shadcn/ui, Tailwind, OKLCH, dark mode). The IMIN prototype doesn't use it. For what runs today, follow the *IMIN prototype standard* blocks and `style-guide.html`.

> Generated from token maps in `_design-system.scss`. Use these to compose layouts.

### Layout
```
.flex           display: flex
.flex-col       flex-direction: column
.flex-row       flex-direction: row
.flex-wrap      flex-wrap: wrap
.flex-1         flex: 1 1 0%
.flex-none      flex: none
.flex-shrink-0  flex-shrink: 0
.items-start    align-items: flex-start
.items-center   align-items: center
.items-end      align-items: flex-end
.items-baseline align-items: baseline
.items-stretch  align-items: stretch
.justify-start  justify-content: flex-start
.justify-center justify-content: center
.justify-end    justify-content: flex-end
.justify-between justify-content: space-between
.justify-around  justify-content: space-around
.grid            display: grid
.grid-cols-1 … .grid-cols-12   grid-template-columns: repeat(N, 1fr)
.col-span-1 … .col-span-12
.block           display: block
.inline-block    display: inline-block
.inline          display: inline
.hidden          display: none
.w-full          width: 100%
.w-auto          width: auto
.h-full          height: 100%
.h-screen        height: 100vh
.min-w-0         min-width: 0
.min-h-0         min-height: 0
.overflow-hidden overflow: hidden
.overflow-auto   overflow: auto
.overflow-x-auto overflow-x: auto
.truncate        overflow: hidden; text-overflow: ellipsis; white-space: nowrap
.relative        position: relative
.absolute        position: absolute
.fixed           position: fixed
.sticky          position: sticky
.inset-0         inset: 0
.top-0 .right-0 .bottom-0 .left-0
.z-0 .z-10 .z-20 .z-50 .z-100 .z-modal(1000) .z-overlay(999)
```

### Typography
```
.font-thin(100) .font-light(300) .font-normal(400) .font-medium(500)
.font-semibold(600) .font-bold(700) .font-extrabold(800)
.leading-tight(1.1) .leading-snug(1.3) .leading-normal(1.5)
.leading-relaxed(1.6) .leading-loose(1.7)
.tracking-tight(-0.025em) .tracking-normal(0) .tracking-wide(0.05em)
.tracking-wider(0.07em) .tracking-widest(0.1em)
.uppercase .lowercase .capitalize .normal-case
.text-left .text-center .text-right
.whitespace-nowrap .break-words
.italic .not-italic
.underline .no-underline
```

### Colors
```
.text-primary .text-secondary .text-tertiary .text-inverse
.text-accent .text-success .text-warning .text-danger
.bg-white .bg-surface .bg-subtle
.bg-accent-subtle .bg-success-subtle .bg-warning-subtle
.bg-danger-subtle .bg-info-subtle
.bg-primary(#1D3557) .bg-accent(#0073E6)
.border-default .border-strong .border-accent .border-danger .border-success
```

### Spacing Reference (`.p-*`, `.m-*`, `.gap-*`)
`1=4px · 2=8px · 3=12px · 4=16px · 6=24px · 8=32px · 10=40px · 12=48px · 16=64px · 24=96px`

---
