// sd_v8.jsx — Variant 8: Requirements + monitoring.
// A second way in. Question-led work starts in Explore or the home question box (Variant 7). Monitoring-led work
// starts from alerts on the dashboard, which open a tailorable workspace for one kind of data (Travel, Telemetry,
// Finance). The same screen opened from a search result is a viewer. Anywhere, right-click a name, number, account
// or asset to search everywhere, see its profile, find more like it, or add it to an investigation.

const SD_V8 = () => sdVariant()==='monitoring';
const SD_MW = {
  name:{travel:'Travel', telemetry:'Telemetry', finmon:'Finance'},
  icon:{travel:'airplane', telemetry:'radar', finmon:'bank'},
  alerts:{
    travel:[
      {id:'AT1', isNew:true, when:'Today 06:41', title:'Delacroix left Geneva through the eGate', rule:'Watch · Marcus A. Delacroix', go:{tab:'itinerary', who:'sbj'}},
      {id:'AT2', isNew:true, when:'Today 09:00', title:'New travel records may be Delacroix', rule:'Name matching · new records', go:{tab:'match'}},
      {id:'AT3', isNew:true, when:'Yesterday', title:'Hale and Delacroix at the same hotel again', rule:'Co-travel score above 0.8', go:{tab:'co', who:'sbj'}},
      {id:'AT4', isNew:false, when:'2 Jun', title:'Martel flew Lyon → Geneva', rule:'Watch · route LYS–GVA', go:{tab:'itinerary', who:'martel'}},
    ],
    telemetry:[
      {id:'AL1', isNew:true, when:'Today 07:20', title:'9H-VJX departed Geneva for Larnaca', rule:'Watch · 9H-VJX', go:{tab:'map', ep:'flight'}},
      {id:'AL2', isNew:true, when:'15 May', title:'KYRENIA STAR dark off Limassol for 6 h 10 min', rule:'AIS dark in good coverage', go:{tab:'anom'}},
      {id:'AL3', isNew:false, when:'14 May', title:'Two tracks may be the same vessel', rule:'Fusion · new candidates', go:{tab:'fusion'}},
    ],
    finmon:[
      {id:'AF1', isNew:true, when:'15 May', title:'€240,000 from Meridian to Limassol acct ••4471', rule:'Over €50,000 to a watched account', go:{tab:'records', filter:'limassol'}},
      {id:'AF2', isNew:true, when:'This week', title:'Transfers just under €10,000 from Helios', rule:'Just under the reporting line', go:{tab:'records', filter:'threshold'}},
      {id:'AF3', isNew:false, when:'3 Jun', title:'Kyrenia Marine Ltd paid on the usual day again', rule:'Recurring payments to watched companies', go:{tab:'activity'}},
    ],
  },
  views:{
    travel:[{name:'Delacroix · itinerary', go:{tab:'itinerary', who:'sbj'}},{name:'Name matches to review', go:{tab:'match'}},{name:'Hale · co-travel', go:{tab:'co', who:'hale'}}],
    telemetry:[{name:'Geneva → Larnaca flights', go:{tab:'map', ep:'flight'}},{name:'Eastern Med vessels', go:{tab:'map', ep:'vessel'}},{name:'Open anomalies', go:{tab:'anom'}}],
    finmon:[{name:'Limassol acct ••4471', go:{tab:'records', filter:'limassol'}},{name:'Just under €10,000', go:{tab:'records', filter:'threshold'}},{name:'Counterparties by value', go:{tab:'counterparties'}}],
  },
  rules:{
    travel:[['Watch · Marcus A. Delacroix',true],['Watch · route LYS–GVA',true],['Name matching · new records',true],['Co-travel score above 0.8',true],['Watch · Richard Hale',false]],
    telemetry:[['Watch · 9H-VJX',true],['AIS dark in good coverage',true],['Fusion · new candidates',true],['Arrivals at Larnaca near payments',false]],
    finmon:[['Over €50,000 to a watched account',true],['Just under the reporting line',true],['Recurring payments to watched companies',true],['New counterparty on a watched account',false]],
  },
  hidden:{travel:[], telemetry:[], finmon:[]},
};
// which way the screen was opened: from a result (viewer) or from alerts / the Workspaces menu (workspace)
function sdTakeWsMode(){ const m=window.__sdWsMode==='viewer'?'viewer':'workspace'; window.__sdWsMode=null; return m; }
function sdIsViewer(mode){ return SD_V7() && !(SD_V8() && mode==='workspace'); }
function sdTabsFor(ws, mode, opts){ return SD_V8() && mode==='workspace' ? opts.filter(o=>!SD_MW.hidden[ws].includes(o[0])) : opts; }
function sdOpenMonitor(ws, alertId){ window.__sdWsMode='workspace'; window.__sdAlertFocus=alertId||null; window.__setPage&&window.__setPage(ws); window.scrollTo({top:0}); }

