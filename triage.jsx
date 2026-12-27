// triage.jsx — the Triage workspace (D-037): valuable files → justification → packages.
// Investigators author justifications; Operations Leads review them (role comes from "Viewing as").
// Round 1: queue (Files + Packages), justification page, groups, add to package, archive.
// The package workspace (report writing) arrives in round 2: "Start drafting reports" opens a placeholder.

// ---------- statuses (labels as written in the Review write-up) ----------
const TG_STATUS = {
  needs:    {label:'Needs justification', color:'var(--cat-amber-fg)', tint:'var(--cat-amber-subtle)'},
  draft:    {label:'Draft saved',         color:'var(--cat-blue-fg)',     tint:'var(--cat-blue-subtle)'},
  sent:     {label:'Sent for approval',   color:'var(--cat-green-fg)', tint:'var(--cat-green-subtle)'},
  rework:   {label:'Rework requested',    color:'var(--cat-orange)',   tint:'var(--cat-orange-subtle)'},
  denied:   {label:'Denied',              color:'var(--destructive-hover)',  tint:'var(--destructive-subtle)'},
  ready:    {label:'Ready to package',    color:'var(--cat-violet)',   tint:'var(--cat-violet-subtle)'},
  complete: {label:'Complete',            color:'var(--cat-teal-fg)',     tint:'var(--cat-teal-subtle)'},
};
const TG_PKG_STATUS = {
  // D-040: no review stages. Open (collecting approved files) → Drafting (reports started) → Released (sent, read-only)
  open:         {label:'Open',          color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  drafting:     {label:'Drafting',      color:'var(--cat-amber-fg)', tint:'var(--cat-amber-subtle)'},
  released:     {label:'Released',      color:'var(--cat-green-fg)', tint:'var(--cat-green-subtle)'},
  deleted:      {label:'Deleted',       color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  denied:       {label:'Denied',        color:'var(--destructive-hover)',  tint:'var(--destructive-subtle)'},
  notthreshold: {label:'Not threshold', color:'var(--cat-amber-fg)', tint:'var(--cat-amber-subtle)'},
};
const TG_ARCHIVED = ['deleted','denied','notthreshold'];
const TG_UNSENT = ['needs','draft','rework'];
const TG_QUESTIONS = [
  {id:'q1', label:'What does this file establish?', ph:'e.g. Confirms the vendor accepted the revised pricing on 3 March, before the contract was signed.'},
  {id:'q2', label:'Why can’t this information be found elsewhere?', ph:'e.g. It’s the only signed copy; the shared drive has an unsigned draft.'},
  {id:'q3', label:'Who is affected if this file is overlooked, and how?', ph:'e.g. The finance review would miss a €142,500 payment routed outside approval.'},
  {id:'q4', label:'What do you recommend the approver do with it?', ph:'e.g. Approve and add to the Meridian transfers package.'},
];
// all reasons: IMIN's ten plus two from the File Finder write-up (D-037)
function tgReasons(){ return (typeof VAL_REASONS!=='undefined' ? VAL_REASONS : []); }
function tgReason(id){ return tgReasons().find(r=>r.id===id) || {id, label:id, desc:''}; }
const TG_MANAGER = 'lena';          // who justifications go to (prototype)
const TG_ME = 'tyler';

// ---------- store (localStorage, shared with the file viewer) ----------
const TG_KEY = 'imin_triage_v1';
const TG_DAY = 86400000;
function tgSeed(){
  const now = Date.now();
  const f = (id, rx, title, kind, valType, reasons, status, daysAgo, o={})=>({id, rx, title, kind, valType, reasons, status, added:now-daysAgo*TG_DAY,
    answers:{}, refs:{}, needsLinked:false, groupId:null, packageId:null, note:'', decidedBy:null, savedAt:null, sentAt:null, ...o});
  const files = [
    f('F-101', 1, 'Finance Report 2024 Q3.pdf', 'pdf', 'A', ['direct','financial'], 'needs', 1),
    f('F-102', 9, 'Q3 Investor Call.m4a', 'audio', 'A', ['decision','timeline'], 'needs', 2),
    f('F-103', 10, 'Facture — virement trimestriel.eml', 'mail', 'A', ['financial','foreign'], 'rework', 6,
      {answers:{q1:'Shows a €142,500 transfer scheduled for Friday.', q2:'Only copy, sent from the Lyon office.'}, note:'Questions 3 and 4 are blank, and the answer to 2 doesn’t say why the signed copy can’t be found elsewhere. Please be specific and resubmit.', decidedBy:'lena', sentAt:now-4*TG_DAY}),
    f('F-104', 5, 'RE: Q3 Close — final numbers', 'mail', 'A', ['legal','contradicts'], 'draft', 3,
      {answers:{q1:'Flags two ledger lines for legal review before filing.'}, savedAt:now-2*TG_DAY}),
    f('F-105', 4, 'Finance Report 2022 Q4.docx', 'doc', 'A', ['corroborates'], 'sent', 5,
      {answers:{q1:'Backs up the 12% pricing adjustment timeline.', q2:'The 2022 report isn’t in the archive system.', q3:'Finance would rely on the revised figures only.', q4:'Approve and package with the Q3 report.'}, sentAt:now-1*TG_DAY}),
    f('F-106', 2, 'Finance Report 2024 Q4.mov', 'video', 'B', [], 'ready', 4),
    f('F-107', 6, 'Finance Strategy Deck.key', 'doc', 'A', ['decision'], 'ready', 9,
      {answers:{q1:'Board-approved revenue model.', q2:'Only in the strategy share.', q3:'Planning team.', q4:'Package it.'}, decidedBy:'lena', sentAt:now-7*TG_DAY}),
    f('F-108', 8, 'Q3 Earnings Infographic.png', 'image', 'C', [], 'complete', 12, {packageId:'PKG-0412'}),
    f('F-109', 3, 'Finance Budget Forecast FY2025.png', 'image', 'A', ['financial','unique'], 'denied', 10,
      {answers:{q1:'Budget allocation.', q2:'—', q3:'—', q4:'Package.'}, note:'Forecasts aren’t evidence on their own. Mark it again if you find what it was based on.', decidedBy:'lena', sentAt:now-8*TG_DAY}),
    f('F-110', 7, 'finance_export.py', 'code', 'A', ['legal','privileged'], 'needs', 0),
  ];
  const groups = [];
  const packages = [
    {id:'PKG-0412', name:'Acme Corp — Q4 Findings', status:'open', createdBy:'tyler', collaborators:['diego','priya'], createdAt:now-12*TG_DAY, files:['F-108']},
    {id:'PKG-0415', name:'Nordholm Legal — GDPR Evidence', status:'drafting', createdBy:'diego', collaborators:['tyler'], createdAt:now-6*TG_DAY, files:[], count:5},
    {id:'PKG-0416', name:'Vendor Contract Review', status:'released', createdBy:'priya', collaborators:[], createdAt:now-15*TG_DAY, releasedAt:now-2*TG_DAY, files:[], count:2},
    {id:'PKG-0418', name:'Finance Q4 Close — Supporting Docs', status:'drafting', createdBy:'tyler', collaborators:[], createdAt:now-3*TG_DAY, files:[], count:4},
    {id:'PKG-0401', name:'Helios — duplicate set', status:'deleted', createdBy:'tyler', createdAt:now-30*TG_DAY, files:[], count:3},
    {id:'PKG-0396', name:'Atlas NDA drafts', status:'notthreshold', createdBy:'sam', createdAt:now-40*TG_DAY, files:[], count:2},
    {id:'PKG-0390', name:'Marbella villa photos', status:'denied', createdBy:'tyler', createdAt:now-45*TG_DAY, files:[], count:6},
  ];
  const activity = [
    {kind:'new', text:'Q3 Investor Call.m4a was marked valuable', file:'F-102', at:now-2*TG_DAY},
    {kind:'new', text:'finance_export.py was marked valuable', file:'F-110', at:now-3600e3},
    {kind:'status', text:'Lena B. requested rework on Facture — virement trimestriel.eml', file:'F-103', at:now-4*TG_DAY},
    {kind:'status', text:'Finance Q4 Close moved to Drafting', pkg:'PKG-0418', at:now-3*TG_DAY},
    {kind:'comment', text:'Diego R. commented on Nordholm Legal — GDPR Evidence', pkg:'PKG-0415', at:now-5*3600e3},
    {kind:'comment', text:'Priya N. mentioned you on Vendor Contract Review', pkg:'PKG-0416', at:now-7*3600e3},
    {kind:'comment', text:'Lena B. commented on Finance Report 2022 Q4.docx', file:'F-105', at:now-9*3600e3},
    {kind:'translation', text:'Human translation ready: Facture — virement trimestriel.eml', file:'F-103', at:now-1*TG_DAY},
    {kind:'translation', text:'Transcript ready: Q3 Investor Call.m4a', file:'F-102', at:now-2*TG_DAY},
    {kind:'translation', text:'Machine translation ready: Finance Strategy Deck.key', file:'F-107', at:now-3*TG_DAY},
  ];
  return {files, groups, packages, activity};
}
const TG_PKG_MIGRATE = {potential:'open', first:'drafting', second:'drafting', complete:'released'};
function tgLoad(){ try{ const s=JSON.parse(localStorage.getItem(TG_KEY)); if(s && s.files){
  (s.packages||[]).forEach(p=>{ if(TG_PKG_MIGRATE[p.status]) p.status=TG_PKG_MIGRATE[p.status]; if(!p.collaborators) p.collaborators=[]; });
  (s.activity||[]).forEach(a=>{ if(a.text) a.text=a.text.replace(/First Review|Second Review/,'Drafting').replace('Potential','Open'); });
  return s; } }catch(e){} const s=tgSeed(); tgSave(s, true); return s; }
function tgSave(s, quiet){ try{ localStorage.setItem(TG_KEY, JSON.stringify(s)); }catch(e){} if(!quiet) try{ window.dispatchEvent(new CustomEvent('triage:change')); }catch(e){} }
function tgSet(fn){ const s=tgLoad(); const n=fn(JSON.parse(JSON.stringify(s))) || s; tgSave(n); return n; }
function useTriage(){
  const [s,setS] = React.useState(tgLoad);
  React.useEffect(()=>{ const h=()=>setS(tgLoad()); window.addEventListener('triage:change',h); window.addEventListener('storage',h);
    return ()=>{ window.removeEventListener('triage:change',h); window.removeEventListener('storage',h); }; },[]);
  return s;
}
// a "subject" is what a justification covers: one file, or a group
function tgSubject(s, key){
  if(!key) return null;
  if(key.startsWith('g:')){ const g=s.groups.find(x=>x.id===key.slice(2)); if(!g) return null; return {key, group:g, files:g.files.map(id=>s.files.find(f=>f.id===id)).filter(Boolean), rec:g}; }
  const f=s.files.find(x=>x.id===key.slice(2)); if(!f) return null;
  if(f.groupId) return tgSubject(s, 'g:'+f.groupId);
  return {key, group:null, files:[f], rec:f};
}
function tgPatchSubject(s, key, patch){
  const sub=tgSubject(s,key); if(!sub) return s;
  Object.assign(sub.rec, patch);
  if(sub.group && 'status' in patch) sub.files.forEach(f=>{ f.status=patch.status; if('note' in patch) f.note=patch.note; });
  return s;
}
// from the file viewer (results.jsx)
function tgAddFromResult(r, valType, reasons){
  tgSet(s=>{
    const ex = s.files.find(f=>f.rx===r.id);
    const status = valType==='A' ? 'needs' : 'ready';
    if(ex){ Object.assign(ex,{valType, reasons, status}); }
    else s.files.unshift({id:'F-'+(200+s.files.length), rx:r.id, title:r.title, kind:r.type, valType, reasons, status, added:Date.now(), answers:{}, refs:{}, needsLinked:false, groupId:null, packageId:null, note:'', decidedBy:null, savedAt:null, sentAt:null});
    s.activity.unshift({kind:'new', text:r.title+' was marked valuable', file:(ex||s.files[0]).id, at:Date.now()});
    return s;
  });
}
function tgRemoveByResult(rxId){ tgSet(s=>{ const f=s.files.find(x=>x.rx===rxId); if(!f) return s;
  s.files=s.files.filter(x=>x!==f); s.groups.forEach(g=>g.files=g.files.filter(id=>id!==f.id)); s.groups=s.groups.filter(g=>g.files.length>=2);
  s.files.forEach(x=>{ if(x.groupId && !s.groups.find(g=>g.id===x.groupId)) x.groupId=null; }); s.packages.forEach(p=>p.files=p.files.filter(id=>id!==f.id)); return s; }); }
// "Remove valuable" from the queue: the files leave Triage (and any package) and go back to Unprocessed in the file viewer
function tgUnvalue(key){
  const sub=tgSubject(tgLoad(), key); if(!sub) return;
  const rx=sub.files.map(f=>f.rx);
  rx.forEach(id=>tgRemoveByResult(id));
  window.dispatchEvent(new CustomEvent('triage:unvalued',{detail:{rx}}));
}
function tgFileByResult(s, rxId){ return s.files.find(f=>f.rx===rxId) || null; }
function tgResult(f){ const all=[...(typeof RESULTS!=='undefined'?RESULTS:[]), ...(typeof RX_EXTRA!=='undefined'?RX_EXTRA:[]), ...(typeof PK_RX!=='undefined'?PK_RX:[])]; return all.find(r=>r.id===f.rx) || {id:'tg-'+f.id, title:f.title, type:'documents', path:['Triage'], snippet:'', who:'tyler', time:'', size:''}; }
function tgAgo(t){ const d=Date.now()-t; if(d<3600e3) return Math.max(1,Math.round(d/60e3))+'m ago'; if(d<TG_DAY) return Math.round(d/3600e3)+'h ago'; if(d<7*TG_DAY) return Math.round(d/TG_DAY)+'d ago';
  return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
function tgDate(t){ return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
function tgTime(t){ return new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}); }
const TG_KIND_ICON = {pdf:'file', doc:'file', documents:'file', mail:'mail', emails:'mail', audio:'audio', video:'video', videos:'video', image:'image', images:'image', code:'code', sheet:'sheet'};

// ---------- small pieces ----------
function TgPill({k, pkg}){ return <StatusPill k={k} map={pkg?TG_PKG_STATUS:TG_STATUS}/>; }
function TgType({t}){ return <span className="attr">Type {t}</span>; }
function TgNote({who, children, tone='rework'}){
  const c = tone==='denied' ? {bg:'var(--destructive-subtle)', bd:'var(--destructive)', fg:'var(--destructive)'} : {bg:'var(--cat-orange-subtle)', bd:'var(--cat-orange)', fg:'var(--cat-orange)'};
  return <div style={{marginTop:'var(--space-2)',padding:'var(--space-2) var(--space-3)',borderRadius:8,background:c.bg,border:'1px solid '+withAlpha(c.bd,'40'),fontSize:'var(--text-sm)',lineHeight:1.5,color:'var(--foreground)'}}>
    <b style={{color:c.fg}}>{who?(PEOPLE[who]||{name:who}).name.split(' ')[0]+':':'Review team:'}</b> {children}</div>;
}
function TgIconTile({kind, group}){
  return <span aria-hidden="true" style={{width:28,height:28,borderRadius:8,background:group?'var(--primary-tint)':'var(--secondary)',color:group?'var(--primary)':'var(--secondary-foreground)',display:'inline-flex',alignItems:'center',justifyContent:'center',flex:'none'}}>
    <Icon name={group?'layers':(TG_KIND_ICON[kind]||'file')} size={15}/></span>;
}

// ---------- the workspace ----------
function TriageWorkspace({setPage, flash, role='investigator'}){
  const s = useTriage();
  const reviewer = role==='ops';
  const [view,setView] = React.useState(()=>{ const k=window.__triageOpen; return !k ? {screen:'queue'} : k.startsWith('pkg:') ? {screen:'package', pkg:k.slice(4)} : {screen:'justify', key:k}; });
  React.useEffect(()=>{ window.__triageOpen=null; },[]);
  React.useEffect(()=>{ window.scrollTo(0,0); },[view.screen, view.key]);
  const go = v=>setView(v);
  if(view.screen==='justify') return <TgJustify s={s} subjectKey={view.key} reviewer={reviewer} flash={flash} go={go} setPage={setPage}/>;
  if(view.screen==='archive') return <TgArchive s={s} flash={flash} go={go}/>;
  if(view.screen==='package') return typeof TgPackageViewer!=='undefined' ? <TgPackageViewer key={view.pkg} s={s} pkgId={view.pkg} go={go} flash={flash}/> : <TgPackagePlaceholder s={s} pkgId={view.pkg} go={go}/>;
  return <TgQueue s={s} reviewer={reviewer} role={role} flash={flash} go={go} initialTab={view.tab}/>;
}

// ---------- queue ----------
function TgQueue({s, reviewer, role, flash, go, initialTab}){
  const [tab,setTab] = React.useState(initialTab||'files');
  const [ff,setFf] = React.useState(reviewer?'review':'valuable');
  const [pf,setPf] = React.useState('work');
  const [q,setQ] = React.useState('');
  const [sel,setSel] = React.useState([]);
  const [groupDlg,setGroupDlg] = React.useState(null);   // {groupId?, files:[ids]}
  const [addPkg,setAddPkg] = React.useState(null);       // subject key
  const [unvalue,setUnvalue] = React.useState(null);     // subject being removed
  const [creating,setCreating] = React.useState(false);

  // rows: groups collapse their files into one row
  const subjects = [];
  s.files.forEach(f=>{
    if(f.groupId){ if(!subjects.find(x=>x.key==='g:'+f.groupId)){ const sub=tgSubject(s,'g:'+f.groupId); sub && subjects.push(sub); } }
    else subjects.push(tgSubject(s,'f:'+f.id));
  });
  const stOf = sub=>sub.rec.status;
  const fileFilters = reviewer
    ? {review:['sent'], decided:['ready','denied','rework'], complete:['complete'], all:null}
    : {valuable:TG_UNSENT, review:['sent','ready','denied'], complete:['complete'], all:null};
  const fileLabels = reviewer ? {review:'To review', decided:'Decided', complete:'Complete', all:'All'} : {valuable:'Valuable', review:'In review', complete:'Complete', all:'All'};
  const countF = k=>subjects.filter(x=>!fileFilters[k] || fileFilters[k].includes(stOf(x))).length;
  const ql=q.trim().toLowerCase();
  let rows = subjects.filter(x=>(!fileFilters[ff] || fileFilters[ff].includes(stOf(x))) && (!ql || (x.group?x.group.name+' ':'')+x.files.map(f=>f.title).join(' ').toLowerCase().includes(ql)));

  const live = s.packages.filter(p=>!TG_ARCHIVED.includes(p.status));
  const pkgFilters = {work:['open','drafting'], released:['released'], all:null};
  const pkgRows = live.filter(p=>(!pkgFilters[pf] || pkgFilters[pf].includes(p.status)) && (!ql || p.name.toLowerCase().includes(ql))).sort((a,b)=>b.createdAt-a.createdAt);
  const archived = s.packages.filter(p=>TG_ARCHIVED.includes(p.status));

  const selectable = sub=>!sub.group && TG_UNSENT.includes(stOf(sub)) && !reviewer;
  const toggleSel = id=>setSel(x=>x.includes(id)?x.filter(i=>i!==id):[...x,id]);
  const openSubject = sub=>go({screen:'justify', key:sub.group?'g:'+sub.group.id:'f:'+sub.files[0].id});
  const showPkg = pkg=>go({screen:'package',pkg:pkg.id});
  const kindLabel = k=>({pdf:'PDF', doc:'Document', documents:'Document', mail:'Email', emails:'Email', audio:'Audio', video:'Video', videos:'Video', image:'Image', images:'Image', code:'Code', sheet:'Spreadsheet'})[k] || 'File';
  const author = sub=>{ const id=sub.rec.author||sub.files[0].author||TG_ME; return (PEOPLE[id]||{name:id}).name; };

  // the one button a file row needs: primary when it's waiting on you
  function rowAction(sub){
    const st=stOf(sub), key=sub.group?'g:'+sub.group.id:'f:'+sub.files[0].id;
    if(reviewer) return st==='sent' ? <QueueAction primary onClick={()=>openSubject(sub)}>Review</QueueAction>
                                    : <QueueAction onClick={()=>openSubject(sub)}>View</QueueAction>;
    if(st==='ready') return <QueueAction primary onClick={()=>setAddPkg(key)}>Add to package</QueueAction>;
    const label = {needs:'Justify', draft:'Continue', rework:'Rework'}[st];
    return label ? <QueueAction primary onClick={()=>openSubject(sub)}>{label}</QueueAction>
                 : <QueueAction onClick={()=>openSubject(sub)}>View</QueueAction>;
  }
  // ⋮ menu: everything else a row can do
  function rowMenu(sub){
    const st=stOf(sub), f0=sub.files[0], g=sub.group, key=g?'g:'+g.id:'f:'+f0.id, name=g?g.name:f0.title;
    const pkg = f0.packageId && s.packages.find(p=>p.id===f0.packageId);
    const items = [
      g && TG_UNSENT.includes(st) && !reviewer && {icon:'pen', label:'Edit group', onSelect:()=>setGroupDlg({groupId:g.id, files:g.files})},
      g && TG_UNSENT.includes(st) && !reviewer && {icon:'layers', label:'Ungroup', onSelect:()=>{ tgUngroup(g.id); flash&&flash('Ungrouped'); }},
      // any valuable file can join a package; it only needs an approved justification once a report uses it (D-040)
      !pkg && !reviewer && st!=='ready' && st!=='denied' && {icon:'archive', label:'Add to package', description:'Justify it before a report uses it', onSelect:()=>setAddPkg(key)},
      pkg && {icon:'archive', label:'View package', onSelect:()=>go({screen:'package',pkg:pkg.id})},
      pkg && !reviewer && {icon:'x', label:'Remove from package', onSelect:()=>{ tgRemoveFromPackage(key); flash&&flash(st==='complete'?'Removed from package · back to Ready to package':'Removed from package'); }},
          !reviewer && 'sep',
      !reviewer && {icon:'trash', label:'Remove valuable', description:'Takes it out of Triage', danger:true, onSelect:()=>setUnvalue(sub)},
    ].filter(Boolean).filter((x,k,a)=>!(x==='sep' && k===0));
    if(!items.length) return <span style={{width:32,flex:'none'}}></span>;
    return <Menu label={'Options for '+name} width={220} items={items}
      trigger={({props})=><button {...props} className="btn btn-ghost btn-icon" aria-label={'More options for '+name}><Icon name="dots-vertical" size={16}/></button>}/>;
  }

  const fileCols = [
    !reviewer && {key:'sel', label:<span className="sr-only">Select</span>, w:'20px'},
    {key:'file', label:'File', w:'minmax(0,3.2fr)', value:x=>x.group?x.group.name:x.files[0].title},
    {key:'type', label:'Type', w:'72px', value:x=>x.files[0].valType},
    reviewer && {key:'author', label:'Author', w:'minmax(0,1fr)', hide:860, value:x=>author(x)},
    {key:'added', label:'Added', w:'112px', hide:640, dir0:-1, value:x=>Math.max(...x.files.map(f=>f.added))},
    {key:'status', label:'Status', w:'164px', value:x=>Object.keys(TG_STATUS).indexOf(stOf(x))},
  ].filter(Boolean);

  return (
    <div className="rise">
      <PageHeader title="File Triage"
        action={<div style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}>
          <button className="btn btn-secondary" onClick={()=>go({screen:'archive'})}><Icon name="archive" size={15}/>Archive</button>
          {!reviewer && <button className="btn btn-primary" onClick={()=>setCreating(true)}><Icon name="plus" size={15}/>Create package</button>}
        </div>}/>
      <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-16)'}}>
        <TgActivity s={s} go={go}/>

        <QueueToolbar search={{value:q, onChange:setQ, placeholder:tab==='files'?'Search files and groups':'Search packages', label:tab==='files'?'Search files':'Search packages'}}>
          <SegControl size="sm" label="Queue view" value={tab} onChange={t=>{ setTab(t); setSel([]); }} options={[['files','Files',null,subjects.length],['packages','Packages',null,live.length]]}/>
          <span style={{width:1,height:24,background:'var(--border)'}} aria-hidden="true"></span>
          {tab==='files'
            ? <SegControl size="sm" label="Show files" value={ff} onChange={setFf} options={Object.keys(fileFilters).map(k=>[k,fileLabels[k],null,countF(k)])}/>
            : <SegControl size="sm" label="Show packages" value={pf} onChange={setPf} options={[['work','In work',null,live.filter(p=>p.status!=='released').length],['released','Released',null,live.filter(p=>p.status==='released').length],['all','All',null,live.length]]}/>}
        </QueueToolbar>

        {tab==='files' && sel.length>0 && (
          <div className="tg-selbar" role="region" aria-label="Selection">
            <b>{sel.length} selected</b>
            {sel.length>=2 && <button className="btn btn-secondary" onClick={()=>setGroupDlg({files:sel})}><Icon name="plus" size={15}/>Add to group</button>}
            {sel.length<2 && <span className="muted" style={{fontSize:'var(--text-sm)'}}>Select another file to group them.</span>}
            <span style={{flex:1}}></span>
            <button className="btn btn-ghost" onClick={()=>setSel([])}>Clear</button>
          </div>)}

        {tab==='files' ? (
          <Queue label="Triage files" rows={rows} rowKey={sub=>sub.key} columns={fileCols} actionsWidth="210px" defaultSort={{key:'added', dir:-1}}
            empty={<div className="card"><EmptyState icon="inbox" title={ql?'No files match':reviewer?'Nothing waiting for your approval':'Queue is empty'}>
              {ql?'Try another search.':reviewer?'Justifications appear here when an investigator sends them.':'Mark a file Valuable in the file viewer and it shows up here.'}</EmptyState></div>}
            cells={sub=>{
              const st=stOf(sub), f0=sub.files[0], g=sub.group;
              const pkg = f0.packageId && s.packages.find(p=>p.id===f0.packageId);
              const added = Math.max(...sub.files.map(f=>f.added));
              const names = sub.files.map(f=>f.title).join(', ');
              return {
                sel: selectable(sub) ? <input type="checkbox" checked={sel.includes(f0.id)} onChange={()=>toggleSel(f0.id)} aria-label={'Select '+f0.title} style={{accentColor:'var(--accent)',margin:0}}/> : null,
                file:<QueueTitle lead={<QueueTile icon={g?'layers':(TG_KIND_ICON[f0.kind]||'file')} label={g?'Group':kindLabel(f0.kind)} color={g?'var(--primary)':undefined} tint={g?'var(--primary-tint)':undefined}/>}
                  title={g?g.name:f0.title} titleAttr={g?g.name:f0.title} onOpen={()=>openSubject(sub)}
                  meta={g ? <span title={names}>{sub.files.length} files · {names}</span>
                          : <>{kindLabel(f0.kind)} · <FileUid name={f0.title}/>{pkg && <> · In <button className="linkish tg-link" onClick={()=>showPkg(pkg)}>{pkg.name}</button></>}</>}/>,
                type:<span className="attr">Type {f0.valType}</span>,
                author:<span style={{fontSize:'var(--text-sm)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',display:'block'}}>{author(sub)}</span>,
                added:<QueueDate at={tgDate(added).replace(/, \d{4}$/,'')} sub={tgAgo(added)}/>,
                status:<TgPill k={st}/>,
              };
            }}
            actions={sub=><>{rowAction(sub)}{rowMenu(sub)}</>}
            below={sub=>{
              const st=stOf(sub);
              if(!((st==='rework'||st==='denied') && sub.rec.note)) return null;
              const who = sub.rec.decidedBy ? (PEOPLE[sub.rec.decidedBy]||{name:sub.rec.decidedBy}).name.split(' ')[0] : 'Review team';
              const c = st==='denied' ? {bg:'var(--destructive-subtle)', fg:'var(--destructive-hover)'} : {bg:'var(--cat-orange-subtle)', fg:'var(--cat-orange)'};
              return <div className="queue__note" style={{background:c.bg}} title={who+': '+sub.rec.note}><b style={{color:c.fg}}>{who}:</b> {sub.rec.note}</div>;
            }}/>
        ) : (
          <Queue label="Triage packages" rows={pkgRows} rowKey={p=>p.id} actionsWidth="230px"
            defaultSort={{key:'created', dir:-1}}
            columns={[
              {key:'pkg', label:'Package', w:'minmax(0,2.6fr)', value:p=>p.name},
              {key:'created', label:'Created', w:'112px', hide:640, dir0:-1, value:p=>p.createdAt},
              {key:'status', label:'Status', w:'164px', value:p=>p.status},
            ]}
            empty={<div className="card"><EmptyState icon="archive" title={ql?'No packages match':'Queue is empty'}>{ql?'Try another search.':reviewer?'Packages appear here once investigators create them.':'Create a package, then add approved files to it.'}</EmptyState></div>}
            cells={p=>{
              const n=p.files.length||p.count||0, team=[p.createdBy,...(p.collaborators||[])];
              const names=team.map(id=>id===TG_ME?'you':(PEOPLE[id]||{name:id}).name.split(' ')[0]);
              return {
                pkg:<QueueTitle lead={<QueueTile icon="archive" label="Package"/>} title={p.name} onOpen={()=>go({screen:'package',pkg:p.id})}
                  meta={<>{n} file{n===1?'':'s'} · {names.join(', ')}</>}/>,
                created:<QueueDate at={tgDate(p.createdAt).replace(/, \d{4}$/,'')} sub={tgAgo(p.createdAt)}/>,
                status:<TgPill k={p.status} pkg/>,
              };
            }}
            actions={p=>{
              // creator and collaborators draft and release; everyone else views (D-040)
              const member = !reviewer && tgIsMember(p), open = ()=>go({screen:'package',pkg:p.id});
              const main = member && p.status==='open' ? <QueueAction primary onClick={open}>Draft reports</QueueAction>
                         : member && p.status==='drafting' ? <QueueAction primary onClick={open}>Continue drafting</QueueAction>
                         : <QueueAction onClick={open}>View</QueueAction>;
              return <>
                {main}
                {member && p.status!=='released' ? <Menu label={'Options for '+p.name} width={220}
                  trigger={({props})=><button {...props} className="btn btn-ghost btn-icon" aria-label={'More options for '+p.name}><Icon name="dots-vertical" size={16}/></button>}
                  items={[{icon:'flag',label:'Mark not threshold',onSelect:()=>{ tgPkgStatus(p.id,'notthreshold'); flash&&flash(p.name+' moved to the archive'); }},
                          {icon:'x',label:'Deny',onSelect:()=>{ tgPkgStatus(p.id,'denied'); flash&&flash(p.name+' denied · moved to the archive'); }},
                          'sep', {icon:'trash',label:'Delete package',danger:true,onSelect:()=>{ tgPkgStatus(p.id,'deleted'); flash&&flash(p.name+' deleted · restore it from the archive'); }}]}/>
                  : <span style={{width:32,flex:'none'}}></span>}
              </>;
            }}/>
        )}
      </div>
      {unvalue && (()=>{ const g=unvalue.group, n=unvalue.files.length, name=g?g.name:unvalue.files[0].title;
        return <Dialog onClose={()=>setUnvalue(null)} size="sm" labelledBy="tg-unval-title">
          <div className="dlg-head"><div><div id="tg-unval-title" className="dlg-title">Remove valuable?</div>
            <div className="muted" style={{fontSize:'var(--text-sm)'}}>{name}</div></div>
            <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setUnvalue(null)}><Icon name="x" size={17}/></button></div>
          <div style={{padding:'var(--space-4) var(--space-5)',fontSize:'var(--text-sm)',lineHeight:1.55,color:'var(--secondary-foreground)'}}>
            {g?'All '+n+' files in this group':'This file'} will leave the File Triage queue{unvalue.files.some(f=>f.packageId)?' and its package':''}, and go back to Unprocessed in the file viewer. Any justification written for {g?'them':'it'} is deleted.</div>
          <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setUnvalue(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={()=>{ tgUnvalue(unvalue.key); setUnvalue(null); flash&&flash((g?n+' files':'File')+' removed from Triage'); }}><Icon name="trash" size={15}/>Remove valuable</button></div>
        </Dialog>; })()}
      {groupDlg && <TgGroupDialog s={s} init={groupDlg} onClose={()=>setGroupDlg(null)} onDone={msg=>{ setGroupDlg(null); setSel([]); flash&&flash(msg); }}/>}
      {addPkg && <TgAddToPackage s={s} subjectKey={addPkg} onClose={()=>setAddPkg(null)} onDone={msg=>{ setAddPkg(null); flash&&flash(msg); }}/>}
      {creating && <TgCreatePackage onClose={()=>setCreating(false)} onDone={p=>{ setCreating(false); setTab('packages'); setPf('work'); flash&&flash('Package created · '+p.name); }}/>}
    </div>
  );
}

