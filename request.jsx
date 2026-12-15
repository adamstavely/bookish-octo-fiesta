// request.jsx — a request you made, from the requester's side (D-056)
// Row click (dashboard Requests Queue, My requests) → RequestDrawer: stage tracker, details, your notes, actions.
// ⋮ on the row → the same actions as shortcuts. "Open full request" / "Open translation" → RequestPage: request on the left, file on the right.
// Language requests live in the translation store (trLoad); other request types (REQUESTS, MYREQ_HISTORY) keep notes and
// cancellation in a small local store so the flow works for every row.

const REQ_LOCAL_KEY = 'imin_req_local_v1';
const REQ_REOPEN_DAYS = 7;
function reqLocalLoad(){ try{ return JSON.parse(localStorage.getItem(REQ_LOCAL_KEY)) || {}; }catch(e){ return {}; } }
function reqLocalSet(id, fn){ const all = reqLocalLoad(); all[id] = fn(all[id] || {notes:[], history:[]}); try{ localStorage.setItem(REQ_LOCAL_KEY, JSON.stringify(all)); }catch(e){}
  window.dispatchEvent(new Event('req:change')); }
function useReqLocal(){ const [v,setV] = React.useState(reqLocalLoad);
  React.useEffect(()=>{ const h=()=>setV(reqLocalLoad()); window.addEventListener('req:change',h); return ()=>window.removeEventListener('req:change',h); },[]); return v; }

