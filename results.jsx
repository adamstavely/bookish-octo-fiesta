// results.jsx — search results page (v2).
// Layout: page header (title + query chips + Builder / Save / History) → type tabs (Overview, All, …)
// → [Filters | Results] or, with a file open, [Filters | Results column | Viewer | Details].
// Every side panel collapses to a thin rail. Overview (approved AI) hides the filters.

// ---------- data ----------
const RX_EXTRA = [
  {id:10, type:'emails', path:['Outlook','Inbox','Lyon office'], title:'Facture — virement trimestriel.eml', lang:'French',
    snippet:'…le virement de 142 500 € sera effectué vendredi. Merci de ne pas en parler au service finance avant la clôture…',
    machine:'…the transfer of €142,500 will be made on Friday. Please do not mention it to the finance department before the close…',
    human:'…the €142,500 transfer goes out Friday. Please don’t raise it with Finance until after the quarter closes…',
    who:'lena', time:'6d ago', size:'64 KB', match:'keyword'},
  {id:11, type:'documents', path:['SharePoint','Legal','Madrid'], title:'Contrato de servicios — Helios.pdf', lang:'Spanish',
    snippet:'…el pago se realizará a través de una cuenta en Chipre, con renovación automática salvo aviso con 90 días de antelación…',
    machine:'…payment will be made through an account in Cyprus, with automatic renewal unless notice is given 90 days in advance…',
    human:null, who:'diego', time:'1w ago', size:'2.2 MB', match:'ocr'},
];
const RX_STATUS = {
  unprocessed:{label:'Unprocessed', bg:'var(--secondary)', fg:'var(--secondary-foreground)'},
  valuable:   {label:'Valuable',    bg:'var(--success-subtle)', fg:'var(--success-foreground)'},
  not:        {label:'Not valuable',bg:'var(--destructive-subtle)', fg:'var(--destructive-hover)'},
  blocked:    {label:'Blocked',     bg:'var(--warning-subtle)', fg:'var(--warning-foreground)'},
};
const RX_INITIAL_STATUS = {1:'valuable', 2:'valuable', 3:'unprocessed', 4:'valuable', 5:'unprocessed', 6:'not', 7:'unprocessed', 8:'blocked', 9:'unprocessed', 10:'unprocessed', 11:'unprocessed'};
const RX_SOURCES = [{n:'SharePoint',count:612},{n:'Network Share',count:388},{n:'OneDrive',count:264},{n:'Outlook',count:211},{n:'Google Drive',count:142},{n:'Local Drive',count:138}];
const RX_KEYWORD_SUGG = [{n:'invoice',count:412},{n:'budget',count:298},{n:'Q3',count:241}];
const RX_DATES = ['Any time','Past 24 hours','Past week','Past month','Past year'];
const RX_REVIEW = ['Unprocessed','Valuable','Not valuable','Blocked'];
const RX_SORTS = ['Relevance','Date','Size','A–Z'];
const RX_VIEWS = [['card','list','Card'],['grid','grid','Gallery'],['list','columns','Table'],['graph','graph-outline','Graph']];

// bulk mode: the results header becomes a selection bar
function BulkBar({list, sel, setSel, onCancel, bulkSet, flash}){
  const ids = list.map(r=>r.id);
  const all = ids.length>0 && ids.every(id=>sel.includes(id));
  const some = sel.length>0 && !all;
  const boxRef = React.useRef();
  React.useEffect(()=>{ if(boxRef.current) boxRef.current.indeterminate = some; },[some]);
  const pill = (label, bg, fg, bd, onClick)=>(
    <button className="btn" onClick={onClick} style={{background:bg,color:fg,border:'1px solid '+bd,fontWeight:'var(--weight-semibold)'}}>{label}</button>
  );
  return (
    <div role="toolbar" aria-label="Bulk selection" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-4) var(--space-1)',flexWrap:'wrap',minHeight:46}}>
      <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',cursor:'pointer',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>
        <input ref={boxRef} type="checkbox" checked={all} onChange={()=>setSel(all?[]:ids)} style={{width:16,height:16,accentColor:'var(--accent)',margin:0}}/>
        {sel.length ? sel.length+' selected' : 'Select all'}
      </label>
      <span aria-hidden="true" style={{width:1,height:20,background:'var(--border)',margin:'0 var(--space-1)'}}></span>
      {sel.length===0 ? <span className="muted" style={{fontSize:'var(--text-sm)'}}>Click cards to select</span> : (
        <React.Fragment>
          {pill('Valuable', 'var(--success-subtle)', 'var(--success-foreground)', '#BBF7D0', ()=>bulkSet('valuable'))}
          {pill('Not valuable', '#fff', 'var(--secondary-foreground)', 'var(--border-strong)', ()=>bulkSet('not'))}
          {pill('Block', 'var(--warning-subtle)', 'var(--warning-foreground)', '#FDE68A', ()=>bulkSet('blocked'))}
          {pill('Flag', 'var(--cat-violet-subtle)', '#5B4DAE', '#DDD6F7', ()=>flash('Flagged '+sel.length+' as Bookmark'))}
          <button className="btn btn-ghost" onClick={()=>flash('Added '+sel.length+' to a folder')}><Icon name="folder" size={14}/>Add to folder</button>
          <button className="btn btn-ghost" onClick={()=>flash('Sent '+sel.length+' to the translation queue')}><Icon name="translate" size={14}/>Translate</button>
          <button className="btn btn-ghost" onClick={()=>flash('Export started · '+sel.length+' files')}><Icon name="download" size={14}/>Export</button>
          <button className="linkish" onClick={()=>setSel([])} style={{border:0,background:'transparent',padding:'0 var(--space-1)',fontSize:'var(--text-sm)',fontFamily:'inherit'}}>Clear</button>
        </React.Fragment>
      )}
      <div style={{flex:1}}></div>
      <button className="btn btn-secondary" onClick={onCancel}><Icon name="x" size={14}/>Cancel</button>
    </div>
  );
}

// the narrow results column folds the full-width header controls into one menu
function ResultsMenu({stab, setStab, counts, sort, setSort, view, setView, bulk, setBulk}){
  return (
    <Menu label="Results options" width={236}
      trigger={({props,open})=><button {...props} className="btn btn-ghost btn-icon" aria-label="Results options" title="Show, sort and view"
        style={open?{background:'var(--accent-subtle)',color:'var(--accent)'}:null}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>}
      items={[
        {group:'Show'},
        ...RX_STATUS_TABS.map(t=>({type:'radio', label:t.label, checked:stab===t.id, meta:counts[t.id]!=null?counts[t.id].toLocaleString():undefined, onSelect:()=>setStab(t.id)})),
        {group:'Sort by'},
        ...RX_SORTS.map(x=>({type:'radio', label:x, checked:sort===x, onSelect:()=>setSort(x)})),
        {group:'View'},
        ...RX_VIEWS.map(([id,,lb])=>({type:'radio', label:lb, checked:view===id, onSelect:()=>setView(id)})),
        'sep',
        {type:'checkbox', label:'Bulk mode', checked:bulk, onSelect:()=>setBulk(!bulk)},
      ]}/>
  );
}

const RX_STATUS_TABS = [
  {id:'all', label:'All'}, {id:'unprocessed', label:'Unprocessed'}, {id:'valuable', label:'Valuable'},
  {id:'not', label:'Not valuable'}, {id:'blocked', label:'Blocked'}];

// ---------- custom flags (user-created, colored) ----------
const FLAG_COLORS = ['var(--accent)','var(--purple)','var(--brand-gold)','var(--destructive)','var(--success-foreground)','var(--secondary-foreground)'];
const FLAG_DEFAULTS = [{id:'bookmark',name:'Bookmark',color:'var(--accent)'},{id:'possible',name:'Possible',color:'var(--brand-gold)'},{id:'follow',name:'Follow up',color:'var(--purple)'}];
function flagsLoad(){ try{ const f=JSON.parse(localStorage.getItem('imin_flags')||'null'); if(Array.isArray(f)) return f; }catch(e){} return FLAG_DEFAULTS; }
function flagMapLoad(){ try{ return JSON.parse(localStorage.getItem('imin_result_flags')||'{}')||{}; }catch(e){ return {}; } }

function FlagMenu({rid, flags, setFlags, fmap, setFmap, size='md'}){
  const [creating,setCreating]=React.useState(false);
  const [name,setName]=React.useState('');
  const [color,setColor]=React.useState(FLAG_COLORS[0]);
  const mine = fmap[rid]||[];
  const first = flags.find(f=>mine.includes(f.id));
  function toggle(id){ const next={...fmap,[rid]:mine.includes(id)?mine.filter(x=>x!==id):[...mine,id]}; setFmap(next); try{localStorage.setItem('imin_result_flags',JSON.stringify(next));}catch(e){} }
  function create(){
    if(!name.trim()) return;
    const f={id:'f'+Date.now(), name:name.trim(), color};
    const all=[...flags,f]; setFlags(all); try{localStorage.setItem('imin_flags',JSON.stringify(all));}catch(e){}
    toggle(f.id); setName(''); setCreating(false);
  }
  const h = size==='sm'?28:32;
  return (
    <span style={{display:'inline-flex'}} onClick={e=>e.stopPropagation()}>
    <Menu label="Flags" width={230} onOpenChange={o=>{ if(!o) setCreating(false); }}
      trigger={({props})=><button {...props} title={first?'Flagged: '+flags.filter(f=>mine.includes(f.id)).map(f=>f.name).join(', '):'Add a flag'} aria-label="Flags"
        style={{display:'flex',alignItems:'center',gap:'var(--space-1)',height:h,padding:'0 var(--space-2-5) 0 var(--space-2-5)',borderRadius:8,border:'1px solid var(--border)',background:'#fff',cursor:'pointer',color:first?first.color:'var(--secondary-foreground)'}}>
        <Icon name="flag" size={15} style={{color:first?first.color:'inherit'}}/>
        {mine.length>1 && <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)'}}>{mine.length}</span>}
        <Icon name="chevron_down" size={12} style={{color:'var(--muted-foreground)'}}/>
      </button>}
      items={[
        {group:'Flags'},
        ...flags.map(f=>({type:'checkbox', icon:'flag', iconColor:f.color, label:f.name, checked:mine.includes(f.id), onSelect:()=>toggle(f.id)})),
        !creating && 'sep',
        !creating && {icon:'plus', label:'Create flag', keepOpen:true, onSelect:()=>setCreating(true)},
      ]}
      footer={creating ? (
        <div style={{padding:'var(--space-1) var(--space-1-5) var(--space-1-5)'}}>
          <label htmlFor={'flag-name-'+rid} className="field-label" style={{marginBottom:0}}>Flag name</label>
          <input id={'flag-name-'+rid} autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&create()} placeholder="e.g. Key evidence"
            style={{width:'100%',height:32,marginTop:'var(--space-1)',borderRadius:7,border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)',fontSize:'var(--text-sm)',fontFamily:'inherit'}}/>
          <div role="radiogroup" aria-label="Flag color" style={{display:'flex',gap:'var(--space-1-5)',margin:'var(--space-2-5) 0 var(--space-2-5)'}}>
            {FLAG_COLORS.map(c=>(
              <button key={c} role="radio" aria-checked={color===c} aria-label={'Color '+c} onClick={()=>setColor(c)}
                style={{width:22,height:22,borderRadius:'50%',background:c,border:0,cursor:'pointer',boxShadow:color===c?'0 0 0 2px #fff, 0 0 0 4px '+c:'none'}}></button>
            ))}
          </div>
          <div style={{display:'flex',gap:'var(--space-1-5)'}}>
            <button className="btn btn-primary" onClick={create} disabled={!name.trim()}><Icon name="plus" size={15}/>Create</button>
            <button className="btn btn-ghost" onClick={()=>setCreating(false)}>Cancel</button>
          </div>
        </div>
      ) : null}/>
    </span>
  );
}

