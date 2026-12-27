## 6. Choosing a component

### 6.1 Hard rules

The hard rules live in **`CLAUDE.md`** (the first page of this design system), so people and AI tools always read the same list. In short:
- tokens, not raw values
- `btn btn-primary` once per section, and accent never as a fill
- shared components before new ones
- labels above fields
- buttons for actions and links for navigation
- loading, empty and error states everywhere
- a declared page width
- sticky offsets that clear the notice and header
- tokens in any inline style
- reduced motion respected

### 6.2 Decision trees

> Visual similarity to a component is not sufficient reason to use it. Behavioural appropriateness is. Before selecting any component, work through the relevant decision below.
>
> **Pattern names used in the trees, and what they are in the prototype:**
> - Badge → `StatusPill` or `.pill` (§7.2)
> - Callout → `Callout` (§7.9)
> - Modal and side panel → `Dialog`, with `side="right"` for a panel (§7.10)
> - Empty state → `EmptyState` (§7.11)
> - Skeleton → the `Skeleton*` components (§7.12)
> - Toast → `flash(message, tone)` (§7.14)
> - Segmented control → `SegControl` (§7.15)
> - Select → `ListSelect` (§7.22)
> - A button "in progress" → a `Spinner` in the button, with the button disabled
> - A "link" button → a plain link (`.linkish`); there's no link-styled button

#### Decision 1 — Communicating a message to the user

```
What is the message about?
│
├── An action the user just completed
│   ├── No further action needed from user → Toast
│   └── User must make a decision → Modal (confirmation variant)
│
├── A persistent condition on this page
│   ├── Blocks the user's task entirely → Callout --danger (non-dismissible)
│   ├── Risk the user should know about → Callout --warning
│   ├── Helpful context → Callout --info
│   └── Confirms a completed page-level state → Callout --success
│
└── A system event unrelated to the current task → Toast (info variant)

NEVER: Toast for errors the user must act on.
NEVER: Callout for transient success confirmations.
NEVER: Modal for information that requires no decision.
```

#### Decision 2 — Displaying structured data

```
How many records?
│
├── 1 record → Entity Detail page. Never a table.
│
├── 2–4 records → Card Grid
│   Exception: user needs to sort or filter → use Data Table
│
└── 5+ records
    ├── User acts on items individually (review, approve, assign) → Card Queue
    └── User sorts, filters, bulk-selects, or exports → Data Table

NEVER: Data Table for fewer than 5 items.
NEVER: Card Queue when bulk selection is the primary action.
NEVER: Card Grid when records have more than 5 data points each.
```

#### Decision 3 — Collecting user input

```
How many fields?
│
├── 1–2 fields, quick in-context action → Inline form (no modal)
│
├── 3–6 fields, focused single task
│   ├── Secondary to the current page → Modal (sm or default)
│   └── Primary purpose of the current page → Page-level form
│
├── 7–12 fields, logically grouped
│   ├── Groups are independent → Settings Layout with sections
│   └── Groups must be completed in sequence → Wizard
│
└── Any fields are conditional (Field B depends on Field A) →
    Wizard always, regardless of total field count

NEVER: More than 8 fields in a modal.
NEVER: A modal for a workflow requiring more than 2 steps.
NEVER: A wizard for a task completable in under 60 seconds.
```

#### Decision 4 — Taking action on a record

```
Does the action require leaving the current context?
│
├── No — user should keep the list visible
│   ├── Action is simple (assign, change status, toggle) → Inline or Dropdown
│   └── Action requires detailed input → Side Panel / Overlay
│
├── Yes — the record warrants full attention →
│   Navigate to Entity Detail page
│
└── Action is destructive or irreversible →
    Always: Confirmation Modal (sm, danger variant) first
    Never: Inline action without confirmation

NEVER: Full-page navigation for actions completing in under 60 seconds.
NEVER: Inline destructive action without a confirmation step.
```

#### Decision 5 — Communicating status

