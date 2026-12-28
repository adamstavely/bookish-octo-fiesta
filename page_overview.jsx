// page_overview.jsx — "What's on this page" (D-152)
// A one-screen snapshot of a page: the page dims, each main area gets a cut-out and a short callout.
// Open: Help menu › What's on this page, or Shift+/ (?). Close: click anywhere, ×, Esc.
// First visit to a page: the help button pulses once with a nudge; it never opens by itself.
// Below 1024px: numbered markers on the areas and a numbered list in a bottom sheet.
// Targets: {q:'css selector', text:/regex/ (optional, matches the element's text), up:'closest css' (optional)}.
// Areas that aren't on screen are skipped, so one overview covers a page's states.

const PO_SEEN_KEY = 'imin_overview_seen_v1';
const PO_TOUR = {explore:'explore', search:'explore', review:'triage', tasks:'tasks-agents', dashboard:'getting-started', knowledge:'language'};

// p: priority. 1 = a newcomer wouldn't understand or find it; 2 = useful; 3 = nice to know. Obvious things (titles, greetings) aren't called out.
const PO_PAGES = {
  dashboard: {title:'Dashboard', items:[
    {p:1, t:{q:'.lrows .lrow'}, h:'My tasks', b:'Each row is work assigned to you. Its button picks it up where you left off.'},
    {p:2, t:{q:'.card [aria-label="Show"]'}, h:'Filter by kind', b:'Show all of your tasks, or one kind at a time.'},
    {p:1, t:{q:'.ask-donovan'}, h:'Ask Donovan', b:'Ask a question about the page you’re on, or hand it a task.'},
    {p:2, t:{q:'[data-tour="nav-explore"]'}, h:'Main menu', b:'Explore content, run Tasks, open a Workspace, see Metrics and Tools.'},
    {p:3, t:{q:'[data-tour="agents"]'}, h:'Notifications', b:'Mentions, assignments and finished agent runs.'},
    {p:2, t:{q:'.card-title', text:/Favorited collections/, up:'.card'}, h:'Favorited collections', b:'Folders and collections you starred, one click away.'},
    {p:2, t:{q:'.card-title', text:/Files watching/, up:'.card'}, h:'Files watching', b:'Files you follow. New activity shows here first.'},
  ]},
  tasks: {title:'Tasks', items:[
    {p:1, t:{q:'[data-tour="tasks-workflows"]'}, h:'Workflow', b:'Pick which workflow’s tasks you’re looking at.'},
    {p:1, t:{q:'[data-tour="tasks-views"]'}, h:'Views', b:'Board, list or calendar: the same tasks, arranged differently.'},
    {p:1, t:{q:'.kcard'}, h:'A task', b:'Drag it to another stage, or open it for the details.'},
    {p:2, t:{q:'[aria-label="Scope"]'}, h:'Scope', b:'Only your tasks, or everything your teams own.'},
    {p:2, t:{q:'[data-tour="tasks-new"]'}, h:'New request', b:'Start a request for any workflow your teams run.', tour:true},
    {p:3, t:{q:'.kcol'}, h:'A stage', b:'Each column is one stage, with its count.'},
  ]},
  explore_start: {title:'Explorer', items:[
    {p:1, t:{q:'.ex-card'}, h:'Start from what you have', b:'Words, a name or a place. Each opens the view that suits it.'},
    {p:2, t:{q:'.ex-back'}, h:'Pick up again', b:'What you were last looking at, in the view you used.'},
  ]},
  explore_graph: {title:'Explorer: Graph', items:[
    {p:1, t:{q:'[aria-label="Explorer view"]'}, h:'Data, Graph, Map', b:'The same search, seen three ways. What you picked comes with you.'},
    {p:1, t:{q:'.gx-side'}, h:'What’s behind it', b:'Pick a circle or a line to see what it rests on.'},
    {p:2, t:{q:'.gx-bar .btn'}, h:'Show', b:'Hide kinds of names, or connections we’re less sure of.'},
  ]},
  explore_map: {title:'Explorer: Map', items:[
    {p:1, t:{q:'[aria-label="Explorer view"]'}, h:'Data, Graph, Map', b:'The same search, seen three ways. What you picked comes with you.'},
    {p:1, t:{q:'.ex-pin'}, h:'A place', b:'The number counts records there. Pick it to see them.'},
    {p:2, t:{q:'.gx-bar .btn'}, h:'Show', b:'Travel, aircraft and vessels, or addresses and accounts.'},
  ]},
  explore: {title:'Explorer', items:[
    {p:1, t:{q:'[aria-label="Explorer view"]'}, h:'Data, Graph, Map', b:'The same search, seen three ways.'},
    {p:1, t:{q:'[data-tour="explore-search"]'}, h:'Search', b:'Search files, folders and people. Query builder makes exact queries; Search history reruns old ones.', tour:true},
    {p:1, t:{q:'[aria-label="Browse"]'}, h:'Browse', b:'Your searches, folders, devices and people, without typing a query.'},
    {p:2, t:{q:'section[aria-label="Saved"]'}, h:'Saved', b:'Searches you kept. Subscribe to hear when new files match.'},
    {p:2, t:{q:'section[aria-label="Subscribed"]'}, h:'Subscribed', b:'Searches that alert you. New-file counts show on each.'},
    {p:3, t:{q:'section[aria-label="Recent"]'}, h:'Recent', b:'Searches you ran lately. Click one to run it again.'},
  ]},
  search: {title:'Search results', items:[
    {p:1, t:{q:'[aria-label="Explorer view"]'}, h:'Data, Graph, Map', b:'See the same search as connections or on a map.'},
    {p:1, t:{q:'aside[aria-label="Filters"]'}, h:'Filters', b:'Narrow by keyword, date, file type, folder, source and review status.', tour:true},
    {p:1, t:{q:'section[aria-label="Results"] [aria-label="View"]', up:'.seg-control'}, h:'Views', b:'Cards with snippets, a gallery, or a table that shows file facts and what each file says.'},
    {p:1, t:{q:'button[aria-pressed]', text:/Bulk mode/}, h:'Bulk mode', b:'Select many files and mark, tag or send them together.'},
    {p:2, t:{q:'[aria-label="Review status"]'}, h:'Review status', b:'Every file, or only those not yet looked at, kept, set aside or blocked.'},
    {p:2, t:{q:'.rxt-group'}, h:'Table views', b:'Choose which columns the table shows, or make your own with +.'},
    {p:2, t:{q:'aside[aria-label="File details"]'}, h:'File details', b:'The open file’s details, people, history and related files.'},
    {p:3, t:{q:'button', text:/^Query builder$/}, h:'Query builder', b:'Edit this search precisely, or save it and subscribe.'},
  ]},
  le2_queue: {title:'Language Support', items:[
    {p:1, t:{q:'.le-cards > *'}, h:'At a glance', b:'Each card counts something that needs a person now. Click one for the list.'},
    {p:1, t:{q:'.queue[aria-label="Language requests"] .queue__row'}, h:'A request', b:'Each row is a translation or interpretation. Due turns orange inside 48 hours, red when late.'},
    {p:2, t:{q:'[aria-label="More actions"]'}, h:'More actions', b:'Translate a file yourself, the term base and all tools.'},
    {p:2, t:{q:'[aria-label="Queue"]'}, h:'Queue scope', b:'Unassigned work, work in progress, or everything.'},
    {p:3, t:{q:'.queue[aria-label="Language requests"] .queue__sort'}, h:'Sort', b:'Click a column name to sort by it; click again to reverse.'},
  ]},
  le2_editor: {title:'Translation', items:[
    {p:1, t:{q:'.lew-seg--active textarea'}, h:'Your translation', b:'Type here. Insert a term with Alt+1–9, then Confirm with ⌘/Ctrl+Enter.'},
    {p:1, t:{q:'.lew-file'}, h:'The file', b:'The original document. Click a highlight to work on that segment.'},
    {p:1, t:{q:'.lew-srail'}, h:'Task panel', b:'Terms, comments, details and history. Click an icon to open it.'},
    {p:1, t:{q:'.lew-side', up:'.lew-side'}, h:'Task panel', b:'Terms, comments, the request’s details and history.'},
    {p:2, t:{q:'[aria-label="Segment settings"]'}, h:'Segment settings', b:'Layout, highlights, keeping the file in step, and what Confirm does next.'},
    {p:2, t:{q:'.lew-seg--active .lew-cbtn'}, h:'Comments', b:'Talk about this segment. A red dot means something new for you.'},
    {p:2, t:{q:'.lew-bar__seg'}, h:'Filter segments', b:'Everything, what’s left to do, drafts, confirmed or issues.'},
    {p:3, t:{q:'button', text:/Submit for QC/}, h:'Submit for QC', b:'Send the finished translation to your reviewer.'},
  ]},
  termbase: {title:'Term base', items:[
    {p:1, t:{q:'.tb-fcard'}, h:'A glossary', b:'Star it, view its terms, or open its details: owners, where it applies, versions.'},
    {p:1, t:{q:'.tb-list .tb-row'}, h:'A term', b:'Each row is one term in this glossary. Pick it to see how it’s used.'},
    {p:1, t:{q:'.tb-detail'}, h:'Term', b:'The approved translation, what to avoid, where it’s used and its history.'},
    {p:2, t:{q:'[aria-label="Term base sections"]'}, h:'Sections', b:'Glossaries, and term requests waiting for a decision.'},
    {p:2, t:{q:'input[aria-label="Search all glossaries"]'}, h:'Search every glossary', b:'A word in any language, an English term or a known spelling.'},
    {p:2, t:{q:'button', text:/^(New term|Propose a term)$/}, h:'Add a term', b:'Managers add terms; translators propose them for approval.'},
    {p:3, t:{q:'.tb-browse [aria-label^="Sort glossaries"]'}, h:'Sort', b:'A to Z, recently updated, most terms or waiting requests.'},
  ]},
  review: {title:'File Triage', items:[
    {p:1, t:{q:'.queue[aria-label="Triage files"] .queue__row'}, h:'A file', b:'Each row is one file. Open it to justify or review it.'},
    {p:1, t:{q:'[aria-label="Queue view"]'}, h:'Files or packages', b:'Work file by file, or with the packages they were sent in.', tour:true},
    {p:2, t:{q:'[aria-label="Show files"]'}, h:'Status', b:'Valuable, in review, complete, or all.'},
    {p:3, t:{q:'.queue[aria-label="Triage files"] .queue__sort'}, h:'Sort', b:'Click a column name to sort by it.'},
  ]},
  knowledge: {title:'Knowledge Share', items:[
    {p:1, t:{q:'.card-title', text:/^Binders/, up:'.card'}, h:'Binders', b:'Shared collections of notes, files and answers.'},
    {p:2, t:{q:'[data-tour="ws-action"]'}, h:'New binder', b:'Gather what your team knows on a subject into one place.', tour:true},
    {p:2, t:{q:'.card-title', text:/^Reuse/, up:'.card'}, h:'Reuse', b:'Content others have found useful lately.'},
    {p:2, t:{q:'.card-title', text:/^Handover/, up:'.card'}, h:'Handover', b:'Work being passed from one person to another.'},
  ]},
  metrics: {title:'Metrics', items:[
    {p:1, t:{q:'[aria-label="Range"]'}, h:'Range', b:'The time window every chart uses.'},
    {p:2, t:{q:'.card-title', text:/SLA Performance/, up:'.card'}, h:'SLA performance', b:'How often work met its due date.'},
    {p:2, t:{q:'.card-title', text:/Team Utilization/, up:'.card'}, h:'Team utilization', b:'How loaded each team is against its capacity.'},
    {p:3, t:{q:'.card-title', text:/Completion Trends/, up:'.card'}, h:'Completion trends', b:'How much work finished, over time.'},
    {p:3, t:{q:'.card-title', text:/Request Volume/, up:'.card'}, h:'Request volume', b:'How many requests came in, and of what kind.'},
  ]},
  tools: {title:'Tools', items:[
    {p:1, t:{q:'input[placeholder="Search tools…"]'}, h:'Find a tool', b:'Search by name or by what you need to do: convert, compare, extract.'},
  ]},
  myprofile: {title:'My profile', items:[
    {p:1, t:{q:'nav[aria-label="Profile sections"]'}, h:'Sections', b:'Your overview, archive, requests, notifications and account.'},
    {p:2, t:{q:'.card-title', text:/^Completed per week/, up:'.card'}, h:'Your pace', b:'What you finished each week.'},
    {p:2, t:{q:'.card-title', text:/^My work/, up:'.card'}, h:'My work', b:'Everything assigned to you, across workflows.'},
  ]},
  preferences: {title:'Preferences', items:[
    {p:1, t:{q:'nav[aria-label="Preference sections"]'}, h:'Sections', b:'General settings, page preferences, notifications and accessibility.'},
    {p:2, t:{q:'[aria-label="Density"]'}, h:'Density', b:'How much fits on screen: comfortable or compact.'},
    {p:2, t:{q:'[aria-label="Open files in"]'}, h:'Open files in', b:'A side panel beside your results, or the full page.'},
  ]},
  labs: {title:'Labs', items:[
    {p:1, t:{q:'.card-title', text:/^Workspaces/, up:'.card'}, h:'Workspaces', b:'Try features before they’re finished. Switch whole workspaces on or off for yourself.'},
  ]},
};
// any page without its own overview still gets the parts every page shares
const PO_COMMON = {title:'This page', items:[
  {p:1, t:{q:'[data-tour="ws-action"]'}, h:'Page actions', b:'The main things you can do here.'},
  {p:2, t:{q:'.ask-donovan'}, h:'Ask Donovan', b:'Ask about anything on this page.'},
]};
const PO_MAX = 5;
function poKey(page){
  if(page==='le2') return document.querySelector('.lew') ? 'le2_editor' : 'le2_queue';
  return PO_PAGES[page] ? page : null;
}
// first matching element; vis=true needs it on screen, vis=false any rendered one
function poFind(t, vis=true){
  let els = [...document.querySelectorAll(t.q)];
  if(t.text) els = els.filter(e=>t.text.test((e.textContent||'').trim()));
  for(let e of els){ if(t.up) e = e.closest(t.up) || e;
    if(e.closest('.po-root')) continue;
    const r = e.getBoundingClientRect(); if(r.width<=4 || r.height<=4 || getComputedStyle(e).visibility==='hidden') continue;
    if(!vis) return e;
    if(!(r.bottom>70 && r.top<window.innerHeight-24 && r.right>0 && r.left<window.innerWidth)) continue;
    // skip anything tucked under the sticky header or another layer: its middle must actually be this element
    const root = document.querySelector('.po-root'); if(root) root.style.pointerEvents = 'none';
    const mx = Math.min(window.innerWidth-2, Math.max(1, r.left+Math.min(r.width/2, 40))), my = Math.min(window.innerHeight-2, Math.max(1, r.top+r.height/2));
    const at = document.elementFromPoint(mx, my); if(root) root.style.pointerEvents = '';
    if(at && (e===at || e.contains(at) || at.contains(e))) return e; }
  return null;
}
// strict placement: a callout never overlaps another callout, another highlighted area, the × or the "More below" pill.
// Highest priority first; at most PO_MAX; one that can't be placed cleanly is dropped.
function poLayout(items, heights){
  const W = window.innerWidth, H = window.innerHeight, cw = 252, gap = 12, pad = 12, top = 64, bottom = H-56;
  const seen = new Set(), found = [];
  items.forEach((it,i)=>{ const el = poFind(it.t); if(!el || seen.has(el)) return; seen.add(el);
    const r = el.getBoundingClientRect();
    const x = Math.max(4,r.left-4), y = Math.max(4,r.top-4);
    found.push({it, i, r, box:{x, y, w:Math.min(W-4, r.right+4)-x, h:Math.min(H-4, r.bottom+4)-y}}); });
  // de-duplicate alternates (e.g. the task panel open or closed): keep the first of a given title
  const titles = new Set(); const uniq = found.filter(f=>{ if(titles.has(f.it.h)) return false; titles.add(f.it.h); return true; });
  uniq.sort((a,b)=>(a.it.p||2)-(b.it.p||2) || a.i-b.i);
  const chosen = uniq.slice(0, PO_MAX*2);
  const over = (a,b,m=8)=>a.x<b.x+b.w+m && b.x<a.x+a.w+m && a.y<b.y+b.h+m && b.y<a.y+a.h+m;
  const fixed = [{x:W-64, y:4, w:60, h:60}, {x:W/2-110, y:bottom-4, w:220, h:52}];
  const placed = [], out = [];
  for(const f of chosen){ if(out.length>=PO_MAX) break;
    const {it, r, box} = f, key = it.h;
    const ch = (heights && heights[key]) || (32 + 30 + Math.ceil(it.b.length/30)*21 + (it.tour?30:0));
    const big = r.width>W*.4 && r.height>H*.3;
    const cands = [[r.left, r.bottom+gap], [r.left, r.top-gap-ch], [r.right+gap, r.top], [r.left-gap-cw, r.top],
      [r.right-cw, r.bottom+gap], [r.right-cw, r.top-gap-ch], [r.right+gap, r.bottom-ch], [r.left-gap-cw, r.bottom-ch],
      [r.left+r.width/2-cw/2, r.bottom+gap], [r.left+r.width/2-cw/2, r.top-gap-ch],
      [r.left-gap-cw, r.top+r.height/2-ch/2], [r.right+gap, r.top+r.height/2-ch/2], [r.left-gap-cw, Math.min(r.bottom, H-56)-ch-24],
      ...(big?[[r.left+20, r.top+20], [r.right-cw-20, r.top+20], [r.left+20, r.bottom-ch-20], [r.right-cw-20, r.bottom-ch-20]]:[])];
    // higher-priority callouts claim space first: an area already covered by a callout can't be shown,
    // and a new callout keeps clear of every area already highlighted (its own big area may hold it)
    if(placed.some(p=>over(p, box, 2))) continue;
    const others = [...out.map(o=>o.box), ...chosen.filter(o=>o!==f && (o.it.p||2)===1).map(o=>o.box)];
    let pick = null;
    for(const [x0,y0] of cands){
      const c = {x:Math.round(x0), y:Math.round(y0), w:cw, h:ch};
      if(c.x<pad || c.x+cw>W-pad || c.y<top || c.y+ch>bottom) continue;          // never clamp a callout away from its spot
      if(!big && over(c, box, 2)) continue;
      if(placed.some(p=>over(p,c)) || fixed.some(p=>over(p,c,4))) continue;
      if(others.some(o=>over(o,c,4))) continue;
      pick = c; break; }
    if(!pick) continue;
    placed.push(pick); out.push({...it, box, card:pick});
  }
  // areas that were dropped must not be highlighted either; highlight only what's explained
  return out;
}
function poBelow(items, shown){
  const titles = new Set(shown.map(x=>x.h)), H = window.innerHeight; let best = null;
  items.forEach(it=>{ if(titles.has(it.h)) return; const el = poFind(it.t, false); if(!el) return; const r = el.getBoundingClientRect();
    if(r.top > H-80 && (!best || r.top < best.top)) best = {el, top:r.top}; });
  return best && best.el;
}
function poScroller(el){ for(let n = el; n && n!==document.body; n = n.parentElement){ const cs = getComputedStyle(n);
    if(/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight+2) return n; } return document.scrollingElement; }

