// experimental.jsx — in-app "this is experimental" visual language + live examples.
// A single recognizable identity (beaker glyph, Labs-purple) marks any feature that
// comes from Labs, wherever it surfaces in the product — so users always know.

// ---- experimental accent (distinct from blue=accent, gold=warning) ----
const LAB_PURPLE   = 'var(--cat-violet)';
const LAB_PURPLE_D = '#57499E';
const LAB_TINT     = 'var(--cat-violet-subtle)';
const LAB_BORDER   = '#D8CFF3';

(function injectLabStyles(){
  if(document.getElementById('exp-styles')) return;
  const s=document.createElement('style'); s.id='exp-styles';
  s.textContent = `
    @keyframes expGlow{0%,100%{box-shadow:0 0 0 0 rgba(109,92,198,.0);}50%{box-shadow:0 0 0 3px rgba(109,92,198,.10);}}
    .exp-wrap{position:relative;border:1px dashed ${LAB_BORDER};border-radius:var(--radius-xl);background:
      linear-gradient(180deg, rgba(239,236,251,.5), rgba(239,236,251,0) 120px);}
    .exp-tag{display:inline-flex;align-items:center;gap:var(--space-1);height:20px;padding:0 var(--space-2) 0 var(--space-1-5);border-radius:999px;
      background:${LAB_TINT};color:${LAB_PURPLE_D};border:1px solid ${LAB_BORDER};
      font-size:var(--text-2xs);font-weight:var(--weight-semibold);letter-spacing:.02em;white-space:nowrap;flex:none;}
    .exp-marker{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:7px;
      background:${LAB_TINT};color:${LAB_PURPLE};border:1px solid ${LAB_BORDER};cursor:help;flex:none;transition:.14s;}
    .exp-marker:hover{background:#E6E1F8;color:${LAB_PURPLE_D};}
    .exp-pop{position:absolute;z-index:600;width:250px;background:#fff;border:1px solid var(--border);border-radius:12px;
      box-shadow:var(--shadow-lg);padding:var(--space-3) var(--space-3-5);}
    .cmdk-item.on{background:${LAB_TINT};}
  `;
  document.head.appendChild(s);
})();

// ---- state hook: a feature is "active" only when enrolled AND toggled on ----
// Features marked default:true (released workspaces) are on unless an enrolled user turns them off.
function labActive(id){
  const def = !!(((window.LAB_FEATURE_BY_ID||{})[id]||{}).default);
  try{
    if(localStorage.getItem('imin_labs_enrolled')!=='1') return def;
    const f=JSON.parse(localStorage.getItem('imin_labs_features')||'{}');
    return (id in f) ? !!f[id] : def;
  }catch(e){ return def; }
}
// workspaces are gated by Labs toggles "ws_<id>"; anything without a toggle is always on
function wsEnabled(id){
  if(!(window.LAB_FEATURE_BY_ID||{})['ws_'+id]) return true;
  return labActive('ws_'+id);
}
function isWorkspaceId(id){ return typeof WORKSPACES!=='undefined' && WORKSPACES.some(w=>w.id===id); }
// re-render when any Labs switch changes
function useLabsTick(){
  const [, setN]=React.useState(0);
  React.useEffect(()=>{
    const h=()=>setN(n=>n+1);
    window.addEventListener('labs:change',h); window.addEventListener('storage',h);
    return ()=>{ window.removeEventListener('labs:change',h); window.removeEventListener('storage',h); };
  },[]);
}
function useLab(id){
  const [on,setOn]=React.useState(()=>labActive(id));
  React.useEffect(()=>{
    const h=()=>setOn(labActive(id));
    window.addEventListener('labs:change',h);
    window.addEventListener('storage',h);
    return ()=>{ window.removeEventListener('labs:change',h); window.removeEventListener('storage',h); };
  },[id]);
  return on;
}
function labStage(id){ const f=(window.LAB_FEATURE_BY_ID||{})[id]; return f? (LAB_STATUS[f.status]||{}).label : 'Experimental'; }
function labName(id){ const f=(window.LAB_FEATURE_BY_ID||{})[id]; return f? f.name : 'Experimental feature'; }
function openLabs(){ window.__setPage && window.__setPage('labs'); }
function turnOffLab(id){
  try{
    const f=JSON.parse(localStorage.getItem('imin_labs_features')||'{}');
    delete f[id]; localStorage.setItem('imin_labs_features', JSON.stringify(f));
    window.broadcastLabs && window.broadcastLabs();
  }catch(e){}
}