```
Is this a property of a record (what it currently IS)?
│
├── Yes → Badge
│   ├── Active / healthy / completed → Badge --success
│   ├── Pending / waiting / in review → Badge --warning
│   ├── Failed / blocked / overdue → Badge --danger
│   ├── Draft / inactive / archived → Badge --neutral
│   └── In progress / processing → Badge --primary
│
└── No — it is a system or process condition
    ├── Temporary, resolves itself → Toast
    ├── Persistent, user must act → Callout --warning or --danger
    └── Blocks all further action → Callout --danger, non-dismissible, top of page

NEVER: Badge for a status that requires user action.
Badges describe what something IS. Callouts describe what needs to HAPPEN.
NEVER: More than one danger callout per page.
```

#### Decision 6 — Choosing an empty state

```
Why is the content area empty?
│
├── No data exists yet (first use) → empty-state (no-data)
│   Copy: "[Objects] will appear here once [action]."
│   CTA: Primary action
│
├── Filters return no results → empty-state (filtered)
│   Copy: "No [objects] match these filters."
│   CTA: Clear filters (secondary)
│
├── Data failed to load → empty-state (error)
│   Copy: "Failed to load [resource]. [Reason if known]."
│   CTA: Try again (secondary)
│
└── Content exists but user lacks permission → empty-state (permission)
    Copy: "You don't have access to [resource]."
    CTA: Request access (secondary or link)

NEVER: Use the no-data state when the real reason is a permission boundary.
NEVER: Leave a data area blank — a blank space is always a bug.
```

#### Decision 7 — Choosing a loading pattern

```
What is loading?
│
├── Full page or major section with known layout → Skeleton
│   Match skeleton structure exactly to the real content
│
├── Specific data within a loaded page
│   ├── Will replace a defined area → Skeleton (matching the shape)
│   └── Will appear inline → Inline spinner
│
├── An AI agent is reasoning → AI Thinking state
│   (distinct from data loading — three pulsing dots)
│
├── Multi-step process with known total steps → Progress bar
│
└── Button action in progress → a Spinner in the button, button disabled

NEVER: Full-page spinner for content with a known layout.
NEVER: Skeleton for AI reasoning — they communicate different things.
NEVER: Show any loading state without a timeout fallback.
```

#### Decision 8 — Navigation within a view

```
Are the options mutually exclusive selections within the same view?
│
├── Yes, 2–5 options, switching view mode or filter scope →
│   Segmented Control
│
├── Yes, switching between content panels that load different content →
│   Tabs (role="tablist")
│
├── Yes, more than 5 options →
│   Select / Dropdown Filter
│
└── No, navigating between pages or sections →
    Top Nav — App Shell (§8.1). This product has NO sidebar.
    (never use tabs or segmented control for page-level navigation)

NEVER: Tabs and Segmented Control on the same view for the same level of navigation.
NEVER: More than 5 items in a Segmented Control.
NEVER: Segmented Control for page-level navigation.
```

#### Decision 9 — Button variant

```
What is the action's importance and risk?
│
├── The single most important action on this view → btn-primary
│   (maximum one per screen section)
│
├── Secondary action, equal visual weight → btn-secondary
│
├── Tertiary action, low visual priority → btn-ghost
│
├── Navigation (goes somewhere, does not perform action) → a link (`.linkish`)
│
├── Destructive, irreversible action → btn-danger
│   (only after user has confirmed intent — never as first visible action)
│
└── Icon-only toolbar or table row action →
    btn-ghost btn-icon (always with aria-label naming the specific target)

NEVER: btn-danger as the first visible action.
NEVER: More than one btn-primary per section.
NEVER: a link (`.linkish`) for actions that change data.
```

#### Decision 10 — Stay on page vs navigate away

```
What does the user need after completing the action?
│
├── They return to exactly where they were → Stay on page
│   Use: Modal, Side Panel, Inline action + Toast
│
├── They need to see the result in the same context → Stay on page
│   Use: Optimistic UI update then Toast confirmation
│
├── They need to do extended work on a single record →
│   Navigate to Entity Detail page
│
├── They are starting a multi-step sequential process →
│   Navigate to Wizard (full-page, suppress all other navigation)
│
└── Action opens an entirely new primary context →
    Navigate (new workspace, new project, new entity)

The deciding question: "Will the user want to go back immediately after?"
├── Yes → Stay on page
└── No → Navigate
```

