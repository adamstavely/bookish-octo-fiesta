// sd_v7.jsx — Variant 7: Requirements-led.
// Requirements (synced, read-only) are the top of the model. The answer to a requirement is a set of people
// and organizations with assessed access, connected by evidence-backed relationships. Work happens in drafts
// that become cases; packets are what's delivered. Travel and tracks open in viewers. Data science gets a
// methods workbench.

const SD_CONF_COL = {Confirmed:'var(--success-foreground)', Likely:'var(--accent)', Possible:'var(--warning-foreground)'};
const SD_PRI = {P1:{bg:'#FEE2E2',fg:'#B91C1C'}, P2:{bg:'var(--warning-subtle)',fg:'var(--warning-foreground)'}, P3:{bg:'var(--secondary)',fg:'var(--secondary-foreground)'}};

// ======================= PEOPLE & ORGANIZATIONS =======================
const SD_ENT = {
  sbj:     {name:'Marcus A. Delacroix', type:'person', sub:'Finance director, Meridian Logistics', ids:['+44 7700 900123','Passport FR 19FV40213','SBJ-4471-K'], q:'Delacroix', travel:'sbj'},
  hale:    {name:'Richard Hale', type:'person', sub:'CFO, Helios Holdings', ids:['+44 7700 900456','Passport GB 551203988'], q:'Hale', travel:'hale'},
  kyr:     {name:'A. Kyriakou', type:'person', sub:'Holder of Limassol acct ••4471', ids:['CY17 0020 0128 … 4471'], q:'Kyriakou'},
  num:     {name:'+357 96 555 018', type:'number', sub:'Cyprus mobile · subscriber unknown', ids:['+357 96 555 018'], q:'+357 96 555 018'},
  mer:     {name:'Meridian Logistics', type:'org', sub:'Freight forwarder · Lyon', ids:['SIREN 812 334 905'], q:'Meridian'},
  leman:   {name:'Banque Léman', type:'org', sub:'Private bank · Geneva', ids:['+41 22 700 3115'], q:'Banque Léman'},
  kyrenia: {name:'Kyrenia Marine Ltd', type:'org', sub:'Owns KYRENIA STAR; sister company Kyrenia Air Charter operates 9H-VJX', ids:['HE 401227'], q:'Kyrenia', tracks:true},
  vasquez: {name:'Vasquez Trading FZE', type:'org', sub:'Trading company · Dubai', ids:['+971 4 555 0192'], q:'Vasquez'},
};
const SD_ENT_ICON = {person:'users', org:'domain', number:'phone'};

// ======================= REQUIREMENTS (synced, read-only) =======================
const SD_REQS = [
  {id:'REQ-2041', pri:'P1', owner:'tyler', due:'Review 30 Jun', text:'Identify people and organizations with access to the movement of funds between Meridian Logistics and accounts in Limassol.',
    assess:[
      {ent:'sbj', conf:'Confirmed', access:'Authorises Meridian’s outgoing payments; sent the wire instructions for the €240,000 transfer.', ev:['Lyon_office_wire_instructions_FINAL.eml','21 payments to Limassol acct ••4471 (bank export)','Cyprus trip 11–14 May (travel records)'], packet:'PK-18'},
      {ent:'leman', conf:'Likely', access:'Holds Meridian’s Swiss accounts; its relationship manager met Delacroix in Geneva, 2–3 May.', ev:['Calls with +41 22 700 3115','Geneva trip 2–3 May'], packet:'PK-18'},
      {ent:'kyr', conf:'Likely', access:'Holds the receiving account in Limassol; paid for Delacroix’s car hire there.', ev:['Account opening form (restricted · FI-3)','Car hire, Limassol, 11–13 May'], packet:null},
      {ent:'num', conf:'Likely', access:'Late-night contact before each transfer; locally linked to A. Kyriakou.', ev:['616 calls and messages, 335 late at night','Identity link · local · Likely'], packet:null},
      {ent:'hale', conf:'Possible', access:'Travels with Delacroix; may see the Helios side of the payments.', ev:['Co-travel: 4 overlaps, booked separately'], packet:null},
      {ent:'kyrenia', conf:'Possible', access:'Its yacht went dark off Limassol the night before the transfer; its jet flies Geneva → Larnaca.', ev:['AIS off 6 h 10 min, 14–15 May','9H-VJX, 5 Larnaca arrivals near payments'], packet:null},
    ],
    edges:[
      ['sbj','mer','Finance director','Confirmed',['Company registry extract']],
      ['sbj','leman','Met in Geneva · 3 calls','Likely',['Hôtel Bristol stay 2–3 May','Calls with +41 22 700 3115']],
      ['sbj','hale','Travelled together 4×','Likely',['EZY1386, 2 May','A3 611, 11 May','Hôtel Bristol','Amara Hotel']],
      ['sbj','num','616 calls · 335 at night','Confirmed',['Carrier records — May, June','iPhone 15 Pro call log (EV-2041)']],
      ['num','kyr','Identity link · local','Likely',['How did the Q2 retainer reach Limassol? · proposed for sharing']],
      ['mer','kyr','21 payments · €1.39 M','Confirmed',['Meridian bank statement export'],.28],
      ['kyr','sbj','Paid his car hire','Possible',['Europecar Limassol, 11–13 May']],
      ['kyrenia','kyr','Same registered address','Possible',['Cyprus companies registry']],
    ],
    gaps:[
      {id:'G1', text:'Where the money goes after Limassol acct ••4471', why:'The bank export only covers Meridian’s side.', ask:'Cypriot bank records for acct ••4471', state:'open'},
      {id:'G2', text:'Private flights Geneva → Cyprus carry no passenger data', why:'Delacroix left Geneva through the eGate at 06:41 on 4 Jun; no flight record matches.', ask:'Passenger data from business-aviation operators at GVA', state:'open'},
      {id:'G3', text:'Subscriber for +357 96 555 018', why:'The only link to Kyriakou is a local, Likely identity link.', ask:'Subscriber record from the Cyprus carrier', state:'sent'},
    ],
    invs:['INV-7'], packets:[{id:'PK-18', when:'28 May', to:'Requirement owner', ents:['sbj','leman'], n:7}]},
  {id:'REQ-2057', pri:'P1', owner:'tyler', due:'Review 15 Jul', text:'Identify who controls charter aviation and vessel movements used by Kyrenia-registered companies in the Eastern Mediterranean.',
    assess:[{ent:'kyrenia', conf:'Likely', access:'Owns KYRENIA STAR; sister company operates 9H-VJX.', ev:['Cyprus companies registry','AIS ownership record'], packet:null}],
    edges:[['kyrenia','kyr','Same registered address','Possible',['Cyprus companies registry']]],
    gaps:[{id:'G4', text:'Who books and flies 9H-VJX', why:'We hold the aircraft’s tracks, not its passengers or crew.', ask:'Crew and passenger lists from the operator', state:'open'}],
    invs:['INV-11'], packets:[]},
  {id:'REQ-1988', pri:'P2', owner:'lena', due:'Review 8 Jul', text:'Identify who approves and who benefits from Vasquez Trading’s freight invoicing.',
    assess:[{ent:'vasquez', conf:'Likely', access:'Issues the freight invoices Meridian pays.', ev:['12 invoices'], packet:'PK-15'},{ent:'sbj', conf:'Possible', access:'Approves Meridian’s side of the invoices.', ev:['Approval emails'], packet:null}],
    edges:[['vasquez','mer','Invoices Meridian','Confirmed',['12 invoices']]], gaps:[], invs:['INV-9'], packets:[{id:'PK-15', when:'2 May', to:'Requirement owner', ents:['vasquez'], n:4}]},
  {id:'REQ-2110', pri:'P2', owner:'priya', due:'Review 22 Jul', text:'Identify intermediaries handling Helios Holdings’ offshore payments.',
    assess:[{ent:'hale', conf:'Possible', access:'CFO; signs off offshore payments.', ev:['Board minutes, May'], packet:null}], edges:[], gaps:[{id:'G5', text:'No Helios bank data', why:'Only the voluntary wire records are held.', ask:'Helios bank statements', state:'open'}], invs:[], packets:[]},
  {id:'REQ-2102', pri:'P2', owner:'tyler', due:'New · assigned today', text:'Identify freight forwarders in Lyon used to move goods to sanctioned destinations.', assess:[], edges:[], gaps:[], invs:[], packets:[]},
];
function sdReq(id){ return SD_REQS.find(r=>r.id===id); }
function sdOpenReq(id){ window.__sdReq=id; window.__setPage&&window.__setPage('requirement'); window.scrollTo({top:0}); }
function sdOpenProfile(id){ window.__sdProfile=id; window.__setPage&&window.__setPage('sdentity'); window.scrollTo({top:0}); }
function SdPri({p}){ const c=SD_PRI[p]; return <span className="pill pill--sm" style={{background:c.bg,color:c.fg,flex:'none'}}>{p}</span>; }
function SdReqCoverage({r, wide}){
  const n=k=>r.assess.filter(a=>a.conf===k).length, tot=r.assess.length;
  return <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>
    <span style={{display:'inline-flex',width:wide?140:90,height:8,borderRadius:4,overflow:'hidden',background:'var(--secondary)'}}>
      {['Confirmed','Likely','Possible'].map(k=><span key={k} style={{width:(n(k)/Math.max(6,tot)*100)+'%',background:SD_CONF_COL[k]}}></span>)}</span>
    <span><b>{tot}</b> <span className="muted">{tot===1?'entity':'people & orgs'}</span></span></span>;
}