// ---- inline pill: "⚗ BETA" — sits next to a feature label ----
function ExpTag({id, label}){
  return <span className="exp-tag"><Icon name="beaker" size={12} sw={1.9}/>{label||labStage(id)}</span>;
}

// ---- compact icon marker with hover/click explainer — for dense spots ----
function ExpMarker({id, place='bottom'}){
  const [open,setOpen]=React.useState(false);
  const ref=React.useRef(null);
  React.useEffect(()=>{
    if(!open) return;
    const h=(e)=>{ if(ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown',h); return ()=>document.removeEventListener('mousedown',h);
  },[open]);
  const pos = place==='top'
    ? {bottom:'calc(100% + 8px)', right:0}
    : {top:'calc(100% + 8px)', right:0};
  return (
    <span ref={ref} style={{position:'relative',display:'inline-flex'}}>
      <span className="exp-marker" title="Experimental feature" onMouseEnter={()=>setOpen(true)}
        onClick={(e)=>{e.stopPropagation();setOpen(o=>!o);}}>
        <Icon name="beaker" size={13} sw={1.8}/>
      </span>
      {open && (
        <span className="exp-pop pop" style={pos} onMouseLeave={()=>setOpen(false)} onClick={e=>e.stopPropagation()}>
          <ExpExplainer id={id}/>
        </span>
      )}
    </span>
  );
}

// shared explainer body used by marker popover + banner
function ExpExplainer({id, compact}){
  return (
    <React.Fragment>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginBottom:'var(--space-2)'}}>
        <span style={{width:26,height:26,borderRadius:8,background:LAB_TINT,color:LAB_PURPLE,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="beaker" size={15}/></span>
        <div style={{minWidth:0}}>
          <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{labName(id)}</div>
          <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:LAB_PURPLE_D}}>Labs · {labStage(id)}</div>
        </div>
      </div>
      <p style={{margin:'0 0 var(--space-2-5)',fontSize:'var(--text-xs)',lineHeight:1.5,color:'var(--secondary-foreground)',textWrap:'pretty'}}>
        An experimental feature from Labs. It may change, misbehave, or be removed, and might never ship.
      </p>
      <div style={{display:'flex',gap:'var(--space-2)'}}>
        <button className="btn btn-secondary" style={{flex:1}} onClick={openLabs}><Icon name="sliders" size={13}/>Manage in Labs</button>
        <button className="btn btn-ghost" onClick={()=>turnOffLab(id)}>Turn off</button>
      </div>
    </React.Fragment>
  );
}

// ---- full banner: sits at the top of an experimental panel/feature ----
function ExpBanner({id}){
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-3-5)',borderBottom:`1px dashed ${LAB_BORDER}`,
      background:LAB_TINT}}>
      <span style={{width:30,height:30,borderRadius:9,background:'#fff',color:LAB_PURPLE,border:`1px solid ${LAB_BORDER}`,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="beaker" size={17}/></span>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
          <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>Experimental</span>
          <ExpTag id={id}/>
        </div>
        <div style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',marginTop:1}}>Part of Labs — may change, break, or be removed at any time.</div>
      </div>
      <button className="btn btn-secondary" onClick={openLabs}><Icon name="sliders" size={13}/>Manage in Labs</button>
      <button className="btn btn-ghost btn-icon btn-sm" title="Turn off" onClick={()=>turnOffLab(id)}><Icon name="x" size={15}/></button>
    </div>
  );
}

/* ================= LIVE IN-APP EXAMPLES ================= */

