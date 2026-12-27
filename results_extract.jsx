// results_extract.jsx — Content Explorer results: Extract view (D-169)
// One roomy row per file: who and where it's from on the left, then what Ask Donovan pulled out of it, one column each.
// - Columns: a set of ready-made ones, plus any question the reader types ("Does it mention legal advice?"), asked of every file.
// - Every extracted value carries its source. Opening the source shows the passage before the reader opens the file.
// - Three outcomes per cell, never a blank: still reading (skeleton), not found in this file, couldn't read (Try again).
// - Columns are remembered on this device. Folders and tags changed here are too.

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

// ---- columns ----
// w = width in px; ai = read from the file by Ask Donovan
const RXX_COLS = [
  {key:'take', label:'Key takeaway', w:300, ai:true},
  {key:'people', label:'People and organizations', w:210, ai:true},
  {key:'folders', label:'Folders and tags', w:200},
  {key:'sum', label:'Summary', w:340, ai:true},
  {key:'amounts', label:'Amounts', w:200, ai:true},
  {key:'dates', label:'Dates', w:200, ai:true},
  {key:'next', label:'Actions and requests', w:240, ai:true},
];
const RXX_DEFAULT = ['take','sum','folders','people'];
const RXX_ASKS = ['Does it mention legal advice?', 'Is anything being kept from someone?', 'What happens next?'];
// which extracted field answers a typed question (demo); none → the closest passage is shown instead
const RXX_ROUTES = [[/legal|privileg|lawyer|counsel|attorney/i,'legal'], [/kept from|hid(e|den|ing)|secret|conceal/i,'hidden'], [/next|action|asked to|request/i,'next'],
  [/\bpa(y|id|yment)|amount|money|cost|price|how much/i,'amounts'], [/\bwhen\b|date|deadline/i,'dates'], [/\bwho\b|people|person|compan/i,'people']];
const rxxAskKey = t=>'q:'+t;
const rxxCol = k=>RXX_COLS.find(c=>c.key===k) || (k.startsWith('q:') ? {key:k, label:k.slice(2), w:260, ai:true, ask:true} : null);

