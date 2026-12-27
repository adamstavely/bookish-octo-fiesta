// sd_explore.jsx — structured data in Explore: record results (Calls, Transactions), the grouped All tab,
// Datasets (browse + results), the dataset preview page and the "Analyze in workspace" handoff.

// ---------- filters ----------
const SD_MONTHS_H1 = [0,1,2,3,4,5];
function sdEmptyF(){ return {ds:[], dir:[], type:[], months:[], cp:[], minAmt:'', from:null, to:null, night:false}; }
const SD_NIGHT=[22,23,0,1];
function sdApply(kind, list, f){
  return list.filter(x=>{
    if(f.ds.length && !f.ds.includes(x.ds)) return false;
    if(f.dir.length && !f.dir.includes(x.dir)) return false;
    if(kind==='calls' && f.type.length && !f.type.includes(x.type)) return false;
    if(f.months.length && !f.months.includes(new Date(x.t).getUTCMonth())) return false;
    if(f.cp.length && !f.cp.includes(kind==='calls'?x.other:x.cp)) return false;
    if(kind==='transactions' && f.minAmt && x.eur < Number(f.minAmt)) return false;
    if(f.from && x.t < f.from) return false;
    if(f.to && x.t >= f.to) return false;
    if(f.night && !SD_NIGHT.includes(new Date(x.t).getUTCHours())) return false;
    return true;
  });
}
function sdFCount(f){ return f.ds.length+f.dir.length+f.type.length+f.months.length+f.cp.length+(f.minAmt?1:0)+(f.from||f.to?1:0)+(f.night?1:0); }
function sdCount(list, key){ const m={}; list.forEach(x=>{ const k=typeof key==='function'?key(x):x[key]; m[k]=(m[k]||0)+1; }); return m; }
function sdTop(list, key, n){ return Object.entries(sdCount(list,key)).sort((a,b)=>b[1]-a[1]).slice(0,n); }
function sdFilterChips(f, setF){
  const tg=(k,v)=>setF({...f,[k]:f[k].filter(x=>x!==v)});
  return [
    ...f.ds.map(v=>({k:'ds'+v, label:'Dataset', value:SD_DS[v].name, remove:()=>tg('ds',v)})),
    ...f.dir.map(v=>({k:'dir'+v, label:'Direction', value:v, remove:()=>tg('dir',v)})),
    ...f.type.map(v=>({k:'ty'+v, label:'Type', value:v, remove:()=>tg('type',v)})),
    ...f.months.map(v=>({k:'m'+v, label:'Month', value:SD_MON[v]+' 2026', remove:()=>tg('months',v)})),
    ...f.cp.map(v=>({k:'cp'+v, label:'Counterparty', value:v, remove:()=>tg('cp',v)})),
    ...(f.minAmt?[{k:'amt', label:'Amount', value:'≥ '+sdEur(Number(f.minAmt)), remove:()=>setF({...f,minAmt:''})}]:[]),
    ...(f.from||f.to?[{k:'dt', label:'Dates', value:(f.from?sdShortDate(f.from):'…')+' – '+(f.to?sdShortDate(f.to-1):'…'), remove:()=>setF({...f,from:null,to:null})}]:[]),
    ...(f.night?[{k:'nt', label:'Time', value:'22:00–02:00', remove:()=>setF({...f,night:false})}]:[]),
  ];
}