// ======================= THE WORKSPACE FRAME =======================
function SdMonitorFrame({ws, mode, apply, cur, children}){
  useSdTick();
  const [focus,setFocus]=React.useState(null);
  const pick=a=>{ setFocus(a.id); apply(a.go); };
  React.useEffect(()=>{ const id=window.__sdAlertFocus; const a=id&&SD_MW.alerts[ws].find(x=>x.id===id); if(a){ window.__sdAlertFocus=null; pick(a); } },[]);
  if(!SD_V8()) return children;
  if(mode!=='workspace') return <React.Fragment>
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-5)',background:'var(--background)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
      <Icon name="eye" size={14}/><span style={{flex:1}} className="muted">Viewing one result. The {SD_MW.name[ws]} workspace has your alerts, saved views and alert rules.</span>
      <button className="btn btn-ghost" onClick={()=>sdOpenMonitor(ws)}>Open the {SD_MW.name[ws]} workspace<Icon name="arrow_right" size={14}/></button></div>
    {children}</React.Fragment>;
  const alerts=SD_MW.alerts[ws], fa=alerts.find(a=>a.id===focus), nNew=alerts.filter(a=>a.isNew).length;
  const sec={padding:'var(--space-4)',borderBottom:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'};
  const row=on=>({...btnLink,display:'flex',flexDirection:'column',gap:2,width:'100%',textAlign:'left',padding:'var(--space-2) var(--space-2-5)',borderRadius:8,background:on?'var(--accent-subtle)':'transparent'});
  return <div style={{display:'flex',alignItems:'stretch',minHeight:'calc(100vh - 220px)'}}>
    <aside aria-label={SD_MW.name[ws]+' workspace'} style={{width:290,flex:'none',background:'#fff',borderRight:'1px solid var(--border)'}}>
      <div style={sec}>
        <div style={{display:'flex',alignItems:'center',gap:6}}><b style={{flex:1}}>Alerts</b>{nNew>0 && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>{nNew} new</span>}</div>
        {alerts.map(a=><button key={a.id} onClick={()=>pick(a)} aria-pressed={focus===a.id} style={row(focus===a.id)}>
          <span style={{display:'flex',gap:6,alignItems:'flex-start',fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:a.isNew?600:400}}>{a.isNew && <span style={{width:7,height:7,borderRadius:4,background:'var(--accent)',flex:'none',marginTop:6}}></span>}{a.title}</span>
          <span className="muted" style={{fontSize:'var(--text-xs)',paddingLeft:a.isNew?13:0}}>{a.when} · {a.rule}</span></button>)}
      </div>
      <div style={sec}>
        <b>My views</b>
        {SD_MW.views[ws].map(v=><button key={v.name} onClick={()=>{ setFocus(null); apply(v.go); }} style={{...row(false),flexDirection:'row',alignItems:'center',gap:6,fontSize:'var(--text-sm)',color:'var(--foreground)'}}><Icon name="bookmark-outline" size={14}/>{v.name}</button>)}
        <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} onClick={()=>{ const n=SD_MW.views[ws].length+1-3; SD_MW.views[ws].push({name:'My view '+n, go:{...cur}}); sdEmit(); window.__flash&&window.__flash('Saved as “My view '+n+'”'); }}><Icon name="plus" size={14}/>Save current view</button>
      </div>
      <div style={sec}>
        <b>Alert rules</b>
        {SD_MW.rules[ws].map(r=><label key={r[0]} style={{display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)',padding:'2px var(--space-1)'}}><input type="checkbox" checked={r[1]} onChange={()=>{ r[1]=!r[1]; sdEmit(); }}/>{r[0]}</label>)}
        <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} onClick={()=>window.__flash&&window.__flash('New alert rule')}><Icon name="plus" size={14}/>New rule</button>
      </div>
      <details style={{...sec,display:'block'}}><summary style={{cursor:'pointer',fontWeight:600}}>Customize tabs</summary>
        <div style={{display:'flex',flexDirection:'column',gap:4,marginTop:'var(--space-2)'}}>{(SD_MW.tabs[ws]||[]).map(([id,l])=><label key={id} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><input type="checkbox" checked={!SD_MW.hidden[ws].includes(id)} onChange={()=>{ const h=SD_MW.hidden[ws]; const i=h.indexOf(id); i>=0?h.splice(i,1):h.push(id); sdEmit(); }}/>{l}</label>)}</div></details>
      <div style={{...sec,borderBottom:0}}><span className="muted" style={{fontSize:'var(--text-xs)',display:'flex',gap:6}}><Icon name="mouse" size={13} style={{marginTop:1}}/>Right-click any name, number, account or asset to search everywhere, see its profile or find more like it.</span></div>
    </aside>
    <div style={{flex:1,minWidth:0}}>
      {fa && <div role="status" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-5)',background:'var(--accent-subtle)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
        <Icon name="bell-outline" size={15} style={{color:'var(--accent)'}}/><span style={{flex:1,minWidth:0}}><b>{fa.title}</b> <span className="muted">· {fa.when} · {fa.rule}</span></span>
        {fa.isNew && <button className="btn btn-ghost" onClick={()=>{ fa.isNew=false; sdEmit(); window.__flash&&window.__flash('Marked reviewed'); }}>Mark reviewed</button>}
        <button className="btn btn-secondary" onClick={()=>sdStartDraft({name:'Draft · '+fa.title, item:{kind:ws==='finmon'?'transaction':ws==='travel'?'travel':'track', title:fa.title+' · '+fa.when, source:'Alert · '+fa.rule, t:null, preview:'From the '+SD_MW.name[ws]+' workspace.'}})}><Icon name="plus" size={14}/>Start a draft</button></div>}
      {children}
    </div>
  </div>;
}

