// package.jsx — File Triage package viewer (D-067).
// [Package panel: Details (Info · Comments · Attachments · History) · Summary · Findings · Actions] | [file + metadata sheet] | [Ask Donovan]
// Package data lives in the triage store (imin_triage_v1) on each package: reports, attach, comments, history, chat, chats, seen.

const PK_REPORTS = [['summary','Summary'],['findings','Findings'],['actions','Actions']];
const PK_AUDIENCE = ['Decision-makers','Investigators','Legal','External partners'];
const PK_CLASS = ['Unclassified','Confidential','Restricted'];   // lowest to highest
// D-084: a package has one classification; a report can be lower, never higher
const pkClsRank = c=>Math.max(0, PK_CLASS.indexOf(c));
const pkPkgClass = p=>p.classification || PK_CLASS[Math.max(0, ...PK_REPORTS.map(([r])=>pkClsRank(((p.reports||{})[r]||{details:{}}).details.classification)))];
const PK_EXTRA_VERS = [['secondary','Secondary'],['redacted','Redacted']];
const PK_LEFT_KEY = 'imin_pk_left', PK_LEFT_OPEN_KEY = 'imin_pk_left_open';
const pkName = id=>{ const p = personFor(id); return p ? p.full || p.name : id; };
const pkApproved = f=>f && (f.status==='ready' || f.status==='complete');
const pkDate = t=>new Date(t).toLocaleDateString('en-US',{month:'short', day:'numeric', year:'numeric'});

// ---------- foreign-language demo files for packages (D-069) ----------
// pk: the text of each version, one entry per page / transcript line / paragraph
const PK_RX = [
  {id:101, type:'audio', path:['Dropbox','Recordings','Dubai'], title:'مكالمة_دبي_٠٣.m4a', lang:'Arabic', who:'sam', time:'3d ago', size:'18 MB',
    pk:{original:['مرحبا، هل وصل التحويل؟','نعم، مئة واثنان وأربعون ألفاً وخمسمئة يورو، عبر الحساب في قبرص.','لا تخبر قسم المالية قبل الإغلاق.','سأرسل الفاتورة يوم الجمعة.'],
        machine:['Hello, did the transfer arrive?','Yes, one hundred forty-two thousand five hundred euros, through the account in Cyprus.','Do not tell the finance department before the closing.','I will send the invoice on Friday.'],
        human:['Hi — has the transfer come through?','Yes: €142,500, via the Cyprus account.','Don’t tell Finance until after the close.','I’ll send the invoice on Friday.']}},
  {id:102, type:'documents', path:['Network Share','Finance','Moscow'], title:'Бухгалтерская книга — март.docx', lang:'Russian', who:'priya', time:'5d ago', size:'740 KB',
    pk:{original:['Платёж 14 марта: 142 500 € на счёт в Лимассоле. Согласование: не требуется.','Комментарий бухгалтера: провести до закрытия квартала, без уведомления финансового отдела.'],
        machine:['Payment on March 14: €142,500 to an account in Limassol. Approval: not required.','Accountant’s comment: post before the quarter closes, without notifying the finance department.'],
        human:['14 March payment: €142,500 to a Limassol account, marked “no approval needed”.','The accountant notes it should be booked before quarter close and that Finance should not be told.']}},
];
if(typeof window!=='undefined') window.PK_RX = PK_RX;

// ---------- seed the viewer's data on a package (once) ----------
function pkEnsure(pkgId){
  const s0 = tgLoad(), p0 = s0.packages.find(p=>p.id===pkgId);
  // D-068: the Acme demo also holds a French email, so the Original · Machine · Human switch shows
  if(p0 && p0.reports && pkgId==='PKG-0412' && !p0.v2) tgSet(s=>{ const p=s.packages.find(x=>x.id===pkgId), f=s.files.find(x=>x.id==='F-103');
    if(f && !f.packageId){ f.packageId=pkgId; p.files.push('F-103'); p.attach['F-103']={send:{}, ver:{}, extra:[], addedAt:Date.now()-2*3600e3}; }
    p.v2=true; return s; });
  // D-069: Acme also holds a Spanish contract (machine only), an Arabic call (machine + human) and a Russian ledger (machine + human)
  if(p0 && p0.reports && pkgId==='PKG-0412' && !p0.v3) pkAddForeign(pkgId);
  // D-072: a sentence in the Summary with spelling and house-style slips to try the checker on
  if(p0 && p0.reports && pkgId==='PKG-0412' && !p0.v4) tgSet(s=>{ const p=s.packages.find(x=>x.id===pkgId); const r=p.reports.summary;
    r.html = (r.html||'') + '<br>The payment was recieved on March 14, and the target confirmed it by e-mail in order to avoid a seperate aproval. This is very unusual.';
    r.rev = (r.rev||0)+1; p.v4 = true; return s; });
  if(!p0 || p0.reports) return;
  tgSet(s=>{
    const p = s.packages.find(x=>x.id===pkgId), now = Date.now(), H = 3600e3, D = 864e5;
    const blank = {details:{audience:'Decision-makers', classification:'Confidential', period:''}, html:'', editedBy:null, editedAt:null};
    p.reports = {summary:{...blank}, findings:{...blank, details:{...blank.details}}, actions:{...blank, details:{...blank.details}}};
    p.attach = {}; p.comments = []; p.chat = []; p.chats = []; p.seen = {}; p.description = p.description||'';
    p.history = [{at:p.createdAt||now, who:p.createdBy, what:'Created the package'}];
    if(pkgId==='PKG-0412'){
      // demo: four files, two reports started, comments and history to read
      p.v2 = true;
      ['F-106','F-107','F-101','F-103'].forEach(id=>{ const f=s.files.find(x=>x.id===id); if(f && !f.packageId){ f.packageId=pkgId; if(f.status==='ready') f.status='complete'; if(!p.files.includes(id)) p.files.push(id); } });
      p.status = 'drafting'; p.description = 'Q4 contract and finance records for the Acme Corp renewal review.';
      p.reports.summary = {details:{audience:'Decision-makers', classification:'Confidential', period:'Q4 2025'},
        html:'This package collects the Q4 contract and finance records supporting the Acme Corp renewal review.<br><br><ol><li>Pricing was revised on 3 March, before signature.</li><li>The signed copy is only held in one repository.</li><li>An early-termination clause was added late.</li></ol>',
        editedBy:'priya', editedAt:now-3*H};
      p.reports.findings = {details:{audience:'Investigators', classification:'Confidential', period:'Q4 2025'},
        html:'<b>Pricing.</b> The 12% adjustment appears in the Q4 report and the strategy deck, but not in the board minutes.<br><br><b>Transfers.</b> €142,500 was routed outside the usual approval path.',
        editedBy:'tyler', editedAt:now-26*H};
      p.attach = {
        'F-108':{send:{summary:true, findings:true}, ver:{summary:['original','machine'], findings:['original','machine']}, extra:[], addedAt:now-12*D},
        'F-106':{send:{summary:true}, ver:{summary:['original']}, extra:[], addedAt:now-2*D},
        'F-107':{send:{}, ver:{}, extra:[], addedAt:now-5*H, by:'diego'},
        'F-101':{send:{}, ver:{}, extra:[], addedAt:now-4*D},
        'F-103':{send:{}, ver:{}, extra:[], addedAt:now-2*H},
      };
      p.comments = [
        {id:'c1', who:'diego', txt:'The infographic duplicates the Q4 report figures. Do we need both in Findings?', at:now-30*H},
        {id:'c2', who:'tyler', txt:'Keeping both: the infographic is what the board actually saw.', at:now-28*H},
        {id:'c3', who:'priya', txt:'Summary is drafted. Can someone check point 2 against the repository list?', at:now-3*H},
      ];
      p.history = [
        {at:p.createdAt, who:'tyler', what:'Created the package'},
        {at:now-12*D, who:'tyler', what:'Added Q3 Earnings Infographic.png'},
        {at:now-4*D, who:'tyler', what:'Added Finance Report 2024 Q3.pdf'},
        {at:now-2*D, who:'tyler', what:'Added Finance Report 2024 Q4.mov'},
        {at:now-26*H, who:'tyler', what:'Edited Findings'},
        {at:now-5*H, who:'diego', what:'Added Finance Strategy Deck.key'},
        {at:now-3*H, who:'priya', what:'Edited Summary'},
      ];
      p.seen = {tyler:{comments:now-29*H, attachments:now-6*H, history:now-6*H}};
      p.chat = [
        {who:'priya', txt:'Which file mentions the pricing change?', at:now-4*H},
        {who:'ai', txt:'The 12% pricing adjustment for Q1 is in Finance Report 2024 Q4.mov (around 03:10) and Finance Strategy Deck.key (slide 7). The board minutes don’t mention it.', at:now-4*H},
      ];
      p.chats = [
        {id:'ch1', title:'Transfers outside approval', who:'diego', at:now-3*D, msgs:[
          {who:'diego', txt:'Is there a transfer that skipped approval?', at:now-3*D},
          {who:'ai', txt:'Yes: Facture — virement trimestriel.eml schedules a €142,500 transfer for Friday and asks that Finance not be told before the close (p. 1).', at:now-3*D}]},
        {id:'ch2', title:'Draft: short summary', who:'tyler', at:now-5*D, msgs:[
          {who:'tyler', txt:'Draft a short summary from these files', at:now-5*D},
          {who:'ai', txt:'Acme’s Q4 records show a late pricing revision, a single-source signed copy, and a late early-termination clause.', at:now-5*D}]},
      ];
    } else {
      p.files.forEach(id=>{ const f=s.files.find(x=>x.id===id); p.attach[id] = {send:pkApproved(f)?{summary:true}:{}, ver:pkApproved(f)?{summary:['original']}:{}, extra:[], addedAt:p.createdAt}; });
    }
    return s;
  });
}
function pkAddForeign(pkgId){
  tgSet(s=>{ const p=s.packages.find(x=>x.id===pkgId), now=Date.now(), H=3600e3;
    [['F-111',11,'Contrato de servicios — Helios.pdf','doc',{findings:true},{findings:['original','machine']}],
     ['F-112',101,'مكالمة_دبي_٠٣.m4a','audio',{summary:true,findings:true},{summary:['human'],findings:['original','machine','human']}],
     ['F-113',102,'Бухгалтерская книга — март.docx','doc',{findings:true},{findings:['machine']}]].forEach(([id,rx,title,kind,send,ver],k)=>{
      if(!s.files.find(f=>f.id===id)) s.files.push({id, rx, title, kind, valType:'A', reasons:['foreign','financial'], status:'complete', added:now-(k+2)*864e5,
        answers:{}, refs:{}, needsLinked:false, groupId:null, packageId:pkgId, note:'', decidedBy:'lena', savedAt:null, sentAt:now-(k+3)*864e5});
      if(!p.files.includes(id)) p.files.push(id);
      p.attach[id] = p.attach[id] || {send, ver, extra:[], addedAt:now-(k+1)*H};
    });
    p.v3 = true; return s; });
}
function pkUpdate(pkgId, fn, what){
  tgSet(s=>{ const p=s.packages.find(x=>x.id===pkgId); if(!p) return s; fn(p, s);
    if(what) p.history = [...(p.history||[]), {at:Date.now(), who:TG_ME, what}];
    return s; });
}
// what's new for me on a tab since I last looked (D-067: red dots)
function pkNew(p, tab){
  const seen = ((p.seen||{})[TG_ME]||{})[tab] || 0;
  if(tab==='comments') return (p.comments||[]).filter(c=>c.who!==TG_ME && c.at>seen).length;
  if(tab==='history') return (p.history||[]).filter(h=>h.who!==TG_ME && h.at>seen).length;
  if(tab==='attachments') return Object.values(p.attach||{}).filter(a=>a.by && a.by!==TG_ME && a.addedAt>seen).length;
  return 0;
}
function pkMarkSeen(pkgId, tab){ tgSet(s=>{ const p=s.packages.find(x=>x.id===pkgId); if(!p) return s; p.seen = p.seen||{}; p.seen[TG_ME] = {...(p.seen[TG_ME]||{}), [tab]:Date.now()}; return s; }); }
// the files a package holds, with their search result for the viewer
function pkFiles(s, p){ return (p.files||[]).map(id=>{ const f=s.files.find(x=>x.id===id); return f ? {f, r:tgResult(f), a:(p.attach||{})[id]||{send:{},ver:{},extra:[]}} : null; }).filter(Boolean); }
function pkVersions(x){
  return [['original','Original',true], ['machine','Machine translation · Basic',true], ['human','Human translation',!!(x.r.human || (x.r.pk && x.r.pk.human))],
    ...((x.a.extra||[]).map(v=>[v, (PK_EXTRA_VERS.find(e=>e[0]===v)||[v,v])[1], true]))];
}
const pkText = html=>{ const d=document.createElement('div'); d.innerHTML=html||''; return (d.textContent||'').trim(); };