// activity cards: each opens a list; an event jumps to its file or package
function TgActivity({s, go}){
  const kinds = [
    {k:'new', label:'New items', icon:'inbox', color:'var(--cat-violet)'},
    {k:'status', label:'Status changes', icon:'arrow_right', color:'var(--cat-orange)'},
    {k:'comment', label:'New comments', icon:'comment', color:'var(--cat-green)'},
    {k:'translation', label:'Translations completed', icon:'translate', color:'var(--cat-blue)'},
  ];
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'var(--space-3)'}}>
      {kinds.map(c=>{ const ev=s.activity.filter(a=>a.kind===c.k); return (
        <Popover key={c.k} label={c.label} width={360} align="start" trigger={({props,open})=>(
          <button {...props} className={'card stat stat--sm stat--click tg-act'+(open?' is-open':'')} aria-label={c.label+': '+ev.length}>
            <span className="stat__tile" style={{background:withAlpha(c.color,'1a'),color:c.color}}><Icon name={c.icon} size={17}/></span>
            <span className="stat__text" style={{flex:1}}><span className="stat__value">{ev.length}</span><span className="stat__label">{c.label}</span></span>
            <Icon name="chevron_down" size={14} style={{color:'var(--muted-foreground)'}}/>
          </button>)}>
          {close=>(
            <div style={{padding:'var(--space-2)'}}>
              <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',padding:'var(--space-1-5) var(--space-2)'}}>{c.label}</div>
              {ev.length===0 ? <EmptyState size="sm" title="All caught up"/> : ev.map((a,i)=>(
                <button key={i} className="menu__item" onClick={()=>{ close(); a.pkg ? go({screen:'package',pkg:a.pkg}) : go({screen:'justify',key:'f:'+a.file}); }}>
                  <span className="menu__text"><span className="menu__label" style={{fontWeight:'var(--weight-regular)'}}>{a.text}</span><span className="menu__desc">{tgAgo(a.at)}</span></span>
                  <Icon name="arrow_right" size={14} style={{color:'var(--muted-foreground)'}}/>
                </button>))}
            </div>)}
        </Popover>);})}
    </div>
  );
}

