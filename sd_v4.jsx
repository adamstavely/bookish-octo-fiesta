// sd_v4.jsx — Variant 4: Explore for content, Analyze for structured data, Investigations as a global layer.
// Global search splits results by home. Investigations open from a header icon: a panel to collect and review,
// and a full page to correlate across kinds of data, link identities and tell the story.
// Identity links start local, can be proposed for sharing, and are decided by a designated steward.
// Restricted evidence shows only as much as its access policy allows the viewer to know.

const SD_V4 = () => sdVariant()==='analyze';

// ---------- access policies and discoverability ----------
// levels: hidden < existence < metadata < summary < full
const SD_LEVELS = ['hidden','existence','metadata','summary','full'];
const SD_POLICIES = {
  'FI-3': {name:'FI-3 · Financial intelligence', owner:'Priya N.', requestable:true,
    levels:{tyler:'summary', priya:'full', diego:'metadata', case:'summary', prosecutor:'full', partner:'hidden'}},
  'PA-7': {name:'PA-7 · Partner agency material', owner:'Liaison office', requestable:true,
    levels:{tyler:'existence', priya:'existence', diego:'hidden', case:'existence', prosecutor:'metadata', partner:'full'}},
};
const SD_VIEWERS = [{id:'tyler', label:'You (Tyler C.)'},{id:'priya', label:'Priya N. · FI cleared'},{id:'diego', label:'Diego R. · contractor'}];
const SD_AUDIENCES = [{id:'case', label:'Case team'},{id:'prosecutor', label:'Prosecutor’s office'},{id:'partner', label:'Partner agency'}];
function sdLevel(item, viewer){ return item.policy ? SD_POLICIES[item.policy].levels[viewer]||'hidden' : 'full'; }
function sdLevelRank(l){ return SD_LEVELS.indexOf(l); }

// ---------- the active investigation and its basket ----------
const SD_INV = {
  active:'INV-7',
  viewer:'tyler',
  list:[{id:'INV-7', name:'How did the Q2 retainer reach Limassol?'},{id:'INV-9', name:'Vasquez Trading — freight invoices'}],
  seen:0,
  items:[
    {id:'I1', kind:'file', title:'Lyon_office_wire_instructions_FINAL.eml', source:'Explore · Emails · EV-2309', t:Date.UTC(2026,4,14,22,51), added:'3 days ago', state:'finding',
      preview:'“Please pay the Q2 consulting retainer, €240,000, to the Limassol account ending 4471 first thing tomorrow.” Sent 22:51 on 14 May.',
      finding:{text:'Wire instructions for Limassol were sent the night before the transfer', confidence:'Confirmed', contra:[]}},
    {id:'I2', kind:'records', rkind:'calls', title:'94 calls with +357 96 555 018', source:'Analyze · Carrier records — May · snapshot', t:Date.UTC(2026,4,8), added:'2 days ago', state:'lead', pattern:true,
      preview:'Calls and messages with the Cyprus mobile, 8–17 May. 37 of them in the three days before 15 May; 22 between 22:00 and 02:00.',
      warnings:['Carrier records — May: cell site missing on 0.9% of records']},
    {id:'I3', kind:'records', rkind:'transactions', title:'9 transactions · “Limassol”', source:'Analyze · Meridian bank statement export · linked to saved search', t:Date.UTC(2026,4,15,9,12), added:'Yesterday', state:'lead', linked:true,
      preview:'Includes €240,000 to Limassol acct ••4471 on 15 May, reference “Consulting retainer Q2”.',
      warnings:['Meridian bank statement export: counterparty name missing on 2.8% (card payments)','EUR equivalents use the ECB rate on the value date']},
    {id:'I4', kind:'entity', title:'+357 96 555 018', source:'Entity · phone number', t:null, added:'Yesterday', state:'unsorted',
      preview:'Unknown CY mobile. Appears in carrier records (May, June), the handset log (EV-2041) and 3 emails.'},
    {id:'I5', kind:'file', title:'Helios board minutes — May.docx', source:'Explore · Legal · EV-2276', t:Date.UTC(2026,4,16), added:'Yesterday', state:'unsorted',
      preview:'Minutes of the 16 May board meeting. Approves Q2 freight budget. No mention of a consulting retainer or Meridian.'},
    {id:'I6', kind:'file', title:'Bank onboarding form — Limassol acct ••4471', source:'Analyze · restricted', t:Date.UTC(2026,2,2), added:'Today', state:'unsorted', policy:'FI-3',
      category:'Bank record', meta:'Account opening form · 2 Mar 2026',
      summary:'Lists +357 96 555 018 as the account holder’s phone. Account holder: A. Kyriakou.',
      preview:'Account opening form for CY17 0020 0128 … 4471. Holder Andreas Kyriakou, Limassol. Contact phone +357 96 555 018. Introduced by “M.D., Lyon”.'},
    {id:'I7', kind:'records', rkind:'transactions', title:'Partner agency transfer record', source:'Partner agency · restricted', t:Date.UTC(2026,4,15,14,0), added:'Today', state:'unsorted', policy:'PA-7',
      category:'Transaction record', meta:'Onward transfer · 15 May 2026',
      summary:'An onward transfer from the Limassol account on the afternoon of 15 May.',
      preview:'€235,000 moved from Limassol ••4471 to an account in the UAE at 14:00 on 15 May.'},
  ],
  // new records a linked search brought in since the last look
  incoming:[{id:'N1', kind:'records', rkind:'transactions', title:'3 new transactions · “Limassol”', source:'Linked search · Meridian bank statement export · arrived today', t:Date.UTC(2026,5,29), added:'Today', state:'unsorted', linked:true,
    preview:'Three card payments in Limassol, 27–29 June, on the Meridian corporate card.', warnings:['Card payments carry no counterparty account']}],
  links:[
    {id:'K1', a:'+357 96 555 018', b:'A. Kyriakou (holder of Limassol ••4471)', status:'local', confidence:'Likely', evidence:['I6','I4'], rationale:'The bank form lists this number as the holder’s phone, and the number appears in three emails about the account.'},
    {id:'K2', a:'Limassol acct ••4471', b:'Kyrenia Marine Ltd', status:'local', confidence:'Possible', evidence:['I3'], rationale:''},
  ],
  offered:[{id:'S1', a:'+44 7700 900456', b:'R. Hale (CFO, Helios)', confidence:'Confirmed', by:'Lena B.', steward:'Maya O.', basis:'Helios staff directory and the carrier subscriber record.', state:'offered'}],
  retracted:[{a:'+33 6 12 00 4480', b:'J. Martel', when:'2 days ago', why:'Subscriber record showed the number was reassigned in March.', leads:1}],
  correlations:[],
};
const SD_STEWARD = { proposals:[
  {id:'P1', from:'lena', inv:'Vasquez Trading — freight invoices', a:'Vasquez Trading FZE', b:'Atlas Freight Inc (same beneficial owner)', confidence:'Likely', type:'Financial accounts', waited:'4 days',
    rationale:'Both companies list the same Dubai director in their registry filings and share an invoice template.', evidence:[
      {title:'DED registry extract — Vasquez Trading FZE.pdf', src:'Explore · Legal', indep:'A'},{title:'Delaware filing — Atlas Freight Inc.pdf', src:'Explore · Legal', indep:'B'},{title:'Invoice INV-4471 and INV-4502', src:'Explore · Finance', indep:'C'}],
    clash:null, reach:2, state:'open'},
  {id:'P2', from:'diego', inv:'Lyon office — device review', a:'+33 6 12 00 4480', b:'R. Duval (Meridian driver)', confidence:'Possible', type:'Phone numbers and devices', waited:'1 day',
    rationale:'Contact card on the Lyon handset names this number “Rémi D”.', evidence:[{title:'Contact card “Rémi D” (EV-2041)', src:'Device · iPhone 15 Pro', indep:'A'}],
    clash:'A retracted shared link named J. Martel for this number (reassigned in March).', reach:3, state:'open'},
]};
function sdInvItems(){ return SD_INV.items; }
// each investigation keeps its own contents; switching swaps them in
const SD_INV_KEYS=['items','incoming','links','offered','retracted','correlations'];
const SD_INV_STORE={};
function sdInvSetActive(id){
  if(id===SD_INV.active) return;
  SD_INV_STORE[SD_INV.active]=Object.fromEntries(SD_INV_KEYS.map(k=>[k,SD_INV[k]]));
  const next=SD_INV_STORE[id]||{}; SD_INV_KEYS.forEach(k=>{ SD_INV[k]=next[k]||[]; });
  SD_INV.active=id; sdEmit();
}
function sdInvActive(){ return SD_INV.list.find(i=>i.id===SD_INV.active); }
// Investigations is its own space: opening one goes to its page, on a tab
function sdInvOpen(o){ o=o||{}; window.__sdInvTab=o.tab||null; window.__sdInvHl=o.highlight||null; window.__setPage&&window.__setPage('investigation'); window.scrollTo({top:0}); }
let SD_INV_N = 20;
function sdInvAdd(it){
  const item = {id:'I'+(++SD_INV_N), added:'Just now', state:'unsorted', ...it};
  SD_INV.items.unshift(item); sdEmit();
  window.__flash && window.__flash('Added to “'+sdInvActive().name+'” · find it in Investigations › Collected');
  return item;
}
// add a set of records found in Analyze
function sdInvAddRecords(kind, ids, q, scope){
  const recs=sdRecords(kind, ids), ds=[...new Set(recs.map(r=>r.ds))];
  sdInvAdd({kind:'records', rkind:kind, title:ids.length.toLocaleString()+' '+SD_KIND[kind].label.toLowerCase()+(q?' · “'+q+'”':''),
    source:'Analyze · '+ds.map(d=>SD_DS[d].name).join(', ')+' · snapshot', t:recs.length?Math.min(...recs.map(r=>r.t)):null,
    preview:(scope==='selected'?'Selected records, ':'')+sdRange(recs)+'.', warnings:ds.flatMap(d=>SD_DS[d].quality.issues.slice(0,1).map(x=>SD_DS[d].name+': '+x.charAt(0).toLowerCase()+x.slice(1))), ids});
}