// ---------- the page ----------
function TgPackageViewer({s, pkgId, go, flash}){
  React.useEffect(()=>{ pkEnsure(pkgId); if(pkgId==='PKG-0412'){ const q=tgLoad().packages.find(x=>x.id===pkgId); if(q && q.reports && !q.v3) pkAddForeign(pkgId); } },[pkgId]);
  const p = s.packages.find(x=>x.id===pkgId);
  const files = p ? pkFiles(s, p) : [];
  const [cur,setCur] = React.useState(0);
  const [tab,setTab] = React.useState('details');
  const [sub,setSub] = React.useState('info');
  const [sheet,setSheet] = React.useState(null);           // null | 'meta' | 'comments' | 'history'
  const [lens,setLens] = React.useState('original');      // which version of the file is shown as text
  const [releasing,setReleasing] = React.useState(false);
  const [editing,setEditing] = React.useState(false);   // D-084: Edit package modal
  const [leftW,setLeftW] = React.useState(()=>{ try{ return Math.max(340,Math.min(640,+localStorage.getItem(PK_LEFT_KEY)||440)); }catch(e){ return 440; } });
  const [leftOpen,setLeftOpen] = React.useState(()=>{ try{ return localStorage.getItem(PK_LEFT_OPEN_KEY)!=='0'; }catch(e){ return true; } });
  const [dOpen,setDOpen] = React.useState(()=>window.__donovanOpen!==false);
  const [fileOpen,setFileOpen] = React.useState(()=>{ try{ return localStorage.getItem('imin_pk_file_open')!=='0'; }catch(e){ return true; } });   // D-076
  React.useEffect(()=>{ try{ localStorage.setItem('imin_pk_file_open', fileOpen?'1':'0'); }catch(e){} },[fileOpen]);
  React.useEffect(()=>{ try{ localStorage.setItem(PK_LEFT_KEY, String(leftW)); localStorage.setItem(PK_LEFT_OPEN_KEY, leftOpen?'1':'0'); }catch(e){} },[leftW, leftOpen]);
  // Ask Donovan opens by default here and reads this package
  React.useEffect(()=>{
    window.__donovanPkg = {id:pkgId}; window.dispatchEvent(new CustomEvent('donovan:pkg'));
    // D-078: open on a package; leaving puts it back the way it was before
    const wasOpen = !!window.__donovanOpen;
    window.__toggleDonovan && window.__toggleDonovan(true);
    const h=()=>setDOpen(!!window.__donovanOpen); window.addEventListener('donovan:open',h);
    return ()=>{ window.__donovanPkg=null; window.dispatchEvent(new CustomEvent('donovan:pkg')); window.removeEventListener('donovan:open',h);
      if(!wasOpen && window.__toggleDonovan) window.__toggleDonovan(false); };
  },[pkgId]);
  React.useEffect(()=>{ if(cur>=files.length && files.length) setCur(files.length-1); },[files.length]);
  React.useEffect(()=>{ const k=e=>{ if(e.key==='Escape' && sheet && !document.querySelector('.dlg-panel')) setSheet(null); }; window.addEventListener('keydown',k); return ()=>window.removeEventListener('keydown',k); },[sheet]);

  // every hook runs before the early returns below (a package opens empty until pkEnsure fills it)
  React.useEffect(()=>{ const h=e=>{ setLeftOpen(true); setTab(e.detail.rep); }; window.addEventListener('pk:added',h); window.addEventListener('pk:openquote',h);
    return ()=>{ window.removeEventListener('pk:added',h); window.removeEventListener('pk:openquote',h); }; },[]);
  // D-089: hovering a quote in a report shows its file and version (and opens the file pane if it's collapsed)
  React.useEffect(()=>{ const h=e=>{ const v=e.detail; const n=files.findIndex(y=>y.f.id===v.fileId); if(n<0) return;
      setFileOpen(true); if(n===cur) setLens(v.lens||'original'); else { nextLens.current=v.lens; setCur(n); } };
    window.addEventListener('pk:showquote',h); return ()=>window.removeEventListener('pk:showquote',h); },[files.map(y=>y.f.id).join(), cur]);
  // D-117: opened from a Knowledge Share item: go to that file and version and highlight the passage
  React.useEffect(()=>{ const v=window.__pkOpenAt; if(!v || !files.some(y=>y.f.id===v.fileId)) return; window.__pkOpenAt=null; window.__pkHot=v;
    setTimeout(()=>{ window.dispatchEvent(new CustomEvent('pk:showquote',{detail:v})); window.dispatchEvent(new CustomEvent('pk:hoverquote',{detail:v})); }, 80); },[files.length]);
  const nextLens = React.useRef(null);   // a version to show once the file changes (D-073)
  React.useEffect(()=>{ setLens(nextLens.current||'original'); nextLens.current=null; },[cur]);
  React.useEffect(()=>{ const h=e=>{ const {fileId, lens:v}=e.detail||{}; const n=files.findIndex(y=>y.f.id===fileId); if(n<0) return;
      setFileOpen(true); if(n===cur) setLens(v||'original'); else { nextLens.current=v; setCur(n); } };
    window.addEventListener('pk:view',h); return ()=>window.removeEventListener('pk:view',h); },[files.map(y=>y.f.id).join(), cur]);
  // a footnote in a report opens its file at the cited spot
  React.useEffect(()=>{ const h=e=>{ const {fileId, cite}=e.detail||{}; const n=files.findIndex(y=>y.f.id===fileId); if(n<0) return;
      setFileOpen(true); setCur(n); setTimeout(()=>{ const el=document.querySelector('.pk-text [data-cite="'+cite+'"]'); if(el){ el.scrollIntoView({block:'center',behavior:'smooth'}); el.classList.add('is-flash'); setTimeout(()=>el.classList.remove('is-flash'),1600); } },120); };
    window.addEventListener('pk:goto',h); return ()=>window.removeEventListener('pk:goto',h); },[files.map(y=>y.f.id).join()]);
  if(!p) return <div className="page"><EmptyState icon="file" title="This package can’t be found"><button className="btn btn-secondary" onClick={()=>go({screen:'queue',tab:'packages'})}><Icon name="chevron_left" size={15}/>Back to queue</button></EmptyState></div>;
  if(!p.reports) return <div className="page" role="status" style={{paddingTop:'var(--space-8)',display:'flex',gap:'var(--space-2)',alignItems:'center'}}><Spinner size={14}/>Opening the package…</div>;
  const released = p.status==='released';
  const x = files[cur];
  const newCount = t=>pkNew(p,t);
  const detailsDot = ['comments','attachments','history'].some(t=>newCount(t)>0);

  function startDrag(e){
    e.preventDefault(); const x0=e.clientX, w0=leftW;
    const move=ev=>setLeftW(Math.max(340,Math.min(640,w0+(ev.clientX-x0))));
    const up=()=>{ window.removeEventListener('mousemove',move); window.removeEventListener('mouseup',up); document.body.style.cursor=''; document.body.style.userSelect=''; };
    window.addEventListener('mousemove',move); window.addEventListener('mouseup',up); document.body.style.cursor='col-resize'; document.body.style.userSelect='none';
  }
  function keyResize(e){ if(e.key==='ArrowRight'){ e.preventDefault(); setLeftW(w=>Math.min(640,w+16)); } if(e.key==='ArrowLeft'){ e.preventDefault(); setLeftW(w=>Math.max(340,w-16)); } }
  const viewFile = id=>{ const n=files.findIndex(y=>y.f.id===id); if(n>=0){ setCur(n); setLens('original'); setFileOpen(true); } };

  return (
    <div style={{height:'calc(100vh - var(--app-top))',display:'flex',flexDirection:'column',minHeight:0,overflow:'hidden'}}>
      <PageHeader wide lead={<button className="btn btn-secondary btn-icon" aria-label="Back to Packages" title="Back to Packages" onClick={()=>go({screen:'queue',tab:'packages'})}><Icon name="arrow_left" size={17}/></button>}
        crumbs={[{label:'Queue', onClick:()=>go({screen:'queue'})},{label:'Packages', onClick:()=>go({screen:'queue',tab:'packages'})},{label:'Package viewer'}]}
        title={<span>File Triage<span aria-hidden="true" style={{color:'var(--border-strong)',fontWeight:'var(--weight-regular)',margin:'0 var(--space-3)'}}>|</span><span style={{fontWeight:'var(--weight-medium)',color:'var(--secondary-foreground)'}}>{p.name}</span></span>}
        extra={!released && <button className="btn btn-ghost btn-icon" aria-label="Edit package details" title="Edit package details" onClick={()=>setEditing(true)} style={{marginLeft:'calc(-1 * var(--space-1-5))'}}><Icon name="pen" size={16}/></button>}
        action={released
          ? <div role="status" className="pk-released"><Icon name="check_circle" size={16}/>Released {pkDate(p.releasedAt)} by {pkName(p.releasedBy||p.createdBy)}</div>
          : <button className="btn btn-primary" onClick={()=>setReleasing(true)}><Icon name="send" size={15}/>Release package</button>}/>

      <div style={{flex:1,minHeight:0,display:'flex'}}>
        {/* left: package details and reports — resizable, collapses to a rail */}
        {leftOpen ? (
          <aside aria-label="Package" style={{width:fileOpen?leftW:'auto',flex:fileOpen?'none':1,minWidth:fileOpen?undefined:leftW,position:'relative',borderRight:'1px solid var(--border)',background:'#fff',display:'flex',flexDirection:'column',minHeight:0}}>
            {fileOpen && <div role="separator" aria-orientation="vertical" aria-label="Resize package panel" aria-valuenow={leftW} aria-valuemin={340} aria-valuemax={640} tabIndex={0}
              onMouseDown={startDrag} onKeyDown={keyResize} className="pk-resize" style={{right:-4}}><span></span></div>}
            <div style={{display:'flex',alignItems:'flex-end',borderBottom:'1px solid var(--border)',padding:'0 var(--space-2) 0 var(--space-3)'}}>
              <div className="seg-host">
                <SegControl variant="underline" tabs label="Package" value={tab} onChange={setTab}
                  options={[['details','Details'],...PK_REPORTS].map(([id,lb])=>[id, lb, null, null, id==='details' && detailsDot ? {dot:true} : undefined])}/>
              </div>
              <button className="btn btn-ghost btn-icon" style={{marginBottom:'var(--space-1-5)'}} aria-label="Hide package panel" title="Hide package panel" onClick={()=>{ setLeftOpen(false); setFileOpen(true); }}><PanelIcon side="left"/></button>
            </div>
            <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column'}}>
              {tab==='details'
                ? <PkDetails p={p} s={s} files={files} sub={sub} setSub={setSub} cur={x} viewFile={viewFile} released={released} flash={flash} go={go}/>
                : <PkReport key={tab} p={p} id={tab} files={files} released={released} view={x ? {fileId:x.f.id, lens} : null}/>}
            </div>
          </aside>
        ) : <Rail label="Package" onExpand={()=>setLeftOpen(true)}/>}

        {/* center: the file, with its metadata sheet; collapses to a rail (D-076) */}
        {!fileOpen ? <Rail label="File" side="right" onExpand={()=>setFileOpen(true)}/> :
        <div style={{flex:1,minWidth:0,minHeight:0,display:'flex',padding:'var(--space-3) var(--space-5)',background:'var(--background)',position:'relative'}}>
          {files.length>1 && <button className="pk-step pk-step--l" aria-label="Previous attachment" title="Previous attachment" disabled={cur===0} onClick={()=>setCur(c=>c-1)}><Icon name="chevron_left" size={16}/></button>}
          {files.length>1 && <button className="pk-step pk-step--r" aria-label="Next attachment" title="Next attachment" disabled={cur>=files.length-1} onClick={()=>setCur(c=>c+1)}><Icon name="chevron_right" size={16}/></button>}
          <div className="pop" style={{flex:1,minWidth:0,minHeight:0,display:'flex',flexDirection:'column',background:'#fff',border:'1px solid var(--border)',borderRadius:12,boxShadow:'var(--shadow-md)',overflow:'hidden',position:'relative'}}>
            {!x ? <div style={{margin:'auto'}}><EmptyState icon="file" title="No files in this package yet">Add valuable files from the File Triage queue.</EmptyState></div> : <>
              {/* one row: which file, which version, create a version (D-069) */}
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-3) var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
                <div style={{flex:'0 1 50%',maxWidth:'50%',minWidth:0}}>{/* D-098: half the file pane; the name ellipsizes */}
                <ListSelect value={x.f.id} onChange={viewFile} label="Attachments in this package" triggerClass="pk-filepick" minWidth={360} search={false}
                  options={files.map((y,n)=>({value:y.f.id, label:y.f.title, lead:<RxThumbSm r={y.r}/>,
                    sub:pkFileLine(y), note:null}))}
                  renderTrigger={()=>(
                    <span style={{display:'flex',alignItems:'center',gap:'var(--space-2)',minWidth:0,flex:1}}>
                      <span style={{flex:1,minWidth:0,overflow:'hidden',display:'flex',flexDirection:'column'}}>
                        <span className="pk-filepick__name" title={x.f.title}>{x.f.title}</span>
                        <span className="pk-filepick__sub">{pkFileLine(x)}</span>
                      </span>
                      <span className="pk-filepick__count">{cur+1} of {files.length}</span>
                    </span>)}/>
                </div>
                <span style={{flex:1}}></span>
                <KsFileMarker file={x.f.title}/>
                <PkVersionSwitch key={x.f.id} x={x} lens={lens} setLens={setLens}/>
                {!released && <PkCreateVersion p={p} x={x} flash={flash}/>}
                <button className="btn btn-ghost btn-icon" aria-label="Hide file" title="Hide file" onClick={()=>{ setFileOpen(false); setLeftOpen(true); setSheet(null); }}><PanelIcon side="right"/></button>
              </div>
              <PkText key={x.f.id+lens} p={p} x={x} lens={lens} released={released} flash={flash}/>
              <div className="pk-sheetbar" role="toolbar" aria-label="File details">
                {RX_DETAIL_TABS.map(([id,lb,ic])=>(
                  <button key={id} className={'btn btn-ghost btn-icon'+(sheet===id?' is-on':'')} aria-label={lb} title={lb} aria-pressed={sheet===id} onClick={()=>setSheet(o=>o===id?null:id)}><Icon name={ic} size={17}/></button>))}
                <span style={{flex:1}}></span><span className="muted" style={{fontSize:'var(--text-xs)'}}>File details</span>
              </div>
              {sheet && (
                <div className="pk-sheet" role="dialog" aria-label={'File details · '+x.f.title}>
                  <button className="pk-sheet__handle" aria-label="Close file details" onClick={()=>setSheet(null)}><span></span></button>
                  <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column'}}>
                    <RxDetails sheet r={x.r} q="" status="valuable" history={[]} flags={[]} fmap={{}} tab={sheet} setTab={setSheet}/>
                  </div>
                  <div className="pk-sheetbar" style={{borderTop:'1px solid var(--border)'}}>
                    <button className="btn btn-ghost btn-icon" aria-label="Close file details" title="Close" onClick={()=>setSheet(null)}><Icon name="chevron_down" size={17}/></button>
                    <span style={{flex:1}}></span><span className="muted" style={{fontSize:'var(--text-xs)'}}>Esc to close</span>
                  </div>
                </div>)}
            </>}
          </div>
        </div>}

        {/* Ask Donovan is the app's own panel (docked after this page); a rail reopens it when closed */}
        {!dOpen && <Rail side="right" label="Ask Donovan" onExpand={()=>window.__toggleDonovan && window.__toggleDonovan(true)}/>}
      </div>
      {releasing && <PkReleaseDialog p={p} files={files} onClose={()=>setReleasing(false)} flash={flash}/>}
      {editing && <PkEditDialog p={p} onClose={()=>setEditing(false)} flash={flash}/>}
    </div>
  );
}
function RxThumbSm({r}){ return <span style={{width:28,height:28,borderRadius:7,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}><Icon name={(typeof TYPE_ICON!=='undefined'&&TYPE_ICON[r.type])||'file'} size={14}/></span>; }

// ---------- the file as formatted text (D-069) ----------
// Every attachment reads as text: pages for documents, a header and body for email, a timed transcript for audio and video,
// the text found in an image. Each block carries its citation (p. 2, 03:10, line 12). Select text to add it to a report or to Ask Donovan.
const pkClean = t=>(t||'').replace(/^…|…$/g,'').replace(/^(OCR extracted|transcript):\s*/i,'').replace(/^[“"]|[”"]$/g,'').replace(/^…|…$/g,'').trim();
const PK_FR = {p2:'Montant total facturé : 142 500,00 € — paiement à 30 jours. Référence : INV-2024-0891.', p3:'Conformément à la section 4.2, les parties conviennent d’un arbitrage en cas de manquement grave.'};
const PK_EN = {p2:'Total invoiced: $142,500.00 — payment due within 30 days. Reference: INV-2024-0891.', p3:'Pursuant to the terms outlined in Section 4.2, the parties agree to binding arbitration in the event of a material breach.'};
function pkRedact(t){ return t.replace(/[€$]\s?[\d.,]+|[\d][\d.,\s]*\s?€|\b[A-Z]{2,}-\d[\d-]*\b|\b\d{2,}[\d.,%]*\b/g, m=>'█'.repeat(Math.min(10,Math.max(3,m.length)))); }
// D-092: body text so documents read as full pages. Same paragraphs in each language, in the same order.
const PK_BANK = {
  English:[
    'This report summarises the financial position of the business for the period under review, drawing on the general ledger, bank statements and supporting invoices provided by the finance team. Figures are shown in euros unless otherwise noted, and all balances were reconciled at the close of the period.',
    'Revenue for the quarter was broadly in line with forecast. Growth came mainly from existing customers renewing at higher volumes, while new business slowed in the final month. Operating costs rose slightly, reflecting additional headcount in operations and a one-off payment to an external adviser.',
    'Two transactions require further review. The first is a transfer to an account held outside the group’s usual banking relationships. The second is a credit note issued after the period closed but dated within it. Neither was approved through the standard two-signature process.',
    'Management has confirmed that the supporting documents for both transactions will be provided before the board meeting. Until then, the amounts have been held in a suspense account and excluded from the adjusted margin figures presented in this report.',
    'The cash position remains healthy. Available liquidity covers more than six months of operating expenses, and no covenant on the group’s credit facility is at risk. The treasury team recommends keeping the current hedging arrangements unchanged for the next quarter.',
    'Contract terms with the two largest suppliers were renegotiated during the period. The revised terms extend payment from thirty to forty-five days and add an early-termination clause that either party may exercise with ninety days’ notice.',
    'The audit committee has asked for a short note explaining the change in accounting treatment for prepaid services. The finance team will circulate the note with the next monthly pack, together with a restated comparison for the prior year.',
    'In summary, results are satisfactory, but the controls around unusual payments need tightening. The recommendations in the final section of this report set out the steps proposed, the owners responsible and the dates by which each should be complete.'],
  Spanish:[
    'Este informe resume la situación financiera de la empresa durante el periodo analizado, a partir del libro mayor, los extractos bancarios y las facturas facilitadas por el equipo de finanzas. Las cifras se expresan en euros salvo indicación contraria, y todos los saldos se conciliaron al cierre del periodo.',
    'Los ingresos del trimestre se ajustaron en general a lo previsto. El crecimiento procedió sobre todo de clientes existentes que renovaron con mayores volúmenes, mientras que la nueva contratación se frenó en el último mes. Los costes operativos aumentaron ligeramente por la incorporación de personal y un pago puntual a un asesor externo.',
    'Dos operaciones requieren un examen adicional. La primera es una transferencia a una cuenta ajena a las relaciones bancarias habituales del grupo. La segunda es una nota de crédito emitida después del cierre pero fechada dentro del periodo. Ninguna se aprobó mediante el procedimiento habitual de doble firma.',
    'La dirección ha confirmado que aportará la documentación justificativa de ambas operaciones antes de la reunión del consejo. Hasta entonces, los importes se mantienen en una cuenta transitoria y se excluyen de los márgenes ajustados que presenta este informe.',
    'La posición de tesorería sigue siendo sólida. La liquidez disponible cubre más de seis meses de gastos operativos y no peligra ningún compromiso de la línea de crédito del grupo. El equipo de tesorería recomienda mantener sin cambios las coberturas actuales durante el próximo trimestre.',
    'Durante el periodo se renegociaron las condiciones con los dos principales proveedores. Las nuevas condiciones amplían el plazo de pago de treinta a cuarenta y cinco días e incorporan una cláusula de rescisión anticipada que cualquiera de las partes puede ejercer con noventa días de preaviso.',
    'El comité de auditoría ha solicitado una breve nota que explique el cambio en el tratamiento contable de los servicios prepagados. El equipo de finanzas distribuirá la nota con el próximo informe mensual, junto con una comparación reexpresada del año anterior.',
    'En resumen, los resultados son satisfactorios, pero deben reforzarse los controles sobre los pagos inusuales. Las recomendaciones de la última sección de este informe recogen las medidas propuestas, sus responsables y los plazos de ejecución.'],
  Russian:[
    'В настоящем отчёте кратко изложено финансовое положение компании за отчётный период на основе главной книги, банковских выписок и подтверждающих счетов, предоставленных финансовым отделом. Суммы указаны в евро, если не оговорено иное; все остатки сверены на конец периода.',
    'Выручка за квартал в целом соответствовала прогнозу. Рост обеспечили главным образом действующие клиенты, продлившие договоры в больших объёмах, тогда как привлечение новых клиентов в последнем месяце замедлилось. Операционные расходы немного выросли из‑за расширения штата и разового платежа внешнему консультанту.',
    'Две операции требуют дополнительной проверки. Первая — перевод на счёт за пределами обычных банковских отношений группы. Вторая — кредит‑нота, выставленная после закрытия периода, но датированная внутри него. Ни одна из них не была одобрена по стандартной процедуре двух подписей.',
    'Руководство подтвердило, что подтверждающие документы по обеим операциям будут представлены до заседания совета директоров. До тех пор суммы учитываются на транзитном счёте и исключены из скорректированных показателей маржи, приведённых в отчёте.',
    'Денежная позиция остаётся устойчивой. Доступной ликвидности хватает более чем на шесть месяцев операционных расходов, и ни одно из ковенантных условий кредитной линии группы не находится под угрозой. Казначейство рекомендует сохранить текущие механизмы хеджирования на следующий квартал.',
    'В течение периода были пересмотрены условия договоров с двумя крупнейшими поставщиками. Новые условия увеличивают срок оплаты с тридцати до сорока пяти дней и добавляют положение о досрочном расторжении, которым любая сторона может воспользоваться с уведомлением за девяносто дней.',
    'Комитет по аудиту запросил краткую записку с пояснением изменения учёта предоплаченных услуг. Финансовый отдел направит записку вместе со следующим ежемесячным пакетом документов и пересчитанным сравнением за предыдущий год.',
    'В целом результаты удовлетворительные, однако контроль за нетипичными платежами необходимо усилить. В последнем разделе отчёта приведены предлагаемые меры, ответственные лица и сроки их выполнения.'],
};
function pkFill(lang, seed, page, k){ const b = PK_BANK[lang] || PK_BANK.English; return Array.from({length:k}, (_,j)=>b[(seed*3 + page*k + j) % b.length]); }

function pkDoc(r, lens){
  if(r.pk){ const L = r.pk[lens==='machine'||lens==='human' ? lens : 'original'] || [];
    const times = ['00:03','00:11','00:24','00:38','00:52','01:06'];
    let d = r.type==='audio'||r.type==='videos' ? {kind:'transcript', blocks:L.map((t,i)=>({cite:times[i]||'01:'+(10+i), who:'Speaker '+(i%2+1), txt:t}))}
      : r.type==='emails' ? {kind:'email', head:[['From', r.who],['Subject', r.title]], blocks:[{cite:'p. 1', paras:L}]}
      : {kind:'pages', blocks:L.map((t,i)=>{ const tr = lens==='machine'||lens==='human', fill = pkFill(tr ? 'English' : r.lang, r.id, i, 4);
          return {cite:'p. '+(i+1), heading:i===0 ? (tr ? 'Ledger — March' : r.title.replace(/\.[a-z0-9]+$/i,'')) : null, paras:i===0 ? [fill[0], t, ...fill.slice(1)] : [fill[0], fill[1], t, fill[2], fill[3]]}; })};
    if(lens==='redacted') d.blocks = d.blocks.map(b=>({...b, txt:b.txt&&pkRedact(b.txt), paras:b.paras&&b.paras.map(pkRedact)}));
    if(r.lang==='Arabic' && lens!=='machine' && lens!=='human') d.rtl = true;
    return d; }
  const fr = !!r.lang, tr = lens==='machine' || lens==='human';
  const main = pkClean(tr ? (lens==='human' ? (r.human||'') : (r.machine||r.snippet)) : r.snippet);
  const extra = fr && !tr ? PK_FR : PK_EN;
  let d;
  if(r.type==='audio' || r.type==='videos') d = {kind:'transcript', blocks:[
    {cite:'00:04', who:'Speaker 1', txt:'Thanks, everyone, for joining. Let’s start with the quarter.'},
    {cite:'01:22', who:'Speaker 2', txt:main},
    {cite:'03:10', who:'Speaker 1', txt:'We’re recommending a pricing adjustment of 12% for Q1, pending board sign-off.'},
    {cite:'04:45', who:'Speaker 2', txt:extra.p2}]};
  else if(r.type==='images') d = {kind:'ocr', blocks:[{cite:'image', paras:main.split(/\s·\s/)}]};
  else if(r.type==='emails') d = {kind:'email', head:[['From', personFor(r.who) ? personFor(r.who).full : r.who],['Subject', r.title.replace(/\.eml$/,'')],['Received', r.time]],
    blocks:[{cite:'p. 1', paras:[main, extra.p2]}]};
  else if(r.type==='code') d = {kind:'code', blocks:[{cite:'line 12', paras:[main]},{cite:'line 30', paras:['return [e for e in entries if abs(e.variance) > THRESHOLD]']}]};
  else { const L = tr ? 'English' : (r.lang || 'English'), f = i=>pkFill(L, r.id, i, 4);   // D-092: full pages
    const p2 = fr && !tr ? (r.lang==='Spanish' ? 'Importe total facturado: 142.500,00 € — pago a 30 días. Referencia: INV-2024-0891.' : extra.p2) : extra.p2;
    const p3 = fr && !tr ? (r.lang==='Spanish' ? 'Conforme a la cláusula 4.2, las partes acuerdan someterse a arbitraje en caso de incumplimiento grave.' : extra.p3) : extra.p3;
    d = {kind:'pages', blocks:[
      {cite:'p. 1', heading:r.title.replace(/\.[a-z0-9]+$/i,''), paras:[f(0)[0], main, ...f(0).slice(1)]},
      {cite:'p. 2', paras:[f(1)[0], f(1)[1], p2, f(1)[2], f(1)[3]]},
      {cite:'p. 3', paras:[f(2)[0], p3, f(2)[1], f(2)[2], f(2)[3]]}]}; }
  if(lens==='redacted') d.blocks = d.blocks.map(b=>({...b, txt:b.txt&&pkRedact(b.txt), paras:b.paras&&b.paras.map(pkRedact)}));
  return d;
}
// which versions this file has: Original, Machine and Human for a foreign file, plus any Secondary / Redacted copies
// the line under a file name (D-071): language · its versions · size, and whether it still needs approval
function pkFileLine(x){ return [fileUid(x.f.title), x.r.lang||'English', pkFileVersions(x).map(v=>v[1]).join(', '), x.r.size, !pkApproved(x.f) ? 'Needs approval' : null].filter(Boolean).join(' · '); }
function pkFileVersions(x){
  const v = [['original','Original']];
  if(x.r.lang){ v.push(['machine','Machine']); if(x.r.human || (x.r.pk && x.r.pk.human)) v.push(['human','Human']); }   // only versions that exist
  (x.a.extra||[]).forEach(e=>v.push([e, (PK_EXTRA_VERS.find(z=>z[0]===e)||[e,e])[1]]));
  return v;
}
function PkVersionSwitch({x, lens, setLens}){
  const v = pkFileVersions(x);
  if(v.length<2) return null;   // an English original with no other versions needs no switch
  return <div style={{flex:'none',maxWidth:'50%',minWidth:0,display:'flex'}}><SegControl overflow size="sm" label="Version" value={lens} onChange={setLens}
    options={v.map(([id,lb])=>[id, lb, null, null, id==='human' && !x.r.human ? null : undefined])}/></div>;
}
function PkText({p, x, lens, released, flash}){
  const box = React.useRef(null);
  const [pick,setPick] = React.useState(null);   // {text, cite, top, left}
  const [ksSrc,setKsSrc] = React.useState(null);   // D-117: passage being added to Knowledge Share
  const d = pkDoc(x.r, lens);
  // D-083: passages of this file quoted in a report get a faint tint; hovering either side lights up both
  const cited = React.useRef([]);                 // [{range, rep, n, rlb}]
  const [tip,setTip] = React.useState(null);      // {text, top, left}
  const hotKey = React.useRef(null);
  const sig = PK_REPORTS.map(([rid])=>(p.reports[rid].sources||[]).filter(s0=>s0.fileId===x.f.id).map(s0=>s0.n+((p.reports[rid].html||'').includes('data-fn="'+s0.n+'"')?'':'x')).join()).join('|');
  React.useEffect(()=>{
    const art = box.current && box.current.querySelector('.pk-doc'); cited.current = [];
    if(art){
      const srcs = PK_REPORTS.flatMap(([rid,rlb])=>(p.reports[rid].sources||[]).filter(s0=>s0.fileId===x.f.id && (p.reports[rid].html||'').includes('data-fn="'+s0.n+'"')).map(s0=>({...s0, rep:rid, rlb})));
      const tw = document.createTreeWalker(art, NodeFilter.SHOW_TEXT); let node;
      while((node=tw.nextNode())){ const t=node.data;
        srcs.forEach(s0=>{ const q=(s0.quote||'').trim(); const i = q ? t.indexOf(q) : -1; if(i<0) return;
          const r=document.createRange(); r.setStart(node,i); r.setEnd(node,i+q.length); cited.current.push({range:r, rep:s0.rep, n:s0.n, rlb:s0.rlb}); }); }
    }
    if(window.CSS && CSS.highlights && window.Highlight){ CSS.highlights.set('pk-cited', new Highlight(...cited.current.map(c=>c.range))); CSS.highlights.delete('pk-cited-hot'); }
    hotKey.current = null; showHot(window.__pkHot);   // D-089: a quote hovered in a report that just switched us here
  },[sig, lens, x.f.id]);
  function showHot(v){
    let c = v && v.fileId===x.f.id && !v.quote ? cited.current.find(z=>z.rep===v.rep && z.n===v.n) : null;
    if(v && v.quote && v.fileId===x.f.id){   // D-104: a key finding's passage, found by its words
      const art = box.current && box.current.querySelector('.pk-doc');
      if(art){ const tw=document.createTreeWalker(art, NodeFilter.SHOW_TEXT); let node;
        while((node=tw.nextNode())){ const i=node.data.indexOf(v.quote); if(i>=0){ const r=document.createRange(); r.setStart(node,i); r.setEnd(node,i+v.quote.length); c={range:r, rep:v.key, n:0}; break; } } } }
    hot(c||null);
    if(c){ const el=c.range.startContainer.parentElement; const bx=box.current;
      if(el && bx){ const r=el.getBoundingClientRect(), b=bx.getBoundingClientRect(); if(r.top<b.top+20 || r.bottom>b.bottom-20) el.scrollIntoView({block:'center', behavior:'smooth'}); } }
  }
  function hot(c){
    const k = c ? c.rep+':'+c.n : null; if(k===hotKey.current) return; hotKey.current = k;
    if(window.CSS && CSS.highlights && window.Highlight){ if(c) CSS.highlights.set('pk-cited-hot', new Highlight(c.range)); else CSS.highlights.delete('pk-cited-hot'); }
  }
  function moveDoc(e){
    if(!cited.current.length) return;
    let node=null, off=0;
    if(document.caretPositionFromPoint){ const c=document.caretPositionFromPoint(e.clientX,e.clientY); if(c){ node=c.offsetNode; off=c.offset; } }
    else if(document.caretRangeFromPoint){ const c=document.caretRangeFromPoint(e.clientX,e.clientY); if(c){ node=c.startContainer; off=c.startOffset; } }
    const c = cited.current.find(z=>z.range.startContainer===node && off>=z.range.startOffset && off<=z.range.endOffset);
    hot(c||null);
    window.dispatchEvent(new CustomEvent('pk:hoverdoc',{detail:c?{rep:c.rep, n:c.n}:null}));
    setTip(c ? {text:'In '+c.rlb+' · source '+c.n+' · click to open', top:e.clientY-36, left:e.clientX+12} : null);
    if(box.current) box.current.style.cursor = c ? 'pointer' : '';
  }
  function leaveDoc(){ hot(null); setTip(null); window.dispatchEvent(new CustomEvent('pk:hoverdoc',{detail:null})); }
  // D-091: clicking quoted text opens its report and scrolls to the quote (not when you're selecting text)
  function clickDoc(e){
    const sel = window.getSelection(); if(sel && !sel.isCollapsed) return;
    if(!cited.current.length) return;
    let node=null, off=0;
    if(document.caretPositionFromPoint){ const c=document.caretPositionFromPoint(e.clientX,e.clientY); if(c){ node=c.offsetNode; off=c.offset; } }
    else if(document.caretRangeFromPoint){ const c=document.caretRangeFromPoint(e.clientX,e.clientY); if(c){ node=c.startContainer; off=c.startOffset; } }
    const c = cited.current.find(z=>z.range.startContainer===node && off>=z.range.startOffset && off<=z.range.endOffset);
    if(!c) return;
    window.__pkFocus = {rep:c.rep, n:c.n};
    window.dispatchEvent(new CustomEvent('pk:openquote',{detail:{rep:c.rep, n:c.n}}));
  }
  React.useEffect(()=>{
    const h = e=>showHot(e.detail);
    window.addEventListener('pk:hoverquote',h);
    return ()=>{ window.removeEventListener('pk:hoverquote',h); if(window.CSS && CSS.highlights){ CSS.highlights.delete('pk-cited'); CSS.highlights.delete('pk-cited-hot'); } };
  },[x.f.id]);
  React.useEffect(()=>{
    const close = ()=>setPick(null);
    const key = e=>{ if(e.key==='Escape') setPick(null); };
    const scroller = box.current; scroller && scroller.addEventListener('scroll', close);
    window.addEventListener('resize', close); window.addEventListener('keydown', key);
    return ()=>{ scroller && scroller.removeEventListener('scroll', close); window.removeEventListener('resize', close); window.removeEventListener('keydown', key); };
  },[]);
  function check(){
    const s = window.getSelection(); if(!s || s.isCollapsed || !s.rangeCount){ setPick(null); return; }
    const rg = s.getRangeAt(0); if(!box.current || !box.current.contains(rg.commonAncestorContainer)){ setPick(null); return; }
    const text = s.toString().replace(/\s+/g,' ').trim(); if(text.length<3){ setPick(null); return; }
    const node = rg.startContainer.nodeType===1 ? rg.startContainer : rg.startContainer.parentElement;
    const at = node.closest('[data-cite]'); const rc = rg.getBoundingClientRect();
    setPick({text, cite:at ? at.getAttribute('data-cite') : 'p. 1', top:rc.top, left:rc.left+rc.width/2, bottom:rc.bottom});
  }
  const verLabel = (pkFileVersions(x).find(v=>v[0]===lens)||[])[1];
  const src = {fileId:x.f.id, file:x.f.title, version:lens==='original'?null:verLabel, lens};
  function add(rep){ pkAddQuote(p.id, rep, {...src, cite:pick.cite, quote:pick.text}, flash); window.getSelection().removeAllRanges(); setPick(null); }
  function ask(){
    window.__pkAskPending = {...src, cite:pick.cite, quote:pick.text};
    window.__toggleDonovan && window.__toggleDonovan(true);
    window.dispatchEvent(new CustomEvent('pk:ask')); window.getSelection().removeAllRanges(); setPick(null);
  }
  // D-117: share the passage as team know-how (Knowledge Share), with the file ID, page, version and classification
  function share(){ setKsSrc({pkgId:p.id, fileRef:x.f.id, file:x.f.title, cite:pick.cite, lens, version:src.version, quote:pick.text, cls:pkPkgClass(p)});
    window.getSelection().removeAllRanges(); setPick(null); }
  const empty = lens==='human' && !x.r.human && !(x.r.pk && x.r.pk.human);
  return (
    <div ref={box} className="pk-text" onMouseUp={()=>setTimeout(check,0)} onKeyUp={e=>{ if(e.shiftKey || e.key==='Shift') check(); }} tabIndex={0} aria-label={x.f.title+' as text'}
      onMouseMove={moveDoc} onMouseLeave={leaveDoc} onClick={clickDoc}>
      {tip && <div className="pk-linktip" role="tooltip" style={{top:tip.top,left:tip.left}}>{tip.text}</div>}
      {empty ? <div style={{marginTop:'var(--space-12)'}}><EmptyState icon="globe" title="No human translation yet">Read the machine translation for now, or request a human translation from the file in Explore.</EmptyState></div> :
      <article className={'pk-doc pk-doc--'+d.kind} dir={d.rtl?'rtl':undefined} lang={d.rtl?'ar':(d.kind==='pages' && lens!=='machine' && lens!=='human' && x.r.lang==='Russian' ? 'ru' : undefined)}>
        <div className="pk-doc__meta"><span>{({pages:'Document', email:'Email', transcript:'Transcript', ocr:'Text found in this image', code:'Code'})[d.kind]}{x.r.lang && lens==='original' ? ' · '+x.r.lang : ''}</span><span>{verLabel}</span></div>
        {d.head && <dl className="pk-doc__head">{d.head.map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>}
        {d.blocks.map((b,i)=> d.kind==='transcript'
          ? <p key={i} className="pk-doc__line" data-cite={b.cite}><span className="pk-doc__time">{b.cite}</span><span><b>{b.who}</b>{b.txt}</span></p>
          : <section key={i} data-cite={b.cite} className="pk-doc__page">
              {b.heading && <h2>{b.heading}</h2>}
              {d.kind==='code' ? <pre><span className="pk-doc__time">{b.cite.replace('line ','')}</span>{b.paras.join('\n')}</pre> : b.paras.map((t,j)=><p key={j}>{t}</p>)}
              {d.kind==='pages' && <div className="pk-doc__pageno" aria-hidden="true">Page {i+1} of {d.blocks.length}</div>}
            </section>)}
      </article>}
      {pick && (
        <div className="pk-pick" role="toolbar" aria-label="Use the selected text" onMouseDown={e=>e.preventDefault()}
          style={{top:pick.top>150 ? pick.top-54 : pick.bottom+10, left:Math.max(12, Math.min(window.innerWidth-340, pick.left-160))}}>
          {!released && <Menu dark label="Add to report" width={240} align="start" trigger={({props})=><button className="pk-pick__btn" {...props}><Icon name="plus" size={15}/>Add to report<Icon name="chevron_down" size={13} style={{opacity:.7}}/></button>}
            items={PK_REPORTS.map(([id,lb])=>({icon:'pen', label:lb, description:'Adds the quote with source '+(((p.reports[id].sources||[]).reduce((m,s0)=>Math.max(m,s0.n),0))+1), onSelect:()=>add(id)}))}/>}
          <span className="pk-pick__sep" aria-hidden="true"></span>
          <button className="pk-pick__btn" onClick={ask}><FleetToken size={16}/>Ask Donovan</button>
          <span className="pk-pick__sep" aria-hidden="true"></span>
          <button className="pk-pick__btn" onClick={share}><Icon name="bulb" size={15}/>Knowledge Share</button>
        </div>)}
      {ksSrc && <KsCaptureDialog src={ksSrc} onClose={()=>setKsSrc(null)} flash={flash}/>}
    </div>
  );
}
// add a quote to a report as a numbered footnote (D-069)
function pkAddQuote(pkgId, rep, src, flash){
  const esc = t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  let n = 1;
  pkUpdate(pkgId, q=>{ const r=q.reports[rep]; const list=r.sources||[]; n = list.reduce((m,s0)=>Math.max(m,s0.n),0)+1;
    r.sources = [...list, {n, ...src, at:Date.now(), by:TG_ME}];
    r.html = (r.html||'') + '<p>“'+esc(src.quote)+'”<sup class="pk-fn" data-fn="'+n+'" contenteditable="false">'+n+'</sup></p>';
    r.editedBy = TG_ME; r.editedAt = Date.now(); r.rev = (r.rev||0)+1;
    if(q.status==='open') q.status='drafting'; }, 'Quoted '+src.file+' in '+PK_REPORTS.find(z=>z[0]===rep)[1]);
  flash && flash('Added to '+PK_REPORTS.find(z=>z[0]===rep)[1]+' as source '+n);
  window.__pkJustAdded = {rep, n};   // D-082: the report shows the new quote
  window.dispatchEvent(new CustomEvent('pk:added',{detail:{rep, n}}));
}

// Create version: Secondary or Redacted, for the file on screen; the + chips on Attachments use the same thing
function pkCreateVersion(p, x, v, flash){
  if((x.a.extra||[]).includes(v)) return;
  const lb = PK_EXTRA_VERS.find(e=>e[0]===v)[1];
  pkUpdate(p.id, q=>{ const a=q.attach[x.f.id]=q.attach[x.f.id]||{send:{},ver:{},extra:[]}; a.extra=[...(a.extra||[]), v]; }, 'Created a '+lb.toLowerCase()+' version of '+x.f.title);
  flash && flash(lb+' version of '+x.f.title+' created');
}
function PkCreateVersion({p, x, flash}){
  return <Menu label="Create version" width={260} align="start" header={<div className="eyebrow" style={{padding:'var(--space-2-5) var(--space-3-5) var(--space-1-5)'}}>Create version</div>}
    trigger={({props})=><button className="btn btn-ghost btn-icon" {...props} aria-label="Create version" title="Create version"><Icon name="plus" size={16}/></button>}
    items={PK_EXTRA_VERS.map(([v,lb])=>({icon:v==='redacted'?'lock':'copy', label:lb, description:v==='redacted'?'Black out names and numbers before it goes out':'A second copy you can mark up separately',
      disabled:(x.a.extra||[]).includes(v), meta:(x.a.extra||[]).includes(v)?'Made':null, onSelect:()=>pkCreateVersion(p, x, v, flash)}))}/>;
}

// ---------- Details: Info · Comments · Attachments · History ----------
function PkDetails({p, s, files, sub, setSub, cur, viewFile, released, flash, go}){
  const counts = {comments:(p.comments||[]).length, attachments:files.length, history:(p.history||[]).length};
  // what was new when you opened the tab stays marked for this visit; the dot clears
  const [prevSeen,setPrevSeen] = React.useState({});
  React.useEffect(()=>{ if(sub==='info') return; const n=pkNew(p,sub);
    setPrevSeen(o=>({...o, [sub]:n})); if(n) pkMarkSeen(p.id, sub); },[sub]);
  return (
    <>
      <div style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
        <SegControl tabs fill overflow size="sm" label="Details" value={sub} onChange={setSub}
          options={[['info','Info'],['comments','Comments',null,counts.comments,{dot:pkNew(p,'comments')>0}],['attachments','Attachments',null,counts.attachments,{dot:pkNew(p,'attachments')>0}],['history','History',null,counts.history,{dot:pkNew(p,'history')>0}]]}/>
      </div>
      <div style={{flex:1,overflowY:'auto',minHeight:0}}>
        {sub==='info' && <PkInfo p={p} files={files} released={released} flash={flash}/>}
        {sub==='comments' && <PkComments p={p} released={released} fresh={prevSeen.comments||0}/>}
        {sub==='attachments' && <PkAttachments p={p} files={files} cur={cur} viewFile={viewFile} released={released} fresh={prevSeen.attachments||0} flash={flash} go={go}/>}
        {sub==='history' && <PkHistory p={p} fresh={prevSeen.history||0}/>}
      </div>
    </>
  );
}

function PkInfo({p, files, released, flash}){
  const [name,setName] = React.useState(p.name);
  const [desc,setDesc] = React.useState(p.description||'');
  React.useEffect(()=>{ setName(p.name); setDesc(p.description||''); },[p.id]);
  const people = [p.createdBy, ...(p.collaborators||[]).filter(c=>c!==p.createdBy)];
  const addable = (typeof PEOPLE!=='undefined' ? Object.keys(PEOPLE) : []).filter(id=>!people.includes(id)).slice(0,8);
  const row = (k,v)=><div className="pk-inforow"><span className="muted">{k}</span><div>{v}</div></div>;
  const sent = files.filter(y=>Object.values(y.a.send||{}).some(Boolean));
  const started = PK_REPORTS.filter(([id])=>pkText(p.reports[id].html)).map(([,lb])=>lb);
  return (
    <div style={{padding:'var(--space-5) var(--space-5) var(--space-6)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
      <h2 style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',margin:0,letterSpacing:'-.01em'}}>Package info</h2>
      <div><label htmlFor="pk-name" className="field-label">Subject name</label>
        <input id="pk-name" className="tr-input" value={name} readOnly={released} onChange={e=>setName(e.target.value)}
          onBlur={()=>{ const v=name.trim(); if(v && v!==p.name){ pkUpdate(p.id, q=>{ q.name=v; }, 'Renamed the package to '+v); flash&&flash('Package renamed'); } else setName(p.name); }}/></div>
      <div><label htmlFor="pk-desc" className="field-label">Description</label>
        <textarea id="pk-desc" className="tr-input tr-input--area" rows={3} value={desc} readOnly={released} placeholder="What is this package for, and who is it going to?"
          onChange={e=>setDesc(e.target.value)} onBlur={()=>{ if(desc!==(p.description||'')) pkUpdate(p.id, q=>{ q.description=desc; }, 'Edited the description'); }}/></div>
      <div className="pk-infocard">
        {row('Status', <TgPill k={p.status} pkg/>)}
        {row('Classification', <span className="attr">{pkPkgClass(p)}</span>)}
        {row('Created by', <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)'}}><Avatar id={p.createdBy} size={24} ring={false}/>{pkName(p.createdBy)}</span>)}
        {row('Created', pkDate(p.createdAt)+' · '+tgAgo(p.createdAt))}
        {row('Collaborators', <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)'}}>
          {people.map(id=><span key={id} className="pk-person"><Avatar id={id} size={20} ring={false}/>{id===TG_ME?'You':pkName(id)}</span>)}
          {!released && addable.length>0 && <Menu label="Add a collaborator" width={260} align="start"
            trigger={({props})=><button className="chip" {...props}><Icon name="plus" size={13}/>Add</button>}
            items={addable.map(id=>({icon:'user', label:pkName(id), description:(PEOPLE[id]||{}).role, onSelect:()=>{ pkUpdate(p.id, q=>{ q.collaborators=[...(q.collaborators||[]), id]; }, 'Added '+pkName(id)+' as a collaborator'); flash&&flash(pkName(id)+' can now work on this package'); }}))}/>}
        </div>)}
        {row('Reports', started.length ? started.join(', ')+(started.length<3?' started':'') : <span className="muted">Not started · optional</span>)}
        {row('Attachments', sent.length+' of '+files.length+' will be sent')}
      </div>
    </div>
  );
}

function PkComments({p, released, fresh}){
  const [draft,setDraft] = React.useState('');
  const list = p.comments||[];
  const newFrom = list.length - fresh;
  function post(){ const t=draft.trim(); if(!t) return;
    pkUpdate(p.id, q=>{ q.comments=[...(q.comments||[]), {id:'c'+Date.now(), who:TG_ME, txt:t, at:Date.now()}]; }, 'Commented');
    setDraft(''); }
  return (
    <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      {fresh>0 && <div className="pk-new" role="status"><span className="pk-dot"></span>{fresh} new comment{fresh>1?'s':''} since you last looked</div>}
      {!list.length && <EmptyState icon="comment" title="No comments yet">Comments here are seen by everyone on the package.</EmptyState>}
      {list.map((c,n)=>(
        <div key={c.id} className={'pk-comment'+(n>=newFrom?' is-new':'')}>
          <Avatar id={c.who} size={28} ring={false}/>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:'var(--text-sm)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>{c.who===TG_ME?'You':pkName(c.who)}</b> <span className="muted" style={{fontSize:'var(--text-xs)'}}>· {tgAgo(c.at)}</span></div>
            <div style={{fontSize:'var(--text-sm)',lineHeight:1.5,color:'var(--secondary-foreground)',marginTop:'var(--space-0-5)'}}>{c.txt}</div>
          </div>
        </div>))}
      {!released && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)',marginTop:'var(--space-1)'}}>
        <label htmlFor="pk-comment" className="sr-only">Add a comment</label>
        <textarea id="pk-comment" className="tr-input tr-input--area" rows={3} placeholder="Add a comment for everyone on this package…" value={draft} onChange={e=>setDraft(e.target.value)}
          onKeyDown={e=>{ if(e.key==='Enter' && (e.metaKey||e.ctrlKey)){ e.preventDefault(); post(); } }}/>
        <div style={{display:'flex',justifyContent:'flex-end'}}><button className="btn btn-primary" disabled={!draft.trim()} onClick={post}><Icon name="send" size={15}/>Comment</button></div>
      </div>}
    </div>
  );
}

function PkHistory({p, fresh}){
  const list = [...(p.history||[])].reverse();
  return (
    <div style={{padding:'var(--space-4) var(--space-5)'}}>
      {list.map((h,n)=>(
        <div key={n} className={'pk-hist'+(n<fresh?' is-new':'')}>
          <Avatar id={h.who} size={24} ring={false}/>
          <div style={{flex:1,fontSize:'var(--text-sm)',lineHeight:1.45}}><b style={{fontWeight:'var(--weight-semibold)'}}>{h.who===TG_ME?'You':pkName(h.who)}</b> {h.what.charAt(0).toLowerCase()+h.what.slice(1)}
            <div className="muted" style={{fontSize:'var(--text-xs)'}}>{pkDate(h.at)} · {tgAgo(h.at)}</div></div>
        </div>))}
    </div>
  );
}

function PkAttachments({p, files, cur, viewFile, released, fresh, flash, go}){
  const sent = files.filter(y=>Object.values(y.a.send||{}).some(Boolean)).length;
  function setSend(y, rep, on){
    pkUpdate(p.id, q=>{ const a=q.attach[y.f.id]=q.attach[y.f.id]||{send:{},ver:{},extra:[]};
      a.send={...a.send,[rep]:on}; a.ver={...a.ver}; if(on && !(a.ver[rep]||[]).length) a.ver[rep]=['original']; },
      (on?'Added ':'Removed ')+y.f.title+(on?' to ':' from ')+PK_REPORTS.find(r=>r[0]===rep)[1]);
  }
  function setVer(y, rep, v, on){
    pkUpdate(p.id, q=>{ const a=q.attach[y.f.id]; const l=a.ver[rep]||[]; a.ver={...a.ver,[rep]: on ? [...l, v] : l.filter(z=>z!==v)}; });
  }
  return (
    <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      {fresh>0 && <div className="pk-new" role="status"><span className="pk-dot"></span>{fresh} new attachment{fresh>1?'s':''} since you last looked</div>}
      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)'}}>{sent} of {files.length} will be sent</div>
      {!files.length && <EmptyState icon="file" title="No files yet">Add valuable files to this package from the File Triage queue.</EmptyState>}
      {files.map(y=>{
        const ok = pkApproved(y.f), viewing = cur && cur.f.id===y.f.id;
        const reps = PK_REPORTS.filter(([id])=>y.a.send && y.a.send[id]);
        const isNew = y.a.by && y.a.by!==TG_ME && fresh>0;
        return (
          <div key={y.f.id} className={'pk-att'+(viewing?' is-viewing':'')}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3)'}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
                  <button className="pk-att__name" onClick={()=>viewFile(y.f.id)} title={'View '+y.f.title}>{y.f.title}</button>
                  {isNew && <span className="pk-dot" aria-label="new"></span>}
                </div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)',lineHeight:1.45}}>
                  <FileUid name={y.f.title}/>{' · '}{ok ? (reps.length ? 'Goes out in '+reps.map(r=>r[1]).join(', ') : 'Not sent in any report') : 'Needs approval before a report can use it'}
                  {y.a.by && y.a.by!==TG_ME ? ' · added by '+pkName(y.a.by) : ''}</div>
              </div>
              {viewing ? <span className="pk-viewing">Viewing</span> : <button className="btn btn-ghost btn-sm" onClick={()=>viewFile(y.f.id)}><Icon name="eye" size={14}/>View</button>}
            </div>
            {ok ? (
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',flexWrap:'wrap',marginTop:'var(--space-3)'}} role="group" aria-label={'Send '+y.f.title+' in'}>
                <span className="muted" style={{fontSize:'var(--text-xs)',marginRight:'var(--space-1)'}}>Send in</span>
                {PK_REPORTS.map(([id,lb])=>{ const on=!!(y.a.send||{})[id];
                  return <button key={id} className={'chip'+(on?' on':'')} aria-pressed={on} disabled={released} onClick={()=>setSend(y,id,!on)}>{lb}</button>; })}
              </div>
            ) : (
              <div className="tr-hint" role="note" style={{marginTop:'var(--space-3)',background:'var(--warning-subtle)',borderColor:'color-mix(in srgb, var(--warning-foreground) 25%, transparent)'}}>
                <Icon name="alert" size={16} style={{color:'var(--warning-foreground)',flex:'none',marginTop:1}}/>
                <div style={{flex:1}}>It can stay in the package, but a report can’t send it until its justification is approved.
                  {!released && <div style={{marginTop:'var(--space-2)'}}><button className="btn btn-secondary btn-sm" onClick={()=>go({screen:'justify', key:'f:'+y.f.id})}><Icon name="send" size={13}/>Send for justification</button></div>}</div>
              </div>
            )}
            {ok && reps.map(([rep,lb])=>{ const vers=pkVersions(y), sel=(y.a.ver||{})[rep]||[];
              return (
                <div key={rep} className="pk-vers">
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:'var(--space-2)'}}><span className="eyebrow">{lb} versions</span><span className="muted" style={{fontSize:'var(--text-xs)'}}>{sel.length} selected</span></div>
                  <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)'}} role="group" aria-label={lb+' versions of '+y.f.title}>
                    {vers.map(([v,vl,avail])=>{ const on=sel.includes(v);
                      return <button key={v} className={'chip'+(on?' on':'')} aria-pressed={on} disabled={released||!avail} title={!avail?'No human translation yet':undefined}
                        onClick={()=>{ if(on && sel.length===1){ flash&&flash('Keep at least one version, or turn off '+lb+' for this file'); return; } setVer(y,rep,v,!on); }}>{vl}</button>; })}
                    {!released && PK_EXTRA_VERS.filter(([v])=>!(y.a.extra||[]).includes(v)).map(([v,vl])=>(
                      <button key={v} className="chip pk-chip-add" onClick={()=>pkCreateVersion(p, y, v, flash)}><Icon name="plus" size={12}/>{vl}</button>))}
                  </div>
                </div>); })}
          </div>);
      })}
    </div>
  );
}

