## 5. Responsive behaviour

The prototype has no column grid. Layout responds in three ways:

### 5.1 The header (D-027)

| Window | Header |
|---|---|
| 1280px and wider | Every main page inline, with Ask Donovan as a full button |
| 1024–1279px | Term base, Help, Feedback and Apps move into the menu; Ask Donovan becomes an icon button; a hamburger appears |
| Below 1024px | The pages move into the menu drawer too |

### 5.2 The page's own width (D-120)

Components respond to the width of their container, not the screen, so a narrow desktop panel and a phone behave the same. app.jsx measures the main column and adds `lt1100`, `lt860`, `lt640` and `gt1440` to it: card headers wrap their actions onto a new line, list rows stack, tables never clip, and past ~1440px card grids add a column. Page widths are in §8.2a.

### 5.3 Panels below 1024px

Side panels become a bottom sheet with a tab bar (D-148), and panel resizers switch off (D-151).

### 5.4 Tablet (768–1023px)

Tablet is **adaptive but fully functional**. No feature is hidden or removed. Layout changes only:
- Data tables scroll horizontally
- Dense side-by-side layouts stack vertically
- Secondary panels collapse to a toggle
- Complex filters move into drawers

### 5.5 Phone (below 768px)

Mobile is **accessible, not optimised**. Users can review records, approve tasks, and read data. They cannot perform heavy editing, complex reporting, or table administration — these are inherently desktop workflows.

---

*Planned production spec, not in the prototype: `design-system/future/05-responsive.md`.*
