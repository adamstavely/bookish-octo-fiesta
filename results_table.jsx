// results_table.jsx — Content Explorer results: Table view with header filters and saved table views (D-145, D-172)
// - One table holds two kinds of column: facts the system has, and details read from inside the files (results_content.jsx, marked with a sparkle).
// - Built-in views: Standard (facts, compact rows) and Key details (what the files say, full rows). Any view can mix both.
// - Adding or removing a column changes the view for you until you save it, save it as a new view, or undo.
// - Columns come from a catalog (RX_COLS). A table view saves only: name, columns (Name always first), order, default sort, shared.
//   Filters are never saved: they belong to the search you're on.
// - Header filters sit in a row under the column names, fitted to the column: text "contains", a pick list, or presets for
//   dates and sizes. Each has an inline × and the toolbar shows "Clear all". Type and Status are the same filters as the
//   left panel (ftypes, review), so they stay in sync both ways; the rest also show as chips in the page header.
// - Header click sorts (natural order first, again to reverse), like the queues (D-144).

const rxH = s=>{ let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const rxPick = (r, arr, salt='')=>arr[rxH(r.title+salt)%arr.length];
function rxAgoMin(t){ const m = /(\d+)\s*(m|h|d|w|mo|y)/.exec(t||''); if(!m) return 0;
  return +m[1]*({m:1, h:60, d:1440, w:10080, mo:43200, y:525600}[m[2]]); }
function rxBytes(s){ const m = /([\d.]+)\s*(KB|MB|GB|B)/i.exec(s||''); if(!m) return 0; return +m[1]*({B:1, KB:1e3, MB:1e6, GB:1e9}[m[2].toUpperCase()]); }
const rxPerson = id=>(PEOPLE[id]||{name:id}).name;
const rxTypeLabel = r=>(RESULT_TYPES.find(t=>t.id===r.type)||{label:'Other'}).label;

// ---- the column catalog ----
// kind: text (contains) · pick (list) · date (presets) · size (presets) · num (presets)
const RX_COLS = [
  {key:'name', label:'Name', group:'File details', kind:'text', locked:true, get:r=>r.title},
  {key:'location', label:'Location', group:'File details', kind:'text', get:r=>r.path.join(' / ')},
  {key:'author', label:'Author', group:'File details', kind:'pick', get:r=>rxPerson(r.who)},
  {key:'modified', label:'Modified', group:'File details', kind:'date', get:r=>r.time, sortv:r=>rxAgoMin(r.time), dir0:1},
  {key:'size', label:'Size', group:'File details', kind:'size', get:r=>r.size, sortv:r=>rxBytes(r.size), dir0:-1},
  {key:'status', label:'Status', group:'File details', kind:'pick', get:(r,st)=>RX_STATUS[st[r.id]||'unprocessed'].label},
  // file details
  {key:'fileid', label:'File ID', group:'File details', kind:'text', get:r=>fileUid(r.title)},
  {key:'type', label:'Type', group:'File details', kind:'pick', get:r=>rxTypeLabel(r)},
  {key:'length', label:'Pages or duration', group:'File details', kind:'text', get:r=>r.type==='documents'?(rxH(r.title)%40+1)+' pages':(r.type==='audio'||r.type==='videos')?(rxH(r.title)%50+2)+':'+String(rxH(r.title)%60).padStart(2,'0'):r.dims||'', sortv:r=>r.type==='documents'?rxH(r.title)%40+1:(r.type==='audio'||r.type==='videos')?(rxH(r.title)%50+2)*60:0},
  {key:'language', label:'Language', group:'File details', kind:'pick', get:r=>rxPick(r,['English','English','English','Spanish','French','Arabic','Russian','German'],'l')},
  {key:'created', label:'Created', group:'File details', kind:'date', get:r=>{ const m = rxAgoMin(r.time)+(rxH(r.title)%30+1)*1440; return m<10080?Math.round(m/1440)+'d ago':m<43200?Math.round(m/10080)+'w ago':Math.round(m/43200)+'mo ago'; }, sortv:r=>rxAgoMin(r.time)+(rxH(r.title)%30+1)*1440, dir0:1},
  {key:'hash', label:'Hash (SHA-256)', group:'File details', kind:'text', get:r=>(rxH(r.title+'#').toString(16)+rxH(r.title+'$').toString(16)).slice(0,12)+'…', mono:true},
  // case details
  {key:'matter', label:'Matter', group:'Case details', kind:'pick', get:r=>rxPick(r,['Helios · 22-1187','Helios · 22-1187','Henderson · 21-0934'],'m')},
  {key:'custodian', label:'Custodian', group:'Case details', kind:'pick', get:r=>rxPerson(rxPick(r,Object.keys(PEOPLE),'c'))},
  {key:'class', label:'Classification', group:'Case details', kind:'pick', get:r=>rxPick(r,['Internal','Confidential','Confidential','Privileged'],'k')},
  {key:'folders', label:'Folders', group:'Case details', kind:'pick', w:170, vals:r=>rxxMeta(r).folders, get:r=>rxxMeta(r).folders.join(', ')},
  {key:'tags', label:'Tags', group:'Case details', kind:'pick', w:160, vals:r=>rxxMeta(r).tags, get:r=>rxxMeta(r).tags.join(', ')},
  {key:'decision', label:'Review decision', group:'Case details', kind:'pick', get:(r,st)=>({valuable:'Kept', not:'Set aside', blocked:'Blocked'})[st[r.id]]||''},
  {key:'reviewer', label:'Reviewed by', group:'Case details', kind:'pick', get:(r,st)=>st[r.id] && st[r.id]!=='unprocessed' ? rxPerson(rxPick(r,['tyler','maya','sam'],'r')) : ''},
  // processing
  {key:'ocr', label:'OCR', group:'Processing', kind:'pick', get:r=>r.type==='images'||r.type==='documents' ? rxPick(r,['Done','Done','Failed'],'o') : 'Not needed'},
  {key:'translated', label:'Translated', group:'Processing', kind:'pick', get:r=>rxPick(r,['No','No','No','Yes'],'tr')},
  {key:'transcribed', label:'Transcribed', group:'Processing', kind:'pick', get:r=>r.type==='audio'||r.type==='videos' ? rxPick(r,['Yes','Yes','No'],'ts') : 'Not needed'},
  {key:'dupes', label:'Duplicates', group:'Processing', kind:'num', get:r=>String(rxH(r.title+'d')%4), sortv:r=>rxH(r.title+'d')%4, dir0:-1},
  {key:'family', label:'Family', group:'Processing', kind:'pick', get:r=>r.type==='emails' ? 'Parent email' : rxPick(r,['','','Attachment'],'f')},
];
// read from inside the files: no sorting, because alphabetical order means little for sentences
const RX_FROM = 'From the content';
RX_COLS.push(...[['take','Key takeaway',300],['sum','Summary',340],['people','People and organizations',210],['amounts','Amounts',200],['dates','Dates mentioned',200],['next','Actions and requests',240]]
  .map(([key,label,w])=>({key, label, w, group:RX_FROM, kind:'text', ai:true, get:r=>rxxText(r,key)})));
const RX_COL = Object.fromEntries(RX_COLS.map(c=>[c.key,c]));
const RX_ASKED = {};   // a typed question is a column too
const rxCol = k=>RX_COL[k] || (k.startsWith('q:') ? RX_ASKED[k] || (RX_ASKED[k]={key:k, label:k.slice(2), w:260, group:RX_FROM, kind:'text', ai:true, ask:true, get:r=>rxxText(r,k)}) : null);
const RX_COL_GROUPS = [RX_FROM,'File details','Case details','Processing'];
const RX_COL_W = {text:200, pick:170, date:150, size:150, num:150};
const RX_DATE_P = [['24h','Last 24 hours',1440],['7d','Last 7 days',10080],['30d','Last 30 days',43200],['older','Older than 30 days',null]];
const RX_SIZE_P = [['s','Under 1 MB',0,1e6],['m','1 to 100 MB',1e6,1e8],['l','Over 100 MB',1e8,Infinity]];
const RX_NUM_P = [['0','None'],['1+','1 or more']];

// ---- saved table views ----
const RX_TV_KEY = 'imin_rx_tables_v1';
const RX_TV_STD = {id:'std', name:'Standard', cols:['name','location','author','modified','size','status'], sort:null, rows:'compact', builtin:true};
const RX_TV_KEYD = {id:'key', name:'Key details', cols:['name','take','sum','people','folders','tags'], sort:null, rows:'full', builtin:true};
const RX_TV_BUILTIN = [RX_TV_STD, RX_TV_KEYD];
function rxTvSeed(){ return [
  {id:'tv1', name:'Review columns', cols:['name','fileid','matter','custodian','class','status','reviewer'], sort:{key:'class', dir:1}, shared:true, owner:'maya'},
  {id:'tv2', name:'Translation check', cols:['name','fileid','language','translated','length','modified'], sort:{key:'language', dir:1}, shared:false, owner:'tyler'},
]; }
function rxTvLoad(){ try{ const v = JSON.parse(localStorage.getItem(RX_TV_KEY)||'null'); if(Array.isArray(v)) return v; }catch(e){} return rxTvSeed(); }
function rxTvSave(l){ try{ localStorage.setItem(RX_TV_KEY, JSON.stringify(l)); }catch(e){} }
const RX_ME = 'tyler';

// ---- header filters ----
// hf: {key: value}. text → string, pick → [values], date/size/num → preset id. Type and Status are routed to ftypes/review.
function rxHfMatch(r, hf, st){
  return Object.entries(hf).every(([k,v])=>{ const c = rxCol(k); if(!c || v==null || v==='' || (Array.isArray(v)&&!v.length)) return true;
    const val = c.get(r, st);
    if(c.kind==='text') return String(val).toLowerCase().includes(String(v).toLowerCase());
    if(c.vals){ const vs = c.vals(r); return (vs.length?vs:['—']).some(x=>v.includes(x)); }
    if(c.kind==='pick') return v.includes(val||'—');
    if(c.kind==='date'){ const m = c.sortv(r), p = RX_DATE_P.find(x=>x[0]===v); return !p ? true : p[2]==null ? m>43200 : m<=p[2]; }
    if(c.kind==='size'){ const b = rxBytes(val), p = RX_SIZE_P.find(x=>x[0]===v); return !p || (b>=p[2] && b<p[3]); }
    if(c.kind==='num') return v==='0' ? +val===0 : +val>=1;
    return true; });
}
function rxHfLabel(k, v){ const c = rxCol(k); if(!c) return '';
  if(c.kind==='text') return '“'+v+'”'; if(c.kind==='pick') return v.join(', ');
  const p = [...RX_DATE_P, ...RX_SIZE_P, ...RX_NUM_P].find(x=>x[0]===v); return p ? p[1] : v; }
const rxHfOn = v=>!(v==null || v==='' || (Array.isArray(v)&&!v.length));

// one header filter cell
function RxHf({col, value, onChange, options}){
  const on = rxHfOn(value);
  const clear = <button className="rxt-hf__x" aria-label={'Clear the '+col.label+' filter'} title="Clear" onClick={()=>onChange(col.kind==='pick'?[]:'')}><Icon name="x" size={12}/></button>;
  if(col.kind==='text') return (
    <div className={'rxt-hf'+(on?' is-on':'')}>
      <input aria-label={'Filter '+col.label} value={value||''} onChange={e=>onChange(e.target.value)} placeholder="Contains…"/>{on && clear}
    </div>);
  const presets = col.kind==='date' ? RX_DATE_P : col.kind==='size' ? RX_SIZE_P : col.kind==='num' ? RX_NUM_P : null;
  const shown = !on ? 'Any' : col.kind==='pick' ? (value.length===1 ? value[0] : value[0]+' +'+(value.length-1)) : (presets.find(p=>p[0]===value)||[])[1];
  return (
    <div className={'rxt-hf'+(on?' is-on':'')}>
      <Popover label={'Filter '+col.label} width={240} align="start" trigger={({props})=>
        <button {...props} className="rxt-hf__btn" aria-label={'Filter '+col.label+': '+shown}><span>{shown}</span><Icon name="chevron_down" size={12}/></button>}>
        {close=>(
          <div className="rxt-hf__pop" role="group" aria-label={col.label}>
            {presets ? presets.map(p=><label key={p[0]} className="rxt-hf__opt"><input type="radio" name={'hf-'+col.key} checked={value===p[0]} onChange={()=>{ onChange(p[0]); close(true); }}/>{p[1]}</label>)
              : options.map(o=><label key={o} className="rxt-hf__opt"><input type="checkbox" checked={(value||[]).includes(o)} onChange={e=>onChange(e.target.checked ? [...(value||[]), o] : (value||[]).filter(x=>x!==o))}/>{o}</label>)}
            {on && <button className="linkish rxt-hf__clear" onClick={()=>{ onChange(col.kind==='pick'?[]:''); close(true); }}>Clear</button>}
          </div>)}
      </Popover>
      {on && clear}
    </div>);
}

// ---- the table ----
function RxFileCell({r, status, full, cols, onOpen, flags, setFlags, fmap, setFmap}){
  const name = <button type="button" className="rxt-name" onClick={()=>onOpen(r.id)}><Icon name={TYPE_ICON[r.type]||'file'} size={15}/><span className="rxt-name__t">{r.title}</span></button>;
  if(!full) return name;
  // full rows also say what no column already says
  const no = k=>!cols.includes(k), facts = [no('author')&&rxPerson(r.who), no('modified')&&r.time, no('size')&&r.size, no('language')&&r.lang].filter(Boolean);
  return (
    <div className="rxx-file">{name}
      {facts.length>0 && <div className="rxx-file__m">{facts.join(' · ')}</div>}
      {no('location') && <RxPath path={r.path}/>}
      {(no('fileid')||no('status')) && <div className="rxx-file__m rxx-file__id">{no('fileid') && <FileUid name={r.title}/>}{no('status') && <RxStatus s={status[r.id]}/>}</div>}
      <div className="rxx-file__a"><RxxFolderPicker r={r}/><FlagMenu rid={r.id} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/></div>
    </div>);
}
function RxDataTable({list, all, status, q, bulk, sel, onTick, onTickAll, onOpen, tv, setCols, full, hf, setHf, content, loading, flags, setFlags, fmap, setFmap}){
  const cols = tv.cols.map(rxCol).filter(Boolean), firstAi = (cols.find(c=>c.ai)||{}).key;
  const [sort,setSort] = React.useState(tv.sort);
  React.useEffect(()=>{ setSort(tv.sort); },[tv.id]);
  const sc = sort && tv.cols.includes(sort.key) && rxCol(sort.key);
  const rows = !sc ? list : list.map((r,i)=>[r,i]).sort(([a,ia],[b,ib])=>{
    const x = sc.sortv ? sc.sortv(a) : sc.get(a,status), y = sc.sortv ? sc.sortv(b) : sc.get(b,status);
    const nx = x==null||x==='', ny = y==null||y===''; if(nx||ny) return nx&&ny ? ia-ib : nx ? 1 : -1;
    const c = typeof x==='string' ? x.localeCompare(y, undefined, {numeric:true, sensitivity:'base'}) : x-y; return c*sort.dir || ia-ib; }).map(p=>p[0]);
  const opts = c=>[...new Set(all.flatMap(r=>{ const v = c.vals ? c.vals(r) : [c.get(r,status)]; return v.length&&v[0] ? v : ['—']; }))].sort((a,b)=>a.localeCompare(b));
  const ids = list.map(r=>r.id), every = ids.length>0 && ids.every(id=>sel.includes(id)), some = !every && ids.some(id=>sel.includes(id));
  const box = React.useRef(null), scroller = React.useRef(null), had = React.useRef(tv.cols);
  React.useEffect(()=>{ if(box.current) box.current.indeterminate = some; },[some]);
  // a column just added is brought into view
  React.useEffect(()=>{ const was = had.current, el = scroller.current; had.current = tv.cols; if(!el || tv.cols.length!==was.length+1) return;
    el.scrollLeft = tv.cols[tv.cols.length-1]===was[was.length-1] ? 0 : el.scrollWidth; },[tv.cols.join('|')]);
  const filtering = Object.entries(hf).some(([k,v])=>rxHfOn(v) && (rxCol(k)||{}).ai);
  const w = c=>c.w || (c.key==='name' ? (full?340:300) : RX_COL_W[c.kind]);
  const cell = c=>r=>{
    if(c.key==='name') return <RxFileCell r={r} status={status} full={full} cols={tv.cols} onOpen={onOpen} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>;
    if(c.ai) return <RxxCell c={c} r={r} q={q} full={full} first={c.key===firstAi} content={content} onOpen={onOpen}/>;
    if(c.key==='folders'||c.key==='tags') return <RxxLabels r={r} k={c.key} full={full}/>;
    if(c.key==='status') return (status[r.id]||'unprocessed')==='unprocessed' ? <span className="muted">Unprocessed</span> : <RxStatus s={status[r.id]}/>;
    if(c.key==='fileid') return <FileUid name={r.title}/>;
    const v = c.get(r, status); return v ? <span className={c.mono?'rxt-mono':undefined}>{v}</span> : <span className="muted">—</span>; };
  // compact rows open the file wherever you click; full rows hold text to read and select, so only the name opens it
  const rowClick = r=>full ? undefined : e=>{ if(!e.currentTarget.contains(e.target) || e.target.closest('button,input,a,label')) return; bulk ? onTick(r.id) : onOpen(r.id); };
  return (
    <div className="rxt">
      <RxxNote content={content} filtering={filtering}/>
      <div className="rxt-scroll" ref={scroller} role="region" aria-label="Results table" tabIndex={0}>
        <table className={'rxt-table '+(full?'is-full':'is-compact')} aria-busy={loading||content.left>0||undefined} style={full?{minWidth:44+cols.reduce((n,c)=>n+w(c),0)}:undefined}>
          {full && <colgroup><col style={{width:44}}/>{cols.map(c=><col key={c.key} style={{width:w(c)}}/>)}</colgroup>}
          <thead>
            <tr>
              <th className="rxt-sel"><input ref={box} type="checkbox" checked={every} disabled={!ids.length} onChange={()=>onTickAll(every?[]:ids)} aria-label="Select all files"/></th>
              {cols.map((c,i)=>{ const on = sc && sort.key===c.key, dir = on ? sort.dir : (c.dir0||1);
                return <th key={c.key} scope="col" className={i===0?'rxt-sticky':undefined} aria-sort={c.ai?undefined:on?(sort.dir>0?'ascending':'descending'):'none'}>
                  <span className="rxt-th">{c.ai ? <span className="rxt-th__t"><Icon name="sparkle" size={12}/>{c.label}</span>
                    : <button className={'queue__sort'+(on?' is-on':'')} onClick={()=>setSort(on ? {key:c.key, dir:-sort.dir} : {key:c.key, dir:c.dir0||1})}>{c.label}
                    <Icon name="chevron_down" size={13} style={{transform:dir>0?'rotate(180deg)':'none',opacity:on?1:.35}}/></button>}
                    {!c.locked && <button type="button" className="rxt-th__x" aria-label={'Remove the '+c.label+' column'} title="Remove column" onClick={()=>setCols(tv.cols.filter(k=>k!==c.key))}><Icon name="x" size={13}/></button>}</span></th>; })}
            </tr>
            <tr className="rxt-frow">
              <th className="rxt-sel"></th>
              {cols.map((c,i)=><th key={c.key} className={i===0?'rxt-sticky':undefined}>
                <RxHf col={c} value={hf[c.key]} onChange={v=>setHf(c.key, v)} options={c.kind==='pick'?opts(c):null}/></th>)}
            </tr>
          </thead>
          <tbody>
            {loading ? [0,1,2,3,4,5].map(i=><tr key={i}><td className="rxt-sel"></td>{cols.map((c,j)=><td key={c.key} className={j===0?'rxt-sticky':undefined}><Skel w={j===0?220:90+(i*37+j*53)%60} h={10}/></td>)}</tr>)
            : rows.length===0 ? <tr className="rxt-none"><td colSpan={cols.length+1}><div>{filtering && content.left>0 ? <EmptyState size="sm" icon="search" title="Still reading">Files that match appear here as they’re read.</EmptyState>
                : <EmptyState size="sm" icon="search" title="No files match these filters">{filtering && content.done<content.total ? 'Only '+content.done.toLocaleString()+' of '+content.total.toLocaleString()+' files have been read. Read the others, or clear a column filter.' : 'Clear a column filter above, or Clear all.'}</EmptyState>}</div></td></tr>
            : rows.map(r=>(
              <tr key={r.id} className={sel.includes(r.id)?'is-sel':undefined} onClick={rowClick(r)}>
                <td className="rxt-sel"><input type="checkbox" checked={sel.includes(r.id)} onChange={()=>onTick(r.id)} aria-label={'Select '+r.title}/></td>
                {cols.map((c,i)=>i===0 ? <th key={c.key} scope="row" className="rxt-sticky">{cell(c)(r)}</th> : <td key={c.key}>{cell(c)(r)}</td>)}
              </tr>))}
          </tbody>
        </table>
      </div>
    </div>);
}

// ---- table view picker: [View name ▾][+] ----
function RxTableViews({tvs, active, setActive, onNew, onEdit, onCopy, onSave, onSaveNew, onUndo}){
  const cur = active;
  const mine = tvs.filter(v=>v.owner===RX_ME), shared = tvs.filter(v=>v.owner!==RX_ME && v.shared);
  const item = (v, close)=>(
    <div key={v.id} className={'rxt-tv'+(v.id===cur.id?' is-on':'')}>
      <button className="rxt-tv__pick" onClick={()=>{ setActive(v.id); close(true); }}>
        {v.id===cur.id ? <Icon name="check" size={14}/> : <span style={{width:14}}></span>}<span className="rxt-tv__n">{v.name}</span>
        <span className="muted rxt-tv__m">{v.cols.length} columns{v.shared && v.owner===RX_ME?' · shared':''}{v.owner!==RX_ME && !v.builtin?' · '+rxPerson(v.owner).split(' ')[0]:''}</span></button>
      {v.builtin || v.owner!==RX_ME
        ? <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Copy '+v.name} title="Copy to a new view" onClick={()=>{ close(true); onCopy(v); }}><Icon name="copy" size={14}/></button>
        : <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Edit '+v.name} title="Edit" onClick={()=>{ close(true); onEdit(v); }}><Icon name="pen" size={14}/></button>}
    </div>);
  return (
    <div className="rxt-group" role="group" aria-label="Table view">
      <Popover label="Table views" width={300} align="end" trigger={({props})=>
        <button {...props} className="btn btn-secondary rxt-group__main" aria-label={'Table view: '+cur.name+(cur.changed?', changed':'')}><Icon name="columns" size={14}/><span className="rxt-group__n">{cur.name}</span>{cur.changed && <span className="muted">changed</span>}<Icon name="chevron_down" size={13}/></button>}>
        {close=>(
          <div className="rxt-tvs">
            {cur.changed && <div className="rxt-tvs__chg"><span>You changed the columns in “{cur.name}”.</span><div>
              {cur.owner===RX_ME && <button type="button" className="btn btn-primary btn-sm" onClick={()=>{ close(true); onSave(); }}>Save changes</button>}
              <button type="button" className={'btn btn-sm '+(cur.owner===RX_ME?'btn-secondary':'btn-primary')} onClick={()=>{ close(true); onSaveNew(); }}>Save as new view</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={()=>{ close(true); onUndo(); }}>Undo</button></div></div>}
            <div className="rxt-tvs__h">Built in</div>{RX_TV_BUILTIN.map(v=>item(v, close))}
            {mine.length>0 && <><div className="rxt-tvs__h">Yours</div>{mine.map(v=>item(v, close))}</>}
            {shared.length>0 && <><div className="rxt-tvs__h">Shared with you</div>{shared.map(v=>item(v, close))}</>}
          </div>)}
      </Popover>
      <button className="btn btn-secondary btn-icon rxt-group__plus" aria-label="New table view" title="New table view" onClick={onNew}><Icon name="plus" size={15}/></button>
    </div>);
}

// ---- new / edit a table view ----
function RxTableEditor({view, onClose, onSave, onDelete}){
  const [name,setName] = React.useState((view && view.name) || '');
  const [cols,setCols] = React.useState((view && view.cols) || ['name']);
  const [sortKey,setSortKey] = React.useState(view && view.sort ? view.sort.key : '');
  const [sortDir,setSortDir] = React.useState(view && view.sort ? view.sort.dir : 1);
  const [shared,setShared] = React.useState(view ? !!view.shared : false);
  const [rows,setRows] = React.useState((view && view.rows) || 'compact');
  const asks = React.useState(()=>cols.filter(rxxIsAsk))[0];   // questions in this view stay on the list after being unticked
  const [q,setQ] = React.useState('');
  const [drag,setDrag] = React.useState(null);
  const ql = q.trim().toLowerCase();
  const toggle = k=>{ if(rxCol(k).locked) return; setCols(c=>c.includes(k) ? c.filter(x=>x!==k) : [...c, k]); if(sortKey===k && cols.includes(k)) setSortKey(''); };
  const move = (k, d)=>setCols(c=>{ const i = c.indexOf(k), j = i+d; if(i<1 || j<1 || j>=c.length) return c; const n = [...c]; [n[i],n[j]] = [n[j],n[i]]; return n; });
  function dropOn(target){ if(!drag || drag===target || target==='name') return; setCols(c=>{ const n = c.filter(x=>x!==drag); n.splice(n.indexOf(target)+(c.indexOf(drag)<c.indexOf(target)?1:0), 0, drag); return n; }); setDrag(null); }
  const dup = rxTvLoad().some(v=>v.owner===RX_ME && v.name.trim().toLowerCase()===name.trim().toLowerCase() && (!view || v.id!==view.id));
  const ok = name.trim() && !dup && cols.length>=2;
  return (
    <Dialog onClose={onClose} size="lg" labelledBy="rxt-ed" dirty>
      <div className="dlg-head"><div><div id="rxt-ed" className="dlg-title">{view && view.id ? 'Edit table view' : 'New table view'}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Choose the columns and their order. Filters aren’t saved: they belong to each search.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="rxt-ed">
        <div className="rxt-ed__top">
          <label className="tb-field" style={{flex:'1 1 260px'}}><span>Name</span><input className="tr-input" autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Privilege review"/>
            {dup && <span className="tb-small" style={{color:'var(--warning-foreground)'}}>You already have a view with this name.</span>}</label>
          <label className="tb-check" style={{alignSelf:'flex-end',paddingBottom:'var(--space-2)'}}><input type="checkbox" checked={shared} onChange={e=>setShared(e.target.checked)}/>Share with my team</label>
        </div>
        <div className="rxt-ed__cols">
          <section className="rxt-ed__pane" aria-label="Available columns">
            <div className="rxt-ed__ph">Columns</div>
            <div className="tb-search" style={{margin:'0 0 var(--space-2)',flex:'none'}}><Icon name="search" size={14}/><input aria-label="Search columns" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search columns"/></div>
            <div className="rxt-ed__list">
              {RX_COL_GROUPS.map(g=>{ const cs = [...(g===RX_FROM?asks.map(rxCol):[]), ...RX_COLS].filter(c=>c.group===g && (!ql || c.label.toLowerCase().includes(ql))); if(!cs.length) return null;
                return <div key={g}><div className="rxt-ed__g">{g}</div>
                  {cs.map(c=><label key={c.key} className={'rxt-ed__opt'+(c.locked?' is-locked':'')}><input type="checkbox" checked={cols.includes(c.key)} disabled={c.locked} onChange={()=>toggle(c.key)}/>{c.label}{c.locked && <span className="muted tb-small">always first</span>}</label>)}</div>; })}
            </div>
          </section>
          <section className="rxt-ed__pane" aria-label="Columns in this view, in order">
            <div className="rxt-ed__ph">In this view · {cols.length}<span className="muted tb-small" style={{fontWeight:400,marginLeft:'var(--space-2)'}}>Drag, or use the arrows, to reorder</span></div>
            <ol className="rxt-ed__order">
              {cols.map((k,i)=>{ const c = rxCol(k);
                return <li key={k} draggable={!c.locked} onDragStart={()=>setDrag(k)} onDragOver={e=>{ e.preventDefault(); }} onDrop={()=>dropOn(k)} onDragEnd={()=>setDrag(null)}
                  className={(drag===k?'is-drag ':'')+(c.locked?'is-locked':'')}>
                  <span className="rxt-ed__grip" aria-hidden="true">{c.locked ? <Icon name="lock" size={13}/> : '⋮⋮'}</span>
                  <span className="rxt-ed__name">{c.label}</span>
                  {!c.locked && <>
                    <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Move '+c.label+' up'} disabled={i<=1} onClick={()=>move(k,-1)}><Icon name="arrow_up" size={13}/></button>
                    <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Move '+c.label+' down'} disabled={i===cols.length-1} onClick={()=>move(k,1)}><Icon name="arrow_down" size={13}/></button>
                    <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Remove '+c.label} onClick={()=>toggle(k)}><Icon name="x" size={13}/></button></>}
                </li>; })}
            </ol>
            <div className="rxt-ed__sort">
              <label className="tb-field" style={{flex:'1 1 180px'}}><span>Sort by default</span>
                <ListSelect value={sortKey} label="Sort by default" onChange={setSortKey} minWidth={200}
                  options={[{value:'', label:'Relevance (search order)'}, ...cols.filter(k=>!rxCol(k).ai).map(k=>({value:k, label:RX_COL[k].label}))]}/></label>
              {sortKey && <div className="tb-field"><span>Order</span>
                <SegControl size="sm" label="Order" value={sortDir} onChange={setSortDir} options={[[1, RX_COL[sortKey].kind==='date'?'Newest first':RX_COL[sortKey].kind==='size'||RX_COL[sortKey].kind==='num'?'Smallest first':'A to Z'],[-1, RX_COL[sortKey].kind==='date'?'Oldest first':RX_COL[sortKey].kind==='size'||RX_COL[sortKey].kind==='num'?'Largest first':'Z to A']]}/></div>}
              <div className="tb-field"><span>Row size</span><SegControl size="sm" overflow={false} label="Row size" value={rows} onChange={setRows} options={[['compact','Compact'],['full','Full']]}/></div>
            </div>
          </section>
        </div>
      </div>
      <div className="dlg-foot">
        {view && view.id && view.owner===RX_ME && <button className="btn btn-ghost" style={{marginRight:'auto',color:'var(--destructive-hover)'}} onClick={()=>onDelete(view)}>Delete view</button>}
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!ok} onClick={()=>onSave({...(view&&view.id&&view.owner===RX_ME?view:{}), id:view&&view.id&&view.owner===RX_ME?view.id:'tv'+Date.now(), name:name.trim(), cols, sort:sortKey?{key:sortKey, dir:sortDir}:null, rows, shared, owner:RX_ME, builtin:false})}>Save view</button>
      </div>
    </Dialog>);
}

Object.assign(window, { RX_COLS, RX_COL, RX_COL_GROUPS, RX_FROM, RX_TV_STD, RX_TV_BUILTIN, rxCol, rxTvLoad, rxTvSave, rxHfMatch, rxHfLabel, rxHfOn, RxDataTable, RxTableViews, RxTableEditor });