// ---------- spelling and house style (D-072) ----------
// Checks report text as you type. Spelling = red wavy underline; house-style rules = blue. Rules are edited in Writing rules.
const PK_SPELL = {recieve:'receive', recieved:'received', teh:'the', seperate:'separate', occured:'occurred', accomodate:'accommodate', definately:'definitely',
  untill:'until', transfered:'transferred', aproval:'approval', buisness:'business', wich:'which', adress:'address', goverment:'government', begining:'beginning',
  acheive:'achieve', recomend:'recommend', recomended:'recommended', reciept:'receipt', occurence:'occurrence', comittee:'committee', publically:'publicly',
  independant:'independent', existance:'existence', noticable:'noticeable', priviledge:'privilege', thier:'their', alot:'a lot', aggrement:'agreement', paymnet:'payment'};
const PK_RULES_KEY = 'imin_style_rules_v1';
const PK_MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
function pkRulesSeed(){ return {spelling:true, rules:[
  {id:'r1', on:true, find:'target', replace:'subject', why:'We call the people in a case subjects, not targets.'},
  {id:'r2', on:true, find:'utilize', replace:'use', why:'Plain words: “use”, not “utilize”.'},
  {id:'r3', on:true, find:'in order to', replace:'to', why:'Cut filler: “to” is enough.'},
  {id:'r4', on:true, find:'e-mail', replace:'email', why:'Write “email” without a hyphen.'},
  {id:'r5', on:true, find:'very', replace:'', why:'Avoid intensifiers; let the fact carry the weight.'},
  {id:'r6', on:true, find:'percent', replace:'%', why:'Use the % sign with numbers.'},
  {id:'r7', on:true, builtin:'dates', find:'March 14', replace:'14 March', why:'Write dates day first: 3 March 2025.'},
]}; }
let pkRulesCache = null;
function pkRulesLoad(){ if(pkRulesCache) return pkRulesCache; try{ const v=JSON.parse(localStorage.getItem(PK_RULES_KEY)||'null'); pkRulesCache = v && v.rules ? v : pkRulesSeed(); }catch(e){ pkRulesCache = pkRulesSeed(); } return pkRulesCache; }
function pkRulesSave(v){ pkRulesCache = v; try{ localStorage.setItem(PK_RULES_KEY, JSON.stringify(v)); }catch(e){} try{ window.dispatchEvent(new CustomEvent('pkrules:change')); }catch(e){} }
function usePkRules(){ const [v,setV]=React.useState(pkRulesLoad); React.useEffect(()=>{ const h=()=>setV(pkRulesLoad()); window.addEventListener('pkrules:change',h); return ()=>window.removeEventListener('pkrules:change',h); },[]); return v; }
const pkEsc = t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pkCase = (orig, sugg)=> sugg && orig[0] && orig[0]===orig[0].toUpperCase() && orig[0]!==orig[0].toLowerCase() ? sugg[0].toUpperCase()+sugg.slice(1) : sugg;
// every issue in the editor: {key, kind, node, start, end, text, sugg, title, why}
function pkFindIssues(root, cfg, dismissed){
  const out = [], seen = {};
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:n=>n.parentElement && n.parentElement.closest('sup') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const push = (node, m, start, text, kind, sugg, title, why)=>{
    const k0 = kind+'|'+text.toLowerCase(); seen[k0] = (seen[k0]||0)+1; const key = k0+'|'+seen[k0];
    if(dismissed.includes(key)) return;
    if(out.some(o=>o.node===node && start<o.end && start+text.length>o.start)) return;
    out.push({key, kind, node, start, end:start+text.length, text, sugg:pkCase(text, sugg), title, why});
  };
  let node;
  while((node = tw.nextNode())){
    const t = node.data; let m;
    if(cfg.spelling){ const re=/[A-Za-z][A-Za-z']+/g; while((m=re.exec(t))){ const fix=PK_SPELL[m[0].toLowerCase()]; if(fix) push(node, m, m.index, m[0], 'spell', fix, 'Spelling', 'Did you mean “'+fix+'”?'); } }
    cfg.rules.filter(r=>r.on && r.find).forEach(r=>{
      if(r.builtin==='dates'){ const re=new RegExp('\\b('+PK_MONTHS+') (\\d{1,2})(?:st|nd|rd|th)?\\b','g');
        while((m=re.exec(t))) push(node, m, m.index, m[0], 'style', m[2]+' '+m[1], 'House style · Dates', r.why); return; }
      const re = new RegExp('\\b'+pkEsc(r.find.trim())+'\\b'+(r.replace===''?'\\s?':''),'gi');
      while((m=re.exec(t))) push(node, m, m.index, m[0], 'style', r.replace, 'House style · '+(r.replace?'Use “'+r.replace+'”':'Remove “'+r.find+'”'), r.why);
    });
  }
  return out.sort((a,b)=> a.node===b.node ? a.start-b.start : (a.node.compareDocumentPosition(b.node) & 4 ? -1 : 1));
}
// D-101: the paragraph number shows in the Summary's margin, on the first block of each slot (no label, no heading)
function pkNumberSlots(root){ const seen=[];
  [...root.children].forEach(el=>{ const id=el.getAttribute('data-para');
    if(id && !seen.includes(id)){ seen.push(id); el.setAttribute('data-num', seen.length); } else el.removeAttribute('data-num'); }); }
function pkRange(i){ const r=document.createRange(); r.setStart(i.node, i.start); r.setEnd(i.node, i.end); return r; }
function pkPaint(issues){
  if(!(window.CSS && CSS.highlights && window.Highlight)) return;
  CSS.highlights.set('pk-spell', new Highlight(...issues.filter(i=>i.kind==='spell').map(pkRange)));
  CSS.highlights.set('pk-style', new Highlight(...issues.filter(i=>i.kind==='style').map(pkRange)));
}
function pkUnpaint(){ if(window.CSS && CSS.highlights){ CSS.highlights.delete('pk-spell'); CSS.highlights.delete('pk-style'); } }

// Writing rules: edit the office's rules in a dialog
function PkRulesDialog({onClose, flash}){
  const cur = pkRulesLoad();
  const [spelling,setSpelling] = React.useState(cur.spelling);
  const [rules,setRules] = React.useState(cur.rules.map(r=>({...r})));
  const set = (id, patch)=>setRules(rs=>rs.map(r=>r.id===id?{...r,...patch}:r));
  const bad = rules.some(r=>!r.builtin && r.on && !r.find.trim());
  function save(){ if(bad) return; pkRulesSave({spelling, rules:rules.filter(r=>r.builtin || r.find.trim() || r.replace.trim()).map(r=>({...r, find:r.find.trim(), replace:r.replace.trim(), why:r.why.trim()}))}); flash&&flash('Writing rules saved'); onClose(); }
  return (
    <Dialog onClose={onClose} size="md" labelledBy="pk-rules-title">
      <div className="dlg-head"><div><div id="pk-rules-title" className="dlg-title">Writing rules</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>How your office writes. Reports flag anything that breaks these.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)',maxHeight:'60vh',overflowY:'auto'}}>
        <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)'}}>
          <input type="checkbox" checked={spelling} onChange={e=>setSpelling(e.target.checked)}/>Check spelling</label>
        <div className="pk-rule pk-rule--head" aria-hidden="true"><span></span><span>Flag</span><span>Suggest</span><span>Why</span><span></span></div>
        {rules.map(r=>(
          <div key={r.id} className="pk-rule" role="group" aria-label={'Rule: '+(r.find||'new')}>
            <input type="checkbox" checked={r.on} aria-label="Use this rule" onChange={e=>set(r.id,{on:e.target.checked})}/>
            {r.builtin ? <span className="muted" style={{fontSize:'var(--text-sm)'}}>Dates like “March 14”</span>
              : <input className="tr-input" aria-label="Words to flag" value={r.find} placeholder="e.g. target" aria-invalid={r.on && !r.find.trim() || undefined} onChange={e=>set(r.id,{find:e.target.value})}/>}
            {r.builtin ? <span className="muted" style={{fontSize:'var(--text-sm)'}}>“14 March”</span>
              : <input className="tr-input" aria-label="Suggest instead" value={r.replace} placeholder="Leave empty to remove" onChange={e=>set(r.id,{replace:e.target.value})}/>}
            <input className="tr-input" aria-label="Why" value={r.why} placeholder="Shown with the suggestion" onChange={e=>set(r.id,{why:e.target.value})}/>
            {r.builtin ? <span></span> : <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Delete rule '+(r.find||'')} title="Delete rule" onClick={()=>setRules(rs=>rs.filter(x=>x.id!==r.id))}><Icon name="trash" size={14}/></button>}
          </div>))}
        <div><button className="btn btn-secondary" onClick={()=>setRules(rs=>[...rs,{id:'r'+Date.now(), on:true, find:'', replace:'', why:''}])}><Icon name="plus" size={15}/>Add rule</button></div>
        {bad && <div role="alert" style={{fontSize:'var(--text-sm)',color:'var(--destructive-hover)'}}>Each rule that’s on needs words to flag.</div>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}><Icon name="save" size={15}/>Save rules</button></div>
    </Dialog>
  );
}

// ---------- a report: Details row, editor, last edit ----------
function PkReport({p, id, files, released, view}){   // view: {fileId, lens} shown in the center (D-083)
  const rep = p.reports[id];
  const ed = React.useRef(null), t = React.useRef(null), pending = React.useRef(null), ct = React.useRef(null);
  const cfg = usePkRules();
  const [issues,setIssues] = React.useState([]);
  const [panel,setPanel] = React.useState(null);        // D-080/083: slide-up panel: null | 'details' | 'suggestions' | 'sources'
  const [pop,setPop] = React.useState(null);            // {issue, top, left}
  const [rulesOpen,setRulesOpen] = React.useState(false);
  const dismissed = rep.dismissed||[];
  // D-105: undo / redo for the report: typing (grouped into bursts), accepted suggestions, and quotes or drafts sent in from elsewhere
  const undoS = React.useRef([]), redoS = React.useRef([]), cur = React.useRef(null), burst = React.useRef(null);
  const [, setHist] = React.useState(0);
  const bump = ()=>setHist(n=>n+1);
  function snapshot(){ if(cur.current==null) return; undoS.current.push(cur.current); if(undoS.current.length>100) undoS.current.shift(); redoS.current=[]; bump(); }
  function restore(from, to){ if(!ed.current || !from.current.length) return;
    clearTimeout(t.current); clearTimeout(burst.current); burst.current=null;
    to.current.push(ed.current.innerHTML); const html = from.current.pop();
    ed.current.innerHTML = html; cur.current = html; save(html); setPop(null); scan(); bump(); }
  const undo = ()=>restore(undoS, redoS), redo = ()=>restore(redoS, undoS);
  function keys(e){ if(!(e.metaKey||e.ctrlKey)) return; const k=e.key.toLowerCase();
    if(k==='z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); } else if(k==='y'){ e.preventDefault(); redo(); } }
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';
  function scan(){ paintSrc(); if(ed.current && id==='summary') pkNumberSlots(ed.current); if(!ed.current || released){ setIssues([]); pkUnpaint(); return; } const l = pkFindIssues(ed.current, cfg, dismissed); setIssues(l); pkPaint(l); }
  React.useEffect(()=>{ if(ed.current) ed.current.innerHTML = rep.html||'';
    if(cur.current!=null && cur.current!==(rep.html||'')) snapshot();   // something was added from outside: it can be undone
    cur.current = rep.html||''; scan();
    // D-082: a quote just added here scrolls into view and glows for a moment
    const j = window.__pkJustAdded; if(j && j.rep===id && ed.current){ window.__pkJustAdded = null;
      if(j.draft){ const els=[...ed.current.querySelectorAll('[data-draft="'+j.draft+'"]')];
        if(els.length){ els[0].scrollIntoView({block:'center', behavior:'smooth'}); els.forEach(b=>{ b.classList.add('pk-added'); setTimeout(()=>b.classList.remove('pk-added'), 2400); }); } }
      const sup = j.n!=null && ed.current.querySelector('sup[data-fn="'+j.n+'"]'), blk = sup && (sup.closest('p,li') || sup.parentElement);
      if(blk){ blk.scrollIntoView({block:'center', behavior:'smooth'}); blk.classList.add('pk-added'); setTimeout(()=>blk.classList.remove('pk-added'), 2400); } }
  },[p.id, id, rep.rev||0]);   // rev: a quote was added from the file
  React.useEffect(()=>{ scan(); },[cfg, dismissed.length, released]);
  React.useEffect(()=>()=>{ pkUnpaint(); clearTimeout(ct.current); },[]);
  React.useEffect(()=>()=>{ clearTimeout(t.current); if(pending.current!=null) save(pending.current); },[]);
  function save(html){
    pending.current = null;
    pkUpdate(p.id, q=>{ const r=q.reports[id]; const first=!pkText(r.html) && pkText(html);
      q.reports[id] = {...r, html, editedBy:TG_ME, editedAt:Date.now()};
      if(first && q.status==='open') q.status='drafting';   // D-040: reports started → Drafting
      const last=(q.history||[])[q.history.length-1];
      if(!(last && last.who===TG_ME && last.what==='Edited '+PK_REPORTS.find(r=>r[0]===id)[1] && Date.now()-last.at<30*60e3)) q.history=[...(q.history||[]), {at:Date.now(), who:TG_ME, what:'Edited '+PK_REPORTS.find(r=>r[0]===id)[1]}];
    });
  }
  function input(){ if(!burst.current) snapshot(); clearTimeout(burst.current); burst.current = setTimeout(()=>{ burst.current=null; }, 800);
    cur.current = ed.current.innerHTML;
    pending.current = ed.current.innerHTML; clearTimeout(t.current); t.current = setTimeout(()=>save(pending.current), 700);
    setPop(null); clearTimeout(ct.current); ct.current = setTimeout(scan, 350); }
  // accept: put the suggestion in place of the flagged text (keeps the editor's undo history out of it, but saves like typing)
  function accept(list){
    [...list].sort((a,b)=> a.node===b.node ? b.start-a.start : 0).forEach(i=>{
      if(!i.node.isConnected || i.node.data.slice(i.start,i.end)!==i.text) return;
      i.node.data = i.node.data.slice(0,i.start) + (i.sugg||'') + i.node.data.slice(i.end);
    });
    setPop(null); input(); scan();
  }
  // D-089: quoted words are underlined in yellow; hovering one fills it, and after a short pause shows its passage in the file
  const srcR = React.useRef([]);          // [{range, n}]
  const hotN = React.useRef(null), hoverT = React.useRef(null);
  function paintSrc(){
    srcR.current = [];
    if(ed.current) ed.current.querySelectorAll('sup[data-fn]').forEach(sup=>{
      let node = sup.previousSibling; while(node && node.nodeType!==3 && node.lastChild) node = node.lastChild;
      if(!node || node.nodeType!==3) return;
      const t = node.data, end = t.lastIndexOf('”'), start = end>0 ? t.lastIndexOf('“', end) : -1;
      const r = document.createRange(); r.setStart(node, start>=0 ? start : 0); r.setEnd(node, end>=0 ? end+1 : t.length);
      srcR.current.push({range:r, n:+sup.getAttribute('data-fn'), sup});
    });
    if(window.CSS && CSS.highlights && window.Highlight) CSS.highlights.set('pk-src', new Highlight(...srcR.current.map(z=>z.range)));
    if(hotN.current!=null) hotSrc(hotN.current, true);
  }
  function hotSrc(n, force){
    if(n===hotN.current && !force) return; hotN.current = n;
    const z = n!=null ? srcR.current.find(q=>q.n===n) : null;
    if(window.CSS && CSS.highlights && window.Highlight){ if(z) CSS.highlights.set('pk-src-hot', new Highlight(z.range)); else CSS.highlights.delete('pk-src-hot'); }
  }
  function moveSrc(e){
    if(!srcR.current.length) return;
    let n = null;
    const sup = e.target.closest && e.target.closest('sup[data-fn]');
    if(sup) n = +sup.getAttribute('data-fn');
    else { let node=null, off=0;
      if(document.caretPositionFromPoint){ const c=document.caretPositionFromPoint(e.clientX,e.clientY); if(c){ node=c.offsetNode; off=c.offset; } }
      else if(document.caretRangeFromPoint){ const c=document.caretRangeFromPoint(e.clientX,e.clientY); if(c){ node=c.startContainer; off=c.startOffset; } }
      const z = srcR.current.find(q=>q.range.startContainer===node && off>=q.range.startOffset && off<=q.range.endOffset); n = z ? z.n : null; }
    if(n===hotN.current) return;
    hotSrc(n); clearTimeout(hoverT.current);
    if(n==null){ window.__pkHot=null; window.dispatchEvent(new CustomEvent('pk:hoverquote',{detail:null})); return; }
    const s0 = (rep.sources||[]).find(z=>z.n===n); if(!s0) return;
    const lensId = s0.lens || (s0.version ? s0.version.toLowerCase() : 'original');
    hoverT.current = setTimeout(()=>{ const v={fileId:s0.fileId, rep:id, n, lens:lensId}; window.__pkHot=v;
      window.dispatchEvent(new CustomEvent('pk:showquote',{detail:v}));       // the viewer opens that file and version
      window.dispatchEvent(new CustomEvent('pk:hoverquote',{detail:v})); }, 300);
  }
  function focusQuote(n){
    const sup = ed.current && ed.current.querySelector('sup[data-fn="'+n+'"]'); if(!sup) return;
    const blk = sup.closest('p,li') || sup.parentElement;
    blk.scrollIntoView({block:'center', behavior:'smooth'});
    blk.classList.remove('pk-added'); void blk.offsetWidth; blk.classList.add('pk-added'); setTimeout(()=>blk.classList.remove('pk-added'), 2400);
  }
  React.useEffect(()=>{
    const take = ()=>{ const f=window.__pkFocus; if(f && f.rep===id){ window.__pkFocus=null; setTimeout(()=>focusQuote(f.n), 60); } };
    take(); window.addEventListener('pk:openquote', take); return ()=>window.removeEventListener('pk:openquote', take);
  },[]);
  function leaveSrc(){ clearTimeout(hoverT.current); hotSrc(null); window.__pkHot=null; window.dispatchEvent(new CustomEvent('pk:hoverquote',{detail:null})); }
  React.useEffect(()=>{
    const h = e=>{ const v=e.detail; hotSrc(v && v.rep===id ? v.n : null); };
    window.addEventListener('pk:hoverdoc',h);
    return ()=>{ window.removeEventListener('pk:hoverdoc',h); clearTimeout(hoverT.current); if(window.CSS && CSS.highlights){ CSS.highlights.delete('pk-src'); CSS.highlights.delete('pk-src-hot'); } };
  },[]);
  function dismiss(list){ pkUpdate(p.id, q=>{ const r=q.reports[id]; r.dismissed=[...new Set([...(r.dismissed||[]), ...list.map(i=>i.key)])]; }); setPop(null); }
  function clickCheck(e){
    if(released || !issues.length) return;
    let node=null, off=0;
    if(document.caretPositionFromPoint){ const c=document.caretPositionFromPoint(e.clientX,e.clientY); if(c){ node=c.offsetNode; off=c.offset; } }
    else if(document.caretRangeFromPoint){ const c=document.caretRangeFromPoint(e.clientX,e.clientY); if(c){ node=c.startContainer; off=c.startOffset; } }
    const hit = issues.find(i=>i.node===node && off>=i.start && off<=i.end);
    if(!hit){ setPop(null); return; }
    const rc = pkRange(hit).getBoundingClientRect();
    setPop({issue:hit, top:rc.bottom+6, left:Math.max(12, Math.min(window.innerWidth-300, rc.left))});
  }
  React.useEffect(()=>{ if(!pop) return; const k=e=>{ if(e.key==='Escape') setPop(null); }; window.addEventListener('keydown',k); return ()=>window.removeEventListener('keydown',k); },[pop]);
  const cmd = c=>e=>{ e.preventDefault(); if(released) return; document.execCommand(c); input(); };
  const n = files.filter(y=>(y.a.send||{})[id]).length;
  const lb = PK_REPORTS.find(r=>r[0]===id)[1];
  const used = (rep.sources||[]).filter(s0=>(rep.html||'').includes('data-fn="'+s0.n+'"')).sort((a,b)=>a.n-b.n);
  React.useEffect(()=>{ if(!panel) return; const k=e=>{ if(e.key==='Escape' && !document.querySelector('.dlg-panel')) setPanel(null); }; window.addEventListener('keydown',k); return ()=>window.removeEventListener('keydown',k); },[panel]);
  return (
    <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column',position:'relative'}}>
    {/* D-083: the editor gets the whole panel; Details, Suggestions and Sources open from the footer */}
    <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column',padding:'var(--space-4) var(--space-5) var(--space-3)'}}>
      {/* D-086: the report's classification, as a thin banner right above the editor */}
      <div className={'pk-clsbar pk-clsbar--'+pkClsRank(rep.details.classification||pkPkgClass(p))} role="note" aria-label="Classification">{rep.details.classification||pkPkgClass(p)}</div>
      <div className="pk-editor">
        {!released && <div className="pk-editor__bar" role="toolbar" aria-label={lb+' formatting'}>
          {[['bold','B','Bold',{fontWeight:700}],['italic','I','Italic',{fontStyle:'italic'}],['underline','U','Underline',{textDecoration:'underline'}],['insertUnorderedList','•','Bulleted list',{}],['insertOrderedList','1.','Numbered list',{}]].map(([c,txt,label,st])=>(
            <button key={c} className="btn btn-ghost btn-icon btn-sm" aria-label={label} title={label} onMouseDown={cmd(c)} style={st}>{txt}</button>))}
          <span style={{flex:1}}></span>
          <button className="btn btn-ghost btn-icon btn-sm" aria-label="Undo" title={'Undo ('+mod+'Z)'} disabled={!undoS.current.length} onMouseDown={e=>e.preventDefault()} onClick={undo}><Icon name="undo" size={15}/></button>
          <button className="btn btn-ghost btn-icon btn-sm" aria-label="Redo" title={'Redo ('+mod+(mod==='⌘'?'⇧Z':'Y')+')'} disabled={!redoS.current.length} onMouseDown={e=>e.preventDefault()} onClick={redo}><Icon name="redo" size={15}/></button>
          <span className="pk-editor__sep" aria-hidden="true"></span>
          <button className="btn btn-ghost btn-icon btn-sm" aria-label="Writing rules" title="Writing rules" onClick={()=>setRulesOpen(true)}><Icon name="settings_lucide" size={15}/></button>
        </div>}
        <div ref={ed} className={'pk-editor__body'+(id==='summary'?' pk-editor__body--paras':'')} contentEditable={!released} spellCheck={false} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={lb+' report'}
          data-ph={'Write the '+lb.toLowerCase()+' here. It’s optional, but it keeps everything about this package in one place.'} onInput={input} onKeyDown={keys} onClick={clickCheck}
          onMouseMove={moveSrc} onMouseLeave={leaveSrc}/>
        {pop && (
          <div className="pk-fix" role="dialog" aria-label={pop.issue.title} style={{top:pop.top,left:pop.left}} onMouseDown={e=>e.preventDefault()}>
            <div className="pk-fix__head"><span className={'pk-check-kind pk-check-kind--'+pop.issue.kind} aria-hidden="true"></span>{pop.issue.title}</div>
            {pop.issue.why && <div className="pk-fix__why">{pop.issue.why}</div>}
            <div className="pk-fix__row">
              <button className="pk-pick__btn" onClick={()=>accept([pop.issue])}><Icon name="check" size={15}/>{pop.issue.sugg ? pop.issue.sugg : 'Remove “'+pop.issue.text.trim()+'”'}</button>
              <span className="pk-pick__sep" aria-hidden="true"></span>
              <button className="pk-pick__btn" onClick={()=>dismiss([pop.issue])}><Icon name="x" size={15}/>Dismiss</button>
            </div>
          </div>)}
        {rulesOpen && <PkRulesDialog onClose={()=>setRulesOpen(false)} flash={window.__flash}/>}
      </div>
    </div>
    {/* D-080: Suggestions and Sources slide up inside the panel */}
    <div className="pk-sheetbar" role="toolbar" aria-label={lb+' tools'}>
      <button className={'btn btn-ghost btn-sm'+(panel==='details'?' is-on':'')} aria-pressed={panel==='details'} onClick={()=>setPanel(o=>o==='details'?null:'details')}>
        <Icon name="list" size={14}/>Details</button>
      {!released && <button className={'btn btn-ghost btn-sm'+(panel==='suggestions'?' is-on':'')} aria-pressed={panel==='suggestions'} onClick={()=>setPanel(o=>o==='suggestions'?null:'suggestions')}>
        <span className="pk-legend pk-legend--sugg" aria-hidden="true"></span>Suggestions<span className="seg-control__count">{issues.length}</span></button>}
      <button className={'btn btn-ghost btn-sm'+(panel==='sources'?' is-on':'')} aria-pressed={panel==='sources'} onClick={()=>setPanel(o=>o==='sources'?null:'sources')}>
        <span className="pk-legend pk-legend--src" aria-hidden="true"></span>Sources<span className="seg-control__count">{used.length}</span></button>
    </div>
    {panel && (
      <div className="pk-sheet" role="dialog" aria-label={lb+' '+panel}>
        <button className="pk-sheet__handle" aria-label="Close panel" onClick={()=>setPanel(null)}><span></span></button>
        <div style={{padding:'0 var(--space-4) var(--space-2-5)'}}>
          <SegControl tabs fill size="sm" label={lb+' tools'} value={panel} onChange={setPanel}
            options={[['details','Details'],...(released?[]:[['suggestions','Suggestions',null,issues.length]]),['sources','Sources',null,used.length]]}/>
        </div>
        <div style={{flex:1,minHeight:0,overflowY:'auto',borderTop:'1px solid var(--border)'}}>
          {panel==='details' && <PkRepDetails p={p} id={id} rep={rep} lb={lb} files={files} released={released} view={view}/>}
          {panel==='suggestions' && (issues.length ? issues.map(i=>(
              <div key={i.key} className="pk-check-item">
                <span className={'pk-check-kind pk-check-kind--'+i.kind} aria-hidden="true"></span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>{i.title}</div>
                  <div style={{fontSize:'var(--text-sm)'}}><s>{i.text.trim()}</s>{' → '}<b>{i.sugg ? i.sugg : 'remove'}</b></div>
                  {i.why && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{i.why}</div>}
                  <div className="pk-check-actions">
                    <button className="btn btn-ghost btn-sm" onClick={()=>dismiss([i])}><Icon name="x" size={13}/>Dismiss</button>
                    <button className="btn btn-secondary btn-sm" onClick={()=>accept([i])}><Icon name="check" size={13}/>Accept</button>
                  </div>
                </div>
              </div>))
            : <div style={{padding:'var(--space-6) var(--space-4)'}}><EmptyState icon="check_circle" title="No suggestions">No spelling or house-style issues in this report.</EmptyState></div>)}
          {panel==='sources' && (used.length
            ? <ol className="pk-sources">{used.map(s0=><li key={s0.n} value={s0.n}><button className="linkish pk-sources__btn" title="Show this passage in the file"
                onClick={()=>window.dispatchEvent(new CustomEvent('pk:goto',{detail:{fileId:s0.fileId, cite:s0.cite}}))}>{s0.file} · <span className="fuid">{fileUid(s0.file)}</span> · {s0.cite}{s0.version?' · '+s0.version:''}</button>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>“{s0.quote.length>120?s0.quote.slice(0,120)+'…':s0.quote}”</div></li>)}</ol>
            : <div style={{padding:'var(--space-6) var(--space-4)'}}><EmptyState icon="link" title="No sources yet">Select text in a file and choose Add to report. Each quote gets a numbered footnote here.</EmptyState></div>)}
        </div>
        <div className="pk-sheetbar" style={{borderTop:'1px solid var(--border)'}}>
          <button className="btn btn-ghost btn-icon" aria-label="Close panel" title="Close" onClick={()=>setPanel(null)}><Icon name="chevron_down" size={17}/></button>
          <span style={{flex:1}}></span>
          {panel==='suggestions' && issues.length>0 ? <>
            <button className="btn btn-ghost btn-sm" onClick={()=>dismiss(issues)}><Icon name="x" size={13}/>Dismiss all</button>
            <button className="btn btn-primary btn-sm" onClick={()=>accept(issues)}><Icon name="check" size={13}/>Accept all</button></>
            : <span className="muted" style={{fontSize:'var(--text-xs)'}}>Esc to close</span>}
        </div>
      </div>)}
    </div>
  );
}

// ---------- the Summary's own details (D-086): Classification; PM | Subject; Date of info | Originating office ----------
const PK_OFFICES = ['HQ Language Services','Lyon Field Office','Gulf Regional Office','Rapid Response Cell'];
const PK_PM = ['Initial','Update','Interim','Final','Correction','Alert'];   // D-087: one-word description of the report (placeholders)
function PkSummaryFields({p, rep, released, onCls, setDet}){
  const d = rep.details;
  const [subj,setSubj] = React.useState(p.name);
  React.useEffect(()=>{ setSubj(p.name); },[p.name]);
  const subjRef = React.useRef(null);
  React.useLayoutEffect(()=>{ const t=subjRef.current; if(t){ t.style.height='auto'; t.style.height=t.scrollHeight+2+'px'; } },[subj]);   // grows with the name
  const two = {display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3)'};
  return <>
    <div><label className="field-label" htmlFor="pk-s-cls">Classification</label>
      <select id="pk-s-cls" className="tr-input" disabled={released} value={d.classification||pkPkgClass(p)} onChange={e=>onCls(e.target.value)}>
        {PK_CLASS.map(a=><option key={a} value={a}>{a}{pkClsRank(a)>pkClsRank(pkPkgClass(p))?' (raises the package)':''}</option>)}</select></div>
    {/* D-090: PM on its own line (half width); Subject on its own line, growing with the name */}
    <div style={two}>
      <div><label className="field-label" htmlFor="pk-s-pm">PM</label>
        <select id="pk-s-pm" className="tr-input" disabled={released} value={d.pm||''} onChange={e=>setDet({pm:e.target.value})}>
          <option value="">Choose…</option>{PK_PM.map(o=><option key={o}>{o}</option>)}</select></div>
    </div>
    <div><label className="field-label" htmlFor="pk-s-subj">Subject</label>
      <textarea id="pk-s-subj" ref={subjRef} rows={1} className="tr-input tr-input--area pk-autogrow" readOnly={released} value={subj}
        onChange={e=>setSubj(e.target.value.replace(/\n/g,' '))} onKeyDown={e=>{ if(e.key==='Enter'){ e.preventDefault(); e.currentTarget.blur(); } }}
        onBlur={()=>{ const v=subj.trim(); if(v && v!==p.name) pkUpdate(p.id, q=>{ q.name=v; }, 'Renamed the package to '+v); else setSubj(p.name); }}/>
      <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>Same as the package’s subject name.</div></div>
    <div style={two}>
      <div><label className="field-label" htmlFor="pk-s-date">Date of info</label>
        {released ? <input id="pk-s-date" className="tr-input" readOnly value={d.date||''}/> : <DatePicker id="pk-s-date" value={d.date||''} onChange={v=>setDet({date:v})}/>}</div>
      <div><label className="field-label" htmlFor="pk-s-office">Originating office</label>
        <select id="pk-s-office" className="tr-input" disabled={released} value={d.office||''} onChange={e=>setDet({office:e.target.value})}>
          <option value="">Choose…</option>{PK_OFFICES.map(o=><option key={o}>{o}</option>)}</select></div>
    </div>
  </>;
}

// ---------- Edit package (D-084): subject name, classification, description ----------
function PkEditDialog({p, onClose, flash}){
  const [name,setName] = React.useState(p.name);
  const [cls,setCls] = React.useState(pkPkgClass(p));
  const [desc,setDesc] = React.useState(p.description||'');
  const [tried,setTried] = React.useState(false);
  const over = PK_REPORTS.filter(([r])=>pkClsRank((p.reports[r].details||{}).classification)>pkClsRank(cls)).map(([,lb])=>lb);
  function save(){
    setTried(true); if(!name.trim()) return;
    pkUpdate(p.id, q=>{ q.name=name.trim(); q.description=desc; q.classification=cls;
      PK_REPORTS.forEach(([r])=>{ if(pkClsRank(q.reports[r].details.classification)>pkClsRank(cls)) q.reports[r].details={...q.reports[r].details, classification:cls}; }); }, 'Edited the package details');
    flash && flash('Package details saved'); onClose();
  }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="pk-edit-title">
      <div className="dlg-head"><div><div id="pk-edit-title" className="dlg-title">Edit package</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <div><label htmlFor="pk-e-name" className="field-label">Subject name</label>
          <input id="pk-e-name" data-autofocus className="tr-input" value={name} aria-invalid={tried&&!name.trim()||undefined} onChange={e=>setName(e.target.value)}/>
          {tried && !name.trim() && <div role="alert" style={{fontSize:'var(--text-sm)',color:'var(--destructive-hover)',marginTop:'var(--space-1)'}}>Give the package a subject name.</div>}</div>
        <div><label htmlFor="pk-e-cls" className="field-label">Classification</label>
          <select id="pk-e-cls" className="tr-input" value={cls} onChange={e=>setCls(e.target.value)}>{PK_CLASS.map(a=><option key={a}>{a}</option>)}</select>
          <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>Reports can be the same or lower, never higher.</div>
          {over.length>0 && <div className="tr-hint" role="note" style={{marginTop:'var(--space-2)',background:'var(--warning-subtle)',borderColor:'color-mix(in srgb, var(--warning-foreground) 25%, transparent)'}}>
            <Icon name="alert" size={16} style={{color:'var(--warning-foreground)',flex:'none',marginTop:1}}/>
            <div>{over.join(' and ')} {over.length>1?'are':'is'} classified higher. Saving lowers {over.length>1?'them':'it'} to {cls}.</div></div>}</div>
        <div><label htmlFor="pk-e-desc" className="field-label">Description</label>
          <textarea id="pk-e-desc" className="tr-input tr-input--area" rows={3} value={desc} placeholder="What is this package for, and who is it going to?" onChange={e=>setDesc(e.target.value)}/></div>
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}><Icon name="save" size={15}/>Save</button></div>
    </Dialog>
  );
}

// ---------- a report's Details panel (D-083): fields that save as you change them, its attachments, the last edit ----------
function PkRepDetails({p, id, rep, lb, files, released, view}){
  const [period,setPeriod] = React.useState(rep.details.period||'');
  const [raise,setRaise] = React.useState(null);   // D-084: a classification above the package's, waiting for confirmation
  const setDet = patch=>pkUpdate(p.id, q=>{ q.reports[id].details = {...q.reports[id].details, ...patch}; }, 'Edited the '+lb+' details');
  const att = files.filter(y=>(y.a.send||{})[id]);
  const items = att.flatMap(y=>((y.a.ver||{})[id]||[]).map(v=>({y, v, vl:(pkVersions(y).find(z=>z[0]===v)||[v,v])[1]})));
  return (
    <div style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
      {id==='summary' ? <PkSummaryFields p={p} rep={rep} released={released} onCls={v=>{ if(pkClsRank(v)>pkClsRank(pkPkgClass(p))) setRaise(v); else setDet({classification:v}); }} setDet={setDet}/>
        : <div><label className="field-label" htmlFor={'pk-cls-'+id}>Classification</label>
          <select id={'pk-cls-'+id} className="tr-input" disabled={released} value={rep.details.classification||pkPkgClass(p)}
            onChange={e=>{ const v=e.target.value; if(pkClsRank(v)>pkClsRank(pkPkgClass(p))) setRaise(v); else setDet({classification:v}); }}>
            {PK_CLASS.map(a=><option key={a} value={a}>{a}{pkClsRank(a)>pkClsRank(pkPkgClass(p))?' (raises the package)':''}</option>)}</select></div>}
      <section aria-label={lb+' attachments'}>
        <div className="field-label">Attachments <span className="muted" style={{fontWeight:'var(--weight-regular)'}}>{att.length}</span></div>
        {items.length ? <ul className="pk-attlist">{items.map(({y,v,vl})=>{ const on = view && view.fileId===y.f.id && view.lens===v;
          return <li key={y.f.id+v} className={on?'is-on':''}><button className="pk-attlist__btn" aria-current={on||undefined} title={'Show '+y.f.title+' · '+vl}
            onClick={()=>window.dispatchEvent(new CustomEvent('pk:view',{detail:{fileId:y.f.id, lens:v}}))}>{y.f.title}<span className="pk-attlist__ver"> · <span className="fuid">{fileUid(y.f.title)}</span> · {vl}</span></button></li>; })}</ul>
          : <div className="muted" style={{fontSize:'var(--text-sm)'}}>No files are attached to {lb} yet. Add them on Details › Attachments.</div>}
      </section>
      {raise && <Dialog onClose={()=>setRaise(null)} size="sm" labelledBy="pk-raise-title">
        <div className="dlg-head"><div><div id="pk-raise-title" className="dlg-title">Raise the package to {raise}?</div></div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setRaise(null)}><Icon name="x" size={17}/></button></div>
        <div style={{padding:'var(--space-4) var(--space-5)',fontSize:'var(--text-sm)',lineHeight:1.55}}>
          {lb} can’t be more classified than its package. Raising it to <b>{raise}</b> also raises <b>{p.name}</b> from {pkPkgClass(p)} to {raise}.</div>
        <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setRaise(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>{ const v=raise; pkUpdate(p.id, q=>{ q.classification=v; q.reports[id].details={...q.reports[id].details, classification:v}; }, 'Raised the package and '+lb+' to '+v); window.__flash&&window.__flash('Package and '+lb+' are now '+v); setRaise(null); }}>
            <Icon name="check" size={15}/>Raise package to {raise}</button></div>
      </Dialog>}
      {rep.editedAt && <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
        <Avatar id={rep.editedBy} size={20} ring={false}/>Last edited by {rep.editedBy===TG_ME?'you':pkName(rep.editedBy)} · {tgAgo(rep.editedAt)}</div>}
    </div>
  );
}

