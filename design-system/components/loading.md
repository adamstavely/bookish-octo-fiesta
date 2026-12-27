### 7.12 Loading / Skeleton

> **IMIN prototype standard (approved Dec 2026, D-031)** The prototype uses these from `shared.jsx`:
>
> - **When a skeleton shows:**
>   - A content area that is loading keeps its space but shows nothing for the first **300ms** (`LOAD_SHOW_AFTER`). After that it shows a skeleton shaped like the content.
>   - Fast loads never flash.
>   - The prototype simulates load time with the Tweaks "Load time" setting: Off, 0.8s (the default) or 2.5s.
> - **Pattern:**
>   - `const phase = usePhase(key)`, where any change of `key` starts a new load. Then `<Loading phase={phase} label="Loading results" skeleton={…}>{content}</Loading>`.
>   - `Loading` sets `aria-busy` and announces "Loading results…" to screen readers. The skeleton itself is `aria-hidden`.
> - **Skeletons:**
>   - `SkeletonRows` (list rows: 28px tile, two lines, optional button)
>   - `SkeletonCards` (`list` or `grid`)
>   - `SkeletonDoc` (a document page)
>   - `SkeletonText` (paragraph lines)
>   - `Skel` (one block)
> - **Skeleton look:** blocks are `--secondary` with a soft sheen. With reduced motion there is no sheen.
> - **Spinners:**
>   - `<Spinner size label?>` is only for an *action* in progress: a button that's generating, a step in a sequence, "Donovan is thinking…". Never use a spinner for a whole content area.
>   - Upload progress uses a progress bar with a percentage.
> - **Where it's used:**
>   - search results (any query or filter change), shaped like the current view
>   - the file viewer (each new file)
>   - the dashboard "My tasks" card (first load and role switch)
>   - the AI Search answer
>   - Donovan and Transversion chat replies
>   - Transversion conversion steps
>   - generating a translation version

---

*Planned production spec, not in the prototype: `design-system/future/components/loading.md`.*