// EXAMPLE 1 — Semantic evidence search (Beta): a whole experimental panel, banner pattern.
function ExpSemanticSearch(){
  const on = useLab('semantic_search');
  const [q,setQ]=React.useState('');
  if(!on) return null;
  const chips=['Who financed the Rotterdam shipments?','Devices co-located with SBJ-4471-K','Payments over €50k since March'];
  return (
    <div className="exp-wrap" style={{overflow:'hidden',marginBottom:'var(--space-5)'}}>
      <ExpBanner id="semantic_search"/>
      <div style={{padding:'var(--space-4) var(--space-5)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',border:'1px solid var(--border-strong)',borderRadius:11,padding:'var(--space-3) var(--space-3-5)',background:'#fff',boxShadow:'var(--shadow-sm)'}}>
          <Icon name="sparkle" size={18} style={{color:LAB_PURPLE,flex:'none'}}/>
          <input value={q} onChange={e=>setQ(e.target.value)}
            placeholder="Ask across all evidence in plain language…"
            style={{flex:1,border:0,outline:0,fontSize:'var(--text-base)',fontFamily:'inherit',background:'transparent',color:'var(--foreground)'}}
            onKeyDown={e=>{ if(e.key==='Enter'){ window.__runAISearch && window.__runAISearch(q||chips[0]); } }}/>
          <button className="btn" style={{background:LAB_PURPLE,color:'#fff'}} onClick={()=>window.__runAISearch&&window.__runAISearch(q||chips[0])}>Search<Icon name="arrow_right" size={13}/></button>
        </div>
        <div style={{display:'flex',gap:'var(--space-2)',marginTop:'var(--space-3)',flexWrap:'wrap'}}>
          {chips.map(c=>(
            <button key={c} onClick={()=>{setQ(c);window.__runAISearch&&window.__runAISearch(c);}}
              style={{border:`1px solid ${LAB_BORDER}`,background:'#fff',color:'var(--secondary-foreground)',fontSize:'var(--text-xs)',fontWeight:'var(--weight-medium)',
                padding:'var(--space-1-5) var(--space-3)',borderRadius:999,cursor:'pointer',fontFamily:'inherit'}}>{c}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Host for dashboard-level experimental examples (extend as more features graduate)
function InAppExperiments(){
  return <ExpSemanticSearch/>;
}

// EXAMPLE 3 — Command palette (Beta): a functional experimental feature, ⌘K.
const CMDK_ITEMS = [
  {label:'Dashboard', icon:'grid', hint:'Go', run:()=>window.__setPage&&window.__setPage('dashboard')},
  {label:'Explorer', icon:'search', hint:'Go', run:()=>exHome()},
  {label:'Tasks', icon:'check_square', hint:'Go', run:()=>window.__setPage&&window.__setPage('tasks')},
  {label:'Metrics', icon:'chart', hint:'Go', run:()=>window.__setPage&&window.__setPage('metrics')},
  {label:'Tools', icon:'tools', hint:'Go', run:()=>window.__setPage&&window.__setPage('tools')},
  {label:'Term base', icon:'termbase', hint:'Go', run:()=>window.__setPage&&window.__setPage('termbase')},
  {label:'Clearance', icon:'ws_clearance', hint:'Workspace', ws:'clearance', run:()=>window.__setPage&&window.__setPage('clearance')},
  {label:'Memos', icon:'ws_memos', hint:'Workspace', ws:'memos', run:()=>window.__setPage&&window.__setPage('memos')},
  {label:'File Triage', icon:'ws_triage', hint:'Workspace', ws:'review', run:()=>window.__setPage&&window.__setPage('review')},
  {label:'Labs', icon:'beaker', hint:'Beta', run:()=>window.__setPage&&window.__setPage('labs')},
  {label:'Ask Donovan', icon:'message', hint:'AI', run:()=>window.__openAskAI&&window.__openAskAI()},
  {label:'Delegate to agent', icon:'sparkle', hint:'AI', lab:'agent_delegate', run:()=>window.__openKickoff&&window.__openKickoff()},
];
function CommandPalette(){
  const enabled = useLab('command_palette');
  const [open,setOpen]=React.useState(false);
  const [q,setQ]=React.useState('');
  const [sel,setSel]=React.useState(0);
  const inputRef=React.useRef(null);

  React.useEffect(()=>{
    function key(e){
      if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){
        if(!labActive('command_palette')) return; // silently inert when off
        e.preventDefault(); setOpen(o=>!o);
      } else if(e.key==='Escape'){ setOpen(false); }
    }
    function openEvt(){ if(labActive('command_palette')) setOpen(true); }
    window.addEventListener('keydown',key);
    window.addEventListener('cmdk:open',openEvt);
    return ()=>{ window.removeEventListener('keydown',key); window.removeEventListener('cmdk:open',openEvt); };
  },[]);
  React.useEffect(()=>{ if(!enabled) setOpen(false); },[enabled]);
  React.useEffect(()=>{ if(open){ setQ(''); setSel(0); setTimeout(()=>inputRef.current&&inputRef.current.focus(),30); } },[open]);

  if(!open) return null;
  const ql=q.trim().toLowerCase();
  const avail = CMDK_ITEMS.filter(i=>(!i.lab || labActive(i.lab)) && (!i.ws || wsEnabled(i.ws)));
  const list = ql? avail.filter(i=>i.label.toLowerCase().includes(ql)) : avail;
  const run=(it)=>{ setOpen(false); it && it.run && it.run(); };

  return (
    <Dialog onClose={()=>setOpen(false)} size={600} label="Command palette" dirty={false} panelStyle={{overflow:'hidden'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
          <Icon name="search" size={18} style={{color:'var(--muted-foreground)',flex:'none'}}/>
          <input ref={inputRef} value={q} role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" aria-label="Jump to a page or run an action"
            aria-activedescendant={list[sel] ? 'cmdk-'+sel : undefined}
            onChange={e=>{setQ(e.target.value);setSel(0);}}
            onKeyDown={e=>{
              if(e.key==='ArrowDown'){e.preventDefault();setSel(s=>Math.min(s+1,list.length-1));}
              else if(e.key==='ArrowUp'){e.preventDefault();setSel(s=>Math.max(s-1,0));}
              else if(e.key==='Enter'){e.preventDefault();run(list[sel]);}
            }}
            placeholder="Jump to a page or run an action…"
            style={{flex:1,border:0,outline:0,fontSize:'var(--text-md)',fontFamily:'inherit',background:'transparent',color:'var(--foreground)'}}/>
          <ExpTag id="command_palette"/>
        </div>
        <div id="cmdk-list" role="listbox" aria-label="Pages and actions" style={{maxHeight:340,overflowY:'auto',padding:'var(--space-1-5)'}}>
          {list.length===0 && <EmptyState size="sm" title="No matches"/>}
          {list.map((it,i)=>(
            <button key={it.label} id={'cmdk-'+i} role="option" aria-selected={i===sel} tabIndex={-1} className={'cmdk-item'+(i===sel?' on':'')} onMouseEnter={()=>setSel(i)} onClick={()=>run(it)}
              style={{display:'flex',alignItems:'center',gap:'var(--space-3)',width:'100%',padding:'var(--space-2-5) var(--space-3)',border:0,background:i===sel?LAB_TINT:'transparent',borderRadius:9,textAlign:'left',cursor:'pointer'}}>
              <span style={{width:30,height:30,borderRadius:8,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={it.icon} size={16}/></span>
              <span style={{flex:1,fontSize:'var(--text-base)',fontWeight:'var(--weight-medium)',color:'var(--foreground)'}}>{it.label}</span>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>{it.hint}</span>
            </button>
          ))}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-3-5)',borderTop:'1px solid var(--border)',background:LAB_TINT}}>
          <Icon name="beaker" size={14} style={{color:LAB_PURPLE}}/>
          <span style={{fontSize:'var(--text-xs)',color:LAB_PURPLE_D,fontWeight:'var(--weight-medium)'}}>Experimental Labs feature · may change or break</span>
          <div style={{flex:1}}></div>
          <button className="linkish" style={{fontSize:'var(--text-xs)',border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit'}} onClick={()=>run({run:openLabs})}>Manage</button>
        </div>
    </Dialog>
  );
}

// header entry that appears only when the palette is enabled
function CommandPaletteEntry(){
  const on = useLab('command_palette');
  if(!on) return null;
  const mac = typeof navigator!=='undefined' && /Mac/.test(navigator.platform);
  return (
    <button className="navlink" title="Command palette (experimental)"
      onClick={()=>window.dispatchEvent(new CustomEvent('cmdk:open'))}
      style={{height:34,gap:'var(--space-2)',padding:'0 var(--space-2-5)',border:`1px solid ${LAB_BORDER}`,background:LAB_TINT}}>
      <Icon name="beaker" size={15} style={{color:LAB_PURPLE}}/>
      <span className="kbd" style={{borderColor:LAB_BORDER,color:LAB_PURPLE_D}}>{mac?'\u2318':'Ctrl'} K</span>
    </button>
  );
}

// mounted once, globally
function ExperimentalGlobal(){
  return <CommandPalette/>;
}

// gated helpers — render marker only when the feature is active
function ExpTagIf({id, label}){ return useLab(id) ? <ExpTag id={id} label={label}/> : null; }
function ExpMarkerIf({id, place}){ return useLab(id) ? <ExpMarker id={id} place={place}/> : null; }

Object.assign(window, {
  useLab, labActive, wsEnabled, isWorkspaceId, useLabsTick, ExpTag, ExpMarker, ExpTagIf, ExpMarkerIf, ExpBanner, ExpExplainer, ExpSemanticSearch,
  InAppExperiments, CommandPalette, CommandPaletteEntry, ExperimentalGlobal,
  LAB_PURPLE, LAB_TINT, LAB_BORDER,
});
