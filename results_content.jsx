// results_content.jsx — Content Explorer table: the columns whose values come from inside the files (D-172, first built as the Extract view in D-169)
// - Ask Donovan reads a file once; every ready-made detail then fills in. A typed question is asked of every file separately.
// - Every value carries its source. Opening the source shows the passage before the reader opens the file.
// - Outcomes per cell, never a blank: still reading (skeleton), not found in this file, couldn't read (Try again).
// - Files are read as they are listed. Reading the rest of the search is the reader's choice, and the table says how far it got.

// ---- what was extracted from each file (demo). src = where in the file; the passage itself is the result's snippet ----
const RXX_DATA = {
  1:{src:'p. 3', take:'The Q3 reforecast lowers operating costs by about 4.2%, but only if the revised vendor terms hold.',
    people:['Production planning', 'Vendors (not named)'], amounts:['About 4.2% lower operating costs'], dates:['Q3 2024'], next:null, legal:null, hidden:null,
    sum:'Proposes a new forecast for the third quarter. Operating costs fall by about 4.2%, which rests on revised vendor terms agreed in production planning. The report compares the earlier and revised forecasts and lists the vendor terms the saving depends on. It does not name the vendors or say when the new terms start.'},
  2:{src:'0:42', take:'Shows an invoice, INV-2024-0891, for $142,500, due within 30 days.',
    people:null, amounts:['$142,500.00 invoiced'], dates:['Payment due within 30 days'], next:['Pay invoice INV-2024-0891 within 30 days'], legal:null, hidden:null,
    sum:'A recorded walkthrough of the fourth-quarter results. An invoice is on screen for part of it: reference INV-2024-0891, total $142,500.00, with payment due within 30 days. The speaker does not say who issued the invoice or whether it has been paid.'},
  3:{src:'Text in image', take:'Splits the FY2025 budget across seven cost centers and projects spending by quarter.',
    people:['Seven cost centers'], amounts:null, dates:['FY2025, by quarter'], next:null, legal:null, hidden:null,
    sum:'An annotated chart of the FY2025 budget. It divides spending across seven cost centers and projects how quickly each will use its share, quarter by quarter. Handwritten notes sit beside some of the cost centers. The amounts are too small to read reliably from the image.'},
  4:{src:'p. 7', take:'Recommends a 12% pricing adjustment for Q1, citing strong demand from small and mid-sized businesses.',
    people:['Small and mid-sized businesses'], amounts:['12% pricing adjustment'], dates:['Q4 2022', 'Q1, when pricing would change'], next:['Adjust pricing by 12% in Q1'], legal:null, hidden:null,
    sum:'Reviews the fourth quarter of 2022. The market section finds strong demand from small and mid-sized businesses and recommends a 12% pricing adjustment for the first quarter. The text came from a scan, so check figures against the page image.'},
  5:{src:'Message', take:'The Q3 ledger is reconciled, but two line items need legal review before filing.',
    people:['Sam W. (sender)', 'Legal'], amounts:['Two line items, amounts not given'], dates:['Before filing'], next:['Legal to review two line items before filing'],
    legal:['Yes. Asks for legal review of two line items'], hidden:null,
    sum:'Sends the reconciled ledger for the third-quarter close. The sender flags two line items for legal review before anything is filed, but does not say what is wrong with them. The ledger is attached.'},
  6:{src:'Slide 9', take:'The three-year revenue model depends on 18% net retention and earning back customer costs in 11 months.',
    people:null, amounts:['18% net retention'], dates:['Three-year plan', '11 months to earn back customer costs'], next:null, legal:null, hidden:null,
    sum:'A strategy deck built on a three-year revenue model. Two assumptions carry it: 18% net retention, and a blended 11 months to earn back the cost of winning a customer. The deck does not show what happens if either one is missed.'},
  7:{src:'Line 42', take:'A script that converts ledger entries to one currency and flags differences above a set threshold.',
    people:null, amounts:['Threshold set in the script'], dates:null, next:null, legal:null, hidden:null,
    sum:'A Python script for exporting finance data. One function reconciles the ledger: it converts every entry to a single currency, then flags any difference larger than a threshold. Nothing in the script says who set the threshold or who receives the flagged entries.'},
  8:{src:'Text in image', take:'Reports revenue up 23% on the year, a 71% gross margin and positive free cash flow.',
    people:null, amounts:['Revenue up 23% on the year', '71% gross margin'], dates:['Q3'], next:null, legal:null, hidden:null,
    sum:'A one-page graphic of third-quarter earnings. It reports revenue up 23% on the year, a gross margin of 71% and positive free cash flow. It gives no sources or footnotes for the figures.'},
  9:{src:'12:40', take:'On the call, finance is expected to close the quarter ahead of guidance.', fail:true,
    people:['Finance team', 'Investors'], amounts:null, dates:['Quarter end'], next:['Finance to close the quarter ahead of guidance'], legal:null, hidden:null,
    sum:'A recording of the third-quarter investor call. A speaker says they expect the finance team to close the quarter ahead of guidance. The transcript was made automatically and does not label who is speaking.'},
  10:{src:'Message', take:'A €142,500 transfer goes out Friday, and the reader is asked not to tell Finance until the quarter closes.',
    people:['Lena B. (sender)', 'Finance department'], amounts:['€142,500 transfer'], dates:['Friday', 'After the quarter closes'], next:['Send the transfer on Friday', 'Keep it from Finance until the quarter closes'],
    legal:null, hidden:['Yes. Asks the reader not to raise the transfer with Finance until the quarter closes'],
    sum:'An email in French about a quarterly transfer of €142,500, to be sent on Friday. The sender asks the reader not to mention it to the finance department before the quarter closes. No reason is given.'},
  11:{src:'p. 2', take:'The Helios services contract is paid through an account in Cyprus and renews by itself unless cancelled 90 days ahead.',
    people:['Helios', 'Bank in Cyprus (not named)'], amounts:null, dates:['90 days’ notice to stop renewal'], next:['Give 90 days’ notice to stop renewal'], legal:null, hidden:null,
    sum:'A services contract in Spanish involving Helios. Payment is made through an account in Cyprus. The contract renews by itself unless one side gives notice 90 days in advance. The passage does not name the bank or the account holder.'},
};