const REQ_TONE = {
  neutral:{color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  work:{color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  done:{color:'var(--success-foreground)', tint:'var(--success-subtle)'},
  bad:{color:'var(--destructive-hover)', tint:'var(--destructive-subtle)'},
};
const reqFmtDate = t=> t ? new Date(t).toLocaleDateString('en-US',{weekday:'short', month:'short', day:'numeric'}) : '—';
const reqWhen = t=> !t ? '' : (Date.now()-t < 60e3 ? 'Just now' : Date.now()-t < 3600e3 ? Math.round((Date.now()-t)/60e3)+'m ago'
  : Date.now()-t < 86400e3 ? Math.round((Date.now()-t)/3600e3)+'h ago' : reqFmtDate(t));
const REQ_STATIC_STATUS = {Submitted:'neutral', 'In Review':'work', Approved:'done', Completed:'done', Rejected:'bad'};

// one shape for every request the requester can open
function reqModel(id, trList, local){
  const r = (trList||[]).find(x=>x.id===id);
  if(r){
    const rt = r.rtype || 'translation';
    const v = typeof leView==='function' && typeof leFromTr==='function' ? leView(leFromTr(r)) : {tasks:[], stage:'unassigned', owners:[]};
    const steps = rt==='interpretation' ? ['Submitted','Interpreter assigned','Session','Notes delivered']
      : rt==='qc' ? ['Submitted','Assigned','QC','Formatting','Delivered']
      : ['Submitted','Assigned', rt==='transcription'?'Transcribing':'Translating','QC','Formatting','Delivered'];
    const assigned = v.tasks.some(t=>t.assignee || t.qc);
    let cur;
    if(v.stage==='complete') cur = steps.length;
    else if(!v.tasks.length || !assigned) cur = 1;
    else if(rt==='interpretation') cur = {scheduled:2, session:2, notes:3}[v.stage] || 2;
    else cur = steps.indexOf({translation:steps[2], qc:'QC', format:'Formatting'}[v.stage]||'Assigned');
    const cancelled = r.hold==='cancelled', onHold = r.hold==='on_hold';
    const owners = (v.owners||[]).map(o=>(typeof LE_TEAM_BY_ID!=='undefined' && LE_TEAM_BY_ID[o] ? LE_TEAM_BY_ID[o].name : o));
    const label = cancelled ? 'Cancelled' : onHold ? 'On hold' : cur>=steps.length ? (r.accepted?'Accepted':'Delivered') : cur===1 ? 'Submitted' : steps[cur];
    const tone = cancelled ? 'bad' : onHold || cur===1 ? 'neutral' : cur>=steps.length ? 'done' : 'work';
    return {id:r.id, lang:true, raw:r, title:r.title, typeLabel:(TR_TYPES[rt]||{}).label||'Language', rtype:rt,
      langLine:r.lang+' → '+(r.langTo||'English'), steps, cur, owners, split:v.tasks.length>1 ? v.tasks.map(t=>'Task '+t.n+' '+(leIn(t.stage, rt)||'').toLowerCase()).join(' · ') : null,
      assigned, label, tone, cancelled, onHold, delivered:cur>=steps.length && !cancelled, accepted:!!r.accepted, flag:r.flag,
      dueAt:r.dueAt || null, due:r.due, priority:r.priority, created:r.createdAt, notes:r.notes||[], history:r.history||[], heldAt:r.heldAt,
      details:[['Type', (TR_TYPES[rt]||{}).label], ['Language', r.lang+' → '+(r.langTo||'English')], ['Team', r.team], ['Knowledge', r.knowledge],
        ['Scope', r.scope ? ({gist:'Gist / Summary', partial:'Partial', full:'Full'}[r.scope])+(r.parts?' · '+r.parts:'') : null],
        ['Formatting', r.formatting ? ({none:'No formatting', exact:'Exact match'}[r.formatting]) : null],
        ['Original', r.file ? r.file.name : r.fileTitle || (r.text ? 'Text from '+(r.kind||'a record') : null)],
        ['Translation to check', r.mtFile ? r.mtFile.name : r.mtAuto ? 'Machine translation by IMIN' : r.mt ? 'Machine translation' : null],
        ['Instructions', r.note]].filter(x=>x[1])};
  }
  const s = [...(typeof REQUESTS!=='undefined'?REQUESTS:[]), ...(typeof MYREQ_HISTORY!=='undefined'?MYREQ_HISTORY:[])].find(x=>x.id===id);
  if(!s) return null;
  const l = (local||{})[id] || {notes:[], history:[]};
  const steps = ['Submitted','In review','Decision'];
  const final = ['Approved','Completed','Rejected'].includes(s.status);
  const cur = final ? 3 : s.status==='In Review' ? 1 : 1;
  const cancelled = !!l.cancelled;
  return {id:s.id, lang:false, raw:s, title:s.name, typeLabel:s.type, steps, cur, owners:s.reviewer && PEOPLE[s.reviewer] ? [PEOPLE[s.reviewer].name] : [],
    assigned:s.status!=='Submitted', label:cancelled?'Cancelled':s.status, tone:cancelled?'bad':REQ_STATIC_STATUS[s.status]||'neutral', cancelled, delivered:final && !cancelled,
    dueAt:null, due:s.due, created:null, notes:l.notes||[], history:l.history||[], heldAt:l.cancelledAt, local:true,
    details:[['Type', s.type], ['Submitted', s.submitted], ['Reviewer', s.reviewer && PEOPLE[s.reviewer] ? PEOPLE[s.reviewer].name : null]].filter(x=>x[1])};
}
function useReq(id){ const tr = typeof useTranslations!=='undefined' ? useTranslations() : []; const local = useReqLocal(); return id ? reqModel(id, tr, local) : null; }

// ---- requester notifications (D-064) ----
// One list for the bell, the "Updated" marker on request rows, and "What's new" in the request drawer.
// Written by the language team's side (leUpdate) for requests Tyler made; read state is per notification.
const REQ_NOTIF_KEY = 'imin_req_notifs_v1';
const REQ_NOTIF_KIND = {
  assigned:{icon:'user', pref:'req_assigned'}, delivered:{icon:'check_circle', pref:'req_delivered'},
  due:{icon:'calendar', pref:'req_due'}, hold:{icon:'clock', pref:'req_hold'},
};
function reqNotifSeed(){
  const now = Date.now(), H = 3600e3;
  return [
    {id:'rn-seed-1', reqId:'TR-1051', kind:'delivered', who:'The language team', verb:'delivered', title:'Email from Meridian accounts desk', tail:' · ready to review', t:now-20*H, read:false},
    {id:'rn-seed-2', reqId:'TR-1050', kind:'assigned', who:'Lucía F.', verb:'picked up', title:'Helios bank statement — March', t:now-3*H, read:false},
  ];
}
function reqNotifsLoad(){ try{ const s=JSON.parse(localStorage.getItem(REQ_NOTIF_KEY)||'null'); if(Array.isArray(s)) return s; }catch(e){} return reqNotifSeed(); }
function reqNotifsSave(list){ try{ localStorage.setItem(REQ_NOTIF_KEY, JSON.stringify(list.slice(0,50))); }catch(e){} try{ window.dispatchEvent(new CustomEvent('reqnotif:change')); }catch(e){} }
// add one, if Preferences → Notifications allows it in the app
function reqNotify(n){
  const p = window.IMIN_PREFS || {}, k = REQ_NOTIF_KIND[n.kind];
  if(p.chInApp===false || (k && p.ev && p.ev[k.pref] && p.ev[k.pref][0]===false)) return;
  reqNotifsSave([{id:'rn-'+Date.now()+'-'+Math.random().toString(36).slice(2,6), t:Date.now(), read:false, ...n}, ...reqNotifsLoad()]);
}
function reqNotifRead(reqId){ reqNotifsSave(reqNotifsLoad().map(n=>(!reqId || n.reqId===reqId) ? {...n, read:true} : n)); }
function useReqNotifs(){
  const [v,setV] = React.useState(reqNotifsLoad);
  React.useEffect(()=>{ const h=()=>setV(reqNotifsLoad()); window.addEventListener('reqnotif:change',h); window.addEventListener('storage',h);
    return ()=>{ window.removeEventListener('reqnotif:change',h); window.removeEventListener('storage',h); }; },[]);
  return v;
}
const reqNotifAgo = t=>{ const d=Date.now()-t; return d<60e3?'Just now':d<3600e3?Math.round(d/60e3)+'m ago':d<86400e3?Math.round(d/3600e3)+'h ago':Math.round(d/86400e3)+'d ago'; };
// the line a notification reads as: who · what · which request · detail
function ReqNotifText({n}){
  return <><b style={{color:'var(--foreground)',fontWeight:n.read?550:600}}>{n.who}</b> {n.verb} <b style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{n.title}</b>{n.tail||''}</>;
}
// "Updated" on a request row while it has unread notifications
function ReqUpdated({id, notifs}){
  return notifs.some(n=>n.reqId===id && !n.read) ? <StatusPill sm m={{label:'Updated', color:'var(--accent-hover)', tint:'var(--accent-subtle)'}}/> : null;
}

// ---- actions (both stores) ----
function reqLog(m, what){ return [...(m.history||[]), {t:Date.now(), who:'tyler', what}]; }
function reqPatch(m, patch){ if(m.lang) trUpdate(m.id, patch); else reqLocalSet(m.id, x=>({...x, ...patch})); }
function reqAddNote(m, text){ reqPatch(m, {notes:[...m.notes, {t:Date.now(), text}], history:reqLog(m, 'Added a note')}); }
function reqCancel(m, reason){ reqPatch(m, m.lang ? {hold:'cancelled', heldAt:Date.now(), holdReason:reason, history:reqLog(m, 'Cancelled · '+reason)}
  : {cancelled:true, cancelledAt:Date.now(), reason, history:reqLog(m, 'Cancelled · '+reason)}); }
function reqReopen(m){ reqPatch(m, m.lang ? {hold:null, heldAt:null, holdReason:null, history:reqLog(m, 'Reopened')} : {cancelled:false, cancelledAt:null, history:reqLog(m, 'Reopened')}); }
const reqCanReopen = m=> m.cancelled && m.heldAt && Date.now()-m.heldAt < REQ_REOPEN_DAYS*86400e3;
function reqSetDue(m, iso){
  const at = new Date(iso+'T17:00').getTime(); const pri = typeof trPriorityFor==='function' ? trPriorityFor(at) : m.priority;
  if(m.assigned){ reqPatch(m, {notes:[...m.notes, {t:Date.now(), text:'Asked to move the due date to '+reqFmtDate(at)+'.'}], history:reqLog(m, 'Asked to move the due date to '+reqFmtDate(at))}); return 'asked'; }
  reqPatch(m, {dueAt:at, due:reqFmtDate(at), priority:pri, history:reqLog(m, 'Due date changed to '+reqFmtDate(at))}); return 'changed';
}

// ---- pieces ----
function ReqStatus({m, sm}){ const t = REQ_TONE[m.tone]; return <StatusPill sm={sm} m={{label:m.label, color:t.color, tint:t.tint}}/>; }

function ReqTracker({m, horizontal, onCancel, onReopen}){
  const atRisk = !m.cancelled && !m.delivered && m.dueAt && m.dueAt-Date.now() < 86400e3;
  return (
    <div className={'rtrack'+(horizontal?' rtrack--h':'')}>
      <ol aria-label="Progress">
        {m.steps.map((s,i)=>{ const done = i<m.cur || m.delivered, now = i===m.cur && !m.cancelled && !m.delivered;
          return (
            <li key={s} className={'rtrack__step'+(done?' is-done':'')+(now?' is-now':'')} aria-current={now?'step':undefined}>
              <span className="rtrack__dot">{done ? <Icon name="check" size={12} sw={2.6}/> : null}</span>
              <span className="rtrack__text">
                <span className="rtrack__label">{s}</span>
                {now && i===1 && !m.cancelled && <span className="rtrack__sub">Waiting for {m.lang?'the language team':'a reviewer'} to pick it up</span>}
                {now && i>1 && m.owners.length>0 && <span className="rtrack__sub">{m.owners.join(', ')}</span>}
                {now && m.split && <span className="rtrack__sub">{m.split}</span>}
                {i===0 && m.created && <span className="rtrack__sub">{reqWhen(m.created)}</span>}
                {now && onCancel && <button className="btn btn-ghost rtrack__cancel" onClick={onCancel}><Icon name="x" size={14}/>Cancel request</button>}
              </span>
            </li>); })}
      </ol>
      {m.cancelled && <div className="rtrack__note rtrack__note--bad"><Icon name="x" size={14}/>Cancelled {m.heldAt?reqWhen(m.heldAt).toLowerCase():''}{m.raw.holdReason||m.raw.reason?' · '+(m.raw.holdReason||m.raw.reason):''}</div>}
      {m.cancelled && onReopen && reqCanReopen(m) && <button className="btn btn-ghost rtrack__cancel rtrack__reopen" onClick={onReopen}><Icon name="undo" size={14}/>Reopen request</button>}
      {m.onHold && <div className="rtrack__note"><Icon name="clock" size={14}/>On hold with the language team</div>}
      {atRisk && <div className="rtrack__note rtrack__note--warn"><Icon name="alert" size={14}/>Due {reqFmtDate(m.dueAt)} · still {m.label.toLowerCase()}</div>}
      {m.flag && !m.delivered && <div className="rtrack__note rtrack__note--warn"><Icon name="flag" size={14}/>You flagged an issue · back in QC</div>}
    </div>
  );
}

function ReqNotes({m, autoFocus}){
  const [text,setText] = React.useState('');
  const ref = React.useRef(null);
  React.useEffect(()=>{ if(autoFocus && ref.current) ref.current.focus(); },[autoFocus]);
  const locked = m.cancelled || (m.delivered && m.accepted);
  return (
    <div className="rnotes">
      {m.notes.length===0 ? <EmptyState size="sm" title="No notes yet. Add anything the team should know, such as context, names or a change in what you need."/> :
        <ul className="rnotes__list">{m.notes.slice().reverse().map((n,i)=><li key={i}><div className="rnotes__meta">You · {reqWhen(n.t)}</div><div>{n.text}</div></li>)}</ul>}
      {!locked && <div className="rnotes__add">
        <label htmlFor={'rn-'+m.id} className="sr-only">Add a note</label>
        <textarea id={'rn-'+m.id} ref={ref} rows={3} value={text} onChange={e=>setText(e.target.value)} className="tr-input tr-input--area" placeholder="Add a note for the team working on this"/>
        <button className="btn btn-secondary" disabled={!text.trim()} onClick={()=>{ reqAddNote(m, text.trim()); setText(''); window.__flash && window.__flash('Note added'); }}><Icon name="plus" size={15}/>Add note</button>
      </div>}
    </div>
  );
}

function ReqDue({m, onDone}){
  const [v,setV] = React.useState('');
  const t = new Date(); const min = t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
  return (
    <div className="rdue">
      <div className="field-label">{m.assigned?'Ask for a new due date':'New due date'}</div>
      <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}>
        <div style={{flex:1}}><DatePicker id={'rd-'+m.id} value={v} onChange={setV} min={min}/></div>
        <button className="btn btn-secondary" disabled={!v} onClick={()=>{ const r=reqSetDue(m, v); window.__flash && window.__flash(r==='asked'?'Sent to the language team to approve':'Due date changed'); onDone(); }}>
          <Icon name={m.assigned?'send':'save'} size={15}/>{m.assigned?'Send':'Save'}</button>
      </div>
      <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>{m.assigned?'Work has started, so the language team approves the change.':'The due date sets the priority.'}</div>
    </div>
  );
}

function ReqCancelDialog({m, onClose}){
  const [why,setWhy] = React.useState('');
  const [other,setOther] = React.useState('');
  const reasons = ['No longer needed','Sent the wrong file','Found another way','Other'];
  const reason = why==='Other' ? other.trim() : why;
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="rc-title">
      <div className="dlg-head"><div><div id="rc-title" className="dlg-title">Cancel this request?</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{m.title}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {m.assigned && <div className="tr-hint" role="note" style={{background:'var(--warning-subtle)',borderColor:'color-mix(in srgb, var(--warning-foreground) 25%, transparent)'}}>
          <Icon name="alert" size={16} style={{color:'var(--warning-foreground)',flex:'none',marginTop:1}}/>
          <div>{m.owners.length?m.owners.join(', ')+(m.owners.length>1?' are':' is'):'The team is'} already working on it. They’ll be told it’s cancelled.</div></div>}
        <div><div id="rc-why" className="field-label">Why are you cancelling?</div>
          <RadioCards labelledBy="rc-why" value={why} onChange={setWhy} columns={2} options={reasons.map(r=>({value:r, label:r}))}/></div>
        {why==='Other' && <div><label htmlFor="rc-other" className="field-label">Reason</label><input id="rc-other" autoFocus value={other} onChange={e=>setOther(e.target.value)} className="tr-input"/></div>}
        <div className="muted" style={{fontSize:'var(--text-xs)'}}>You can reopen it for {REQ_REOPEN_DAYS} days.</div>
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" disabled={!reason} onClick={()=>{ reqCancel(m, reason); window.__flash && window.__flash('Request cancelled · '+m.id); onClose(true); }}><Icon name="x" size={15}/>Cancel request</button></div>
    </Dialog>
  );
}

