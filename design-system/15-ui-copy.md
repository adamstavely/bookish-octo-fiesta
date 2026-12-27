## 15. UI copy

Lightweight system-level writing standards. These govern interface copy — not brand voice. The goal is specificity and consistency across every message the system produces.

### 15.1 Core Rule

**Be specific. Be actionable. Use plain language.**

| ✓ Good | ✗ Bad |
|--------|-------|
| Enter a valid email address | Invalid input |
| Changes saved | Operation completed successfully |
| Couldn't connect. Try again | An error occurred |
| Delete collection? | Are you sure? |
| No files yet. Upload your first file | N/A |

### 15.2 Error Messages

**Formula:** [What went wrong] + [How to fix it]

```
Enter a valid email address.
Password must be at least 8 characters.
This email is already in use. Sign in instead.
File exceeds the 25 MB limit. Choose a smaller file.
```

**Rules:**
- Name the field or value that failed, not the system operation
- Tell the user what to do, not what they did wrong
- Never use: "Error", "Failed", "Invalid", "Validation error" as the full message
- Always pair with an icon — never rely on color alone

### 15.3 Empty States

**Formula:** [What's missing] + [What to do next]

| Context | Title | Description | Action |
|---------|-------|-------------|--------|
| First use | "No [things] yet" | "Create your first [thing] to get started." | "Add [thing]" |
| No results | "No results" | "No [things] match your current filters." | "Clear filters" |
| Permission denied | "Access restricted" | "You don't have permission to view this. Contact your admin." | — |
| Disconnected | "Can't load [thing]" | "Check your connection and try again." | "Retry" |

**Rules:**
- Never use "N/A" or "—" as an empty state
- Never leave an empty state without a next action (except permission-denied)
- Empty state title is a noun phrase, not a sentence: "No files yet" not "You don't have any files yet"

### 15.4 Confirmation Dialogs

**Title:** The consequence, not the action.
**Body:** What will happen. Be specific.
**Primary button:** The action verb. Not "Yes" or "Confirm".
**Secondary button:** Always "Cancel".

```
Title:   Delete Litigation Q3?
Body:    This will permanently delete the collection and all 47 files.
         This can't be undone.
Primary: Delete
Cancel:  Cancel
```

**Rules:**
- Title ends with a `?`
- Never: "Are you sure you want to..." as the title
- Never: "Yes", "OK", "Confirm" as the primary button label
- Destructive primary buttons use `.btn-danger`

### 15.5 Toast Messages

| Type | Tense | Example |
|------|-------|---------|
| Success | Past tense | "Changes saved" |
| Error | Present tense | "Couldn't save changes. Try again." |
| Info | Present tense | "Auto-saving every 30 seconds." |

**Rules:**
- Success toasts: no period for single phrases. "Changes saved" not "Changes saved."
- Error toasts: always include a recovery action or direction
- Never: "Operation completed successfully", "Action performed", "Process finished"
- Max one sentence. If you need more, use a callout instead of a toast

### 15.6 Form Validation

Validate on blur (when the user leaves a field) — not on keystroke.

| Scenario | Message |
|----------|---------|
| Required field, left empty | "Enter your [field name]" |
| Format invalid | "Enter a valid [field name]" |
| Value already in use | "[Value] is already in use. [Recovery action]." |
| Below minimum | "[Field] must be at least [min]." |
| Above maximum | "[Field] must be [max] or fewer characters." |

**Rules:**
- Always show validation inline — below the field, never in a toast
- Show field-level errors, not form-level summaries
- Resolve errors on keystroke once the user starts correcting

### 15.7 Loading States

| Duration | Pattern | Copy |
|----------|---------|------|
| < 1 second | No indicator | — |
| 1–3 seconds | Skeleton or spinner | No copy needed |
| 3–10 seconds | Spinner | "Loading [thing]..." |
| > 10 seconds | Progress indicator | "This may take a moment." |

**Rules:**
- Use "Loading files..." not just "Loading..." when the subject is known
- Never leave a spinner running with no copy for operations over 3 seconds
- For operations users trigger (export, upload): show a progress indicator, not a spinner