function SdFilters({kind, base, f, setF, showDataset=true}){
  const [acc,setAcc]=React.useState({ds:true, dir:true, type:false, month:true, cp:true, amt:true});
  const tg=(k,v)=>setF({...f,[k]:f[k].includes(v)?f[k].filter(x=>x!==v):[...f[k],v]});
  const byDs=sdCount(base,'ds'), byDir=sdCount(base,'dir'), byType=sdCount(base,'type'), byM=sdCount(base,x=>new Date(x.t).getUTCMonth());
  const cps=sdTop(base, kind==='calls'?'other':'cp', 6);
  const n=sdFCount(f);
  return (
    <aside aria-label="Record filters" style={{width:272,flex:'none',borderRight:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',minHeight:0}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3-5) var(--space-4) var(--space-2-5)'}}>
        <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em'}}>Filters</span>
        {n>0 && <span style={{minWidth:20,height:20,borderRadius:10,background:'var(--accent)',color:'#fff',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{n}</span>}
        <div style={{flex:1}}></div>
        {n>0 && <button className="btn btn-ghost" onClick={()=>setF(sdEmptyF())}>Clear all</button>}
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'0 var(--space-4) var(--space-3)'}}>
        {showDataset && <Acc title="Dataset" icon="database" count={f.ds.length} open={acc.ds} onToggle={()=>setAcc(a=>({...a,ds:!a.ds}))}>
          {Object.keys(byDs).map(id=><CheckRow key={id} checked={f.ds.includes(id)} onChange={()=>tg('ds',id)} label={SD_DS[id].name} count={byDs[id]}/>)}
        </Acc>}
        <Acc title="Direction" icon="swap-horizontal" count={f.dir.length} open={acc.dir} onToggle={()=>setAcc(a=>({...a,dir:!a.dir}))}>
          {Object.keys(byDir).map(v=><CheckRow key={v} checked={f.dir.includes(v)} onChange={()=>tg('dir',v)} label={v} count={byDir[v]}/>)}
        </Acc>
        {kind==='calls' && <Acc title="Type" icon="phone" count={f.type.length} open={acc.type} onToggle={()=>setAcc(a=>({...a,type:!a.type}))}>
          {Object.keys(byType).map(v=><CheckRow key={v} checked={f.type.includes(v)} onChange={()=>tg('type',v)} label={v} count={byType[v]}/>)}
        </Acc>}
        <Acc title="Month" icon="calendar" count={f.months.length} open={acc.month} onToggle={()=>setAcc(a=>({...a,month:!a.month}))}>
          {SD_MONTHS_H1.filter(m=>byM[m]).map(m=><CheckRow key={m} checked={f.months.includes(m)} onChange={()=>tg('months',m)} label={SD_MON[m]+' 2026'} count={byM[m]}/>)}
        </Acc>
        <Acc title={kind==='calls'?'Other party':'Counterparty'} icon="users" count={f.cp.length} open={acc.cp} onToggle={()=>setAcc(a=>({...a,cp:!a.cp}))}>
          {cps.map(([v,c])=><CheckRow key={v} checked={f.cp.includes(v)} onChange={()=>tg('cp',v)} label={v} count={c}/>)}
        </Acc>
        {kind==='transactions' && <Acc title="Amount (EUR)" icon="cash" count={f.minAmt?1:0} open={acc.amt} onToggle={()=>setAcc(a=>({...a,amt:!a.amt}))}>
          <label style={{display:'flex',flexDirection:'column',gap:'var(--space-1)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>At least
            <select value={f.minAmt} onChange={e=>setF({...f,minAmt:e.target.value})} style={{height:32,borderRadius:7,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>
              <option value="">Any amount</option><option value="1000">€1,000</option><option value="10000">€10,000</option><option value="50000">€50,000</option><option value="100000">€100,000</option>
            </select></label>
        </Acc>}
      </div>
    </aside>
  );
}

// ---------- summary strip: click a bar or a value to filter (selected parts of "analysis views in Explore") ----------
function SdSummary({kind, list, f, setF}){
  const byM=sdCount(list,x=>new Date(x.t).getUTCMonth());
  const present=list.map(x=>new Date(x.t).getUTCMonth()).filter(m=>m<6);
  const months=present.length?SD_MONTHS_H1.filter(m=>m>=Math.min(...present)&&m<=Math.max(...present)):SD_MONTHS_H1, max=Math.max(1,...months.map(m=>byM[m]||0));
  const top=sdTop(list, kind==='calls'?'other':'cp', 4);
  const tgM=m=>setF({...f,months:f.months.includes(m)?f.months.filter(x=>x!==m):[...f.months,m]});
  const tgC=v=>setF({...f,cp:f.cp.includes(v)?f.cp.filter(x=>x!==v):[...f.cp,v]});
  const total = kind==='calls' ? sdHours(list.reduce((a,c)=>a+c.dur,0))+' talk time' : sdEur(list.reduce((a,t)=>a+(t.dir==='Out'?t.eur:0),0))+' out · '+sdEur(list.reduce((a,t)=>a+(t.dir==='In'?t.eur:0),0))+' in';
  return (
    <div style={{display:'flex',gap:'var(--space-3)',flexWrap:'wrap'}}>
      <div className="card" style={{flex:'2 1 340px',padding:'var(--space-3) var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>Activity by month</b><span className="muted">{total}</span><span style={{flex:1}}></span><span className="muted" style={{fontSize:'var(--text-xs)'}}>Click a bar to filter</span></div>
        <div style={{display:'flex',alignItems:'flex-end',gap:'var(--space-2)',height:64}}>
          {months.map(m=>{ const v=byM[m]||0, on=f.months.includes(m);
            return <button key={m} onClick={()=>tgM(m)} aria-pressed={on} title={SD_MON[m]+': '+v.toLocaleString()} aria-label={SD_MON[m]+' 2026, '+v+' records'}
              style={{flex:1,height:Math.max(3,v/max*64),border:0,borderRadius:'5px 5px 0 0',cursor:'pointer',padding:0,
                background:on?'var(--accent)':f.months.length?'var(--border-strong)':(kind==='calls'?'var(--accent)':'var(--brand-gold)'),opacity:on||!f.months.length?1:.7}}></button>; })}
        </div>
        <div style={{display:'flex',gap:'var(--space-2)'}}>{months.map(m=><span key={m} className="muted" style={{flex:1,textAlign:'center',fontSize:'var(--text-xs)'}}>{SD_MON[m]}</span>)}</div>
      </div>
      <div className="card" style={{flex:'1 1 260px',padding:'var(--space-3) var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
        <b style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-sm)',marginBottom:'var(--space-1)'}}>{kind==='calls'?'Most frequent contacts':'Top counterparties'}</b>
        {top.map(([v,c])=>{ const on=f.cp.includes(v); return (
          <button key={v} onClick={()=>tgC(v)} aria-pressed={on} style={{display:'flex',alignItems:'center',gap:'var(--space-2)',border:0,background:on?'var(--accent-subtle)':'transparent',borderRadius:6,padding:'var(--space-1) var(--space-1-5)',cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',color:on?'var(--accent)':'var(--secondary-foreground)',textAlign:'left'}}>
            <span style={{flex:1,minWidth:0,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{v}</span><span style={{fontVariantNumeric:'tabular-nums',color:'var(--muted-foreground)'}}>{c.toLocaleString()}</span></button>); })}
      </div>
    </div>
  );
}

// ---------- record table ----------
function SdTable({kind, list, sel, setSel, openId, onOpen, limit=100}){
  const shown=list.slice(0,limit);
  const allOn = shown.length>0 && shown.every(x=>sel.includes(x.id));
  const toggle=id=>setSel(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
  const th={textAlign:'left',fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)',fontSize:'var(--text-xs)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',background:'var(--background)',whiteSpace:'nowrap',position:'sticky',top:0,zIndex:1};
  const td={padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',color:'var(--secondary-foreground)',whiteSpace:'nowrap',fontSize:'var(--text-sm)'};
  const cols = kind==='calls'
    ? [['When',r=>sdWhen(r.t)],['Type',r=><span style={{color:r.type==='SMS'?'var(--purple)':'var(--accent)',fontWeight:'var(--weight-semibold)'}}>{r.type}</span>],['Caller',r=>r.from],['Recipient',r=>r.to],['Known as',r=>r.who],['Duration',r=>sdDur(r.dur),'right'],['Source',r=>SD_DS[r.ds].name]]
    : [['Date',r=>sdDate(r.t)],['Sender',r=>r.from],['Recipient',r=>r.to],['Amount',r=><b style={{fontWeight:'var(--weight-semibold)',color:r.dir==='In'?'var(--success-foreground)':'var(--foreground)'}}>{r.dir==='In'?'+':'−'}{sdMoney(r.amt,r.ccy)}</b>,'right'],['Currency',r=>r.ccy],['Reference',r=>r.ref],['Source',r=>SD_DS[r.ds].name]];
  return (
    <div className="card" style={{padding:0,overflow:'auto',minHeight:0}}>
      <table style={{width:'100%',borderCollapse:'separate',borderSpacing:0,fontVariantNumeric:'tabular-nums'}}>
        <thead><tr>
          <th scope="col" style={{...th,width:36}}><input type="checkbox" aria-label="Select all shown" checked={allOn} onChange={()=>setSel(allOn?sel.filter(id=>!shown.some(x=>x.id===id)):[...new Set([...sel,...shown.map(x=>x.id)])])} style={{accentColor:'var(--accent)',margin:0}}/></th>
          {cols.map(([l,,a])=><th key={l} scope="col" style={{...th,textAlign:a||'left'}}>{l}</th>)}
        </tr></thead>
        <tbody>
          {shown.map(r=>{ const on=r.id===openId, s=sel.includes(r.id); return (
            <tr key={r.id} onClick={()=>onOpen&&onOpen(r.id)} style={{cursor:'pointer',background:on?'var(--accent-subtle)':s?'#F5F9FF':'#fff'}}>
              <td style={td} onClick={e=>e.stopPropagation()}><input type="checkbox" aria-label={'Select '+kind.slice(0,-1)+' '+sdWhen(r.t)} checked={s} onChange={()=>toggle(r.id)} style={{accentColor:'var(--accent)',margin:0}}/></td>
              {cols.map(([l,fn,a])=><td key={l} style={{...td,textAlign:a||'left',maxWidth:220,overflow:'hidden',textOverflow:'ellipsis'}}>{fn(r)}</td>)}
            </tr>); })}
        </tbody>
      </table>
      {list.length>limit && <div className="muted" style={{padding:'var(--space-2-5) var(--space-3)',fontSize:'var(--text-xs)',borderTop:'1px solid var(--border)'}}>Showing the first {limit} of {list.length.toLocaleString()}. Filter to narrow, or analyze them all in a workspace.</div>}
      {!list.length && <EmptyState icon="search" title="No records match these filters">Try removing a filter.</EmptyState>}
    </div>
  );
}

// ---------- record detail with source tracing ----------
function SdDetail({kind, rec, onClose}){
  if(!rec) return null;
  const ds=SD_DS[rec.ds];
  const rows = kind==='calls'
    ? [['When',sdDate(rec.t)+', '+sdTime(rec.t)+' UTC'],['Type',rec.type],['Direction',rec.dir],['Caller',rec.from],['Recipient',rec.to],['Other party',rec.who],['Duration',sdDur(rec.dur)],['Cell site',rec.cell?rec.cell+' · '+(SD_CELLS.find(c=>c.id===rec.cell)||{}).name:'Not in this source']]
    : [['Date',sdDate(rec.t)],['Direction',rec.dir],['Sender',rec.from],['Recipient',rec.to],['Account',rec.acct],['Amount',sdMoney(rec.amt,rec.ccy)],['In EUR',sdMoney(rec.eur,'EUR')],['Reference',rec.ref],['Channel',rec.channel]];
  const other = kind==='calls'?rec.other:rec.cp;
  return (
    <aside aria-label="Record details" style={{width:340,flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',minHeight:0}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
        <span style={{width:30,height:30,borderRadius:8,background:SD_KIND[kind].tint,color:SD_KIND[kind].color,display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name={SD_KIND[kind].icon} size={16}/></span>
        <div style={{flex:1,minWidth:0}}><div style={{fontWeight:'var(--weight-semibold)'}}>{kind==='calls'?(rec.type==='SMS'?'SMS':'Voice call'):'Transaction'}</div><div className="muted" style={{fontSize:'var(--text-xs)'}}>Record {rec.id}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close record" onClick={onClose}><Icon name="x" size={16}/></button>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <dl style={{margin:0,display:'grid',gridTemplateColumns:'104px 1fr',gap:'var(--space-2) var(--space-3)',fontSize:'var(--text-sm)'}}>
          {rows.map(([k,v])=><React.Fragment key={k}><dt className="muted">{k}</dt><dd style={{margin:0,color:'var(--foreground)',wordBreak:'break-word'}}>{v}</dd></React.Fragment>)}
        </dl>
        <div style={{padding:'var(--space-3)',borderRadius:10,background:'var(--background)',border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',fontSize:'var(--text-sm)'}}>
          <div className="eyebrow">Source</div>
          <span style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{ds.name}</span>
          <span className="muted">{ds.fileName} · row {rec.row.toLocaleString()} · {ds.ev}</span>
          <button className="linkish" style={{alignSelf:'flex-start',border:0,background:'transparent',padding:0,font:'inherit',cursor:'pointer'}} onClick={()=>sdOpenDataset(ds.id)}>Open dataset</button>
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-2)'}}>
          <button className="btn btn-secondary" onClick={()=>window.__runSearch&&window.__runSearch(other)}><Icon name="search" size={14}/>Search Explore for {kind==='calls'?'this number':'this counterparty'}</button>
          <button className="btn btn-secondary" onClick={()=>window.__flash&&window.__flash('Marked valuable · record '+rec.id)}><Icon name="check" size={14}/>Mark valuable</button>
          {sdInvGlobal() && <button className="btn btn-secondary" onClick={()=>sdInvAddRecords(kind,[rec.id],null,'selected')}><Icon name="briefcase-search" size={14}/>Add to investigation</button>}
        </div>
      </div>
    </aside>
  );
}

// ---------- the "Analyze in workspace" entry points ----------
function sdAnalyzeLabel(kind){
  const v=sdVariant();
  if(v==='investigation') return 'Add to investigation';
  if(v==='explore') return 'Analyze in workspace';
  if(v==='analyze') return 'Open as analysis';
  if(v==='unified') return 'View in lens';
  if(v==='specialist'||v==='requirements'||v==='monitoring') return null;   // records are plain results here
  return kind==='calls'?'Analyze calls':'Analyze transactions';
}
function sdAnalyze(o){ if(sdVariant()==='unified') return sdOpenLens(o); window.__sdAnalyze && window.__sdAnalyze(o); }

// a full records panel: filters · summary · toolbar · table · detail. Used by search results and the dataset preview.
function SdRecords({kind, base, q, totalOverride, showDataset=true, scopeLabel}){
  useSdTick();
  const [f,setF]=React.useState(()=>{ const i=window.__sdInitF; window.__sdInitF=null; return i&&i.kind===kind?{...sdEmptyF(),...i.f}:sdEmptyF(); });
  const [sel,setSel]=React.useState([]);
  const [openId,setOpenId]=React.useState(null);
  const list=React.useMemo(()=>sdApply(kind, base, f),[kind,base,f]);
  const nDs=new Set(list.map(x=>x.ds)).size;
  const chips=sdFilterChips(f,setF);
  const filtered=sdFCount(f)>0;
  const count = (!filtered && totalOverride) ? totalOverride : list.length;
  const one=SD_KIND[kind].one;
  const open=list.find(x=>x.id===openId)||base.find(x=>x.id===openId);
  const ctx = (ids, scope)=>({kind, ids, q, scope, datasets:[...new Set(sdRecords(kind,ids).map(x=>x.ds))], range:sdRange(sdRecords(kind,ids)), filters:chips.map(c=>c.label+': '+c.value)});
  return (
    <div style={{display:'flex',height:'calc(100vh - var(--app-top) - 62px - 45px)',minHeight:460}}>
      <SdFilters kind={kind} base={base} f={f} setF={setF} showDataset={showDataset}/>
      <section aria-label={SD_KIND[kind].label} style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',minHeight:0,background:'rgba(248,250,252,.6)'}}>
        <div style={{background:'#fff',borderBottom:'1px solid var(--border)',padding:'var(--space-3) var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',minHeight:56,boxSizing:'border-box'}}>
          {sel.length ? (<React.Fragment>
            <b style={{fontWeight:'var(--weight-semibold)'}}>{sel.length} selected</b>
            <button className="btn btn-ghost" onClick={()=>setSel([])}>Clear</button>
            <span style={{flex:1}}></span>
            <button className="btn btn-secondary" onClick={()=>window.__flash&&window.__flash(sel.length+' records marked valuable')}><Icon name="check" size={14}/>Mark valuable</button>
            {sdInvGlobal() && <button className="btn btn-secondary" onClick={()=>{ sdInvAddRecords(kind, sel, q, 'selected'); setSel([]); }}><Icon name="briefcase-search" size={14}/>Add to investigation</button>}
            {sdAnalyzeLabel(kind) && <button className="btn btn-primary" onClick={()=>sdAnalyze(ctx(sel,'selected'))}><Icon name="chart-timeline-variant" size={15}/>{sdAnalyzeLabel(kind)} ({sel.length})</button>}
          </React.Fragment>) : (<React.Fragment>
            <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em'}}>{count.toLocaleString()} {filtered||!scopeLabel?'matching ':''}{one}{count===1?'':'s'}</span>
            <span className="muted" style={{fontSize:'var(--text-sm)'}}>{scopeLabel || ('from '+nDs+' dataset'+(nDs===1?'':'s')+' · '+sdRange(list))}</span>
            <span style={{flex:1}}></span>
            {chips.map(c=><span key={c.k} className="chip" style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1)'}}><span className="muted">{c.label}</span> {c.value}<button aria-label={'Remove '+c.label+' '+c.value} onClick={c.remove} style={{border:0,background:'transparent',cursor:'pointer',padding:0,display:'flex',color:'var(--muted-foreground)'}}><Icon name="x" size={12}/></button></span>)}
            {sdInvGlobal() && <button className="btn btn-secondary" disabled={!list.length} onClick={()=>sdInvAddRecords(kind, list.map(x=>x.id), q, filtered?'filtered':'all')}><Icon name="briefcase-search" size={14}/>Add to investigation</button>}
            {sdAnalyzeLabel(kind) && <button className="btn btn-primary" disabled={!list.length} onClick={()=>sdAnalyze(ctx(list.map(x=>x.id), filtered?'filtered':'all'))}><Icon name="chart-timeline-variant" size={15}/>{sdAnalyzeLabel(kind)}</button>}
          </React.Fragment>)}
        </div>
        <div style={{flex:1,minHeight:0,overflowY:'auto',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
          <SdSummary kind={kind} list={list} f={f} setF={setF}/>
          <SdTable kind={kind} list={list} sel={sel} setSel={setSel} openId={openId} onOpen={setOpenId}/>
        </div>
      </section>
      {open && <SdDetail kind={kind} rec={open} onClose={()=>setOpenId(null)}/>}
    </div>
  );
}

// ---------- Datasets as results ----------
function SdDatasetRows({items, q}){
  return (
    <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-8)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      {q && <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>Datasets that contain records matching <b style={{color:'var(--foreground)'}}>{q}</b>, or whose name matches. A dataset counts once, however many of its records match.</p>}
      {items.map(({ds,matches})=><SdDatasetCard key={ds.id} ds={ds} matches={matches} q={q} wide/>)}
      {!items.length && <EmptyState icon="database" title="No datasets match">Try a phone number, an account or a name.</EmptyState>}
    </div>
  );
}
function SdDatasetCard({ds, matches, q, wide}){
  const k=SD_KIND[ds.kind];
  return (
    <div className="card card-pad card-hover" style={{display:'flex',gap:'var(--space-4)',alignItems:wide?'center':'flex-start',flexDirection:wide?'row':'column',flexWrap:'wrap'}}>
      <span style={{width:40,height:40,borderRadius:10,background:k.tint,color:k.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="database" size={20}/></span>
      <div style={{flex:wide?'1 1 260px':'1 1 auto',minWidth:0,display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
        <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{ds.name}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{ds.total.toLocaleString()} records · {sdDsRange(ds)} · {ds.fields.length} fields</div>
        <div className="muted" style={{fontSize:'var(--text-xs)'}}>{k.label} · {ds.source}</div>
      </div>
      {matches>0 && <span className="pill" style={{background:'var(--accent-subtle)',color:'var(--accent)',flex:'none'}}>{matches.toLocaleString()} matching {matches===1?k.one:k.label.toLowerCase()}</span>}
      <div style={{display:'flex',gap:'var(--space-2)',flex:'none'}}>
        <button className="btn btn-secondary" onClick={()=>sdOpenDataset(ds.id, matches?q:null)}>Browse records</button>
        {!SD_V6() && <button className="btn btn-primary" onClick={()=>{ const recs=(ds.kind==='calls'?SD_CALLS:SD_TX).filter(x=>x.ds===ds.id);
          sdAnalyze({kind:ds.kind, ids:recs.map(x=>x.id), q:null, scope:'dataset', datasets:[ds.id], range:sdDsRange(ds), total:ds.total, filters:[]}); }}>{sdVariant()==='investigation'?'Add to investigation':sdVariant()==='analyze'?'Open as analysis':sdVariant()==='unified'?'View in lens':'Analyze in workspace'}</button>}
      </div>
    </div>
  );
}

// ---------- the grouped All tab ----------
function SdAllGrouped({q, res, filesTotal, setTab, fileTop, onGraph}){
  const sec=(title, n, tab, body)=>(
    <section className="card" style={{padding:0,overflow:'hidden'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
        <h2 className="card-title" style={{margin:0}}>{title}</h2><span className="muted" style={{fontSize:'var(--text-sm)'}}>{n.toLocaleString()}</span>
        <span style={{flex:1}}></span><button className="btn btn-ghost" onClick={()=>setTab(tab)}>See all<Icon name="arrow_right" size={14}/></button>
      </div>{body}
    </section>);
  const row={display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-4)',borderTop:'1px solid var(--border)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'};
  return (
    <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-8)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}><p className="muted" style={{margin:0,flex:1,fontSize:'var(--text-sm)'}}>Results for <b style={{color:'var(--foreground)'}}>{q}</b>, grouped by kind. Each tab has the columns and filters that suit it.</p>
        {onGraph && <button type="button" className="btn btn-secondary" onClick={onGraph}><Icon name="graph-outline" size={14}/>See how these connect</button>}</div>
      {filesTotal>0 && sec('Files', filesTotal, 'all', <div>{(sdFiles(q)||fileTop).slice(0,3).map((r,i)=><div key={r.id} style={{...row,borderTop:i?row.borderTop:0}}><Icon name="file" size={15}/><span style={{flex:1,color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{r.title}</span><span className="muted">{r.folder||r.source||''}</span></div>)}</div>)}
      {res.calls.length>0 && sec('Calls', res.calls.length, 'sd_calls', <div>{res.calls.slice(0,4).map((c,i)=><div key={c.id} style={{...row,borderTop:i?row.borderTop:0}}><span style={{width:110,flex:'none'}}>{sdWhen(c.t)}</span><span style={{width:150,flex:'none',color:'var(--foreground)'}}>{c.from}</span><Icon name="arrow_right" size={13}/><span style={{flex:1}}>{c.to} <span className="muted">· {c.who}</span></span><span style={{fontVariantNumeric:'tabular-nums'}}>{c.type==='SMS'?'SMS':sdDur(c.dur)}</span></div>)}</div>)}
      {res.tx.length>0 && sec('Transactions', res.tx.length, 'sd_tx', <div>{res.tx.slice(0,4).map((t,i)=><div key={t.id} style={{...row,borderTop:i?row.borderTop:0}}><span style={{width:110,flex:'none'}}>{sdDate(t.t)}</span><span style={{flex:1,color:'var(--foreground)'}}>{t.from} → {t.to}</span><span className="muted">{t.ref}</span><b style={{fontWeight:'var(--weight-semibold)',fontVariantNumeric:'tabular-nums',color:'var(--foreground)'}}>{sdMoney(t.amt,t.ccy)}</b></div>)}</div>)}
      {(res.travel||[]).length>0 && sec('Travel', res.travel.length, 'sd_travel', <div>{res.travel.slice(0,4).map((f,i)=><div key={f.id} style={{...row,borderTop:i?row.borderTop:0}}><span style={{width:110,flex:'none'}}>{sdWhen(f.t)}</span><span style={{width:200,flex:'none',color:'var(--foreground)'}}>{f.name}</span><span style={{flex:1}}>{f.type==='flight'?f.from+' → '+f.to+' · '+f.ref:f.at}</span><span className="muted">{SD_TR_DS[f.ds].name}</span></div>)}</div>)}
      {(res.tracks||[]).length>0 && sec('Tracks', res.tracks.length, 'sd_tracks', <div>{res.tracks.map((t,i)=><div key={t.id} style={{...row,borderTop:i?row.borderTop:0}}><span style={{width:10,height:10,borderRadius:5,background:t.color,flex:'none'}}></span><span style={{width:150,flex:'none',color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{t.ident}</span><span style={{flex:1}}>{t.what}</span><span className="muted">{t.src}</span></div>)}</div>)}
      {res.datasets.length>0 && sec('Datasets', res.datasets.length, 'sd_ds', <div>{res.datasets.map(({ds,matches},i)=><div key={ds.id} style={{...row,borderTop:i?row.borderTop:0}}><Icon name="database" size={15}/><span style={{flex:1,color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{ds.name}</span><span className="muted">{ds.total.toLocaleString()} records</span>{matches>0 && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>{matches.toLocaleString()} match</span>}</div>)}</div>)}
    </div>
  );
}

// the record tabs a search adds to Content Explorer, by variant
function sdResultTabs(q){
  const res=sdSearch(q), v=sdVariant();
  const tabs=[];
  if(v==='analyze') return {res, tabs};   // records live in Analyze; Explore shows a bridge instead
  if(v!=='explore'){
    if(res.calls.length) tabs.push({id:'sd_calls', label:'Calls', n:res.calls.length});
    if(res.tx.length) tabs.push({id:'sd_tx', label:'Transactions', n:res.tx.length});
  }
  if(SD_V6()){ res.travel=sdTravelSearch(q); res.tracks=sdTrackSearch(q);
    if(res.travel.length) tabs.push({id:'sd_travel', label:'Travel', n:res.travel.length});
    if(res.tracks.length) tabs.push({id:'sd_tracks', label:'Tracks', n:res.tracks.length}); }
  if(res.datasets.length) tabs.push({id:'sd_ds', label:'Datasets', n:res.datasets.length});
  return {res, tabs};
}
function SdResultBody({tab, q, res}){
  if(tab==='sd_calls') return <SdRecords key="c" kind="calls" base={res.calls} q={q}/>;
  if(tab==='sd_tx') return <SdRecords key="t" kind="transactions" base={res.tx} q={q}/>;
  if(tab==='sd_travel') return <SdTravelResults q={q} items={res.travel||[]}/>;
  if(tab==='sd_tracks') return <SdTrackResults q={q} items={res.tracks||[]}/>;
  return <SdDatasetRows items={res.datasets} q={q}/>;
}

// ---------- Explore › Datasets (browse) ----------
function DatasetsGrid({filter}){
  const f=(filter||'').toLowerCase();
  const list=SD_DATASETS.filter(d=>!f || d.name.toLowerCase().includes(f) || d.source.toLowerCase().includes(f));
  if(!list.length) return <EmptyState icon="database" title="No datasets match your filter"/>;
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))',gap:'var(--space-4)',paddingBottom:'var(--space-6)'}}>
      {list.map(d=><SdDatasetCard key={d.id} ds={d}/>)}
    </div>
  );
}

// ---------- Dataset preview page ----------
function sdOpenDataset(id, q){ window.__sdDataset={id, q:q||null}; window.__setPage && window.__setPage('dataset'); window.scrollTo({top:0}); }
function DatasetPage({setPage}){
  useSdTick();
  const st=window.__sdDataset||{id:SD_DATASETS[0].id};
  const ds=SD_DS[st.id]||SD_DATASETS[0];
  const [tab,setTab]=React.useState('records');
  const [q,setQ]=React.useState(st.q||'');
  const all=(ds.kind==='calls'?SD_CALLS:SD_TX).filter(x=>x.ds===ds.id);
  const base=React.useMemo(()=>q.trim()? all.filter(x=>ds.kind==='calls'?sdMatchCall(x,q):sdMatchTx(x,q)) : all,[ds.id,q]);
  const k=SD_KIND[ds.kind];
  return (
    <div>
      {sdVariant()==='analyze'
        ? <PageHeader title="Analyze" setPage={setPage} wide crumbs={[{label:'Analyze',page:'analyze'},{label:'Datasets',page:'analyze'},{label:ds.name}]}/>
        : <PageHeader title="Content Explorer" setPage={setPage} wide crumbs={[{label:'Search',page:'explore'},{label:'Datasets',page:'explore'},{label:ds.name}]}/>}
      <div style={{background:'#fff',borderBottom:'1px solid var(--border)',padding:'var(--space-4) var(--space-5) 0'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-4)',flexWrap:'wrap'}}>
          <span style={{width:44,height:44,borderRadius:11,background:k.tint,color:k.color,display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="database" size={22}/></span>
          <div style={{flex:'1 1 320px',minWidth:0}}>
            <div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>{ds.name}</div>
            <div className="muted" style={{fontSize:'var(--text-sm)'}}>{ds.total.toLocaleString()} records · {sdDsRange(ds)} · {ds.fields.length} fields · {ds.source}</div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',height:34,padding:'0 var(--space-3)',width:300,border:'1px solid var(--border-strong)',background:'#fff',borderRadius:8}}>
            <Icon name="search" size={15} style={{color:'var(--muted-foreground)'}}/>
            <input aria-label="Search within this dataset" value={q} onChange={e=>setQ(e.target.value)} placeholder={ds.kind==='calls'?'Search a number or name in this dataset…':'Search an account, name or reference…'} style={{flex:1,border:0,outline:'none',fontSize:'var(--text-sm)',fontFamily:'inherit',background:'transparent'}}/>
          </div>
        </div>
        <div className="seg-host" style={{marginTop:'var(--space-3)'}}>
          <SegControl variant="underline" tabs label="Dataset sections" value={tab} onChange={setTab}
            options={[['records','Records',null,(q?base.length:ds.total).toLocaleString()],['fields','Fields',null,String(ds.fields.length)],['quality','Coverage & quality']]}/>
        </div>
      </div>
      {tab==='records' && <SdRecords key={ds.id+q} kind={ds.kind} base={base} q={q||null} showDataset={false} totalOverride={q?null:ds.total} scopeLabel={q?'in this dataset · '+sdRange(base):sdDsRange(ds)+' · whole dataset'}/>}
      {tab==='fields' && <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-8)'}}>
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'separate',borderSpacing:0,fontSize:'var(--text-sm)'}}>
            <thead><tr>{['Field in the source','Shown as','Kind','Filled in'].map(h=><th key={h} scope="col" style={{textAlign:'left',fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)',fontSize:'var(--text-xs)',padding:'var(--space-2) var(--space-4)',borderBottom:'1px solid var(--border)',background:'var(--background)'}}>{h}</th>)}</tr></thead>
            <tbody>{ds.fields.map(([src,role,type,fill])=>(
              <tr key={src}>
                <td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)',fontFamily:'ui-monospace,Menlo,monospace',color:'var(--foreground)'}}>{src}</td>
                <td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)',color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{role}</td>
                <td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)',color:'var(--secondary-foreground)'}}>{type}</td>
                <td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)'}}><span style={{width:90,height:6,borderRadius:3,background:'var(--secondary)',overflow:'hidden'}}><span style={{display:'block',height:6,width:fill+'%',background:fill<90?'var(--warning)':'var(--success)'}}></span></span><span style={{fontVariantNumeric:'tabular-nums',color:'var(--secondary-foreground)'}}>{fill}%</span></span></td>
              </tr>))}</tbody>
          </table>
        </div>
      </div>}
      {tab==='quality' && <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-8)',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:'var(--space-4)'}}>
        <StatCard icon="calendar" label="Covers" value={sdDsRange(ds)} color="var(--accent)"/>
        <StatCard icon="check_circle" label="Records with every key field" value={ds.quality.complete+'%'} color="var(--success)"/>
        <StatCard icon="copy" label="Duplicates set aside" value={ds.quality.dupes.toLocaleString()} color="var(--brand-gold)"/>
        <div className="card card-pad" style={{gridColumn:'1 / -1'}}>
          <SectionHead title="What to know before you rely on it" icon="info"/>
          <ul style={{margin:0,paddingLeft:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>{ds.quality.issues.map(i=><li key={i}>{i}</li>)}</ul>
          <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-3)'}}>Loaded {ds.loaded} by {(PEOPLE[ds.by]||{}).name||ds.by} from {ds.fileName} ({ds.ev}) through Data Upload.</div>
        </div>
      </div>}
    </div>
  );
}

// ---------- the handoff panel ----------
function SdAnalyzeDialog({ctx, onClose, setPage}){
  useSdTick();
  const v=sdVariant(), kind=ctx.kind, K=SD_KIND[kind];
  const ws = v==='explore' ? 'dataanalysis' : v==='investigation' ? 'investigations' : K.ws;
  const lens = v==='analyze';
  const wsName = {dataanalysis:'Data Analysis', comms:'Communications Analysis', finance:'Financial Analysis', investigations:'Investigations'}[ws];
  const n = ctx.total || ctx.ids.length;
  const existing = v==='investigation' ? SD_STORE.investigations : SD_STORE.analyses.filter(a=>a.ws===ws||(ws==='dataanalysis'));
  const [mode,setMode]=React.useState(v==='investigation'&&existing.length?'add':'new');
  const [name,setName]=React.useState(ctx.q ? (kind==='calls'?'Calls involving '+ctx.q:'Transactions: '+ctx.q) : (SD_DS[ctx.datasets[0]]||{}).name || 'New analysis');
  const [pick,setPick]=React.useState(existing[0]&&existing[0].id);
  const [link,setLink]=React.useState('snapshot');
  const [tpl,setTpl]=React.useState(kind==='calls'?'Calls':'Transactions');
  const involving = ctx.q ? ' · involving '+ctx.q : '';
  function go(){
    if(v==='investigation'){
      const inv = mode==='new' ? (SD_STORE.investigations.unshift({id:'INV-'+(8+SD_STORE.investigations.length), name, question:'', owner:'tyler', members:[], items:[], updated:'Just now'}), SD_STORE.investigations[0]) : SD_STORE.investigations.find(i=>i.id===pick);
      inv.items.push({kind, ids:ctx.ids, q:ctx.q, datasets:ctx.datasets, range:ctx.range, total:n, linked:link==='linked', added:'Just now'});
      window.__sdOpen = {ws, id:inv.id}; sdEmit(); onClose(); setPage(ws);
      window.__flash && window.__flash('Added '+n.toLocaleString()+' '+K.label.toLowerCase()+' to “'+inv.name+'”'); return;
    }
    let a;
    if(mode==='new') a=sdNewAnalysis({name, ws, kind, template:ws==='dataanalysis'?tpl:null, datasets:ctx.datasets, ids:ctx.ids, total:ctx.total, q:ctx.q, filters:ctx.filters, linked:link==='linked'});
    else { a=SD_STORE.analyses.find(x=>x.id===pick); a.ids=[...new Set([...a.ids,...ctx.ids])]; a.datasets=[...new Set([...a.datasets,...ctx.datasets])]; a.updated='Just now'; sdEmit(); }
    window.__sdOpen={ws, id:a.id}; onClose(); setPage(ws);
    window.__flash && window.__flash((mode==='new'?'Created':'Added to')+' “'+a.name+'”');
  }
  const radio=(val,cur,set,label,sub)=>(
    <label style={{display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start',padding:'var(--space-2-5) var(--space-3)',borderRadius:10,border:'1px solid '+(cur===val?'var(--accent)':'var(--border)'),background:cur===val?'var(--accent-subtle)':'#fff',cursor:'pointer'}}>
      <input type="radio" checked={cur===val} onChange={()=>set(val)} style={{accentColor:'var(--accent)',marginTop:3}}/>
      <span style={{display:'flex',flexDirection:'column',gap:2,fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{label}</b>{sub&&<span className="muted">{sub}</span>}</span>
    </label>);
  return (
    <Dialog onClose={onClose} size={560} label={v==='investigation'?'Add to investigation':lens?'Open as analysis':'Open in '+wsName}>
      <div style={{padding:'var(--space-5) var(--space-5) 0',display:'flex',gap:'var(--space-3)',alignItems:'flex-start'}}>
        <span style={{width:40,height:40,borderRadius:10,background:K.tint,color:K.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={v==='investigation'?'briefcase-search':K.icon} size={20}/></span>
        <div style={{flex:1,minWidth:0}}>
          <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>{v==='investigation'?'Add to an investigation':lens?'Open as an analysis · '+wsName.replace(' Analysis','')+' lens':'Open in '+wsName}</h2>
          <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',marginTop:'var(--space-1)'}}>
            <b style={{color:'var(--foreground)'}}>{n.toLocaleString()} {ctx.scope==='selected'?'selected':ctx.scope==='dataset'?'':'matching'} {K.label.toLowerCase()}</b> from {ctx.datasets.length} dataset{ctx.datasets.length===1?'':'s'}</div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>{ctx.range}{involving}</div>
          {ctx.filters && ctx.filters.length>0 && <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1)',marginTop:'var(--space-2)'}}>{ctx.filters.map(x=><span key={x} className="chip">{x}</span>)}</div>}
        </div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={18}/></button>
      </div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {ws==='dataanalysis' && <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Template
          <select value={tpl} onChange={e=>setTpl(e.target.value)} style={{height:32,borderRadius:7,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}><option>Calls</option><option>Transactions</option><option>Other data</option></select></label>}
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}} role="radiogroup" aria-label="Where to">
          {radio('new',mode,setMode,v==='investigation'?'Start a new investigation':'Create analysis',null)}
          {mode==='new' && <input aria-label="Name" value={name} onChange={e=>setName(e.target.value)} style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)',marginLeft:'var(--space-6)'}}/>}
          {existing.length>0 && radio('add',mode,setMode,v==='investigation'?'Add to an existing investigation':'Add to existing analysis',null)}
          {mode==='add' && <select aria-label="Which one" value={pick} onChange={e=>setPick(e.target.value)} style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',marginLeft:'var(--space-6)',background:'#fff'}}>
            {existing.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>}
        </div>
        <div className="eyebrow" style={{marginTop:'var(--space-1)'}}>Keep these records</div>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}} role="radiogroup" aria-label="Snapshot or linked">
          {radio('snapshot',link,setLink,'As a snapshot','The same '+n.toLocaleString()+' records every time it is opened, so the analysis can be reproduced.')}
          {ctx.q && radio('linked',link,setLink,'Linked to the saved search','New records that match “'+ctx.q+'” are added for you to review as they arrive.')}
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)',padding:'var(--space-3) var(--space-5) var(--space-5)',borderTop:'1px solid var(--border)'}}>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={go}>{v==='investigation'?'Add and open':mode==='new'?'Create and open':'Add and open'}</button>
      </div>
    </Dialog>
  );
}

// ---------- the prototype variant switch ----------
function SdVariantSwitch(){
  useSdTick();
  const [open,setOpen]=React.useState(false);
  const v=sdVariant(), cur=SD_VARIANTS.find(x=>x.id===v);
  return (
    <div style={{position:'fixed',left:16,bottom:16,zIndex:400,display:'flex',flexDirection:'column',alignItems:'flex-start',gap:'var(--space-2)'}}>
      {open && <div className="pop" role="radiogroup" aria-label="Structured data prototype variant" style={{width:330,background:'#fff',border:'1px solid var(--border)',borderRadius:14,boxShadow:'var(--shadow-lg)',padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
        <div className="eyebrow" style={{padding:'0 var(--space-1)'}}>Structured data prototype</div>
        {SD_VARIANTS.map(x=>(
          <label key={x.id} style={{display:'flex',gap:'var(--space-2-5)',padding:'var(--space-2) var(--space-2-5)',borderRadius:9,cursor:'pointer',background:x.id===v?'var(--accent-subtle)':'transparent'}}>
            <input type="radio" name="sd-variant" checked={x.id===v} onChange={()=>{ setSdVariant(x.id); window.__flash&&window.__flash('Prototype: '+x.label); }} style={{accentColor:'var(--accent)',marginTop:3}}/>
            <span style={{display:'flex',flexDirection:'column',gap:2,fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>{x.label}</b><span className="muted" style={{fontSize:'var(--text-xs)',lineHeight:1.4}}>{x.sub}</span></span>
          </label>))}
        {v==='analyze' && <div style={{margin:'0 var(--space-1)',padding:'var(--space-2) var(--space-2-5)',borderRadius:9,border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
          <span className="eyebrow">Search everything lives in</span>
          {[['page','An AI Search page','Reached from the dashboard, Explore and Analyze'],['hero','The dashboard hero','The first thing you see when you open IMIN']].map(([id,l,sub])=>(
            <label key={id} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)',cursor:'pointer'}}><input type="radio" name="sd-ask" checked={sdAskMode()===id} onChange={()=>{ setSdAskMode(id); sdAskGo(); }} style={{accentColor:'var(--accent)',marginTop:3}}/>
              <span><b style={{fontWeight:'var(--weight-semibold)'}}>{l}</b><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{sub}</span></span></label>))}
        </div>}
        <div className="muted" style={{fontSize:'var(--text-xs)',padding:'var(--space-1)'}}>Try it: search <button className="linkish" style={{border:0,background:'transparent',padding:0,font:'inherit',cursor:'pointer'}} onClick={()=>{ setOpen(false); window.__runSearch&&window.__runSearch(SD_SUBJECT.number); }}>{SD_SUBJECT.number}</button> or <button className="linkish" style={{border:0,background:'transparent',padding:0,font:'inherit',cursor:'pointer'}} onClick={()=>{ setOpen(false); window.__runSearch&&window.__runSearch('Limassol'); }}>Limassol</button>, or open Explore › Datasets.</div>
      </div>}
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{height:32,padding:'0 var(--space-3)',display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',borderRadius:16,border:'1px solid #D9D3F3',background:'var(--purple-subtle)',color:'var(--purple)',fontFamily:'inherit',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',cursor:'pointer',boxShadow:'var(--shadow-md)'}}>
        <Icon name="beaker" size={13} sw={1.9}/>Structured data: {cur.label}<Icon name={open?'chevron_down':'chevron_up'} size={12}/></button>
    </div>
  );
}

Object.assign(window, { SdRecords, SdTable, SdDetail, SdFilters, SdSummary, SdAllGrouped, SdDatasetRows, SdDatasetCard, DatasetsGrid, DatasetPage, SdAnalyzeDialog, SdVariantSwitch,
  sdResultTabs, SdResultBody, sdOpenDataset, sdAnalyze, sdAnalyzeLabel, sdApply, sdEmptyF, sdCount, sdTop });