// ---------- release: what goes out, then Release ----------
function PkReleaseDialog({p, files, onClose, flash}){
  const sent = files.filter(y=>pkApproved(y.f) && Object.values(y.a.send||{}).some(Boolean));
  const held = files.filter(y=>!pkApproved(y.f));
  function release(){
    pkUpdate(p.id, q=>{ q.status='released'; q.releasedAt=Date.now(); q.releasedBy=TG_ME; }, 'Released the package');
    flash && flash(p.name+' released'); onClose();
  }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="pk-rel-title">
      <div className="dlg-head"><div><div id="pk-rel-title" className="dlg-title">Release this package?</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{p.name}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <div>
          <div className="field-label">Reports</div>
          {PK_REPORTS.map(([id,lb])=>{ const has=!!pkText(p.reports[id].html);
            return <div key={id} className="pk-check"><Icon name={has?'check_circle':'minus'} size={16} style={{color:has?'var(--success)':'var(--muted-foreground)'}}/>
              <span style={{flex:1}}>{lb}</span><span className="muted">{has?'Written':'Goes out blank'}</span></div>; })}
        </div>
        <div>
          <div className="field-label">Attachments</div>
          {sent.length ? sent.map(y=><div key={y.f.id} className="pk-check"><Icon name="paperclip" size={15} style={{color:'var(--secondary-foreground)'}}/>
            <span style={{flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{y.f.title}</span>
            <span className="muted">{PK_REPORTS.filter(([id])=>y.a.send[id]).map(([id,lb])=>lb+' ('+((y.a.ver||{})[id]||[]).length+')').join(', ')}</span></div>)
            : <div className="muted" style={{fontSize:'var(--text-sm)'}}>No attachments are being sent.</div>}
          {held.length>0 && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}}>{held.length} file{held.length>1?'s':''} waiting on approval won’t be sent.</div>}
        </div>
        <div className="muted" style={{fontSize:'var(--text-xs)'}}>Once released, the package is read-only.</div>
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={release}><Icon name="send" size={15}/>Release package</button></div>
    </Dialog>
  );
}