// ---------- shared bits ----------
const SD_KIND_ICON = {file:'file', records:'table', entity:'users', correlation:'graph-outline', search:'search'};
const SD_STATE = {
  unsorted:{label:'Unsorted', bg:'var(--secondary)', fg:'var(--secondary-foreground)'},
  lead:{label:'Lead · not reviewed', bg:'var(--warning-subtle)', fg:'var(--warning-foreground)'},
  later:{label:'Come back to this', bg:'var(--accent-subtle)', fg:'var(--accent)'},
  finding:{label:'Finding', bg:'var(--success-subtle)', fg:'var(--success-foreground)'},
  dismissed:{label:'Dismissed', bg:'var(--secondary)', fg:'var(--muted-foreground)'},
};
function SdStatePill({s}){ const x=SD_STATE[s]; return <span className="pill pill--sm" style={{background:x.bg,color:x.fg,flex:'none'}}>{x.label}</span>; }
function SdConf({c}){ const col={Confirmed:'var(--success-foreground)',Likely:'var(--accent)',Possible:'var(--warning-foreground)'}[c]||'var(--muted-foreground)'; return <span className="pill pill--sm" style={{background:'#fff',border:'1px solid var(--border)',color:col}}>{c}</span>; }
const btnLink = {border:0,background:'transparent',padding:0,font:'inherit',cursor:'pointer'};

