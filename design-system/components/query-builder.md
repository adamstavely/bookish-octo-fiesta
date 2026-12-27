### 7.20 Query builder *(IMIN prototype, Dec 2026)*

Opened from the Explore search panel ("Query builder") and from search results ("Query builder" button), which pre-fills it with the current search. It is a `Dialog` (`lg`) with three ways in, switched by a `SegControl`:
- **Build:**
  - A left rail lists fields grouped as Text, File facts, People & entities and Review. Each field shows a count once it's used.
  - Below the fields sit the saved searches, which load into the builder.
  - Conditions read as *field · operator · value*. The first row reads "Where", and following rows show AND or OR from their group's **Match All / Any** switch. There's one switch per group, so AND and OR are never mixed in one list.
  - Groups can nest. Negative operators ("is none of", "does not contain") are shown in the destructive colour.
- **Import:** paste a query that uses AND / OR / NOT, parentheses, "phrases" and field:value pairs. **Check query** previews the conditions before they're added. Unknown fields become keywords.
- **Describe it (AI):** describe the search in words. AI drafts conditions, shown for review with **Add to builder** / **Discard**. AI never runs a search on its own.

The footer shows the live field:value query (with Copy), an estimated match count, **Save as subscription** (name + Realtime / Daily / Weekly) and the primary **Search** button. Outside clicks don't close the dialog once conditions exist.