function PageOverview({page}){
  const [open,setOpen] = React.useState(false);
  const [items,setItems] = React.useState([]);
  const [below,setBelow] = React.useState(null);
  const [narrow,setNarrow] = React.useState(()=>window.innerWidth<1024);
  const [nudge,setNudge] = React.useState(false);
  const closeRef = React.useRef(null), lastFocus = React.useRef(null), rootRef = React.useRef(null), heights = React.useRef({}), raf = React.useRef(0);
  const key = poKey(page);
  const def = (key && PO_PAGES[key]) || PO_COMMON;
  const tourId = PO_TOUR[page];
  function relayout(){ const out = poLayout(def.items, heights.current); setItems(out); setBelow(poBelow(def.items, out) ? true : null); }
  function show(){ lastFocus.current = document.activeElement; setNudge(false); heights.current = {};
    setNarrow(window.innerWidth<1024); relayout(); setOpen(true); }
  function hide(){ setOpen(false); const f = lastFocus.current; f && f.focus && f.focus({preventScroll:true}); }
  React.useEffect(()=>{ const h = ()=>show(); window.addEventListener('imin-overview:open', h); return ()=>window.removeEventListener('imin-overview:open', h); });
  // ? anywhere except while typing, in a dialog, or where the page already uses ? (the translation editor's shortcut list)
  React.useEffect(()=>{ const k = e=>{
      if(e.key!=='?' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const a = document.activeElement; if(a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
      if(document.querySelector('.lew') || document.querySelector('.dlg-root')) return;
      e.preventDefault(); open ? hide() : show(); };
    window.addEventListener('keydown', k); return ()=>window.removeEventListener('keydown', k); });
  React.useEffect(()=>{ if(!open) return; closeRef.current && closeRef.current.focus({preventScroll:true});
    const esc = e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); hide(); } };
    const re = ()=>{ cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(relayout); };
    window.addEventListener('keydown', esc, true); window.addEventListener('resize', re); window.addEventListener('scroll', re, true);
    return ()=>{ window.removeEventListener('keydown', esc, true); window.removeEventListener('resize', re); window.removeEventListener('scroll', re, true); }; },[open]);
  React.useEffect(()=>{ setOpen(false); },[page]);
  // after cards render, learn their real heights; if any estimate was off, lay out again (still strictly without overlap)
  React.useLayoutEffect(()=>{ if(!open || narrow || !rootRef.current) return;
    let changed = false; rootRef.current.querySelectorAll('.po-card[data-k]').forEach(el=>{ const k = el.getAttribute('data-k'), h = el.offsetHeight;
      if(heights.current[k]!==h){ heights.current[k] = h; changed = true; } });
    if(changed) relayout(); });
  // the page scrolls under the overlay: pass the wheel to whatever scrolls beneath the pointer
  function onWheel(e){ const root = rootRef.current; if(!root) return; root.style.pointerEvents = 'none';
    const under = document.elementFromPoint(e.clientX, e.clientY); root.style.pointerEvents = '';
    const sc = under ? poScroller(under) : document.scrollingElement; sc && sc.scrollBy({top:e.deltaY, left:e.deltaX}); }
  function goBelow(){ const el = poBelow(def.items, items); if(!el) return; const sc = poScroller(el), r = el.getBoundingClientRect();
    sc.scrollBy({top: r.top - window.innerHeight*0.3, behavior:'smooth'}); }
  // first visit to a page with an overview: nudge once, never open on its own (and never over the welcome tour)
  React.useEffect(()=>{ let seen = {}; try{ seen = JSON.parse(localStorage.getItem(PO_SEEN_KEY)||'{}'); }catch(e){}
    const id = key || page; if(seen[id]) { setNudge(false); return; }
    let onb = {}; try{ onb = JSON.parse(localStorage.getItem('mcaap.onboarding.v1')||'{}'); }catch(e){}
    if(typeof labActive==='function' && labActive('welcome_modal') && !onb.seenWelcome && !onb.neverShow) return;   // wait for the welcome only when it's on (D-162)
    const t = setTimeout(()=>{ seen[id] = 1; try{ localStorage.setItem(PO_SEEN_KEY, JSON.stringify(seen)); }catch(e){} setNudge(true); }, 1200);
    const t2 = setTimeout(()=>setNudge(false), 11000);
    return ()=>{ clearTimeout(t); clearTimeout(t2); }; },[page, key]);
  React.useEffect(()=>{ const b = poNudgeAnchor(); if(!b) return; b.classList.toggle('po-pulse', nudge); return ()=>b.classList.remove('po-pulse'); },[nudge]);

  const nudgeEl = nudge && !open && (()=>{ const b = poNudgeAnchor(); if(!b) return null; const r = b.getBoundingClientRect(), left = r.left<window.innerWidth/2;
    return ReactDOM.createPortal(<div className={'po-nudge'+(left?' po-nudge--left':'')} role="status" style={left ? {top:r.bottom+10, left:Math.max(12, r.left-8)} : {top:r.bottom+10, right:Math.max(12, window.innerWidth-r.right-12)}}>
      <span>New here? See what’s on this page.</span>
      <button className="btn btn-primary btn-sm" onClick={show}>Show me</button>
      <button className="btn btn-ghost btn-icon btn-sm" aria-label="Dismiss" onClick={()=>setNudge(false)}><Icon name="x" size={14}/></button>
    </div>, document.body); })();
  if(!open) return nudgeEl || null;

  const W = window.innerWidth, H = window.innerHeight;
  const startTour = ()=>{ hide(); window.dispatchEvent(new CustomEvent('mcaap-tour:start', {detail:{id:tourId}})); };
  return ReactDOM.createPortal(
    <div ref={rootRef} className="po-root" role="dialog" aria-modal="true" aria-labelledby="po-title" onWheel={onWheel}
      onMouseDown={e=>{ if(!e.target.closest('.po-card,.po-sheet,.po-close,.po-more')) hide(); }}>
      <svg className="po-scrim" width={W} height={H} aria-hidden="true">
        <defs><mask id="po-mask"><rect width={W} height={H} fill="#fff"/>
          {items.map((it,i)=><rect key={i} x={it.box.x} y={it.box.y} width={it.box.w} height={it.box.h} rx="10" fill="#000"/>)}</mask></defs>
        <rect width={W} height={H} fill="rgba(23,27,34,.62)" mask="url(#po-mask)"/>
        {items.map((it,i)=><rect key={i} className="po-ring" x={it.box.x} y={it.box.y} width={it.box.w} height={it.box.h} rx="10"/>)}
        {!narrow && items.map((it,i)=>{ const c = it.card, b = it.box;
          const cl = (v,lo,hi)=>Math.max(lo, Math.min(hi, v));
          const cx = c.x+c.w/2, cy = c.y+c.h/2, bx = b.x+b.w/2, by = b.y+b.h/2;
          const p1 = [cl(bx, c.x, c.x+c.w), cl(by, c.y, c.y+c.h)], p2 = [cl(cx, b.x, b.x+b.w), cl(cy, b.y, b.y+b.h)];
          if(Math.hypot(p1[0]-p2[0], p1[1]-p2[1]) < 28) return null;
          return <g key={'l'+i} className="po-link"><line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]}/><circle cx={p2[0]} cy={p2[1]} r="4"/></g>; })}
      </svg>
      <h2 id="po-title" className="sr-only" style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)'}}>What’s on this page: {def.title}</h2>
      <button ref={closeRef} className="po-close" aria-label="Close the page overview" onClick={hide}><Icon name="x" size={18}/></button>
      {!narrow && items.map((it,i)=>(
        <div key={it.h} data-k={it.h} className="po-card" style={{left:it.card.x, top:it.card.y, width:it.card.w}}>
          <div className="po-card__h">{it.h}</div>
          <div className="po-card__b">{it.b}</div>
          {it.tour && tourId && <button className="linkish po-card__more" onClick={startTour}>Show me<Icon name="arrow_right" size={13}/></button>}
        </div>))}
      {!narrow && below && <button className="po-more" onClick={goBelow}>More below<Icon name="arrow_down" size={14}/></button>}
      {narrow && items.map((it,i)=><span key={i} className="po-num" style={{left:Math.min(W-30, it.box.x+it.box.w-14), top:Math.max(64, it.box.y-10)}}>{i+1}</span>)}
      {narrow && <div className="po-sheet">
        <div className="po-sheet__h">What’s on this page<span className="muted"> · {def.title}</span></div>
        <ol className="po-sheet__list">{items.map((it,i)=><li key={i}><span className="po-num po-num--static">{i+1}</span><div><b>{it.h}</b><div>{it.b}</div></div></li>)}</ol>
        {tourId && <button className="btn btn-secondary" onClick={startTour}>Take the tutorial</button>}
      </div>}
      {items.length===0 && !narrow && <div className="po-card" style={{left:W/2-130, top:H/2-40, width:260}}><div className="po-card__h">Nothing to point out here</div><div className="po-card__b">{below ? 'Scroll down, or use More below.' : 'This part of the page is still loading or empty.'}</div></div>}
    </div>, document.body);
}
function poNudgeAnchor(){ const h = document.querySelector('[data-tour="help"]'); if(h && h.offsetParent) return h; const b = document.querySelector('.hdr-burger'); return b && b.offsetParent ? b : null; }

Object.assign(window, {PageOverview, PO_PAGES});