// an evidence item, shown at the level its policy allows this viewer
function SdItemView({it, viewer, compact, children}){
  const lvl=sdLevel(it, viewer||SD_INV.viewer);
  if(lvl==='hidden') return null;
  const P=it.policy&&SD_POLICIES[it.policy];
  const lock = P && lvl!=='full';
  const title = !lock ? it.title : lvl==='existence' ? 'Restricted item' : lvl==='metadata' ? it.category+' · restricted' : it.category+' · restricted';
  const line  = !lock ? sdSrc(it.source) : lvl==='existence' ? 'You can’t see what this is.' : it.meta+' · controlled by '+P.owner;
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
      <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2-5)'}}>
        <span style={{width:28,height:28,borderRadius:7,background:lock?'var(--secondary)':'var(--background)',border:'1px solid var(--border)',color:lock?'var(--muted-foreground)':'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={lock?'lock':SD_KIND_ICON[it.kind]} size={14}/></span>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontSize:'var(--text-sm)',wordBreak:'break-word'}}>{title}</div>
          <div className="muted" style={{fontSize:'var(--text-xs)'}}>{line}</div>
        </div>
        {children}
      </div>
      {!compact && (lock ? (
        <div style={{marginLeft:38,fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',display:'flex',flexDirection:'column',gap:2}}>
          {lvl==='summary' && <span>Summary: {it.summary}</span>}
          <span className="muted">{P.name} · you can see its {lvl==='existence'?'existence only':lvl}.{P.requestable && <React.Fragment> <button className="linkish" style={btnLink} onClick={()=>window.__flash&&window.__flash('Access requested from '+P.owner)}>Request access</button></React.Fragment>}</span>
        </div>
      ) : it.preview && <div style={{marginLeft:38,fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',lineHeight:1.5}}>{it.preview}</div>)}
    </div>
  );
}

// ---------- header pieces ----------
function SdInvIcon({page, setPage}){
  useSdTick();
  const open=['investigations-list','investigation','stewardship'].includes(page);
  if(!sdInvGlobal()) return null;
  const n = SD_INV.items.filter(i=>['unsorted','lead','later'].includes(i.state)).length + SD_INV.incoming.length;
  return (
    <button className="btn btn-ghost btn-icon hdr-more" title="Investigations" aria-label={'Investigations, '+n+' items awaiting review'} aria-current={open?'page':undefined}
      onClick={()=>setPage('investigations-list')} style={{position:'relative',...(open?{background:'var(--accent-subtle)',color:'var(--accent)'}:{})}}>
      <Icon name="briefcase-search" size={21}/>
      {n>0 && <span aria-hidden="true" style={{position:'absolute',top:2,right:0,minWidth:17,height:17,padding:'0 4px',borderRadius:9,background:'var(--brand-gold)',color:'#fff',fontSize:10,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',boxSizing:'border-box'}}>{n}</span>}
    </button>
  );
}

// ---------- Analyze: home ----------
// opens records for a query: Analyze's results, or Explore's unified results in Unified Explore
function sdRunAnalyze(q){ if(['unified','specialist','requirements','monitoring'].includes(sdVariant())){ window.__sdInitTab=window.__sdInitTab||'sd_all'; return window.__runSearch&&window.__runSearch(q); }
  window.__sdAnalyzeQ=q; window.__setPage&&window.__setPage('analyzesearch'); window.scrollTo({top:0}); }
const SD_IDENTIFIERS = [
  {id:'+44 7700 900123', label:'Phone · M. Delacroix', cov:{'ds-car-may':[4],'ds-car-jun':[5],'ds-ev2041':[0,1,2,3,4,5]}, note:'No location data before May.'},
  {id:'+357 96 555 018', label:'Phone · unknown CY mobile', cov:{'ds-car-may':[4],'ds-car-jun':[5],'ds-ev2041':[0,1,2,3,4,5]}, note:'Only seen in contact with the subject’s number; no subscriber record.'},
  {id:'FR76 3000 4000 0312 3456 7890 193', label:'Account · Meridian Logistics SARL', cov:{'ds-meridian-bank':[0,1,2,3,4,5],'ds-helios-wires':[0,1,2,3,4,5]}, note:'Statement export stops on 30 June.'},
  {id:'CY17 0020 0128 0000 0012 0052 4471', label:'Account · Limassol ••4471', cov:{'ds-meridian-bank':[0,1,2,3,4,5]}, note:'Only payments from Meridian are visible. Nothing covers the account itself.'},
];
function SdCoverage({cov}){
  return (
    <div style={{display:'flex',flexDirection:'column',gap:3}}>
      {Object.entries(cov).map(([d,ms])=>(
        <div key={d} style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
          <span className="muted" style={{width:190,fontSize:'var(--text-xs)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{SD_DS[d].name}</span>
          <span style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:2,flex:1}}>{[0,1,2,3,4,5].map(m=><span key={m} title={SD_MON[m]+(ms.includes(m)?' · covered':' · not covered')} style={{height:10,borderRadius:2,background:ms.includes(m)?SD_KIND[SD_DS[d].kind].color:'var(--secondary)',opacity:ms.includes(m)?.85:1}}></span>)}</span>
        </div>))}
      <div style={{display:'flex',gap:'var(--space-2)'}}><span style={{width:190}}></span><span style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:2,flex:1}}>{[0,1,2,3,4,5].map(m=><span key={m} className="muted" style={{fontSize:10,textAlign:'center'}}>{SD_MON[m]}</span>)}</span></div>
    </div>
  );
}
function AnalyzeHome({setPage}){
  useSdTick();
  const [q,setQ]=React.useState('');
  const [tab,setTab]=React.useState('analyses');
  const qs=[['Who did this number contact?','+44 7700 900123','phone'],['Where did this money go?','Limassol','bank'],['What do we know about this account?','FR76 3000 4000','database']];
  return (
    <div className="rise">
      <PageHeader title="Analyze" setPage={setPage}/>
      <div style={{background:'linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.4))',borderBottom:'1px solid var(--border)',padding:'var(--space-5) var(--space-6) var(--space-6)'}}>
        <form onSubmit={e=>{ e.preventDefault(); if(q.trim()) sdRunAnalyze(q.trim()); }} className="card" style={{maxWidth:760,margin:'0 auto',padding:0,overflow:'hidden'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'0 var(--space-4)',height:56}}>
            <Icon name="search" size={18} style={{color:'var(--muted-foreground)'}}/>
            <input aria-label="Search records" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search records: a number, account, name or reference…" style={{flex:1,border:0,outline:'none',fontFamily:'inherit',fontSize:'var(--text-md)',background:'transparent'}}/>
            <button className="btn btn-primary btn-icon" aria-label="Search"><Icon name="arrow_right" size={16}/></button>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-4)',borderTop:'1px solid var(--border)',background:'var(--background)',flexWrap:'wrap',fontSize:'var(--text-xs)'}}>
            <span className="muted">Search a field:</span>
            {['number:','account:','amount>','counterparty:','between:'].map(f=><button type="button" key={f} className="chip" onClick={()=>setQ(x=>(x?x+' ':'')+f)} style={{height:24,fontFamily:'ui-monospace,Menlo,monospace'}}>{f}</button>)}
          </div>
        </form>
        <div style={{display:'flex',justifyContent:'center',gap:'var(--space-2)',flexWrap:'wrap',marginTop:'var(--space-3)'}}>
          {qs.map(([l,qq,ic])=><button key={l} className="btn btn-secondary" onClick={()=>sdRunAnalyze(qq)}><Icon name={ic} size={14}/>{l}</button>)}
          <SdAskEntry style={{marginLeft:'var(--space-2)'}}/>
        </div>
      </div>
      <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-8)'}}>
        <div style={{marginBottom:'var(--space-4)'}}>
          <SegControl label="Browse" value={tab} onChange={setTab} options={[['analyses','Analyses','chart'],['datasets','Datasets','database'],['identifiers','Identifiers','users']]}/>
        </div>
        {tab==='analyses' && <div className="card" style={{padding:0,overflow:'hidden'}}>
          {SD_STORE.analyses.map((a,i)=>(
            <button key={a.id} onClick={()=>{ window.__sdOpen={ws:a.ws,id:a.id}; setPage(a.ws); }} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',width:'100%',padding:'var(--space-3-5) var(--space-5)',border:0,borderTop:i?'1px solid var(--border)':0,background:'#fff',cursor:'pointer',fontFamily:'inherit',textAlign:'left'}}>
              <span style={{width:34,height:34,borderRadius:9,background:SD_KIND[a.kind].tint,color:SD_KIND[a.kind].color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={SD_KIND[a.kind].icon} size={17}/></span>
              <span style={{flex:1,minWidth:0}}><span style={{display:'block',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.name}</span>
                <span className="muted" style={{fontSize:'var(--text-xs)'}}>{SD_WS[a.ws].name.replace(' Analysis','')} lens · {(a.total||a.ids.length).toLocaleString()} {SD_KIND[a.kind].label.toLowerCase()} · {a.linked?'linked to a saved search':'snapshot'}</span></span>
              <Avatar id={a.owner} size={24}/><span className="muted" style={{fontSize:'var(--text-xs)',width:90,textAlign:'right'}}>{a.updated}</span><Icon name="chevron_right" size={16} style={{color:'var(--muted-foreground)'}}/>
            </button>))}
        </div>}
        {tab==='datasets' && <React.Fragment>
          <p className="muted" style={{margin:'0 0 var(--space-3)',fontSize:'var(--text-sm)'}}>Grouped by the shape of the data. Each shape opens in its own lens.</p>
          {[['Events between two parties','calls','Calls and messages · Communications lens'],['Events between two parties','transactions','Transactions · Financial lens']].map(([h,k,sub])=>(
            <div key={k} style={{marginBottom:'var(--space-5)'}}>
              <SectionHead title={sub} sub={h} icon={SD_KIND[k].icon}/>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))',gap:'var(--space-4)',marginTop:'var(--space-3)'}}>{SD_DATASETS.filter(d=>d.kind===k).map(d=><SdDatasetCard key={d.id} ds={d}/>)}</div>
            </div>))}
          <div className="card card-pad" style={{display:'flex',alignItems:'center',gap:'var(--space-3)',borderStyle:'dashed',background:'transparent'}}>
            <Icon name="map" size={18} style={{color:'var(--muted-foreground)'}}/><span className="muted" style={{fontSize:'var(--text-sm)'}}>Series (tracks, telemetry) and detections (RF) would appear here as their own shapes, each with its own lens.</span>
          </div>
        </React.Fragment>}
        {tab==='identifiers' && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
          <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>What we hold for each identifier, month by month. Gaps are as important as what is there.</p>
          {SD_IDENTIFIERS.map(x=>(
            <div key={x.id} className="card card-pad" style={{display:'flex',gap:'var(--space-5)',alignItems:'flex-start',flexWrap:'wrap'}}>
              <div style={{width:280,flex:'none'}}>
                <div style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)',wordBreak:'break-all'}}>{x.id}</div>
                <div className="muted" style={{fontSize:'var(--text-xs)'}}>{x.label}</div>
                <div style={{fontSize:'var(--text-xs)',color:'var(--warning-foreground)',marginTop:'var(--space-1-5)'}}>{x.note}</div>
                <div style={{display:'flex',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
                  <button className="btn btn-secondary" onClick={()=>sdRunAnalyze(x.id)}>Search records</button>
                  <button className="btn btn-ghost" onClick={()=>sdInvAdd({kind:'entity', title:x.id, source:'Entity · '+x.label, t:null, preview:x.note})}><Icon name="plus" size={14}/>Add to investigation</button>
                </div>
              </div>
              <div style={{flex:1,minWidth:320}}><SdCoverage cov={x.cov}/></div>
            </div>))}
        </div>}
      </div>
    </div>
  );
}

// ---------- Analyze: search results ----------
function SdBridge({icon, text, cta, onClick}){
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2) var(--space-5)',background:'var(--primary-tint)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)',color:'var(--primary)'}}>
      <Icon name={icon} size={15}/><span style={{flex:1}}>{text}</span>
      <button className="btn btn-secondary" onClick={onClick}>{cta}<Icon name="arrow_right" size={14}/></button>
    </div>
  );
}
function AnalyzeResults({setPage}){
  useSdTick();
  const q=window.__sdAnalyzeQ||SD_SUBJECT.number;
  const res=React.useMemo(()=>sdSearch(q),[q]);
  const tabs=[res.calls.length&&['calls','Calls',null,res.calls.length.toLocaleString()],res.tx.length&&['tx','Transactions',null,res.tx.length.toLocaleString()],['ds','Datasets',null,String(res.datasets.length)]].filter(Boolean);
  const [tab,setTab]=React.useState(()=>{ const t=window.__sdInitTab; window.__sdInitTab=null; return t&&tabs.some(x=>x[0]===t)?t:tabs[0][0]; });
  const files=sdFileCount(q);
  return (
    <div>
      <PageHeader title="Analyze" setPage={setPage} wide crumbs={[{label:'Analyze',page:'analyze'},{label:'Records matching “'+q+'”'}]}
        action={<button className="btn btn-secondary" onClick={()=>sdInvAdd({kind:'search', title:'Search: “'+q+'”', source:'Analyze · linked search', t:null, linked:true, preview:res.calls.length.toLocaleString()+' calls · '+res.tx.length+' transactions in '+res.datasets.length+' datasets. New matches will be added for review.'})}><Icon name="briefcase-search" size={14}/>Add search to investigation</button>}/>
      {files>0 && <SdBridge icon="file" text={<span>Also in Explore: <b>{files} files</b> mention “{q}”.</span>} cta="Open in Explore" onClick={()=>window.__runSearch&&window.__runSearch(q)}/>}
      <div className="seg-host" style={{height:45,padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff'}}>
        <SegControl variant="underline" tabs label="Record kinds" value={tab} onChange={setTab} options={tabs}/>
      </div>
      {tab==='calls' && <SdRecords key="c" kind="calls" base={res.calls} q={q}/>}
      {tab==='tx' && <SdRecords key="t" kind="transactions" base={res.tx} q={q}/>}
      {tab==='ds' && <SdDatasetRows items={res.datasets} q={q}/>}
    </div>
  );
}

// ---------- the investigations panel: Collected (basket) and Review ----------
function SdInvPanel({onClose, page}){
  useSdTick();
  const [tab,setTab]=React.useState('collected');
  const [wide,setWide]=React.useState(false);
  const [hl,setHl]=React.useState(null);
  const [showDismissed,setShowDismissed]=React.useState(false);
  const [removed,setRemoved]=React.useState(null);
  React.useEffect(()=>{ const h=e=>{ if(e.detail.tab) setTab(e.detail.tab); if(e.detail.highlight){ setHl(e.detail.highlight); setTimeout(()=>setHl(null),2500);} }; window.addEventListener('sdinv:open',h); return ()=>window.removeEventListener('sdinv:open',h); },[]);
  const viewer=SD_INV.viewer;
  const visible=SD_INV.items.filter(i=>sdLevel(i,viewer)!=='hidden');
  const queue=[...SD_INV.incoming, ...visible.filter(i=>['unsorted','lead','later'].includes(i.state))];
  // what's on screen
  const ctxQ = page==='analyzesearch' ? window.__sdAnalyzeQ : null;
  const ctxHits = ctxQ ? visible.filter(i=>(i.title+' '+(i.preview||'')).includes(ctxQ)).length : 0;
  return (
    <aside aria-label="Investigation" style={{position:'sticky',top:'var(--app-top)',height:'calc(100vh - var(--app-top))',width:wide?640:400,flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',transition:'width .2s'}}>
      <div style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
          <Icon name="briefcase-search" size={17} style={{color:'var(--primary)'}}/>
          <select aria-label="Active investigation" value={SD_INV.active} onChange={e=>sdInvSetActive(e.target.value)} style={{flex:1,minWidth:0,height:30,border:0,fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',background:'transparent'}}>
            {SD_INV.list.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select>
          <button className="btn btn-ghost btn-icon" aria-label={wide?'Narrow panel':'Widen panel'} title={wide?'Narrow':'Widen for review'} onClick={()=>setWide(w=>!w)}><Icon name={wide?'arrow_right':'arrow_left'} size={15}/></button>
          <button className="btn btn-ghost btn-icon" aria-label="All investigations" title="All investigations" onClick={()=>window.__setPage&&window.__setPage('investigations-list')}><Icon name="list" size={16}/></button>
          <button className="btn btn-ghost btn-icon" aria-label="Close investigation panel" onClick={onClose}><Icon name="x" size={16}/></button>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
          <div role="group" aria-label="Panel mode" style={{display:'inline-flex',padding:2,borderRadius:9,background:'var(--secondary)',gap:2}}>
            {[['collected','Collected',visible.filter(i=>i.state!=='dismissed').length],['review','Review',queue.length]].map(([id,l,n])=>(
              <button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)} style={{height:28,padding:'0 var(--space-2-5)',border:0,borderRadius:7,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',
                background:tab===id?'#fff':'transparent',color:tab===id?'var(--foreground)':'var(--secondary-foreground)',boxShadow:tab===id?'var(--shadow-sm)':'none',display:'inline-flex',alignItems:'center',gap:6}}>{l}<span style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>{n}</span></button>))}
          </div>
          <span style={{flex:1}}></span>
          <button className="btn btn-ghost" onClick={()=>window.__setPage&&window.__setPage('investigation')}>Open full investigation<Icon name="arrow_right" size={13}/></button>
        </div>
        {ctxHits>0 && <div style={{fontSize:'var(--text-xs)',padding:'var(--space-1-5) var(--space-2-5)',borderRadius:7,background:'var(--accent-subtle)',color:'var(--accent)'}}>{ctxHits} item{ctxHits===1?'':'s'} in this investigation involve “{ctxQ}”.</div>}
      </div>
      {tab==='collected' ? (
        <div style={{flex:1,overflowY:'auto',padding:'var(--space-3) var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          {removed && <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',padding:'var(--space-2) var(--space-3)',borderRadius:8,background:'var(--secondary)'}}><span style={{flex:1}}>Removed “{removed.item.title}”.</span><button className="linkish" style={btnLink} onClick={()=>{ SD_INV.items.splice(removed.at,0,removed.item); setRemoved(null); sdEmit(); }}>Undo</button></div>}
          {visible.filter(i=>i.state!=='dismissed').map(it=>(
            <SdBasketItem key={it.id} it={it} hl={hl===it.id} onRemove={()=>{ const at=SD_INV.items.indexOf(it); SD_INV.items.splice(at,1); setRemoved({item:it,at}); sdEmit(); }}/>))}
          <button className="linkish" style={{...btnLink,alignSelf:'flex-start',fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}} onClick={()=>setShowDismissed(s=>!s)}>{showDismissed?'Hide':'Show'} dismissed ({visible.filter(i=>i.state==='dismissed').length})</button>
          {showDismissed && visible.filter(i=>i.state==='dismissed').map(it=>(
            <div key={it.id} style={{padding:'var(--space-2-5)',borderRadius:9,border:'1px solid var(--border)',opacity:.85}}>
              <SdItemView it={it} compact><button className="btn btn-ghost" onClick={()=>{ it.state='unsorted'; sdEmit(); }}>Reopen</button></SdItemView>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginLeft:38,marginTop:4}}>Dismissed: {it.reason}</div>
            </div>))}
        </div>
      ) : <SdReview queue={queue}/>}
    </aside>
  );
}
// Collected and Review, shown as tabs of the investigation page
function SdInvWork({tab}){
  useSdTick();
  const [hl,setHl]=React.useState(()=>{ const h=window.__sdInvHl; window.__sdInvHl=null; return h; });
  React.useEffect(()=>{ if(hl){ const t=setTimeout(()=>setHl(null),2500); return ()=>clearTimeout(t); } },[]);
  const [showDismissed,setShowDismissed]=React.useState(false);
  const [removed,setRemoved]=React.useState(null);
  const viewer=SD_INV.viewer;
  const visible=SD_INV.items.filter(i=>sdLevel(i,viewer)!=='hidden');
  const queue=[...SD_INV.incoming, ...visible.filter(i=>['unsorted','lead','later'].includes(i.state))];
  if(tab==='review' && typeof sdInvIsDraft==='function' && sdInvIsDraft()) return <SdDraftReviewNote/>;
  if(tab==='review') return <div className="card" style={{maxWidth:820,margin:'0 auto',width:'100%',display:'flex',flexDirection:'column'}}><SdReview queue={queue}/></div>;
  return (
    <div style={{maxWidth:820,margin:'0 auto',width:'100%',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
      <div className="muted" style={{fontSize:'var(--text-sm)',marginBottom:'var(--space-1)'}}>Everything added from Explore, a lens or an answer. Sort it here; decide what it means in Review.</div>
      {removed && <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',padding:'var(--space-2) var(--space-3)',borderRadius:8,background:'var(--secondary)'}}><span style={{flex:1}}>Removed “{removed.item.title}”.</span><button className="linkish" style={btnLink} onClick={()=>{ SD_INV.items.splice(removed.at,0,removed.item); setRemoved(null); sdEmit(); }}>Undo</button></div>}
      {visible.filter(i=>i.state!=='dismissed').map(it=>(
        <SdBasketItem key={it.id} it={it} hl={hl===it.id} onRemove={()=>{ const at=SD_INV.items.indexOf(it); SD_INV.items.splice(at,1); setRemoved({item:it,at}); sdEmit(); }}/>))}
      <button className="linkish" style={{...btnLink,alignSelf:'flex-start',fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}} onClick={()=>setShowDismissed(s=>!s)}>{showDismissed?'Hide':'Show'} dismissed ({visible.filter(i=>i.state==='dismissed').length})</button>
      {showDismissed && visible.filter(i=>i.state==='dismissed').map(it=>(
        <div key={it.id} style={{padding:'var(--space-2-5)',borderRadius:9,border:'1px solid var(--border)',opacity:.85,background:'#fff'}}>
          <SdItemView it={it} compact><button className="btn btn-ghost" onClick={()=>{ it.state='unsorted'; sdEmit(); }}>Reopen</button></SdItemView>
          <div className="muted" style={{fontSize:'var(--text-xs)',marginLeft:38,marginTop:4}}>Dismissed: {it.reason}</div>
        </div>))}
    </div>
  );
}
function SdBasketItem({it, hl, onRemove}){
  const [noting,setNoting]=React.useState(false);
  const [note,setNote]=React.useState(it.note||'');
  const lvl=sdLevel(it, SD_INV.viewer);
  return (
    <div style={{padding:'var(--space-2-5) var(--space-3)',borderRadius:10,border:'1px solid '+(hl?'var(--accent)':'var(--border)'),background:hl?'var(--accent-subtle)':'#fff',transition:'background .4s',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
      <SdItemView it={it} compact/>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginLeft:38,flexWrap:'wrap'}}>
        <SdStatePill s={it.state}/>{it.linked && <span className="pill pill--sm" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}>Linked</span>}
        <span className="muted" style={{fontSize:'var(--text-xs)'}}>{it.added}</span>
        <span style={{flex:1}}></span>
        {lvl!=='existence' && <button className="btn btn-ghost" style={{height:26,padding:'0 6px'}} onClick={()=>setNoting(n=>!n)} aria-label="Add a note"><Icon name="comment" size={13}/></button>}
        {it.state==='unsorted' && <button className="btn btn-ghost" style={{height:26,padding:'0 8px',fontSize:'var(--text-xs)'}} onClick={()=>{ it.state='lead'; sdEmit(); }}>Flag as lead</button>}
        <button className="btn btn-ghost" style={{height:26,padding:'0 6px'}} onClick={onRemove} aria-label="Remove from investigation"><Icon name="trash" size={13}/></button>
      </div>
      {it.note && !noting && <div style={{marginLeft:38,fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>Note: {it.note}</div>}
      {noting && <div style={{marginLeft:38,display:'flex',gap:'var(--space-1-5)'}}><input aria-label="Note" autoFocus value={note} onChange={e=>setNote(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter'){ it.note=note; setNoting(false); sdEmit(); } }} placeholder="Why it matters…" style={{flex:1,height:28,borderRadius:6,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-xs)'}}/><button className="btn btn-secondary" style={{height:28}} onClick={()=>{ it.note=note; setNoting(false); sdEmit(); }}>Save</button></div>}
    </div>
  );
}

// one item at a time; keyboard: Enter confirm · L later · D dismiss · J/K next/previous
function SdReview({queue}){
  const [i,setI]=React.useState(0);
  const [mode,setMode]=React.useState(null); // confirm | dismiss | later
  const [text,setText]=React.useState('');
  const [conf,setConf]=React.useState('Likely');
  const [contra,setContra]=React.useState([]);
  const [reason,setReason]=React.useState('');
  const it=queue[Math.min(i,queue.length-1)];
  React.useEffect(()=>{ setMode(null); setText(it&&it.state==='lead'?'':''); setConf(it&&it.pattern?'Possible':'Likely'); setContra([]); setReason(''); },[it&&it.id]);
  if(!it) return <div style={{flex:1,padding:'var(--space-6)'}}><EmptyState icon="check" title="Nothing to review">New items and leads show up here.</EmptyState></div>;
  const lvl=sdLevel(it, SD_INV.viewer);
  const take=()=>{ if(SD_INV.incoming.includes(it)){ SD_INV.incoming.splice(SD_INV.incoming.indexOf(it),1); SD_INV.items.unshift(it); } };
  const confirm=()=>{ if(!text.trim()) return; take(); it.state='finding'; it.finding={text:text.trim(), confidence:conf, contra}; sdEmit(); window.__flash&&window.__flash('Finding saved · '+conf); };
  const dismiss=()=>{ if(!reason.trim()) return; take(); it.state='dismissed'; it.reason=reason.trim(); sdEmit(); };
  const later=()=>{ take(); it.state='later'; if(reason.trim()) it.note=reason.trim(); sdEmit(); setI(x=>x+1); };
  const onKey=e=>{ if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT') return;
    if(e.key==='j') setI(x=>Math.min(queue.length-1,x+1)); else if(e.key==='k') setI(x=>Math.max(0,x-1));
    else if(e.key==='Enter') setMode('confirm'); else if(e.key==='d') setMode('dismiss'); else if(e.key==='l') later(); };
  const others=SD_INV.items.filter(x=>x!==it && x.state!=='dismissed' && sdLevel(x,SD_INV.viewer)!=='existence');
  const kbd=k=><span className="kbd" style={{marginLeft:6}}>{k}</span>;
  return (
    <div tabIndex={0} onKeyDown={onKey} style={{flex:1,overflowY:'auto',padding:'var(--space-3) var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-3)',outline:'none'}} aria-label="Review queue">
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-xs)'}} className="muted">
        <button className="btn btn-ghost btn-icon" aria-label="Previous" disabled={i===0} onClick={()=>setI(x=>x-1)}><Icon name="chevron_up" size={14}/></button>
        <span>{Math.min(i,queue.length-1)+1} of {queue.length}</span>
        <button className="btn btn-ghost btn-icon" aria-label="Next" disabled={i>=queue.length-1} onClick={()=>setI(x=>x+1)}><Icon name="chevron_down" size={14}/></button>
        <span style={{flex:1}}></span><span>J / K to move</span>
      </div>
      <div className="card" style={{padding:'var(--space-3-5)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
        <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}><SdStatePill s={it.state}/>{SD_INV.incoming.includes(it) && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>New since your last look</span>}{it.pattern && <span className="pill pill--sm" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}>Pattern-based</span>}</div>
        <SdItemView it={it}/>
        {it.note && <div style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>Your note: {it.note}</div>}
        {it.kind!=='file' && lvl==='full' && <button className="linkish" style={{...btnLink,alignSelf:'flex-start',fontSize:'var(--text-xs)'}} onClick={()=>it.kind==='travel'?sdOpenWs('travel',true):it.kind==='track'?sdOpenWs('telemetry',true):it.kind==='records'&&sdVariant()==='unified'?sdOpenItemInLens(it):it.kind==='records'||it.kind==='search'?sdRunAnalyze(it.title.match(/“(.+)”/)?it.title.match(/“(.+)”/)[1]:it.title.split(' with ')[1]||SD_SUBJECT.number):sdRunAnalyze(it.title)}>Open the evidence</button>}
        {it.kind==='file' && lvl==='full' && <button className="linkish" style={{...btnLink,alignSelf:'flex-start',fontSize:'var(--text-xs)'}} onClick={()=>window.__runSearch&&window.__runSearch(it.title.split('.')[0])}>Open the file in Explore</button>}
      </div>
      {!mode && <div style={{display:'flex',gap:'var(--space-2)',flexWrap:'wrap'}}>
        <button className="btn btn-primary" onClick={()=>setMode('confirm')}>Confirm as finding{kbd('↵')}</button>
        <button className="btn btn-secondary" onClick={later}>Come back to this{kbd('L')}</button>
        <button className="btn btn-ghost" onClick={()=>setMode('dismiss')}>Dismiss{kbd('D')}</button>
      </div>}
      {mode==='confirm' && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
        <label className="field-label" htmlFor="sd-rv-t">The finding, in one sentence</label>
        <input id="sd-rv-t" autoFocus value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&confirm()} placeholder="Something a reader can check against the evidence" style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
        <div role="radiogroup" aria-label="Confidence" style={{display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)'}}>
          <span className="muted">Confidence</span>
          {['Confirmed','Likely','Possible'].map(c=>{ const off=it.pattern&&c==='Confirmed'; return <label key={c} title={off?'A pattern alone can’t confirm a finding':undefined} style={{display:'flex',alignItems:'center',gap:4,opacity:off?.45:1,cursor:off?'not-allowed':'pointer'}}><input type="radio" disabled={off} checked={conf===c} onChange={()=>setConf(c)} style={{accentColor:'var(--accent)'}}/>{c}</label>; })}
        </div>
        <div style={{padding:'var(--space-2-5) var(--space-3)',borderRadius:9,background:'var(--background)',border:'1px solid var(--border)',fontSize:'var(--text-xs)',display:'flex',flexDirection:'column',gap:4}}>
          <div className="eyebrow">This finding rests on</div>
          <span>{lvl==='full'?it.title:'A restricted item ('+SD_POLICIES[it.policy].name+')'} · {sdSrc(it.source).split(' · ')[0]}</span>
          {(it.warnings||[]).map(w=><span key={w} style={{color:'var(--warning-foreground)'}}>⚠ {w}</span>)}
          {it.pattern && <span style={{color:'var(--warning-foreground)'}}>⚠ Pattern-based: it shows that something happened often, not why.</span>}
          {it.policy && <span className="muted">Readers without access will see this finding rests on 1 item they can’t see.</span>}
        </div>
        <details style={{fontSize:'var(--text-sm)'}}><summary style={{cursor:'pointer'}}>Attach evidence that doesn’t fit ({contra.length})</summary>
          <div style={{display:'flex',flexDirection:'column',gap:4,marginTop:'var(--space-2)'}}>{others.map(o=><label key={o.id} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-xs)'}}><input type="checkbox" checked={contra.includes(o.id)} onChange={()=>setContra(c=>c.includes(o.id)?c.filter(x=>x!==o.id):[...c,o.id])} style={{accentColor:'var(--accent)'}}/>{sdLevel(o,SD_INV.viewer)==='full'?o.title:o.category+' · restricted'}</label>)}</div>
        </details>
        <div style={{display:'flex',gap:'var(--space-2)'}}><button className="btn btn-primary" disabled={!text.trim()} onClick={confirm}>Save finding</button><button className="btn btn-ghost" onClick={()=>setMode(null)}>Cancel</button></div>
      </div>}
      {mode==='dismiss' && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <label className="field-label" htmlFor="sd-rv-r">Why dismiss it? It stays searchable and can be reopened.</label>
        <input id="sd-rv-r" autoFocus value={reason} onChange={e=>setReason(e.target.value)} onKeyDown={e=>e.key==='Enter'&&dismiss()} placeholder="e.g. unrelated: a family contact" style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
        <div style={{display:'flex',gap:'var(--space-2)'}}><button className="btn btn-primary" disabled={!reason.trim()} onClick={dismiss}>Dismiss</button><button className="btn btn-ghost" onClick={()=>setMode(null)}>Cancel</button></div>
      </div>}
    </div>
  );
}

// ---------- the investigation page ----------
const SD_LANES = [['calls','Calls','phone','var(--accent)'],['money','Money','bank','var(--brand-gold)'],['docs','Documents','file','var(--purple)'],['other','Entities & other','users','var(--secondary-foreground)']];
function sdLane(it){ if(it.kind==='travel') return 'travel'; if(it.kind==='track') return 'telemetry'; return it.kind==='records' ? (it.rkind==='calls'?'calls':'money') : it.kind==='file' ? 'docs' : 'other'; }
function InvestigationPage({setPage}){
  useSdTick();
  const inv=sdInvActive();
  const [side,setSide]=React.useState('account');
  const [exp,setExp]=React.useState(false);
  const [proposing,setProposing]=React.useState(null);
  const [view,setView]=React.useState(()=>{ const t=window.__sdInvTab; window.__sdInvTab=null; return t||'overview'; });
  const nCollected=SD_INV.items.filter(i=>i.state!=='dismissed'&&sdLevel(i,SD_INV.viewer)!=='hidden').length;
  const nReview=SD_INV.items.filter(i=>['unsorted','lead','later'].includes(i.state)&&sdLevel(i,SD_INV.viewer)!=='hidden').length+SD_INV.incoming.length;
  const [cq,setCq]=React.useState({a:'calls', win:'24', b:'payments over €50,000'});
  const viewer=SD_INV.viewer;
  const items=SD_INV.items.filter(i=>sdLevel(i,viewer)!=='hidden' && i.state!=='dismissed');
  const findings=items.filter(i=>i.state==='finding');
  // timeline window 25 Apr – 20 May
  const t0=Date.UTC(2026,3,25), t1=Date.UTC(2026,4,21), span=t1-t0;
  const x=t=>Math.max(0,Math.min(1,(t-t0)/span));
  const days=[]; for(let t=t0;t<t1;t+=864e5) days.push(t);
  const calls=SD_CALLS.filter(c=>c.other==='+357 96 555 018' && c.t>=t0 && c.t<t1);
  const runCorr=()=>{
    const pays=SD_TX.filter(t=>t.dir==='Out'&&t.eur>=50000&&t.t>=t0&&t.t<t1);
    const near=SD_CALLS.filter(c=>c.other==='+357 96 555 018'&&pays.some(p=>Math.abs(c.t-p.t)<=Number(cq.win)*36e5));
    SD_INV.correlations=[
      {id:'C1', title:near.length+' calls with +357 96 555 018 within '+cq.win+' hours of a payment over €50,000', detail:'Around '+pays.map(p=>sdShortDate(p.t)+' ('+sdEur(p.eur)+')').join(', ')+'. Built on items you can see.', policy:null},
      {id:'C2', title:'Calls within '+cq.win+' hours of the onward transfer', detail:'Built partly on the partner agency transfer record.', policy:'PA-7', category:'Correlation', meta:'Correlation lead · 15 May 2026', summary:'Calls within '+cq.win+' hours of the onward transfer.'},
    ];
    SD_INV.correlations.forEach(c=>{ if(!SD_INV.items.some(i=>i.id==='L-'+c.id)) SD_INV.items.unshift({id:'L-'+c.id, kind:'correlation', title:c.title, source:'Correlation · this investigation', t:null, added:'Just now', state:'lead', pattern:true, preview:c.detail, policy:c.policy, category:'Correlation lead', meta:c.meta, summary:c.summary}); });
    sdEmit(); window.__flash&&window.__flash('2 correlation leads added to Review');
  };
  return (
    <div>
      <PageHeader title="Investigation" setPage={setPage} wide crumbs={[{label:'Investigations',page:'investigations-list'},{label:inv.name}]}
        action={<React.Fragment>
          <label style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>View as
            <select value={viewer} onChange={e=>{ SD_INV.viewer=e.target.value; sdEmit(); }} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{SD_VIEWERS.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
          {sdInvGlobal() && <select aria-label="Investigation" value={SD_INV.active} onChange={e=>sdInvSetActive(e.target.value)} style={{height:32,maxWidth:260,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{SD_INV.list.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select>}
          <button className="btn btn-primary" onClick={()=>setExp(true)}><Icon name="download" size={14}/>Export account</button>
        </React.Fragment>}/>
      <SdInvReqBar setPage={setPage}/>
      {SD_INV.retracted.map(r=><div key={r.a} role="status" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-5)',background:'var(--warning-subtle)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)',color:'var(--warning-foreground)'}}><Icon name="alert" size={15}/>A shared link you accepted was retracted {r.when}: {r.a} → {r.b}. {r.why} {r.leads} lead went back to Review.</div>)}
      <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
        <SegControl variant="underline" tabs label="Investigation sections" value={view} onChange={setView} options={[['overview','Overview'],['collected','Collected',null,String(nCollected)],['review','Review',null,String(nReview)]]}/>
      </div>
      {view!=='overview' && <div style={{padding:'var(--space-5)',background:'rgba(248,250,252,.6)',minHeight:'calc(100vh - var(--app-top) - 110px)'}}><SdInvWork key={view} tab={view}/></div>}
      {view==='overview' && <React.Fragment>
      <div style={{display:'flex',minHeight:'calc(100vh - var(--app-top) - 107px)'}}>
        <section style={{flex:1,minWidth:0,padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)',background:'rgba(248,250,252,.6)'}}>
          <SdInvRecordSets/>
          <SdInvWorkspaces/>
          {/* lanes */}
          <div className="card card-pad">
            <SectionHead title="Timeline" sub={'25 Apr – 20 May 2026 · one lane per kind of evidence · viewing as '+SD_VIEWERS.find(v=>v.id===viewer).label} icon="history"/>
            <div style={{marginTop:'var(--space-3)',position:'relative'}}>
              <div style={{display:'grid',gridTemplateColumns:'140px 1fr',rowGap:'var(--space-2)'}}>
                <span></span>
                <div style={{position:'relative',height:16}}>{days.filter((d,k)=>k%5===0).map(d=><span key={d} className="muted" style={{position:'absolute',left:(x(d)*100)+'%',fontSize:10,whiteSpace:'nowrap'}}>{sdShortDate(d)}</span>)}</div>
                {(SD_V6()?[...SD_LANES,...SD_LANES_V6]:SD_LANES).map(([id,label,ic,col])=>(
                  <React.Fragment key={id}>
                    <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}><Icon name={ic} size={14}/>{label}</span>
                    <div style={{position:'relative',height:34,borderRadius:7,background:'var(--background)',border:'1px solid var(--border)'}}>
                      {id==='calls' && calls.map(c=><span key={c.id} title={sdWhen(c.t)} style={{position:'absolute',left:(x(c.t)*100)+'%',top:8,width:2,height:16,background:col,opacity:.5}}></span>)}
                      {items.filter(i=>i.t && sdLane(i)===id && i.t>=t0 && i.t<t1).map(i=>{ const lvl=sdLevel(i,viewer), lock=i.policy&&lvl!=='full';
                        return <span key={i.id} title={lock?(lvl==='existence'?'Restricted item':i.category+' · restricted'):i.title} style={{position:'absolute',left:'calc('+(x(i.t)*100)+'% - 7px)',top:9,width:14,height:14,borderRadius:lock?3:'50%',background:lock?'repeating-linear-gradient(45deg,#94A3B8 0 3px,#CBD5E1 3px 6px)':col,border:'2px solid #fff',boxShadow:'0 0 0 1px '+(lock?'#94A3B8':col)}}></span>; })}
                      {SD_V6() && <SdV6LaneMarks lane={id} x={x} t0={t0} t1={t1}/>}
                      {id==='money' && SD_TX.filter(t=>t.dir==='Out'&&t.eur>=50000&&t.t>=t0&&t.t<t1).map(t=><span key={t.id} title={sdDate(t.t)+' · '+sdMoney(t.amt,t.ccy)+' → '+t.cp} style={{position:'absolute',left:'calc('+(x(t.t)*100)+'% - 5px)',top:11,width:10,height:10,transform:'rotate(45deg)',background:col}}></span>)}
                    </div>
                  </React.Fragment>))}
              </div>
              <div className="muted" style={{display:'flex',gap:'var(--space-4)',fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}}><span>● evidence item</span><span>◆ payment over €50,000</span><span>▮ call with +357 96 555 018</span><span>▨ restricted</span></div>
            </div>
          </div>
          {/* correlation */}
          <div className="card card-pad">
            <SectionHead title="Correlate" sub="Runs on this investigation’s evidence. Results arrive as leads, never as findings." icon="graph-outline"/>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',marginTop:'var(--space-3)',fontSize:'var(--text-sm)'}}>
              Find
              <select value={cq.a} onChange={e=>setCq({...cq,a:e.target.value})} style={{height:32,borderRadius:7,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}><option value="calls">calls</option><option value="docs">documents</option></select>
              within
              <select value={cq.win} onChange={e=>setCq({...cq,win:e.target.value})} style={{height:32,borderRadius:7,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}><option value="6">6 hours</option><option value="24">24 hours</option><option value="48">48 hours</option></select>
              of
              <select value={cq.b} onChange={e=>setCq({...cq,b:e.target.value})} style={{height:32,borderRadius:7,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}><option>payments over €50,000</option><option>any transfer to Limassol ••4471</option></select>
              <button className="btn btn-primary" onClick={runCorr}>Run</button>
            </div>
            {SD_INV.correlations.length>0 && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-3)'}}>
              {SD_INV.correlations.map(c=>{ const it=SD_INV.items.find(i=>i.id==='L-'+c.id); if(!it||sdLevel(it,viewer)==='hidden') return null; return (
                <div key={c.id} style={{padding:'var(--space-2-5) var(--space-3)',borderRadius:9,border:'1px dashed var(--border-strong)'}}>
                  <SdItemView it={it}>{c.policy && <span className="pill pill--sm" style={{background:'var(--secondary)',color:'var(--secondary-foreground)',flex:'none'}}>Inherits {c.policy}</span>}</SdItemView>
                </div>); })}
            </div>}
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-3)',paddingTop:'var(--space-3)',borderTop:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
              <Icon name="arrow_left" size={14} style={{color:'var(--muted-foreground)'}}/><span className="muted" style={{flex:1}}>Reach back: don’t only test what you’ve collected.</span>
              <button className="btn btn-secondary" onClick={()=>{ const p=SD_TX.find(t=>t.cp==='Limassol acct ••4471'&&t.eur===240000); const ids=SD_CALLS.filter(c=>Math.abs(c.t-p.t)<=48*36e5).map(c=>c.id);
                sdInvAdd({kind:'records', rkind:'calls', title:ids.length+' calls, any number, 48 hours around the €240,000 transfer', source:'Analyze · Carrier records — May · linked', t:p.t-48*36e5, linked:true, preview:'All calls on the subject’s number from 13 to 17 May, pulled from Analyze for context.', ids}); }}>Get all calls 48 h around the €240,000 transfer</button>
            </div>
          </div>
        </section>
        <aside style={{width:400,flex:'none',borderLeft:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column'}}>
          <div className="seg-host" style={{height:45,flex:'none',padding:'0 var(--space-4)',borderBottom:'1px solid var(--border)'}}>
            <SegControl variant="underline" tabs label="Investigation side" value={side} onChange={setSide} options={[['account','Account of events',null,String(findings.length)],['links','Identity links',null,String(SD_INV.links.length)]]}/>
          </div>
          <div style={{flex:1,overflowY:'auto',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
            {side==='account' && <React.Fragment>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>Findings in order, each with its confidence and what it rests on.</div>
              <ol style={{margin:0,paddingLeft:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
                {findings.sort((a,b)=>(a.t||9e15)-(b.t||9e15)).map(f=>{ const lvl=sdLevel(f,viewer), lock=f.policy&&lvl!=='full'; return (
                  <li key={f.id} style={{fontSize:'var(--text-sm)'}}>
                    <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2)'}}><b style={{flex:1,fontWeight:'var(--weight-semibold)'}}>{lock&&lvl!=='summary'?'Restricted finding':f.finding.text}</b><SdConf c={f.finding.confidence}/></div>
                    <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:2}}>{f.t?sdDate(f.t)+' · ':''}{lock?'Rests on 1 item you can’t see ('+SD_POLICIES[f.policy].name+')':'Rests on: '+f.title}</div>
                    {f.finding.contra.length>0 && <div style={{fontSize:'var(--text-xs)',color:'var(--warning-foreground)',marginTop:2}}>Doesn’t fit: {f.finding.contra.map(id=>{ const o=SD_INV.items.find(i=>i.id===id); return o?(sdLevel(o,viewer)==='full'?o.title:'a restricted item'):''; }).join(', ')}</div>}
                  </li>); })}
              </ol>
              {!findings.length && <span className="muted" style={{fontSize:'var(--text-sm)'}}>No findings yet. Confirm leads in Review.</span>}
            </React.Fragment>}
            {side==='links' && <React.Fragment>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>Links you make here are local to this investigation. Propose one to share it with everyone.</div>
              {SD_INV.links.map(k=>(
                <div key={k.id} style={{padding:'var(--space-3)',borderRadius:10,border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',fontSize:'var(--text-sm)'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',flexWrap:'wrap'}}><b style={{fontWeight:'var(--weight-semibold)'}}>{k.a}</b><Icon name="arrow_right" size={13}/><b style={{fontWeight:'var(--weight-semibold)'}}>{k.b}</b></div>
                  <div style={{display:'flex',gap:'var(--space-1-5)',alignItems:'center'}}>
                    <span className="pill pill--sm" style={{background:k.status==='local'?'var(--secondary)':k.status==='proposed'?'var(--accent-subtle)':'var(--success-subtle)',color:k.status==='local'?'var(--secondary-foreground)':k.status==='proposed'?'var(--accent)':'var(--success-foreground)'}}>{{local:'Local',proposed:'Proposed · waiting for steward',shared:'Shared'}[k.status]}</span><SdConf c={k.confidence}/>
                    <span style={{flex:1}}></span>{k.status==='local' && <button className="btn btn-secondary" style={{height:28}} onClick={()=>setProposing(k)}>Propose to share</button>}
                  </div>
                  {k.rationale && <span className="muted" style={{fontSize:'var(--text-xs)'}}>{k.rationale}</span>}
                </div>))}
              <div className="eyebrow" style={{marginTop:'var(--space-2)'}}>Shared links offered to this investigation</div>
              {SD_INV.offered.map(o=>(
                <div key={o.id} style={{padding:'var(--space-3)',borderRadius:10,border:'1px solid '+(o.state==='accepted'?'#BBF7D0':'var(--border)'),background:o.state==='accepted'?'var(--success-subtle)':'#fff',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',fontSize:'var(--text-sm)'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',flexWrap:'wrap'}}><b style={{fontWeight:'var(--weight-semibold)'}}>{o.a}</b><Icon name="arrow_right" size={13}/><b style={{fontWeight:'var(--weight-semibold)'}}>{o.b}</b><SdConf c={o.confidence}/></div>
                  <span className="muted" style={{fontSize:'var(--text-xs)'}}>Proposed by {o.by}, approved by {o.steward} (steward). Basis: {o.basis}</span>
                  {o.state==='offered' ? <span style={{display:'flex',gap:'var(--space-2)'}}><button className="btn btn-secondary" style={{height:28}} onClick={()=>{ o.state='accepted'; sdEmit(); window.__flash&&window.__flash('Shared link accepted. It now counts in your correlations.'); }}>Accept</button><button className="btn btn-ghost" style={{height:28}} onClick={()=>{ o.state='ignored'; sdEmit(); }}>Not for this investigation</button></span>
                    : <span style={{fontSize:'var(--text-xs)',color:o.state==='accepted'?'var(--success-foreground)':'var(--muted-foreground)'}}>{o.state==='accepted'?'Accepted · used in correlations':'Not used here'}</span>}
                </div>))}
            </React.Fragment>}
          </div>
        </aside>
      </div>
      </React.Fragment>}
      {proposing && <SdProposeDialog link={proposing} onClose={()=>setProposing(null)}/>}
      {exp && <SdExportDialog onClose={()=>setExp(false)}/>}
    </div>
  );
}
function SdProposeDialog({link, onClose}){
  const [rat,setRat]=React.useState(link.rationale);
  const [conf,setConf]=React.useState(link.confidence);
  const [ev,setEv]=React.useState(link.evidence);
  const cands=SD_INV.items.filter(i=>i.state!=='dismissed' && sdLevel(i,'tyler')!=='existence');
  const indep=new Set(ev.map(id=>{ const i=SD_INV.items.find(x=>x.id===id); return i?i.source.split(' · ')[0]+(i.policy||''):id; })).size;
  return (
    <Dialog onClose={onClose} size={600} label="Propose a shared link">
      <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>Propose to share</h2>
        <div style={{fontSize:'var(--text-sm)'}}><b>{link.a}</b> → <b>{link.b}</b></div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>A phone-number steward decides. Until then the link stays local here, so your work goes on.</div>
        <label className="field-label" htmlFor="sd-pr-r">Why you think they’re the same</label>
        <textarea id="sd-pr-r" rows={3} value={rat} onChange={e=>setRat(e.target.value)} style={{borderRadius:8,border:'1px solid var(--border-strong)',padding:'var(--space-2) var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
        <div role="radiogroup" aria-label="Confidence" style={{display:'flex',gap:'var(--space-3)',fontSize:'var(--text-sm)'}}><span className="muted">Confidence</span>{['Confirmed','Likely','Possible'].map(c=><label key={c} style={{display:'flex',gap:4,alignItems:'center'}}><input type="radio" checked={conf===c} onChange={()=>setConf(c)} style={{accentColor:'var(--accent)'}}/>{c}</label>)}</div>
        <div className="eyebrow">Evidence to send with it</div>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)',maxHeight:200,overflowY:'auto'}}>{cands.map(i=><label key={i.id} style={{display:'flex',gap:'var(--space-2)',alignItems:'flex-start',fontSize:'var(--text-sm)'}}><input type="checkbox" checked={ev.includes(i.id)} onChange={()=>setEv(e=>e.includes(i.id)?e.filter(x=>x!==i.id):[...e,i.id])} style={{accentColor:'var(--accent)',marginTop:3}}/>
          <span>{i.title}{i.policy && <span className="muted"> · restricted: the steward sees “{i.summary}” unless they ask for more</span>}</span></label>)}</div>
        <div style={{fontSize:'var(--text-xs)',padding:'var(--space-2) var(--space-3)',borderRadius:8,background:indep>=2?'var(--success-subtle)':'var(--warning-subtle)',color:indep>=2?'var(--success-foreground)':'var(--warning-foreground)'}}>{indep} independent source{indep===1?'':'s'}. Proposals with at least two are approved faster.</div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)',padding:'var(--space-3) var(--space-5) var(--space-5)',borderTop:'1px solid var(--border)'}}>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!ev.length||!rat.trim()} onClick={()=>{ link.status='proposed'; link.rationale=rat; link.confidence=conf; link.evidence=ev;
          SD_STEWARD.proposals.unshift({id:'P'+(SD_STEWARD.proposals.length+3), from:'tyler', inv:sdInvActive().name, a:link.a, b:link.b, confidence:conf, type:'Phone numbers and devices', waited:'Just now', rationale:rat,
            evidence:ev.map(id=>{ const i=SD_INV.items.find(x=>x.id===id); return {title:i.title, src:i.source, indep:i.source.split(' · ')[0], policy:i.policy, summary:i.summary, category:i.category, meta:i.meta}; }), clash:null, reach:4, state:'open'});
          sdEmit(); onClose(); window.__flash&&window.__flash('Proposed to the phone-number stewards'); }}>Send proposal</button>
      </div>
    </Dialog>
  );
}
function SdExportDialog({onClose}){
  const [aud,setAud]=React.useState('case');
  const items=SD_INV.items.filter(i=>i.state==='finding'||i.state==='lead');
  const lv=items.map(i=>[i, i.policy?SD_POLICIES[i.policy].levels[aud]||'hidden':'full']);
  const cnt=l=>lv.filter(x=>x[1]===l).length;
  return (
    <Dialog onClose={onClose} size={600} label="Export account of events">
      <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>Export the account of events</h2>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Each item’s access policy decides what this audience sees.</div>
        <SegControl label="Audience" value={aud} onChange={setAud} options={SD_AUDIENCES.map(a=>[a.id,a.label])}/>
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          {lv.map(([i,l],k)=><div key={i.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2) var(--space-3)',borderTop:k?'1px solid var(--border)':0,fontSize:'var(--text-sm)'}}>
            <span style={{flex:1,minWidth:0,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',color:l==='hidden'?'var(--muted-foreground)':'var(--foreground)',textDecoration:l==='hidden'?'line-through':'none'}}>{i.state==='finding'?i.finding.text:i.title}</span>
            <span className="pill pill--sm" style={{background:l==='full'?'var(--success-subtle)':l==='hidden'?'var(--secondary)':'var(--warning-subtle)',color:l==='full'?'var(--success-foreground)':l==='hidden'?'var(--muted-foreground)':'var(--warning-foreground)'}}>{{full:'In full',summary:'Summary only',metadata:'Type and date only',existence:'Noted as withheld',hidden:'Left out'}[l]}</span></div>)}
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)',padding:'var(--space-3) var(--space-5) var(--space-5)',borderTop:'1px solid var(--border)'}}>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={()=>{ onClose(); window.__flash&&window.__flash('Exported for '+SD_AUDIENCES.find(a=>a.id===aud).label+': '+cnt('full')+' in full, '+(cnt('summary')+cnt('metadata')+cnt('existence'))+' limited, '+cnt('hidden')+' left out'); }}>Export</button>
      </div>
    </Dialog>
  );
}

// ---------- identity stewardship ----------
function StewardshipPage({setPage}){
  useSdTick();
  const [tab,setTab]=React.useState('open');
  const open=SD_STEWARD.proposals.filter(p=>p.state==='open'), done=SD_STEWARD.proposals.filter(p=>p.state!=='open');
  const [sel,setSel]=React.useState(open[0]&&open[0].id);
  const p=SD_STEWARD.proposals.find(x=>x.id===sel)||open[0];
  const [ask,setAsk]=React.useState(null); // 'back' | 'reject'
  const [txt,setTxt]=React.useState('');
  const [req,setReq]=React.useState({});
  const decide=(state, extra)=>{ p.state=state; Object.assign(p, extra||{}); setAsk(null); setTxt(''); const nx=SD_STEWARD.proposals.find(x=>x.state==='open'); setSel(nx&&nx.id); sdEmit();
    if(p.from==='tyler'){ const k=SD_INV.links.find(l=>l.a===p.a&&l.b===p.b); if(k) k.status= state==='approved'?'shared':'local'; } };
  const indep=p?new Set(p.evidence.map(e=>e.indep)).size:0;
  return (
    <div className="rise">
      <PageHeader title="Identity stewardship" setPage={setPage} crumbs={[{label:'Workspaces',page:'workspaces'},{label:'Phone numbers and devices · Financial accounts'}]}/>
      <div className="seg-host" style={{height:45,padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff'}}>
        <SegControl variant="underline" tabs label="Stewardship" value={tab} onChange={setTab} options={[['open','Proposals',null,String(open.length)],['done','Decided',null,String(done.length+2)]]}/>
      </div>
      {tab==='open' ? (
      <div style={{display:'flex',minHeight:'calc(100vh - var(--app-top) - 62px - 45px)'}}>
        <div style={{width:340,flex:'none',borderRight:'1px solid var(--border)',background:'#fff'}}>
          {open.map(x=><button key={x.id} onClick={()=>{ setSel(x.id); setAsk(null); }} style={{display:'flex',flexDirection:'column',gap:3,width:'100%',padding:'var(--space-3) var(--space-4)',border:0,borderBottom:'1px solid var(--border)',background:x.id===(p&&p.id)?'var(--accent-subtle)':'#fff',cursor:'pointer',fontFamily:'inherit',textAlign:'left',fontSize:'var(--text-sm)'}}>
            <span style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{x.a} → {x.b}</span>
            <span className="muted" style={{fontSize:'var(--text-xs)'}}>{x.type} · from {PEOPLE[x.from].name} · waiting {x.waited}</span>
            {x.clash && <span style={{fontSize:'var(--text-xs)',color:'var(--destructive-hover)'}}>Clashes with an earlier link</span>}
          </button>)}
          {!open.length && <EmptyState icon="check" title="No proposals waiting"/>}
        </div>
        {p && p.state==='open' ? <div style={{flex:1,minWidth:0,padding:'var(--space-5) var(--space-6)',display:'flex',flexDirection:'column',gap:'var(--space-4)',maxWidth:860}}>
          <div>
            <div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>{p.a} <span className="muted">→</span> {p.b}</div>
            <div className="muted" style={{fontSize:'var(--text-sm)'}}>Proposed by {PEOPLE[p.from].name} in “{p.inv}” · <SdConf c={p.confidence}/> · would be offered to {p.reach} investigations that hold these identifiers</div>
          </div>
          {p.clash && <div role="alert" style={{padding:'var(--space-3)',borderRadius:10,background:'var(--destructive-subtle, #FEF2F2)',color:'var(--destructive-hover)',fontSize:'var(--text-sm)',display:'flex',gap:'var(--space-2)'}}><Icon name="alert" size={16}/>{p.clash} Decide which holds before approving.</div>}
          <div className="card card-pad"><div className="eyebrow">Rationale</div><p style={{margin:'var(--space-1-5) 0 0',fontSize:'var(--text-sm)'}}>{p.rationale}</p></div>
          <div className="card card-pad">
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><div className="eyebrow">Evidence package</div><span style={{flex:1}}></span><span style={{fontSize:'var(--text-xs)',color:indep>=2?'var(--success-foreground)':'var(--warning-foreground)'}}>{indep} independent source{indep===1?'':'s'}</span></div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2-5)',marginTop:'var(--space-2-5)'}}>
              {p.evidence.map((e,k)=><div key={k} style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2-5)',fontSize:'var(--text-sm)'}}>
                <Icon name={e.policy?'lock':'file'} size={15} style={{color:'var(--secondary-foreground)',marginTop:2}}/>
                <div style={{flex:1}}>
                  {e.policy && !req[k+'ok'] ? <React.Fragment><b style={{fontWeight:'var(--weight-semibold)'}}>{e.category} · restricted</b><div className="muted" style={{fontSize:'var(--text-xs)'}}>{e.meta} · {SD_POLICIES[e.policy].name}</div><div style={{fontSize:'var(--text-xs)',marginTop:2}}>Access-safe summary: {e.summary}</div></React.Fragment>
                    : <React.Fragment><b style={{fontWeight:'var(--weight-semibold)'}}>{e.title}</b><div className="muted" style={{fontSize:'var(--text-xs)'}}>{e.src}{e.policy?' · read-only access until you decide, logged':''}</div></React.Fragment>}
                </div>
                {e.policy && !req[k+'ok'] && (req[k] ? <span className="muted" style={{fontSize:'var(--text-xs)'}}>Requested from {PEOPLE[p.from].name}… <button className="linkish" style={btnLink} onClick={()=>setReq(r=>({...r,[k+'ok']:true}))}>(simulate grant)</button></span>
                  : <button className="btn btn-secondary" style={{height:28}} onClick={()=>{ setReq(r=>({...r,[k]:true})); window.__flash&&window.__flash('Access to this item requested from '+PEOPLE[p.from].name+' · logged'); }}>Request access to this item</button>)}
              </div>)}
            </div>
          </div>
          {!ask && <div style={{display:'flex',gap:'var(--space-2)',flexWrap:'wrap'}}>
            <button className="btn btn-primary" onClick={()=>decide('approved')}>Approve</button>
            {p.confidence!=='Possible' && <button className="btn btn-secondary" onClick={()=>decide('approved',{confidence:p.confidence==='Confirmed'?'Likely':'Possible', lowered:true})}>Approve as {p.confidence==='Confirmed'?'Likely':'Possible'}</button>}
            <button className="btn btn-secondary" onClick={()=>setAsk('back')}>Send back with a question</button>
            <button className="btn btn-ghost" onClick={()=>setAsk('reject')}>Reject</button>
          </div>}
          {ask && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
            <label className="field-label" htmlFor="sd-st">{ask==='back'?'Your question for '+PEOPLE[p.from].name:'Why reject it? The proposer sees this.'}</label>
            <input id="sd-st" autoFocus value={txt} onChange={e=>setTxt(e.target.value)} style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
            <div style={{display:'flex',gap:'var(--space-2)'}}><button className="btn btn-primary" disabled={!txt.trim()} onClick={()=>decide(ask==='back'?'sent back':'rejected',{note:txt.trim()})}>{ask==='back'?'Send back':'Reject'}</button><button className="btn btn-ghost" onClick={()=>setAsk(null)}>Cancel</button></div>
          </div>}
        </div> : <div style={{flex:1,padding:'var(--space-6)'}}><EmptyState icon="check" title="All caught up"/></div>}
      </div>) : (
      <div className="page" style={{paddingTop:'var(--space-5)'}}>
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          {[...done, {a:'+44 7700 900456', b:'R. Hale (CFO, Helios)', state:'approved', from:'lena', confidence:'Confirmed', hist:'Approved by Maya O. · 12 Jun'}, {a:'+33 6 12 00 4480', b:'J. Martel', state:'retracted', from:'diego', confidence:'Likely', hist:'Retracted by Maya O. · 2 days ago · reassigned in March · 1 investigation notified'}].map((x,k)=>(
            <div key={k} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-5)',borderTop:k?'1px solid var(--border)':0,fontSize:'var(--text-sm)'}}>
              <span style={{flex:1}}><b style={{fontWeight:'var(--weight-semibold)'}}>{x.a} → {x.b}</b><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{x.hist||('From '+PEOPLE[x.from].name+(x.note?' · “'+x.note+'”':'')+(x.lowered?' · confidence lowered':''))}</span></span>
              <SdConf c={x.confidence}/><span className="pill pill--sm" style={{background:x.state==='approved'?'var(--success-subtle)':'var(--secondary)',color:x.state==='approved'?'var(--success-foreground)':'var(--secondary-foreground)'}}>{x.state}</span>
              {x.state==='approved' && <button className="btn btn-ghost" onClick={()=>window.__flash&&window.__flash('Retracted. Investigations that accepted it are notified and dependent findings go back to Review.')}>Retract</button>}
            </div>))}
        </div>
      </div>)}
    </div>
  );
}

if(!WORKSPACES.some(w=>w.id==='stewardship')) WORKSPACES.push({id:'stewardship', name:'Identity stewardship', icon:'account-check', color:'var(--success)', tint:'var(--success-subtle)', active:2, today:0, desc:'Decide which identity links are shared across investigations'});

Object.assign(window, { sdInvSetActive, SD_INV_STORE, SD_V4, SD_INV, SD_STEWARD, sdInvAdd, sdInvAddRecords, sdInvOpen, sdRunAnalyze, SdInvIcon, SdInvPanel, AnalyzeHome, AnalyzeResults, InvestigationPage, StewardshipPage, SdBridge });

// in Unified Explore there is no Analyze: records come from Explore
function sdSrc(s){ return ['unified','specialist','requirements','monitoring'].includes(sdVariant()) ? String(s||'').replace(/^Analyze\b/,'Explore') : s; }
// ---------- Variant 5 (Unified Explore): lenses are views, not saved objects ----------
// record ids an investigation item stands for (seeded items carry no ids, so derive them)
function sdInvItemIds(it){
  if(it.ids && it.ids.length) return it.ids;
  if(it.rkind==='calls'){ const n=(it.title.match(/\+[\d ]{8,}/)||[SD_SUBJECT.number])[0].trim();
    const want=parseInt((it.title.match(/^[\d,]+/)||['0'])[0].replace(/,/g,''),10);
    const ids=SD_CALLS.filter(c=>c.other===n && c.t>=Date.UTC(2026,4,8) && c.t<Date.UTC(2026,4,18)).map(c=>c.id);
    return want? ids.slice(0,want) : ids; }
  if(it.rkind==='transactions') return SD_TX.filter(t=>/Limassol/.test(t.cp)).map(t=>t.id);
  return [];
}
function sdOpenLens(o){
  const recs=sdRecords(o.kind, o.ids);
  const ds=o.datasets&&o.datasets.length?o.datasets:[...new Set(recs.map(r=>r.ds))];
  const lens=o.kind==='calls'?'Communications':'Financial';
  window.__sdLens={id:'LV'+Date.now(), kind:o.kind, ids:o.ids, q:o.q||null, datasets:ds, total:o.ids.length, filters:o.filters||[], linked:!!o.linked, fromInv:!!o.fromInv,
    name:o.name || ((o.q?'“'+o.q+'”':ds.length===1?SD_DS[ds[0]].name:o.ids.length.toLocaleString()+' records')+' · '+lens+' lens')};
  window.__setPage && window.__setPage('lens'); window.scrollTo({top:0});
}
function sdOpenItemInLens(it){ sdOpenLens({kind:it.rkind, ids:sdInvItemIds(it), fromInv:true, linked:it.linked, name:it.title+' · '+(it.rkind==='calls'?'Communications':'Financial')+' lens'}); }
function SdLensPage({setPage}){
  const L=window.__sdLens;
  const a=React.useMemo(()=>L&&({...L}),[L&&L.id]);
  if(!a) return <div className="page"><EmptyState title="No records open" sub="Open records from Explore or an investigation."/></div>;
  return <SdAnalysis a={a} ws={a.kind==='calls'?'comms':'finance'} setPage={setPage} back={()=>setPage('explore')}/>;
}
// record sets held by the active investigation, each opening in its lens
function SdInvRecordSets(){
  useSdTick();
  if(sdVariant()!=='unified') return null;
  const viewer=SD_INV.viewer;
  const sets=SD_INV.items.filter(i=>i.kind==='records' && i.state!=='dismissed');
  return (
    <div className="card card-pad">
      <SectionHead title="Record sets" sub="Records this investigation holds. Open one in its lens to work on it; leads you find come back to Review." icon="table"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:'var(--space-2)',marginTop:'var(--space-3)'}}>
        {sets.map(it=>{ const lvl=sdLevel(it,viewer), ok=lvl==='full';
          return <div key={it.id} style={{border:'1px solid var(--border)',borderRadius:10,padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:4}}>
            <span className="eyebrow" style={{display:'flex',alignItems:'center',gap:4}}><Icon name={ok?SD_KIND[it.rkind].icon:'lock'} size={12}/>{ok?(it.rkind==='calls'?'Communications':'Financial'):'Restricted'} · {it.linked?'linked':'snapshot'}</span>
            <span style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-sm)'}}>{ok?it.title:(lvl==='existence'?'Restricted record set':it.category||'Restricted record set')}</span>
            {ok ? <button className="linkish" style={{...btnLink,alignSelf:'flex-start',fontSize:'var(--text-xs)'}} onClick={()=>sdOpenItemInLens(it)}>Open in lens →</button>
              : <span className="muted" style={{fontSize:'var(--text-xs)'}}>{it.policy} · request access to open</span>}
          </div>; })}
      </div>
    </div>
  );
}
Object.assign(window, { sdInvItemIds, sdOpenLens, sdOpenItemInLens, SdLensPage, SdInvRecordSets });

// ---------- all investigations ----------
const SD_INV_META={'INV-7':{lead:'tyler', team:['tyler','lena','priya'], updated:'Just now', status:'Open'},'INV-9':{lead:'lena', team:['lena','diego'], updated:'4 days ago', status:'Open'}};
function InvestigationsListPage({setPage}){
  useSdTick();
  const open=id=>{ sdInvSetActive(id); setPage('investigation'); };
  return (
    <div>
      <PageHeader title="Investigations" setPage={setPage} wide action={<React.Fragment><button className="btn btn-secondary" onClick={()=>setPage('stewardship')}><Icon name="check" size={14}/>Steward queue</button><button className="btn btn-primary" onClick={()=>SD_V7()?sdStartDraft({}):window.__flash&&window.__flash('New investigation created')}><Icon name="plus" size={14}/>{SD_V7()?'New draft':'New investigation'}</button></React.Fragment>}/>
      <div className="page" style={{display:'flex',flexDirection:'column',gap:'var(--space-3)',paddingTop:'var(--space-5)'}}>
        {SD_INV.list.map(inv=>{ const m=SD_INV_META[inv.id]||{team:['tyler'],updated:'—',status:'Open',lead:'tyler'}; const act=inv.id===SD_INV.active;
          const n=act?SD_INV.items.length:12, rev=act?SD_INV.items.filter(i=>['unsorted','lead','later'].includes(i.state)).length+SD_INV.incoming.length:3, fnd=act?SD_INV.items.filter(i=>i.state==='finding').length:2;
          return <button key={inv.id} onClick={()=>open(inv.id)} className="card card-hover" style={{padding:'var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-4)',textAlign:'left',cursor:'pointer',fontFamily:'inherit'}}>
            <span style={{width:40,height:40,borderRadius:10,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="briefcase-search" size={20}/></span>
            <span style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:2}}>
              <span style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}><b style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{inv.name}</b>{SD_V7() && <span className="pill pill--sm" style={{background:inv.status==='draft'?'var(--purple-subtle)':'var(--success-subtle)',color:inv.status==='draft'?'var(--purple)':'var(--success-foreground)'}}>{inv.status==='draft'?'Draft':'Case'}</span>}{act && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>Where new items go</span>}</span>
              <span className="muted" style={{fontSize:'var(--text-sm)'}}>{inv.id}{SD_V7()&&inv.req?' · for '+inv.req:''} · led by {PEOPLE[m.lead].name} · updated {m.updated}</span>
            </span>
            <span style={{display:'flex',gap:'var(--space-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}><span><b style={{color:'var(--foreground)'}}>{n}</b> items</span><span><b style={{color:'var(--foreground)'}}>{rev}</b> to review</span><span><b style={{color:'var(--foreground)'}}>{fnd}</b> {fnd===1?'finding':'findings'}</span></span>
            <AvatarStack ids={m.team}/>
          </button>; })}
      </div>
    </div>
  );
}
Object.assign(window, { InvestigationsListPage });
