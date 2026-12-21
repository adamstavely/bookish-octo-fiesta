// sd_workspaces.jsx — the deeper experience. One shared analysis foundation (scope, records, leads vs findings,
// annotations, review assignment, source tracing) with three ways to organize it:
//   Data Analysis (one workspace, templates) · Communications / Financial Analysis (domain) · Investigations.

const SD_WS = {
  dataanalysis:   {name:'Data Analysis', icon:'table-search', color:'var(--purple)', tint:'var(--purple-subtle)', desc:'Analyze calls, transactions and other structured data'},
  comms:          {name:'Communications Analysis', icon:'phone-in-talk', color:'var(--accent)', tint:'var(--accent-subtle)', desc:'Contacts, patterns and locations in call and message records'},
  finance:        {name:'Financial Analysis', icon:'bank', color:'var(--brand-gold)', tint:'var(--warning-subtle)', desc:'Flows, counterparties and recurring payments in transactions'},
  investigations: {name:'Investigations', icon:'briefcase-search', color:'var(--primary)', tint:'var(--primary-tint)', desc:'Bring calls, transactions, documents and findings together'},
};
// add them to the Workspaces menu; which appear depends on the prototype variant
Object.entries(SD_WS).forEach(([id,w])=>{ if(!WORKSPACES.some(x=>x.id===id)) WORKSPACES.push({id, ...w, active:0, today:0}); });

// ---------- views each organization offers ----------
const SD_VIEWS = {
  comms:   [['records','Records','table'],['contacts','Contacts','users'],['activity','Activity','chart'],['relationships','Relationships','graph-outline'],['locations','Locations','map']],
  finance: [['records','Transactions','table'],['flows','Inflows & outflows','swap-horizontal'],['activity','Activity & recurring','chart'],['counterparties','Counterparties','users'],['currencies','Currencies','cash-multiple']],
  // the generic workspace: same engine, neutral names
  'tpl:Calls':        [['records','Table','table'],['contacts','Group by','layers'],['activity','Timeline','chart'],['relationships','Network','graph-outline'],['locations','Map','map']],
  'tpl:Transactions': [['records','Table','table'],['counterparties','Group by','layers'],['activity','Timeline','chart'],['flows','In / out','swap-horizontal'],['currencies','Currencies','cash-multiple']],
  'tpl:Other data':   [['records','Table','table'],['activity','Timeline','chart']],
};

// ---------- leads: patterns the system notices; they stay leads until an analyst reviews them ----------
function sdLeads(kind, recs){
  const out=[];
  if(kind==='calls'){
    const night=recs.filter(c=>c.other==='+357 96 555 018' && [22,23,0,1].includes(new Date(c.t).getUTCHours()));
    if(night.length) out.push({id:'L1', title:'Late-night calls with +357 96 555 018', detail:night.length+' calls or messages between 22:00 and 02:00. Other contacts are rarely reached at that hour.', ids:night.map(c=>c.id)});
    const gva=recs.filter(c=>c.cell==='GVA-0117');
    if(gva.length) out.push({id:'L2', title:'Handset seen at Geneva Airport', detail:gva.length+' records through cell GVA-0117, near Banque Léman.', ids:gva.map(c=>c.id)});
    const lca=recs.filter(c=>c.cell==='LCA-0044');
    if(lca.length) out.push({id:'L3', title:'Handset seen in Larnaca, Cyprus', detail:lca.length+' records through cell LCA-0044.', ids:lca.map(c=>c.id)});
  } else {
    const st=recs.filter(t=>t.eur>=9000 && t.eur<10000);
    if(st.length) out.push({id:'L1', title:'Transfers just under €10,000', detail:st.length+' payments between €9,000 and €9,999, below the reporting line.', ids:st.map(t=>t.id)});
    const off=recs.filter(t=>/Limassol|Vasquez|Léman/.test(t.cp) && t.eur>=50000);
    if(off.length) out.push({id:'L2', title:'Large payments to offshore accounts', detail:off.length+' payments of €50,000 or more to Cyprus, UAE or Swiss accounts.', ids:off.map(t=>t.id)});
    const ky=recs.filter(t=>t.cp==='Kyrenia Marine Ltd');
    if(ky.length>3) out.push({id:'L3', title:'Recurring payments to Kyrenia Marine Ltd', detail:ky.length+' payments at a steady rhythm. Check what they are for.', ids:ky.map(t=>t.id)});
  }
  return out;
}

// ---------- entry ----------
function SdWorkspace({ws, setPage}){
  useSdTick();
  const open = window.__sdOpen && window.__sdOpen.ws===ws ? window.__sdOpen.id : null;
  const back = ()=>{ window.__sdOpen=null; sdEmit(); };
  if(ws==='investigations'){
    const inv = SD_STORE.investigations.find(i=>i.id===open);
    return inv ? <SdInvestigation inv={inv} setPage={setPage} back={back}/> : <SdWsLanding ws={ws} setPage={setPage}/>;
  }
  const a = SD_STORE.analyses.find(x=>x.id===open);
  return a ? <SdAnalysis key={a.id} a={a} ws={ws} setPage={setPage} back={back}/> : <SdWsLanding ws={ws} setPage={setPage}/>;
}