const RXX_COLS_KEY = 'imin_rx_extract_v1', RXX_META_KEY = 'imin_rx_extract_meta_v1';
function rxxLoad(key, ok, dflt){ try{ const v = JSON.parse(localStorage.getItem(key)||'null'); if(ok(v)) return v; }catch(e){} return dflt; }
function rxxStore(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
function useRxxCols(){
  const [cols,setCols] = React.useState(()=>rxxLoad(RXX_COLS_KEY, v=>Array.isArray(v) && v.every(k=>typeof k==='string'), RXX_DEFAULT).filter(rxxCol));
  return [cols, next=>{ setCols(next); rxxStore(RXX_COLS_KEY, next); }];
}

// ---- reading files: simulated, one file after another; what has been read stays read for the session ----
const RXX_READ = new Set(), RXX_FIXED = new Set();
const rxxFailed = r=>!!(RXX_DATA[r.id]||{}).fail && !RXX_FIXED.has(r.id);
function useRxxRead(list, cols){
  const [,setN] = React.useState(0);
  const ai = cols.filter(k=>rxxCol(k).ai);
  const isRead = (r,k)=>RXX_READ.has(r.id+'|'+k);
  React.useEffect(()=>{
    const todo = list.filter(r=>ai.some(k=>!isRead(r,k))), ms = simLatency();
    const read = r=>{ ai.forEach(k=>RXX_READ.add(r.id+'|'+k)); setN(x=>x+1); };
    if(!ms){ todo.forEach(read); return; }
    const ts = todo.map((r,i)=>setTimeout(()=>read(r), ms*.6 + i*ms*.18));
    return ()=>ts.forEach(clearTimeout);
  },[list.map(r=>r.id).join(), ai.join('|')]);
  const [retry,setRetry] = React.useState([]);
  const timers = React.useRef([]);
  React.useEffect(()=>()=>timers.current.forEach(clearTimeout),[]);
  function again(ids){
    setRetry(x=>[...x, ...ids]);
    timers.current.push(setTimeout(()=>{ ids.forEach(id=>RXX_FIXED.add(id)); setRetry(x=>x.filter(id=>!ids.includes(id))); }, simLatency()*1.2));
  }
  const reading = (r,k)=>!isRead(r,k) || retry.includes(r.id);
  return {reading, again, left:list.filter(r=>ai.some(k=>reading(r,k))).length, failed:list.filter(r=>ai.length && !ai.some(k=>reading(r,k)) && rxxFailed(r))};
}

// ---- folders and tags ----
function rxxMeta(all, r){ const m = all[r.id];
  if(m) return m;
  const tag = RX_COL.tags.get(r);
  return {folders:['Finance', ...(r.alsoIn?[r.alsoIn]:[])], tags:tag?[tag]:[]}; }
const RXX_TAGS = ['Board','Contracts','Finance','Payments'];
const rxxFolderColor = n=>(SEARCH_FOLDERS.find(f=>f.n===n)||{c:'var(--muted-foreground)'}).c;

function RxxTagPicker({r, tags, onChange}){
  const [draft,setDraft] = React.useState('');
  const opts = [...new Set([...RXX_TAGS, ...tags])].sort((a,b)=>a.localeCompare(b));
  function add(e){ e.preventDefault(); const t = draft.trim(); if(!t) return;
    const same = opts.find(o=>o.toLowerCase()===t.toLowerCase())||t; if(!tags.includes(same)) onChange([...tags, same]); setDraft(''); }
  return (
    <Popover label={'Tags for '+r.title} width={240} align="start" closeOnScroll trigger={({props})=>
      <button {...props} type="button" className="btn btn-ghost btn-sm rxx-addtag" aria-label={'Add a tag to '+r.title}><Icon name="plus" size={13}/>Add tag</button>}>
      {()=>(
        <div className="rxx-pop">
          <div role="group" aria-label="Tags">{opts.map(o=><label key={o} className="rxt-hf__opt"><input type="checkbox" checked={tags.includes(o)} onChange={e=>onChange(e.target.checked ? [...tags, o] : tags.filter(x=>x!==o))}/>{o}</label>)}</div>
          <form onSubmit={add} className="rxx-pop__form"><label className="field-label" htmlFor={'rxx-tag-'+r.id}>New tag</label>
            <div className="rxx-pop__row"><input id={'rxx-tag-'+r.id} className="tr-input" value={draft} onChange={e=>setDraft(e.target.value)}/><button type="submit" className="btn btn-secondary" disabled={!draft.trim()}>Add</button></div></form>
        </div>)}
    </Popover>);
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

// ---- the view ----
function RxExtract({list, status, q, cols, setCols, sel, onTick, onTickAll, onOpen, flags, setFlags, fmap, setFmap}){
  const {reading, again, left, failed} = useRxxRead(list, cols);
  const [meta,setMeta] = React.useState(()=>rxxLoad(RXX_META_KEY, v=>v && typeof v==='object' && !Array.isArray(v), {}));
  const patch = (r, p)=>setMeta(m=>{ const n = {...m, [r.id]:{...rxxMeta(m,r), ...p}}; rxxStore(RXX_META_KEY, n); return n; });
  const cs = cols.map(rxxCol).filter(Boolean), firstAi = (cs.find(c=>c.ai)||{}).key;
  const ids = list.map(r=>r.id), every = ids.length>0 && ids.every(id=>sel.includes(id)), some = !every && ids.some(id=>sel.includes(id));
  const box = React.useRef(null);
  React.useEffect(()=>{ if(box.current) box.current.indeterminate = some; },[some]);
  const files = n=>n+(n===1?' file':' files');

  function fileCell(r){
    const m = rxxMeta(meta, r);
    return (
      <div className="rxx-file">
        <input type="checkbox" checked={sel.includes(r.id)} onChange={()=>onTick(r.id)} aria-label={'Select '+r.title}/>
        <div className="rxx-file__b">
          <button type="button" className="rxx-file__t" onClick={()=>onOpen(r.id)}><Icon name={TYPE_ICON[r.type]||'file'} size={15}/><span>{r.title}</span></button>
          <div className="rxx-file__m">{PEOPLE[r.who].name} · {r.time} · {r.size}{r.lang?' · '+r.lang:''}</div>
          <RxPath path={r.path}/>
          <div className="rxx-file__m rxx-file__id"><FileUid name={r.title}/><RxStatus s={status[r.id]}/></div>
          <div className="rxx-file__a">
            <Menu label={'Folders for '+r.title} width={220} align="start"
              trigger={({props})=><button {...props} type="button" className="btn btn-secondary btn-sm" aria-label={'Add '+r.title+' to a folder'}><Icon name="folder" size={14}/>Add to folder<Icon name="chevron_down" size={13}/></button>}
              items={SEARCH_FOLDERS.map(f=>{ const on = m.folders.includes(f.n);
                return {type:'checkbox', label:f.n, checked:on, onSelect:()=>{ patch(r, {folders:on ? m.folders.filter(x=>x!==f.n) : [...m.folders, f.n]}); window.__flash && window.__flash(on ? 'Removed from '+f.n : 'Added to '+f.n); }}; })}/>
            <FlagMenu rid={r.id} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>
          </div>
        </div>
      </div>);
  }
  function cell(c, r){
    const d = RXX_DATA[r.id];
    if(c.key==='folders'){ const m = rxxMeta(meta, r);
      return <div className="rxx-tags">
        {m.folders.map(f=><span key={f} className="rxx-folder"><span className="rxx-dot" style={{background:rxxFolderColor(f)}} aria-hidden="true"></span>{f}</span>)}
        {m.tags.map(t=><span key={t} className="attr">{t}</span>)}
        <RxxTagPicker r={r} tags={m.tags} onChange={tags=>patch(r,{tags})}/></div>; }
    if(reading(r, c.key)) return <SkeletonText lines={c.key==='sum'?5:3} h={9} gap="var(--space-2)"/>;
    if(!d || rxxFailed(r)) return c.key!==firstAi ? <span className="muted">Not read</span> :
      <div className="rxx-fail"><span><Icon name="alert" size={14}/>Couldn’t read this file.</span>
        <button type="button" className="btn btn-secondary btn-sm" aria-label={'Try reading '+r.title+' again'} onClick={()=>again([r.id])}>Try again</button></div>;
    const src = <RxxSource r={r} d={d} q={q} onOpen={onOpen}/>;
    if(c.key==='sum') return <RxxLong text={d.sum} title={r.title}/>;
    let v = d[c.key];
    if(c.ask){ const hit = RXX_ROUTES.find(([re])=>re.test(c.label));
      if(!hit) return <div><span className="muted">No direct answer. Closest passage: </span>{r.human||r.machine||r.snippet} {src}</div>;
      v = d[hit[1]]; }
    if(!v || !v.length) return <span className="muted">Not found in this file</span>;
    return typeof v==='string' ? <div>{v} {src}</div>
      : <div><ul className="rxx-list">{v.map(x=><li key={x}>{x}</li>)}</ul>{src}</div>;
  }

  return (
    <div className="rxx" role="region" aria-label="Extracted details" tabIndex={0}>
      <div className="rxx-note">
        <span className="sr-only" role="status">{left ? 'Reading files' : files(list.length-failed.length)+' read'+(failed.length ? ', '+failed.length+' couldn’t be read' : '')}</span>
        <Icon name="sparkle" size={13}/>
        {left ? <span aria-hidden="true">Ask Donovan is reading {files(list.length)}. {list.length-left} done…</span>
          : <span>Details pulled out by Ask Donovan. Check the source before you rely on them.</span>}
        {!left && failed.length>0 && <span className="rxx-note__f">{files(failed.length)} couldn’t be read.</span>}
      </div>
      <table className="rxx-table" aria-busy={left>0} style={{minWidth:340+cs.reduce((n,c)=>n+c.w,0)}}>
        <colgroup><col style={{width:340}}/>{cs.map(c=><col key={c.key} style={{width:c.w}}/>)}</colgroup>
        <thead><tr>
          <th scope="col" className="rxx-first"><span className="rxx-th"><input ref={box} type="checkbox" checked={every} onChange={()=>onTickAll(every?[]:ids)} aria-label="Select all files"/>File</span></th>
          {cs.map(c=><th key={c.key} scope="col"><span className="rxx-th"><span className="rxx-th__t">{c.label}</span>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={'Remove the '+c.label+' column'} title="Remove column" onClick={()=>setCols(cols.filter(k=>k!==c.key))}><Icon name="x" size={14}/></button></span></th>)}
        </tr></thead>
        <tbody>{list.map(r=>(
          <tr key={r.id} className={sel.includes(r.id)?'is-sel':undefined}>
            <th scope="row" className="rxx-first">{fileCell(r)}</th>
            {cs.map(c=><td key={c.key}>{cell(c, r)}</td>)}
          </tr>))}</tbody>
      </table>
    </div>);
}

// ---- toolbar: choose columns, or ask a question of every file ----
function RxExtractColumns({cols, setCols}){
  const [draft,setDraft] = React.useState('');
  const [err,setErr] = React.useState('');
  const asks = cols.filter(k=>k.startsWith('q:'));
  const has = t=>asks.some(k=>k.slice(2).toLowerCase()===t.toLowerCase());
  const toggle = k=>setCols(cols.includes(k) ? cols.filter(x=>x!==k) : [...cols, k]);
  function ask(text, close){ const t = text.trim();
    if(!t){ setErr('Type a question first.'); return; }
    if(has(t)){ setErr('You already have a column for this question.'); return; }
    setCols([rxxAskKey(t), ...cols]); setDraft(''); setErr(''); close(true); }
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
          <div role="group" aria-label="Columns" className="rxx-pop__cols"><div className="rxt-tvs__h">Columns</div>
            {[...asks.map(rxxCol), ...RXX_COLS].map(c=><label key={c.key} className="rxt-hf__opt"><input type="checkbox" checked={cols.includes(c.key)} onChange={()=>toggle(c.key)}/>{c.label}</label>)}</div>
        </div>)}
    </Popover>);
}

Object.assign(window, { RxExtract, RxExtractColumns, useRxxCols });