// ---------- store actions ----------
function tgGroupRemove(gid, fid){ tgSet(s=>{ const g=s.groups.find(x=>x.id===gid); if(!g) return s; g.files=g.files.filter(id=>id!==fid);
  const f=s.files.find(x=>x.id===fid); if(f){ f.groupId=null; f.status=f.status==='rework'?'rework':(Object.values(f.answers||{}).some(Boolean)?'draft':'needs'); }
  if(g.files.length<2){ g.files.forEach(id=>{ const x=s.files.find(y=>y.id===id); if(x){ x.groupId=null; x.answers={...g.answers}; } }); s.groups=s.groups.filter(x=>x.id!==gid); }
  return s; }); }
function tgUngroup(gid){ tgSet(s=>{ const g=s.groups.find(x=>x.id===gid); if(!g) return s;
  g.files.forEach(id=>{ const f=s.files.find(x=>x.id===id); if(f){ f.groupId=null; if(id===g.anchor) f.answers={...g.answers}; } }); s.groups=s.groups.filter(x=>x.id!==gid); return s; }); }
function tgPkgStatus(id, status){ tgSet(s=>{ const p=s.packages.find(x=>x.id===id); if(p) p.status=status;
  s.activity.unshift({kind:'status', text:p.name+' → '+TG_PKG_STATUS[status].label, pkg:id, at:Date.now()}); return s; }); }