// ⋮ on a request row — the drawer's actions as shortcuts
function ReqRowMenu({m}){
  if(!m) return null;
  const open = f=>window.__openRequest && window.__openRequest(m.id, f);
  return <Menu label={'Options for '+m.id} width={220}
    trigger={({props})=><button {...props} onClick={e=>{ e.stopPropagation(); props.onClick && props.onClick(e); }} className="btn btn-ghost btn-icon btn-sm" aria-label={'More options for '+m.title}><Icon name="dots-vertical" size={16}/></button>}
    items={[
      {icon:'eye', label:'View request', onSelect:()=>open()},
      !m.cancelled && !m.accepted && {icon:'comment', label:'Add a note', onSelect:()=>open({focus:'note'})},
      m.lang && !m.cancelled && !m.delivered && {icon:'calendar', label:m.assigned?'Ask to change due date':'Change due date', onSelect:()=>open({focus:'due'})},
      {icon:'link', label:'Copy link', onSelect:()=>{ try{ navigator.clipboard.writeText(location.href.split('#')[0]+'#req-'+m.id); }catch(e){} window.__flash && window.__flash('Link copied · '+m.id); }},
      !m.cancelled && !m.delivered && 'sep',
      !m.cancelled && !m.delivered && {icon:'x', label:'Cancel request', danger:true, onSelect:()=>open({focus:'cancel'})},
    ].filter(Boolean)}/>;
}