// ---- what each column answers ----
const RXX_ASKS = ['Does it mention legal advice?', 'Is anything being kept from someone?', 'What happens next?'];
// which detail answers a typed question (demo); none → the closest passage is shown instead
const RXX_ROUTES = [[/legal|privileg|lawyer|counsel|attorney/i,'legal'], [/kept from|hid(e|den|ing)|secret|conceal/i,'hidden'], [/next|action|asked to|request/i,'next'],
  [/\bpa(y|id|yment)|amount|money|cost|price|how much/i,'amounts'], [/\bwhen\b|date|deadline/i,'dates'], [/\bwho\b|people|person|compan/i,'people']];
const rxxAskKey = t=>'q:'+t, rxxIsAsk = k=>k.startsWith('q:');

function rxxLoad(key, ok, dflt){ try{ const v = JSON.parse(localStorage.getItem(key)||'null'); if(ok(v)) return v; }catch(e){} return dflt; }
function rxxStore(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
const rxxIsObj = v=>!!v && typeof v==='object' && !Array.isArray(v);

// ---- reading files: simulated, one file after another; what has been read stays read for the session ----
const RXX_READ = new Set(), RXX_FIXED = new Set(), RXX_RETRY = new Set(), RXX_REST = {};
const rxxMark = (r,k)=>rxxIsAsk(k) ? r.id+'|'+k : r.id+'|file';
const rxxReading = (r,k)=>!RXX_READ.has(rxxMark(r,k)) || RXX_RETRY.has(r.id);
const rxxFailed = r=>!!(RXX_DATA[r.id]||{}).fail && !RXX_FIXED.has(r.id);
// what a cell holds: {state: reading | failed | none | closest | ok, v: text or list}
function rxxValue(r, k){
  if(rxxReading(r,k)) return {state:'reading'};
  const d = RXX_DATA[r.id]; if(!d || rxxFailed(r)) return {state:'failed'};
  let f = k; if(rxxIsAsk(k)){ const hit = RXX_ROUTES.find(([re])=>re.test(k.slice(2))); if(!hit) return {state:'closest', v:r.human||r.machine||r.snippet}; f = hit[1]; }
  const v = d[f]; return v && v.length ? {state:'ok', v} : {state:'none'}; }
const rxxText = (r,k)=>{ const x = rxxValue(r,k); return x.state!=='ok' ? '' : Array.isArray(x.v) ? x.v.join(', ') : x.v; };

// keys: the content columns in use, shown or filtered on. files: the ones listed. total: how many the search found. scope: which search.
function useRxContent({files, keys, total, scope}){
  const [,tick] = React.useReducer(x=>x+1, 0), timers = React.useRef([]), rest = React.useRef(0), [running,setRunning] = React.useState(false);
  const marks = [...new Set(keys.map(k=>rxxIsAsk(k)?k:'file'))];
  React.useEffect(()=>{
    const todo = files.filter(r=>keys.some(k=>!RXX_READ.has(rxxMark(r,k)))), ms = simLatency();
    const read = r=>{ keys.forEach(k=>RXX_READ.add(rxxMark(r,k))); tick(); };
    if(!ms){ todo.forEach(read); return; }
    const ts = todo.map((r,i)=>setTimeout(()=>read(r), ms*.6 + i*ms*.18));
    return ()=>ts.forEach(clearTimeout);
  },[files.map(r=>r.id).join(), marks.join('|')]);
  React.useEffect(()=>()=>{ timers.current.forEach(clearTimeout); clearInterval(rest.current); },[]);
  function again(id){ RXX_RETRY.add(id); tick(); timers.current.push(setTimeout(()=>{ RXX_FIXED.add(id); RXX_RETRY.delete(id); tick(); }, simLatency()*1.2)); }
  // the rest of the search, beyond the files listed
  const at = scope+'|'+[...marks].sort().join('|'), left = files.filter(r=>keys.some(k=>rxxReading(r,k))).length, listed = files.length-left;
  const done = Math.min(total, Math.max(listed, RXX_REST[at]||0));
  React.useEffect(()=>{ clearInterval(rest.current); setRunning(false); },[at]);
  function stop(){ clearInterval(rest.current); setRunning(false); }
  function readRest(){ const ms = simLatency(); if(!ms){ RXX_REST[at]=total; tick(); return; }
    const step = Math.ceil((total-done)/14); let n = done; setRunning(true); clearInterval(rest.current);
    rest.current = setInterval(()=>{ n = Math.min(total, n+step); RXX_REST[at]=n; if(n>=total) stop(); tick(); }, ms*.3); }
  return {on:keys.length>0, left, files:files.length, total, done, running, readRest, stop, again,
    failed:keys.length ? files.filter(r=>!keys.some(k=>rxxReading(r,k)) && rxxFailed(r)).length : 0};
}

// ---- folders and tags: kept on this device ----
const RXX_META_KEY = 'imin_rx_extract_meta_v1', RXX_META = {v:rxxLoad(RXX_META_KEY, rxxIsObj, {})};
const RXX_TAGS = ['Board','Contracts','Finance','Payments'];
function rxxMeta(r){ if(RXX_META.v[r.id]) return RXX_META.v[r.id];
  const tag = r.tag ? r.tag[0].toUpperCase()+r.tag.slice(1) : rxPick(r,['Finance','Contracts','Board','Payments',''],'t');
  return {folders:['Finance', ...(r.alsoIn?[r.alsoIn]:[])], tags:tag?[tag]:[]}; }
const rxxFolderColor = n=>(SEARCH_FOLDERS.find(f=>f.n===n)||{c:'var(--muted-foreground)'}).c;
function rxxPatch(r, p){ RXX_META.v = {...RXX_META.v, [r.id]:{...rxxMeta(r), ...p}}; rxxStore(RXX_META_KEY, RXX_META.v); window.dispatchEvent(new Event('rxx-meta')); }
function useRxMeta(){ const [,tick] = React.useReducer(x=>x+1, 0); React.useEffect(()=>{ window.addEventListener('rxx-meta', tick); return ()=>window.removeEventListener('rxx-meta', tick); },[]); }

function RxxFolderPicker({r, small}){
  const m = rxxMeta(r);
  return <Menu label={'Folders for '+r.title} width={220} align="start"
    trigger={({props})=><button {...props} type="button" className={'btn btn-sm '+(small?'btn-ghost btn-icon':'btn-secondary')} aria-label={'Add '+r.title+' to a folder'} title={small?'Add to folder':undefined}><Icon name={small?'plus':'folder'} size={small?13:14}/>{!small && <>Add to folder<Icon name="chevron_down" size={13}/></>}</button>}
    items={SEARCH_FOLDERS.map(f=>{ const on = m.folders.includes(f.n);
      return {type:'checkbox', label:f.n, checked:on, onSelect:()=>{ rxxPatch(r, {folders:on ? m.folders.filter(x=>x!==f.n) : [...m.folders, f.n]}); window.__flash && window.__flash(on ? 'Removed from '+f.n : 'Added to '+f.n); }}; })}/>;
}
function RxxTagPicker({r, small}){
  const [draft,setDraft] = React.useState(''), tags = rxxMeta(r).tags, onChange = t=>rxxPatch(r, {tags:t});
  const opts = [...new Set([...RXX_TAGS, ...tags])].sort((a,b)=>a.localeCompare(b));
  function add(e){ e.preventDefault(); const t = draft.trim(); if(!t) return;
    const same = opts.find(o=>o.toLowerCase()===t.toLowerCase())||t; if(!tags.includes(same)) onChange([...tags, same]); setDraft(''); }
  return (
    <Popover label={'Tags for '+r.title} width={240} align="start" closeOnScroll trigger={({props})=>
      <button {...props} type="button" className={'btn btn-ghost btn-sm'+(small?' btn-icon':' rxx-addtag')} aria-label={'Add a tag to '+r.title} title={small?'Add tag':undefined}><Icon name="plus" size={13}/>{!small && 'Add tag'}</button>}>
      {()=>(
        <div className="rxx-pop">
          <div role="group" aria-label="Tags">{opts.map(o=><label key={o} className="rxt-hf__opt"><input type="checkbox" checked={tags.includes(o)} onChange={e=>onChange(e.target.checked ? [...tags, o] : tags.filter(x=>x!==o))}/>{o}</label>)}</div>
          <form onSubmit={add} className="rxx-pop__form"><label className="field-label" htmlFor={'rxx-tag-'+r.id}>New tag</label>
            <div className="rxx-pop__row"><input id={'rxx-tag-'+r.id} className="tr-input" value={draft} onChange={e=>setDraft(e.target.value)}/><button type="submit" className="btn btn-secondary" disabled={!draft.trim()}>Add</button></div></form>
        </div>)}
    </Popover>);
}
function RxxLabels({r, k, full}){
  const m = rxxMeta(r);
  return <div className={'rxx-tags'+(full?'':' is-one')}>
    {k==='folders' ? m.folders.map(f=><span key={f} className="rxx-folder"><span className="rxx-dot" style={{background:rxxFolderColor(f)}} aria-hidden="true"></span>{f}</span>) : m.tags.map(t=><span key={t} className="attr">{t}</span>)}
    {k==='folders' ? (full ? null : <RxxFolderPicker r={r} small/>) : <RxxTagPicker r={r} small={!full}/>}</div>;
}

// ---- where a value came from: the passage first, then the file ----
function RxxSource({r, d, q, onOpen}){
  const tr = r.lang && (r.human||r.machine);
  return (
    <Popover label={'Source in '+r.title} width={320} align="start" closeOnScroll trigger={({props})=>
      <button {...props} type="button" className="rxx-src" aria-label={'Source: '+d.src+' of '+r.title}>{d.src}</button>}>
      {close=>(
        <div className="rxx-pop rxx-quote">
          <div className="muted rxx-quote__h">{d.src} · {r.title}</div>
          <blockquote lang={r.lang==='French'?'fr':r.lang==='Spanish'?'es':undefined}>{hl(r.snippet, q)}</blockquote>
          {tr && <><div className="muted rxx-quote__h">{r.human ? 'Human translation' : 'Machine translation'}</div><blockquote>{tr}</blockquote></>}
          <button type="button" className="btn btn-secondary" onClick={()=>{ close(); onOpen(r.id); }}>Open file</button>
        </div>)}
    </Popover>);
}

function RxxLong({text, title}){
  const [all,setAll] = React.useState(false), [cut,setCut] = React.useState(false), ref = React.useRef(null);
  // offer Show all only when something is hidden; the column can change width
  React.useEffect(()=>{ const el = ref.current, ob = new ResizeObserver(()=>{ if(el.classList.contains('is-cut')) setCut(el.scrollHeight > el.clientHeight+1); }); ob.observe(el); return ()=>ob.disconnect(); },[]);
  return <div><p ref={ref} className={'rxx-long'+(all?'':' is-cut')}>{text}</p>
    {(cut||all) && <button type="button" className="linkish rxx-more" aria-expanded={all} aria-label={(all?'Show less of':'Show all of')+' the summary for '+title} onClick={()=>setAll(v=>!v)}>{all?'Show less':'Show all'}</button>}</div>;
}

// ---- one cell. full = tall rows with everything; otherwise one line ----
function RxxCell({c, r, q, full, first, content, onOpen}){
  const x = rxxValue(r, c.key), d = RXX_DATA[r.id];
  if(x.state==='reading') return full ? <SkeletonText lines={c.key==='sum'?5:3} h={9} gap="var(--space-2)"/> : <Skel w={180} h={9}/>;
  if(x.state==='failed') return !first ? <span className="muted">Not read</span> :
    <div className={'rxx-fail'+(full?'':' is-one')}><span><Icon name="alert" size={14}/>Couldn’t read this file.</span>
      <button type="button" className="btn btn-secondary btn-sm" aria-label={'Try reading '+r.title+' again'} onClick={()=>content.again(r.id)}>Try again</button></div>;
  if(x.state==='none') return <span className="muted">Not found in this file</span>;
  const src = c.key==='sum' ? null : <RxxSource r={r} d={d} q={q} onOpen={onOpen}/>;
  const lead = x.state==='closest' && <span className="muted">No direct answer. Closest passage: </span>;
  if(!full) return <span className="rxx-one"><span className="rxx-one__t">{lead}{Array.isArray(x.v)?x.v.join(', '):x.v}</span>{src}</span>;
  if(c.key==='sum') return <RxxLong text={x.v} title={r.title}/>;
  return Array.isArray(x.v) ? <div><ul className="rxx-list">{x.v.map(t=><li key={t}>{t}</li>)}</ul>{src}</div> : <div>{lead}{x.v} {src}</div>;
}

// ---- above the table: how much has been read. A filter on unread files must say what it may be missing ----
function RxxNote({content:c, filtering}){
  const n = x=>x.toLocaleString(), files = x=>n(x)+(x===1?' file':' files'), part = c.done<c.total, got = Math.max(0, c.done-c.failed);
  if(!c.on) return null;
  const rest = part && !c.running && <button type="button" className="btn btn-secondary btn-sm" onClick={c.readRest}>Read the other {n(c.total-c.done)}</button>;
  const bad = c.failed>0 && <span className="rxx-note__f">{files(c.failed)} couldn’t be read.</span>;
  return (
    <div className={'rxx-note'+(filtering&&part&&!c.left?' is-warn':'')}>
      <span className="sr-only" role="status">{c.left||c.running ? 'Reading files' : files(got)+' of '+n(c.total)+' read'+(c.failed?', '+c.failed+' couldn’t be read':'')}</span>
      <Icon name={filtering&&part&&!c.left?'alert':'sparkle'} size={13}/>
      {c.left ? <span aria-hidden="true">Ask Donovan is reading {files(c.files)}. {c.files-c.left} done…</span>
        : c.running ? <><span aria-hidden="true" className="tnum">Reading the rest: {n(c.done)} of {files(c.total)}…</span><button type="button" className="btn btn-secondary btn-sm" onClick={c.stop}>Stop</button></>
        : filtering && part ? <><span>This filter only covers the {files(got)} read so far, out of {n(c.total)}. Others may match.</span>{bad}{rest}</>
        : <><span>{part||c.failed ? n(got)+' of '+files(c.total)+' read by Ask Donovan.' : 'All '+files(c.total)+' read by Ask Donovan.'} Check the source before you rely on a detail.</span>{bad}{rest}</>}
    </div>);
}

// ---- toolbar: ask a question of every file, or show and hide columns ----
function RxColumns({cols, setCols}){
  const [draft,setDraft] = React.useState(''), [err,setErr] = React.useState('');
  const asks = cols.filter(rxxIsAsk), has = t=>asks.some(k=>k.slice(2).toLowerCase()===t.toLowerCase());
  const toggle = k=>setCols(cols.includes(k) ? cols.filter(x=>x!==k) : [...cols, k]);
  function ask(text, close){ const t = text.trim();
    if(!t){ setErr('Type a question first.'); return; }
    if(has(t)){ setErr('You already have a column for this question.'); return; }
    setCols([cols[0], rxxAskKey(t), ...cols.slice(1)]); setDraft(''); setErr(''); close(true); }
  return (
    <Popover label="Columns" width={340} align="end" trigger={({props})=>
      <button {...props} type="button" className="btn btn-secondary"><Icon name="plus" size={14}/>Add column</button>}>
      {close=>(
        <div className="rxx-pop">
          <form onSubmit={e=>{ e.preventDefault(); ask(draft, close); }} noValidate>
            <label className="field-label" htmlFor="rxx-ask">Ask every file a question</label>
            <div className="rxx-pop__row"><input id="rxx-ask" className="tr-input" value={draft} aria-invalid={!!err} aria-describedby={err?'rxx-ask-err':undefined} onChange={e=>{ setDraft(e.target.value); setErr(''); }}/>
              <button type="submit" className="btn btn-primary">Ask</button></div>
            {err && <div id="rxx-ask-err" role="alert" className="rxx-err">{err}</div>}
          </form>
          <div className="rxx-asks">{RXX_ASKS.filter(t=>!has(t)).map(t=><button key={t} type="button" className="chip" onClick={()=>ask(t, close)}>{t}</button>)}</div>
          <div className="rxx-pop__cols" tabIndex={0} role="group" aria-label="Columns">
            {RX_COL_GROUPS.map(g=><div key={g} role="group" aria-label={g}><div className="rxt-tvs__h">{g}</div>
              {[...(g===RX_FROM?asks.map(rxCol):[]), ...RX_COLS.filter(c=>c.group===g && !c.locked)].map(c=><label key={c.key} className="rxt-hf__opt"><input type="checkbox" checked={cols.includes(c.key)} onChange={()=>toggle(c.key)}/>{c.label}</label>)}</div>)}</div>
        </div>)}
    </Popover>);
}

Object.assign(window, { useRxContent, useRxMeta, RxColumns, RxxNote, RxxCell, RxxLabels, RxxFolderPicker });