function tgIsMember(p){ return p.createdBy===TG_ME || (p.collaborators||[]).includes(TG_ME); }
function tgRemoveFromPackage(key){ tgSet(s=>{ const sub=tgSubject(s,key); if(!sub) return s;
  sub.files.forEach(f=>{ s.packages.forEach(p=>p.files=p.files.filter(id=>id!==f.id)); f.packageId=null; if(f.status==='complete') f.status='ready'; }); if(sub.group && sub.group.status==='complete') sub.group.status='ready'; return s; }); }

// ---------- dialogs ----------
function TgGroupDialog({s, init, onClose, onDone}){
  const editing = init.groupId && s.groups.find(g=>g.id===init.groupId);
  const [name,setName] = React.useState(editing?editing.name:'');
  const [ids,setIds] = React.useState(init.files);
  const [anchor,setAnchor] = React.useState(editing?editing.anchor:init.files[0]);
  const [err,setErr] = React.useState('');
  const files = ids.map(id=>s.files.find(f=>f.id===id)).filter(Boolean);
  const eligible = s.files.filter(f=>!ids.includes(f.id) && !f.groupId && TG_UNSENT.includes(f.status));
  const anchorFile = files.find(f=>f.id===anchor) || files[0];
  function save(){
    if(!name.trim()){ setErr('Give the group a name.'); return; }
    if(files.length<2){ setErr('A group needs at least two files.'); return; }
    tgSet(st=>{
      let g = editing ? st.groups.find(x=>x.id===editing.id) : null;
      const src = st.files.find(f=>f.id===(anchorFile&&anchorFile.id));
      if(!g){ g={id:'G-'+Date.now().toString(36), name:name.trim(), files:[], anchor:src.id, status:'needs', answers:{...(src.answers||{})}, refs:{}, needsLinked:false, note:'', decidedBy:null, savedAt:null, sentAt:null, others:{}}; st.groups.push(g); }
      g.name=name.trim(); g.anchor=src.id;
      if(!editing) g.answers={...(src.answers||{})};
      // text kept from the other files' drafts
      g.others = g.others||{};
      ids.forEach(id=>{ const f=st.files.find(x=>x.id===id); if(f && id!==src.id && Object.values(f.answers||{}).some(Boolean)) g.others[id]=f.answers; });
      st.files.forEach(f=>{ if(f.groupId===g.id && !ids.includes(f.id)) f.groupId=null; });
      ids.forEach(id=>{ const f=st.files.find(x=>x.id===id); if(f){ f.groupId=g.id; f.status=g.status; } });
      g.files=ids.slice();
      return st;
    });
    onDone(editing?'Group updated':'Grouped '+files.length+' files · they share one justification');
  }
  return (
    <Dialog onClose={onClose} size="md" labelledBy="tg-grp-title" dirty={!!name}>
      <div className="dlg-head"><div><div id="tg-grp-title" className="dlg-title">{editing?'Edit group':'Group files'}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Grouped files share one justification and are approved together.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)',overflowY:'auto'}}>
        <div><label htmlFor="tg-grp-name" className="field-label">Group name</label>
          <input id="tg-grp-name" className="tb-in" value={name} onChange={e=>{ setName(e.target.value); setErr(''); }} placeholder="e.g. Lyon transfer emails" aria-invalid={!!err && !name.trim()}/></div>
        <div>
          <div className="field-label">Files ({files.length})</div>
          <div style={{border:'1px solid var(--border)',borderRadius:10}}>
            {files.map((f,i)=>(
              <div key={f.id} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2) var(--space-3)',borderTop:i?'1px solid var(--border)':0}}>
                <TgIconTile kind={f.kind}/>
                <span style={{flex:1,minWidth:0}}><span style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)'}}>{f.title}</span>
                  <span className="muted" style={{fontSize:'var(--text-xs)'}}>{f.reasons.map(r=>tgReason(r).label).join(' · ')||'No reasons'}</span></span>
                <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Remove '+f.title} title="Remove" onClick={()=>setIds(x=>x.filter(id=>id!==f.id))}><Icon name="x" size={14}/></button>
              </div>))}
          </div>
          {eligible.length>0 && <div style={{marginTop:'var(--space-2)'}}><Menu label="Add files" width={320} align="start"
            trigger={({props})=><button {...props} className="btn btn-ghost"><Icon name="plus" size={15}/>Add files</button>}
            items={eligible.map(f=>({type:'checkbox', icon:TG_KIND_ICON[f.kind]||'file', label:f.title, checked:false, onSelect:()=>setIds(x=>[...x,f.id])}))}/></div>}
        </div>
        {files.length>=2 && <fieldset style={{border:0,padding:0,margin:0}}>
          <legend className="field-label">Starts from</legend>
          <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'calc(-1 * var(--space-1))',marginBottom:'var(--space-2)'}}>The group’s justification starts with this file’s answers. Text from the others stays under “From other drafts”.</div>
          <RadioCards label="Starts from" value={anchorFile&&anchorFile.id} onChange={setAnchor} columns={1}
            options={files.map(f=>{ const n=Object.values(f.answers||{}).filter(Boolean).length; return {value:f.id, label:f.title, desc:n?n+' of 4 answered':'No answers yet'}; })}/>
        </fieldset>}
        {err && <div role="alert" style={{color:'var(--destructive)',fontSize:'var(--text-sm)'}}>{err}</div>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={save}><Icon name={editing?'save':'plus'} size={15}/>{editing?'Save group':'Create group'}</button></div>
    </Dialog>
  );
}
function TgAddToPackage({s, subjectKey, onClose, onDone}){
  const sub = tgSubject(s, subjectKey);
  const options = s.packages.filter(p=>(p.status==='open'||p.status==='drafting') && tgIsMember(p));
  const [mode,setMode] = React.useState(options.length?'existing':'new');
  const [pick,setPick] = React.useState(options[0]?options[0].id:null);
  const [name,setName] = React.useState('');
  if(!sub) return null;
  function save(){
    let pkgName='';
    tgSet(st=>{
      let p = mode==='existing' ? st.packages.find(x=>x.id===pick) : null;
      if(!p){ p={id:'PKG-'+(420+st.packages.length), name:name.trim()||'Untitled package', status:'open', createdBy:TG_ME, collaborators:[], createdAt:Date.now(), files:[]}; st.packages.unshift(p); }
      const s2=tgSubject(st, subjectKey);
      s2.files.forEach(f=>{ if(!p.files.includes(f.id)) p.files.push(f.id); f.packageId=p.id; if(f.status==='ready') f.status='complete'; });
      if(s2.group && s2.group.status==='ready') s2.group.status='complete';
      st.activity.unshift({kind:'new', text:(s2.group?s2.group.name:s2.files[0].title)+' added to '+p.name, pkg:p.id, at:Date.now()});
      pkgName=p.name; return st;
    });
    onDone('Added to '+pkgName+(sub.files.length>1?' · '+sub.files.length+' files':''));
  }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="tg-add-title" dirty={!!name}>
      <div className="dlg-head"><div><div id="tg-add-title" className="dlg-title">Add to package</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{sub.group?sub.group.name+' · '+sub.files.length+' files go together':sub.files[0].title}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {sub.rec.status!=='ready' && <div className="muted" role="note" style={{fontSize:'var(--text-sm)',lineHeight:1.5,padding:'var(--space-2-5) var(--space-3)',borderRadius:8,background:'var(--background)'}}>
          This {sub.group?'group isn’t':'file isn’t'} approved yet. It can go in the package now; it needs an approved justification before a report can use it.</div>}
        <SegControl fill label="Package" value={mode} onChange={setMode} options={[['existing','Add to existing',null,options.length],['new','Create new package']]}/>
        {mode==='existing' ? (options.length ? <RadioCards label="Packages" value={pick} onChange={setPick} columns={1}
            options={options.map(p=>({value:p.id, label:p.name, desc:(p.files.length||p.count||0)+' files · '+TG_PKG_STATUS[p.status].label}))}/>
 : <EmptyState size="sm" title="No packages are open for new files. Create one instead."/>)
        : <div><label htmlFor="tg-new-pkg" className="field-label">Package name</label>
            <input id="tg-new-pkg" className="tb-in" autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter' && name.trim()) save(); }} placeholder="e.g. Meridian transfers — Q2 wires"/></div>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={mode==='existing'?!pick:!name.trim()} onClick={save}><Icon name="plus" size={15}/>Add to package</button></div>
    </Dialog>
  );
}
function TgCreatePackage({onClose, onDone}){
  const [name,setName] = React.useState('');
  function save(){ if(!name.trim()) return; let p; tgSet(st=>{ p={id:'PKG-'+(420+st.packages.length), name:name.trim(), status:'open', createdBy:TG_ME, collaborators:[], createdAt:Date.now(), files:[]}; st.packages.unshift(p); return st; }); onDone(p); }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="tg-create-title" dirty={!!name}>
      <div className="dlg-head"><div><div id="tg-create-title" className="dlg-title">Create package</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Add approved files to it from the queue.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)'}}><label htmlFor="tg-pkg-name" className="field-label">Package name</label>
        <input id="tg-pkg-name" className="tb-in" autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') save(); }} placeholder="e.g. Meridian transfers — Q2 wires"/></div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!name.trim()} onClick={save}><Icon name="plus" size={15}/>Create package</button></div>
    </Dialog>
  );
}