// ---------- small pieces ----------
function RxStatus({s}){ if(s==='unprocessed') return null; return <StatusPill k={s} map={RX_STATUS}/>; }
function RxPath({path}){
  return <div style={{display:'flex',alignItems:'center',gap:'var(--space-1)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontFamily:'var(--font-mono)',whiteSpace:'nowrap',overflow:'hidden'}}>
    {path.map((p,i)=><React.Fragment key={i}>{i>0&&<Icon name="chevron_right" size={11} style={{opacity:.6,flex:'none'}}/>}<span>{p}</span></React.Fragment>)}</div>;
}
function RxThumb({r, size=40}){
  const img = r.type==='images'||r.type==='videos';
  return <span aria-hidden="true" style={{width:size,height:size,borderRadius:9,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',
    background:img?'linear-gradient(135deg,var(--cat-pink-subtle),#E9E3FB)':'var(--background)',border:'1px solid var(--border)',color:img?'var(--cat-pink)':'var(--muted-foreground)'}}>
    <Icon name={TYPE_ICON[r.type]||'file'} size={Math.round(size*.45)}/></span>;
}
function IconBtn({label, icon, onClick, active, children}){
  return <button className="btn btn-ghost btn-icon" aria-label={label} title={label} aria-pressed={active} onClick={onClick}
    style={{color:active?'var(--accent)':undefined,background:active?'var(--accent-subtle)':undefined}}>{children||<Icon name={icon} size={16}/>}</button>;
}
function PanelIcon({side='left'}){ // dock-panel glyph for panel toggles
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2.5"/>{side==='left'?<path d="M9 4v16"/>:<path d="M15 4v16"/>}</svg>;
}
function Rail({label, onExpand, side='left'}){ // a collapsed panel
  return (
    <button onClick={onExpand} aria-label={'Show '+label} title={'Show '+label}
      style={{width:36,flex:'none',height:'100%',border:0,borderRight:side==='left'?'1px solid var(--border)':0,borderLeft:side==='right'?'1px solid var(--border)':0,
        background:'rgba(255,255,255,.7)',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:'var(--space-2-5)',paddingTop:'var(--space-3-5)',color:'var(--muted-foreground)',fontFamily:'inherit'}}>
      <PanelIcon side={side}/>
      <span style={{writingMode:'vertical-rl',transform:side==='left'?'rotate(180deg)':'none',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',letterSpacing:'.02em'}}>{label}</span>
    </button>
  );
}
function Acc({title, icon, count, open, onToggle, children}){
  return (
    <div style={{borderBottom:'1px solid var(--border)'}}>
      <button onClick={onToggle} aria-expanded={open}
        style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',width:'100%',padding:'var(--space-3) var(--space-0-5)',border:0,background:'transparent',cursor:'pointer',fontFamily:'inherit',textAlign:'left'}}>
        <Icon name="chevron_right" size={14} style={{color:'var(--muted-foreground)',transform:open?'rotate(90deg)':'none',transition:'transform .15s'}}/>
        <Icon name={icon} size={16} style={{color:'var(--secondary-foreground)'}}/>
        <span style={{flex:1,fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{title}</span>
        {count>0 && <span style={{minWidth:20,height:20,borderRadius:10,background:'var(--accent)',color:'#fff',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{count}</span>}
      </button>
      {open && <div style={{padding:'0 var(--space-0-5) var(--space-3) var(--space-6)'}}>{children}</div>}
    </div>
  );
}
function CheckRow({checked, onChange, label, count}){
  return (
    <label style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-1-5) 0',cursor:'pointer',fontSize:'var(--text-sm)',color:checked?'var(--foreground)':'var(--secondary-foreground)',fontWeight:checked?600:400}}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{width:15,height:15,accentColor:'var(--accent)',margin:0}}/>
      <span style={{flex:1}}>{label}</span>
      {count!=null && <span className="muted" style={{fontSize:'var(--text-xs)',fontVariantNumeric:'tabular-nums'}}>{count.toLocaleString()}</span>}
    </label>
  );
}

// ---------- page ----------
function ResultsPage({query, setPage, onSearch}){
  const q = query || 'finance';
  useSdTick();
  const [qbOpen,setQbOpen]=React.useState(false);
  // structured data prototype: a query that matches call or transaction records opens on the grouped All tab
  const [tab,setTab]=React.useState(()=>{ const it=window.__sdInitTab; window.__sdInitTab=null;
    if(it) return {calls:'sd_calls', tx:'sd_tx'}[it]||it;
    return sdVariant()!=='explore' && sdResultTabs(q).tabs.some(t=>t.id!=='sd_ds') ? 'sd_all' : 'all'; });                 // type tab, or 'overview'
  const [stab,setStab]=React.useState('all');               // status tab
  const [view,setView]=React.useState(()=>window.__rxInitView||'card');   // card | grid | list | graph
  const [gxStart]=React.useState(()=>window.__gxStart||null);
  React.useEffect(()=>{ if(window.__rxInitView){ window.__rxInitView=null; window.__gxStart=null; setTab('all'); } },[]);   // opened on a view, from an AI answer or the All tab
  const graph = view==='graph';                             // D-170: connections, not files, so the file filters step aside
  const [sort,setSort]=React.useState('Relevance');
  // D-145: table views + header filters. Type and Status header filters ARE ftypes and review (one set of filters).
  const [hf,setHf]=React.useState({});
  const [tvs,setTvs]=React.useState(rxTvLoad);
  const [tvId,setTvId]=React.useState(()=>{ const it=window.__rxInitTv; window.__rxInitTv=null; if(it) return it; try{ return localStorage.getItem('imin_rx_table')||'std'; }catch(e){ return 'std'; } });
  // D-172: your own changes to a view, kept on this device: columns until saved or undone, and the row size
  const [tvCols,setTvCols]=React.useState(()=>rxxLoad('imin_rx_table_cols_v1', rxxIsObj, {}));
  const [tvRows,setTvRows]=React.useState(()=>rxxLoad('imin_rx_table_rows_v1', rxxIsObj, {}));
  const [tvEdit,setTvEdit]=React.useState(null);
  useRxMeta();
  const [bulk,setBulk]=React.useState(false);
  const [sel,setSel]=React.useState([]);
  const [status,setStatus]=React.useState(RX_INITIAL_STATUS);
  // removed as valuable from the Triage queue → back to Unprocessed here
  React.useEffect(()=>{ const h=e=>{ const ids=(e.detail&&e.detail.rx)||[]; setStatus(st=>{ const n={...st}; ids.forEach(id=>{ n[id]='unprocessed'; }); return n; });
    setValMeta(m=>{ const n={...m}; ids.forEach(id=>delete n[id]); return n; }); };
    window.addEventListener('triage:unvalued',h); return ()=>window.removeEventListener('triage:unvalued',h); },[]);
  const [history,setHistory]=React.useState([]);            // decisions this session, for Undo + History tab
  const [flags,setFlags]=React.useState(flagsLoad);
  const [fmap,setFmap]=React.useState(flagMapLoad);
  // filters
  const [kwOff,setKwOff]=React.useState([]);
  const [extraKw,setExtraKw]=React.useState([]);
  const [kwDraft,setKwDraft]=React.useState('');
  // opened from a folder's details: start filtered to that folder (and topic, if one was picked)
  const [folders,setFolders]=React.useState(()=>{ const f=window.__searchFolder; window.__searchFolder=null; return [f||'Finance']; });
  const [ftypes,setFtypes]=React.useState(()=>{ const t=window.__searchTypes; window.__searchTypes=null; return t||[]; });   // D-111: file kinds picked in folder details
  const [sources,setSources]=React.useState([]);
  const [date,setDate]=React.useState('Any time');
  const [review,setReview]=React.useState([]);
  const [fq,setFq]=React.useState('');
  const [acc,setAcc]=React.useState({kw:true, date:false, ftype:false, folder:true, source:false, author:false, topic:false, review:false, typeSpec:false});
  const [showAllFolders,setShowAllFolders]=React.useState(false);
  // refinements from Overview
  const [includes,setIncludes]=React.useState(()=>{ const t=window.__searchInclude; window.__searchInclude=null; return !t ? [] : Array.isArray(t) ? t : [t]; });
  const [excludes,setExcludes]=React.useState([]);
  const [group,setGroup]=React.useState(null);
  // panels
  const [openId,setOpenId]=React.useState(null);
  const [showFilters,setShowFilters]=React.useState(true);
  const [showList,setShowList]=React.useState(true);
  const [showDetails,setShowDetails]=React.useState(true);
  const [detailsTab,setDetailsTab]=React.useState('meta');
  const [unvaluing,setUnvaluing]=React.useState(null);   // {id,to} while confirming that Valuable comes off
  const [valuing,setValuing]=React.useState(null);      // file id the 'What kind of valuable' dialog is open for
  const [valMeta,setValMeta]=React.useState({});        // id → {type, reasons}
  const [editQ,setEditQ]=React.useState(false);
  const [parked,setParked]=React.useState([]);     // filters switched off in the Filters chip (D-156)
  const fOrder=React.useRef({});
  const [qDraft,setQDraft]=React.useState(q);

  const all = [...RESULTS, ...RX_EXTRA];
  // folder filter options: active folders first (e.g. one opened from Content Explorer), then the rest
  const folderOpts = [...folders.filter(n=>!SEARCH_FOLDERS.some(f=>f.n===n)).map(n=>({n,count:0})), ...SEARCH_FOLDERS].sort((a,b)=>(folders.includes(b.n)?1:0)-(folders.includes(a.n)?1:0));
  const keywords = [q, ...extraKw];
  const activeFilterCount = folders.length + ftypes.length + sources.length + review.length + (date!=='Any time'?1:0);
  const narrowing = folders.filter(f=>f!=='Finance').length + ftypes.length + sources.length + (date!=='Any time'?1:0) + review.length + extraKw.length + includes.length + excludes.length + (group?1:0);
  const baseN = sdFileCount(q) || 1755;   // structured data prototype: scenario queries find a known number of files
  const total = Math.max(Math.min(24, baseN), Math.round(baseN * Math.pow(0.64, narrowing)));
  const scale = total/1755;
  const typeCount = t => Math.max(t.id==='all'?0:3, Math.round(t.n*scale));

  let list = all;
  // D-115: a file ID typed or pasted into search finds that one file
  const byUid = isFileUid(q) ? all.filter(r=>fileUid(r.title)===String(q).trim().toUpperCase()) : [];
  if(byUid.length) list = byUid;
  React.useEffect(()=>{ if(byUid.length===1) setOpenId(byUid[0].id); },[q]);
  if(tab!=='all' && tab!=='overview') list = list.filter(r=>r.type===tab);
  // file kinds from folder details (Documents, Videos…) narrow the list to those result types
  const kindIds = ftypes.map(f=>(RESULT_TYPES.find(t=>t.label===f)||{}).id).filter(Boolean);
  if(kindIds.length) list = list.filter(r=>kindIds.includes(r.type));
  const statusCounts = {all:total, unprocessed:Math.round(total*.93), valuable:Object.values(status).filter(s=>s==='valuable').length, not:Object.values(status).filter(s=>s==='not').length, blocked:Math.round(110*scale)};
  if(stab!=='all') list = list.filter(r=>(status[r.id]||'unprocessed')===stab);
  if(review.length) list = list.filter(r=>review.map(x=>x.toLowerCase().replace('not valuable','not')).includes(status[r.id]||'unprocessed'));
  const tvSaved = RX_TV_BUILTIN.find(v=>v.id===tvId) || tvs.find(v=>v.id===tvId && (v.owner===RX_ME || v.shared)) || RX_TV_STD;
  const tvMine = tvCols[tvSaved.id], tv = tvMine ? {...tvSaved, cols:tvMine.filter(rxCol), changed:true} : tvSaved, full = (tvRows[tvSaved.id]||tvSaved.rows)==='full';
  // facts filter first; then what's left is read, and filters on what the files say apply to the files read so far
  const hfOf = ai=>Object.fromEntries(Object.entries(hf).filter(([k,v])=>rxHfOn(v) && !!(rxCol(k)||{}).ai===ai)), hfFacts = hfOf(false), hfAi = hfOf(true);
  if(Object.keys(hfFacts).length) list = list.filter(r=>rxHfMatch(r, hfFacts, status));
  const content = useRxContent({files:list, total:Math.max(list.length, statusCounts[stab]), scope:[q,tab,stab].join('|'),
    keys:[...new Set([...(view==='list'&&!openId ? tv.cols.filter(k=>rxCol(k).ai) : []), ...Object.keys(hfAi)])]});
  if(Object.keys(hfAi).length) list = list.filter(r=>rxHfMatch(r, hfAi, status));
  const hfAll = {...hf, type:ftypes, status:review};
  const hfCount = Object.values(hfAll).filter(rxHfOn).length;
  function setHfKey(k,v){ if(k==='type') setFtypes(v); else if(k==='status') setReview(v); else setHf(h=>{ const n={...h}; if(rxHfOn(v)) n[k]=v; else delete n[k]; return n; }); }
  function setCols(c){ const id=tvSaved.id; setTvCols(m=>{ const n={...m}; if(!c || c.join('|')===tvSaved.cols.join('|')) delete n[id]; else n[id]=c; rxxStore('imin_rx_table_cols_v1', n); return n; }); }
  function setRowSize(v, id=tvSaved.id){ setTvRows(m=>{ const n={...m}; if(v) n[id]=v; else delete n[id]; rxxStore('imin_rx_table_rows_v1', n); return n; }); }
  const tickFile = id=>{ const n=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id]; setSel(n); setBulk(n.length>0); };
  function pickTv(id){ setTvId(id); try{ localStorage.setItem('imin_rx_table', id); }catch(e){} }
  function saveTv(v){ const l = tvs.some(x=>x.id===v.id) ? tvs.map(x=>x.id===v.id?v:x) : [...tvs, v]; setTvs(l); rxTvSave(l); setCols(null); setRowSize(null, v.id); pickTv(v.id); setTvEdit(null); window.__flash && window.__flash('Saved “'+v.name+'”'); }
  function delTv(v){ const l = tvs.filter(x=>x.id!==v.id); setTvs(l); rxTvSave(l); if(tvId===v.id) pickTv('std'); setTvEdit(null); window.__flash && window.__flash('Deleted “'+v.name+'”'); }
  const open = all.find(r=>r.id===openId);
  // simulated fetch whenever the search or its filters change (DS-021)
  const listPhase = usePhase(JSON.stringify([q,tab,stab,sort,kwOff,extraKw,folders,ftypes,sources,date,review,includes,excludes,group]));   // header filters apply at once, so typing in one keeps its place

  // Donovan knows which file is open
  React.useEffect(()=>{ window.__setFocus && window.__setFocus(open?open.title:null); return ()=>{ window.__setFocus && window.__setFocus(null); }; },[openId]);

  function decide(id, s){
    const prev = status[id]||'unprocessed';
    const next = prev===s ? 'unprocessed' : s;
    setStatus(st=>({...st,[id]:next}));
    setHistory(h=>[...h,{id, from:prev, to:next, at:'Just now'}]);
  }
  function undo(){
    const last=[...history].reverse().find(h=>h.id===openId); if(!last) return;
    setStatus(st=>({...st,[last.id]:last.from}));
    setHistory(h=>{ const i=h.lastIndexOf(last); return h.filter((_,j)=>j!==i); });
  }
  // bulk changes that would take Valuable off any file ask first
  function bulkSet(s, confirmed){
    const losing = sel.filter(id=>(status[id]||'unprocessed')==='valuable' && s!=='valuable');
    if(losing.length && !confirmed){ setUnvaluing({bulk:true, ids:losing, to:s}); return; }
    setStatus(st=>{ const n={...st}; sel.forEach(id=>n[id]=s); return n; });
    setHistory(h=>[...h,...sel.map(id=>({id,from:status[id]||'unprocessed',to:s,at:'Just now'}))]);
    window.__flash && window.__flash(sel.length+' file'+(sel.length>1?'s':'')+' marked '+RX_STATUS[s].label.toLowerCase());
  }
  function toggleSel(id){ setSel(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]); }
  function tg(arr,set,v){ set(arr.includes(v)?arr.filter(x=>x!==v):[...arr,v]); }
  function clearAll(){ setFolders([]); setFtypes([]); setSources([]); setDate('Any time'); setReview([]); setKwOff([]); setExtraKw([]); setIncludes([]); setExcludes([]); setGroup(null); setHf({}); }
  function flash(m){ window.__flash && window.__flash(m); }

  // header (D-156): the search chip is a real search box; applied filters live in one "Filters ▾" chip.
  // In its menu each filter can be switched off (kept, unticked) and back on, or removed with ×.
  const chips = [
    ...folders.map(f=>({k:'folder:'+f, type:'folder', v:f, label:'Folder', value:f, remove:()=>tg(folders,setFolders,f)})),
    ...ftypes.map(f=>({k:'type:'+f, type:'type', v:f, label:'Type', value:f, remove:()=>tg(ftypes,setFtypes,f)})),
    ...sources.map(f=>({k:'src:'+f, type:'src', v:f, label:'Source', value:f, remove:()=>tg(sources,setSources,f)})),
    ...review.map(f=>({k:'rev:'+f, type:'rev', v:f, label:'Review', value:f, remove:()=>tg(review,setReview,f)})),
    ...(date!=='Any time'?[{k:'date:'+date, type:'date', v:date, label:'Modified', value:date, remove:()=>setDate('Any time')}]:[]),
    ...includes.map(f=>({k:'inc:'+f, type:'inc', v:f, label:'Include', value:f, remove:()=>tg(includes,setIncludes,f)})),
    ...excludes.map(f=>({k:'exc:'+f, type:'exc', v:f, label:'Exclude', value:f, remove:()=>tg(excludes,setExcludes,f)})),
    ...(group?[{k:'grp:'+group, type:'grp', v:group, label:'Group', value:group, remove:()=>setGroup(null)}]:[]),
    ...Object.entries(hf).filter(([,v])=>rxHfOn(v)).map(([k,v])=>({k:'hf:'+k, type:'hf', col:k, v, label:rxCol(k).label, value:rxHfLabel(k,v), remove:()=>setHfKey(k, rxCol(k).kind==='pick'?[]:'')})),
  ];
  const restore = c=>({folder:()=>setFolders(x=>[...x,c.v]), type:()=>setFtypes(x=>[...x,c.v]), src:()=>setSources(x=>[...x,c.v]), rev:()=>setReview(x=>[...x,c.v]),
    date:()=>setDate(c.v), inc:()=>setIncludes(x=>[...x,c.v]), exc:()=>setExcludes(x=>[...x,c.v]), grp:()=>setGroup(c.v), hf:()=>setHfKey(c.col, c.v)}[c.type])();
  const liveKeys = new Set(chips.map(c=>c.k));
  const parkedNow = parked.filter(c=>!liveKeys.has(c.k));
  const allF = [...chips.map(c=>({...c, on:true})), ...parkedNow.map(c=>({...c, on:false}))]
    .sort((a,b)=>(fOrder.current[a.k] ?? 1e9) - (fOrder.current[b.k] ?? 1e9));
  allF.forEach(c=>{ if(!(c.k in fOrder.current)) fOrder.current[c.k] = Object.keys(fOrder.current).length; });
  function switchF(c){ if(c.on){ c.remove(); setParked(p=>[...p.filter(x=>x.k!==c.k), c]); } else { restore(c); setParked(p=>p.filter(x=>x.k!==c.k)); } }
  function dropF(c){ if(c.on) c.remove(); setParked(p=>p.filter(x=>x.k!==c.k)); }
  const extra = (
    <div className="rx-hchips">
      <label className="chip on rx-qchip" title={q}>
        <Icon name="search" size={13}/>
        <input aria-label="Search" style={{width:Math.min(Math.max((editQ?qDraft:q).length+1, 8), editQ?40:26)+'ch'}} value={editQ?qDraft:q} onFocus={()=>{ setQDraft(q); setEditQ(true); }} onChange={e=>setQDraft(e.target.value)}
          onBlur={()=>setEditQ(false)} onKeyDown={e=>{ if(e.key==='Enter'){ e.currentTarget.blur(); qDraft.trim() && qDraft!==q && onSearch && onSearch(qDraft.trim()); } if(e.key==='Escape'){ setQDraft(q); e.currentTarget.blur(); } }}/>
        <button className="chip__x" aria-label="Clear the search" onMouseDown={e=>e.preventDefault()} onClick={()=>setPage('explore')}><Icon name="x" size={12}/></button>
      </label>
      {allF.length>0 && <Popover label="Applied filters" width={320} align="start" trigger={({props})=>{ const on = allF.filter(c=>c.on).length;
          return <button {...props} className={'chip'+(on?' on':'')} aria-label={'Filters: '+on+' on'+(on<allF.length?' of '+allF.length:'')}>
            Filters <b className="rx-fchip__n">{on<allF.length ? on+' of '+allF.length : on}</b><Icon name="chevron_down" size={12}/></button>; }}>
        {close=>(
          <div className="rx-fmenu">
            <div className="rx-fmenu__h">Applied filters<span className="muted"> · untick to switch one off</span></div>
            <ul className="rx-fmenu__list">
              {allF.map(c=>(
                <li key={c.k} className={'rx-fmenu__row'+(c.on?'':' is-off')}>
                  <label><input type="checkbox" checked={c.on} onChange={()=>switchF(c)}/><span className="muted">{c.label}</span><b>{c.value}</b></label>
                  <button className="btn btn-ghost btn-icon btn-sm rx-fmenu__x" aria-label={'Remove '+c.label+' '+c.value} title="Remove" onClick={()=>dropF(c)}><Icon name="x" size={13}/></button>
                </li>))}
            </ul>
            <div className="rx-fmenu__foot"><button className="btn btn-ghost" onClick={()=>{ clearAll(); setParked([]); close(true); }}>Clear all</button></div>
          </div>)}
      </Popover>}
    </div>
  );
  const actions = (
    <React.Fragment>
      <button className="btn btn-secondary" aria-haspopup="dialog" onClick={()=>setQbOpen(true)}><Icon name="filter" size={14}/>Query builder</button>
      {qbOpen && <QueryBuilderModal initial={q} onClose={()=>setQbOpen(false)} onSearch={(nq)=>onSearch&&onSearch(nq)}/>}
      <button className="btn btn-secondary" onClick={()=>flash('Saved and subscribed · “'+q+'”')}><Icon name="save" size={15}/>Save / Subscribe</button>
      {sdInvGlobal() && <button className="btn btn-secondary" onClick={()=>{ const f=openId&&all.find(r=>r.id===openId);
        sdInvAdd(f ? {kind:'file', title:f.title, source:'Explore · '+(f.folder||'Files'), t:null, preview:'Added from Explore results for “'+q+'”.'} : {kind:'search', title:'Search: “'+q+'”', source:'Explore · linked search', t:null, linked:true, preview:total+' files. New matches will be added for review.'}); }}><Icon name="briefcase-search" size={14}/>{openId?'Add file to investigation':'Add search to investigation'}</button>}
      <button className="btn btn-secondary" onClick={()=>setPage('explore')}><Icon name="history" size={14}/>History</button>
    </React.Fragment>
  );

  const bodyH = 'calc(100vh - var(--app-top) - 62px - 45px)';   // D-097: full-width pages fit the viewport under the notice + nav
  // structured data prototype: record and dataset tabs beside the file types
  const sd = sdResultTabs(q);
  const sdGrouped = sdVariant()!=='explore' && sd.tabs.some(t=>t.id!=='sd_ds');
  const TYPES = sdGrouped
    ? [{id:'sd_all',label:'All'}, {id:'overview',label:'Overview'}, ...RESULT_TYPES.map(t=>t.id==='all'?{...t,label:'Files'}:t), ...sd.tabs]
    : [{id:'overview',label:'Overview'}, ...RESULT_TYPES, ...sd.tabs];
  const curTab = TYPES.some(t=>t.id===tab) ? tab : 'all';
  const tabCount = t => t.id==='overview' ? null : t.id==='sd_all' ? (total + sd.res.calls.length + sd.res.tx.length + sd.res.datasets.length + (sd.res.travel||[]).length + (sd.res.tracks||[]).length).toLocaleString() : t.n!=null && String(t.id).startsWith('sd_') ? t.n.toLocaleString() : typeCount(t).toLocaleString();

  return (
    <div>
      <PageHeader title="Content Explorer" extra={extra} action={actions} setPage={setPage}
        crumbs={[{label:'Search',page:'explore'},{label:'Results'}]} wide/>
      {/* type tabs */}
      <div className="seg-host" style={{height:45,padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff'}}>
        <SegControl variant="underline" tabs label="Result types" value={curTab} onChange={v=>{ setTab(v); setOpenId(null); }}
          options={TYPES.map(t=>[t.id, t.label, null, tabCount(t)])}/>
      </div>

      {sdVariant()==='analyze' && (sd.res.calls.length+sd.res.tx.length)>0 && <SdBridge icon="table" text={<span>Also in Analyze: <b>{(sd.res.calls.length+sd.res.tx.length).toLocaleString()} records</b> ({[sd.res.calls.length&&sd.res.calls.length.toLocaleString()+' calls', sd.res.tx.length&&sd.res.tx.length+' transactions'].filter(Boolean).join(' · ')}) in {sd.res.datasets.length} datasets.</span>} cta="Open in Analyze" onClick={()=>sdRunAnalyze(q)}/>}
      {curTab==='sd_all' ? <SdAllGrouped q={q} res={sd.res} filesTotal={total} setTab={setTab} fileTop={all} onGraph={()=>{ setTab('all'); setView('graph'); }}/>
      : String(curTab).startsWith('sd_') ? <SdResultBody tab={curTab} q={q} res={sd.res}/>
      : curTab==='overview'
        ? <ResultsOverview q={q} total={total} setTab={setTab} includes={includes} excludes={excludes} setIncludes={setIncludes} setExcludes={setExcludes} setGroup={setGroup} flash={flash}/>
        : (
        <div style={{display:'flex',height:bodyH,minHeight:420}}>
          {/* Filters */}
          {graph && !open ? null : showFilters ? (
            <aside aria-label="Filters" style={{width:'var(--rx-f, 272px)',flex:'none',borderRight:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',minHeight:0}}><PaneResizer k="rx-filters" vname="--rx-f" edge="right" on="self" min={220} max={480} maxPct={.4} label="Resize filters"/>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3-5) var(--space-4) var(--space-2-5)'}}>
                <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em'}}>Filters</span>
                {activeFilterCount>0 && <span style={{minWidth:20,height:20,borderRadius:10,background:'var(--accent)',color:'#fff',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{activeFilterCount}</span>}
                <div style={{flex:1}}></div>
                {(activeFilterCount>0||includes.length>0||excludes.length>0||group) && <button className="btn btn-ghost" onClick={clearAll}>Clear all</button>}
                <IconBtn label="Hide filters" onClick={()=>setShowFilters(false)}><PanelIcon side="left"/></IconBtn>
              </div>
              <div style={{padding:'0 var(--space-4) var(--space-2)'}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',height:34,padding:'0 var(--space-2-5)',borderRadius:8,border:'1px solid var(--border-strong)',background:'#fff'}}>
                  <Icon name="search" size={14} style={{color:'var(--muted-foreground)'}}/>
                  <input aria-label="Search filters" value={fq} onChange={e=>setFq(e.target.value)} placeholder="Search filters…" style={{flex:1,border:0,outline:'none',fontSize:'var(--text-sm)',fontFamily:'inherit',background:'transparent'}}/>
                </div>
              </div>
              <div style={{flex:1,overflowY:'auto',padding:'var(--space-1) var(--space-4) var(--space-3)'}}>
                <div className="eyebrow" style={{margin:'var(--space-2) 0 var(--space-0-5)'}}>Common filters</div>
                {[
                  {id:'date', title:'Date modified', icon:'calendar', count:date!=='Any time'?1:0, body:(
                    <div role="radiogroup" aria-label="Date modified">{RX_DATES.map(d=>(
                      <label key={d} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-1-5) 0',cursor:'pointer',fontSize:'var(--text-sm)',color:date===d?'var(--foreground)':'var(--secondary-foreground)',fontWeight:date===d?600:400}}>
                        <input type="radio" name="rx-date" checked={date===d} onChange={()=>setDate(d)} style={{accentColor:'var(--accent)',margin:0}}/>{d}</label>))}</div>)},
                  {id:'ftype', title:'File type', icon:'file', count:ftypes.length, body:[...ftypes.filter(n=>!SEARCH_FILETYPES.some(f=>f.n===n)).map(n=>({n,count:0})), ...SEARCH_FILETYPES].map(f=><CheckRow key={f.n} checked={ftypes.includes(f.n)} onChange={()=>tg(ftypes,setFtypes,f.n)} label={f.n} count={Math.round(f.count*scale)}/>)},
                  {id:'folder', title:'Folder', icon:'folder', count:folders.length, body:(
                    <div>{folderOpts.slice(0,showAllFolders?99:Math.max(6,folders.length)).map(f=><CheckRow key={f.n} checked={folders.includes(f.n)} onChange={()=>tg(folders,setFolders,f.n)} label={f.n} count={folders.includes(f.n)?total:Math.round(f.count*scale*.1)}/>)}
                      {folderOpts.length>Math.max(6,folders.length) && <button className="linkish" onClick={()=>setShowAllFolders(v=>!v)} style={{border:0,background:'transparent',padding:'var(--space-1) 0',fontSize:'var(--text-sm)',fontFamily:'inherit'}}>{showAllFolders?'Show less':'Show '+(folderOpts.length-Math.max(6,folders.length))+' more'}</button>}</div>)},
                  {id:'source', title:'Source', icon:'database', count:sources.length, body:RX_SOURCES.map(f=><CheckRow key={f.n} checked={sources.includes(f.n)} onChange={()=>tg(sources,setSources,f.n)} label={f.n} count={Math.round(f.count*scale)}/>)},
                  {id:'author', title:'Author', icon:'user', count:0, body:['tyler','maya','priya','lena','sam'].map(p=><CheckRow key={p} checked={false} onChange={()=>flash('Author filter: '+PEOPLE[p].name)} label={PEOPLE[p].name} count={Math.round(total*.12)}/>)},
                  {id:'topic', title:'Topic', icon:'star', count:0, body:['Finance','Q3 Close','Vendor contracts'].map(t=><CheckRow key={t} checked={false} onChange={()=>flash('Topic filter: '+t)} label={t}/>)},
                  {id:'review', title:'Review status', icon:'check', count:review.length, body:RX_REVIEW.map(f=><CheckRow key={f} checked={review.includes(f)} onChange={()=>tg(review,setReview,f)} label={f}/>)},
                ].filter(s=>!fq||s.title.toLowerCase().includes(fq.toLowerCase())).map(s=>(
                  <Acc key={s.id} title={s.title} icon={s.icon} count={s.count} open={acc[s.id]} onToggle={()=>setAcc(a=>({...a,[s.id]:!a[s.id]}))}>{s.body}</Acc>
                ))}
                <div className="eyebrow" style={{margin:'var(--space-4) 0 var(--space-0-5)'}}>Type-specific filters</div>
                <Acc title={!RESULT_TYPES.some(t=>t.id===tab&&t.id!=='all')?'Documents':RESULT_TYPES.find(t=>t.id===tab).label} icon={TYPE_ICON[tab==='all'?'documents':tab]||'file'} open={acc.typeSpec} onToggle={()=>setAcc(a=>({...a,typeSpec:!a.typeSpec}))}>
                  {['Has attachments','Contains tables','Non-English','Scanned (OCR)'].map(t=><CheckRow key={t} checked={false} onChange={()=>flash(t+' filter')} label={t}/>)}
                </Acc>
              </div>
            </aside>
          ) : <Rail label="Filters" onExpand={()=>setShowFilters(true)}/>}

          {/* Results — full width, or a narrow column when a file is open */}
          {(!open || showList) ? (
            <section aria-label="Results" style={{flex:open?'none':1,width:open?'var(--rx-l, 360px)':'auto',position:'relative',minWidth:0,display:'flex',flexDirection:'column',borderRight:open?'1px solid var(--border)':0,minHeight:0}}>{open && <PaneResizer k="rx-list" vname="--rx-l" edge="right" on="self" min={280} max={720} maxPct={.5} label="Resize the results list"/>}
              <div style={{background:'#fff',borderBottom:'1px solid var(--border)'}}>
              {bulk && !open ? (
                <BulkBar list={list} sel={sel} setSel={setSel} onCancel={()=>{ setBulk(false); setSel([]); }} bulkSet={bulkSet} flash={flash}/>
              ) : (
              <div style={{display:'flex',flexWrap:open?'nowrap':'wrap',alignItems:'center',gap:'var(--space-2)',padding:open?'var(--space-3) var(--space-4)':'var(--space-3) var(--space-4) var(--space-0-5)'}}>
                <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',flex:1}}>{graph&&!open?'Connections':'Results'}</span>
                {!open && <React.Fragment>
                  {!graph && view!=='list' && <button className="btn btn-secondary" aria-pressed={bulk} onClick={()=>{setBulk(b=>!b);setSel([]);}}><Icon name="check" size={14}/>Bulk mode</button>}
                  {view==='list' && hfCount>0 && <button className="btn btn-ghost" onClick={()=>{ setHf({}); setFtypes([]); setReview([]); }}><Icon name="x" size={14}/>Clear all filters</button>}
                  {view==='list' && <RxTableViews tvs={tvs} active={tv} setActive={pickTv} onNew={()=>setTvEdit({})} onEdit={v=>setTvEdit(v)}
                    onCopy={v=>setTvEdit({name:v.name+' (copy)', cols:v.cols, sort:v.sort, rows:v.rows, shared:false})}
                    onSave={()=>saveTv({...tvSaved, cols:tv.cols, rows:full?'full':'compact'})} onSaveNew={()=>setTvEdit({cols:tv.cols, sort:tv.sort, rows:full?'full':'compact', shared:false})} onUndo={()=>setCols(null)}/>}
                  {view==='list' && <RxColumns cols={tv.cols} setCols={setCols}/>}
                  {view==='list' && <SegControl iconOnly size="sm" label="Row size" value={full?'full':'compact'} onChange={v=>setRowSize(v)} options={[['compact','Compact rows','menu'],['full','Full rows','rows_full']]}/>}
                  {view!=='list' && !graph && <React.Fragment>
                  <label className="sr-only" htmlFor="rx-sort" style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)'}}>Sort by</label>
                  <select id="rx-sort" value={sort} onChange={e=>setSort(e.target.value)} style={{height:30,borderRadius:7,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontSize:'var(--text-sm)',fontFamily:'inherit',background:'#fff'}}>
                    {RX_SORTS.map(o=><option key={o}>{o}</option>)}
                  </select></React.Fragment>}
                  <SegControl iconOnly size="sm" label="View" value={view} onChange={setView} options={RX_VIEWS.map(([id,ic,lb])=>[id,lb,ic])}/>
                </React.Fragment>}
                {open && <ResultsMenu stab={stab} setStab={setStab} counts={statusCounts} sort={sort} setSort={setSort} view={view}
                  setView={v=>{ setView(v); if(v!=='card') setOpenId(null); }} bulk={bulk} setBulk={b=>{ setBulk(b); setSel([]); if(b) setOpenId(null); }}/>}
                {open && <IconBtn label="Hide results" onClick={()=>setShowList(false)}><PanelIcon side="left"/></IconBtn>}
              </div>
              )}
              {!open && !graph && (
                <div className="seg-host" style={{padding:'0 var(--space-3)'}}>
                  <SegControl variant="underline" size="sm" tabs label="Review status" value={stab} onChange={setStab}
                    options={RX_STATUS_TABS.map(t=>[t.id, t.label, null, statusCounts[t.id].toLocaleString()])}/>
                </div>
              )}
              </div>
              {graph && !open ? <GxExplorer key={q} q={q} start={gxStart}/> :
              <div style={{flex:1,...(view==='list'&&!open ? {display:'flex',flexDirection:'column',minHeight:0} : {overflowY:'auto',padding:open?10:16}),background:'rgba(248,250,252,.6)'}}>
                <Loading phase={view==='list'&&!open?'ready':listPhase} label="Loading results" skeleton={open ? <div className="card" style={{padding:'var(--space-1) var(--space-3)'}}><SkeletonRows rows={8} action={false}/></div> : <SkeletonCards count={view==='grid'?8:4} variant={view==='grid'?'grid':'list'}/>}>
                <React.Fragment>
                {list.length===0 && !(view==='list' && !open) && <EmptyState icon="search" title="No files match these filters">Try removing a filter or widening the date range.</EmptyState>}
                {open
                  ? <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>{list.map(r=><RxCompact key={r.id} r={r} q={q} active={r.id===openId} status={status[r.id]} onOpen={()=>setOpenId(r.id)} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>)}</div>
                  : view==='grid'
                    ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:'var(--space-3)'}}>{list.map(r=><RxGrid key={r.id} r={r} status={status[r.id]} bulk={bulk} selected={sel.includes(r.id)} onSelect={()=>toggleSel(r.id)} onOpen={()=>setOpenId(r.id)}/>)}</div>
                    : view==='list'
                      ? <RxDataTable key={tv.id} list={list} all={all} status={status} q={q} bulk={bulk} sel={sel} onTick={tickFile} onTickAll={ids=>{ setSel(ids); setBulk(ids.length>0); }} onOpen={id=>setOpenId(id)} tv={tv} setCols={setCols} full={full} hf={hfAll} setHf={setHfKey}
                          content={content} loading={listPhase!=='ready'} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>
                      : <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>{list.map(r=><RxCard key={r.id} r={r} q={q} status={status[r.id]} bulk={bulk} selected={sel.includes(r.id)} onSelect={()=>toggleSel(r.id)} onOpen={()=>setOpenId(r.id)} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>)}</div>}
                </React.Fragment>
                </Loading>
              </div>}
            </section>
          ) : <Rail label="Results" onExpand={()=>setShowList(true)}/>}
          {tvEdit && <RxTableEditor view={tvEdit} onClose={()=>setTvEdit(null)} onSave={saveTv} onDelete={delTv}/>}

          {open && <div style={{flex:1,minWidth:0,minHeight:0,display:'flex',padding:'var(--space-3)',background:'var(--background)'}}>
           <div className="pop" style={{flex:1,minWidth:0,minHeight:0,display:'flex',flexDirection:'column',background:'#fff',border:'1px solid var(--border)',borderRadius:12,boxShadow:'var(--shadow-md)',overflow:'hidden'}}>
            <RxFileHeader r={open} status={status[open.id]||'unprocessed'}
              decide={s=>{ const cur=status[open.id]||'unprocessed';
                if(s==='valuable' && cur!=='valuable'){ setValuing(open.id); return; }
                if(cur==='valuable'){ setUnvaluing({id:open.id, to:s}); return; }   // taking Valuable off: confirm first
                decide(open.id,s); }}
              onClose={()=>setOpenId(null)} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>
            <div style={{flex:1,minHeight:0,display:'flex'}}>
              <RxViewer r={open} q={q} showList={showList} setShowList={setShowList} showDetails={showDetails} setShowDetails={setShowDetails}/>
              {showDetails
                ? <RxDetails r={open} q={q} status={status[open.id]||'unprocessed'} val={valMeta[open.id]} history={history.filter(h=>h.id===open.id)} flags={flags} fmap={fmap} tab={detailsTab} setTab={setDetailsTab}/>
                : <DetailsRail tab={detailsTab} onPick={t=>{ setDetailsTab(t); setShowDetails(true); }}/>}
            </div>
           </div>
          </div>}
          {unvaluing && unvaluing.bulk && <RxUnvalueModal r={{title:unvaluing.ids.length+' valuable file'+(unvaluing.ids.length>1?'s':'')}} to={unvaluing.to} onClose={()=>setUnvaluing(null)}
            onConfirm={()=>{ const {ids,to}=unvaluing; setValMeta(m=>{ const n={...m}; ids.forEach(id=>delete n[id]); return n; }); ids.forEach(id=>tgRemoveByResult(id)); setUnvaluing(null); bulkSet(to, true); }}/>}
          {unvaluing && !unvaluing.bulk && <RxUnvalueModal r={all.find(x=>x.id===unvaluing.id)} to={unvaluing.to} val={valMeta[unvaluing.id]} onClose={()=>setUnvaluing(null)}
            onConfirm={()=>{ const {id,to}=unvaluing; decide(id, to==='valuable'?'valuable':to); setValMeta(m=>{ const n={...m}; delete n[id]; return n; }); tgRemoveByResult(id); setUnvaluing(null);
              flash(to==='not'?'Marked no value · removed from the review queue':'No longer marked valuable · removed from the review queue'); }}/>}
          {valuing && <ValuableModal r={all.find(x=>x.id===valuing)} onClose={()=>setValuing(null)}
            onSubmit={(type,reasons)=>{ decide(valuing,'valuable'); setValMeta(m=>({...m,[valuing]:{type,reasons}})); tgAddFromResult(all.find(x=>x.id===valuing), type, reasons); setValuing(null);
              flash(type==='A'?'Marked valuable · Type A · needs a justification in File Triage':'Marked valuable · Type '+type+' · ready to package in File Triage'); }}/>}
        </div>
      )}
    </div>
  );
}

// ---------- result renderings ----------
function RxCard({r, q, status, bulk, selected, onSelect, onOpen, flags, setFlags, fmap, setFmap}){
  const m = MATCH[r.match];
  return (
    <div className="card" onClick={bulk?onSelect:onOpen}
      style={{display:'flex',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-4)',cursor:'pointer',boxShadow:selected?'0 0 0 3px var(--accent-subtle)':'var(--shadow-sm)',borderColor:selected?'var(--accent)':undefined,transition:'border-color .15s, box-shadow .15s'}}
      onMouseEnter={e=>{ if(!selected) e.currentTarget.style.boxShadow='var(--shadow)'; }} onMouseLeave={e=>{ if(!selected) e.currentTarget.style.boxShadow='var(--shadow-sm)'; }}>
      {bulk && <input type="checkbox" checked={selected} onChange={onSelect} onClick={e=>e.stopPropagation()} aria-label={'Select '+r.title} style={{width:16,height:16,accentColor:'var(--accent)',marginTop:'var(--space-3)'}}/>}
      <RxThumb r={r}/>
      <div style={{flex:1,minWidth:0}}>
        <RxPath path={r.path}/>
        <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:selected?'var(--accent)':'var(--foreground)',margin:'var(--space-1) 0 var(--space-1-5)',letterSpacing:'-.01em'}}><button onClick={e=>{e.stopPropagation();onOpen();}} style={{border:0,background:'transparent',padding:0,margin:0,font:'inherit',color:'inherit',textAlign:'left',cursor:'pointer'}}>{r.title}</button></div>
        <div style={{fontSize:'var(--text-sm)',lineHeight:1.55,color:'var(--secondary-foreground)'}}>{hl(r.snippet,q)}</div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',flexWrap:'wrap'}}>
          <FileUid name={r.title}/><span aria-hidden="true">·</span><span>{PEOPLE[r.who].name.split(' ')[0]}</span><span aria-hidden="true">·</span><span>{r.time}</span><span aria-hidden="true">·</span><span>{r.size}</span>
          {r.dims && <React.Fragment><span aria-hidden="true">·</span><span>{r.dims}</span></React.Fragment>}
          {r.lang && <React.Fragment><span aria-hidden="true">·</span><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1)'}}><Icon name="translate" size={12}/>{r.lang}</span></React.Fragment>}
          {m && <React.Fragment><span aria-hidden="true">·</span><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1)',color:'var(--secondary-foreground)'}}><Icon name={m.icon} size={12}/>{m.label}</span></React.Fragment>}
        </div>
      </div>
      <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2)',flex:'none'}} onClick={e=>e.stopPropagation()}>
        <RxStatus s={status}/>
        <FlagMenu rid={r.id} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>
        <button className="btn btn-ghost btn-icon" aria-label="Share" title="Share"><Icon name="share-variant" size={15}/></button>
      </div>
    </div>
  );
}
function RxCompact({r, q, active, status, onOpen, flags, setFlags, fmap, setFmap}){
  return (
    <div className="card" onClick={onOpen}
      style={{display:'flex',gap:'var(--space-2-5)',padding:'var(--space-2-5) var(--space-3)',cursor:'pointer',borderColor:active?'var(--accent)':undefined,boxShadow:active?'0 0 0 3px var(--accent-subtle)':'var(--shadow-sm)'}}>
      <RxThumb r={r} size={34}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-1-5)'}}>
          <span style={{flex:1,minWidth:0,fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',lineHeight:1.35,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}><button aria-current={active?'true':undefined} onClick={e=>{e.stopPropagation();onOpen();}} style={{border:0,background:'transparent',padding:0,margin:0,font:'inherit',color:'inherit',textAlign:'left',cursor:'pointer'}}>{r.title}</button></span>
          <RxStatus s={status}/>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-1)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
          <FileUid name={r.title}/><span>·</span><span>{PEOPLE[r.who].name.split(' ')[0]}</span><span>·</span><span>{r.time}</span>
          <div style={{flex:1}}></div>
          <FlagMenu rid={r.id} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap} size="sm"/>
        </div>
      </div>
    </div>
  );
}
function RxGrid({r, status, bulk, selected, onSelect, onOpen}){
  return (
    <div className="card" role="button" tabIndex={0} onClick={bulk?onSelect:onOpen} onKeyDown={e=>e.key==='Enter'&&(bulk?onSelect():onOpen())}
      style={{padding:0,overflow:'hidden',cursor:'pointer',borderColor:selected?'var(--accent)':undefined,boxShadow:selected?'0 0 0 3px var(--accent-subtle)':undefined}}>
      <div style={{height:110,display:'flex',alignItems:'center',justifyContent:'center',background:(r.type==='images'||r.type==='videos')?'linear-gradient(135deg,var(--cat-pink-subtle),#E9E3FB)':'var(--background)',position:'relative'}}>
        <Icon name={TYPE_ICON[r.type]||'file'} size={30} style={{color:'var(--muted-foreground)'}}/>
        {bulk && <input type="checkbox" checked={selected} onChange={onSelect} onClick={e=>e.stopPropagation()} aria-label={'Select '+r.title} style={{position:'absolute',top:10,left:10,width:16,height:16,accentColor:'var(--accent)'}}/>}
        <span style={{position:'absolute',top:8,right:8}}><RxStatus s={status}/></span>
      </div>
      <div style={{padding:'var(--space-2-5) var(--space-3)'}}>
        <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',color:selected?'var(--accent)':undefined}}>{r.title}</div>
        <FileUid name={r.title} style={{marginTop:'var(--space-0-5)'}}/>
        <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{r.time} · {r.size}</div>
      </div>
    </div>
  );
}
function RxTable({list, status, bulk, sel, toggleSel, onOpen}){
  const th={textAlign:'left',fontSize:'var(--text-xs)',fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)'};
  const td={padding:'var(--space-2-5) var(--space-3)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',whiteSpace:'nowrap'};
  return (
    <div className="card" style={{padding:0,overflow:'auto'}}>
      <table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead><tr>{bulk&&<th style={th}><span className="sr-only" style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)'}}>Select</span></th>}
          <th style={th}>Name</th><th style={th}>Location</th><th style={th}>Author</th><th style={th}>Modified</th><th style={th}>Size</th><th style={th}>Status</th></tr></thead>
        <tbody>{list.map(r=>(
          <tr key={r.id} onClick={()=>bulk?toggleSel(r.id):onOpen(r.id)} aria-selected={bulk?sel.includes(r.id):undefined} style={{cursor:'pointer',background:sel.includes(r.id)?'var(--accent-subtle)':'transparent'}}
            onMouseEnter={e=>{ if(!sel.includes(r.id)) e.currentTarget.style.background='var(--background)'; }} onMouseLeave={e=>{ if(!sel.includes(r.id)) e.currentTarget.style.background='transparent'; }}>
            {bulk&&<td style={td}><input type="checkbox" checked={sel.includes(r.id)} onChange={()=>toggleSel(r.id)} onClick={e=>e.stopPropagation()} aria-label={'Select '+r.title} style={{accentColor:'var(--accent)'}}/></td>}
            <td style={{...td,color:'var(--foreground)',fontWeight:'var(--weight-semibold)'}}><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)'}}><Icon name={TYPE_ICON[r.type]||'file'} size={15} style={{color:'var(--muted-foreground)'}}/>{r.title}<FileUid name={r.title}/></span></td>
            <td style={{...td,fontFamily:'var(--font-mono)',fontSize:'var(--text-xs)'}}>{r.path.join(' / ')}</td>
            <td style={td}>{PEOPLE[r.who].name}</td><td style={td}>{r.time}</td><td style={td}>{r.size}</td>
            <td style={td}>{(status[r.id]||'unprocessed')==='unprocessed'?<span className="muted">Unprocessed</span>:<RxStatus s={status[r.id]}/>}</td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}

// ---------- file viewer ----------
function RxFileHeader({r, status, decide, canUndo, undo, onClose, flags, setFlags, fmap, setFmap}){
  const decBtn = (s, icon, label)=>{
    const on = status===s;
    return (
      <button onClick={()=>decide(s)} aria-pressed={on} title={label}
        style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',height:32,padding:'0 var(--space-3)',borderRadius:8,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',
          border:'1px solid '+(on?RX_STATUS[s].fg:'var(--border-strong)'),background:on?RX_STATUS[s].bg:'#fff',color:on?RX_STATUS[s].fg:'var(--secondary-foreground)'}}>
        <Icon name={icon} size={16}/>{label}
      </button>
    );
  };
  return (
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)',flex:'none'}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.title}</div>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-0-5)'}}><RxPath path={r.path}/>
            <button className="btn btn-ghost btn-icon" aria-label="Share" title="Share" style={{width:22,height:22}}><Icon name="share-variant" size={13}/></button></div>
        </div>
        {decBtn('not','thumb-down-outline','No value')}
        {decBtn('valuable','thumb-up-outline','Valuable')}
        {status==='valuable' && <RxTriageButton r={r}/>}
        <FlagMenu rid={r.id} flags={flags} setFlags={setFlags} fmap={fmap} setFmap={setFmap}/>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close file" title="Close"><Icon name="x" size={17}/></button>
      </div>
  );
}

// in the viewer header: where this valuable file stands in Triage (D-037)
function RxTriageButton({r}){
  const s = useTriage();
  const [adding,setAdding] = React.useState(false);
  const f = tgFileByResult(s, r.id);
  if(!f) return null;
  const key = f.groupId ? 'g:'+f.groupId : 'f:'+f.id;
  const st = (tgSubject(s,key)||{rec:f}).rec.status;
  const pkg = f.packageId && s.packages.find(p=>p.id===f.packageId);
  if(['needs','draft','rework','denied'].includes(st)) return <button className="btn btn-secondary" onClick={()=>openTriage(key)}><Icon name="pen" size={15}/>{st==='denied'?'View justification':'Add justification'}</button>;
  if(st==='sent') return <button className="btn btn-secondary" onClick={()=>openTriage(key)} title="Sent to your manager"><Icon name="clock" size={15}/>Awaiting approval</button>;
  if(st==='ready') return <React.Fragment><button className="btn btn-secondary" onClick={()=>setAdding(true)}><Icon name="plus" size={15}/>Add to package</button>
    {adding && <TgAddToPackage s={s} subjectKey={key} onClose={()=>setAdding(false)} onDone={msg=>{ setAdding(false); window.__flash && window.__flash(msg); }}/>}</React.Fragment>;
  return <span className="pill" title={pkg?pkg.name:''} style={{background:'var(--cat-teal-subtle)',color:'var(--cat-teal-fg)'}}>In package</span>;
}

// a page-by-page document viewer for the original file
function RxDocViewer({r, foreign, paras, compact}){
  const pages = r.pages || Math.max(3, (hashNum(r.title)%40)+3);
  const [page,setPage] = React.useState(1);
  const [zoom,setZoom] = React.useState(100);
  const [thumbs,setThumbs] = React.useState(!compact);
  React.useEffect(()=>{ setPage(1); setZoom(100); },[r.id]);
  const go = n=>setPage(Math.max(1,Math.min(pages,n)));
  const langLabel = foreign ? 'Original · '+r.lang : 'Original';
  const dark = 'var(--neutral-800)';
  const tb = {background:'transparent',border:0,color:'var(--border)',width:28,height:28,borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'};
  return (
    <div style={{maxWidth:820,margin:'0 auto',borderRadius:10,overflow:'hidden',border:'1px solid var(--border-strong)',boxShadow:'var(--shadow-sm)',display:'flex',flexDirection:'column',background:'var(--border)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-3)',background:dark,color:'#fff'}}>
        <button style={tb} aria-label={thumbs?'Hide page thumbnails':'Show page thumbnails'} aria-pressed={thumbs} onClick={()=>setThumbs(v=>!v)}><PanelIcon side="left"/></button>
        <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',minWidth:0,flex:1,display:'flex'}}><LeFileName name={r.title}/></span>
        <button style={tb} aria-label="Previous page" disabled={page<=1} onClick={()=>go(page-1)}><Icon name="chevron_down" size={15} style={{transform:'rotate(180deg)'}}/></button>
        <label className="sr-only" htmlFor={'rx-page-'+r.id}>Page</label>
        <input id={'rx-page-'+r.id} value={page} inputMode="numeric" onChange={e=>{ const n=parseInt(e.target.value,10); if(!isNaN(n)) go(n); }}
          style={{width:38,height:26,borderRadius:5,border:0,background:'var(--neutral-700)',color:'#fff',textAlign:'center',fontSize:'var(--text-sm)',fontFamily:'inherit'}}/>
        <span style={{fontSize:'var(--text-sm)',color:'var(--neutral-400)'}}>/ {pages}</span>
        <button style={tb} aria-label="Next page" disabled={page>=pages} onClick={()=>go(page+1)}><Icon name="chevron_down" size={15}/></button>
        <span style={{width:1,height:18,background:'var(--secondary-foreground)',margin:'0 var(--space-1)'}}></span>
        <button style={tb} aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(50,z-10))}><Icon name="minus" size={14}/></button>
        <span style={{fontSize:'var(--text-sm)',minWidth:40,textAlign:'center'}}>{zoom}%</span>
        <button style={tb} aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(200,z+10))}><Icon name="plus" size={14}/></button>
      </div>
      <div style={{display:'flex',minHeight:compact?260:420,maxHeight:compact?360:'calc(100vh - 330px)'}}>
        {thumbs && (
          <div aria-label="Pages" style={{width:84,flex:'none',overflowY:'auto',padding:'var(--space-2-5) 0',display:'flex',flexDirection:'column',alignItems:'center',gap:'var(--space-2-5)',background:'var(--border-strong)'}}>
            {Array.from({length:Math.min(pages,30)},(_,i)=>i+1).map(n=>(
              <button key={n} onClick={()=>go(n)} aria-label={'Page '+n} aria-current={n===page?'page':undefined}
                style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'var(--space-1)',border:0,background:'transparent',cursor:'pointer',fontFamily:'inherit',padding:0}}>
                <span style={{width:52,height:66,background:'#fff',borderRadius:3,border:'2px solid '+(n===page?'var(--accent)':'transparent'),padding:'var(--space-1-5)',display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
                  {[0,1,2,3].map(k=><span key={k} style={{height:3,width:k===0?'70%':'100%',background:'var(--border-strong)',borderRadius:2}}></span>)}
                </span>
                <span style={{fontSize:'var(--text-xs)',color:n===page?'var(--accent)':'var(--secondary-foreground)',fontWeight:n===page?700:500}}>{n}</span>
              </button>
            ))}
          </div>
        )}
        <div style={{flex:1,overflow:'auto',padding:'var(--space-4)'}}>
          <div style={{background:'#fff',padding:'var(--space-5) var(--space-6)',minHeight:360,fontSize:14*zoom/100,lineHeight:1.75,color:'var(--foreground)',boxShadow:'0 1px 2px rgba(15,23,42,.08)'}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:'var(--space-2-5)',fontSize:11.5*zoom/100,color:'var(--muted-foreground)',borderBottom:'1px solid var(--border)',paddingBottom:'var(--space-1-5)',marginBottom:'var(--space-3)'}}>
              <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.title}</span><span style={{whiteSpace:'nowrap'}}>{langLabel}</span>
            </div>
            {page===1 && <div style={{fontSize:17*zoom/100,fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-2-5)'}}>{r.title.replace(/\.[^.]+$/,'')}</div>}
            {paras.map((t,i)=><p key={i} dir={foreign && TR_RTL && TR_RTL[r.lang]?'rtl':'ltr'} style={{margin:'0 0 var(--space-3)'}}>{t}</p>)}
          </div>
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',padding:'var(--space-2) var(--space-3-5)',background:dark,color:'var(--border-strong)',fontSize:'var(--text-sm)'}}>
        <span>{langLabel}</span><span>Page {page} of {pages}</span>
      </div>
    </div>
  );
}

