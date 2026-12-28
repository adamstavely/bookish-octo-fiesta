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
      {id:'AT1', isNew:true, sev:'High', asset:'Marcus A. Delacroix', when:'Yesterday 06:41', title:'Delacroix left Geneva through the eGate', rule:'Watch · Marcus A. Delacroix', go:{tab:'itinerary', who:'sbj'}},
      {id:'AT2', isNew:true, sev:'Medium', asset:'Marcus A. Delacroix', who:'tyler', when:'Today 09:00', title:'New travel records may be Delacroix', rule:'Name matching · new records', go:{tab:'match'}},
      {id:'AT3', isNew:true, sev:'Medium', asset:'Richard Hale', when:'Yesterday', title:'Hale and Delacroix at the same hotel again', rule:'Co-travel score above 0.8', go:{tab:'co', who:'sbj'}},
      {id:'AT4', isNew:false, sev:'Low', asset:'Julien Martel', when:'2 Jun', title:'Martel flew Lyon → Geneva', rule:'Watch · route LYS–GVA', go:{tab:'itinerary', who:'martel'}},
    ],
    telemetry:[
      {id:'AL1', isNew:true, sev:'High', asset:'9H-VJX', when:'Yesterday 07:20', title:'9H-VJX departed Geneva for Larnaca', rule:'Watch · 9H-VJX', go:{tab:'map', ep:'flight'}},
      {id:'AL4', isNew:true, sev:'High', asset:'9H-VJX', when:'Yesterday 11:05', title:'9H-VJX landed at Larnaca again', rule:'Arrivals at Larnaca near payments', go:{tab:'timeline', sel:'v-0604'}},
      {id:'AL6', isNew:true, sev:'Low', asset:'KYRENIA STAR', when:'Today 05:50', title:'KYRENIA STAR entered Limassol approaches', rule:'Area · Limassol approaches', go:{tab:'areas'}},
      {id:'AL5', isNew:true, sev:'Medium', asset:'KYRENIA STAR', when:'15 May', title:'KYRENIA STAR met an unidentified vessel at sea', rule:'Meeting at sea', go:{tab:'meet'}},
      {id:'AL2', isNew:false, sev:'High', asset:'KYRENIA STAR', who:'maya', when:'15 May', title:'KYRENIA STAR dark off Limassol for 6 h 10 min', rule:'AIS dark in good coverage', go:{tab:'anom'}},
      {id:'AL3', isNew:false, sev:'Low', asset:'9H-VJX', when:'4 Jun', title:'Two tracks may be the same aircraft', rule:'Fusion · new candidates', go:{tab:'fusion'}},
    ],
    finmon:[
      {id:'AF1', isNew:true, sev:'High', asset:'Limassol acct ••4471', when:'15 May', title:'€240,000 from Meridian to Limassol acct ••4471', rule:'Over €50,000 to a watched account', go:{tab:'records', filter:'limassol'}},
      {id:'AF2', isNew:true, sev:'Medium', asset:'Helios Holdings Ltd', when:'This week', title:'Transfers just under €10,000 from Helios', rule:'Just under the reporting line', go:{tab:'records', filter:'threshold'}},
      {id:'AF3', isNew:false, sev:'Low', asset:'Kyrenia Marine Ltd', when:'3 Jun', title:'Kyrenia Marine Ltd paid on the usual day again', rule:'Recurring payments to watched companies', go:{tab:'activity'}},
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
// __sdWsOpen is the screen's key in app.jsx: opening the workspace from its own viewer is the same page, so it has to remount to change mode
function sdOpenMonitor(ws, alertId){ window.__sdWsMode='workspace'; window.__sdAlertFocus=alertId||null; window.__sdWsOpen=(window.__sdWsOpen||0)+1; window.__setPage&&window.__setPage(ws); window.dispatchEvent(new Event('sd:change')); window.scrollTo({top:0}); }

// ======================= THE WORKSPACE FRAME =======================
function SdMonitorFrame({ws, mode, apply, cur, children, extra, onNewRule}){
  useSdTick();
  const [focus,setFocus]=React.useState(null);
  const [who,setWho]=React.useState('all');
  const [grp,setGrp]=React.useState(false);
  const [snz,setSnz]=React.useState(false);
  const [dis,setDis]=React.useState(false);
  const [note,setNote]=React.useState('');
  const pick=a=>{ setFocus(a.id); setDis(false); apply(a.go); };
  React.useEffect(()=>{ const id=window.__sdAlertFocus; const a=id&&SD_MW.alerts[ws].find(x=>x.id===id); if(a){ window.__sdAlertFocus=null; pick(a); } },[]);
  if(!SD_V8()) return children;
  if(mode!=='workspace') return <React.Fragment>
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-5)',background:'var(--background)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
      <Icon name="eye" size={14}/><span style={{flex:1}} className="muted">Viewing one result. The {SD_MW.name[ws]} workspace has your alerts, saved views and alert rules.</span>
      <button className="btn btn-ghost" onClick={()=>sdOpenMonitor(ws)}>Open the {SD_MW.name[ws]} workspace<Icon name="arrow_right" size={14}/></button></div>
    {children}</React.Fragment>;
  const all=SD_MW.alerts[ws], fa=all.find(a=>a.id===focus);
  const open=all.filter(a=>a.state!=='dismissed');
  const nSnz=open.filter(a=>a.state==='snoozed').length;
  const vis=open.filter(a=>(snz||a.state!=='snoozed') && (who==='all'||(who==='mine'?a.who==='tyler':!a.who)));
  const nNew=open.filter(a=>a.isNew&&a.state!=='snoozed').length;
  const team=SD_MW.team&&SD_MW.team[ws];
  const sec={padding:'var(--space-4)',borderBottom:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'};
  const row=on=>({...btnLink,display:'flex',flexDirection:'column',gap:2,width:'100%',textAlign:'left',padding:'var(--space-2) var(--space-2-5)',borderRadius:8,background:on?'var(--accent-subtle)':'transparent'});
  const SEV={High:['#FEE2E2','#B91C1C'],Medium:['var(--warning-subtle)','var(--warning-foreground)'],Low:['var(--secondary)','var(--secondary-foreground)']};
  const alertRow=a=><button key={a.id} onClick={()=>pick(a)} aria-pressed={focus===a.id} style={row(focus===a.id)}>
    <span style={{display:'flex',gap:6,alignItems:'flex-start',fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:a.isNew?600:400}}>{a.isNew && <span style={{width:7,height:7,borderRadius:4,background:'var(--accent)',flex:'none',marginTop:6}}></span>}<span style={{flex:1}}>{a.title}</span>{a.who && <Avatar id={a.who} size={18}/>}</span>
    <span style={{display:'flex',gap:6,alignItems:'center',paddingLeft:a.isNew?13:0,flexWrap:'wrap'}}>{a.sev && <span className="pill pill--sm" style={{background:SEV[a.sev][0],color:SEV[a.sev][1]}}>{a.sev}</span>}<span className="muted" style={{fontSize:'var(--text-xs)'}}>{a.state==='snoozed'?'Snoozed · ':''}{a.when} · {a.rule}</span></span></button>;
  const groups=grp?[...new Set(vis.map(a=>a.asset||'Other'))].map(g=>[g, vis.filter(a=>(a.asset||'Other')===g)]):[[null,vis]];
  const seg=(v,l)=><button key={v} onClick={()=>setWho(v)} aria-pressed={who===v} className="chip" style={{height:24,fontSize:'var(--text-xs)',...(who===v?{background:'var(--accent-subtle)',color:'var(--accent)',borderColor:'var(--accent)'}:{})}}>{l}</button>;
  return <div style={{display:'flex',alignItems:'stretch',minHeight:'calc(100vh - 220px)'}}>
    <aside aria-label={SD_MW.name[ws]+' workspace'} style={{width:300,flex:'none',background:'#fff',borderRight:'1px solid var(--border)'}}>
      <div style={sec}>
        <div style={{display:'flex',alignItems:'center',gap:6}}><b style={{flex:1}}>Alerts</b>{nNew>0 && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>{nNew} new</span>}</div>
        <div style={{display:'flex',gap:4,alignItems:'center',flexWrap:'wrap'}}>{seg('all','All')}{seg('mine','Mine')}{seg('none','Unassigned')}<span style={{flex:1}}></span>
          <label style={{display:'flex',gap:4,alignItems:'center',fontSize:'var(--text-xs)'}} className="muted"><input type="checkbox" checked={grp} onChange={()=>setGrp(g=>!g)}/>By asset</label></div>
        {groups.map(([g,l])=><React.Fragment key={g||'all'}>{g && <div className="eyebrow" style={{marginTop:'var(--space-1-5)'}}>{g} · {l.length}</div>}{l.map(alertRow)}</React.Fragment>)}
        {!vis.length && <span className="muted" style={{fontSize:'var(--text-sm)'}}>Nothing here.</span>}
        {nSnz>0 && <button className="linkish" style={{...btnLink,fontSize:'var(--text-xs)',alignSelf:'flex-start'}} onClick={()=>setSnz(s=>!s)}>{snz?'Hide':'Show'} {nSnz} snoozed</button>}
      </div>
      {team && <div style={sec}>
        <b>Team</b>
        {team.shift.map(([p,s])=><div key={p} style={{display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)'}}><Avatar id={p} size={20}/><span style={{flex:1}}>{PEOPLE[p].name}</span><span className="muted" style={{fontSize:'var(--text-xs)'}}>{s}</span></div>)}
        <div className="eyebrow" style={{marginTop:'var(--space-2)'}}>Handover notes</div>
        {team.notes.map((n,i)=><div key={i} style={{fontSize:'var(--text-sm)',padding:'var(--space-2)',borderRadius:8,background:'var(--background)'}}><span className="muted" style={{fontSize:'var(--text-xs)'}}>{PEOPLE[n.who].name} · {n.when}</span><div>{n.text}</div></div>)}
        <textarea aria-label="Handover note" value={note} onChange={e=>setNote(e.target.value)} placeholder="Leave a note for the next shift…" rows={2} style={{borderRadius:8,border:'1px solid var(--border-strong)',padding:'var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',resize:'vertical'}}/>
        <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} disabled={!note.trim()} onClick={()=>{ team.notes.unshift({who:'tyler', when:'Just now', text:note.trim()}); setNote(''); sdEmit(); }}>Add note</button>
      </div>}
      <div style={sec}>
        <b>My views</b>
        {SD_MW.views[ws].map(v=><button key={v.name} onClick={()=>{ setFocus(null); apply(v.go); }} style={{...row(false),flexDirection:'row',alignItems:'center',gap:6,fontSize:'var(--text-sm)',color:'var(--foreground)'}}><Icon name="bookmark-outline" size={14}/>{v.name}</button>)}
        <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} onClick={()=>{ const n=SD_MW.views[ws].length+1-3; SD_MW.views[ws].push({name:'My view '+n, go:{...cur}}); sdEmit(); window.__flash&&window.__flash('Saved as “My view '+n+'”'); }}><Icon name="plus" size={14}/>Save current view</button>
      </div>
      <div style={sec}>
        <b>Alert rules</b>
        {SD_MW.rules[ws].map(r=><label key={r[0]} style={{display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)',padding:'2px var(--space-1)'}}><input type="checkbox" checked={r[1]} onChange={()=>{ r[1]=!r[1]; sdEmit(); }}/>{r[0]}</label>)}
        <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} onClick={()=>onNewRule?onNewRule(null):window.__flash&&window.__flash('New alert rule')}><Icon name="plus" size={14}/>New rule</button>
      </div>
      <details style={{...sec,display:'block'}}><summary style={{cursor:'pointer',fontWeight:600}}>Customize tabs</summary>
        <div style={{display:'flex',flexDirection:'column',gap:4,marginTop:'var(--space-2)'}}>{(SD_MW.tabs[ws]||[]).map(([id,l])=><label key={id} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><input type="checkbox" checked={!SD_MW.hidden[ws].includes(id)} onChange={()=>{ const h=SD_MW.hidden[ws]; const i=h.indexOf(id); i>=0?h.splice(i,1):h.push(id); sdEmit(); }}/>{l}</label>)}</div></details>
      <div style={{...sec,borderBottom:0}}><span className="muted" style={{fontSize:'var(--text-xs)',display:'flex',gap:6}}><Icon name="mouse" size={13} style={{marginTop:1}}/>Right-click any name, number, account or asset to search everywhere, see its profile or find more like it.</span></div>
    </aside>
    <div style={{flex:1,minWidth:0}}>
      {fa && <div role="status" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-5)',background:'var(--accent-subtle)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)',flexWrap:'wrap'}}>
        <Icon name="bell-outline" size={15} style={{color:'var(--accent)'}}/><span style={{flex:1,minWidth:240}}><b>{fa.title}</b> <span className="muted">· {fa.when} · {fa.rule}</span></span>
        <label style={{display:'flex',gap:4,alignItems:'center'}} className="muted">Assigned<select aria-label="Assign alert" value={fa.who||''} onChange={e=>{ fa.who=e.target.value||null; sdEmit(); }} style={{height:30,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}><option value="">Nobody</option>{['tyler','maya','diego'].map(p=><option key={p} value={p}>{PEOPLE[p].name}</option>)}</select></label>
        {dis ? <React.Fragment><select aria-label="Reason for dismissing" defaultValue="" onChange={e=>{ if(!e.target.value) return; fa.state='dismissed'; fa.isNew=false; setFocus(null); setDis(false); sdEmit(); window.__flash&&window.__flash('Dismissed: '+e.target.value.toLowerCase()+' · the rule learns from it'); }} style={{height:30,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}><option value="">Why?</option>{['Coverage gap','Known, explained activity','Not relevant to any requirement','Duplicate'].map(x=><option key={x}>{x}</option>)}</select><button className="btn btn-ghost" onClick={()=>setDis(false)}>Cancel</button></React.Fragment>
          : <React.Fragment>
            <button className="btn btn-ghost" onClick={()=>{ fa.state='snoozed'; setFocus(null); sdEmit(); window.__flash&&window.__flash('Snoozed until tomorrow'); }}>Snooze</button>
            <button className="btn btn-ghost" onClick={()=>setDis(true)}>Dismiss</button>
            {fa.isNew && <button className="btn btn-ghost" onClick={()=>{ fa.isNew=false; sdEmit(); window.__flash&&window.__flash('Marked reviewed'); }}>Mark reviewed</button>}
            {onNewRule && <button className="btn btn-ghost" onClick={()=>onNewRule(fa)}>Tune rule</button>}
            {extra ? extra(fa) : <button className="btn btn-secondary" onClick={()=>sdStartDraft({name:'Draft · '+fa.title, item:{kind:ws==='finmon'?'transaction':ws==='travel'?'travel':'track', title:fa.title+' · '+fa.when, source:'Alert · '+fa.rule, t:null, preview:'From the '+SD_MW.name[ws]+' workspace.'}})}><Icon name="plus" size={14}/>Start a draft</button>}
          </React.Fragment>}
      </div>}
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
  const [tab,setTab]=React.useState(()=>SD_V8()&&mode==='workspace'?'queue':'records');
  const [filter,setFilter]=React.useState('all');
  const [focus,setFocus]=React.useState(null);
  const recs=SD_TX.filter(SD_FIN_FILTER[filter].test);
  const shown=[...recs].sort((a,b)=>b.t-a.t).slice(0,30);
  const td={padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',whiteSpace:'nowrap'};
  const body=<React.Fragment>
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
</React.Fragment>;
  const showing=<label style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Showing
    <select value={filter} onChange={e=>setFilter(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{Object.entries(SD_FIN_FILTER).map(([k,f])=><option key={k} value={k}>{f.label}</option>)}</select></label>;
  if(SD_V8() && mode==='workspace') return <SdQueueShell ws="finmon" setPage={setPage} tab={tab} setTab={setTab} tools={SD_MW.tabs.finmon} apply={g=>{ g.tab&&setTab(g.tab); setFilter(g.filter||'all'); }} cur={{tab, filter}} action={showing}>{()=>body}</SdQueueShell>;
  return <div>
    <PageHeader title={sdIsViewer(mode)?'Account viewer':'Finance'} setPage={setPage} wide crumbs={sdIsViewer(mode)?[{label:'Explorer',onClick:exHome},{label:'Transactions'}]:[{label:'Workspaces',page:'workspaces'},{label:'Finance'}]}
      action={<label style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Showing
        <select value={filter} onChange={e=>setFilter(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{Object.entries(SD_FIN_FILTER).map(([k,f])=><option key={k} value={k}>{f.label}</option>)}</select></label>}/>
    <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
      <SegControl variant="underline" tabs label="Finance" value={tab} onChange={setTab} options={sdTabsFor('finmon', mode, SD_MW.tabs.finmon)}/>
    </div>
    <SdMonitorFrame ws="finmon" mode={mode} cur={{tab, filter}} apply={g=>{ g.tab&&setTab(g.tab); setFilter(g.filter||'all'); }}>
      <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {body}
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
          {al.filter(a=>a.isNew).slice(0,3).map(a=><button key={a.id} className="linkish" onClick={()=>sdOpenMonitor(ws, a.id)} style={{...btnLink,textAlign:'left',display:'flex',flexDirection:'column',gap:1,padding:'var(--space-1-5) 0',borderTop:'1px solid var(--border)'}}>
            <span style={{fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:600}}>{a.title}</span><span className="muted" style={{fontSize:'var(--text-xs)'}}>{a.when} · {a.rule}</span></button>)}
          {nNew>3 && <span className="muted" style={{fontSize:'var(--text-xs)'}}>and {nNew-3} more</span>}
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