// ---------- archive ----------
function TgArchive({s, flash, go}){
  const [q,setQ] = React.useState('');
  const list = s.packages.filter(p=>TG_ARCHIVED.includes(p.status) && (!q.trim() || p.name.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="rise">
      <PageHeader lead={<button className="btn btn-secondary btn-icon" aria-label="Back to queue" title="Back to queue" onClick={()=>go({screen:'queue',tab:'packages'})}><Icon name="arrow_left" size={17}/></button>} crumbs={[{label:'File Triage', onClick:()=>go({screen:'queue',tab:'packages'})},{label:'Archive'}]} title="File Triage"/>
      <div className="page" style={{paddingTop:'var(--space-5)',paddingBottom:'var(--space-16)'}}>
        <p className="muted" style={{margin:'0 0 var(--space-4)',fontSize:'var(--text-base)'}}>Deleted, denied and not-threshold packages. Restore one to move it back to Open.</p>
        <QueueToolbar search={{value:q, onChange:setQ, placeholder:'Search archived packages', label:'Search archived packages'}}/>
        <Queue label="Archived packages" rows={list} rowKey={p=>p.id} actionsWidth="140px"
          defaultSort={{key:'created', dir:-1}}
          columns={[{key:'pkg', label:'Package', w:'minmax(0,2.6fr)', value:p=>p.name},{key:'created', label:'Created', w:'112px', hide:640, dir0:-1, value:p=>p.createdAt},{key:'status', label:'Status', w:'164px', value:p=>p.status}]}
          empty={<div className="card"><EmptyState icon="archive" title={q.trim()?'No packages match':'The archive is empty'}/></div>}
          cells={p=>({
            pkg:<QueueTitle lead={<QueueTile icon="archive" label="Package"/>} title={p.name}
              meta={<>{p.files.length||p.count||0} attachments · {(PEOPLE[p.createdBy]||{name:p.createdBy}).name}</>}/>,
            created:<QueueDate at={tgDate(p.createdAt).replace(/, \d{4}$/,'')} sub={tgAgo(p.createdAt)}/>,
            status:<TgPill k={p.status} pkg/>,
          })}
          actions={p=><QueueAction onClick={()=>{ tgPkgStatus(p.id,'open'); flash&&flash(p.name+' restored to Open'); }}>Restore</QueueAction>}/>
      </div>
    </div>
  );
}

// ---------- package placeholder (round 2) ----------
function TgPackagePlaceholder({s, pkgId, go}){
  const p = s.packages.find(x=>x.id===pkgId);
  const files = p ? p.files.map(id=>s.files.find(f=>f.id===id)).filter(Boolean) : [];
  return (
    <div className="rise">
      <PageHeader crumbs={[{label:'File Triage', onClick:()=>go({screen:'queue',tab:'packages'})},{label:p?p.name:'Package'}]} title="File Triage"
        extra={p && <TgPill k={p.status} pkg/>}
        lead={<button className="btn btn-secondary btn-icon" aria-label="Back to Packages" title="Back to Packages" onClick={()=>go({screen:'queue',tab:'packages'})}><Icon name="arrow_left" size={17}/></button>}/>
      <div className="page" style={{paddingTop:'var(--space-6)'}}>
        <div className="card"><EmptyState icon="pen" title="The package workspace is coming in the next round">Drafting the Summary, Findings and Actions reports, attachments, comments, history and release will live here. There’s no review step: the creator or a collaborator releases it.</EmptyState>
          {files.length>0 && <div style={{borderTop:'1px solid var(--border)',padding:'var(--space-4) var(--space-5)'}}>
            <div className="field-label">Files in this package</div>
            <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)'}}>{files.map(f=><button key={f.id} className="chip" onClick={()=>go({screen:'justify',key:'f:'+f.id})}>{f.title}</button>)}</div>
          </div>}
        </div>
      </div>
    </div>
  );
}

