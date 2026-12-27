# Future build: 7.13 Tabs

> **Not in the prototype.** This is the planned production spec that used to sit in `components/tabs.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/tabs.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

```jsx
<div className="tabs" role="tablist" aria-label="Section label">
  <button className="tab tab--active" role="tab" aria-selected="true" aria-controls="panel-a">Overview</button>
  <button className="tab" role="tab" aria-selected="false" aria-controls="panel-b">Activity</button>
  <button className="tab" role="tab" aria-selected="false" aria-controls="panel-c">Settings</button>
</div>
<div className="tab-panel tab-panel--active" id="panel-a" role="tabpanel">...</div>
```