// ---------- Drafting in Ask Donovan (D-099) ----------
// Form: files to read (Reading chip, all by default) · format (ListSelect) · objective (required, starter prompts) · Generate.
// Drafts stack newest first, shared with collaborators (p.drafts). Each can be edited (B, I, lists), refined, regenerated, copied,
// checked against the writing rules, and added to the end of the Summary. Hidden on released packages.
const PK_DRAFT_FMTS = [
  {id:'summary',  label:'Summary paragraph',   desc:'One short paragraph with the main point'},
  {id:'detailed', label:'Detailed paragraph',  desc:'Two or three paragraphs with names, amounts and dates'},
  {id:'exec',     label:'Executive summary',   desc:'Objective, bottom line, key points and next steps'},
  {id:'bullets',  label:'Bulleted list',       desc:'Short, scannable points'},
  {id:'findings', label:'Key findings',        desc:'A bold heading and one line for each finding'},
  {id:'timeline', label:'Timeline',            desc:'Dated events in order'},
];
const pkFmt = id=>PK_DRAFT_FMTS.find(f=>f.id===id) || PK_DRAFT_FMTS[0];
const pkH = t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// demo text built from this package's story; one spelling slip and one month-first date show the writing checker at work
function pkDraftHtml(fmt, objective, names){
  const src = names.length ? names.slice(0,2).join(' and ') : 'the files in this package';
  const n = names.length;
  switch(fmt){
    case 'summary': return '<p>Across '+n+' file'+(n===1?'':'s')+', the records show Helios moving €142,500 to a Cyprus account outside the usual approval chain, shortly after pricing was revised by 12% and an early-termination clause was added late. The signed copy was recieved by one office only.</p>';
    case 'detailed': return '<p>The finance records ('+pkH(src)+') show that pricing was revised by 12% in the week before signature, and that an early-termination clause appeared only in the final draft. Neither change is reflected in the approval log.</p>'
      +'<p>On March 14 a transfer of €142,500 left the Helios operating account for an account in Cyprus. The French email instructs the Lyon office to schedule a quarterly transfer for Friday and to confirm the amount before 5 p.m., which matches the timing of the payment.</p>'
      +'<p>The Spanish contract names Ricardo Hale as ultimate beneficiary and gives consulting fees as the source of funds. The signed copy was recieved by one office only, so there is no second record of the final terms.</p>';
    case 'exec': return '<p><b>Objective:</b> '+pkH(objective)+'</p>'
      +'<p><b>Bottom line:</b> Funds moved to Cyprus outside approval, after late changes to price and termination terms.</p>'
      +'<ul><li>€142,500 transferred on March 14 without sign-off.</li><li>Pricing revised by 12% before signature.</li><li>Early-termination clause added in the final draft.</li><li>Ricardo Hale named as ultimate beneficiary.</li></ul>'
      +'<p><b>Next steps:</b> Confirm who approved the transfer, and get the second signed copy from the Lyon office.</p>';
    case 'bullets': return '<ul><li>€142,500 left the Helios account for Cyprus on March 14.</li><li>The transfer sat outside the normal approval chain.</li><li>Pricing was revised by 12% before signature.</li><li>An early-termination clause was added late.</li><li>Ricardo Hale is named as ultimate beneficiary.</li><li>The signed copy was recieved by one office only.</li></ul>';
    case 'findings': return '<p><b>Unapproved transfer.</b> €142,500 moved to Cyprus with no sign-off in the approval log.</p>'
      +'<p><b>Late price change.</b> Pricing was revised by 12% in the week before signature.</p>'
      +'<p><b>Added termination clause.</b> The early-termination clause appears only in the final draft.</p>'
      +'<p><b>Beneficial owner.</b> The Spanish contract names Ricardo Hale; source of funds is given as consulting fees.</p>';
    case 'timeline': return '<ul><li><b>3 March</b>: Pricing revised by 12% in the draft contract.</li><li><b>10 March</b>: Early-termination clause added to the final draft.</li><li><b>March 14</b>: €142,500 transferred to the Cyprus account.</li><li><b>17 March</b>: Lyon office asked to confirm the quarterly transfer.</li><li><b>20 March</b>: Signed copy recieved by one office.</li></ul>';
  }
  return '';
}
// refine: Shorter · Longer · More formal · Plainer, applied to the draft's own text
const PK_REFINE = [['shorter','Shorter'],['longer','Longer'],['formal','More formal'],['plain','Plainer']];
function pkRefineHtml(html, how){
  const box = document.createElement('div'); box.innerHTML = html;
  const blocks = [...box.querySelectorAll(':scope > p, :scope > ul > li, :scope > ol > li')];
  if(how==='shorter'){ const keep = Math.max(1, Math.ceil(blocks.length/2)); blocks.slice(keep).forEach(b=>b.remove());
    box.querySelectorAll('p').forEach(pp=>{ const m = pp.innerHTML.match(/^(.*?[.!?])(\s|$)/); if(m && pp.textContent.length>160) pp.innerHTML = m[1]; }); }
  if(how==='longer'){ const list = box.querySelector('ul,ol');
    if(list){ const li=document.createElement('li'); li.textContent='The approval log has no entry for the transfer or the contract changes.'; list.appendChild(li); }
    else { const pp=document.createElement('p'); pp.textContent='The approval log has no entry for the transfer or the contract changes, which suggests they were handled outside the usual process.'; box.appendChild(pp); } }
  const swap = (pairs)=>{ const tw=document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let nd; while((nd=tw.nextNode())) pairs.forEach(([a,b])=>{ nd.data = nd.data.replace(new RegExp('\\b'+a+'\\b','g'), b); }); };
  if(how==='formal') swap([['shows','indicates'],['show','indicate'],['left','was transferred from'],['moved','was transferred'],['got','obtained'],['get','obtain'],['sat outside','fell outside'],['so there is','consequently, there is']]);
  if(how==='plain') swap([['indicates','shows'],['ultimate beneficiary','real owner'],['beneficial owner','real owner'],['approval chain','sign-off'],['subsequently','then'],['Consequently','So']]);
  return box.innerHTML;
}
// the checker's underlines for drafts use their own highlight names, so they never clear the report's
const pkDraftIssues = {};
function pkPaintDrafts(){
  if(!(window.CSS && CSS.highlights && window.Highlight)) return;
  const all = Object.values(pkDraftIssues).flat();
  CSS.highlights.set('pk-dspell', new Highlight(...all.filter(i=>i.kind==='spell' && i.node.isConnected).map(pkRange)));
  CSS.highlights.set('pk-dstyle', new Highlight(...all.filter(i=>i.kind==='style' && i.node.isConnected).map(pkRange)));
}
function pkDraftUpdate(pkgId, id, fn){ pkUpdate(pkgId, q=>{ const d=(q.drafts||[]).find(z=>z.id===id); if(d) fn(d, q); }); }
// D-101: the Summary is built from numbered paragraph slots. Each top-level block carries data-para="<slot id>"; numbers follow
// Summary order, then slots not in the Summary yet. Text typed outside slots is left alone; the Summary stays the master copy.
const pkNorm = h=>{ const b=document.createElement('div'); b.innerHTML=h||''; return b.textContent.replace(/\s+/g,' ').trim(); };
function pkSummaryParas(p){
  const box=document.createElement('div'); box.innerHTML=((p.reports||{}).summary||{}).html||''; const ids=[];
  box.querySelectorAll(':scope > [data-para]').forEach(el=>{ const id=el.getAttribute('data-para'); if(!ids.includes(id)) ids.push(id); });
  return ids;
}
function pkParaList(p){
  const inS = pkSummaryParas(p);
  const all = [...inS, ...(p.paras||[]).filter(id=>!inS.includes(id))];
  return all.map((id,i)=>({id, n:i+1, inSummary:inS.includes(id)}));
}
function pkSlotHtml(p, id){ const box=document.createElement('div'); box.innerHTML=((p.reports||{}).summary||{}).html||'';
  return [...box.querySelectorAll(':scope > [data-para="'+id+'"]')].map(el=>el.outerHTML).join(''); }