// ======================= DRAFTS, CASES, PACKETS =======================
// investigation status and requirement live on the list entries
function sdInvMeta(id){ return SD_INV.list.find(i=>i.id===id)||{}; }
function sdInvIsDraft(){ return SD_V7() && sdInvMeta(SD_INV.active).status==='draft'; }
let SD_DRAFT_N=11;
function sdStartDraft({name, req, item}){
  const id='INV-'+(++SD_DRAFT_N);
  SD_INV.list.push({id, name:name||'Untitled draft', status:'draft', req:req||null});
  SD_INV_STORE[id]={items:item?[{id:'D'+SD_DRAFT_N, added:'Just now', state:'unsorted', ...item}]:[], incoming:[], links:[], offered:[], retracted:[], correlations:[]};
  sdInvSetActive(id);
  window.__flash&&window.__flash('Draft started · private to you');
  window.__setPage&&window.__setPage('investigation'); window.scrollTo({top:0});
}
function SdStartDraftBtn({what}){
  return <button className="btn btn-secondary" onClick={()=>sdStartDraft(what())}><Icon name="plus" size={14}/>Start a draft</button>;
}
function SdInvReqBar({setPage}){
  useSdTick();
  const [promo,setPromo]=React.useState(false);
  const [pk,setPk]=React.useState(false);
  if(!SD_V7()) return null;
  const m=sdInvMeta(SD_INV.active), r=m.req&&sdReq(m.req), draft=m.status==='draft';
  return <React.Fragment>
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-5)',borderBottom:'1px solid var(--border)',background:draft?'#F5F3FF':'#fff',fontSize:'var(--text-sm)'}}>
      <span className="pill pill--sm" style={{background:draft?'var(--purple-subtle)':'var(--success-subtle)',color:draft?'var(--purple)':'var(--success-foreground)'}}>{draft?'Draft · private to you':'Case'}</span>
      {r ? <button className="linkish" style={{...btnLink,display:'inline-flex',gap:6,alignItems:'center',minWidth:0}} onClick={()=>sdOpenReq(r.id)}><SdPri p={r.pri}/><b style={{whiteSpace:"nowrap"}}>{r.id}</b><span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:560}}>{r.text}</span></button>
        : <span className="muted">Not tied to a requirement yet</span>}
      <span style={{flex:1}}></span>
      {draft && <span className="muted" style={{fontSize:'var(--text-xs)'}}>Review, findings and stewardship switch on when it becomes a case.</span>}
      {draft && <button className="btn btn-primary" onClick={()=>setPromo(true)}>Promote to case</button>}
      <button className="btn btn-secondary" onClick={()=>setPk(true)}><Icon name="package-variant" size={14}/>Build packet</button>
    </div>
    {promo && <SdPromoteDialog onClose={()=>setPromo(false)}/>}
    {pk && <SdPacketDialog reqId={(m.req)||'REQ-2041'} onClose={()=>setPk(false)}/>}
  </React.Fragment>;
}
function SdDraftReviewNote(){
  return <div className="card" style={{maxWidth:820,margin:'0 auto',padding:'var(--space-6)',textAlign:'center',display:'flex',flexDirection:'column',gap:'var(--space-2)',alignItems:'center'}}>
    <Icon name="lock" size={22}/><b>Review starts when this draft becomes a case</b>
    <span className="muted" style={{fontSize:'var(--text-sm)',maxWidth:480}}>A draft is your working pile while you explore. Everything keeps its source from the start, so promoting it loses nothing.</span></div>;
}
function SdPromoteDialog({onClose}){
  const m=sdInvMeta(SD_INV.active);
  const [name,setName]=React.useState(m.name.replace(/^Draft · /,''));
  const [req,setReq]=React.useState(m.req||'REQ-2057');
  const [team,setTeam]=React.useState(['tyler']);
  return <Dialog onClose={onClose} size={560} label="Promote to case">
    <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>Promote to case</h2>
      <label style={{display:'flex',flexDirection:'column',gap:4,fontSize:'var(--text-sm)'}}>Name<input value={name} onChange={e=>setName(e.target.value)} style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit'}}/></label>
      <label style={{display:'flex',flexDirection:'column',gap:4,fontSize:'var(--text-sm)'}}>Requirement<select value={req} onChange={e=>setReq(e.target.value)} style={{height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit'}}>{SD_REQS.map(r=><option key={r.id} value={r.id}>{r.id} · {r.text.slice(0,70)}…</option>)}</select></label>
      <div style={{fontSize:'var(--text-sm)'}}>Team<div style={{display:'flex',gap:'var(--space-3)',marginTop:4}}>{['tyler','lena','priya','maya'].map(p=><label key={p} style={{display:'flex',gap:4}}><input type="checkbox" checked={team.includes(p)} onChange={()=>setTeam(t=>t.includes(p)?t.filter(x=>x!==p):[...t,p])}/>{PEOPLE[p].name}</label>)}</div></div>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>Everything collected comes with it. Review, findings, identity links and stewardship switch on.</div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!name.trim()} onClick={()=>{ Object.assign(m,{name:name.trim(), status:'case', req}); const r=sdReq(req); if(!r.invs.includes(m.id)) r.invs.push(m.id); sdEmit(); window.__flash&&window.__flash('Promoted to case · '+team.length+' on the team'); onClose(); }}>Promote</button></div>
    </div></Dialog>;
}
function SdPacketDialog({reqId, onClose}){
  const r=sdReq(reqId);
  const [sel,setSel]=React.useState(()=>r.assess.filter(a=>!a.packet&&a.conf!=='Possible').map(a=>a.ent));
  const [aud,setAud]=React.useState('Requirement owner');
  return <Dialog onClose={onClose} size={620} label="Build packet">
    <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>Build packet for {r.id}</h2>
      <div className="muted" style={{fontSize:'var(--text-sm)'}}>{r.text}</div>
      <div className="eyebrow">People and organizations to include</div>
      {r.assess.map(a=>{ const E=SD_ENT[a.ent]; return <label key={a.ent} style={{display:'flex',gap:'var(--space-2)',alignItems:'flex-start',fontSize:'var(--text-sm)',padding:'var(--space-2)',borderRadius:8,border:'1px solid var(--border)'}}>
        <input type="checkbox" checked={sel.includes(a.ent)} onChange={()=>setSel(s=>s.includes(a.ent)?s.filter(x=>x!==a.ent):[...s,a.ent])} style={{marginTop:3}}/>
        <span style={{flex:1}}><b>{E.name}</b> <span style={{color:SD_CONF_COL[a.conf]}}>· {a.conf}</span>{a.packet && <span className="muted"> · already in {a.packet}</span>}<br/><span className="muted">{a.access} · {a.ev.length} evidence items</span></span></label>; })}
      <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>For<select value={aud} onChange={e=>setAud(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit'}}>{['Requirement owner','Partner agency','Case team'].map(x=><option key={x}>{x}</option>)}</select></label>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>Restricted evidence is included only at the level the audience may see.</div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!sel.length} onClick={()=>{ const id='PK-'+(19+SD_REQS.reduce((s,x)=>s+x.packets.length,0)-2); const n=r.assess.filter(a=>sel.includes(a.ent)).reduce((s,a)=>s+a.ev.length,0);
          r.packets.unshift({id, when:'Just now', to:aud, ents:sel, n}); r.assess.forEach(a=>{ if(sel.includes(a.ent)) a.packet=id; }); sdEmit(); window.__flash&&window.__flash(id+' delivered to '+aud+' · '+r.id+' coverage updated'); onClose(); }}>Deliver packet</button></div>
    </div></Dialog>;
}

// ======================= REQUIREMENTS PAGES =======================
function RequirementsPage({setPage}){
  useSdTick();
  const [mine,setMine]=React.useState(true);
  const list=SD_REQS.filter(r=>!mine||r.owner==='tyler');
  return <div>
    <PageHeader title="Requirements" setPage={setPage} wide action={<span className="muted" style={{fontSize:'var(--text-sm)',display:'flex',alignItems:'center',gap:6}}><Icon name="sync" size={14}/>Synced from the requirements system · read-only here · 07:00 today</span>}/>
    <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
      <SegControl variant="underline" tabs label="Requirements" value={mine?'mine':'all'} onChange={v=>setMine(v==='mine')} options={[['mine','Assigned to me',null,String(SD_REQS.filter(r=>r.owner==='tyler').length)],['all','All',null,String(SD_REQS.length)]]}/>
    </div>
    <div className="page" style={{paddingTop:'var(--space-5)'}}>
      <section className="card" style={{padding:0,overflow:'hidden'}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:'var(--text-sm)'}}>
          <thead><tr style={{textAlign:'left',color:'var(--secondary-foreground)'}}>{['Requirement','Assigned','Coverage','Gaps','Work','Last packet'].map(h=><th key={h} style={{padding:'var(--space-2-5) var(--space-4)',fontWeight:'var(--weight-medium)',borderBottom:'1px solid var(--border)'}}>{h}</th>)}</tr></thead>
          <tbody>{list.map(r=><tr key={r.id} onClick={()=>sdOpenReq(r.id)} style={{cursor:'pointer'}} className="row-hover">
            <td style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)',maxWidth:520}}><div style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}><SdPri p={r.pri}/><b style={{color:'var(--accent)'}}>{r.id}</b><span className="muted">· {r.due}</span></div><div style={{marginTop:2,color:'var(--foreground)'}}>{r.text}</div></td>
            <td style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{r.owner?PEOPLE[r.owner].name:<span className="pill pill--sm" style={{background:'var(--warning-subtle)',color:'var(--warning-foreground)'}}>Unassigned</span>}</td>
            <td style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}><SdReqCoverage r={r}/></td>
            <td style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{r.gaps.filter(g=>g.state==='open').length||<span className="muted">—</span>}</td>
            <td style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{r.invs.length?r.invs.map(id=>{ const m=sdInvMeta(id); return <div key={id} className="muted">{m.status==='draft'?'Draft':'Case'} · {id}</div>; }):<span className="muted">—</span>}</td>
            <td style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{r.packets[0]?r.packets[0].id+' · '+r.packets[0].when:<span className="muted">—</span>}</td>
          </tr>)}</tbody>
        </table>
      </section>
    </div>
  </div>;
}
function SdReqHomeStrip({setPage}){
  useSdTick();
  const mine=SD_REQS.filter(r=>r.owner==='tyler');
  return <div className="page" style={{paddingBottom:0,paddingTop:'var(--space-5)'}}>
    <section className="card card-pad">
      <SectionHead title="My requirements" sub="How close each one is, and what’s new since you last looked" icon="target" action={<button className="btn btn-ghost" onClick={()=>setPage('requirements')}>All requirements<Icon name="arrow_right" size={14}/></button>}/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3)',marginTop:'var(--space-3)'}}>
        {mine.map(r=><button key={r.id} className="card card-hover" onClick={()=>sdOpenReq(r.id)} style={{padding:'var(--space-3-5)',textAlign:'left',cursor:'pointer',fontFamily:'inherit',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
          <span style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}><SdPri p={r.pri}/><b style={{color:'var(--foreground)'}}>{r.id}</b><span className="muted" style={{fontSize:'var(--text-xs)'}}>{r.due}</span></span>
          <span style={{fontSize:'var(--text-sm)',color:'var(--foreground)'}}>{r.text}</span>
          <span style={{display:'flex',gap:'var(--space-3)',alignItems:'center',flexWrap:'wrap'}}><SdReqCoverage r={r}/>
            {r.id==='REQ-2041' && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>1 new watch alert</span>}
            {r.invs.some(id=>sdInvMeta(id).status==='draft') && <span className="pill pill--sm" style={{background:'var(--purple-subtle)',color:'var(--purple)'}}>Draft in progress</span>}</span>
        </button>)}
      </div>
    </section></div>;
}
function SdReqNetwork({r, onPick, picked}){
  const ents=[...new Set(r.edges.flatMap(e=>[e[0],e[1]]))];
  const POS={sbj:[380,190],mer:[380,360],leman:[140,300],hale:[140,90],num:[620,300],kyr:[620,110],kyrenia:[860,190],vasquez:[140,190]};
  const W=980,H=420;
  return <svg viewBox={'0 0 '+W+' '+H} style={{width:'100%',display:'block'}} role="img" aria-label="Network of people and organizations">
    {r.edges.map((e,i)=>{ const [a,b]=[POS[e[0]],POS[e[1]]]; if(!a||!b) return null; const f=e[5]||.5, mx=a[0]+(b[0]-a[0])*f, my=a[1]+(b[1]-a[1])*f; const on=picked===i;
      return <g key={i} onClick={()=>onPick(i)} style={{cursor:'pointer'}}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth={14}/>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={on?'var(--accent)':SD_CONF_COL[e[3]]} strokeWidth={on?3.5:2} strokeDasharray={e[3]==='Possible'?'5 5':null} opacity={on?1:.75}/>
        <rect x={mx-82} y={my-11} width={164} height={22} rx={11} fill="#fff" stroke={on?'var(--accent)':'var(--border)'}/>
        <text x={mx} y={my+4} fontSize="11.5" textAnchor="middle" fill={on?'var(--accent)':'#475569'}>{e[2]}</text></g>; })}
    {ents.map(k=>{ const p=POS[k]; if(!p) return null; const E=SD_ENT[k];
      return <g key={k} onClick={()=>sdOpenProfile(k)} style={{cursor:'pointer'}}>
        {E.type==='org' ? <rect x={p[0]-26} y={p[1]-26} width={52} height={52} rx={12} fill="#fff" stroke="#334155" strokeWidth={2}/> : <circle cx={p[0]} cy={p[1]} r={26} fill="#fff" stroke={k==='sbj'?'var(--accent)':'#334155'} strokeWidth={k==='sbj'?3:2}/>}
        <text x={p[0]} y={p[1]+5} fontSize="14" textAnchor="middle" fill="#334155" fontWeight="700">{E.type==='number'?'☎':E.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</text>
        <text x={p[0]} y={p[1]+44} fontSize="12.5" textAnchor="middle" fill="#0F172A" fontWeight="600">{E.name}</text></g>; })}
  </svg>;
}
function RequirementPage({setPage}){
  useSdTick();
  const r=sdReq(window.__sdReq)||SD_REQS[0];
  const [tab,setTab]=React.useState('ents');
  const [edge,setEdge]=React.useState(null);
  const [pk,setPk]=React.useState(false);
  const watches=r.id==='REQ-2041'?SD_TR.watches.filter(w=>w.id!=='W2'):r.id==='REQ-2057'?[{id:'WT', what:'9H-VJX · any movement', by:'You', alerts:[{t:SD_U(2026,6,4,7,20), text:'Departed Geneva for Larnaca'}]}]:[];
  return <div>
    <PageHeader title={r.id} setPage={setPage} wide crumbs={[{label:'Requirements',page:'requirements'},{label:r.id}]}
      action={<React.Fragment>
        <button className="btn btn-secondary" onClick={()=>sdStartDraft({name:'Draft · '+r.id, req:r.id})}><Icon name="plus" size={14}/>Start a draft</button>
        <button className="btn btn-primary" disabled={!r.assess.length} onClick={()=>setPk(true)}><Icon name="package-variant" size={14}/>Build packet</button></React.Fragment>}/>
    <div style={{padding:'var(--space-4) var(--space-5)',background:'#fff',borderBottom:'1px solid var(--border)',display:'flex',gap:'var(--space-5)',alignItems:'flex-start'}}>
      <div style={{flex:1}}>
        <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center',marginBottom:'var(--space-1-5)'}}><SdPri p={r.pri}/><span className="muted" style={{fontSize:'var(--text-sm)'}}>{r.owner?'Assigned to '+PEOPLE[r.owner].name:'Unassigned'} · {r.due} · read-only, from the requirements system</span></div>
        <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',lineHeight:1.45,maxWidth:880}}>{r.text}</div>
      </div>
      <div style={{display:'flex',gap:'var(--space-5)',fontSize:'var(--text-sm)'}}>
        <div><div className="eyebrow">Coverage</div><SdReqCoverage r={r} wide/></div>
        <div><div className="eyebrow">Open gaps</div><b>{r.gaps.filter(g=>g.state==='open').length}</b></div>
        <div><div className="eyebrow">Packets</div><b>{r.packets.length}</b></div>
      </div>
    </div>
    <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
      <SegControl variant="underline" tabs label="Requirement" value={tab} onChange={setTab} options={[['ents','People & organizations',null,String(r.assess.length)],['net','Network'],['work','Work',null,String(r.invs.length)],['packets','Packets',null,String(r.packets.length)],['gaps','Gaps',null,String(r.gaps.filter(g=>g.state==='open').length)]]}/>
    </div>
    <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      {tab==='ents' && (r.assess.length ? r.assess.map(a=>{ const E=SD_ENT[a.ent]; return <section key={a.ent} className="card" style={{padding:'var(--space-4)',display:'flex',gap:'var(--space-4)',alignItems:'flex-start'}}>
          <span style={{width:40,height:40,borderRadius:E.type==='org'?10:20,background:'var(--background)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={SD_ENT_ICON[E.type]} size={18}/></span>
          <div style={{flex:1,display:'flex',flexDirection:'column',gap:4}}>
            <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}><button className="linkish" style={{...btnLink,fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}} onClick={()=>sdOpenProfile(a.ent)}>{E.name}</button><span className="muted" style={{fontSize:'var(--text-sm)'}}>{E.sub}</span></div>
            <div style={{fontSize:'var(--text-sm)'}}><span className="eyebrow" style={{marginRight:6}}>Access</span>{a.access}</div>
            <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>{a.ev.map(x=><span key={x} className="chip" style={{height:24,fontSize:'var(--text-xs)'}}>{/restricted/.test(x)?<Icon name="lock" size={11}/>:null}{x}</span>)}</div>
          </div>
          <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:'var(--space-1-5)'}}>
            <span className="pill pill--sm" style={{background:'#fff',border:'1px solid var(--border)',color:SD_CONF_COL[a.conf]}}>{a.conf}</span>
            <SdFindMoreBtn ent={a.ent} small/>
            {a.packet ? <span className="muted" style={{fontSize:'var(--text-xs)'}}>Delivered in {a.packet}</span> : <span className="muted" style={{fontSize:'var(--text-xs)'}}>Not in a packet yet</span>}
          </div></section>; }) : <SdColdStart r={r}/>)}
      {tab==='net' && <div style={{display:'flex',gap:'var(--space-4)',alignItems:'flex-start'}}>
        <section className="card" style={{flex:1,padding:'var(--space-3)'}}>{r.edges.length?<SdReqNetwork r={r} picked={edge} onPick={setEdge}/>:<EmptyState title="No relationships yet"/>}
          <div className="muted" style={{fontSize:'var(--text-xs)',padding:'0 var(--space-2)'}}>Click a person or organization for their profile, or a relationship for its evidence. Dashed: Possible.</div></section>
        <aside className="card" style={{width:300,flex:'none',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          {edge==null ? <span className="muted" style={{fontSize:'var(--text-sm)'}}>Every relationship here rests on evidence. Pick one to see it.</span> : (()=>{ const e=r.edges[edge]; return <React.Fragment>
            <div className="eyebrow">Relationship</div><b>{SD_ENT[e[0]].name} — {SD_ENT[e[1]].name}</b><div style={{fontSize:'var(--text-sm)'}}>{e[2]}</div>
            <span className="pill pill--sm" style={{alignSelf:'flex-start',background:'#fff',border:'1px solid var(--border)',color:SD_CONF_COL[e[3]]}}>{e[3]}</span>
            <div className="eyebrow" style={{marginTop:'var(--space-2)'}}>Rests on</div>{e[4].map(x=><div key={x} style={{fontSize:'var(--text-sm)',display:'flex',gap:6}}><Icon name="file" size={13} style={{marginTop:3}}/>{x}</div>)}
          </React.Fragment>; })()}
        </aside></div>}
      {tab==='work' && <React.Fragment>
        {r.invs.map(id=>{ const m=sdInvMeta(id); return <section key={id} className="card card-hover" onClick={()=>{ sdInvSetActive(id); setPage('investigation'); }} style={{padding:'var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-3)',cursor:'pointer'}}>
          <Icon name="briefcase-search" size={20}/><span style={{flex:1}}><b>{m.name}</b><br/><span className="muted" style={{fontSize:'var(--text-sm)'}}>{id}</span></span>
          <span className="pill pill--sm" style={{background:m.status==='draft'?'var(--purple-subtle)':'var(--success-subtle)',color:m.status==='draft'?'var(--purple)':'var(--success-foreground)'}}>{m.status==='draft'?'Draft':'Case'}</span></section>; })}
        {!r.invs.length && <EmptyState title="No work started" sub="Start a draft to begin digging."/>}
        <div className="eyebrow" style={{marginTop:'var(--space-3)'}}>Watches for this requirement</div>
        {watches.map(w=><section key={w.id} className="card" style={{padding:'var(--space-3) var(--space-4)',display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)'}}><Icon name="eye" size={15}/><b style={{flex:1}}>{w.what}</b>{w.alerts[0] && <span className="muted">{(w.alerts[0].isNew?'New: ':'')+sdWhen(w.alerts[0].t)+' · '+w.alerts[0].text}</span>}
          {w.alerts[0]&&w.alerts[0].isNew && <button className="btn btn-secondary" onClick={()=>sdStartDraft({name:'Draft · '+w.alerts[0].text, req:r.id, item:{kind:'travel', title:w.alerts[0].text+' · '+sdWhen(w.alerts[0].t), source:'Watch alert · '+w.what, t:w.alerts[0].t, preview:'M. DELACROIX, passport FR 19FV40213.'}})}>Start a draft from this</button>}</section>)}
        {!watches.length && <span className="muted" style={{fontSize:'var(--text-sm)'}}>No watches yet.</span>}
      </React.Fragment>}
      {tab==='packets' && (r.packets.length ? r.packets.map(p=><section key={p.id} className="card" style={{padding:'var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
          <Icon name="package-variant" size={20}/><span style={{flex:1}}><b>{p.id}</b> <span className="muted">· delivered {p.when} to {p.to}</span><br/><span style={{fontSize:'var(--text-sm)'}}>{p.ents.map(e=>SD_ENT[e].name).join(', ')} · {p.n} evidence items</span></span>
          <button className="btn btn-ghost" onClick={()=>window.__flash&&window.__flash('Opening '+p.id)}>Open</button></section>) : <EmptyState title="No packets yet"/>)}
      {tab==='gaps' && <React.Fragment>
        <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>What we couldn’t answer because the data isn’t held. Send a gap to collection management, or flag it for data science if a better method could close it.</p>
        {r.gaps.map(g=><section key={g.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><b style={{flex:1,fontSize:'var(--text-md)'}}>{g.text}</b>{g.state!=='open' && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>{g.state==='sent'?'With collection management':'Flagged for data science'}</span>}</div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>{g.why}</div>
          <div style={{fontSize:'var(--text-sm)'}}><span className="eyebrow" style={{marginRight:6}}>Would close it</span>{g.ask}</div>
          {g.state==='open' && <div style={{display:'flex',gap:'var(--space-2)',marginTop:'var(--space-1)'}}><button className="btn btn-secondary" onClick={()=>{ g.state='sent'; sdEmit(); window.__flash&&window.__flash('Sent to collection management'); }}>Send to collection management</button>
            <button className="btn btn-ghost" onClick={()=>{ g.state='ds'; sdEmit(); }}>Flag for data science</button></div>}
        </section>)}
        {!r.gaps.length && <EmptyState title="No gaps recorded"/>}
      </React.Fragment>}
    </div>
    {pk && <SdPacketDialog reqId={r.id} onClose={()=>setPk(false)}/>}
  </div>;
}

// ======================= PROFILES =======================
function ProfilePage({setPage}){
  useSdTick();
  const id=window.__sdProfile||'sbj', E=SD_ENT[id];
  const [sim,setSim]=React.useState(()=>{ const o=window.__sdSimilarOpen===id; window.__sdSimilarOpen=null; return o; });
  const assess=SD_REQS.flatMap(r=>r.assess.filter(a=>a.ent===id).map(a=>({...a, r})));
  const rels=[]; SD_REQS.forEach(r=>r.edges.forEach(e=>{ if((e[0]===id||e[1]===id) && !rels.some(x=>x.e[2]===e[2])) rels.push({e, other:e[0]===id?e[1]:e[0]}); }));
  const trips=E.travel?sdTrTrips(E.travel):[];
  const calls=id==='num'?SD_CALLS.filter(c=>c.other===E.name).length:id==='sbj'?SD_CALLS.length:0;
  return <div>
    <PageHeader title={E.name} setPage={setPage} wide crumbs={[{label:'People & organizations'},{label:E.name}]}
      action={<React.Fragment>
        <SdFindMoreBtn ent={id} onOpen={()=>setSim(true)}/>
        <button className="btn btn-secondary" onClick={()=>window.__runSearch&&window.__runSearch(E.q)}><Icon name="search" size={14}/>Search in Explore</button>
        <button className="btn btn-secondary" onClick={()=>sdInvAdd({kind:'entity', title:E.name, source:'Profile · '+E.sub, t:null, preview:E.ids.join(' · ')})}><Icon name="briefcase-search" size={14}/>Add to investigation</button></React.Fragment>}/>
    <div style={{padding:'var(--space-3) var(--space-5)',background:'#fff',borderBottom:'1px solid var(--border)',display:'flex',gap:'var(--space-2)',alignItems:'center',flexWrap:'wrap',fontSize:'var(--text-sm)'}}>
      <span className="pill" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}><Icon name={SD_ENT_ICON[E.type]} size={13}/>{E.type==='org'?'Organization':E.type==='number'?'Identifier':'Person'}</span>
      <span className="muted">{E.sub}</span><span style={{flex:1}}></span>{E.ids.map(x=><span key={x} className="chip" style={{height:26}}>{x}</span>)}</div>
    <div className="page" style={{paddingTop:'var(--space-5)',display:'grid',gridTemplateColumns:'1.3fr 1fr',gap:'var(--space-4)',alignItems:'start'}}>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <section className="card card-pad"><SectionHead title="Access" sub="What this person or organization can reach, per requirement" icon="target"/>
          {assess.map(a=><div key={a.r.id} style={{marginTop:'var(--space-3)',paddingTop:'var(--space-3)',borderTop:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:4}}>
            <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}><SdPri p={a.r.pri}/><button className="linkish" style={{...btnLink,fontWeight:'var(--weight-semibold)'}} onClick={()=>sdOpenReq(a.r.id)}>{a.r.id}</button><span style={{flex:1}}></span><span className="pill pill--sm" style={{background:'#fff',border:'1px solid var(--border)',color:SD_CONF_COL[a.conf]}}>{a.conf}</span></div>
            <div style={{fontSize:'var(--text-sm)'}}>{a.access}</div></div>)}
          {!assess.length && <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-2)'}}>Not assessed against any requirement yet.</div>}
        </section>
        <section className="card card-pad"><SectionHead title="Relationships" sub="Each one rests on evidence" icon="graph-outline"/>
          {rels.map(({e,other},i)=><div key={i} style={{marginTop:'var(--space-2-5)',display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)'}}>
            <button className="linkish" style={{...btnLink,fontWeight:'var(--weight-semibold)',width:170,textAlign:'left'}} onClick={()=>sdOpenProfile(other)}>{SD_ENT[other].name}</button><span style={{flex:1}}>{e[2]}</span><span style={{color:SD_CONF_COL[e[3]],fontSize:'var(--text-xs)'}}>{e[3]}</span></div>)}
          {!rels.length && <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-2)'}}>None recorded.</div>}
        </section>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <section className="card card-pad"><SectionHead title="Activity" sub="Open the data in its viewer" icon="history"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-3)',fontSize:'var(--text-sm)'}}>
            {trips.length>0 && <button className="card card-hover" onClick={()=>sdOpenWs('travel')} style={{padding:'var(--space-3)',textAlign:'left',cursor:'pointer',fontFamily:'inherit',display:'flex',gap:'var(--space-2)',alignItems:'center'}}><Icon name="airplane" size={16}/><span style={{flex:1}}><b>{trips.length} trips</b> · {trips.map(t=>t.places.filter(Boolean).join(', ')).filter(Boolean).join(' · ')}</span><span className="muted">Itinerary viewer →</span></button>}
            {E.tracks && <button className="card card-hover" onClick={()=>sdOpenWs('telemetry')} style={{padding:'var(--space-3)',textAlign:'left',cursor:'pointer',fontFamily:'inherit',display:'flex',gap:'var(--space-2)',alignItems:'center'}}><Icon name="radar" size={16}/><span style={{flex:1}}><b>2 tracked assets</b> · 9H-VJX, KYRENIA STAR</span><span className="muted">Track viewer →</span></button>}
            {calls>0 && <button className="card card-hover" onClick={()=>sdRunAnalyze(id==='num'?E.name:SD_SUBJECT.number)} style={{padding:'var(--space-3)',textAlign:'left',cursor:'pointer',fontFamily:'inherit',display:'flex',gap:'var(--space-2)',alignItems:'center'}}><Icon name="phone" size={16}/><span style={{flex:1}}><b>{calls.toLocaleString()} calls and messages</b></span><span className="muted">Explore →</span></button>}
            {!trips.length && !E.tracks && !calls && <span className="muted">Search Explore for files and records.</span>}
          </div></section>
        <section className="card card-pad"><SectionHead title="Appears in" icon="briefcase-search"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)',marginTop:'var(--space-2)',fontSize:'var(--text-sm)'}}>
            {[...new Set(assess.flatMap(a=>a.r.invs))].map(iid=>{ const m=sdInvMeta(iid); return <button key={iid} className="linkish" style={{...btnLink,textAlign:'left'}} onClick={()=>{ sdInvSetActive(iid); setPage('investigation'); }}>{m.status==='draft'?'Draft':'Case'} · {m.name}</button>; })}
            {assess.filter(a=>a.packet).map(a=><span key={a.r.id+a.packet} className="muted">Packet {a.packet} · {a.r.id}</span>)}
          </div></section>
      </div>
    </div>
    {sim && <SdSimilarDialog ent={id} onClose={()=>setSim(false)}/>}
  </div>;
}

// ======================= METHODS WORKBENCH (data science) =======================
const SD_METHODS = [
  {id:'M1', name:'Co-travel scoring', state:'Published', owner:'priya', used:'Itinerary viewer · 3 watches', desc:'Scores people who share flights or hotels, discounting busy routes and shared bookings.',
    params:[['Minimum overlaps',2,[1,2,3]],['Separate bookings required','Yes',['Yes','No']]], perf:{'2':[.91,.74],'1':[.63,.9],'3':[.97,.41]}, key:'Minimum overlaps',
    cases:[['Delacroix · Hale','Together','Together'],['Delacroix · Martel','Chance','Chance'],['Okafor · Brandt (training set)','Together','Together'],['Vasquez staff · Lyon route','Chance','Together']]},
  {id:'M2', name:'Aircraft arrivals near payments', state:'Testing', owner:'maya', used:'Track viewer (pattern of life)', desc:'Flags an aircraft whose arrivals cluster around payments to an account of interest.',
    params:[['Window (hours)',48,[24,48,72]]], perf:{'24':[.78,.52],'48':[.62,.8],'72':[.44,.91]}, key:'Window (hours)',
    cases:[['9H-VJX · Limassol acct ••4471','Linked','Linked'],['5B-CKR · Nicosia acct (closed case)','Not linked','Linked'],['OE-GVA · Vienna acct (closed case)','Linked','Linked']]},
  {id:'M3', name:'AIS dark in good coverage', state:'Published', owner:'priya', used:'Track viewer (anomalies) · 1 watch', desc:'Separates deliberate AIS switch-offs from coverage gaps using the local base rate.',
    params:[['Minimum gap (hours)',2,[1,2,4]]], perf:{'1':[.71,.86],'2':[.84,.69],'4':[.93,.4]}, key:'Minimum gap (hours)',
    cases:[['KYRENIA STAR · 14 May','Deliberate','Deliberate'],['Ferry, Limassol–Haifa','Coverage','Coverage']]},
  {id:'M4', name:'Travel name matching', state:'Published', owner:'diego', used:'Itinerary viewer (name matching)', desc:'Suggests which travel records belong to a person, with evidence for and against.',
    params:[['Require a document or card match','No',['Yes','No']]], perf:{'No':[.97,.88],'Yes':[.99,.61]}, key:'Require a document or card match',
    cases:[['“Delacroix M.” hotel','Same person','Same person'],['“DELACROIX/MARCEL”','Different','Different']]},
];
function MethodsWorkbench({setPage}){
  useSdTick();
  const [sel,setSel]=React.useState('M2');
  const M=SD_METHODS.find(m=>m.id===sel);
  const [val,setVal]=React.useState({});
  const cur=String(val[M.id+M.key]!=null?val[M.id+M.key]:M.params.find(p=>p[0]===M.key)[1]);
  const [p,r]=M.perf[cur]||[0,0];
  const gaps=SD_REQS.flatMap(q=>q.gaps.map(g=>({...g, q}))).sort((a,b)=>(a.state==='ds'?-1:0)-(b.state==='ds'?-1:0));
  return <div>
    <PageHeader title="Methods" setPage={setPage} wide crumbs={[{label:'Workspaces',page:'workspaces'},{label:'Methods'}]} action={<button className="btn btn-primary" onClick={()=>window.__flash&&window.__flash('New method started')}><Icon name="plus" size={14}/>New method</button>}/>
    <div className="page" style={{paddingTop:'var(--space-5)',display:'grid',gridTemplateColumns:'280px 1fr 320px',gap:'var(--space-4)',alignItems:'start'}}>
      <section className="card" style={{padding:'var(--space-2)'}}>
        {SD_METHODS.map(m=><button key={m.id} onClick={()=>setSel(m.id)} aria-pressed={sel===m.id} style={{...btnLink,display:'flex',flexDirection:'column',gap:2,width:'100%',textAlign:'left',padding:'var(--space-2-5)',borderRadius:8,background:sel===m.id?'var(--accent-subtle)':'transparent'}}>
          <b style={{color:'var(--foreground)',fontSize:'var(--text-sm)'}}>{m.name}</b><span className="muted" style={{fontSize:'var(--text-xs)'}}>{m.state} · {PEOPLE[m.owner].name}</span></button>)}
      </section>
      <section className="card card-pad" style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><h2 style={{margin:0,flex:1,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>{M.name}</h2>
          <span className="pill pill--sm" style={{background:M.state==='Published'?'var(--success-subtle)':'var(--warning-subtle)',color:M.state==='Published'?'var(--success-foreground)':'var(--warning-foreground)'}}>{M.state}</span></div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{M.desc} Used in: {M.used}.</div>
        <div className="eyebrow">Parameters</div>
        {M.params.map(([k,v,opts])=><label key={k} style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><span style={{width:240}}>{k}</span>
          <select value={String(val[M.id+k]!=null?val[M.id+k]:v)} onChange={e=>setVal(s=>({...s,[M.id+k]:e.target.value}))} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit'}}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}
        <div className="eyebrow">Tested on labelled cases</div>
        <div style={{display:'flex',gap:'var(--space-5)'}}>
          <div><div style={{fontSize:28,fontWeight:700}}>{Math.round(p*100)}%</div><div className="muted" style={{fontSize:'var(--text-xs)'}}>of its flags are right (precision)</div></div>
          <div><div style={{fontSize:28,fontWeight:700}}>{Math.round(r*100)}%</div><div className="muted" style={{fontSize:'var(--text-xs)'}}>of real cases it finds (recall)</div></div>
        </div>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:'var(--text-sm)'}}>
          <thead><tr style={{textAlign:'left',color:'var(--secondary-foreground)'}}>{['Case','Known answer','Method says',''].map(h=><th key={h} style={{padding:'var(--space-2)',fontWeight:'var(--weight-medium)',borderBottom:'1px solid var(--border)'}}>{h}</th>)}</tr></thead>
          <tbody>{M.cases.map(c=><tr key={c[0]}><td style={{padding:'var(--space-2)',borderBottom:'1px solid var(--border)'}}>{c[0]}</td><td style={{padding:'var(--space-2)',borderBottom:'1px solid var(--border)'}}>{c[1]}</td><td style={{padding:'var(--space-2)',borderBottom:'1px solid var(--border)'}}>{c[2]}</td>
            <td style={{padding:'var(--space-2)',borderBottom:'1px solid var(--border)'}}><Icon name={c[1]===c[2]?'check':'x'} size={14} style={{color:c[1]===c[2]?'var(--success-foreground)':'#DC2626'}}/></td></tr>)}</tbody>
        </table>
        <div style={{display:'flex',gap:'var(--space-2)'}}>
          <button className="btn btn-primary" onClick={()=>{ M.state='Published'; sdEmit(); window.__flash&&window.__flash(M.name+' published · analysts see it in '+M.used); }}>{M.state==='Published'?'Publish new version':'Publish'}</button>
          <button className="btn btn-ghost" onClick={()=>window.__flash&&window.__flash('Saved as a draft version')}>Save version</button></div>
      </section>
      <aside style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <section className="card card-pad"><SectionHead title="Where methods would help" sub="Open gaps across requirements" icon="target"/>
          {gaps.filter(g=>g.state!=='sent').map(g=><div key={g.id} style={{marginTop:'var(--space-2-5)',fontSize:'var(--text-sm)',display:'flex',flexDirection:'column',gap:2}}>
            <span style={{display:'flex',gap:6,alignItems:'center'}}><SdPri p={g.q.pri}/><button className="linkish" style={btnLink} onClick={()=>sdOpenReq(g.q.id)}>{g.q.id}</button>{g.state==='ds' && <span className="pill pill--sm" style={{background:'var(--purple-subtle)',color:'var(--purple)'}}>Flagged for you</span>}</span>
            <span>{g.text}</span></div>)}
        </section>
        <section className="card card-pad"><SectionHead title="Sent to collection" icon="sync"/>
          {gaps.filter(g=>g.state==='sent').map(g=><div key={g.id} style={{marginTop:'var(--space-2)',fontSize:'var(--text-sm)'}}>{g.ask}<div className="muted" style={{fontSize:'var(--text-xs)'}}>{g.q.id} · with collection management</div></div>)}
        </section>
      </aside>
    </div>
  </div>;
}

// ======================= SEED DATA FOR INVESTIGATIONS =======================
(function(){
  const meta={'INV-7':{status:'case', req:'REQ-2041'}, 'INV-9':{status:'case', req:'REQ-1988'}};
  SD_INV.list.forEach(i=>Object.assign(i, meta[i.id]||{}));
  if(!SD_INV.list.some(i=>i.id==='INV-11')) SD_INV.list.push({id:'INV-11', name:'Draft · Geneva eGate and 9H-VJX', status:'draft', req:'REQ-2057'});
  SD_INV_STORE['INV-11']={items:[
    {id:'D1', kind:'travel', title:'Geneva eGate · 4 Jun 06:41 · M. DELACROIX', source:'Watch alert · Marcus A. Delacroix', t:SD_U(2026,6,4,6,41), added:'Today', state:'unsorted', preview:'Departures to non-Schengen. No matching flight record.'},
    {id:'D2', kind:'track', title:'9H-VJX Geneva → Larnaca, 4 Jun', source:'Track viewer · ADS-B + radar', t:SD_U(2026,6,4,7,20), added:'Today', state:'unsorted', preview:'Departed 07:20, 39 minutes after the eGate.'},
  ], incoming:[], links:[], offered:[], retracted:[], correlations:[]};
  SD_INV_STORE['INV-9']={items:[
    {id:'V1', kind:'file', title:'Vasquez_invoice_batch_April.pdf', source:'Explore · Documents · EV-2118', t:SD_U(2026,4,30), added:'5 days ago', state:'lead', preview:'Twelve freight invoices to Meridian Logistics, approved by M. Delacroix.'},
    {id:'V2', kind:'entity', title:'Vasquez Trading FZE', source:'Entity · organization', t:null, added:'5 days ago', state:'unsorted', preview:'Dubai trading company; +971 4 555 0192.'},
  ], incoming:[], links:[], offered:[], retracted:[], correlations:[]};
  WORKSPACES.some(x=>x.id==='methods') || WORKSPACES.push({id:'methods', name:'Methods', icon:'flask-outline', color:'var(--purple)', tint:'var(--purple-subtle)', desc:'Build, test and publish analytic methods; see where gaps need them', active:0, today:0});
})();

Object.assign(window, { SD_REQS, SD_ENT, sdReq, sdOpenReq, sdOpenProfile, sdInvIsDraft, sdStartDraft, SdStartDraftBtn, SdInvReqBar, SdDraftReviewNote,
  RequirementsPage, RequirementPage, ProfilePage, MethodsWorkbench, SdReqHomeStrip });

// ======================= THE THREE QUESTIONS =======================
// "Tell me more about this" → profiles. "Find more like this" → similar people, organizations and assets,
// found by published methods. "I know nothing" → starting points for a requirement with no coverage.
const SD_SIMILAR = {
  sbj:{method:'Payment-and-travel pattern (built on co-travel scoring, M1)', like:'Finance staff who pay Limassol accounts, travel to Cyprus around the payments and call a Cyprus mobile late at night.', list:[
    {name:'Julien Ferrand', sub:'Finance manager, Atlas Freight · Marseille', score:82, why:['Pays a Limassol account every month','2 Cyprus trips this year, each within 3 days of a payment','Late-night calls to a CY mobile']},
    {name:'Sofia Brandão', sub:'Controller, Porto Cargo · Porto', score:64, why:['Pays the same Limassol bank, different account','1 Cyprus trip']},
    {name:'Karl Weiss', sub:'Finance director, Rhein Spedition · Duisburg', score:41, why:['Paid a Limassol account until March, then stopped']}]},
  kyr:{method:'Receiving-account pattern', like:'Account holders who receive “consulting” payments from several freight firms.', list:[
    {name:'N. Georgiou', sub:'2 accounts at the same Limassol branch', score:77, why:['Receives from 3 freight forwarders','References read “consulting retainer”']},
    {name:'Pelagos Consulting Ltd', sub:'Limassol · same registered agent as Kyriakou', score:70, why:['Same registered agent','Quarterly round-sum receipts']}]},
  kyrenia:{method:'Shared-control pattern (with AIS dark in good coverage, M3)', like:'Companies sharing an address or director that operate aircraft or vessels with unexplained gaps.', list:[
    {name:'Aegis Yachting Ltd', sub:'Limassol · same registered address', score:74, why:['Same registered address','Operates 2 vessels with AIS gaps in good coverage']},
    {name:'Levant Charter Services', sub:'Larnaca · same director', score:58, why:['Shares a director with Kyrenia Marine','Charter flights to Geneva and Nice']}]},
  num:{method:'Calling-pattern similarity', like:'Cyprus mobiles with the same late-night pattern around transfers.', list:[
    {name:'+357 96 771 240', sub:'Cyprus mobile · subscriber unknown', score:69, why:['Calls another Meridian manager late at night','Spikes before 2 Limassol payments']}]},
};
function SdSimilarDialog({ent, onClose}){
  const E=SD_ENT[ent], S=SD_SIMILAR[ent];
  const [added,setAdded]=React.useState({});
  return <Dialog onClose={onClose} size={640} label={'More like '+E.name}>
    <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>More like {E.name}</h2>
      {S ? <React.Fragment>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Looking for: {S.like}</div>
        <div style={{fontSize:'var(--text-xs)',color:'var(--purple)',display:'flex',gap:6,alignItems:'center'}}><Icon name="flask-outline" size={13}/>Found with {S.method} · published by data science</div>
        {S.list.map(c=><section key={c.name} style={{padding:'var(--space-3)',borderRadius:10,border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:4}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><b style={{flex:1}}>{c.name} <span className="muted" style={{fontWeight:400,fontSize:'var(--text-sm)'}}>· {c.sub}</span></b><span className="pill pill--sm" style={{background:c.score>=70?'var(--accent-subtle)':'var(--secondary)',color:c.score>=70?'var(--accent)':'var(--secondary-foreground)'}}>{c.score}% similar</span></div>
          {c.why.map(w=><div key={w} style={{fontSize:'var(--text-sm)',display:'flex',gap:6}}><Icon name="check" size={13} style={{marginTop:3,color:'var(--success-foreground)'}}/>{w}</div>)}
          <div style={{display:'flex',gap:'var(--space-2)',marginTop:4}}>
            <button className="btn btn-secondary" disabled={added[c.name]} onClick={()=>{ sdInvAdd({kind:'entity', title:c.name, source:'Find more like '+E.name+' · '+c.score+'% similar', t:null, state:'lead', pattern:true, preview:c.why.join('; ')+'.'}); setAdded(a=>({...a,[c.name]:1})); }}><Icon name="briefcase-search" size={14}/>{added[c.name]?'Added as a lead':'Add to investigation as a lead'}</button>
            <button className="btn btn-ghost" onClick={()=>{ onClose(); window.__runSearch&&window.__runSearch(c.name); }}>Search in Explore</button></div>
        </section>)}
        <div className="muted" style={{fontSize:'var(--text-xs)'}}>Similar isn’t connected. These are leads to check, not relationships.</div>
      </React.Fragment> : <div style={{fontSize:'var(--text-sm)'}}>No published method covers this kind of {E.type==='org'?'organization':'entity'} yet. <button className="linkish" style={btnLink} onClick={()=>{ window.__flash&&window.__flash('Flagged for data science'); onClose(); }}>Flag for data science</button></div>}
      <div style={{display:'flex',justifyContent:'flex-end'}}><button className="btn btn-ghost" onClick={onClose}>Close</button></div>
    </div></Dialog>;
}
function SdFindMoreBtn({ent, small, onOpen}){
  const [open,setOpen]=React.useState(false);
  return <React.Fragment><button className={small?'btn btn-ghost':'btn btn-secondary'} onClick={()=>onOpen?onOpen():setOpen(true)}><Icon name="account-search" size={14}/>Find more like this</button>{open && <SdSimilarDialog ent={ent} onClose={()=>setOpen(false)}/>}</React.Fragment>;
}
// starting points when a requirement has no coverage
const SD_COLD = {
  'REQ-2102':{parts:['Freight forwarders based in Lyon','Goods going to sanctioned destinations','Who arranges and pays for the moves'],
    data:[['Customs export declarations','14,200 records · Jan–Jun 2026','export declarations Lyon'],['Shipping manifests','3,980 records','shipping manifest Lyon'],['Meridian bank statement export','18,442 records','Meridian']],
    searches:['forwarder Lyon export declaration','transshipment Dubai','Vasquez Trading'],
    like:[['REQ-1720 · closed','Marseille forwarders moving dual-use goods','PK-09 · 4 organizations'],['REQ-1988','Vasquez Trading freight invoicing','PK-15 · 1 organization']],
    methods:['Route anomaly: declared vs actual destination','Co-travel scoring (M1)']},
};
function SdColdStart({r}){
  const C=SD_COLD[r.id]; if(!C) return <EmptyState title="No one identified yet" sub="Start a draft to begin digging; anyone you assess will show up here."/>;
  const box={padding:'var(--space-4)'};
  return <React.Fragment>
    <div className="card" style={{...box,background:'#F5F3FF',display:'flex',alignItems:'center',gap:'var(--space-3)'}}><Icon name="compass-outline" size={22} style={{color:'var(--purple)'}}/>
      <span style={{flex:1}}><b>Nothing is known yet.</b> <span className="muted" style={{fontSize:'var(--text-sm)'}}>Here’s where to start: what the requirement asks for, what we hold that could answer it, and what answered similar ones.</span></span>
      <button className="btn btn-secondary" onClick={()=>sdAskGo('I know nothing about '+r.id+'. Where do I start?')}><Icon name="sparkle" size={14}/>Ask about it</button>
      <button className="btn btn-primary" onClick={()=>sdStartDraft({name:'Draft · '+r.id, req:r.id})}><Icon name="plus" size={14}/>Start a draft</button></div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3)'}}>
      <section className="card" style={box}><div className="eyebrow">What it asks for</div>{C.parts.map(p=><div key={p} style={{fontSize:'var(--text-sm)',marginTop:6,display:'flex',gap:6}}><Icon name="target" size={13} style={{marginTop:3}}/>{p}</div>)}</section>
      <section className="card" style={box}><div className="eyebrow">Data we hold that could answer it</div>{C.data.map(([n,s,q])=><button key={n} className="linkish" onClick={()=>window.__runSearch&&window.__runSearch(q)} style={{...btnLink,display:'flex',gap:6,marginTop:6,fontSize:'var(--text-sm)',textAlign:'left'}}><Icon name="database" size={13} style={{marginTop:3}}/><span><b>{n}</b> <span className="muted">· {s}</span></span></button>)}</section>
      <section className="card" style={box}><div className="eyebrow">Start with these searches</div><div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap',marginTop:6}}>{C.searches.map(s=><button key={s} className="chip" onClick={()=>window.__runSearch&&window.__runSearch(s)}><Icon name="search" size={12}/>{s}</button>)}</div></section>
      <section className="card" style={box}><div className="eyebrow">What answered similar requirements</div>{C.like.map(([id,t,p])=><div key={id} style={{fontSize:'var(--text-sm)',marginTop:6}}><b>{id}</b> · {t}<div className="muted" style={{fontSize:'var(--text-xs)'}}>{p}</div></div>)}</section>
      <section className="card" style={{...box,gridColumn:'1 / -1'}}><div className="eyebrow">Methods that apply</div><div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap',marginTop:6}}>{C.methods.map(m=><span key={m} className="chip" style={{color:'var(--purple)'}}><Icon name="flask-outline" size={12}/>{m}</span>)}</div></section>
    </div>
  </React.Fragment>;
}
// the AI question box answers the three questions too
function sdEntByName(l){ return Object.keys(SD_ENT).find(k=>{ const n=SD_ENT[k].name.toLowerCase(); return l.includes(n) || l.includes(n.split(' ').slice(-1)[0].toLowerCase()); }); }
function sdAskV7(q, a){
  if(!SD_V7()) return null;
  const l=q.toLowerCase();
  if(/know nothing|where do i start|nothing about|req-2102/.test(l)){
    const C=SD_COLD['REQ-2102'];
    return {...a, intent:'cold', text:[['REQ-2102 has no one identified yet. It asks for three things: ',{b:C.parts.join('; ')},'. '],['We hold ',{b:'customs export declarations'},' and ',{b:'shipping manifests'},' that can answer the first two, and REQ-1720 (closed) was answered from the same kind of data.']],
      sources:C.data.map(([n])=>({kind:'dataset', label:n})), branches:[
        {icon:'compass-outline', home:'Requirement', label:'Open the starting points', sub:'What it asks for, data, similar requirements', go:()=>sdOpenReq('REQ-2102')},
        {icon:'search', home:'Explore', label:'Search export declarations', sub:'Lyon forwarders, Jan–Jun', go:()=>window.__runSearch&&window.__runSearch('export declarations Lyon')},
        {icon:'plus', home:'Draft', label:'Start a draft', sub:'Private, tied to REQ-2102', go:()=>sdStartDraft({name:'Draft · REQ-2102', req:'REQ-2102'})}],
      follow:['Find more like Meridian Logistics','Tell me more about Vasquez Trading']};
  }
  const ent=sdEntByName(l);
  if(/more like|similar to|others like/.test(l) && ent){
    const S=SD_SIMILAR[ent], E=SD_ENT[ent];
    return {...a, intent:'similar', text:S?[[{b:S.list.length+' '+(E.type==='org'?'organizations':'people or numbers')},' look like ',{chip:E.name},'. '],['The closest is ',{b:S.list[0].name},' ('+S.list[0].sub+', '+S.list[0].score+'% similar): '+S.list[0].why[0].toLowerCase()+'. Similar isn’t connected; check each one.']]
        :[['No published method finds things like ',{b:E.name},' yet. You can flag it for data science.']],
      sources:S?[{kind:'link', label:S.method}]:[], branches:[{icon:'account-search', home:'Profile', label:'See all and why', sub:'With evidence for each', go:()=>{ window.__sdSimilarOpen=ent; sdOpenProfile(ent); }}],
      follow:['Tell me more about '+E.name]};
  }
  if(/tell me more|who is|what do we know/.test(l) && ent && ent!=='num'){
    const E=SD_ENT[ent], as=SD_REQS.flatMap(r=>r.assess.filter(x=>x.ent===ent).map(x=>({...x,r})));
    return {...a, intent:'profile', text:[[{chip:E.name},' · '+E.sub+'. '],as.length?['Assessed against ',{b:as.length+' requirement'+(as.length===1?'':'s')},': '+as.map(x=>x.r.id+' ('+x.conf+')').join(', ')+'. '+as[0].access]:['Not assessed against any requirement yet.']],
      sources:E.ids.map(x=>({kind:'entity', label:x})), branches:[{icon:'users', home:'Profile', label:'Open profile', sub:'Access, relationships, activity', go:()=>sdOpenProfile(ent)},
        {icon:'account-search', home:'Profile', label:'Find more like this', sub:SD_SIMILAR[ent]?SD_SIMILAR[ent].list.length+' candidates':'No method yet', go:()=>{ window.__sdSimilarOpen=ent; sdOpenProfile(ent); }}],
      follow:['Find more like '+E.name]};
  }
  return null;
}
const SD_ASK_MODES=[['I know nothing','I know nothing about REQ-2102. Where do I start?','compass-outline'],['Find more like this','Find more like Marcus A. Delacroix','account-search'],['Tell me more about this','Tell me more about Kyrenia Marine Ltd','information-outline']];
function SdAskModes({onAsk}){
  if(!SD_V7()) return null;
  return <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--space-2)'}}>{SD_ASK_MODES.map(([l,q,ic])=><button key={l} className="card card-hover" onClick={()=>onAsk(q)} style={{padding:'var(--space-3)',textAlign:'left',cursor:'pointer',fontFamily:'inherit',display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start'}}>
    <Icon name={ic} size={18} style={{color:'var(--purple)',marginTop:2}}/><span><b style={{color:'var(--foreground)',fontSize:'var(--text-sm)'}}>{l}</b><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>“{q}”</span></span></button>)}</div>;
}
Object.assign(window, { SdSimilarDialog, SdFindMoreBtn, SdColdStart, sdAskV7, SdAskModes });

// Header button, next to Investigations: requirements are where work comes from, not a place you browse to.
function SdReqIcon({page, setPage}){
  useSdTick();
  if(!SD_V7()) return null;
  const open=['requirements','requirement','sdentity'].includes(page);
  const mine=SD_REQS.filter(r=>r.owner==='tyler');
  const n=mine.filter(r=>/^New/.test(r.due)||r.gaps.some(g=>g.state==='open')).length;
  return (
    <button className="btn btn-ghost btn-icon hdr-more" title="Requirements" aria-label={'Requirements, '+n+' need attention'} aria-current={open?'page':undefined}
      onClick={()=>{ setPage('requirements'); window.scrollTo({top:0}); }} style={{position:'relative',...(open?{background:'var(--accent-subtle)',color:'var(--accent)'}:{})}}>
      <Icon name="clipboard-text-outline" size={21}/>
      {n>0 && <span aria-hidden="true" style={{position:'absolute',top:2,right:0,minWidth:17,height:17,padding:'0 4px',borderRadius:9,background:'var(--accent)',color:'#fff',fontSize:10,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',boxSizing:'border-box'}}>{n}</span>}
    </button>
  );
}
Object.assign(window, { SdReqIcon });