// "Due" in the details list, with Edit beside it (D-056 follow-up)
function ReqDueRow({m, editing, setEditing}){
  const can = m.lang && !m.cancelled && !m.delivered;
  return <React.Fragment><dt>Due</dt><dd>
    <span className="rdue-row"><span>{m.dueAt?reqFmtDate(m.dueAt):m.due||'—'}</span>
      {can && !editing && <button className="btn btn-ghost rdue-row__edit" onClick={()=>setEditing(true)} aria-label={(m.assigned?'Ask to change':'Change')+' the due date'}><Icon name="pen" size={14}/>Edit</button>}</span>
    {editing && <div style={{marginTop:'var(--space-2)'}}><ReqDue m={m} onDone={()=>setEditing(false)}/></div>}
  </dd>{m.lang && m.priority && <><dt>Priority</dt><dd><TrPriority k={m.priority}/></dd></>}</React.Fragment>;
}

// ---------- the drawer ----------
function RequestDrawer({id, focus, onClose}){
  const m = useReq(id);
  // what changed since you last looked: kept for this visit, marked read as the drawer opens (D-064)
  const [news] = React.useState(()=>reqNotifsLoad().filter(n=>n.reqId===id && !n.read));
  React.useEffect(()=>{ if(news.length) reqNotifRead(id); },[]);
  const [due,setDue] = React.useState(focus==='due');
  const [cancel,setCancel] = React.useState(focus==='cancel');
  if(!m) return null;
  const openFull = ()=>{ onClose(); window.__openRequestPage && window.__openRequestPage(m.id); };
  return (
    <Dialog side="right" size={480} label={'Request '+m.id} onClose={onClose}>
      <div className="dlg-head">
        <div style={{minWidth:0}}>
          <div className="dlg-title" style={{overflowWrap:'anywhere'}}>{m.title}</div>
          <div className="muted" style={{fontSize:'var(--text-sm)',display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',marginTop:'var(--space-0-5)'}}>
            <span>{m.id} · {m.typeLabel}{m.lang?' · '+m.langLine:''}</span><ReqStatus m={m} sm/></div>
        </div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button>
      </div>
      <div className="rdrawer">
        {m.lang && <button className={'btn '+(m.delivered?'btn-primary':'btn-secondary')} style={{alignSelf:'flex-start'}} onClick={openFull}>{m.delivered?'Open translation':'Open full request'}<Icon name="arrow_right" size={15}/></button>}
        <section><h3 className="rsec">Progress</h3>
          {news.length>0 && <div className="le-note" style={{marginTop:0,marginBottom:'var(--space-3)',background:'var(--accent-subtle)',borderColor:'transparent'}} role="status">
            <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--accent-hover)',marginBottom:'var(--space-1-5)'}}>What’s new</div>
            {news.map(n=><div key={n.id} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)',lineHeight:1.45,color:'var(--secondary-foreground)',padding:'var(--space-0-5) 0'}}>
              <Icon name={(REQ_NOTIF_KIND[n.kind]||{}).icon||'bell'} size={15} style={{flex:'none',marginTop:'var(--space-0-5)',color:'var(--accent-hover)'}}/>
              <span><ReqNotifText n={n}/> <span className="muted" style={{fontSize:'var(--text-xs)'}}>· {reqNotifAgo(n.t)}</span></span></div>)}
          </div>}
          <ReqTracker m={m} onCancel={!m.cancelled && !m.delivered ? ()=>setCancel(true) : null}
          onReopen={()=>{ reqReopen(m); window.__flash && window.__flash('Reopened · '+m.id); }}/></section>
        <section><h3 className="rsec">Details</h3>
          <dl className="tr-review__dl">{(m.dueAt || m.due) && <ReqDueRow m={m} editing={due} setEditing={setDue}/>}
            {m.details.map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
        </section>
        <section><h3 className="rsec">Your notes</h3><ReqNotes m={m} autoFocus={focus==='note'}/></section>
      </div>
      {cancel && <ReqCancelDialog m={m} onClose={()=>setCancel(false)}/>}
    </Dialog>
  );
}

// ---------- the full page ----------
function RequestPage({id, setPage}){
  const m = useReq(id);
  const [tab,setTab] = React.useState('overview');
  const [details,setDetails] = React.useState(false);
  const [cancel,setCancel] = React.useState(false);
  const [flagging,setFlagging] = React.useState(false);
  const [flagText,setFlagText] = React.useState('');
  const [due,setDue] = React.useState(false);
  if(!m) return <div className="page" style={{paddingTop:'var(--space-8)'}}><div className="card"><EmptyState icon="inbox" title="This request can’t be found"
    action={<button className="btn btn-secondary" onClick={()=>setPage('dashboard')}><Icon name="chevron_left" size={15}/>Back to dashboard</button>}/></div></div>;
  const r = m.raw;
  const back = ()=>setPage(window.__reqBack || 'dashboard');
  // the app's one file viewer (RxViewer), fed the same way the LE request page feeds it
  const fileName = r.file ? r.file.name : r.fileTitle || r.title;
  const rx = {id:'req-'+m.id, title:fileName, lang:r.lang, snippet:r.text || 'The original '+(r.kind||'document').toLowerCase()+' as it was sent with the request.',
    machine:r.mt || r.machine || 'Machine translation unavailable for this file.', human:m.delivered ? (r.translation || r.machine || null) : null,
    who:'tyler', path:['Case '+(r.caseId||'—'), r.kind||'Document'], time:reqWhen(m.created), size:'', type:'documents'};
  const rxReq = {status:m.delivered?'delivered':m.assigned?'in_progress':'new', due:m.dueAt?reqFmtDate(m.dueAt):m.due, translator:m.owners[0], from:'You', requested:reqWhen(m.created)};
  return (
    <div className="rpage">
      <div className="tg-jhead">
        <button className="btn btn-secondary btn-icon" aria-label="Back" title="Back" onClick={back}><Icon name="arrow_left" size={17}/></button>
        <div style={{minWidth:0,flex:1}}>
          <nav aria-label="Breadcrumb"><ol className="tg-crumbs">
            <li><button className="crumb" onClick={()=>{ typeof openMyRequests==='function' ? openMyRequests() : setPage('myprofile'); }}>My requests</button></li><Icon name="chevron_right" size={12}/>
            <li aria-current="page" style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{m.id}</li></ol></nav>
          <h1 className="t-display t-page" style={{margin:'var(--space-1) 0 0',overflowWrap:'anywhere'}}>{m.title}</h1>
        </div>
        {m.delivered && !m.accepted && <React.Fragment>
          <button className="btn btn-secondary" onClick={()=>setFlagging(true)}><Icon name="flag" size={15}/>Flag an issue</button>
          <button className="btn btn-primary" onClick={()=>{ reqPatch(m,{accepted:true, acceptedAt:Date.now(), history:reqLog(m,'Accepted the translation')}); window.__flash && window.__flash('Accepted · '+m.id+' is closed'); }}><Icon name="check" size={15}/>Accept</button>
        </React.Fragment>}
      </div>
      <div className="rpage__panes">
        <section className="rpage__left" aria-label="Request"><PaneResizer k="rpage" vname="--rp-a" edge="right" min={320} max={900} maxPct={0.65} label="Resize the request panel"/>
          <SegControl size="sm" tabs label="Request sections" value={tab} onChange={setTab} options={[['overview','Overview'],['notes','Notes',null,m.notes.length],['history','History']]}/>
          {tab==='overview' && <React.Fragment>
            <section><h3 className="rsec">Progress</h3><ReqTracker m={m} onCancel={!m.cancelled && !m.delivered ? ()=>setCancel(true) : null}
              onReopen={()=>{ reqReopen(m); window.__flash && window.__flash('Reopened · '+m.id); }}/></section>
            <section><h3 className="rsec">Details</h3>
              <dl className="tr-review__dl">{(m.dueAt || m.due) && <ReqDueRow m={m} editing={due} setEditing={setDue}/>}
                {m.details.map(([k,vv])=><React.Fragment key={k}><dt>{k}</dt><dd>{vv}</dd></React.Fragment>)}</dl></section>
            <div className="rpage__actions">
              {m.delivered && <button className="btn btn-secondary" onClick={()=>window.__flash && window.__flash('Downloading '+m.title)}><Icon name="download" size={15}/>Download translation</button>}
            </div>
          </React.Fragment>}
          {tab==='notes' && <ReqNotes m={m}/>}
          {tab==='history' && (m.history.length ? <ul className="rhist">{m.history.slice().reverse().map((h,i)=><li key={i}><span>{h.what}</span><span className="muted">{reqWhen(h.t)}</span></li>)}</ul>
            : <EmptyState size="sm" title="Nothing has happened yet."/>)}
        </section>
        <section className="rpage__right" aria-label="File">
          <div className="card rpage__file">
            <div className="rpage__fhead">
              <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',display:'flex',minWidth:0}}>{typeof LeFileName!=='undefined' ? <LeFileName name={fileName}/> : fileName}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>Case {r.caseId||'—'} › {r.kind||'Document'}{r.file && r.file.size?' · '+(r.file.size>1048576?(r.file.size/1048576).toFixed(1)+' MB':Math.round(r.file.size/1024)+' KB'):''}</div>
            </div>
            <div style={{flex:1,display:'flex',minHeight:0}}>
              {typeof RxViewer!=='undefined' ? <RxViewer key={rx.id} r={rx} q="" showDetails={details} setShowDetails={setDetails} req={rxReq} plainOriginal/>
                : <EmptyState icon="file" title="Preview unavailable"/>}
            </div>
          </div>
        </section>
      </div>
      {cancel && <ReqCancelDialog m={m} onClose={()=>setCancel(false)}/>}
      {flagging && <Dialog onClose={()=>setFlagging(false)} size="sm" labelledBy="rf-title" dirty={!!flagText}>
        <div className="dlg-head"><div><div id="rf-title" className="dlg-title">Flag an issue</div><div className="muted" style={{fontSize:'var(--text-sm)'}}>It goes back to QC with your note.</div></div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setFlagging(false)}><Icon name="x" size={17}/></button></div>
        <div style={{padding:'var(--space-4) var(--space-5)'}}><label htmlFor="rf-text" className="field-label">What’s wrong?</label>
          <textarea id="rf-text" autoFocus rows={4} value={flagText} onChange={e=>setFlagText(e.target.value)} className="tr-input tr-input--area" placeholder="e.g. the amounts in clause 4 don’t match the original"/></div>
        <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setFlagging(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={!flagText.trim()} onClick={()=>{
            const tasks = (r.tasks||[]).map(t=>({...t, stage:'qc'}));
            reqPatch(m, {flag:{text:flagText.trim(), at:Date.now()}, status:'in_progress', ...(tasks.length?{tasks}:{}), notes:[...m.notes,{t:Date.now(), text:'Issue flagged: '+flagText.trim()}], history:reqLog(m,'Flagged an issue · back to QC')});
            setFlagging(false); setFlagText(''); window.__flash && window.__flash('Sent back to QC with your note'); }}><Icon name="send" size={15}/>Send to QC</button></div>
      </Dialog>}
    </div>
  );
}

Object.assign(window, {RequestDrawer, RequestPage, ReqRowMenu, ReqStatus, reqModel, useReq, useReqLocal, reqNotify, reqNotifRead, useReqNotifs, reqNotifsLoad, ReqNotifText, ReqUpdated, REQ_NOTIF_KIND, reqNotifAgo});