const pkNewSlot = ()=>'pp'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
// was the slot edited by hand in the Summary since a version was last sent to it?
function pkSlotEdited(p, id){ const sent=(p.paraSent||{})[id], cur=pkSlotHtml(p, id); return !!(cur && sent && pkNorm(cur)!==sent.text); }
// send a version into a slot: replace that slot's blocks in place, or add the slot at the end
function pkDraftToSlot(pkgId, d, slot, flash, opt){
  const append = !!(opt && opt.append);
  const stamp = d.id+'.'+Date.now().toString(36);
  let n = 0;
  pkUpdate(pkgId, q=>{
    const r=q.reports.summary, box=document.createElement('div'); box.innerHTML=r.html||'';
    const add=document.createElement('div'); add.innerHTML=d.html;
    const blocks=[...add.children]; blocks.forEach(el=>{ el.setAttribute('data-para', slot); el.setAttribute('data-draft', stamp); el.removeAttribute('data-num'); });
    const old=[...box.querySelectorAll(':scope > [data-para="'+slot+'"]')];
    if(append && old.length){ const after=old[old.length-1].nextSibling; blocks.forEach(el=>box.insertBefore(el, after)); }
    else if(old.length){ blocks.forEach(el=>box.insertBefore(el, old[0])); old.forEach(el=>el.remove()); } else blocks.forEach(el=>box.appendChild(el));
    r.html=box.innerHTML; r.editedBy=TG_ME; r.editedAt=Date.now(); r.rev=(r.rev||0)+1;
    if(q.status==='open') q.status='drafting';
    q.paras=[...(q.paras||[]).filter(id=>id!==slot), slot];
    // what the slot holds now, so a later hand edit can be spotted
    const now=[...box.querySelectorAll(':scope > [data-para="'+slot+'"]')].map(el=>el.outerHTML).join('');
    q.paraSent={...(q.paraSent||{}), [slot]:{draft:append?((q.paraSent||{})[slot]||{}).draft||null:d.id, text:pkNorm(now), at:Date.now(), by:TG_ME}};
    const x=(q.drafts||[]).find(z=>z.id===d.id); if(x){ x.para=slot; x.addedAt=Date.now(); x.addedBy=TG_ME;
      if(append){ x.findings=(d.findings||x.findings||[]).map(f=>opt.ids.includes(f.id)?{...f, added:Date.now()}:f); x.html=pkFindingsHtml(x.findings); } else x.html=d.html; }
    n = (pkParaList(q).find(z=>z.id===slot)||{}).n;
    q.history=[...(q.history||[]), {at:Date.now(), who:TG_ME, what:append?'Added '+opt.ids.length+' key finding'+(opt.ids.length===1?'':'s')+' to Summary paragraph '+n:'Sent a Donovan draft to Summary paragraph '+n}];
  });
  flash && flash(append ? opt.ids.length+' finding'+(opt.ids.length===1?'':'s')+' added to paragraph '+n : 'Paragraph '+n+' updated in the Summary');
  window.__pkJustAdded = {rep:'summary', draft:stamp};
  window.dispatchEvent(new CustomEvent('pk:added',{detail:{rep:'summary', draft:stamp}}));
}
// ---------- D-104: Key findings as cards, each tied to the passage it came from ----------
// the passage a file is about: its key line, in English where there is a translation
function pkKeyPassage(x){
  const lens = x.r.lang ? 'machine' : 'original', d = pkDoc(x.r, lens);
  let text = '', cite = '';
  if(d.kind==='pages'){ const b=d.blocks[0]; text=b.paras[1]; cite=b.cite; }
  else if(d.kind==='email'){ text=d.blocks[0].paras[0]; cite=d.blocks[0].cite; }
  else if(d.kind==='transcript'){ const b = x.r.pk ? d.blocks[0] : d.blocks[1]; text=b.txt; cite=b.cite; }
  else { text=d.blocks[0].paras[0]; cite=d.blocks[0].cite; }
  text = (text||'').trim();
  const m = text.match(/^.{20,}?[.!?](?=\s|$)/);   // the first full sentence, so the highlight stays short
  return {quote: m ? m[0] : text, cite, lens};
}
function pkFindingHead(t){
  return /€|\$|£|payment|transfer|virement|wire|invoice|factur/i.test(t) ? 'Money movement'
    : /pric|%|discount|rate/i.test(t) ? 'Pricing change'
    : /clause|contract|terminat|arbitra|agreement|sign/i.test(t) ? 'Contract terms'
    : /date|deadline|friday|monday|due|schedul|by \d/i.test(t) ? 'Timing'
    : /owner|beneficiar|director|account holder/i.test(t) ? 'Ownership' : 'Noted in the file';
}
function pkMakeFindings(xs){
  return xs.slice(0,5).map((x,i)=>{ const k=pkKeyPassage(x);
    return {id:'fd'+i+Date.now().toString(36), head:pkFindingHead(k.quote), text:k.quote, fileId:x.f.id, file:x.f.title, cite:k.cite, quote:k.quote, lens:k.lens, on:true}; });
}
const pkFindingsHtml = list=>list.map(f=>'<p><b>'+pkH(f.head)+'.</b> '+pkH(f.text)+'</p>').join('');
// show a finding's passage in the center: switch file and version, scroll to it and fill it yellow
function pkShowFinding(f){
  const v = f ? {fileId:f.fileId, lens:f.lens, quote:f.quote, key:'find:'+f.id} : null;
  window.__pkHot = v;
  if(v) window.dispatchEvent(new CustomEvent('pk:showquote',{detail:v}));
  window.dispatchEvent(new CustomEvent('pk:hoverquote',{detail:v}));
}
// editable text that React sets once per version, so typing never loses the caret
function PkEditSpan({value, rev, className, label, onInput}){
  const r = React.useRef(null);
  React.useEffect(()=>{ if(r.current) r.current.textContent = value||''; },[rev]);
  return <span ref={r} className={className} contentEditable spellCheck={false} suppressContentEditableWarning role="textbox" aria-label={label} onInput={onInput}/>;
}
function PkFindings({d, root, hot, setHot, onInput}){
  const list = d.findings||[];
  const on = list.filter(f=>f.on!==false).length;
  return (
    <div ref={root} className="pk-findings">
      <label className="pk-findings__all"><input type="checkbox" checked={on===list.length} ref={el=>{ if(el) el.indeterminate = on>0 && on<list.length; }}
        onChange={e=>onInput(list.map(f=>({...f, on:e.target.checked})))}/>Select all <span className="muted">({on} of {list.length})</span></label>
      {list.map((f,i)=>(
        <div key={f.id} data-fid={f.id} className={'pk-finding'+(hot===f.id?' is-on':'')+(f.on===false?' is-off':'')}
          onClick={e=>{ if(e.target.closest('input')) return; setHot(f.id); pkShowFinding(f); }}>
          <input type="checkbox" className="pk-finding__check" checked={f.on!==false} aria-label={'Include '+f.head}
            onChange={e=>onInput(list.map(z=>z.id===f.id?{...z, on:e.target.checked}:z))}/>
          <div style={{flex:1,minWidth:0}}>
            <div className="pk-finding__text"><PkEditSpan className="pk-finding__head" value={f.head} rev={d.rev} label={'Finding '+(i+1)+' heading'} onInput={()=>onInput()}/>
              {' '}<PkEditSpan className="pk-finding__body" value={f.text} rev={d.rev} label={'Finding '+(i+1)} onInput={()=>onInput()}/></div>
            <button type="button" className="pk-finding__src" title={'Show this passage in '+f.file} onClick={e=>{ e.stopPropagation(); setHot(f.id); pkShowFinding(f); }}>
              <Icon name="file" size={12} style={{flex:'none'}}/><span>{f.file}</span><span className="pk-finding__cite">· <span className="fuid">{fileUid(f.file)}</span> · {f.cite}</span>
              {f.added && <span className="pk-draft__live"><Icon name="check" size={11}/>Added</span>}</button>
          </div>
        </div>))}
    </div>
  );
}
function PkDraftCard({p, d, v, paras, files, open, setOpen, onSend, flash}){
  const ed = React.useRef(null), t = React.useRef(null);
  const cfg = usePkRules();
  const [issues,setIssues] = React.useState([]);
  const [showIssues,setShowIssues] = React.useState(false);
  const busy = d.status==='generating';
  const isF = d.fmt==='findings' && !!d.findings;   // D-104
  const [hot,setHot] = React.useState(null);
  React.useEffect(()=>{ if(!hot) return; const off=e=>{ if(!e.target.closest('.pk-finding') && !e.target.closest('.pk-text, .pk-doc')){ setHot(null); pkShowFinding(null); } };
    document.addEventListener('mousedown',off); return ()=>document.removeEventListener('mousedown',off); },[hot]);
  function scan(){ if(!ed.current){ delete pkDraftIssues[d.id]; pkPaintDrafts(); setIssues([]); return; }
    const l = pkFindIssues(ed.current, cfg, d.dismissed||[]); pkDraftIssues[d.id]=l; pkPaintDrafts(); setIssues(l); }
  React.useEffect(()=>{ if(ed.current && !busy && !isF) ed.current.innerHTML = d.html||''; setTimeout(scan,0); },[open, busy, d.rev||0]);
  React.useEffect(()=>{ scan(); },[cfg, (d.dismissed||[]).length]);
  React.useEffect(()=>()=>{ delete pkDraftIssues[d.id]; pkPaintDrafts(); clearTimeout(t.current); },[]);
  // findings: read headings and text back from the cards (checkbox changes pass the new list)
  function readFindings(next){ const list = next || (d.findings||[]);
    return list.map(f=>{ const el = ed.current && ed.current.querySelector('[data-fid="'+f.id+'"]'); if(!el) return f;
      return {...f, head:(el.querySelector('.pk-finding__head').textContent||'').trim(), text:(el.querySelector('.pk-finding__body').textContent||'').trim()}; }); }
  function inputF(next){ clearTimeout(t.current); const list = readFindings(next);
    if(next) pkDraftUpdate(p.id, d.id, z=>{ z.findings=list; z.html=pkFindingsHtml(list); });
    else t.current = setTimeout(()=>pkDraftUpdate(p.id, d.id, z=>{ z.findings=list; z.html=pkFindingsHtml(list); z.editedAt=Date.now(); }), 600);
    scan(); }
  function input(){ if(isF) return inputF(); clearTimeout(t.current); const html = ed.current.innerHTML;
    t.current = setTimeout(()=>pkDraftUpdate(p.id, d.id, z=>{ z.html=html; z.editedAt=Date.now(); }), 600); scan(); }
  const cmd = c=>e=>{ e.preventDefault(); document.execCommand(c); input(); };
  function regen(how){
    pkDraftUpdate(p.id, d.id, z=>{ z.status='generating'; });
    const xs = (files||[]).filter(y=>(d.fileIds||[]).includes(y.f.id));
    setTimeout(()=>pkDraftUpdate(p.id, d.id, z=>{ z.status='ready'; z.rev=(z.rev||0)+1; z.dismissed=[];
      if(z.fmt==='findings' && z.findings){   // D-104: refine each finding's text; regenerate rebuilds them from the files
        z.findings = how ? readFindings().map(f=>{ const box=document.createElement('div'); box.innerHTML=pkRefineHtml('<p>'+pkH(f.text)+'</p>', how); return {...f, text:box.textContent.trim()}; })
          : pkMakeFindings(xs.length ? xs : files||[]);
        z.html = pkFindingsHtml(z.findings); return; }
      z.html = how ? pkRefineHtml(z.html, how) : pkDraftHtml(z.fmt, z.objective, z.names||[]); }), 1100);
  }
  function copy(){ const txt = ed.current ? ed.current.innerText : ''; try{ navigator.clipboard.writeText(txt); }catch(e){} flash && flash('Draft copied'); }
  function accept(list){ [...list].sort((a,b)=> a.node===b.node ? b.start-a.start : 0).forEach(i=>{
      if(!i.node.isConnected || i.node.data.slice(i.start,i.end)!==i.text) return;
      i.node.data = i.node.data.slice(0,i.start)+(i.sugg||'')+i.node.data.slice(i.end); }); input(); }
  function dismiss(list){ pkDraftUpdate(p.id, d.id, z=>{ z.dismissed=[...(z.dismissed||[]), ...list.map(i=>i.key)]; }); }
  const cls = pkPkgClass(p), f = pkFmt(d.fmt);
  const slot = paras.find(z=>z.id===d.para) || {n:'?', inSummary:false};
  const sent = (p.paraSent||{})[d.para];
  const live = slot.inSummary && sent && sent.draft===d.id;   // this version is the one in the Summary
  const target = d.para, tgtSlot = paras.find(z=>z.id===target);
  const isLive = live;
  function send(target){ if(!ed.current) return; clearTimeout(t.current);
    if(isF){ const list=readFindings(), pickd=list.filter(f=>f.on!==false); if(!pickd.length) return;
      pkDraftUpdate(p.id, d.id, z=>{ z.findings=list; z.html=pkFindingsHtml(list); });
      onSend({...d, findings:list, html:pkFindingsHtml(pickd)}, target, {append:true, ids:pickd.map(f=>f.id)}); return; }
    const html=ed.current.innerHTML;
    pkDraftUpdate(p.id, d.id, z=>{ z.html=html; }); onSend({...d, html}, target); }
  const fOn = isF ? (d.findings||[]).filter(f=>f.on!==false).length : 0, fAll = isF ? (d.findings||[]).length : 0;
  return (
    <article className={'pk-draft'+(open?' is-open':'')} aria-label={'Version '+v+', '+f.label}>
      <button type="button" className="pk-draft__head" aria-expanded={open} onClick={()=>setOpen(!open)}>
        <span style={{flex:1,minWidth:0}}>
          <span className="pk-draft__fmt">v{v} · {f.label}<span className={'pk-draft__cls pk-clsbar--'+pkClsRank(cls)}>{cls}</span>
            {live && <span className="pk-draft__live"><Icon name="check" size={12}/>In Summary</span>}</span>
          <span className="pk-draft__obj">{d.objective}</span>
          <span className="pk-draft__by">{d.by===TG_ME?'You':pkName(d.by)} · {tgAgo(d.at)} · {(d.names||[]).length} file{(d.names||[]).length===1?'':'s'}</span>
        </span>
        <Icon name={open?'chevron_up':'chevron_down'} size={15} style={{flex:'none',color:'var(--muted-foreground)'}}/>
      </button>
      {open && (busy
        ? <div role="status" aria-label="Donovan is writing" style={{padding:'var(--space-3)'}}><SkeletonText lines={d.fmt==='detailed'||d.fmt==='exec'?6:4}/></div>
        : <>
          {isF ? <PkFindings d={d} root={ed} hot={hot} setHot={setHot} onInput={inputF}/> :
          <div className="pk-editor pk-draft__editor">
            <div className="pk-editor__bar" role="toolbar" aria-label="Draft formatting">
              {[['bold','B','Bold',{fontWeight:700}],['italic','I','Italic',{fontStyle:'italic'}],['insertUnorderedList','•','Bulleted list',{}],['insertOrderedList','1.','Numbered list',{}]].map(([c,txt,label,st])=>(
                <button key={c} className="btn btn-ghost btn-icon btn-sm" aria-label={label} title={label} onMouseDown={cmd(c)} style={st}>{txt}</button>))}
            </div>
            <div ref={ed} className="pk-editor__body" contentEditable spellCheck={false} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={f.label+' draft'} onInput={input}/>
          </div>}
          {issues.length>0 && <div className="pk-draft__check">
            <button type="button" className="linkish" aria-expanded={showIssues} onClick={()=>setShowIssues(v=>!v)}>
              <span className="pk-legend pk-legend--sugg" aria-hidden="true"></span>{issues.length} writing suggestion{issues.length===1?'':'s'}</button>
            <span style={{flex:1}}></span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={()=>accept(issues)}><Icon name="check" size={13}/>Accept all</button>
          </div>}
          {showIssues && issues.map(i=>(
            <div key={i.key} className="pk-check-item">
              <span className={'pk-check-kind pk-check-kind--'+i.kind} aria-hidden="true"></span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>{i.title}</div>
                <div style={{fontSize:'var(--text-sm)'}}><s>{i.text.trim()}</s>{' → '}<b>{i.sugg ? i.sugg : 'remove'}</b></div>
                <div className="pk-check-actions">
                  <button className="btn btn-ghost btn-sm" onClick={()=>dismiss([i])}><Icon name="x" size={13}/>Dismiss</button>
                  <button className="btn btn-secondary btn-sm" onClick={()=>accept([i])}><Icon name="check" size={13}/>Accept</button>
                </div>
              </div>
            </div>))}
          <div className="pk-draft__refine" role="group" aria-label="Refine this draft">
            {PK_REFINE.filter(([id])=>!(isF && id==='longer')).map(([id,lb])=><button key={id} type="button" className="chip" onClick={()=>regen(id)}>{lb}</button>)}
          </div>
          <div className="pk-draft__actions">
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Regenerate" title="Regenerate with the same format and objective" onClick={()=>regen(null)}><Icon name="sync" size={15}/></button>
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Copy" title="Copy" onClick={copy}><Icon name="copy" size={15}/></button>
            <span style={{flex:1}}></span>
            {/* D-103: the paragraph is chosen in the form, so Send always goes to the draft's own paragraph */}
            {isF ? <button type="button" className="btn btn-primary" disabled={!fOn} onClick={()=>send(target)}
                title={tgtSlot && tgtSlot.inSummary ? 'Add the selected findings to the end of paragraph '+tgtSlot.n : 'Add the selected findings to the Summary as paragraph '+(tgtSlot?tgtSlot.n:'')}>
                <Icon name="arrow_right" size={15}/>{fOn===fAll ? 'Add all '+fAll : 'Add '+fOn+' of '+fAll} finding{fAll===1?'':'s'} to paragraph {tgtSlot?tgtSlot.n:''}</button> :
            <button type="button" className={'btn '+(isLive?'btn-secondary':'btn-primary')} disabled={isLive} onClick={()=>send(target)}
              title={isLive?'This version is already in paragraph '+slot.n:tgtSlot&&tgtSlot.inSummary?'Replace paragraph '+tgtSlot.n+' in the Summary':'Add it to the end of the Summary'}>
              {isLive ? <><Icon name="check" size={15}/>In Summary</> : <><Icon name="arrow_right" size={15}/>{tgtSlot && tgtSlot.inSummary ? 'Replace paragraph '+tgtSlot.n : 'Add paragraph '+(tgtSlot?tgtSlot.n:'')+' to Summary'}</>}</button>}

          </div>
        </>)}
    </article>
  );
}
function PkDrafting({p, files, focusId, flash}){
  const [pick,setPick] = React.useState(()=>files.map(y=>y.f.id));
  const [reading,setReading] = React.useState(false);
  const [fmt,setFmt] = React.useState('summary');
  const [obj,setObj] = React.useState('');
  const [slot,setSlot] = React.useState('new');            // D-101: the paragraph this draft is for
  const [confirm,setConfirm] = React.useState(null);       // {d, slot, n}: the slot was edited by hand in the Summary
  const [openIds,setOpenIds] = React.useState(()=>{ const ds=p.drafts||[]; return ds.length ? [ds[ds.length-1].id] : []; });
  const [openGroups,setOpenGroups] = React.useState(()=>{ const ds=p.drafts||[]; return ds.length && ds[ds.length-1].para ? [ds[ds.length-1].para] : []; });
  // D-100: the form and the drafts take turns; drafts show once there are any
  const [view,setView] = React.useState(()=>(p.drafts||[]).length ? 'drafts' : 'form');
  // D-101: every draft belongs to a paragraph. Drafts from before paragraphs each get one, in the order they were made
  React.useEffect(()=>{ if((p.drafts||[]).some(d=>!d.para)) pkUpdate(p.id, q=>{ (q.drafts||[]).forEach(d=>{ if(!d.para){ d.para=pkNewSlot()+d.id; q.paras=[...(q.paras||[]), d.para]; } }); }); },[p.id, (p.drafts||[]).length]);
  // D-104: key-findings drafts made before cards get their findings from the files they read
  React.useEffect(()=>{ const old=(p.drafts||[]).filter(d=>d.fmt==='findings' && d.status==='ready' && !d.findings); if(!old.length) return;
    pkUpdate(p.id, q=>{ (q.drafts||[]).forEach(d=>{ if(d.fmt==='findings' && d.status==='ready' && !d.findings){ const xs=files.filter(y=>(d.fileIds||[]).includes(y.f.id));
      d.findings=pkMakeFindings(xs.length?xs:files); d.html=pkFindingsHtml(d.findings); d.rev=(d.rev||0)+1; } }); }); },[p.id, (p.drafts||[]).length]);
  const paras = pkParaList(p);
  const nOf = id=>(paras.find(z=>z.id===id)||{}).n;
  function openForm(para){ const ds=(p.drafts||[]).filter(d=>!para || d.para===para); const d=ds[ds.length-1];
    if(d){ setFmt(d.fmt); setObj(d.objective); const ids=(d.fileIds||[]).filter(id=>files.some(y=>y.f.id===id)); setPick(ids.length?ids:files.map(y=>y.f.id)); }
    setSlot(para || (d && d.para) || 'new');
    setView('form'); setTimeout(()=>{ const t=document.getElementById('pk-dobj'); t && t.focus(); },60); }
  function clearForm(){ setFmt('summary'); setObj(''); setPick(files.map(y=>y.f.id)); setSlot('new'); }
  React.useEffect(()=>{ if(focusId){ setView('drafts'); setOpenIds(o=>o.includes(focusId)?o:[...o, focusId]);
    const d=(p.drafts||[]).find(z=>z.id===focusId); if(d && d.para) setOpenGroups(o=>o.includes(d.para)?o:[...o, d.para]);
    setTimeout(()=>{ const el=document.querySelector('[data-draft-card="'+focusId+'"]'); el && el.scrollIntoView({block:'start', behavior:'smooth'}); }, 80); } },[focusId]);
  const chosen = files.filter(y=>pick.includes(y.f.id));
  const drafts = p.drafts||[];
  // groups in paragraph order, versions newest first (v1 is the oldest)
  const groups = paras.map(z=>{ const all=drafts.filter(d=>d.para===z.id); return {...z, versions:all.map((d,i)=>({d, v:i+1})).reverse()}; }).filter(g=>g.versions.length);
  const starters = ['Summarize the money movements and who approved them','List the contract changes made before signature','Lay out the key dates in order'];
  function generate(e){ e && e.preventDefault(); const q=obj.trim(); if(!q || !chosen.length) return;
    const id = 'dr'+Date.now().toString(36), names = chosen.map(y=>y.f.title);
    const para = slot==='new' ? pkNewSlot() : slot;
    const n = slot==='new' ? paras.length+1 : nOf(slot);
    pkUpdate(p.id, x=>{ if(slot==='new') x.paras=[...(x.paras||[]), para];
      x.drafts=[...(x.drafts||[]), {id, para, fmt, objective:q, names, fileIds:pick, by:TG_ME, at:Date.now(), status:'generating', html:''}]; },
      'Drafted paragraph '+n+' ('+pkFmt(fmt).label.toLowerCase()+') with Donovan');
    setOpenIds(o=>[id, ...o]); setOpenGroups(o=>o.includes(para)?o:[...o, para]); setObj(''); setSlot(para); setView('drafts');
    setTimeout(()=>pkDraftUpdate(p.id, id, z=>{ z.status='ready'; z.rev=1;
      if(z.fmt==='findings'){ z.findings=pkMakeFindings(chosen); z.html=pkFindingsHtml(z.findings); } else z.html=pkDraftHtml(z.fmt, z.objective, z.names); }), 1400);
  }
  // send a version: a new paragraph gets a slot; a slot edited by hand in the Summary asks first
  function onSend(d, target, opt){
    if(opt && opt.append){ pkDraftToSlot(p.id, d, target, flash, opt); return; }   // D-104: findings add to the end of the paragraph; nothing is replaced
    if(target==='new'){ const id=pkNewSlot(); pkUpdate(p.id, q=>{ q.paras=[...(q.paras||[]), id]; }); setOpenGroups(o=>[...o, id]); pkDraftToSlot(p.id, d, id, flash); return; }
    if(pkSlotEdited(p, target)){ setConfirm({d, slot:target, n:nOf(target)}); return; }
    if(target!==d.para) setOpenGroups(o=>o.includes(target)?o:[...o, target]);
    pkDraftToSlot(p.id, d, target, flash);
  }
  const slotOpts = [...paras.map(z=>{ const txt=pkNorm(pkSlotHtml(p, z.id));
      return {value:z.id, label:'Paragraph '+z.n, sub:z.inSummary ? (txt.slice(0,60)+(txt.length>60?'…':'')) : 'Not in the Summary yet'}; }),
    {value:'new', label:'New paragraph ('+(paras.length+1)+')', sub:'Added at the end of the Summary when you send it'}];
  return (
    <div style={{flex:1,overflowY:'auto',minHeight:0}}>
      {view==='form' && <form onSubmit={generate} className="pk-dform" aria-label="Draft with Donovan">
        <div>
          <button type="button" className="pk-reading" aria-expanded={reading} onClick={()=>setReading(o=>!o)} title="Files Donovan will read">
            <Icon name="eye" size={13} style={{flex:'none'}}/>
            <span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>Reading: <b>{chosen.length===files.length ? 'all '+files.length+' files' : chosen.length+' of '+files.length+' files'}</b></span>
            <Icon name="chevron_down" size={13} style={{flex:'none',transform:reading?'rotate(180deg)':'none',transition:'transform .15s'}}/></button>
          {reading && <fieldset className="pk-dform__files"><legend className="sr-only">Files to read</legend>
            {files.map(y=><label key={y.f.id} className="pk-dform__file"><input type="checkbox" checked={pick.includes(y.f.id)}
              onChange={e=>setPick(o=>e.target.checked?[...o, y.f.id]:o.filter(z=>z!==y.f.id))}/><span>{y.f.title}</span></label>)}
            {!chosen.length && <div role="alert" style={{fontSize:'var(--text-xs)',color:'var(--destructive-hover)'}}>Choose at least one file.</div>}
          </fieldset>}
        </div>
        <div>
          <div id="pk-dfmt-l" className="field-label">Format</div>
          <ListSelect id="pk-dfmt" value={fmt} onChange={setFmt} label="Format" search={false} minWidth={280} describedBy="pk-dfmt-l"
            options={PK_DRAFT_FMTS.map(f=>({value:f.id, label:f.label, sub:f.desc}))}/>
        </div>
        <div>
          <div id="pk-dpara-l" className="field-label">Paragraph</div>
          <ListSelect id="pk-dpara" value={slot} onChange={setSlot} label="Paragraph" search={false} minWidth={280} describedBy="pk-dpara-l" options={slotOpts}/>
        </div>
        <div>
          <label htmlFor="pk-dobj" className="field-label">What should Donovan write?</label>
          <textarea id="pk-dobj" className="tr-input tr-input--area" rows={3} value={obj} onChange={e=>setObj(e.target.value)}
            placeholder="A question or objective, e.g. Who moved money to Cyprus and when?"
            onKeyDown={e=>{ if(e.key==='Enter' && (e.metaKey||e.ctrlKey)) generate(e); }}/>
          {!obj.trim() && <div className="pk-dform__starters" aria-label="Starter prompts">
            {starters.map(q=><button key={q} type="button" className="pk-sugg" onClick={()=>setObj(q)}>{q}</button>)}</div>}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
          {(obj.trim() || fmt!=='summary' || slot!=='new' || chosen.length!==files.length) && <button type="button" className="btn btn-ghost btn-sm" onClick={clearForm}>Clear</button>}
          <span style={{flex:1}}></span>
          {drafts.length>0 && <button type="button" className="btn btn-secondary" onClick={()=>setView('drafts')}>Cancel</button>}
          <button type="submit" className="btn btn-primary" disabled={!obj.trim() || !chosen.length}><Icon name="sparkle" size={15}/>Generate</button>
        </div>
      </form>}
      {view==='drafts' && drafts.length>0 && <div className="pk-dbar">
        <div style={{flex:1,minWidth:0}}>
          <div className="eyebrow">Drafts · {groups.length} paragraph{groups.length===1?'':'s'}</div>
          <div className="muted" style={{fontSize:'var(--text-xs)'}}>{drafts.length} version{drafts.length===1?'':'s'} in all</div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={()=>openForm(null)} title="Change the paragraph, format, objective or files and draft again"><Icon name="pen" size={14}/>Edit</button>
      </div>}
      {view==='drafts' && <div style={{padding:'var(--space-3) var(--space-3-5) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {groups.map(g=>{ const open=openGroups.includes(g.id); const sent=(p.paraSent||{})[g.id]; const liveV=g.inSummary && sent ? (g.versions.find(x=>x.d.id===sent.draft)||{}).v : null;
          return (
          <section key={g.id} className={'pk-dgroup'+(open?' is-open':'')} aria-label={'Paragraph '+g.n}>
            <div className="pk-dgroup__head">
              <button type="button" className="pk-dgroup__toggle" aria-expanded={open} onClick={()=>setOpenGroups(o=>open?o.filter(z=>z!==g.id):[...o, g.id])}>
                <Icon name={open?'chevron_down':'chevron_right'} size={15} style={{flex:'none',color:'var(--muted-foreground)'}}/>
                <span style={{flex:1,minWidth:0}}>
                  <span className="pk-dgroup__title">Paragraph {g.n}</span>
                  <span className="pk-dgroup__meta">{g.versions.length} version{g.versions.length===1?'':'s'} · {liveV ? 'v'+liveV+' in Summary'+(pkSlotEdited(p, g.id)?' (edited there)':'') : g.inSummary ? 'In Summary' : 'Not in Summary'}</span>
                </span>
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={()=>openForm(g.id)} title={'Draft another version of paragraph '+g.n}><Icon name="pen" size={14}/>Draft again</button>
            </div>
            {open && <div className="pk-dgroup__body">
              {g.versions.map(({d,v})=><div key={d.id} data-draft-card={d.id}><PkDraftCard p={p} d={d} v={v} paras={paras} files={files} flash={flash} onSend={onSend} open={openIds.includes(d.id)}
                setOpen={x=>setOpenIds(o=>x?[...o, d.id]:o.filter(z=>z!==d.id))}/></div>)}
            </div>}
          </section>); })}
      </div>}
      {view==='form' && !drafts.length && <div className="muted" style={{padding:'var(--space-3) var(--space-3-5)',fontSize:'var(--text-sm)',lineHeight:1.45}}>Choose a paragraph and format, say what you need, and Donovan writes a draft from the files. Edit it here, then send it to its paragraph in the Summary. Collaborators see the same drafts.</div>}
      {confirm && <Dialog onClose={()=>setConfirm(null)} size="sm" labelledBy="pk-replace-title">
        <div className="dlg-head"><div><div id="pk-replace-title" className="dlg-title">Replace paragraph {confirm.n}?</div></div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setConfirm(null)}><Icon name="x" size={17}/></button></div>
        <div style={{padding:'var(--space-4) var(--space-5)',fontSize:'var(--text-sm)',lineHeight:1.55}}>
          Paragraph {confirm.n} was edited in the Summary after a draft was sent to it. Sending this version replaces those edits.</div>
        <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setConfirm(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>{ const c=confirm; setConfirm(null); pkDraftToSlot(p.id, c.d, c.slot, flash); }}><Icon name="arrow_right" size={15}/>Replace paragraph {confirm.n}</button></div>
      </Dialog>}
    </div>
  );
}

