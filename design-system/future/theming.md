# Future build

## F2. Theming

> **Future build: not in the prototype (D-011).** This section describes the planned production stack (shadcn/ui, Tailwind, OKLCH, dark mode). The IMIN prototype doesn't use it. For what runs today, follow the *IMIN prototype standard* blocks and `style-guide.html`.

```scss
// Toggle with JavaScript:
document.documentElement.classList.add('dark');

// All components use CSS custom properties.
// Zero component API changes needed for dark mode.
// Add --token-name overrides under .dark in _design-system.scss.
```

**Status:** Light mode active. Dark tokens scaffolded. Visual implementation: v2.

---
