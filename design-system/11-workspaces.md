## 11. Workspace patterns

Rules that belong to one workspace, not to a shared component. Shared rules live with their component (§7) or pattern (§8–§10). This page describes how each workspace works **now**. Where a later decision changed an earlier one, only the current behaviour is here. Decision numbers in brackets lead to the reasons in `ds-audit/DECISIONS.md`.

### 11.1 Across every workspace

- **Name.** The workspace is "Language Support" everywhere in the interface. The code keeps the old `le` prefix [D-114].
- **File IDs.** Wherever a file is named, its 10-character ID shows as a quiet mono tag (`FileUid`), with a copy button in headers and metadata. Searching an exact ID opens that file [D-115].
- **Due bands.** Overdue is red, due soon is orange (now to 48 hours; 24-hour cards use now to 24 hours), later is grey. The bands never overlap, so nothing overdue also counts as due soon [D-112].
- **Count shortcuts.** A coloured count in a header ("1 overdue", "2 due soon") is a toggle for the matching filter, using the same rule and colour as the cards [D-110].

### 11.2 Language Support

#### Queues

- **Translator tabs:** With me (yours to do now) · In review (you've done your part; QC or formatting has it) · Completed (last 30 days, newest first; the Due column shows the completion date) [D-062].
- **Your task first.** On the request panel, the task section sits at the top on an `--accent-subtle` band. When a translation or QC task is yours, a **Your task** card (`LeMyTask`) shows what it is, the range or whole file, the languages, % confirmed, the due date, any QC note and the one primary button: Preview and start, Continue translating, Review QC or Continue review. The people and steps follow under "People" or "All tasks", without repeating your button [D-062].
- **People pickers** are `ListSelect` with two-row options. Someone away (leave, all-day out of office or a holiday) shows as away and can't be picked; leave before the due date shows "away Thu, Dec 10 – Sat, Dec 12" on their row [D-062, D-066, D-160].
- **My team.** Each person is a button (name, title · office, capacity pill). It opens their view in the same drawer, with Back:
  - workload, languages with levels, contact
  - a SegControl **Assigned · In work · Completed** with counts, where each row opens the request [D-062].
- **Archive** is a right slide-out (680px) built from the queue's own parts [D-063]:
  - **Tabs:** Completed · Cancelled · Stopped, with counts, newest first. Cancelled and stopped rows show their reason in a tinted band under the row.
  - **Manager actions:** **Reopen** on cancelled or stopped rows puts the request back at the step it left off, with its people and progress. Completed rows only have **View**; a finished translation is fixed through the requester's Flag an issue.
  - **Translators** see only requests they worked on.
- **On hold isn't archived.** It stays in the queue with an On hold pill and how long ago; managers get **Resume** [D-063].

#### The task editor

Everyone previews a task before accepting it. The way in is the task card's button or the queue row: Preview and start, Continue, or Review [D-058, D-061].

- **Header:** Back to queue, breadcrumbs (Language Support › LX-id › Task n · scope), the file name and the task status. The one main action is on the right: Accept and start, Submit for QC, or Approve QC beside Return to translator. Managers also get ⋮ › Stop work… [D-058].
- **Preview** (assigned, not accepted): a summary card on the left (scope, unit count, due date, the requester's note) with the task facts, and the file on the right in `RxViewer`. Accept is only in the header [D-058].
- **Layout.** The original is on the left, then the segments, then a side panel [D-058, D-126]:
  - **The original.** Documents show the real file (Apryse in production) with Page X of N and zoom. It hides to a 48px rail and starts hidden below 1280px. Media, images and messages keep their own views: a player with cues, labelled regions drawn over an image, or message bubbles.
  - **The side panel** (340px, can be hidden): Terms, Request, History. Ask Donovan is the AI help; there's no AI tab.
- **Units:** pages for documents, messages for SMS and chat, cues for media, labelled regions for images [D-061].
- **Segments.** One is open at a time, filtered by All / To do / Draft / Confirmed, with an "n of m confirmed" bar. The open segment shows [D-058, D-128, D-126, D-127]:
  - its position, with up and down arrows
  - the source with term matches highlighted, and numbered term chips (Alt+1–9 inserts at the cursor)
  - a **Past translation** box (exact or % match, and what changed)
  - the machine translation with its confidence score and Copy
  - the text box
  - Skip and **Confirm**, which moves on as Segment settings say
- **Segment settings** live in a Popover (saved per translator), never a modal, and stay at about five. They cover layout, highlights in the file, keeping the file in step (off, follow or lock scroll), where Confirm goes next, and auto-fill ≥85% [D-126].
- **States.** Typing makes a segment a draft, and clearing it makes it to do. A confirmed segment shows "✓ Confirmed" with Next, and editing it brings Confirm back. Saves are debounced 500ms [D-058, D-129].
- **Filling segments for you.** Nothing filled in for you is ever confirmed [D-061, D-129]:
  - **Pre-fill.** At the start: exact matches, repeats and machine translations ≥85%, each as a draft.
  - **Repeats.** When you confirm a segment, its repeats fill as drafts.
  - **Auto-fill switch.** Marks the segments it fills "auto-filled", and turning it off clears the ones nobody touched.
  - **Bulk.** ⋮ copies the machine translation into empty segments.
  - **Review drafts.** Drafts are confirmed from the **Review drafts** screen: read them side by side, and Confirm N unlocks at the end of the list.
- **Terms.** Only approved terms are used. "Propose a term" fills the form from your selection and waits for a translation manager [D-130].
- **Quality checks** (missing term, numbers, untranslated) show under the text box, on rows, in an Issues filter, and in a warning at Submit for QC. They warn; they never block [D-131].
- **Comments** on a single segment, by the translator or QC, with a count on closed segments [D-061].
- **Submit for QC** unlocks when every segment is confirmed; until then the button jumps to the first unconfirmed one [D-058].
- **QC review** is the same editor, read-only, with an Edit switch and a word diff ("Changes from the machine translation"). **Approve QC** goes to formatting if the request asked for an exact match, otherwise it completes the task. **Return to translator** needs a note, which the translator sees as an orange "QC feedback" banner, and the editor opens at the segment the note names [D-058, D-061, D-129].
- **Can't segment:** a centred pane offers Retry segmentation, Translate without segments (one text box), or Download the original [D-061].
- **Keyboard:** ⌘/Ctrl+Enter confirms, Alt+↑/↓ moves between segments, and "?" lists every shortcut [D-058, D-131].

### 11.3 Term base and glossaries

- **One store** feeds both the Term base page and the editor's Terms panel. Translation is into English only. The page manages terms (search, filters, detail with usage and history); the panel uses them (this file's terms, propose, open in the term base) [D-133].
- **Each term** has an approved translation, also-acceptable translations (with when), and don't-use translations (with why). Names add spellings seen and "keep as is" [D-133].
- **Glossaries come in four kinds:** matter, supplied (from outside, kept as supplied), office, and the shared library. When they disagree, a task uses them in that order, and the translator still sees the other answers as a quiet note, never an issue. Overriding a supplied term needs a reason [D-134, D-137].
- **Owners and approval.** Each glossary names its owners, who approve. Managers edit directly; translators request new terms, changes, retirements and imports. Requests are reviewed in **Term base › Term requests**, and nobody approves their own [D-133, D-134, D-130].
- **Browsing** follows Explore › Folders: cards or a list with a star, a type label (not used for grouping), updated date and meta, plus **View terms** and **Details** (a side panel). Favorites, a type filter and A to Z sorting by default. Rows are fixed at one line so the grid lines up [D-137, D-139].
- **Versions.** Supplied glossaries keep every version. Loading one shows what was added, changed and removed before it goes live, and flags matter overrides it touches. Restoring an old version makes it the newest [D-135].
- **Lifecycle.** A matter glossary is created with the matter's first task. Its owners archive it when the work ends: read-only, unused, listed under Archived, and can be unarchived. Before archiving, general terms can move to the library or an office glossary. Promoting a matter term moves only the term, checks it for matter names, case numbers and file IDs, and needs a different owner's approval [D-135, D-136, D-137].

### 11.4 Requests

- **Three ways in** [D-056]:
  - **Clicking a row** always opens the request drawer (480px, right): header with status, Open full request, Progress, Details (due date editable inline) and Your notes. It has no footer.
  - **The row's ⋮** has View, Add a note, Change due date, Copy link and Cancel request, each opening the drawer at that action.
  - **The full page** has the request on the left (Overview, Notes, History) and the file on the right in `RxViewer`. Once delivered, it offers **Accept** and **Flag an issue**, which sends it back to QC with a required note.
- **The tracker:**
  - **Steps:** Submitted → Assigned → Translating (or Transcribing) → QC → Formatting → Delivered. QC-only requests skip Translating; interpretation and other request types have their own steps.
  - **Who:** the current step shows who has it. A split request shows each task and follows the slowest one.
  - **Warnings** sit under the tracker: at risk, on hold, cancelled with its reason, issue flagged [D-056, D-053].
- **What can change after sending.** Notes always. The due date until someone is assigned (priority follows the date); after that, the language team approves it. Type, languages, scope and formatting are locked: cancel and send a new request [D-056]. Language Support managers change the due date from the request's ⋮ [D-064].
- **Cancel** asks for a reason (RadioCards) and warns with a Callout if someone is already working on it. A cancelled request can be reopened for 7 days [D-056].
- **Notifications to the requester** [D-064]:
  - **Events:** picked up, delivered, due date or priority changed, put on hold, cancelled or stopped (with the reason), resumed or reopened. QC returns stay inside the language team.
  - **Wording:** who · what · which request, for example "**Lucía F.** picked up **Helios bank statement — March**".
  - **Where:** a "Your requests" group at the top of the bell. An **Updated** pill shows on the request in lists. A **What's new** box at the top of the drawer's Progress marks them read.
  - **Preferences:** one row per event, each with in-app and email.
- **Same status everywhere.** The dashboard card, My requests and the drawer all take their status label and colour from `reqModel` [D-056].

### 11.5 Tasks board and calendar

- **One workflow at a time.** A `ListSelect` picks File Triage or Language Support. There's no "All workflows", because their steps differ. The board opens on the last one picked [D-065, D-094]. Columns:
  - **File Triage:** Justify · Review · Prep · Sent. Files leave the board when they join a package, which then has its own card.
  - **Language Support:** Assigned · In work · In QC · Finalize · Complete. Unassigned work stays in the queue.
- **Cards** are read-only and open the item in its workspace [D-065, D-094, D-095, D-107]:
  - **Top row:** the request type's icon tile and the request ID, with a **Details** button on the right.
  - **Body:** the file name (opens the task at its step), when it reached this step, language and scope.
  - **Foot:** the person (or stacked avatars) and the due line in short units (28m, 5h, 2d), coloured by the due bands (§11.1).
  - **Details panel:** the primary button opens the task, the secondary reads "View full request".
- **Split requests.** Parts at the same step stack into one card, with two sheets peeking out beneath. Opening it lists the parts by who has each. A part at a different step is its own card, "Part 2 of 3" [D-095, D-096].
- **Width.** Columns are at least 240px and `--space-2-5` apart; a board wider than its page scrolls sideways. Long names wrap and cards never overflow [D-096, D-113].
- **The calendar** has real months and weeks: Previous / Next / Today and a Month · Week SegControl. Away time is a grey chip (leave, out of office, holiday); work due is an accent chip and opens the request [D-066, D-160].
  - **Managers** get a left panel: My calendar (default) · Whole team · each member with today's status. Hover dims everyone else; click shows only that person [D-160].
  - **Translators** get a "Coming up" agenda instead: Overdue · Today · Tomorrow · This week · Later [D-160].
  - **Add ▾** offers Leave, Out of office and Holiday (Holiday for managers only). Managers can add for anyone, and translators only for themselves. It applies straight away, with no approval. Clicking a future day number adds leave from that day [D-066, D-160].
  - **Leave** is annual, sick or training, over a date range. Overlapping leave is refused, and a Callout lists any tasks due while you're away, which also go on the manager's **Need attention** card [D-066, D-167].
  - **Out of office** is all day (a range) or part of a day (from–to). Only all-day out of office marks someone away [D-160].
  - **Holiday** has a name and days, for the whole team or chosen people [D-160].

### 11.6 File Triage: package viewer and reports

#### Layout

- **Three panels:** the package on the left, the file in the centre, Ask Donovan on the right [D-067]. It's a full-height page, so each panel scrolls on its own.
- **Header** [D-067, D-068, D-084]:
  - a back arrow (`lead`, "Back to Packages") before the breadcrumb Queue › Packages › Package viewer
  - the title "File Triage | package name", with a pen button after the name that opens Edit package
  - **Release package** is the only action
  - after release, a green "Released Dec 8 by …" status replaces the actions, and everything becomes read-only
- **Left panel** [D-067, D-068, D-076]:
  - resizable (340–640px) and collapses to a `Rail`; both are remembered
  - underline tabs **Details · Summary · Findings · Actions**, where a red dot means something is new since you last looked
  - no footer
- **Hide file** collapses the centre to a rail, and the left panel widens to fill the space. The two never collapse together: hiding one opens the other [D-076].
- **Ask Donovan** opens with the package and goes back to how it was when you leave. Tabs are Chat · Drafting · History. "Reading N files" is a chip that lists them, and each question shows who asked [D-067, D-078].

#### Details and attachments

- **Details** has a SegControl of Info · Comments · Attachments · History, with counts and new dots [D-067]:
  - **Info:** the Subject name, Description, Status (Open / Drafting / Released), creator, collaborators (an Add chip; no removing for now) and Classification, read-only here [D-067, D-084].
  - **Attachments:** one card per file, with **Send in** chips per report and, for each report, the versions it goes in: Original, Machine, Human, + Secondary, + Redacted.
    - At least one version stays on.
    - A file without an approved justification gets a warning Callout and **Send for justification**, and can't be sent [D-067, D-167].
- **Edit package** is a `sm` dialog: Subject name (required), Classification, Description [D-084].
- **Classification.** The package has one classification, and a report can be the same or lower [D-084]:
  - Raising a report above the package asks first ("Raise the package to Restricted?").
  - Lowering the package warns which reports are higher and lowers them on save.
  - Every report editor has a thin banner above it: Unclassified green, Confidential blue, Restricted red [D-086].

#### The file in the centre

- **One header row:** the file picker, the version switch, then + Create version (Secondary, Redacted) and Hide file [D-069, D-071, D-098].
  - **File picker:** a `ListSelect` showing the name and a line of language · versions · size · Needs approval, with no folder path. It takes at most half the row, and ‹ › on the card's edges step through files.
  - **Version switch:** lists only versions that exist (Machine for files not in English, Human once delivered, Secondary and Redacted copies), folds into ⋮ when narrow, and hides when the file has only its original.
- **Files read as formatted text**, so you can select and quote them [D-069, D-092]:
  - documents as stacked page sheets with "Page N of M"
  - email with its header, then the body
  - audio and video as a transcript (time, speaker, line)
  - images as "Text found in this image"
  - code with line numbers

  Every block carries its citation (p. 2, 03:10, line 12). Redacted versions black out amounts, numbers and references, and Arabic reads right to left.
- **Metadata, Comments and History** open in a bottom sheet over the file [D-067].
- **Selecting text** shows the dark selection toolbar: **Add to report ▾** (Summary, Findings, Actions) and **Ask Donovan** [D-069, D-079].
  - **Add to report** appends the quote with a numbered footnote, opens that report, scrolls to the quote and glows it for about two seconds (a steady tint with reduced motion) [D-082].
  - **Ask Donovan** puts the quote and its citation in the chat box.
  - The selection can also be captured to Knowledge Share (§11.8).
- **Linked quotes.** Quoted text has a 2px yellow (`--warning`) underline in both the file and the report [D-089, D-091]:
  - Hovering either one fills both.
  - Hovering a report quote for ~300ms shows its file at that passage.
  - Clicking a quote in the file opens its report at the quote.

#### Reports (Summary, Findings, Actions)

- **The editor fills the panel** [D-083, D-086, D-105]:
  - **Toolbar:** formatting on the left, then Undo, Redo and the Writing rules settings icon on the right.
  - **Footer:** **Details** · ● Suggestions (blue) · ● Sources (yellow), each opening the slide-up sheet on its tab.
  - Reports are optional. The first text moves an Open package to Drafting.
- **Details** (in the sheet) [D-083, D-086, D-087, D-090]:
  - **Summary:** Classification, PM (one of six report kinds), Subject (renames the package), Date of info and Originating office.
  - **Findings and Actions:** Classification only.
  - Then Attachments (file · version, with the one showing marked) and "Last edited by …".
- **Suggestions.** The report checker underlines spelling and house-style issues with one straight 2px blue line, using the Custom Highlight API so the text is never changed. The browser's own spellcheck is off [D-072, D-081].
  - **Popover:** clicking an underline opens a dark popover with the rule, the reason, and Accept / Dismiss.
  - **Sheet:** the Suggestions sheet lists each one full width, with Dismiss and Accept beneath [D-080, D-093].
  - **Memory:** dismissed suggestions are remembered per report.
- **Writing rules** (`md` dialog, opened only from the toolbar icon) apply to everyone's reports [D-072, D-093]. Each rule has:
  - words to flag, the suggestion (empty removes the words) and why
  - on/off, with "Check spelling" and dates day-first built in
- **Sources** lists each footnote's file · citation · version, and clicking one opens the file at the passage. Deleting a footnote from the text removes it from the list [D-069, D-080].
- **Release** is a `sm` dialog listing each report (written, or going out blank) and each attachment with the reports and versions it goes out in. Files waiting on approval are left out [D-067].

### 11.7 Drafting with Ask Donovan

- **The Drafting tab** (hidden on released packages) starts as a form: files to read, a Format `ListSelect`, a required objective with starter prompts, and Generate. Once drafts exist they replace the form; Edit brings the form back filled from the newest draft [D-099, D-100].
- **Every draft is for a numbered Summary paragraph**, set in the form [D-101, D-103]:
  - **Grouping.** Drafts group by paragraph, with each version as its own card (v1, v2…).
  - **Sending.** The send button says exactly what it does: "Replace paragraph N" (asking first if that paragraph was edited by hand), "Add paragraph N to Summary", or a disabled "In Summary".
  - **The Summary** stays editable as the master copy and shows only paragraph numbers in its margin.
- **A draft can be** edited, checked against the writing rules, refined (Shorter · Longer · More formal · Plainer), regenerated or copied [D-099].
- **Key findings** drafts are a list of cards with a checkbox, editable text and the source ("file · p. 2"). Clicking a card opens the file at the passage. "Add 3 of 4 findings to paragraph N" appends the checked ones [D-104].

### 11.8 Knowledge Share

- Know-how lives in **binders**. Each has an owner and sharing for people, my team or everyone: Can view, Can add or Can manage [D-117].
- **An item** is a note first, then the quote with its classification band, file, file ID, page and version. Items are captured from the package viewer's selection toolbar, and files with items show "N team notes" [D-117].
- **Start here.** Each binder has a numbered, pinned "Start here" path for handover [D-117].

### 11.9 Explorer

- **The name.** The page is *Explorer*; the top bar item is *Explore*. Not "Content Explorer": it covers names and places as well as files [D-173].
- **One search, three views.** `ExSwitch` (Data, Graph, Map) is always the last control in the page header, on search results too. What the reader searched for or picked comes with them [D-173].
- **Where it opens.** Explore in the top bar opens on the *Explorer opens on* preference. Until one is set, that is the start page. Every other link to Explorer goes straight to what it names: use `exOpen({view, …})`, `exTo(view)` or `__runSearch(q)`, and `exHome()` only for a link that means Explorer itself [D-173].
- **The start page asks what you have**, not what tool you want. The offer to skip it next time appears once, after the first start [D-173].
- **Map.** A number counts records at a place. A name with no place on the map says why. Matches that aren't confirmed say so [D-173].
- **Pick, then search.** Where a breakdown lists things you can search by (folder topics, file types), each is a toggle (a chip or tile with `aria-pressed`). Picking shows Clear and "Search N …" in the card heading, and nothing runs until that button is pressed [D-111].