// a small menu anchored under a toolbar button (portaled so the viewer can't clip it)
function RxVersionMenu({label, button, children, width=300}){
  const [pos,setPos] = React.useState(null);
  const btn = React.useRef(null), pop = React.useRef(null);
  React.useEffect(()=>{
    if(!pos) return;
    const down=e=>{ if(!pop.current?.contains(e.target) && !btn.current?.contains(e.target)) setPos(null); };
    const key=e=>{ if(e.key==='Escape') setPos(null); };
    document.addEventListener('mousedown',down); window.addEventListener('keydown',key);
    return ()=>{ document.removeEventListener('mousedown',down); window.removeEventListener('keydown',key); };
  },[pos]);
  function toggle(){ if(pos){ setPos(null); return; } const r=btn.current.getBoundingClientRect(); setPos({top:r.bottom+6, left:r.left}); }
  return (
    <span ref={btn} style={{display:'inline-flex'}}>
      {button({open:!!pos, toggle})}
      {pos && ReactDOM.createPortal(
        <div ref={pop} role="dialog" aria-label={label} className="pop card" style={{position:'fixed',zIndex:'var(--z-popover)',...pos,width,borderRadius:10,boxShadow:'var(--shadow-lg)',overflow:'hidden'}}>
          {children(()=>setPos(null))}
        </div>, document.body)}
    </span>
  );
}