// ---------- Ask Donovan on a package: Chat · Drafting · History ----------
function pkAnswer(files, q){
  const t = q.toLowerCase(), names = files.map(y=>y.f.title);
  if(/date|deadline|when/.test(t)) return 'Finance Report 2024 Q3.pdf says payment is due within 30 days (p. 2), and Facture — virement trimestriel.eml schedules a transfer for Friday (p. 1).';
  if(/summar|draft/.test(t)) return 'Across '+names.length+' files: pricing was revised before signature, the signed copy sits in one repository, and an early-termination clause was added late. Sources: '+names.slice(0,2).join(', ')+'.';
  if(/main|point|key/.test(t)) return 'Three points stand out: the 12% pricing adjustment ('+(names[1]||names[0])+'), €142,500 routed outside approval, and the late early-termination clause ('+names[0]+', p. 3).';
  return 'I read all '+names.length+' files in this package. The closest match is in '+names[0]+' (p. 1). Ask about a person, a date or an amount to narrow it down.';
}
function PkDonovan({pkgId, flash}){
  const s = useTriage();
  const p = s.packages.find(x=>x.id===pkgId);
  const [tab,setTab] = React.useState('chat');
  const [reading,setReading] = React.useState(false);
  const [draft,setDraft] = React.useState('');
  const [typing,setTyping] = React.useState(false);
  const [past,setPast] = React.useState(null);
  const [focusDraft,setFocusDraft] = React.useState(null);
  const listRef = React.useRef(null), inputRef = React.useRef(null);
  React.useEffect(()=>{ const el=listRef.current; if(el) el.scrollTop=el.scrollHeight; },[p && (p.chat||[]).length, typing, tab]);
  // text selected in the file arrives here, cited, ready for a question (D-069)
  React.useEffect(()=>{ const take=()=>{ const q=window.__pkAskPending; if(!q) return; window.__pkAskPending=null;
      setTab('chat'); setPast(null); setDraft('“'+q.quote+'” ('+q.file+', '+q.cite+(q.version?', '+q.version:'')+')\n\n');
      setTimeout(()=>{ const t=inputRef.current; if(t){ t.focus(); t.setSelectionRange(t.value.length,t.value.length); } },60); };
    take(); window.addEventListener('pk:ask',take); return ()=>window.removeEventListener('pk:ask',take); },[]);
  if(!p || !p.reports) return <div style={{padding:'var(--space-4)'}}><Spinner size={14}/></div>;
  const files = pkFiles(s, p);
  const chat = p.chat||[];
  const released = p.status==='released';   // D-099: Drafting is hidden once the package is released
  if(released && tab==='drafting') setTimeout(()=>setTab('chat'),0);
  const say = flash || window.__flash;
  function ask(text){ const q=(text||'').trim(); if(!q) return; setDraft('');
    tgSet(st=>{ const x=st.packages.find(y=>y.id===pkgId); x.chat=[...(x.chat||[]), {who:TG_ME, txt:q, at:Date.now()}]; return st; });
    setTyping(true);
    setTimeout(()=>{ setTyping(false); tgSet(st=>{ const x=st.packages.find(y=>y.id===pkgId); x.chat=[...(x.chat||[]), {who:'ai', txt:pkAnswer(files,q), at:Date.now()}]; return st; }); }, 700); }
  const sugg = ['What are the main points across these files?','Which file mentions deadlines or dates?','Draft a short summary from these files'];
  const bubble = (m,i)=> m.who==='ai'
    ? <div key={i} className="pk-msg pk-msg--ai">{m.txt}</div>
    : <div key={i} style={{alignSelf:'flex-end',maxWidth:'88%',display:'flex',flexDirection:'column',alignItems:'flex-end',gap:'var(--space-1)'}}>
        <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}><Avatar id={m.who} size={18} ring={false}/>{m.who===TG_ME?'You':pkName(m.who)} · {tgAgo(m.at)}</span>
        <div className="pk-msg pk-msg--me">{m.txt}</div></div>;
  return (
    <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column'}}>
      <div className="seg-host" style={{flex:'none',padding:'0 var(--space-3)',borderBottom:'1px solid var(--border)'}}>
        <SegControl variant="underline" tabs fill label="Ask Donovan" value={tab} onChange={v=>{ setTab(v); setPast(null); }}
          options={[['chat','Chat'],...(released?[]:[['drafting','Drafting']]),['history','History']]}/>
      </div>
      {tab==='chat' && <>
        {/* D-077: the same "Looking at" chip Ask Donovan shows on other pages, here it opens the file list */}
        <div style={{padding:'var(--space-2-5) var(--space-3-5) 0'}}>
          <button className="pk-reading" aria-expanded={reading} onClick={()=>setReading(o=>!o)} title="Files Donovan is reading">
            <Icon name="eye" size={13} style={{flex:'none'}}/>
            <span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>Reading: <b>{files.length} file{files.length===1?'':'s'} in this package</b></span>
            <Icon name="chevron_down" size={13} style={{flex:'none',transform:reading?'rotate(180deg)':'none',transition:'transform .15s'}}/></button>
          {reading && <ul style={{listStyle:'none',margin:'var(--space-2) 0 0',padding:'var(--space-2-5) var(--space-3)',border:'1px solid var(--border)',borderRadius:10,background:'var(--background)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
            {files.map(y=><li key={y.f.id} style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',display:'flex',gap:'var(--space-2)',alignItems:'center'}}><Icon name="file" size={13}/>{y.f.title}</li>)}</ul>}
        </div>
        <div ref={listRef} role="log" aria-live="polite" style={{flex:1,overflowY:'auto',padding:'var(--space-4) var(--space-3-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
          <div>
            <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)'}}>Ask about the files in this package</div>
            <div className="muted" style={{fontSize:'var(--text-sm)',lineHeight:1.45,marginTop:'var(--space-1)'}}>Answers cite the file and page. You and your collaborators see the same chat.</div>
          </div>
          {chat.map(bubble)}
          {typing && <div role="status" className="muted" style={{fontSize:'var(--text-xs)',display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Spinner size={12}/>Donovan is reading the files…</div>}
          {!typing && <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
            {sugg.map(q=><button key={q} className="pk-sugg" onClick={()=>ask(q)}>{q}</button>)}</div>}
        </div>
        <form onSubmit={e=>{ e.preventDefault(); ask(draft); }} style={{padding:'var(--space-3)',borderTop:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          <label htmlFor="pk-ask" className="sr-only">Ask about these files</label>
          <textarea id="pk-ask" ref={inputRef} className="tr-input tr-input--area" rows={draft.length>80?4:2} placeholder="Ask about these files" value={draft} onChange={e=>setDraft(e.target.value)}
            onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); ask(draft); } }}/>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
            <span className="muted" style={{flex:1,fontSize:'var(--text-xs)'}}>Enter to send · Shift+Enter for a new line</span>
            <button type="submit" className="btn btn-primary" disabled={!draft.trim()}><Icon name="send" size={15}/>Send</button>
          </div>
        </form>
      </>}
      {tab==='drafting' && !released && <PkDrafting p={p} files={files} focusId={focusDraft} flash={say}/>}
      {tab==='history' && (past
        ? <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-3)',borderBottom:'1px solid var(--border)'}}>
              <button className="btn btn-ghost btn-icon" aria-label="Back to history" onClick={()=>setPast(null)}><Icon name="chevron_left" size={16}/></button>
              <div style={{minWidth:0}}><div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{past.title}</div><div className="muted" style={{fontSize:'var(--text-xs)'}}>{pkDate(past.at)} · read-only</div></div>
            </div>
            <div style={{flex:1,overflowY:'auto',padding:'var(--space-4) var(--space-3-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>{past.msgs.map(bubble)}</div>
          </div>
        : <div style={{flex:1,overflowY:'auto',padding:'var(--space-3)'}}>
            {/* D-099: drafts are listed here too; opening one jumps to it in Drafting */}
            {[...(p.drafts||[])].reverse().map(d=>(
              <button key={d.id} className="pk-histrow" onClick={()=>{ if(released) return; setFocusDraft(null); setTimeout(()=>setFocusDraft(d.id),0); setTab('drafting'); }} disabled={released}>
                <Icon name="pen" size={15} style={{color:'var(--secondary-foreground)',flex:'none',marginTop:'var(--space-0-5)'}}/>
                <span style={{flex:1,minWidth:0}}><span style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>Draft · Paragraph {(pkParaList(p).find(z=>z.id===d.para)||{}).n||'—'} · {pkFmt(d.fmt).label}</span>
                  <span className="muted" style={{display:'block',fontSize:'var(--text-xs)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{d.objective}</span>
                  <span className="muted" style={{fontSize:'var(--text-xs)'}}>{pkName(d.by)} · {pkDate(d.at)}{(p.paraSent||{})[d.para] && (p.paraSent||{})[d.para].draft===d.id?' · in Summary':''}</span></span>
                {!released && <Icon name="chevron_right" size={15} style={{color:'var(--muted-foreground)',flex:'none'}}/>}
              </button>))}
            {(p.chats||[]).length ? (p.chats||[]).map(c=>(
              <button key={c.id} className="pk-histrow" onClick={()=>setPast(c)}>
                <Icon name={c.title.startsWith('Draft')?'pen':'comment'} size={15} style={{color:'var(--secondary-foreground)',flex:'none',marginTop:'var(--space-0-5)'}}/>
                <span style={{flex:1,minWidth:0}}><span style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{c.title}</span>
                  <span className="muted" style={{fontSize:'var(--text-xs)'}}>{pkName(c.who)} · {pkDate(c.at)} · {c.msgs.length} messages</span></span>
                <Icon name="chevron_right" size={15} style={{color:'var(--muted-foreground)',flex:'none'}}/>
              </button>)) : !(p.drafts||[]).length && <EmptyState icon="history" title="No past chats yet">Earlier chats and drafts on this package show here.</EmptyState>}
          </div>)}
    </div>
  );
}

Object.assign(window, { TgPackageViewer, PkDonovan, pkEnsure, PK_DRAFT_FMTS });