function SdWsLanding({ws, setPage}){
  const W=SD_WS[ws];
  const items = ws==='investigations' ? SD_STORE.investigations : SD_STORE.analyses.filter(a=>ws==='dataanalysis' || a.ws===ws);
  const kinds = ws==='comms'?['calls']:ws==='finance'?['transactions']:['calls','transactions'];
  const openIt=id=>{ window.__sdOpen={ws,id}; sdEmit(); };
  return (
    <div className="rise">
      <PageHeader crumbs={[{label:ws==='investigations'?'Investigations':'Analyses'}]} title={W.name} setPage={setPage}
        action={<button className="btn btn-primary" onClick={()=>{ setPage('explore'); window.__flash&&window.__flash('Find records in Explore, then choose '+(ws==='investigations'?'Add to investigation':'Analyze')); }}><Icon name="search" size={15}/>Start from Explore</button>}/>
      <div className="page" style={{paddingTop:'var(--space-6)',paddingBottom:'var(--space-8)',display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}><SectionHead title={ws==='investigations'?'Investigations':'Analyses'} sub={W.desc} icon={W.icon}/></div>
          {items.map((a,i)=>(
            <button key={a.id} onClick={()=>openIt(a.id)} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',width:'100%',padding:'var(--space-3-5) var(--space-5)',border:0,borderTop:i?'1px solid var(--border)':0,background:'#fff',cursor:'pointer',fontFamily:'inherit',textAlign:'left'}}>
              <span style={{width:34,height:34,borderRadius:9,background:W.tint,color:W.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={ws==='investigations'?'briefcase-search':SD_KIND[a.kind].icon} size={17}/></span>
              <span style={{flex:1,minWidth:0}}>
                <span style={{display:'block',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.name}</span>
                <span className="muted" style={{fontSize:'var(--text-xs)'}}>{ws==='investigations' ? (a.items.length+' sets of evidence · '+(a.members.length+1)+' people') : ((a.total||a.ids.length).toLocaleString()+' '+SD_KIND[a.kind].label.toLowerCase()+' · '+a.datasets.length+' dataset'+(a.datasets.length===1?'':'s')+(a.linked?' · linked to a saved search':' · snapshot'))}</span>
              </span>
              <Avatar id={a.owner} size={24}/>
              <span className="muted" style={{fontSize:'var(--text-xs)',width:90,textAlign:'right'}}>{a.updated}</span>
              <Icon name="chevron_right" size={16} style={{color:'var(--muted-foreground)'}}/>
            </button>))}
          {!items.length && <EmptyState icon={W.icon} title="Nothing here yet">Search or browse in Explore, then choose Analyze.</EmptyState>}
        </div>
        {ws!=='investigations' && <div className="card card-pad">
          <SectionHead title="Datasets" sub="Shared with every analysis workspace" icon="database"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-3)'}}>
            {SD_DATASETS.filter(d=>kinds.includes(d.kind)).map(d=>(
              <div key={d.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',fontSize:'var(--text-sm)'}}>
                <Icon name="database" size={15} style={{color:SD_KIND[d.kind].color}}/><span style={{flex:1,color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{d.name}</span>
                <span className="muted">{d.total.toLocaleString()} records · {sdDsRange(d)}</span>
                <button className="btn btn-ghost" onClick={()=>sdOpenDataset(d.id)}>Preview</button>
              </div>))}
          </div>
        </div>}
      </div>
    </div>
  );
}

// ---------- one analysis ----------
function SdAnalysis({a, ws, setPage, back}){
  useSdTick();
  const W=SD_WS[ws], kind=a.kind;
  const viewsKey = ws==='dataanalysis' ? 'tpl:'+(a.template||(kind==='calls'?'Calls':'Transactions')) : ws;
  const views = SD_VIEWS[viewsKey];
  const [view,setView]=React.useState('records');
  const recs = React.useMemo(()=>sdRecords(kind, a.ids),[a.id, a.ids.length]);
  const [sel,setSel]=React.useState([]);
  const [openId,setOpenId]=React.useState(null);
  const [focus,setFocus]=React.useState(null);      // a contact or counterparty picked in a view
  const [saving,setSaving]=React.useState(null);    // {ids, title}
  const leads = React.useMemo(()=>sdLeads(kind, recs),[recs]);
  const [leadState,setLeadState]=React.useState({}); // id → 'dismissed' | 'finding'
  const findings = SD_STORE.findings.filter(f=>f.analysis===a.id);
  const shown = focus ? recs.filter(r=>(kind==='calls'?r.other:r.cp)===focus) : recs;
  const rec = recs.find(r=>r.id===openId);
  const uni = sdVariant()==='unified';
  return (
    <div>
      <PageHeader title={uni?(a.fromInv?'Investigation':'Content Explorer'):sdVariant()==='analyze'?'Analyze':W.name} setPage={setPage} wide
        crumbs={uni ? (a.fromInv ? [{label:'Investigation',page:'investigation'},{label:a.name}] : [{label:'Search',page:'explore'},...(a.q?[{label:'Results for “'+a.q+'”',onClick:()=>window.__runSearch&&window.__runSearch(a.q)}]:[]),{label:a.name}])
          : sdVariant()==='analyze'?[{label:'Analyze',page:'analyze'},{label:a.name}]:[{label:'Analyses',onClick:back},{label:a.name}]}
        action={<React.Fragment>
          {sdInvGlobal() && !a.fromInv && <button className="btn btn-secondary" onClick={()=>sdInvAddRecords(kind, sel.length?sel:shown.map(r=>r.id), a.q, sel.length?'selected':'all')}><Icon name="briefcase-search" size={14}/>Add to investigation</button>}
          {!uni && <select aria-label="Review assigned to" defaultValue="" onChange={e=>e.target.value&&window.__flash&&window.__flash('Review assigned to '+PEOPLE[e.target.value].name)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>
            <option value="">Assign review…</option>{['lena','priya','maya','diego'].map(p=><option key={p} value={p}>{PEOPLE[p].name}</option>)}</select>}
          {!sdInvGlobal() && <button className="btn btn-primary" onClick={()=>setSaving({ids:sel.length?sel:shown.map(r=>r.id), title:''})}><Icon name="flag" size={15}/>Save finding</button>}
        </React.Fragment>}/>
      {/* scope: what this analysis is made of, and where it came from */}
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-5)',background:'#fff',borderBottom:'1px solid var(--border)',flexWrap:'wrap',fontSize:'var(--text-sm)'}}>
        <span className="pill" style={{background:W.tint,color:W.color}}><Icon name={SD_KIND[kind].icon} size={13}/>{(a.total||recs.length).toLocaleString()} {SD_KIND[kind].label.toLowerCase()}</span>
        {uni && !a.fromInv ? <span className="chip" style={{borderStyle:'dashed'}}>A view, not saved · add to an investigation to keep it</span>
          : <span className="chip">{a.linked?'Linked to saved search':'Snapshot'}{a.fromInv?' · in this investigation':''}</span>}
        {a.datasets.map(d=><button key={d} className="chip" onClick={()=>sdOpenDataset(d)} style={{cursor:'pointer'}}><Icon name="database" size={12}/>{SD_DS[d].name}</button>)}
        {(a.filters||[]).map(x=><span key={x} className="chip">{x}</span>)}
        {ws==='dataanalysis' && <span className="chip">Template: {a.template||'Calls'}</span>}
        {sdInvGlobal() && <span className="chip">Lens: {W.name.replace(' Analysis','')}</span>}
        <span style={{flex:1}}></span>
        {a.q && !a.fromInv && <button className="btn btn-ghost" onClick={()=>sdVariant()==='analyze'?sdRunAnalyze(a.q):window.__runSearch&&window.__runSearch(a.q)}><Icon name="arrow_left" size={14}/>Back to {sdVariant()==='analyze'?'records':'Explore'}: “{a.q}”</button>}
      </div>
      <div className="seg-host" style={{height:45,padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff'}}>
        <SegControl variant="underline" tabs label="Views" value={view} onChange={v=>{ setView(v); setOpenId(null); }} options={views.map(([id,l,ic])=>[id,l,ic])}/>
      </div>
      <div style={{display:'flex',height:'calc(100vh - var(--app-top) - 62px - 45px - 49px)',minHeight:480}}>
        <section style={{flex:1,minWidth:0,overflowY:'auto',padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)',background:'rgba(248,250,252,.6)'}}>
          {focus && <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-3)',borderRadius:10,background:'var(--accent-subtle)',fontSize:'var(--text-sm)',color:'var(--primary)',flexWrap:'wrap'}}>
            <Icon name="filter" size={14}/>Showing {shown.length.toLocaleString()} records with <b>{focus}</b>
            <span style={{flex:1}}></span>
            <button className="btn btn-secondary" onClick={()=>window.__runSearch&&window.__runSearch(focus)}><Icon name="search" size={14}/>Find related messages and documents in Explore</button>
            <button className="btn btn-ghost" onClick={()=>setFocus(null)}>Clear</button>
          </div>}
          {view==='records' && <React.Fragment>
            {sel.length>0 && <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><b>{sel.length} selected</b><button className="btn btn-ghost" onClick={()=>setSel([])}>Clear</button><span style={{flex:1}}></span><button className="btn btn-primary" onClick={()=>setSaving({ids:sel,title:''})}><Icon name="flag" size={14}/>Save finding from {sel.length}</button></div>}
            <SdTable kind={kind} list={shown} sel={sel} setSel={setSel} openId={openId} onOpen={setOpenId} limit={150}/>
          </React.Fragment>}
          {view==='contacts' && <SdContacts recs={recs} focus={focus} setFocus={setFocus}/>}
          {view==='activity' && (kind==='calls' ? <SdCallActivity recs={shown}/> : <SdTxActivity recs={shown}/>)}
          {view==='relationships' && <SdNetwork recs={recs} focus={focus} setFocus={setFocus}/>}
          {view==='locations' && <SdLocations recs={shown}/>}
          {view==='flows' && <SdFlows recs={shown}/>}
          {view==='counterparties' && <SdCounterparties recs={recs} focus={focus} setFocus={setFocus}/>}
          {view==='currencies' && <SdCurrencies recs={shown}/>}
        </section>
        {rec ? <SdDetail kind={kind} rec={rec} onClose={()=>setOpenId(null)}/> :
        <SdLeadsPanel kind={kind} leads={leads} leadState={leadState} setLeadState={setLeadState} findings={findings}
          onReview={l=>{ if(sdInvGlobal()){ sdInvAdd({kind:'records', rkind:kind, title:l.title, source:uni?'Lens · '+a.name:'Analyze · lead from “'+a.name+'”', t:Math.min(...sdRecords(kind,l.ids).map(r=>r.t)), state:'lead', pattern:true, preview:l.detail, ids:l.ids}); setLeadState(s=>({...s,[l.id]:'sent'})); }
            else setSaving({ids:l.ids, title:l.title, lead:l.id}); }}/>}
      </div>
      {saving && <SdFindingDialog a={a} kind={kind} init={saving} onClose={()=>setSaving(null)}
        onSave={f=>{ SD_STORE.findings.unshift({...f, id:'F-'+(40+SD_STORE.findings.length), analysis:a.id, by:'tyler', at:'Just now'}); a.findings=(a.findings||0)+1;
          if(saving.lead) setLeadState(s=>({...s,[saving.lead]:'finding'})); setSaving(null); setSel([]); sdEmit(); window.__flash&&window.__flash('Finding saved with '+f.ids.length+' supporting records'); }}/>}
    </div>
  );
}

function SdLeadsPanel({kind, leads, leadState, setLeadState, findings, onReview}){
  const [note,setNote]=React.useState('');
  const [notes,setNotes]=React.useState([kind==='calls'
    ? {by:'lena', at:'2 days ago', text:'Carrier says June cell sites for LYO-05xx were re-numbered on 10 June.'}
    : {by:'priya', at:'2 days ago', text:'The bank confirmed the AED amounts were converted on the value date, not the posting date.'}]);
  return (
    <aside aria-label="Leads and findings" style={{width:340,flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',overflowY:'auto',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
      <div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><h2 className="card-title" style={{margin:0}}>Leads</h2><span className="muted" style={{fontSize:'var(--text-xs)'}}>Patterns to review. Not findings yet.</span></div>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
          {leads.filter(l=>!leadState[l.id]).map(l=>(
            <div key={l.id} style={{padding:'var(--space-3)',borderRadius:10,border:'1px dashed var(--border-strong)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',fontSize:'var(--text-sm)'}}>
              <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><span className="pill pill--sm" style={{background:'var(--warning-subtle)',color:'var(--warning-foreground)'}}>Lead · not reviewed</span></span>
              <b style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{l.title}</b>
              <span className="muted">{l.detail}</span>
              <span style={{display:'flex',flexWrap:'wrap',gap:'var(--space-2)',marginTop:'var(--space-1)'}}>
                <button className="btn btn-secondary" onClick={()=>onReview(l)}>{sdInvGlobal()?'Add to investigation as a lead':'Review and save as finding'}</button>
                <button className="btn btn-ghost" onClick={()=>setLeadState(s=>({...s,[l.id]:'dismissed'}))}>Dismiss</button>
              </span>
            </div>))}
          {!leads.filter(l=>!leadState[l.id]).length && <span className="muted" style={{fontSize:'var(--text-sm)'}}>No open leads.</span>}
        </div>
      </div>
      <div>
        <h2 className="card-title" style={{margin:0}}>Findings</h2>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
          {findings.map(f=>(
            <div key={f.id} style={{padding:'var(--space-3)',borderRadius:10,background:'var(--success-subtle)',border:'1px solid #BBF7D0',display:'flex',flexDirection:'column',gap:'var(--space-1)',fontSize:'var(--text-sm)'}}>
              <b style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{f.title}</b>
              {f.note && <span style={{color:'var(--secondary-foreground)'}}>{f.note}</span>}
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>{f.ids.length} supporting records · {f.sources} · {f.at}</span>
            </div>))}
          {!findings.length && <span className="muted" style={{fontSize:'var(--text-sm)'}}>{sdInvGlobal()?'Findings are made in the investigation, when you review a lead.':'A finding keeps its supporting records and where each one came from.'}</span>}
        </div>
      </div>
      <div>
        <h2 className="card-title" style={{margin:0}}>Notes</h2>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
          {notes.map((n,i)=><div key={i} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><Avatar id={n.by} size={22}/><span><span className="muted" style={{fontSize:'var(--text-xs)'}}>{PEOPLE[n.by].name} · {n.at}</span><br/>{n.text}</span></div>)}
          <textarea aria-label="Add a note" value={note} onChange={e=>setNote(e.target.value)} placeholder="Add a note for the team…" rows={2} style={{borderRadius:8,border:'1px solid var(--border-strong)',padding:'var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',resize:'vertical'}}/>
          <button className="btn btn-secondary" disabled={!note.trim()} onClick={()=>{ setNotes(n=>[...n,{by:'tyler',at:'Just now',text:note.trim()}]); setNote(''); }} style={{alignSelf:'flex-end'}}>Add note</button>
        </div>
      </div>
    </aside>
  );
}

function SdFindingDialog({a, kind, init, onClose, onSave}){
  const recs=sdRecords(kind, init.ids);
  const [title,setTitle]=React.useState(init.title||'');
  const [note,setNote]=React.useState('');
  const dsN=new Set(recs.map(r=>r.ds));
  const sources=[...dsN].map(d=>SD_DS[d].fileName).join(', ');
  return (
    <Dialog onClose={onClose} size={560} label="Save finding">
      <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>Save finding</h2>
        <label className="field-label" htmlFor="sd-f-title">What did you find?</label>
        <input id="sd-f-title" data-autofocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="One sentence a reviewer can check" style={{height:36,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
        <label className="field-label" htmlFor="sd-f-note">Why it matters (optional)</label>
        <textarea id="sd-f-note" value={note} onChange={e=>setNote(e.target.value)} rows={3} style={{borderRadius:8,border:'1px solid var(--border-strong)',padding:'var(--space-2) var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
        <div style={{padding:'var(--space-3)',borderRadius:10,background:'var(--background)',border:'1px solid var(--border)',fontSize:'var(--text-sm)',display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
          <div className="eyebrow">Kept with the finding</div>
          <span><b>{recs.length.toLocaleString()} supporting records</b> {recs.length?'· '+sdRange(recs):''}</span>
          <span className="muted">Source references: {sources}, each with its row number</span>
          {(a.filters||[]).length>0 && <span className="muted">Filters: {a.filters.join(' · ')}</span>}
          {kind==='transactions' && <span className="muted">Currency: original amounts kept; EUR equivalents at the ECB rate on each value date</span>}
          {recs.slice(0,3).map(r=><span key={r.id} className="muted" style={{fontSize:'var(--text-xs)'}}>• {kind==='calls'?sdWhen(r.t)+' · '+r.other:sdDate(r.t)+' · '+r.cp+' · '+sdMoney(r.amt,r.ccy)} — {SD_DS[r.ds].fileName} row {r.row.toLocaleString()}</span>)}
          {recs.length>3 && <span className="muted" style={{fontSize:'var(--text-xs)'}}>and {recs.length-3} more</span>}
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)',padding:'var(--space-3) var(--space-5) var(--space-5)',borderTop:'1px solid var(--border)'}}>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!title.trim()} onClick={()=>onSave({title:title.trim(), note:note.trim(), ids:init.ids, sources:dsN.size+' source'+(dsN.size===1?'':'s')})}>Save finding</button>
      </div>
    </Dialog>
  );
}

// ---------- communications views ----------
function SdContacts({recs, focus, setFocus}){
  const g={}; recs.forEach(c=>{ const x=g[c.other]||(g[c.other]={n:c.other, who:c.who, calls:0, sms:0, dur:0, night:0, first:c.t, last:c.t}); x[c.type==='SMS'?'sms':'calls']++; x.dur+=c.dur; if([22,23,0,1].includes(new Date(c.t).getUTCHours())) x.night++; x.first=Math.min(x.first,c.t); x.last=Math.max(x.last,c.t); });
  const rows=Object.values(g).sort((a,b)=>(b.calls+b.sms)-(a.calls+a.sms));
  const max=Math.max(...rows.map(r=>r.calls+r.sms));
  return (
    <div className="card" style={{padding:0,overflow:'auto'}}>
      <table style={{width:'100%',borderCollapse:'separate',borderSpacing:0,fontSize:'var(--text-sm)',fontVariantNumeric:'tabular-nums'}}>
        <thead><tr>{['Number','Known as','Contact','Calls','SMS','Talk time','Late night','First','Last'].map(h=><th key={h} scope="col" style={{textAlign:['Calls','SMS','Talk time','Late night'].includes(h)?'right':'left',fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)',fontSize:'var(--text-xs)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',background:'var(--background)',whiteSpace:'nowrap'}}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r=>{ const on=focus===r.n; const td={padding:'var(--space-2-5) var(--space-3)',borderBottom:'1px solid var(--border)',color:'var(--secondary-foreground)',whiteSpace:'nowrap'}; return (
          <tr key={r.n} onClick={()=>setFocus(on?null:r.n)} style={{cursor:'pointer',background:on?'var(--accent-subtle)':'#fff'}}>
            <td style={{...td,color:'var(--foreground)',fontWeight:'var(--weight-semibold)'}}>{r.n}</td><td style={td}>{r.who}</td>
            <td style={td}><span style={{display:'block',width:120,height:6,borderRadius:3,background:'var(--secondary)'}}><span style={{display:'block',height:6,borderRadius:3,width:((r.calls+r.sms)/max*100)+'%',background:'var(--accent)'}}></span></span></td>
            <td style={{...td,textAlign:'right'}}>{r.calls}</td><td style={{...td,textAlign:'right'}}>{r.sms}</td><td style={{...td,textAlign:'right'}}>{sdHours(r.dur)}</td>
            <td style={{...td,textAlign:'right',color:r.night/(r.calls+r.sms)>.3?'var(--destructive-hover)':td.color,fontWeight:r.night/(r.calls+r.sms)>.3?600:400}}>{r.night}</td>
            <td style={td}>{sdShortDate(r.first)}</td><td style={td}>{sdShortDate(r.last)}</td>
          </tr>); })}</tbody>
      </table>
    </div>
  );
}
function SdCallActivity({recs}){
  const byDay={}; recs.forEach(c=>{ const k=Math.floor(c.t/864e5); byDay[k]=(byDay[k]||0)+1; });
  const ks=Object.keys(byDay).map(Number).sort((a,b)=>a-b);
  const lo=ks[0], hi=ks[ks.length-1]; const days=[]; for(let k=lo;k<=hi;k++) days.push(byDay[k]||0);
  const max=Math.max(1,...days);
  const hm=Array.from({length:7},()=>Array(12).fill(0)); recs.forEach(c=>{ const d=new Date(c.t); hm[(d.getUTCDay()+6)%7][Math.floor(d.getUTCHours()/2)]++; });
  const hmax=Math.max(1,...hm.flat());
  return (
    <React.Fragment>
      <div className="card card-pad">
        <SectionHead title="Activity over time" sub={recs.length.toLocaleString()+' records · '+sdRange(recs)} icon="chart"/>
        <div role="img" aria-label="Records per day" style={{display:'flex',alignItems:'flex-end',gap:1,height:120,marginTop:'var(--space-3)'}}>{days.map((v,i)=><span key={i} style={{flex:1,height:Math.max(1,v/max*120),background:'var(--accent)',borderRadius:'2px 2px 0 0',opacity:.85}}></span>)}</div>
        <div className="muted" style={{display:'flex',justifyContent:'space-between',fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}><span>{sdDate(lo*864e5)}</span><span>{sdDate(hi*864e5)}</span></div>
      </div>
      <div className="card card-pad">
        <SectionHead title="Time of day" sub="Two-hour blocks, by weekday" icon="clock"/>
        <div role="img" aria-label="Records by weekday and time of day" style={{display:'grid',gridTemplateColumns:'40px repeat(12,minmax(0,1fr))',gap:3,marginTop:'var(--space-3)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
          <span></span>{Array.from({length:12},(_,i)=><span key={i} style={{textAlign:'center'}}>{String(i*2).padStart(2,'0')}</span>)}
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,di)=><React.Fragment key={d}><span>{d}</span>{hm[di].map((v,i)=><span key={i} title={d+' '+String(i*2).padStart(2,'0')+':00 · '+v} style={{height:22,borderRadius:4,background:v?'rgba(0,115,230,'+(0.12+0.88*v/hmax)+')':'var(--secondary)'}}></span>)}</React.Fragment>)}
        </div>
      </div>
    </React.Fragment>
  );
}
function SdNetwork({recs, focus, setFocus}){
  const g={}; recs.forEach(c=>{ g[c.other]=g[c.other]||{n:c.other, who:c.who, k:0}; g[c.other].k++; });
  const top=Object.values(g).sort((a,b)=>b.k-a.k).slice(0,10);
  const max=Math.max(...top.map(t=>t.k)); const cx=400, cy=210, R=165;
  return (
    <div className="card card-pad">
      <SectionHead title="Who talks to whom" sub="Line weight is the number of records. Click a contact to focus on it." icon="graph-outline"/>
      <svg viewBox="0 0 800 430" style={{width:'100%',height:'auto',marginTop:'var(--space-2)'}} role="img" aria-label="Contact network around the subject's number">
        {top.map((t,i)=>{ const a=i/top.length*Math.PI*2-Math.PI/2, x=cx+R*Math.cos(a)*1.45, y=cy+R*Math.sin(a); return <line key={t.n} x1={cx} y1={cy} x2={x} y2={y} stroke={focus===t.n?'var(--accent)':'var(--border-strong)'} strokeWidth={1+t.k/max*9} strokeLinecap="round"/>; })}
        {top.map((t,i)=>{ const a=i/top.length*Math.PI*2-Math.PI/2, x=cx+R*Math.cos(a)*1.45, y=cy+R*Math.sin(a), on=focus===t.n; return (
          <g key={t.n} onClick={()=>setFocus(on?null:t.n)} style={{cursor:'pointer'}}>
            <circle cx={x} cy={y} r={8+t.k/max*12} fill={on?'var(--accent)':t.n==='+357 96 555 018'?'var(--brand-gold)':'#CBD5E1'}/>
            <text x={x} y={y+(y>cy?34:-26)} textAnchor="middle" fontSize="12" fill="var(--foreground)" fontWeight="600">{t.n}</text>
            <text x={x} y={y+(y>cy?48:-12)} textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">{t.who}</text>
          </g>); })}
        <circle cx={cx} cy={cy} r="30" fill="var(--primary)"/><text x={cx} y={cy+5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">MD</text>
        <text x={cx} y={cy+50} textAnchor="middle" fontSize="12" fill="var(--foreground)" fontWeight="600">{SD_SUBJECT.number}</text>
      </svg>
    </div>
  );
}
function SdLocations({recs}){
  const by=sdCount(recs.filter(c=>c.cell),'cell'); const max=Math.max(1,...Object.values(by));
  const noCell=recs.filter(c=>!c.cell).length;
  return (
    <div style={{display:'flex',gap:'var(--space-4)',flexWrap:'wrap'}}>
      <div className="card card-pad" style={{flex:'2 1 420px'}}>
        <SectionHead title="Where the handset connected" sub="Cell sites from the carrier records" icon="map"/>
        <div role="img" aria-label="Cell sites on a schematic map of Europe" style={{position:'relative',height:300,marginTop:'var(--space-3)',borderRadius:10,background:'linear-gradient(180deg,#EEF4FB,#F8FAFC)',border:'1px solid var(--border)',overflow:'hidden'}}>
          {SD_CELLS.filter(c=>by[c.id]).map(c=><span key={c.id} title={c.name+' · '+by[c.id]} style={{position:'absolute',left:(c.x*100)+'%',top:(c.y*100)+'%',width:10+by[c.id]/max*30,height:10+by[c.id]/max*30,transform:'translate(-50%,-50%)',borderRadius:'50%',background:'rgba(0,115,230,.25)',border:'2px solid var(--accent)'}}></span>)}
          {SD_CELLS.filter(c=>by[c.id]).map(c=><span key={c.id+'l'} style={{position:'absolute',left:'calc('+(c.x*100)+'% + 14px)',top:'calc('+(c.y*100)+'% - 8px)',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',whiteSpace:'nowrap'}}>{c.name}</span>)}
        </div>
      </div>
      <div className="card card-pad" style={{flex:'1 1 260px'}}>
        <SectionHead title="Cell sites" icon="pin_loc"/>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-3)',fontSize:'var(--text-sm)'}}>
          {Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([id,n])=><span key={id} style={{display:'flex',gap:'var(--space-2)'}}><span style={{fontFamily:'ui-monospace,Menlo,monospace'}}>{id}</span><span className="muted" style={{flex:1}}>{(SD_CELLS.find(c=>c.id===id)||{}).name}</span><span style={{fontVariantNumeric:'tabular-nums'}}>{n}</span></span>)}
          {noCell>0 && <span className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{noCell} records have no location (handset logs carry none).</span>}
        </div>
      </div>
    </div>
  );
}

// ---------- financial views ----------
function sdByMonth(recs, fn){ const m=Array(6).fill(0); recs.forEach(t=>{ const i=new Date(t.t).getUTCMonth(); if(i<6) m[i]+=fn(t); }); return m; }
function SdFlows({recs}){
  const inn=sdByMonth(recs,t=>t.dir==='In'?t.eur:0), out=sdByMonth(recs,t=>t.dir==='Out'?t.eur:0);
  const net=inn.reduce((a,b)=>a+b,0)-out.reduce((a,b)=>a+b,0);
  const max=Math.max(...inn,...out);
  return (
    <React.Fragment>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'var(--space-3)'}}>
        <StatCard icon="arrow_down" label="Money in (EUR)" value={sdEur(inn.reduce((a,b)=>a+b,0))} color="var(--success)"/>
        <StatCard icon="arrow_up" label="Money out (EUR)" value={sdEur(out.reduce((a,b)=>a+b,0))} color="var(--destructive)"/>
        <StatCard icon="scale-balance" label="Net for these transactions" value={(net<0?'−':'+')+sdEur(Math.abs(net))} color="var(--primary)"/>
      </div>
      <div className="card card-pad">
        <SectionHead title="In and out by month" sub="EUR equivalents" icon="swap-horizontal"/>
        <div role="img" aria-label="Money in and out by month" style={{display:'flex',alignItems:'flex-end',gap:'var(--space-4)',height:180,marginTop:'var(--space-3)'}}>
          {inn.map((v,i)=><div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:'var(--space-1)'}}>
            <div style={{display:'flex',alignItems:'flex-end',gap:4,height:150}}><span title={'In '+sdEur(v)} style={{width:22,height:Math.max(2,v/max*150),background:'var(--success)',borderRadius:'4px 4px 0 0'}}></span><span title={'Out '+sdEur(out[i])} style={{width:22,height:Math.max(2,out[i]/max*150),background:'var(--destructive)',opacity:.8,borderRadius:'4px 4px 0 0'}}></span></div>
            <span className="muted" style={{fontSize:'var(--text-xs)'}}>{SD_MON[i]}</span></div>)}
        </div>
        <div style={{display:'flex',gap:'var(--space-4)',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',marginTop:'var(--space-2)'}}><span><span style={{display:'inline-block',width:10,height:10,borderRadius:2,background:'var(--success)',marginRight:6}}></span>In</span><span><span style={{display:'inline-block',width:10,height:10,borderRadius:2,background:'var(--destructive)',opacity:.8,marginRight:6}}></span>Out</span></div>
      </div>
    </React.Fragment>
  );
}
function SdTxActivity({recs}){
  const n=sdByMonth(recs,()=>1);
  const g={}; recs.forEach(t=>{ (g[t.cp]=g[t.cp]||[]).push(t); });
  const recurring=Object.entries(g).filter(([cp,l])=>l.length>=5 && cp!=='Card payments').map(([cp,l])=>({cp, n:l.length, avg:l.reduce((a,t)=>a+t.eur,0)/l.length, dir:l[0].dir})).sort((a,b)=>b.n-a.n).slice(0,6);
  return (
    <React.Fragment>
      <div className="card card-pad">
        <SectionHead title="Transactions by month" sub={recs.length.toLocaleString()+' transactions · '+sdRange(recs)} icon="chart"/>
        <div style={{marginTop:'var(--space-3)'}}><BarChart data={n} labels={SD_MON.slice(0,6)} color="var(--brand-gold)" h={170}/></div>
      </div>
      <div className="card card-pad">
        <SectionHead title="Recurring payments" sub="Counterparties paid or paying at a steady rhythm" icon="sync"/>
        <div style={{display:'flex',flexDirection:'column',marginTop:'var(--space-2)'}}>
          {recurring.map((r,i)=><div key={r.cp} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) 0',borderTop:i?'1px solid var(--border)':0,fontSize:'var(--text-sm)'}}>
            <span style={{flex:1,color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{r.cp}</span><span className="muted">{r.dir==='In'?'Pays in':'Paid'} {r.n} times</span><span style={{width:120,textAlign:'right',fontVariantNumeric:'tabular-nums'}}>avg {sdEur(r.avg)}</span></div>)}
        </div>
      </div>
    </React.Fragment>
  );
}
function SdCounterparties({recs, focus, setFocus}){
  const g={}; recs.forEach(t=>{ const x=g[t.cp]||(g[t.cp]={cp:t.cp, acct:t.acct, in:0, out:0, n:0, ccy:new Set()}); x[t.dir==='In'?'in':'out']+=t.eur; x.n++; x.ccy.add(t.ccy); });
  const rows=Object.values(g).sort((a,b)=>(b.in+b.out)-(a.in+a.out));
  const td={padding:'var(--space-2-5) var(--space-3)',borderBottom:'1px solid var(--border)',color:'var(--secondary-foreground)',whiteSpace:'nowrap'};
  return (
    <div className="card" style={{padding:0,overflow:'auto'}}>
      <table style={{width:'100%',borderCollapse:'separate',borderSpacing:0,fontSize:'var(--text-sm)',fontVariantNumeric:'tabular-nums'}}>
        <thead><tr>{['Counterparty','Account','Transactions','In (EUR)','Out (EUR)','Net','Currencies'].map(h=><th key={h} scope="col" style={{textAlign:['Transactions','In (EUR)','Out (EUR)','Net'].includes(h)?'right':'left',fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)',fontSize:'var(--text-xs)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',background:'var(--background)'}}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r=>{ const on=focus===r.cp; return (
          <tr key={r.cp} onClick={()=>setFocus(on?null:r.cp)} style={{cursor:'pointer',background:on?'var(--accent-subtle)':'#fff'}}>
            <td style={{...td,color:'var(--foreground)',fontWeight:'var(--weight-semibold)'}}>{r.cp}</td><td style={{...td,fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)'}}>{r.acct}</td>
            <td style={{...td,textAlign:'right'}}>{r.n}</td><td style={{...td,textAlign:'right',color:'var(--success-foreground)'}}>{r.in?sdEur(r.in):'—'}</td><td style={{...td,textAlign:'right'}}>{r.out?sdEur(r.out):'—'}</td>
            <td style={{...td,textAlign:'right',fontWeight:600,color:'var(--foreground)'}}>{(r.in-r.out>=0?'+':'−')+sdEur(Math.abs(r.in-r.out))}</td><td style={td}>{[...r.ccy].join(', ')}</td>
          </tr>); })}</tbody>
      </table>
    </div>
  );
}
function SdCurrencies({recs}){
  const g={}; recs.forEach(t=>{ const x=g[t.ccy]||(g[t.ccy]={ccy:t.ccy, n:0, amt:0, eur:0}); x.n++; x.amt+=t.amt; x.eur+=t.eur; });
  return (
    <div className="card card-pad">
      <SectionHead title="By currency" sub="Original amounts are kept. EUR equivalents use the ECB rate on each value date." icon="cash-multiple"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'var(--space-3)',marginTop:'var(--space-3)'}}>
        {Object.values(g).map(c=><div key={c.ccy} style={{padding:'var(--space-3)',borderRadius:10,border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
          <span className="eyebrow">{c.ccy}</span><b style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>{sdMoney(c.amt,c.ccy)}</b><span className="muted" style={{fontSize:'var(--text-sm)'}}>{c.n} transactions · ≈ {sdEur(c.eur)}</span></div>)}
      </div>
    </div>
  );
}

// ---------- investigation ----------
const SD_INV_DOCS = [
  {t:Date.UTC(2026,3,28), title:'Meridian retainer agreement (signed).pdf', note:'“Consulting retainer” of €240,000, signed by M. Delacroix'},
  {t:Date.UTC(2026,4,14), title:'Lyon_office_wire_instructions_FINAL.eml', note:'Instructions to pay Limassol ••4471, sent 22:51'},
  {t:Date.UTC(2026,4,16), title:'Helios board minutes — May.docx', note:'No mention of a consulting retainer'},
];
(function seedInvestigation(){
  const inv=SD_STORE.investigations[0]; if(inv.items.length) return;
  const calls=SD_CALLS.filter(c=>c.other==='+357 96 555 018' && c.t>=Date.UTC(2026,4,8) && c.t<Date.UTC(2026,4,18));
  const tx=SD_TX.filter(t=>(t.cp==='Limassol acct ••4471'||(t.ds==='ds-helios-wires'&&t.eur<10000&&t.eur>=9000)) && t.t>=Date.UTC(2026,3,1) && t.t<Date.UTC(2026,5,1));
  inv.items.push({kind:'calls', ids:calls.map(c=>c.id), q:'+357 96 555 018', datasets:['ds-car-may'], range:sdRange(calls), total:calls.length, linked:false, added:'2 days ago'});
  inv.items.push({kind:'transactions', ids:tx.map(t=>t.id), q:'Limassol', datasets:[...new Set(tx.map(t=>t.ds))], range:sdRange(tx), total:tx.length, linked:true, added:'Yesterday'});
})();
function SdInvestigation({inv, setPage, back}){
  useSdTick();
  const [tab,setTab]=React.useState('timeline');
  const calls=sdRecords('calls', inv.items.filter(i=>i.kind==='calls').flatMap(i=>i.ids));
  const tx=sdRecords('transactions', inv.items.filter(i=>i.kind==='transactions').flatMap(i=>i.ids));
  const [openId,setOpenId]=React.useState(null);
  const rec = openId && sdById(openId);
  const [leadState,setLeadState]=React.useState({});
  const [findings,setFindings]=React.useState([{id:'F-1', title:'Wire instructions for Limassol were sent the night before the transfer', ids:[], sources:'1 document', at:'Yesterday', by:'lena'}]);
  // one timeline: calls (grouped by day), transactions and documents
  const days={}; const add=(t,item)=>{ const k=Math.floor(t/864e5); (days[k]=days[k]||[]).push(item); };
  const cd={}; calls.forEach(c=>{ const k=Math.floor(c.t/864e5); cd[k]=(cd[k]||[]); cd[k].push(c); });
  Object.entries(cd).forEach(([k,l])=>add(Number(k)*864e5+1,{kind:'calls', t:Number(k)*864e5, l}));
  tx.forEach(t=>add(t.t,{kind:'tx', t:t.t, r:t}));
  SD_INV_DOCS.forEach(d=>add(d.t,{kind:'doc', t:d.t, d}));
  const order=Object.keys(days).map(Number).sort((a,b)=>b-a);
  const leads=([
    {id:'IL1', title:'Calls to +357 96 555 018 spike before the €240,000 transfer', detail:calls.filter(c=>c.t>=Date.UTC(2026,4,12)&&c.t<Date.UTC(2026,4,15)).length+' calls and messages in the three days before 15 May.', ids:calls.map(c=>c.id)},
    {id:'IL2', title:'Helios split payments under €10,000 in the same weeks', detail:tx.filter(t=>t.eur<10000).length+' wires from Helios to Meridian just under the reporting line.', ids:tx.filter(t=>t.eur<10000).map(t=>t.id)},
  ]).filter(l=>l.ids.length);
  const badge=(k)=>({calls:['Calls','var(--accent)','var(--accent-subtle)'],tx:['Transaction','var(--warning-foreground)','var(--warning-subtle)'],doc:['Document','var(--purple)','var(--purple-subtle)']}[k]);
  return (
    <div>
      <PageHeader title="Investigations" setPage={setPage} wide crumbs={[{label:'Investigations',onClick:back},{label:inv.name}]}
        action={<React.Fragment><AvatarStack ids={[inv.owner,...inv.members]} size={26} max={4}/><button className="btn btn-secondary" onClick={()=>setPage('explore')}><Icon name="plus" size={14}/>Add from Explore</button><button className="btn btn-primary" onClick={()=>window.__flash&&window.__flash('Account of events exported with source references')}><Icon name="download" size={14}/>Export account</button></React.Fragment>}/>
      <div style={{display:'flex',height:'calc(100vh - var(--app-top) - 62px)',minHeight:520}}>
        <aside aria-label="Evidence" style={{width:280,flex:'none',borderRight:'1px solid var(--border)',background:'#fff',overflowY:'auto',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          {inv.question && <div style={{padding:'var(--space-3)',borderRadius:10,background:'var(--primary-tint)',fontSize:'var(--text-sm)',color:'var(--primary)'}}><div className="eyebrow" style={{color:'var(--primary)'}}>Question</div>{inv.question}</div>}
          <div>
            <div className="eyebrow">Evidence</div>
            {[['Calls & messages',calls.length.toLocaleString(),'phone'],['Transactions',tx.length.toLocaleString(),'bank'],['Documents',SD_INV_DOCS.length,'file'],['People & accounts',3,'users']].map(([l,n,ic])=>(
              <div key={l} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2) 0',fontSize:'var(--text-sm)'}}><Icon name={ic} size={15} style={{color:'var(--secondary-foreground)'}}/><span style={{flex:1}}>{l}</span><b style={{fontVariantNumeric:'tabular-nums'}}>{n}</b></div>))}
          </div>
          <div>
            <div className="eyebrow">Added from Explore</div>
            {inv.items.map((it,i)=><div key={i} style={{padding:'var(--space-2-5) 0',borderTop:i?'1px solid var(--border)':0,fontSize:'var(--text-sm)',display:'flex',flexDirection:'column',gap:2}}>
              <span style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{it.total.toLocaleString()} {SD_KIND[it.kind].label.toLowerCase()}{it.q?' · “'+it.q+'”':''}</span>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>{it.range} · {it.linked?'linked to saved search':'snapshot'} · {it.added}</span>
              {it.q && <button className="linkish" style={{alignSelf:'flex-start',border:0,background:'transparent',padding:0,font:'inherit',fontSize:'var(--text-xs)',cursor:'pointer'}} onClick={()=>window.__runSearch&&window.__runSearch(it.q)}>Open the search in Explore</button>}
            </div>)}
          </div>
        </aside>
        <section style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',minHeight:0,background:'rgba(248,250,252,.6)'}}>
          <div className="seg-host" style={{height:45,padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',flex:'none'}}>
            <SegControl variant="underline" tabs label="Investigation views" value={tab} onChange={v=>{ setTab(v); setOpenId(null); }} options={[['timeline','Timeline','history'],['calls','Calls',null,calls.length.toLocaleString()],['tx','Transactions',null,tx.length.toLocaleString()],['docs','Documents',null,String(SD_INV_DOCS.length)]]}/>
          </div>
          <div style={{flex:1,overflowY:'auto',padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
            {tab==='timeline' && order.map(k=>(
              <div key={k} style={{display:'flex',gap:'var(--space-4)'}}>
                <div style={{width:90,flex:'none',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)',paddingTop:'var(--space-2-5)'}}>{sdDate(k*864e5)}</div>
                <div style={{flex:1,display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
                  {days[k].map((it,i)=>{ const [bl,bc,bt]=badge(it.kind); return (
                    <div key={i} className="card" style={{padding:'var(--space-2-5) var(--space-3-5)',display:'flex',alignItems:'center',gap:'var(--space-3)',fontSize:'var(--text-sm)'}}>
                      <span className="pill pill--sm" style={{background:bt,color:bc,flex:'none'}}>{bl}</span>
                      {it.kind==='calls' && (()=>{ const top=sdTop(it.l,'other',1)[0]; const night=it.l.filter(c=>[22,23,0,1].includes(new Date(c.t).getUTCHours())).length;
                        return <span style={{flex:1}}>{it.l.length} call{it.l.length===1?'':'s'} and messages · {sdHours(it.l.reduce((a,c)=>a+c.dur,0))} · most with {top[0]}{night?' · '+night+' late at night':''}</span>; })()}
                      {it.kind==='tx' && <span style={{flex:1}}>{it.r.from} → {it.r.to} · <b style={{fontWeight:'var(--weight-semibold)'}}>{sdMoney(it.r.amt,it.r.ccy)}</b> <span className="muted">· {it.r.ref}</span></span>}
                      {it.kind==='doc' && <span style={{flex:1}}><b style={{fontWeight:'var(--weight-semibold)'}}>{it.d.title}</b> <span className="muted">· {it.d.note}</span></span>}
                      <button className="btn btn-ghost" onClick={()=>it.kind==='doc'?window.__runSearch&&window.__runSearch(it.d.title.split('.')[0]):setOpenId(it.kind==='calls'?it.l[0].id:it.r.id)}>{it.kind==='doc'?'Open in Explore':'Source'}</button>
                    </div>); })}
                </div>
              </div>))}
            {tab==='calls' && <SdTable kind="calls" list={calls} sel={[]} setSel={()=>{}} openId={openId} onOpen={setOpenId}/>}
            {tab==='tx' && <SdTable kind="transactions" list={tx} sel={[]} setSel={()=>{}} openId={openId} onOpen={setOpenId}/>}
            {tab==='docs' && SD_INV_DOCS.map(d=><div key={d.title} className="card" style={{padding:'var(--space-3) var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-3)',fontSize:'var(--text-sm)'}}><Icon name="file" size={16}/><span style={{flex:1}}><b style={{fontWeight:'var(--weight-semibold)'}}>{d.title}</b><br/><span className="muted">{d.note}</span></span><span className="muted">{sdDate(d.t)}</span><button className="btn btn-ghost" onClick={()=>window.__runSearch&&window.__runSearch(d.title.split('.')[0])}>Open in Explore</button></div>)}
          </div>
        </section>
        {rec ? <SdDetail kind={rec.id[0]==='C'?'calls':'transactions'} rec={rec} onClose={()=>setOpenId(null)}/> :
        <aside aria-label="Account of events" style={{width:340,flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',overflowY:'auto',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          <div>
            <h2 className="card-title" style={{margin:0}}>Account of events</h2>
            <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:2}}>Reviewed findings, in order, each with its evidence.</div>
            <ol style={{margin:'var(--space-2-5) 0 0',paddingLeft:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>
              {findings.map(f=><li key={f.id}><b style={{fontWeight:'var(--weight-semibold)'}}>{f.title}</b><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{f.ids.length?f.ids.length+' records':f.sources} · {PEOPLE[f.by].name} · {f.at}</span></li>)}
            </ol>
          </div>
          <div>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><h2 className="card-title" style={{margin:0}}>Leads</h2><span className="muted" style={{fontSize:'var(--text-xs)'}}>Across calls and money. Not findings yet.</span></div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
              {leads.filter(l=>!leadState[l.id]).map(l=>(
                <div key={l.id} style={{padding:'var(--space-3)',borderRadius:10,border:'1px dashed var(--border-strong)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',fontSize:'var(--text-sm)'}}>
                  <span className="pill pill--sm" style={{alignSelf:'flex-start',background:'var(--warning-subtle)',color:'var(--warning-foreground)'}}>Lead · not reviewed</span>
                  <b style={{fontWeight:'var(--weight-semibold)'}}>{l.title}</b><span className="muted">{l.detail}</span>
                  <span style={{display:'flex',gap:'var(--space-2)'}}>
                    <button className="btn btn-secondary" onClick={()=>{ setFindings(f=>[...f,{id:l.id, title:l.title, ids:l.ids, at:'Just now', by:'tyler'}]); setLeadState(s=>({...s,[l.id]:'finding'})); window.__flash&&window.__flash('Added to the account with '+l.ids.length+' supporting records'); }}>Confirm as finding</button>
                    <button className="btn btn-ghost" onClick={()=>setLeadState(s=>({...s,[l.id]:'dismissed'}))}>Dismiss</button>
                  </span>
                </div>))}
              {!leads.filter(l=>!leadState[l.id]).length && <span className="muted" style={{fontSize:'var(--text-sm)'}}>No open leads.</span>}
            </div>
          </div>
        </aside>}
      </div>
    </div>
  );
}

Object.assign(window, { SD_WS, SdWorkspace, SdAnalysis, SdInvestigation });