const RX_ENGINES = [['google','Google Translate'],['deepl','DeepL'],['claude','Claude']];

function RxViewer({r, q, showDetails, setShowDetails, req:reqProp, plainOriginal, noHuman, toolbarExtra}){   // toolbarExtra: controls after the version switch (package viewer: Create version)   // noHuman: hide the Human view (a task still producing it)
  const foreign = !!r.lang;
  const [lens,setLens] = React.useState('original');
  const [sending,setSending] = React.useState(null);
  // machine translation versions: one basic version to start; others are generated on request
  const [versions,setVersions] = React.useState(()=>[{id:'basic', label:'Basic', desc:'Unformatted · low cost', at:'10:50 AM'}]);
  const [vSel,setVSel] = React.useState('basic');
  const [vStar,setVStar] = React.useState(null);
  const [generating,setGenerating] = React.useState(null);
  const [humanSel,setHumanSel] = React.useState(0);
  React.useEffect(()=>{ setLens('original'); setVersions([{id:'basic', label:'Basic', desc:'Unformatted · low cost', at:'10:50 AM'}]); setVSel('basic'); setVStar(null); setHumanSel(0); },[r.id]);
  const reqs = useTranslations();
  const req = reqProp || reqs.find(x=>x.source==='file:'+r.id);
  const humanText = r.human || (req && req.status==='delivered' ? req.translation : null);
  const body = [r.snippet,
    '…total invoiced: $142,500.00 — payment due within 30 days. Reference: INV-2024-0891…',
    '…pursuant to the terms outlined in Section 4.2, the parties agree to binding arbitration in the event of a material breach…'];
  const shownVersion = versions.find(v=>v.id===vSel) || versions[0];
  const docPhase = usePhase(r.id);   // simulated file load (DS-021)

  // every human translation request for this file, newest finished one first
  const fileReqs = reqProp ? [reqProp] : reqs.filter(x=>x.source==='file:'+r.id);
  const humans = [
    ...(humanText ? [{done:true, who:(req&&req.translator)||'Linguist', by:(req&&req.from)||'Investigator', when:(req&&req.requested)||'Earlier', text:humanText}] : []),
    ...fileReqs.filter(x=>x.status!=='delivered').map(x=>({done:false, who:x.translator||null, by:x.from||'Investigator', when:x.requested||'', status:x.status})),
  ];
  const hSel = humans[humanSel] && humans[humanSel].done ? humans[humanSel] : humans.find(h=>h.done);

  function generate(engine, name){
    setGenerating(engine);
    setTimeout(()=>{
      const t = new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
      setVersions(vs=>[{id:engine+'-'+Date.now(), label:name, desc:engine==='claude'?'Formatted · reads context':'Formatted', at:t}, ...vs]);
      setGenerating(null);
      window.__flash && window.__flash(name+' translation ready');
    }, 900);
  }
  // with no star the latest version shows
  React.useEffect(()=>{ if(!vStar && versions.length) setVSel(versions[0].id); },[versions.length]);

  const verBtn = (txt, open, toggle, star)=>(
    <button className="btn btn-secondary" aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
      {star && <Icon name="star_fill" size={13} style={{color:'var(--cat-amber)'}}/>}{txt}<Icon name="chevron_down" size={13} style={{transform:open?'rotate(180deg)':'none'}}/></button>
  );
  const menuHead = t => <div className="eyebrow" style={{padding:'var(--space-3) var(--space-3-5) var(--space-2)'}}>{t}</div>;
  const note = t => <div className="muted" style={{fontSize:'var(--text-xs)',lineHeight:1.45,padding:'var(--space-2) var(--space-3-5) var(--space-3)'}}>{t}</div>;

  return (
    <section aria-label={'Viewing '+r.title} style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',background:'#fff',minHeight:0}}>
      {/* toolbar: which version you're reading on the left, details toggle on the right */}
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',background:'#fff'}}>
        {foreign ? (
          <SegControl label="Version" size="sm" value={lens} onChange={setLens}
            options={[['original',plainOriginal?'Original':'Original'],['machine','Machine'],['human','Human']].filter(([id])=>!(noHuman && id==='human')).map(([id,lb])=>[id, id==='human' ? <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}>{lb}<span aria-label={humanText?'available':'not yet available'} style={{width:6,height:6,borderRadius:'50%',background:humanText?'var(--success)':'var(--border-strong)'}}></span></span> : lb])}/>
        ) : null}

        {foreign && lens==='machine' && (
          <RxVersionMenu label="Translation versions" button={({open,toggle})=>verBtn(shownVersion.label, open, toggle, vStar===shownVersion.id)}>
            {close=>(
              <div>
                {menuHead('Translation versions')}
                <div role="listbox" aria-label="Translation versions">
                  {versions.map((v,i)=>(
                    <div key={v.id} role="option" aria-selected={v.id===vSel} onClick={()=>{ setVSel(v.id); close(); }}
                      style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2-5) var(--space-3-5)',cursor:'pointer',background:v.id===vSel?'var(--accent-subtle)':'transparent'}}>
                      <span style={{width:14,flex:'none',color:'var(--accent)'}}>{v.id===vSel && <Icon name="check" size={14} sw={2.4}/>}</span>
                      <span style={{flex:1,minWidth:0}}>
                        <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{v.label}</span>{i===0 && <span style={{fontSize:'var(--text-xs)',color:'#B45309',fontWeight:'var(--weight-semibold)'}}> Latest</span>}
                        <span className="muted" style={{display:'block',fontSize:'var(--text-xs)'}}>{v.desc} · {v.at}</span>
                      </span>
                      <button className="btn btn-ghost btn-icon btn-sm" aria-label={vStar===v.id?'Stop showing '+v.label+' by default':'Show '+v.label+' by default'} aria-pressed={vStar===v.id}
                        onClick={e=>{ e.stopPropagation(); setVStar(s=>s===v.id?null:v.id); if(vStar!==v.id) setVSel(v.id); }}>
                        <Icon name={vStar===v.id?'star_fill':'star'} size={15} style={{color:vStar===v.id?'var(--cat-amber)':'var(--muted-foreground)'}}/></button>
                    </div>
                  ))}
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)',padding:'var(--space-2-5) var(--space-3-5) 0',borderTop:'1px solid var(--border)'}}>
                  {RX_ENGINES.map(([id,name])=>(
                    <button key={id} className="btn btn-secondary" disabled={!!generating} onClick={()=>generate(id,name)} style={{justifyContent:'flex-start'}}>
                      {generating===id ? <Spinner size={13}/> : <Icon name="plus" size={13}/>}{generating===id?'Generating '+name+'…':'Generate '+name}</button>
                  ))}
                </div>
                {note('The star marks the version shown by default. With no star, the latest one is shown.')}
              </div>
            )}
          </RxVersionMenu>
        )}

        {foreign && lens==='human' && humans.length>0 && (
          <RxVersionMenu label="Human translations" width={320} button={({open,toggle})=>verBtn(hSel ? (hSel.who||'Linguist')+(hSel.when?' · '+hSel.when:'') : 'Requested', open, toggle)}>
            {close=>(
              <div>
                {menuHead('Human translations')}
                {humans.map((h,i)=>(
                  <div key={i} role={h.done?'option':undefined} aria-selected={h.done?h===hSel:undefined} onClick={()=>{ if(h.done){ setHumanSel(i); close(); } }}
                    style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2-5) var(--space-3-5)',cursor:h.done?'pointer':'default',background:h===hSel?'var(--accent-subtle)':'transparent'}}>
                    <span style={{width:14,flex:'none',color:'var(--accent)'}}>{h===hSel && <Icon name="check" size={14} sw={2.4}/>}</span>
                    <span style={{flex:1,minWidth:0}}>
                      <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{h.done ? h.who : h.who || 'Not assigned yet'}</span>{h.done && i===0 && <span style={{fontSize:'var(--text-xs)',color:'var(--success-foreground)',fontWeight:'var(--weight-semibold)'}}> Latest</span>}
                      <span className="muted" style={{display:'block',fontSize:'var(--text-xs)'}}>Requested by {h.by}{h.when?' · '+h.when:''}</span>
                    </span>
                    {!h.done && <LePill m={h.who?{label:'In progress',color:'var(--warning-foreground)',tint:'var(--warning-subtle)'}:{label:'New',color:'var(--secondary-foreground)',tint:'var(--secondary)'}}/>}
                  </div>
                ))}
                {!reqProp && <div style={{padding:'var(--space-2-5) var(--space-3-5) 0',borderTop:'1px solid var(--border)'}}>
                  <button className="btn btn-primary" style={{width:'100%'}} onClick={()=>{ close(); setSending({key:'file:'+r.id, kind:'Document', title:r.title, lang:r.lang, text:r.snippet, subj:null, caseId:'22-1187'}); }}><Icon name="plus" size={13}/>Request another translation</button>
                </div>}
                {note('Translations requested by anyone show here. The newest finished one is shown by default.')}
              </div>
            )}
          </RxVersionMenu>
        )}
        {toolbarExtra}

        <div style={{flex:1}}></div>
        {setShowDetails && <IconBtn label={showDetails?'Hide details':'Show details'} active={showDetails} onClick={()=>setShowDetails(v=>!v)}><PanelIcon side="right"/></IconBtn>}
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'var(--space-5)',background:'var(--background)'}}>
        <Loading phase={docPhase} label="Loading file" skeleton={<SkeletonDoc/>}>
        {lens==='original' ? <RxDocViewer r={r} foreign={foreign} paras={foreign?[r.snippet]:body.map(t=>t)}/> : (
          <div className="card" style={{maxWidth:760,margin:'0 auto',padding:'var(--space-6) var(--space-6)',boxShadow:'var(--shadow-sm)'}}>
            {lens==='human' && !hSel ? (
              <div style={{textAlign:'center',padding:'var(--space-6) var(--space-2-5)'}}>
                <Icon name="translate" size={28} style={{color:'var(--muted-foreground)'}}/>
                <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',marginTop:'var(--space-2)'}}>No human translation yet</div>
                <p className="muted" style={{fontSize:'var(--text-sm)',margin:'var(--space-1-5) auto var(--space-3-5)',maxWidth:360}}>{req?'Requested from a translator · '+TR_STATUS[req.status].label.toLowerCase()+(req.due?' · due '+req.due:''):'Request a translation to get a reviewed English version.'}</p>
                {!req && <button className="btn btn-primary" onClick={()=>setSending({key:'file:'+r.id, kind:'Document', title:r.title, lang:r.lang, text:r.snippet, subj:null, caseId:'22-1187'})}><Icon name="translate" size={14}/>Request a translation</button>}
              </div>
            ) : (
              <React.Fragment>
                {lens==='machine' ? (
                  <div style={{display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start',padding:'var(--space-2-5) var(--space-3)',borderRadius:8,background:'var(--background)',border:'1px solid var(--border)',marginBottom:'var(--space-4)',fontSize:'var(--text-sm)'}}>
                    <Icon name="translate" size={16} style={{color:'var(--muted-foreground)',flex:'none',marginTop:1}}/>
                    <span><b style={{fontWeight:'var(--weight-semibold)'}}>{shownVersion.label}</b> · {shownVersion.desc.toLowerCase()} · {r.lang} → English · machine translated. Check names and figures before relying on it.</span>
                  </div>
                ) : (
                  <div style={{display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start',padding:'var(--space-2-5) var(--space-3)',borderRadius:8,background:'var(--success-subtle)',border:'1px solid #BBF7D0',marginBottom:'var(--space-4)',fontSize:'var(--text-sm)',color:'#166534'}}>
                    <Icon name="shield_check" size={16} style={{flex:'none',marginTop:1}}/>
                    <span><b style={{fontWeight:'var(--weight-semibold)'}}>Human translation</b> · {r.lang} → English · translated by {hSel.who} · requested by {hSel.by}{hSel.when?' · '+hSel.when:''}</span>
                  </div>
                )}
                <div style={{fontSize:'var(--text-base)',lineHeight:1.75,color:'var(--foreground)'}}>
                  {[lens==='machine'?r.machine:hSel.text].map((t,i)=><p key={i} style={{margin:'0 0 var(--space-3)'}}>{hl(t,q)}</p>)}
                </div>
                <div style={{borderTop:'1px solid var(--border)',marginTop:'var(--space-4)',paddingTop:'var(--space-3)'}}>
                  <div className="eyebrow">Tags</div>
                  <div style={{display:'flex',gap:'var(--space-1-5)',marginTop:'var(--space-2)'}}><span className="pill" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}>draft</span>{q && <span className="pill" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}>{q}</span>}</div>
                </div>
              </React.Fragment>
            )}
          </div>
        )}
        </Loading>
      </div>
      {sending && <SendToTranslatorModal source={sending} onClose={()=>setSending(null)} onSent={rq=>{ setSending(null); window.__flash&&window.__flash('Requested · '+rq.id); }}/>}
    </section>
  );
}