// ---------- justification page ----------
function TgJustify({s, subjectKey, reviewer, flash, go, setPage}){
  const sub = tgSubject(s, subjectKey);
  const [answers,setAnswers] = React.useState(()=>sub?{...(sub.rec.answers||{})}:{});
  const [refs,setRefs] = React.useState(()=>sub?{...(sub.rec.refs||{})}:{});
  const [dirty,setDirty] = React.useState(false);
  const [errors,setErrors] = React.useState({});
  const [note,setNote] = React.useState('');
  const [noteErr,setNoteErr] = React.useState('');
  const [approveErr,setApproveErr] = React.useState('');
  const [idx,setIdx] = React.useState(0);
  const [pane,setPane] = React.useState('form');
  const [details,setDetails] = React.useState(false);
  const [groupDlg,setGroupDlg] = React.useState(null);
  const [addPkg,setAddPkg] = React.useState(false);
  const [showOthers,setShowOthers] = React.useState(false);
  const [narrow,setNarrow] = React.useState(()=>window.innerWidth<1024);
  React.useEffect(()=>{ const h=()=>setNarrow(window.innerWidth<1024); window.addEventListener('resize',h); return ()=>window.removeEventListener('resize',h); },[]);
  React.useEffect(()=>{ if(sub){ setAnswers({...(sub.rec.answers||{})}); setRefs({...(sub.rec.refs||{})}); setDirty(false); setErrors({}); setNote(''); setNoteErr(''); setApproveErr(''); setIdx(0); } },[subjectKey]);
  // J / K step through a group's files in the viewer
  React.useEffect(()=>{
    const k=e=>{ if(/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || !sub || sub.files.length<2) return;
      if(e.key==='j') setIdx(i=>Math.min(sub.files.length-1,i+1)); if(e.key==='k') setIdx(i=>Math.max(0,i-1)); };
    window.addEventListener('keydown',k); return ()=>window.removeEventListener('keydown',k);
  },[subjectKey, sub && sub.files.length]);
  if(!sub) return <div className="page" style={{paddingTop:'var(--space-8)'}}><div className="card"><EmptyState icon="inbox" title="This file isn’t in the queue any more" action={<button className="btn btn-secondary" onClick={()=>go({screen:'queue'})}><Icon name="chevron_left" size={15}/>Back to queue</button>}/></div></div>;

  const st = sub.rec.status, g = sub.group, rec = sub.rec;
  const editable = !reviewer && TG_UNSENT.includes(st);
  const reasons = g ? Array.from(new Set(sub.files.flatMap(f=>f.reasons))) : sub.files[0].reasons;
  const valType = sub.files[0].valType;
  const missing = TG_QUESTIONS.filter(q=>!(answers[q.id]||'').trim());
  const linkedMissing = rec.needsLinked && !g;
  const canSend = missing.length===0 && !linkedMissing && reasons.length>0;
  const fileNow = sub.files[Math.min(idx, sub.files.length-1)];
  const r = tgResult(fileNow);
  const mgr = (PEOPLE[TG_MANAGER]||{name:'your manager'}).name;
  const pkg = sub.files[0].packageId && s.packages.find(p=>p.id===sub.files[0].packageId);

  // the file switcher lists what this role works through

  function update(patch){ tgSet(st2=>tgPatchSubject(st2, sub.key, patch)); }
  function saveDraft(){ update({answers, refs, savedAt:Date.now(), status: st==='needs'?'draft':st}); setDirty(false); flash&&flash('Draft saved'); }
  function send(){
    if(!canSend){
      const e={}; missing.forEach(q=>e[q.id]='Answer this question before sending.'); setErrors(e);
      const first = missing[0] && document.getElementById('tg-'+missing[0].id); first && (first.scrollIntoView({behavior:'smooth',block:'center'}), first.focus({preventScroll:true}));
      if(linkedMissing) flash&&flash('This file needs a linked file: group it with another file first');
      return;
    }
    update({answers, refs, status:'sent', sentAt:Date.now(), note:''}); setDirty(false);
    tgSet(st2=>{ st2.activity.unshift({kind:'status', text:(g?g.name:sub.files[0].title)+' sent for approval', file:sub.files[0].id, at:Date.now()}); return st2; });
    flash&&flash('Sent to '+mgr+' for approval');
    go({screen:'queue'});   // D-045: sending returns you to the queue
  }
  function recall(){ update({status:'draft', sentAt:null}); flash&&flash('Recalled · you can edit it again'); }
  function decide(kind){
    if((kind==='denied'||kind==='rework') && !note.trim()){ setNoteErr(kind==='denied'?'Add a note explaining why it’s denied.':'Add a note saying what needs to change.'); document.getElementById('tg-note') && document.getElementById('tg-note').focus(); return; }
    if(kind==='ready' && rec.needsLinked && !g){ setApproveErr('This file can only be approved with its linked files. Request rework so the author groups it.'); return; }
    update({status:kind, note:note.trim(), decidedBy:TG_ME});
    tgSet(st2=>{ st2.activity.unshift({kind:'status', text:(PEOPLE[TG_ME]||{name:'You'}).name+' '+({ready:'approved',rework:'requested rework on',denied:'denied'}[kind])+' '+(g?g.name:sub.files[0].title), file:sub.files[0].id, at:Date.now()}); return st2; });
    flash&&flash({ready:'Approved · ready to package',rework:'Sent back for rework',denied:'Denied'}[kind]);
    setNote('');
  }
  const setAns = (id,v)=>{ setAnswers(a=>({...a,[id]:v})); setDirty(true); if(errors[id] && v.trim()) setErrors(e=>{ const n={...e}; delete n[id]; return n; }); };

  // header actions by role and state
  let actions = null;
  if(!reviewer){
    if(TG_UNSENT.includes(st)) actions = <button className="btn btn-primary" aria-disabled={!canSend||undefined} title={canSend?'':'Answer all four questions'+(linkedMissing?' and group this file with its linked file':'')+' first'} onClick={send} style={canSend?null:{opacity:.55}}><Icon name="send" size={15}/>Send for approval</button>;
    else if(st==='ready') actions = <button className="btn btn-primary" onClick={()=>setAddPkg(true)}><Icon name="plus" size={15}/>Add to package</button>;
    else if(st==='complete' && pkg) actions = <span className="pill" style={{background:'var(--cat-teal-subtle)',color:'var(--cat-teal-fg)'}}>In {pkg.name}</span>;
  } else if(st==='sent'){
    actions = <span style={{display:'inline-flex',gap:'var(--space-2)'}}>
      <button className="btn btn-secondary" style={{color:'var(--destructive)'}} onClick={()=>decide('denied')}><Icon name="x" size={15}/>Deny</button>
      <button className="btn btn-secondary" onClick={()=>decide('rework')}><Icon name="undo" size={15}/>Request rework</button>
      <button className="btn btn-primary" onClick={()=>decide('ready')}><Icon name="check" size={15}/>Approve</button></span>;
  }

  const reasonEdit = editable && !g;
  const form = (
    <div className="tg-form">
      <div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
          <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)'}}>{reviewer?'Review justification':'Justify this '+(g?'group':'file')}</span><TgPill k={st}/></div>
        <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>Added {tgDate(Math.max(...sub.files.map(f=>f.added)))}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1-5)'}}>{reviewer?'Read the responses, add a note, then approve, request rework or deny.':'Answer all four questions, then send it to '+mgr+' for approval.'}</div>
      </div>
      {(st==='rework'||st==='denied') && rec.note && !reviewer && <div role="status">
        <TgNote who={rec.decidedBy} tone={st}>{rec.note}</TgNote></div>}
      {/* single file or group */}
      {g ? (
        <div className="tg-box tg-box--group">
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Icon name="layers" size={15} style={{color:'var(--primary)'}}/>
            <b style={{fontSize:'var(--text-sm)'}}>Group · {sub.files.length} files.</b><span className="muted" style={{fontSize:'var(--text-sm)'}}>One justification covers all of them.</span>
            {editable && <button className="btn btn-ghost" style={{marginLeft:'auto'}} onClick={()=>setGroupDlg({groupId:g.id, files:g.files})}>Edit group</button>}</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)',marginTop:'var(--space-2)'}}>{sub.files.map((f,i)=><button key={f.id} className={'chip'+(i===idx?' on':'')} aria-pressed={i===idx} onClick={()=>{ setIdx(i); if(narrow) setPane('file'); }}>{f.title}</button>)}</div>
        </div>
      ) : (
        <div className="tg-box" style={{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:'var(--space-2-5)'}}>
          <span style={{fontSize:'var(--text-sm)',lineHeight:1.5,overflowWrap:'anywhere'}}><b>Single file.</b> This justification covers <b>{sub.files[0].title}</b> only.</span>
          {editable && <button className="btn btn-secondary" onClick={()=>setGroupDlg({files:[sub.files[0].id]})}><Icon name="layers" size={15}/>Group with other files</button>}
        </div>)}
      {g && g.others && Object.keys(g.others).length>0 && !reviewer && (
        <div className="tg-box">
          <button className="tg-disclose" aria-expanded={showOthers} onClick={()=>setShowOthers(x=>!x)}><Icon name="chevron_right" size={14} style={{transform:showOthers?'rotate(90deg)':'none'}}/>From other drafts ({Object.keys(g.others).length})</button>
          {showOthers && Object.entries(g.others).map(([fid,ans])=>{ const f=s.files.find(x=>x.id===fid); return (
            <div key={fid} style={{marginTop:'var(--space-2)',fontSize:'var(--text-sm)'}}><div className="field-label" style={{marginBottom:'var(--space-1)'}}>{f?f.title:fid}</div>
              {TG_QUESTIONS.filter(q=>ans[q.id]).map(q=><div key={q.id} className="muted" style={{marginBottom:'var(--space-1)'}}><b style={{color:'var(--secondary-foreground)'}}>{q.label}</b> {ans[q.id]}</div>)}</div>);})}
        </div>)}
      {/* reasons */}
      <div>
        <div className="tg-sec"><span>Marked valuable because</span><TgType t={valType}/>
          {reasonEdit && <Menu label="Reasons" width={300} align="end" trigger={({props})=><button {...props} className="btn btn-ghost" style={{marginLeft:'auto'}}>Edit reasons</button>}
            items={tgReasons().map(x=>({type:'checkbox', label:x.label, checked:reasons.includes(x.id), onSelect:()=>tgSet(st2=>{ const f=st2.files.find(y=>y.id===sub.files[0].id); f.reasons=f.reasons.includes(x.id)?f.reasons.filter(i=>i!==x.id):[...f.reasons,x.id]; return st2; })}))}/>}</div>
        {reasons.length===0 ? <div style={{fontSize:'var(--text-sm)',color:'var(--destructive)'}}>Pick at least one reason.</div> :
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>{reasons.map(id=>{ const x=tgReason(id); return (
            <div key={id} className="tg-reason"><b>{x.label}</b>{x.desc && <span>{x.desc}</span>}</div>);})}</div>}
      </div>
      {/* approval rule */}
      <div>
        <div className="tg-sec"><span>Approval rule</span></div>
        <label className="tg-box" style={{display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start',cursor:editable?'pointer':'default'}}>
          <input type="checkbox" checked={!!rec.needsLinked} disabled={!editable} onChange={e=>update({needsLinked:e.target.checked})} style={{accentColor:'var(--accent)',marginTop:'var(--space-1)'}}/>
          <span><b style={{fontSize:'var(--text-sm)'}}>Needs a linked file to be approved</b>
            <span className="muted" style={{display:'block',fontSize:'var(--text-xs)',lineHeight:1.45}}>This file isn’t valuable on its own. It can only be approved together with the files in its group.</span>
            {linkedMissing && editable && <span style={{display:'block',fontSize:'var(--text-xs)',color:'var(--destructive)',marginTop:'var(--space-1)'}}>Group it with its linked file before sending.</span>}</span>
        </label>
      </div>
      {/* questions */}
      {reviewer && TG_UNSENT.includes(st) ? (
        <EmptyState icon="pen" title="Nothing to review yet">{st==='rework'?'Sent back for rework. Waiting on the author to resend it.':'The author hasn’t sent this justification for approval.'}</EmptyState>
      ) : (
      <div>
        <div className="tg-sec"><span>{reviewer?'Author’s responses':'Justification'}</span>{!reviewer && <span className="muted" style={{fontWeight:'var(--weight-regular)',textTransform:'none'}}>· all required</span>}</div>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          {TG_QUESTIONS.map((q,i)=>(
            <div key={q.id}>
              <label htmlFor={'tg-'+q.id} style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1-5)'}}>{i+1}. {q.label}{editable && <span aria-hidden="true" style={{color:'var(--destructive)'}}> *</span>}</label>
              {editable ? <textarea id={'tg-'+q.id} className="tb-in" rows={3} value={answers[q.id]||''} onChange={e=>setAns(q.id,e.target.value)} placeholder={q.ph}
                  aria-invalid={!!errors[q.id]||undefined} aria-describedby={errors[q.id]?'tg-'+q.id+'-err':undefined} aria-required="true" style={{minHeight:84,resize:'vertical'}}/>
                : <div id={'tg-'+q.id} className="tg-answer">{(answers[q.id]||'').trim() || <span className="muted">No answer</span>}</div>}
              {errors[q.id] && <div id={'tg-'+q.id+'-err'} style={{color:'var(--destructive)',fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{errors[q.id]}</div>}
              {g && (editable ? <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-1-5)'}}>
                  <label htmlFor={'tg-ref-'+q.id} className="muted" style={{fontSize:'var(--text-xs)'}}>About</label>
                  <select id={'tg-ref-'+q.id} className="tb-in" value={refs[q.id]||'all'} onChange={e=>{ setRefs(x=>({...x,[q.id]:e.target.value})); setDirty(true); }} style={{height:30,width:'auto',fontSize:'var(--text-xs)'}}>
                    <option value="all">Whole group</option>{sub.files.map(f=><option key={f.id} value={f.id}>{f.title}</option>)}</select></div>
                : refs[q.id] && refs[q.id]!=='all' && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>About {(sub.files.find(f=>f.id===refs[q.id])||{}).title}</div>)}
            </div>))}
        </div>
      </div>)}
      {/* reviewer note / decision */}
      {reviewer && st==='sent' && (
        <div>
          <label htmlFor="tg-note" className="field-label">Reviewer note <span style={{fontWeight:'var(--weight-regular)',color:'var(--muted-foreground)'}}>(required to deny or request rework)</span></label>
          <textarea id="tg-note" className="tb-in" rows={3} value={note} onChange={e=>{ setNote(e.target.value); setNoteErr(''); }} aria-invalid={!!noteErr||undefined} aria-describedby={noteErr?'tg-note-err':undefined} placeholder="What should the author know?" style={{minHeight:76}}/>
          {noteErr && <div id="tg-note-err" style={{color:'var(--destructive)',fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{noteErr}</div>}
          {approveErr && <div role="alert" style={{color:'var(--destructive)',fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{approveErr}</div>}
        </div>)}
      {['ready','denied','complete'].includes(st) && rec.decidedBy && (
        <div className="tg-decision" style={{background:st==='denied'?'var(--destructive-subtle)':'var(--success-subtle)',borderColor:withAlpha(st==='denied'?'var(--destructive)':'var(--success)','40')}}>
          <Icon name={st==='denied'?'x':'check_circle'} size={16} style={{color:st==='denied'?'var(--destructive)':'var(--success-foreground)',flex:'none'}}/>
          <div><b>{st==='denied'?'Denied':'Approved'} by {(PEOPLE[rec.decidedBy]||{name:rec.decidedBy}).name}</b>{rec.note && <div style={{marginTop:'var(--space-0-5)'}}>{rec.note}</div>}</div>
        </div>)}
      {['ready','complete'].includes(st) && !rec.decidedBy && <div className="tg-decision" style={{background:'var(--success-subtle)',borderColor:withAlpha('var(--success)','40')}}>
        <Icon name="check_circle" size={16} style={{color:'var(--success-foreground)'}}/><div><b>Type {valType}: no justification needed.</b> Approved automatically.</div></div>}
    </div>
  );
  const footer = !reviewer && (
    <div className="tg-foot">
      {editable ? <React.Fragment>
        <span className="muted" style={{fontSize:'var(--text-xs)'}} aria-live="polite">{dirty?'Unsaved changes':rec.savedAt?'Draft saved at '+tgTime(rec.savedAt):'Not saved yet'}</span>
        <button className="btn btn-secondary" disabled={!dirty} onClick={saveDraft} style={{marginLeft:'auto'}}><Icon name="save" size={15}/>Save draft</button></React.Fragment>
      : st==='sent' ? <React.Fragment><span className="muted" style={{fontSize:'var(--text-xs)'}}>Sent to {mgr} at {rec.sentAt?tgTime(rec.sentAt):'—'}</span>
        <button className="btn btn-secondary" style={{marginLeft:'auto'}} onClick={recall}><Icon name="undo" size={15}/>Recall to edit</button></React.Fragment>
      : <span className="muted" style={{fontSize:'var(--text-xs)'}}>{st==='denied'?'Denied — this justification is closed.':'Approved — no further changes needed.'}</span>}
    </div>);
  const viewer = (
    <div className="card tg-viewer">
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.title}</div>
          <FileUid name={r.title} copy/>
          <div className="muted" style={{fontSize:'var(--text-xs)',fontFamily:'var(--font-mono)'}}>{(r.path||[]).join(' › ')}</div>
        </div>
        {sub.files.length>1 && <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1)'}}>
          <button className="btn btn-ghost btn-icon" aria-label="Previous file (K)" title="Previous file (K)" disabled={idx===0} onClick={()=>setIdx(i=>i-1)}><Icon name="chevron_left" size={16}/></button>
          <span className="muted" style={{fontSize:'var(--text-sm)',fontVariantNumeric:'tabular-nums'}}>{idx+1} of {sub.files.length}</span>
          <button className="btn btn-ghost btn-icon" aria-label="Next file (J)" title="Next file (J)" disabled={idx===sub.files.length-1} onClick={()=>setIdx(i=>i+1)}><Icon name="chevron_right" size={16}/></button></span>}
      </div>
      <div style={{flex:1,minHeight:0,display:'flex'}}>
        {typeof RxViewer!=='undefined' ? <RxViewer key={r.id} r={r} q="" showDetails={details} setShowDetails={setDetails}/> : <EmptyState icon="file" title="Preview unavailable"/>}
        {details && <div style={{width:'var(--tg-d, 260px)',borderLeft:'1px solid var(--border)',padding:'var(--space-4)',fontSize:'var(--text-sm)',flex:'none',overflowY:'auto',position:'relative'}}><PaneResizer k="tg-details" vname="--tg-d" edge="left" on="self" min={220} max={560} maxPct={0.5} label="Resize details"/>
          <div className="field-label">Details</div>
          {[['Owner',(PEOPLE[r.who]||{name:'—'}).name],['Modified',r.time],['Size',r.size],['Location',(r.path||[]).join(' / ')]].map(([k,v])=>v && <div key={k} style={{marginBottom:'var(--space-2)'}}><div className="muted" style={{fontSize:'var(--text-xs)'}}>{k}</div><div>{v}</div></div>)}
        </div>}
      </div>
    </div>);

  return (
    <div className="tg-justify">
      <div className="tg-jhead">
        <button className="btn btn-secondary btn-icon" aria-label="Back to queue" title="Back to queue" onClick={()=>go({screen:'queue'})}><Icon name="arrow_left" size={17}/></button>
        <div style={{minWidth:0,flex:1}}>
          <nav aria-label="Breadcrumb"><ol className="tg-crumbs">
            <li><button className="crumb" onClick={()=>go({screen:'queue'})}>File Triage</button></li><Icon name="chevron_right" size={12}/>
            <li aria-current="page" style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{reviewer?'Review':'Justification'}</li>
          </ol></nav>
          <h1 className="t-display t-page" style={{margin:'var(--space-1) 0 0'}}>File Triage</h1>
        </div>
        {actions}
      </div>
      {narrow && <div style={{padding:'var(--space-2) var(--space-4)',borderBottom:'1px solid var(--border)',background:'#fff'}}><SegControl tabs fill label="Pane" value={pane} onChange={setPane} options={[['form',reviewer?'Review':'Justification','pen'],['file','File','file']]}/></div>}
      <div className={'tg-panes'+(narrow?' tg-panes--stack':'')}>
        {(!narrow || pane==='form') && <section aria-label={reviewer?'Review':'Justification'} className="tg-left">{!narrow && <PaneResizer k="tg-panes" vname="--tg-a" edge="right" min={320} max={900} maxPct={0.65} label="Resize the form panel"/>}<div className="tg-scroll">{form}</div>{footer}</section>}
        {(!narrow || pane==='file') && <section aria-label="File" className="tg-right">{viewer}</section>}
      </div>
      {groupDlg && <TgGroupDialog s={s} init={groupDlg} onClose={()=>setGroupDlg(null)} onDone={msg=>{ setGroupDlg(null); flash&&flash(msg); const f=tgLoad().files.find(x=>x.id===sub.files[0].id); if(f&&f.groupId) go({screen:'justify',key:'g:'+f.groupId}); }}/>}
      {addPkg && <TgAddToPackage s={s} subjectKey={sub.key} onClose={()=>setAddPkg(false)} onDone={msg=>{ setAddPkg(false); flash&&flash(msg); }}/>}
    </div>
  );
}

// open a file's justification from anywhere (file viewer, tasks)
function openTriage(rxIdOrKey){
  let key = rxIdOrKey;
  if(typeof rxIdOrKey==='number'){ const f=tgFileByResult(tgLoad(), rxIdOrKey); key = f ? (f.groupId?'g:'+f.groupId:'f:'+f.id) : null; }
  window.__triageOpen = key; window.__setPage && window.__setPage('review');
}

// ---------- Tasks board (D-065): Justify · Review · Prep · Sent ----------
// files until they join a package, then the package; denied and archived work isn't on the board
function tgTaskCards(s){
  const out = [], seen = {};
  const who = id=>{ if(typeof P!=='undefined' && !P[id] && typeof PEOPLE!=='undefined' && PEOPLE[id]) P[id]={name:PEOPLE[id].name.split(' ')[0]+' '+PEOPLE[id].name.split(' ')[1][0]+'.', full:PEOPLE[id].name, initials:PEOPLE[id].initials, color:'var(--primary)'}; return id; };
  const col = {needs:'justify', draft:'justify', rework:'justify', sent:'review', ready:'prep'};
  s.files.forEach(f=>{
    const key = f.groupId ? 'g:'+f.groupId : 'f:'+f.id; if(seen[key]) return; seen[key]=1;
    const sub = tgSubject(s, key); if(!sub) return;
    const st = sub.rec.status, w = col[st]; if(!w) return;
    const owner = st==='sent' ? TG_MANAGER : TG_ME;
    out.push({id:'tg-'+key, tg:true, key, wf:'triage', w, g:st==='sent'?'blocked':st==='ready'?'todo':'in_progress',
      title:sub.group ? sub.group.name : sub.files[0].title,
      desc:TG_STATUS[st].label+(sub.group?' · '+sub.files.length+' files':''), who:who(owner),
      pri:st==='rework'?'high':null, due:'', tone:null, done:false, doneDate:'', mine:owner===TG_ME});
  });
  s.packages.filter(p=>['open','drafting','released'].includes(p.status)).forEach(p=>{
    const n = p.count || (p.files||[]).length, done = p.status==='released';
    out.push({id:'tg-pkg:'+p.id, tg:true, key:'pkg:'+p.id, wf:'triage', w:done?'sent':'prep', g:done?'done':'in_progress',
      title:p.name, desc:'Package · '+TG_PKG_STATUS[p.status].label+' · '+n+' file'+(n===1?'':'s'), who:who(p.createdBy),
      pri:null, due:'', tone:null, done, doneDate:done&&p.releasedAt?tgAgo(p.releasedAt):'', mine:tgIsMember(p)});
  });
  return out;
}
function useTgTaskCards(){ const s = useTriage(); return React.useMemo(()=>tgTaskCards(s),[s]); }
if(typeof WF!=='undefined') WF.triage = {label:'File Triage', icon:'ws_triage', color:'var(--success-foreground)', tint:'var(--success-subtle)',
  cols:[{id:'justify',label:'Justify'},{id:'review',label:'Review'},{id:'prep',label:'Prep'},{id:'sent',label:'Sent',tail:true}]};

Object.assign(window, { useTgTaskCards, tgTaskCards, TriageWorkspace, useTriage, tgLoad, tgAddFromResult, tgRemoveByResult, tgFileByResult, tgSubject, openTriage, TgAddToPackage, TG_STATUS });