// ======================= FINANCE WORKSPACE =======================
SD_MW.tabs={travel:[['itinerary','Itinerary'],['match','Name matching'],['co','Co-travellers'],['watch','Watches']], telemetry:[['map','Map & playback'],['fusion','Fusion'],['anom','Anomalies'],['pol','Pattern of life'],['src','Sources & quality']], finmon:[['records','Transactions'],['flows','In & out'],['activity','Recurring'],['counterparties','Counterparties']]};
const SD_FIN_FILTER = {
  all:{label:'All accounts', test:()=>true},
  limassol:{label:'Limassol acct ••4471', test:t=>t.cp==='Limassol acct ••4471'},
  threshold:{label:'Just under €10,000', test:t=>t.eur>=9000 && t.eur<10000},
};
function FinanceMonitor({setPage}){
  useSdTick();
  const [mode]=React.useState(sdTakeWsMode);
  const [tab,setTab]=React.useState('records');
  const [filter,setFilter]=React.useState('all');
  const [focus,setFocus]=React.useState(null);
  const recs=SD_TX.filter(SD_FIN_FILTER[filter].test);
  const shown=[...recs].sort((a,b)=>b.t-a.t).slice(0,30);
  const td={padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',whiteSpace:'nowrap'};
  return <div>
    <PageHeader title={sdIsViewer(mode)?'Account viewer':'Finance'} setPage={setPage} wide crumbs={sdIsViewer(mode)?[{label:'Explore',page:'explore'},{label:'Transactions'}]:[{label:'Workspaces',page:'workspaces'},{label:'Finance'}]}
      action={<label style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Showing
        <select value={filter} onChange={e=>setFilter(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{Object.entries(SD_FIN_FILTER).map(([k,f])=><option key={k} value={k}>{f.label}</option>)}</select></label>}/>
    <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
      <SegControl variant="underline" tabs label="Finance" value={tab} onChange={setTab} options={sdTabsFor('finmon', mode, SD_MW.tabs.finmon)}/>
    </div>
    <SdMonitorFrame ws="finmon" mode={mode} cur={{tab, filter}} apply={g=>{ g.tab&&setTab(g.tab); setFilter(g.filter||'all'); }}>
      <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {tab==='records' && <div className="card" style={{padding:0,overflow:'auto'}}>
          <div style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}} className="muted">{recs.length.toLocaleString()} transactions · {SD_FIN_FILTER[filter].label} · newest {shown.length} shown</div>
          <table style={{width:'100%',borderCollapse:'separate',borderSpacing:0,fontSize:'var(--text-sm)',fontVariantNumeric:'tabular-nums'}}>
            <thead><tr>{['Date','Counterparty','Account','Amount','EUR','Reference'].map(h=><th key={h} style={{textAlign:['Amount','EUR'].includes(h)?'right':'left',fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)',fontSize:'var(--text-xs)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',background:'var(--background)'}}>{h}</th>)}</tr></thead>
            <tbody>{shown.map(t=><tr key={t.id} style={{background:t.eur>=50000?'#FFFBEB':'#fff'}}>
              <td style={td}>{sdShortDate(t.t)}</td><td style={{...td,color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{t.cp}</td>
              <td style={{...td,fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)'}} className="muted">{t.acct}</td>
              <td style={{...td,textAlign:'right',color:t.dir==='In'?'var(--success-foreground)':'var(--foreground)'}}>{(t.dir==='In'?'+':'−')+sdMoney(t.amt,t.ccy)}</td><td style={{...td,textAlign:'right'}} className="muted">{sdEur(t.eur)}</td><td style={td} className="muted">{t.ref}</td></tr>)}</tbody>
          </table></div>}
        {tab==='flows' && <SdFlows recs={recs}/>}
        {tab==='activity' && <SdTxActivity recs={recs}/>}
        {tab==='counterparties' && <SdCounterparties recs={recs} focus={focus} setFocus={setFocus}/>}
      </div>
    </SdMonitorFrame>
  </div>;
}

// ======================= DASHBOARD ALERTS =======================
function SdAlertHome({setPage}){
  useSdTick();
  return <div className="page" style={{paddingBottom:0,paddingTop:'var(--space-5)'}}>
    <section className="card card-pad">
      <SectionHead title="Alerts in your workspaces" sub="New since you last looked. Each one opens its workspace, focused on what changed." icon="bell-outline"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--space-3)',marginTop:'var(--space-3)'}}>
        {['travel','telemetry','finmon'].map(ws=>{ const al=SD_MW.alerts[ws], nNew=al.filter(a=>a.isNew).length; return <div key={ws} className="card" style={{padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Icon name={SD_MW.icon[ws]} size={16}/><b style={{flex:1}}>{SD_MW.name[ws]}</b>{nNew>0?<span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>{nNew} new</span>:<span className="muted" style={{fontSize:'var(--text-xs)'}}>Nothing new</span>}</div>
          {al.filter(a=>a.isNew).map(a=><button key={a.id} className="linkish" onClick={()=>sdOpenMonitor(ws, a.id)} style={{...btnLink,textAlign:'left',display:'flex',flexDirection:'column',gap:1,padding:'var(--space-1-5) 0',borderTop:'1px solid var(--border)'}}>
            <span style={{fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:600}}>{a.title}</span><span className="muted" style={{fontSize:'var(--text-xs)'}}>{a.when} · {a.rule}</span></button>)}
          <button className="btn btn-ghost" style={{alignSelf:'flex-start',marginTop:'auto'}} onClick={()=>sdOpenMonitor(ws)}>Open {SD_MW.name[ws]}<Icon name="arrow_right" size={14}/></button>
        </div>; })}
      </div>
    </section></div>;
}

// ======================= RIGHT-CLICK: SEARCH OUTWARD =======================
const SD_TERMS = (()=>{
  const t=[];
  Object.entries(SD_ENT).forEach(([k,E])=>{ t.push([E.name,k]); E.ids.forEach(i=>t.push([i,k])); });
  [['Delacroix','sbj'],['DELACROIX','sbj'],['Hale','hale'],['9H-VJX','kyrenia'],['KYRENIA STAR','kyrenia'],['Kyrenia Air Charter','kyrenia'],['Kyrenia','kyrenia'],['Limassol acct ••4471','kyr'],['acct ••4471','kyr'],['Kyriakou','kyr'],
   ['Meridian Logistics SARL','mer'],['Meridian','mer'],['Banque Léman','leman'],['Léman','leman'],['Vasquez Trading FZE','vasquez'],['Vasquez','vasquez'],
   ['Helios Holdings Ltd',null],['Helios',null],['Atlas Freight Inc',null],['Martel',null],['MARTEL',null],['Pelagos Consulting Ltd',null]].forEach(x=>t.push(x));
  return t.sort((a,b)=>b[0].length-a[0].length);
})();
function sdTermAt(el){
  for(let i=0; el && i<4; i++, el=el.parentElement){
    const tx=(el.textContent||'').trim(); if(!tx || tx.length>260) continue;
    const hit=SD_TERMS.find(([w])=>tx.toLowerCase().includes(w.toLowerCase())); if(hit) return hit;
  }
  return null;
}
function SdCtxMenu(){
  const [m,setM]=React.useState(null);
  React.useEffect(()=>{
    const on=e=>{ if(!SD_V8()) return; const sel=String(window.getSelection&&window.getSelection()||'').trim();
      const hit=sel&&sel.length<80 ? (SD_TERMS.find(([w])=>w.toLowerCase()===sel.toLowerCase())||[sel,null]) : sdTermAt(e.target);
      if(!hit) return; e.preventDefault(); setM({x:Math.min(e.clientX, window.innerWidth-300), y:Math.min(e.clientY, window.innerHeight-260), term:hit[0], ent:hit[1]}); };
    const off=()=>setM(null), key=e=>{ if(e.key==='Escape') setM(null); };
    document.addEventListener('contextmenu', on); document.addEventListener('click', off); document.addEventListener('keydown', key); window.addEventListener('scroll', off, true);
    return ()=>{ document.removeEventListener('contextmenu', on); document.removeEventListener('click', off); document.removeEventListener('keydown', key); window.removeEventListener('scroll', off, true); };
  },[]);
  if(!m) return null;
  const E=m.ent&&SD_ENT[m.ent], sim=m.ent&&typeof SD_SIMILAR!=='undefined'&&SD_SIMILAR[m.ent];
  const item=(icon,label,sub,fn,dis)=><button role="menuitem" disabled={dis} onClick={()=>{ setM(null); fn(); }} style={{...btnLink,display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start',width:'100%',textAlign:'left',padding:'var(--space-2) var(--space-3)',borderRadius:6,opacity:dis?.5:1,cursor:dis?'default':'pointer'}} className="row-hover">
    <Icon name={icon} size={15} style={{marginTop:2}}/><span><span style={{display:'block',fontSize:'var(--text-sm)',color:'var(--foreground)'}}>{label}</span>{sub && <span className="muted" style={{fontSize:'var(--text-xs)'}}>{sub}</span>}</span></button>;
  return <div role="menu" aria-label={'Actions for '+m.term} onClick={e=>e.stopPropagation()} style={{position:'fixed',left:m.x,top:m.y,zIndex:1000,width:290,background:'#fff',border:'1px solid var(--border)',borderRadius:10,boxShadow:'0 10px 30px rgba(15,23,42,.18)',padding:'var(--space-1-5)'}}>
    <div style={{padding:'var(--space-1-5) var(--space-3)',borderBottom:'1px solid var(--border)',marginBottom:4}}><b style={{fontSize:'var(--text-sm)'}}>{E?E.name:m.term}</b>{E && <div className="muted" style={{fontSize:'var(--text-xs)'}}>{E.sub}</div>}</div>
    {item('search','Search everything for “'+m.term+'”','Files and records, across all data',()=>window.__runSearch&&window.__runSearch(E?E.q:m.term))}
    {item('information-outline','Tell me more about this',E?'Profile: access, relationships, activity':'No profile yet',()=>sdOpenProfile(m.ent),!E)}
    {item('account-search','Find more like this',sim?sim.list.length+' candidates · '+sim.method.split(' (')[0]:'No method covers this yet',()=>{ window.__sdSimilarOpen=m.ent; sdOpenProfile(m.ent); },!sim)}
    {item('briefcase-search','Add to investigation',null,()=>sdInvAdd({kind:'entity', title:E?E.name:m.term, source:'Right-click · '+(SD_MW.name[window.__sdPageNow]||'IMIN'), t:null, preview:E?E.ids.join(' · '):m.term}))}
  </div>;
}
(function(){ const d=document.createElement('div'); d.id='sd-ctx'; document.body.appendChild(d); ReactDOM.createRoot(d).render(<SdCtxMenu/>); })();

WORKSPACES.some(x=>x.id==='finmon') || WORKSPACES.push({id:'finmon', name:'Finance', icon:'bank', color:'var(--brand-gold)', tint:'var(--warning-subtle)', desc:'Alerts, saved views and rules for accounts and payments', active:0, today:0});
Object.assign(window, { SD_V8, SD_MW, sdTakeWsMode, sdIsViewer, sdTabsFor, sdOpenMonitor, SdMonitorFrame, FinanceMonitor, SdAlertHome, SdCtxMenu });