const RX_DETAIL_TABS = [['meta','Metadata','file'],['comments','Comments','comment'],['history','History','history']];

// collapsed details: the tab icons stack; clicking one reopens the panel on that tab
function DetailsRail({tab, onPick, extraTabs=[]}){
  return (
    <nav aria-label="File details" style={{width:48,flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',alignItems:'center',gap:'var(--space-1)',paddingTop:'var(--space-2-5)'}}>
      {[...RX_DETAIL_TABS, ...extraTabs.map(t=>[t.id,t.label,t.icon])].map(([id,lb,ic])=>(
        <button key={id} onClick={()=>onPick(id)} aria-label={'Show '+lb} title={lb}
          style={{width:34,height:34,border:0,borderRadius:8,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',
            background:'transparent',color:tab===id?'var(--accent)':'var(--secondary-foreground)'}}
          onMouseEnter={e=>e.currentTarget.style.background='var(--secondary)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
          <Icon name={ic} size={17}/>
        </button>
      ))}
    </nav>
  );
}

// ---------- "What kind of valuable is this file?" ----------
const VAL_TYPES = [
  {id:'A', title:'Type A', desc:'Needs a justification. Pick the reasons it’s valuable, then explain them in the review queue.', pill:'Goes through review'},
  {id:'B', title:'Type B', desc:'No reasons needed. Skips the justification process and is ready to add to a package.', pill:'Auto-approved'},
  {id:'C', title:'Type C', desc:'No reasons needed. Skips the justification process and is ready to add to a package.', pill:'Auto-approved'},
];
const VAL_REASONS = [
  {id:'direct', label:'Direct evidence', desc:'Proves or disproves a key fact in the matter on its own.'},
  {id:'financial', label:'Financial impact', desc:'Shows amounts, valuations, losses or obligations that change the outcome.'},
  {id:'legal', label:'Legal exposure', desc:'Creates, limits or reveals liability, risk or a contractual duty.'},
  {id:'timeline', label:'Establishes timeline', desc:'Pins down who knew what, and when, or fixes the order of events.'},
  {id:'decision', label:'Decision-maker involved', desc:'Contains a decision, approval or instruction from someone with authority.'},
  {id:'contradicts', label:'Contradicts a statement', desc:'Conflicts with another document, testimony or a public position.'},
  {id:'corroborates', label:'Corroborates other evidence', desc:'Backs up a fact already established elsewhere in the matter.'},
  {id:'new-party', label:'Identifies a new person or entity', desc:'Names someone or something not yet in the matter.'},
  {id:'privileged', label:'Privileged or sensitive', desc:'May be privileged, confidential or need special handling.'},
  {id:'foreign', label:'Foreign-language content of interest', desc:'Needs translation before its value can be confirmed.'},
  {id:'regulatory', label:'Regulatory relevance', desc:'Bears on a regulation, filing or compliance obligation.'},
  {id:'unique', label:'Unique or irreplaceable', desc:'The only copy, or information that exists nowhere else.'},
];
// confirm before a file stops being Valuable
function RxUnvalueModal({r, to, val, onClose, onConfirm}){
  const toNot = to==='not';
  return (
    <Dialog onClose={onClose} size="sm" align="center" panelStyle={{padding:'var(--space-5) var(--space-5)'}} role="alertdialog" labelledBy="rx-unval-t" describedBy="rx-unval-d">
        <div style={{display:'flex',gap:'var(--space-3)',alignItems:'flex-start'}}>
          <span style={{width:36,height:36,borderRadius:9,background:'var(--warning-subtle)',color:'#B45309',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="alert" size={18}/></span>
          <div style={{minWidth:0}}>
            <h2 id="rx-unval-t" style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',margin:'var(--space-1) 0 var(--space-1-5)'}}>{toNot?'Change to No value?':to==='blocked'?'Block a valuable file?':'Remove Valuable from this file?'}</h2>
            <div id="rx-unval-d" style={{fontSize:'var(--text-base)',lineHeight:1.55,color:'var(--secondary-foreground)'}}>
              <p style={{margin:'0 0 var(--space-2)'}}><b style={{color:'var(--foreground)',fontWeight:'var(--weight-semibold)'}}>{r.title}</b> will be taken out of the review queue{val?' and its Type '+val.type+' reasons will be cleared':(/ files?$/.test(r.title)?' and lose their Valuable reasons':'')}.</p>
              <p style={{margin:0}}>Any translation already requested for it stays open. Cancel it in Language Support if it’s no longer needed.</p>
            </div>
          </div>
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)',marginTop:'var(--space-5)'}}>
          <button className="btn btn-secondary" autoFocus onClick={onClose}><Icon name="check" size={15}/>Keep as valuable</button>
          <button className="btn btn-danger" onClick={onConfirm}><Icon name={toNot?'x':to==='blocked'?'lock':'trash'} size={15}/>{toNot?'Mark no value':to==='blocked'?'Block':'Remove valuable'}</button>
        </div>
      </Dialog>
  );
}

function ValuableModal({r, onClose, onSubmit}){
  const [type,setType]=React.useState('A');
  const [picked,setPicked]=React.useState([]);
  const [qq,setQq]=React.useState('');
  const [hi,setHi]=React.useState(0);
  const shown = VAL_REASONS.filter(x=>!qq || (x.label+' '+x.desc).toLowerCase().includes(qq.toLowerCase()));
  function toggle(id){ setPicked(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]); }
  function onKey(e){
    if(e.key==='ArrowDown'){ e.preventDefault(); setHi(h=>Math.min(shown.length-1,h+1)); }
    if(e.key==='ArrowUp'){ e.preventDefault(); setHi(h=>Math.max(0,h-1)); }
    if(e.key==='Enter' && shown[hi]){ e.preventDefault(); toggle(shown[hi].id); }
  }
  return (
    <Dialog onClose={onClose} size="lg" align="center" panelStyle={{maxHeight:'90vh'}} role="dialog" labelledBy="val-title">
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
          <span style={{width:36,height:36,borderRadius:10,background:'var(--success-subtle)',color:'var(--success-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="check" size={18} sw={2.4}/></span>
          <div style={{flex:1,minWidth:0}}>
            <div id="val-title" style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>What kind of valuable is this file?</div>
            <div className="muted" style={{fontSize:'var(--text-sm)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.title}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={17}/></button>
        </div>

        <div style={{flex:1,overflowY:'auto',padding:'var(--space-5) var(--space-5)'}}>
          <RadioCards label="Valuable type" value={type} onChange={setType} columns={3}
            options={VAL_TYPES.map(t=>({value:t.id, label:t.title, desc:t.desc, disabled:t.soon,
              meta:t.soon ? <span className="pill pill--sm" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}>Coming soon</span>
                          : <span className="pill pill--sm" style={{background:'var(--warning-subtle)',color:'var(--warning-foreground)'}}>{t.pill}</span>}))}/>

          {type!=='A' && <div className="tg-decision" style={{marginTop:'var(--space-5)',background:'var(--success-subtle)',borderColor:withAlpha('var(--success)','40')}}>
            <Icon name="check_circle" size={16} style={{color:'var(--success-foreground)',flex:'none'}}/><div><b>No reasons needed.</b> Type {type} files skip justification and go straight to <b>Ready to package</b> in Triage.</div></div>}
          {type==='A' && <div style={{marginTop:'var(--space-6)'}}>
            <div className="eyebrow">Reasons</div>
            <p className="muted" style={{fontSize:'var(--text-sm)',margin:'var(--space-1) 0 var(--space-2-5)'}}>Select every reason that applies. You’ll explain them in more detail from the review queue.</p>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',height:38,padding:'0 var(--space-3)',borderRadius:9,border:'1px solid var(--border-strong)',background:'#fff'}}>
              <Icon name="search" size={15} style={{color:'var(--muted-foreground)'}}/>
              <input aria-label="Search reasons" role="combobox" aria-expanded="true" aria-controls="val-reasons" aria-activedescendant={shown[hi]?'val-r-'+shown[hi].id:undefined}
                value={qq} onChange={e=>{setQq(e.target.value); setHi(0);}} onKeyDown={onKey} placeholder="Type to find a reason…" autoFocus
                style={{flex:1,border:0,outline:'none',fontSize:'var(--text-base)',fontFamily:'inherit',background:'transparent'}}/>
              {qq && <button aria-label="Clear search" onClick={()=>setQq('')} style={{border:0,background:'transparent',cursor:'pointer',display:'flex',color:'var(--muted-foreground)'}}><Icon name="x" size={14}/></button>}
            </div>
            {picked.length>0 && (
              <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)',marginTop:'var(--space-2-5)'}}>
                {picked.map(id=>{ const x=VAL_REASONS.find(v=>v.id===id); return (
                  <span key={id} className="chip">{x.label}
                    <button className="chip__x" aria-label={'Remove '+x.label} onClick={()=>toggle(id)} style={{border:0,background:'transparent',padding:0,cursor:'pointer',color:'inherit',display:'flex'}}><Icon name="x" size={12}/></button></span>); })}
              </div>
            )}
            <div id="val-reasons" role="listbox" aria-multiselectable="true" aria-label="Reasons" style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
              {shown.length===0 && <div className="muted" style={{fontSize:'var(--text-sm)',padding:'var(--space-2-5) var(--space-0-5)'}}>No reasons match “{qq}”.</div>}
              {shown.map((x,i)=>{ const on=picked.includes(x.id); return (
                <div key={x.id} id={'val-r-'+x.id} role="option" aria-selected={on} onClick={()=>toggle(x.id)} onMouseEnter={()=>setHi(i)}
                  style={{display:'flex',gap:'var(--space-2-5)',padding:'var(--space-3) var(--space-3)',borderRadius:10,cursor:'pointer',border:'1px solid '+(on?'var(--accent)':i===hi&&qq?'var(--border-strong)':'var(--border)'),background:on?'var(--accent-subtle)':'#fff'}}>
                  <span aria-hidden="true" style={{width:17,height:17,borderRadius:5,flex:'none',marginTop:1,border:'1.5px solid '+(on?'var(--accent)':'var(--border-strong)'),background:on?'var(--accent)':'#fff',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {on && <Icon name="check" size={12} sw={3} style={{color:'#fff'}}/>}</span>
                  <span style={{minWidth:0}}>
                    <span style={{display:'block',fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{x.label}</span>
                    <span style={{display:'block',fontSize:'var(--text-xs)',lineHeight:1.45,color:'var(--secondary-foreground)',marginTop:'var(--space-0-5)'}}>{x.desc}</span>
                  </span>
                </div>); })}
            </div>
          </div>}
        </div>

        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-3) var(--space-5)',borderTop:'1px solid var(--border)',background:'var(--background)'}}>
          <span className="muted" style={{fontSize:'var(--text-sm)'}}>{type==='A'?picked.length+' selected':'Type '+type+' · auto-approved'}</span>
          <div style={{flex:1}}></div>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={type==='A' && !picked.length} onClick={()=>onSubmit(type,type==='A'?picked:[])}><Icon name={type==='A'?'send':'plus'} size={15}/>{type==='A'?'Send to File Triage':'Add to File Triage'}</button>
        </div>
      </Dialog>
  );
}

function RxDetails({r, q, status, val, history, flags, fmap, tab, setTab, extraTabs=[], sheet}){   // sheet: fills a bottom sheet instead of a side panel (D-067)
  const [open,setOpen]=React.useState({file:true,people:true,cls:true,rel:true,tech:true});
  const [comments,setComments]=React.useState([{who:'maya',txt:'Matches the Q3 reconciliation — keep with the close set.',t:'Yesterday'}]);
  const [draft,setDraft]=React.useState('');
  const [seen,setSeen]=React.useState(tab==='comments');
  React.useEffect(()=>{ if(tab==='comments') setSeen(true); },[tab]);
  const row=(k,v,mono)=><div style={{display:'flex',gap:'var(--space-3)',fontSize:'var(--text-sm)',padding:'var(--space-1) 0'}}><span className="muted" style={{width:84,flex:'none'}}>{k}</span><span style={{flex:1,textAlign:'right',color:'var(--foreground)',fontFamily:mono?'var(--font-mono)':'inherit',wordBreak:'break-word'}}>{v}</span></div>;
  const sec=(id,title,children)=>(
    <div style={{borderBottom:'1px solid var(--border)',padding:'var(--space-3) var(--space-4)'}}>
      <button onClick={()=>setOpen(o=>({...o,[id]:!o[id]}))} aria-expanded={open[id]} style={{display:'flex',width:'100%',alignItems:'center',border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit'}}>
        <span className="eyebrow" style={{flex:1,textAlign:'left'}}>{title}</span><Icon name="chevron_down" size={14} style={{color:'var(--muted-foreground)',transform:open[id]?'rotate(180deg)':'none'}}/>
      </button>
      {open[id] && <div style={{marginTop:'var(--space-2)'}}>{children}</div>}
    </div>
  );
  const ext = r.title.split('.').pop().toUpperCase();
  const myFlags = flags.filter(f=>(fmap[r.id]||[]).includes(f.id));
  return (
    <aside aria-label="File details" style={sheet ? {flex:1,background:'#fff',display:'flex',flexDirection:'column',minHeight:0} : {width:'var(--rx-d, clamp(300px, 24vw, 420px))',flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',minHeight:0,position:'relative'}}>{!sheet && <PaneResizer k="rx-details" vname="--rx-d" edge="left" on="self" min={260} max={640} maxPct={.45} label="Resize file details"/>}
      <div style={{borderBottom:'1px solid var(--border)',padding:'var(--space-2-5) var(--space-3)'}}>
        <SegControl tabs fill iconOnly="auto" label="File details" value={tab} onChange={setTab}
          options={[...RX_DETAIL_TABS, ...extraTabs.map(t=>[t.id,t.label,t.icon])].map(([id,lb,ic])=>[id,lb,ic,null,{dot:id==='comments'&&comments.length>0&&!seen}])}/>
      </div>
      <div style={{flex:1,overflowY:'auto'}}>
        {extraTabs.filter(t=>t.id===tab).map(t=><React.Fragment key={t.id}>{t.render()}</React.Fragment>)}
        {tab==='meta' && <React.Fragment>
          {sec('file','File',<React.Fragment>{row('File ID',<FileUid name={r.title} copy/>)}{row('Name',r.title)}{row('Type',ext)}{row('Size',r.size)}{row('Source',r.path[0])}{row('Path','/'+r.path.slice(1).join('/')+'/',true)}{r.lang&&row('Language',r.lang)}</React.Fragment>)}
          {sec('people','People',<React.Fragment>{row('Author',PEOPLE[r.who].name)}{row('Modified',r.time)}</React.Fragment>)}
          {sec('cls','Classification',<React.Fragment>
            <div className="muted" style={{fontSize:'var(--text-xs)'}}>Topics</div>
            <div style={{display:'flex',gap:'var(--space-1-5)',margin:'var(--space-1-5) 0 var(--space-2-5)'}}><span className="attr">Finance</span></div>
            <div className="muted" style={{fontSize:'var(--text-xs)'}}>Flags</div>
            <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap',margin:'var(--space-1-5) 0 var(--space-2-5)'}}>{myFlags.length?myFlags.map(f=><span key={f.id} className="attr">{f.name}</span>):<span className="muted" style={{fontSize:'var(--text-sm)'}}>None</span>}</div>
            {row('Status',RX_STATUS[status].label+(status==='valuable'&&val?' · Type '+val.type:''))}
            {status==='valuable' && val && <React.Fragment>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}}>Reasons</div>
              <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap',margin:'var(--space-1-5) 0 var(--space-1)'}}>{val.reasons.map(id=><span key={id} className="attr">{(VAL_REASONS.find(x=>x.id===id)||{}).label}</span>)}</div>
              {row('Next step','In review queue · justification')}
            </React.Fragment>}
          </React.Fragment>)}
          {sec('rel','Search relevance',<React.Fragment>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}><div style={{flex:1,height:6,borderRadius:3,background:'var(--secondary)'}}><div style={{width:'72%',height:'100%',borderRadius:3,background:'var(--accent)'}}></div></div><b style={{fontSize:'var(--text-sm)',color:'var(--foreground)'}}>72%</b></div>
            <p className="muted" style={{fontSize:'var(--text-xs)',margin:'var(--space-2) 0 0',lineHeight:1.45}}>Title contains “{q}” · In folder: Finance{status==='valuable'?' · Marked valuable':''}</p>
          </React.Fragment>)}
          {sec('tech','Technical',<React.Fragment>{row('File ID','rec_'+(1040+r.id),true)}{row('Type key',ext.toLowerCase(),true)}{row('Indexed','3 Mar 2026, 09:37')}</React.Fragment>)}
        </React.Fragment>}
        {tab==='comments' && (
          <div style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
            {comments.map((c,i)=>(
              <div key={i} style={{display:'flex',gap:'var(--space-2-5)'}}>
                <span className="av" style={{width:26,height:26,fontSize:10,background:PEOPLE[c.who].color,flex:'none'}}>{PEOPLE[c.who].init||PEOPLE[c.who].name.split(' ').map(x=>x[0]).join('')}</span>
                <div><div style={{fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>{PEOPLE[c.who].name}</b> <span className="muted">· {c.t}</span></div><div style={{fontSize:'var(--text-sm)',marginTop:'var(--space-0-5)',lineHeight:1.45}}>{c.txt}</div></div>
              </div>
            ))}
            <label htmlFor="rx-comment" style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)'}}>Add a comment</label>
            <textarea id="rx-comment" value={draft} onChange={e=>setDraft(e.target.value)} rows={3} placeholder="Add a comment…" style={{borderRadius:8,border:'1px solid var(--border-strong)',padding:'var(--space-2) var(--space-2-5)',fontSize:'var(--text-sm)',fontFamily:'inherit',resize:'vertical'}}/>
            <button className="btn btn-primary" style={{alignSelf:'flex-end'}} disabled={!draft.trim()} onClick={()=>{ setComments(c=>[...c,{who:'tyler',txt:draft.trim(),t:'Just now'}]); setDraft(''); }}><Icon name="send" size={15}/>Comment</button>
          </div>
        )}
        {tab==='history' && (
          <ol style={{listStyle:'none',margin:0,padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
            {[...history].reverse().map((h,i)=>(
              <li key={'h'+i} style={{fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>You</b> marked it <b style={{fontWeight:'var(--weight-semibold)'}}>{RX_STATUS[h.to].label}</b> <span className="muted">· {h.at}</span></li>
            ))}
            <li style={{fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>System</b> indexed the file and extracted text <span className="muted">· 3 Mar 2026</span></li>
            <li style={{fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>{PEOPLE[r.who].name}</b> modified the file <span className="muted">· {r.time}</span></li>
          </ol>
        )}
      </div>
    </aside>
  );
}

// ---------- Overview (approved AI) ----------
function treemap(items, x, y, w, h){ // simple slice-and-dice, alternating direction
  const out=[]; const total=items.reduce((a,b)=>a+b.v,0);
  (function split(list, x, y, w, h, vertical){
    if(list.length===1){ out.push({...list[0],x,y,w,h}); return; }
    const sum=list.reduce((a,b)=>a+b.v,0); let acc=0, i=0;
    while(i<list.length-1 && acc+list[i].v < sum/2){ acc+=list[i].v; i++; }
    if(i===0){ acc=list[0].v; i=1; }
    const a=list.slice(0,i), b=list.slice(i), f=acc/sum;
    if(vertical){ split(a,x,y,w*f,h,!vertical); split(b,x+w*f,y,w*(1-f),h,!vertical); }
    else { split(a,x,y,w,h*f,!vertical); split(b,x,y+h*f,w,h*(1-f),!vertical); }
  })(items.slice().sort((p,q)=>q.v-p.v), x, y, w, h, true);
  return out;
}
const OV_PATTERNS = [
  {name:'Invoices over $100k', n:24, why:'Large payment amounts in invoice text', icon:'file'},
  {name:'Edited late at night before Q3 close', n:17, why:'Modified 11pm–3am in the last week of September', icon:'clock'},
  {name:'Vendor contracts with auto-renewal', n:31, why:'Renewal clauses with 60–90 day notice periods', icon:'files'},
  {name:'Duplicate budget drafts', n:73, why:'Near-identical content across versions', icon:'copy'},
  {name:'Mentions of Cyprus accounts', n:9, why:'Payment routing through Cypriot banks', icon:'globe'},
];
const OV_SUGGEST = [
  {kind:'exclude', term:'draft', delta:-412, why:'412 files are drafts of later versions'},
  {kind:'include', term:'invoice', delta:+86, why:'86 more files use “invoice” but not “finance”'},
  {kind:'exclude', term:'duplicates', delta:-73, why:'73 near-duplicates'},
];
function ResultsOverview({q, total, setTab, includes, excludes, setIncludes, setExcludes, setGroup, flash}){
  const [by,setBy]=React.useState('type');
  const [term,setTerm]=React.useState('');
  const W=760, H=260;
  const data = by==='type' ? RESULT_TYPES.filter(t=>t.id!=='all').map(t=>({k:t.id,label:t.label,v:t.n}))
    : by==='source' ? RX_SOURCES.map(s=>({k:s.n,label:s.n,v:s.count}))
    : SEARCH_FOLDERS.slice(0,6).map(f=>({k:f.n,label:f.n,v:f.count}));
  const COLORS=['var(--accent)','var(--purple)','var(--success-foreground)','var(--brand-gold)','var(--info)','var(--cat-pink)','var(--secondary-foreground)'];
  const rects = treemap(data,0,0,W,H);
  function pick(d){ if(by==='type'){ setTab(d.k); } else { setIncludes(x=>x.includes(d.label)?x:[...x,d.label]); setTab('all'); } }
  function addTerm(kind){ const t=term.trim(); if(!t) return; (kind==='include'?setIncludes:setExcludes)(x=>x.includes(t)?x:[...x,t]); setTerm(''); }
  return (
    <div className="page" style={{paddingTop:'var(--space-5)',maxWidth:1280}}>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.6fr) minmax(0,1fr)',gap:'var(--space-5)',alignItems:'start'}} className="cq-2col">
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',minWidth:0}}>
          {/* AI summary */}
          <div className="card card-pad" style={{background:'linear-gradient(135deg,var(--cat-violet-subtle) 0%,#fff 60%)',borderColor:'#7364C233'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginBottom:'var(--space-2-5)'}}>
              <Icon name="sparkle" size={17} style={{color:'var(--purple)'}}/><span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)'}}>AI summary</span>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>· {total.toLocaleString()} files for “{q}”</span>
            </div>
            <p style={{fontSize:'var(--text-base)',lineHeight:1.65,margin:0,color:'var(--foreground)'}}>
              Most results are <b>quarterly finance reports and budget forecasts</b> from SharePoint and the Network Share, concentrated in <b>Q3–Q4 2024</b>. A cluster of <b>invoices and payment emails</b> references a <b>$142,500 transfer</b>, and several vendor contracts route payments <b>through Cyprus</b>. About a quarter of the set are drafts or near-duplicates you can likely exclude.
            </p>
            <button className="linkish" onClick={()=>window.__toggleDonovan&&window.__toggleDonovan(true)} style={{border:0,background:'transparent',padding:0,marginTop:'var(--space-2-5)',fontSize:'var(--text-sm)',fontFamily:'inherit',display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}>
              <FleetToken size={16}/>Ask Donovan about these results</button>
          </div>
          {/* treemap */}
          <div className="card card-pad">
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginBottom:'var(--space-3)'}}>
              <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',flex:1}}>What’s in your results</span>
              <SegControl size="sm" label="Group by" value={by} onChange={setBy} options={[['type','Type'],['source','Source'],['folder','Folder']]}/>
            </div>
            <div style={{position:'relative',width:'100%',aspectRatio:W+'/'+H}}>
              {rects.map((r,i)=>(
                <button key={r.k} onClick={()=>pick(r)} title={r.label+' · '+r.v.toLocaleString()+' files — click to view'}
                  style={{position:'absolute',left:(r.x/W*100)+'%',top:(r.y/H*100)+'%',width:'calc('+(r.w/W*100)+'% - 3px)',height:'calc('+(r.h/H*100)+'% - 3px)',
                    border:0,borderRadius:8,background:COLORS[i%COLORS.length],color:'#fff',cursor:'pointer',textAlign:'left',padding:'var(--space-2) var(--space-2-5)',overflow:'hidden',fontFamily:'inherit',opacity:.92}}
                  onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=.92}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{r.label}</div>
                  <div style={{fontSize:'var(--text-xs)',opacity:.9}}>{r.v.toLocaleString()}</div>
                </button>
              ))}
            </div>
            <p className="muted" style={{fontSize:'var(--text-xs)',margin:'var(--space-2-5) 0 0'}}>Click a block to open those files.</p>
          </div>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',minWidth:0}}>
          {/* refine */}
          <div className="card card-pad">
            <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1)'}}>Refine your results</div>
            <p className="muted" style={{fontSize:'var(--text-sm)',margin:'0 0 var(--space-2-5)'}}>Include or exclude words, folders or file types.</p>
            <div style={{display:'flex',gap:'var(--space-1-5)'}}>
              <input aria-label="Word to include or exclude" value={term} onChange={e=>setTerm(e.target.value)} placeholder="e.g. invoice" onKeyDown={e=>e.key==='Enter'&&addTerm('include')}
                style={{flex:1,height:32,borderRadius:7,border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)',fontSize:'var(--text-sm)',fontFamily:'inherit'}}/>
              <button className="btn btn-secondary" onClick={()=>addTerm('include')} disabled={!term.trim()}><Icon name="plus" size={13}/>Include</button>
              <button className="btn btn-secondary" onClick={()=>addTerm('exclude')} disabled={!term.trim()}><Icon name="x" size={13}/>Exclude</button>
            </div>
            {(includes.length>0||excludes.length>0) && (
              <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)',marginTop:'var(--space-2-5)'}}>
                {includes.map(t=><span key={'i'+t} className="chip">+ {t}<button className="chip__x" aria-label={'Remove '+t} onClick={()=>setIncludes(x=>x.filter(y=>y!==t))} style={{border:0,background:'transparent',padding:0,cursor:'pointer',color:'inherit',display:'flex'}}><Icon name="x" size={12}/></button></span>)}
                {excludes.map(t=><span key={'e'+t} className="chip">− {t}<button className="chip__x" aria-label={'Remove '+t} onClick={()=>setExcludes(x=>x.filter(y=>y!==t))} style={{border:0,background:'transparent',padding:0,cursor:'pointer',color:'inherit',display:'flex'}}><Icon name="x" size={12}/></button></span>)}
              </div>
            )}
            <div className="eyebrow" style={{margin:'var(--space-4) 0 var(--space-2)'}}>Suggestions</div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
              {OV_SUGGEST.map(s=>{
                const done=(s.kind==='include'?includes:excludes).includes(s.term);
                return (
                  <div key={s.term} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2-5) var(--space-3)',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{s.kind==='include'?'Include':'Exclude'} “{s.term}” <span style={{color:s.delta>0?'var(--success-foreground)':'var(--destructive-hover)'}}>{s.delta>0?'+':''}{s.delta}</span></div>
                      <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1}}>{s.why}</div>
                    </div>
                    <button className="btn btn-secondary" disabled={done} onClick={()=>{ (s.kind==='include'?setIncludes:setExcludes)(x=>[...x,s.term]); flash((s.kind==='include'?'Including':'Excluding')+' “'+s.term+'”'); }}><Icon name="check" size={15}/>{done?'Applied':'Apply'}</button>
                  </div>
                );
              })}
            </div>
          </div>
          {/* patterns */}
          <div className="card card-pad">
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginBottom:'var(--space-2-5)'}}><Icon name="sparkle" size={16} style={{color:'var(--purple)'}}/><span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)'}}>Patterns AI found</span></div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
              {OV_PATTERNS.map(p=>(
                <button key={p.name} onClick={()=>{ setGroup(p.name); setTab('all'); }}
                  style={{display:'flex',alignItems:'center',gap:'var(--space-3)',width:'100%',textAlign:'left',padding:'var(--space-2-5) var(--space-3)',borderRadius:9,border:'1px solid var(--border)',background:'#fff',cursor:'pointer',fontFamily:'inherit'}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='var(--border-strong)'} onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                  <span style={{width:30,height:30,borderRadius:8,background:'var(--cat-violet-subtle)',color:'var(--purple)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={p.icon} size={15}/></span>
                  <span style={{flex:1,minWidth:0}}>
                    <span style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--link)'}}>{p.name}</span>
                    <span className="muted" style={{display:'block',fontSize:'var(--text-xs)',marginTop:1}}>{p.why}</span>
                  </span>
                  <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)'}}>{p.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ResultsPage, FlagMenu, ResultsOverview });
