// translation.jsx — investigator → translator hand-off.
// Investigators send foreign-language material to the translation queue; the Translator role
// works the queue and delivers translations back to the source record.
// Requests persist in localStorage ('imin_translations') so the flow can be demoed across roles.

const TR_PRIORITY = {
  routine:  {label:'Routine',  color:'var(--secondary-foreground)', tint:'var(--secondary)', turnaround:'72 hours', due:'Mon 15 JUN'},
  priority: {label:'Priority', color:'var(--warning-foreground)', tint:'var(--warning-subtle)', turnaround:'24 hours', due:'Tomorrow 09:00'},
  flash:    {label:'Flash',    color:'var(--destructive-hover)', tint:'var(--destructive-subtle)', turnaround:'4 hours',  due:'Today 14:00'},
};
const TR_STATUS = {
  new:         {label:'New',            color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  in_progress: {label:'In progress',    color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  delivered:   {label:'Delivered',      color:'var(--success-foreground)', tint:'var(--success-subtle)'},
};
const TR_LANGS = ['Arabic','French','German','Russian','Spanish','Turkish'];
const TR_RTL = {Arabic:true};

// D-112: demo data stays current. Stored timestamps move forward by the time since the store was last saved, so "due in 2h"
// is still 2h on the next visit. A store saved before this existed starts again from the seeds (its times had gone stale).
function demoFresh(key){
  const raw = localStorage.getItem(key); if(!raw) return null;
  const at = +localStorage.getItem(key+'_at');
  if(!at){ localStorage.removeItem(key); return null; }
  const d = Date.now() - at; const data = JSON.parse(raw);
  if(d < 60e3) return data;
  const shift = v => Array.isArray(v) ? v.map(shift) : v && typeof v==='object' ? Object.fromEntries(Object.entries(v).map(([k,x])=>[k, shift(x)]))
    : typeof v==='number' && v>1.5e12 && v<2.5e12 ? v+d : v;
  return shift(data);
}
// requests other investigators already sent — so the translator queue isn't empty
const TR_SEED = [
  {id:'TR-1042', status:'new', lang:'Arabic', kind:'Voice note', title:'Voice note — Marseille ferry contact',
    from:'K. Osei', subj:'SBJ-6603-K', caseId:'21-0934', priority:'flash', requested:'Today 08:14', due:TR_PRIORITY.flash.due, createdAt:Date.now()-2*3600e3,
    text:'سنكون في الميناء يوم الخميس. لا تتصل بالرقم القديم، استخدم الرقم السويسري فقط.',
    note:'Any dates, places or phone numbers. Speaker is believed to be the ferry contact.'},
  {id:'TR-1039', status:'in_progress', lang:'Russian', kind:'Document', title:'Handwritten ledger page — Warehouse 7',
    from:'J. Renner', subj:'SBJ-1144-R', caseId:'22-1187', priority:'priority', requested:'Yesterday 16:40', due:TR_PRIORITY.priority.due, createdAt:Date.now()-28*3600e3,
    text:'Партия 14 — оплачено наличными. Остаток отправить через Кипр до конца месяца.',
    note:'Amounts and the name of any company or bank.',
    draft:'Batch 14 — paid in cash. Send the balance through Cyprus by the end of the month.'},
  {id:'TR-1031', status:'delivered', lang:'Spanish', kind:'SMS', title:'SMS to Villa Aurelia caretaker',
    from:'K. Osei', subj:'SBJ-7781-M', caseId:'22-1187', priority:'routine', requested:'08 JUN 10:02', due:'Delivered 09 JUN',
    text:'La villa está lista. Las llaves están con la abogada, no con el guardia.',
    note:'',
    translation:'The villa is ready. The keys are with the lawyer (female), not with the guard.',
    translatorNote:'“la abogada” is feminine — likely refers to Helena Marsh.', translator:'Tyler C.'},
];

// D-064: two requests of Tyler's own, so requester notifications have something to point at (added once to stored data)
function trExtra(){
  const now = Date.now(), H = 3600e3, D = 24*H;
  return [
    {id:'TR-1050', status:'in_progress', lang:'Spanish', kind:'Document', title:'Helios bank statement — March', rtype:'translation',
      from:'Tyler C.', caseId:'22-1187', priority:'priority', requested:'2 days ago', createdAt:now-2*D, dueAt:now+2*D, due:'In 2 days', team:'HQ Language Services',
      text:'Saldo final: 1.240.000 €. Transferencia a Chipre pendiente.', machine:'Closing balance: €1,240,000. Transfer to Cyprus pending.',
      tasks:[{n:1, start:0, end:4, stage:'translation', assignee:'lucia', qc:'claire', started:true, progress:40}], units:{type:'pages', total:4},
      history:[{t:now-2*D, who:'tyler', what:'Requested'},{t:now-3*H, who:'lena', what:'Assigned to Lucía F. for translation'}]},
    {id:'TR-1051', status:'delivered', lang:'French', kind:'Email', title:'Email from Meridian accounts desk', rtype:'translation',
      from:'Tyler C.', caseId:'22-1187', priority:'routine', requested:'5 days ago', createdAt:now-5*D, dueAt:now-1*D, due:'Delivered', team:'Lyon Field Office',
      text:'Le virement sera effectué vendredi.', machine:'The transfer will be made on Friday.', translation:'The transfer will be made on Friday.',
      tasks:[{n:1, start:0, end:1, stage:'complete', assignee:'claire', qc:'lucia', progress:100, started:true, completedAt:now-20*H}], units:{type:'pages', total:1},
      history:[{t:now-5*D, who:'tyler', what:'Requested'},{t:now-20*H, who:'lucia', what:'QC passed'}]},
  ];
}
function trLoad(){
  try{
    const saved = demoFresh('imin_translations');
    if(Array.isArray(saved)){ const add = trExtra().filter(x=>!saved.some(r=>r.id===x.id)); return add.length ? [...add, ...saved] : saved; }
  }catch(e){}
  return [...trExtra(), ...TR_SEED.map(r=>({...r}))];
}
function trSave(list){
  try{ localStorage.setItem('imin_translations', JSON.stringify(list)); localStorage.setItem('imin_translations_at', String(Date.now())); }catch(e){}
  try{ window.dispatchEvent(new CustomEvent('translations:change')); }catch(e){}
}
function trAll(){ return trLoad(); }
function trForSource(sourceKey){ return trLoad().find(r=>r.source===sourceKey) || null; }
function trAdd(req){
  const list = trLoad();
  const n = 1000 + list.length + 43;
  const r = {id:'TR-'+n, status:'new', requested:'Just now', from:'Tyler C.', createdAt:Date.now(), ...req};
  trSave([r, ...list]);
  return r;
}
function trUpdate(id, patch){ trSave(trLoad().map(r=>r.id===id?{...r, ...patch}:r)); }
function useTranslations(){
  const [list,setList] = React.useState(trLoad);
  React.useEffect(()=>{
    const h=()=>setList(trLoad());
    window.addEventListener('translations:change',h); window.addEventListener('storage',h);
    return ()=>{ window.removeEventListener('translations:change',h); window.removeEventListener('storage',h); };
  },[]);
  return list;
}

// priority is an attribute: text, coloured only when it's urgent (D-039)
// D-141: priority is plain text everywhere. It follows the due date (D-050), and the due date carries the colour.
function TrPriority({k}){ const m=TR_PRIORITY[k]; if(!m) return null; return <span className="attr">{m.label}</span>; }
function TrPill({map, k}){ return <StatusPill k={k} map={map} variant="label"/>; }
function TrLang({lang}){
  return <span className="attr attr--sm">
    {lang} → English</span>;
}
function TrText({lang, children, style}){
  return <p dir={TR_RTL[lang]?'rtl':'ltr'} lang={{Arabic:'ar',French:'fr',German:'de',Russian:'ru',Spanish:'es',Turkish:'tr'}[lang]}
    style={{margin:0,fontSize:'var(--text-base)',lineHeight:1.65,color:'var(--foreground)',whiteSpace:'pre-wrap',textAlign:TR_RTL[lang]?'right':'left',...style}}>{children}</p>;
}

// ---------- investigator: send to translator ----------
// the four kinds of language request
const TR_TYPES = {
  translation:   {label:'Translation',    icon:'translate',    color:'var(--primary)', tint:'var(--primary-tint)', desc:'Text or a transcript into English'},
  transcription: {label:'Transcription',  icon:'mic',          color:'var(--cat-teal-fg)', tint:'var(--cat-teal-subtle)', desc:'Audio or video written out'},
  qc:            {label:'QC Review',      icon:'check_circle', color:'var(--warning-foreground)', tint:'var(--warning-subtle)', desc:'Check a translation against its original'},
  interpretation:{label:'Interpretation', icon:'users',        color:'var(--cat-orange)', tint:'var(--cat-orange-subtle)', desc:'A live session with an interpreter'},
};
const TR_MEDIA = ['Audio','Video','Voice note'];
// descriptions when a machine translation already exists (Transversion)
const TR_MT_DESC = {qc:'A linguist checks the machine translation is correct', translation:'A linguist translates it from scratch'};
const TR_MT_DESC_MEDIA = {qc:'A linguist checks the machine transcript and translation', transcription:'A linguist writes out the recording in full', translation:'A linguist translates the recording from scratch'};

// ---------- New language request: a five-step flow (D-047) ----------
// 1 Type · 2 File (or Materials for interpretation) · 3 Details · 4 Instructions · 5 Review.
// types: limit and order the request kinds (e.g. ['qc','translation'] from Transversion).
// source: when a file or text is already chosen (Transversion, a subject, an intercept) step 2 is pre-filled and shows as done.
// source.mt: a machine translation already on the file; for a QC review it is offered as the translation to check.
// Details (D-050)
const TR_KNOWLEDGE = ['Legal','Financial','Technical / IT','Medical','Military','Maritime & shipping','Regional dialect','Slang & coded language'];
const TR_SCOPE = [{value:'gist', label:'Gist / Summary', desc:'The main points, fastest'},{value:'partial', label:'Partial', desc:'Only the parts you name'},{value:'full', label:'Full', desc:'Every word'}];
const TR_FORMAT = [{value:'none', label:'No formatting', desc:'Plain text · quicker'},{value:'exact', label:'Exact match', desc:'Same layout as the original · takes longer'}];
// the due date sets the priority: under 24 hours Flash, under 3 days Priority, otherwise Routine
function trPriorityFor(dueAt){ if(!dueAt) return null; const h=(dueAt-Date.now())/3600e3; return h<24?'flash':h<72?'priority':'routine'; }
function trDueAt(date){ return date ? new Date(date+'T17:00').getTime() : null; }
// office a file request goes to (placeholder names, D-051)
const TR_TEAMS = ['HQ Language Services','Lyon Field Office','Gulf Regional Office','Rapid Response Cell'];
const TR_STEPS = [['type','Request type'],['file','File'],['details','Details'],['notes','Instructions'],['review','Review']];
const TR_KIND_ICON = {Audio:'audio', Video:'video', Image:'image', Email:'mail', Document:'file', Session:'users'};
function trKindOf(name){
  const ext = (name.split('.').pop()||'').toLowerCase();
  return /^(mp3|wav|m4a|aac|ogg|flac)$/.test(ext) ? 'Audio' : /^(mp4|mov|avi|mkv|webm)$/.test(ext) ? 'Video'
    : /^(eml|msg)$/.test(ext) ? 'Email' : /^(jpe?g|png|tiff?|heic|gif)$/.test(ext) ? 'Image' : 'Document';
}
const trTgKind = k=>({audio:'Audio', video:'Video', videos:'Video', mail:'Email', emails:'Email', image:'Image', images:'Image'})[k] || 'Document';
const trSize = b=>b>1048576 ? (b/1048576).toFixed(1)+' MB' : Math.max(1,Math.round(b/1024))+' KB';

function TrFileCard({name, meta, kind, onRemove, onReplace}){
  return (
    <div className="tr-filecard">
      <span className="tr-filecard__tile"><Icon name={TR_KIND_ICON[kind]||'file'} size={16}/></span>
      <div style={{flex:1,minWidth:0}}>
        <div className="tr-filecard__name">{name}</div>
        {meta && <div className="muted" style={{fontSize:'var(--text-xs)'}}>{meta}</div>}
      </div>
      {onReplace && <button className="btn btn-ghost" onClick={onReplace}>Replace</button>}
      {onRemove && <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Remove '+name} title="Remove" onClick={onRemove}><Icon name="x" size={15}/></button>}
    </div>
  );
}

// pick a file: upload from the computer · from valuable files (D-049: no paste; machine translation is a separate tool)
function TrSourcePicker({value, onChange, label='Original', modes=['upload','valuable']}){
  const [q,setQ] = React.useState('');
  const tg = typeof tgLoad==='function' ? tgLoad() : {files:[]};
  const valuable = (tg.files||[]).slice().sort((a,b)=>b.added-a.added)
    .filter(f=>!q.trim() || f.title.toLowerCase().includes(q.trim().toLowerCase()));
  const mode = modes.includes(value.mode) ? value.mode : modes[0];
  function take(list){ const f=list && list[0]; if(!f) return;
    if(f.size > 250*1048576){ window.__flash && window.__flash('Files must be 250 MB or smaller'); return; }
    onChange({mode:'upload', file:{name:f.name, size:f.size, kind:trKindOf(f.name)}}); }
  return (
    <div>
      <div className="field-label">{label}</div>
      {value.file ? (
        <TrFileCard name={value.file.name} kind={value.file.kind}
          meta={value.file.kind+(value.file.size?' · '+trSize(value.file.size):'')+(value.mode==='valuable'?' · from File Triage':' · from your computer')}
          onRemove={()=>onChange({mode})}/>
      ) : (
        <React.Fragment>
          {modes.length>1 && <SegControl size="sm" label={label+' source'} value={mode} onChange={m=>onChange({mode:m})}
            options={modes.map(m=>[m, m==='upload'?'From my computer':'Valuable files'])}/>}
          <div style={{marginTop:modes.length>1?'var(--space-2-5)':0}}>
            {mode==='upload' && <DropZone onFiles={take} label={'Upload the '+label.toLowerCase()+': drop it here or browse your computer'}
              title="Drag a file here" browse="browse your computer" hint="Documents, email, images, audio or video · up to 250 MB"/>}
            {mode==='valuable' && (
              <div className="tr-valuable">
                <div className="queue__search" style={{width:'100%'}}><Icon name="search" size={15}/>
                  <input type="search" aria-label="Search valuable files" placeholder="Search valuable files" value={q} onChange={e=>setQ(e.target.value)}/></div>
                <div role="group" aria-label="Valuable files" className="tr-valuable__list">
                  {valuable.length===0 ? <EmptyState size="sm" title={q?'No valuable files match':'No files are marked valuable yet'}/> :
                    valuable.map(f=>(
                      <button key={f.id} className="tr-valuable__row"
                        onClick={()=>onChange({mode:'valuable', tgId:f.id, file:{name:f.title, kind:trTgKind(f.kind)}})}>
                        <Icon name={TR_KIND_ICON[trTgKind(f.kind)]} size={15} style={{color:'var(--muted-foreground)',flex:'none'}}/>
                        <span style={{flex:1,minWidth:0,textAlign:'left',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{f.title}</span>
                        <span className="attr attr--sm">Type {f.valType}</span>
                      </button>))}
                </div>
              </div>)}
          </div>
        </React.Fragment>)}
    </div>
  );
}
const trHas = v=> !!(v.file || v.mode==='source' || v.mode==='mt');
// QC: where the translation to check comes from (D-049)
const TR_QC_CASES = [['upload','Upload an original'],['valuable','Valuable file'],['translated','Already translated']];

function SendToTranslatorModal({source, onClose, onSent, types}){
  const kinds = types || Object.keys(TR_TYPES);
  const preset = !!(source.file || source.text);          // opened from a file or a record
  const media = TR_MEDIA.includes(source.kind);
  const [step,setStep] = React.useState(0);
  const [seen,setSeen] = React.useState(0);                // furthest step reached
  const [rtype,setRtype] = React.useState(source.rtype && kinds.includes(source.rtype) ? source.rtype : kinds[0]);
  const [orig,setOrig] = React.useState(preset ? {mode:'source', file:source.file?{name:source.file.name, size:source.file.size, kind:source.kind}:null} : {mode:'upload'});
  const [trans,setTrans] = React.useState(source.mt ? {mode:'mt'} : {mode:'upload'});
  const [qcCase,setQcCase] = React.useState(source.mt ? 'mt' : 'upload');   // upload | valuable | translated (| mt from Transversion)
  const [transLang,setTransLang] = React.useState('English');   // the To language
  const [materials,setMaterials] = React.useState([]);
  const [lang,setLang] = React.useState(source.lang||'French');
  const [title,setTitle] = React.useState(source.file ? source.file.name : source.title || '');
  const [due,setDue] = React.useState('');                 // yyyy-mm-dd
  const [knowledge,setKnowledge] = React.useState('');
  const [scope,setScope] = React.useState('full');
  const [parts,setParts] = React.useState('');
  const [formatting,setFormatting] = React.useState('none');
  const [sess,setSess] = React.useState({title:'', date:'', time:'', duration:60, mode:'Video call', where:'', with:''});
  const [note,setNote] = React.useState('');
  const [team,setTeam] = React.useState('');
  const [tried,setTried] = React.useState(false);
  const setS = p=>setSess(x=>({...x,...p}));
  const interp = rtype==='interpretation', qc = rtype==='qc';
  const dueAt = interp ? (sess.date && sess.time ? new Date(sess.date+'T'+sess.time).getTime() : null) : trDueAt(due);
  const priority = trPriorityFor(dueAt) || 'routine';
  const toLang = transLang;
  const origKind = orig.mode==='source' ? source.kind : orig.file ? orig.file.kind : 'Document';
  const isMedia = TR_MEDIA.includes(origKind) || origKind==='Audio' || origKind==='Video';
  const autoMt = qc && (qcCase==='upload' || qcCase==='valuable');          // IMIN makes the machine translation on send
  const steps = TR_STEPS.map(([id,l])=>[id, id==='file' && interp ? 'Materials' : l]);

  // what's missing on a step (null when it's complete)
  function problem(i){
    const id = steps[i][0];
    if(id==='file'){
      if(interp) return null;
      if(!trHas(orig)) return qc && qcCase==='valuable' ? 'Pick the valuable file to check.' : 'Add the original file.';
      if(rtype==='transcription' && !isMedia) return 'Transcription needs an audio or video file.';
      if(qc && qcCase==='translated' && !trHas(trans)) return 'Add the translation as well: the QC reviewer needs both files.';
    }
    if(id==='details'){
      if(!title.trim()) return 'Give the request a title.';
      if(toLang===lang && rtype!=='transcription') return 'Pick a different language to translate into.';
      if(interp && !(sess.date && sess.time)) return 'Add the session date and start time.';
      if(!interp && !due) return 'Pick a due date.';
      if(!interp && dueAt < Date.now()) return 'The due date has already passed.';
      if(!interp && scope==='partial' && !parts.trim()) return 'Say which parts to work on.';
    }
    if(id==='notes' && !interp && !team) return 'Pick the team this request goes to.';
    return null;
  }
  const titleTouched = React.useRef(false);
  React.useEffect(()=>{ if(!titleTouched.current && orig.file) setTitle(orig.file.name); },[orig.file && orig.file.name]);
  const go = i=>{ setTried(false); setStep(i); setSeen(s=>Math.max(s,i)); };
  function next(){ if(problem(step)){ setTried(true); return; } go(step+1); }
  function send(){
    const bad = steps.findIndex((_,i)=>problem(i)); if(bad>=0){ go(bad); setTried(true); return; }
    if(interp){
      const when = new Date(sess.date+'T'+sess.time).getTime();
      const r = trAdd({source:source.key, rtype, lang, langTo:toLang, kind:'Session', title:title.trim(), caseId:source.caseId, text:'', note:note.trim(), priority, knowledge:knowledge||undefined,
        due:new Date(when).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}), dueAt:when, units:{type:'time', total:sess.duration*60},
        session:{when, duration:sess.duration, mode:sess.mode, where:sess.where.trim(), with:sess.with.trim()},
        materials:materials.map(m=>({name:m.name, size:m.size}))});
      onSent && onSent(r); return;
    }
    const text = orig.mode==='source' ? (source.text||'') : '';
    const fileTitle = orig.mode==='source' ? source.title || (source.file && source.file.name) : orig.file ? orig.file.name : lang+' file';
    const kind = orig.mode==='source' ? source.kind : orig.file ? orig.file.kind : 'Document';
    const mt = qc && qcCase==='mt' ? source.mt : undefined;
    const r = trAdd({source:orig.mode==='valuable' ? 'tg:'+orig.tgId : source.key, rtype, lang, langTo:toLang, kind, title:title.trim()||fileTitle, fileTitle, subj:source.subj, caseId:source.caseId,
      knowledge:knowledge||undefined, scope, parts:scope==='partial'?parts.trim():undefined, formatting, dueAt, team,
      text, mt, mtAuto:autoMt || undefined, mtFile:qc && qcCase==='translated' && trans.file ? {name:trans.file.name, size:trans.file.size} : undefined,
      mtLang:qc && qcCase==='translated' ? toLang : undefined,
      file:orig.file ? {name:orig.file.name, size:orig.file.size} : undefined, note:note.trim(), priority, due:new Date(dueAt).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})});
    onSent && onSent(r);
  }
  function addMaterials(list){ const add=[...(list||[])].filter(f=>f.size<=250*1048576).map(f=>({name:f.name, size:f.size, kind:trKindOf(f.name)}));
    setMaterials(m=>[...m, ...add.filter(a=>!m.some(x=>x.name===a.name))]); }

  // PROTOTYPE ONLY: fill the current step with sample data so the flow can be clicked through quickly
  function fillSample(){
    const id = steps[step][0];
    if(id==='file'){
      if(interp){ setMaterials([{name:'Briefing notes — harbour master.docx', size:84000, kind:'Document'},{name:'Site photo — berth 7.jpg', size:2400000, kind:'Image'},{name:'Talking points.pdf', size:120000, kind:'Document'}]); }
      else {
        if(orig.mode!=='source') setOrig(rtype==='transcription'
          ? {mode:'upload', file:{name:'Harbour call — 14 Nov.m4a', size:18400000, kind:'Audio'}}
          : {mode:'upload', file:{name:'Contrat de location — Lyon.pdf', size:1260000, kind:'Document'}});
        if(qc && qcCase==='valuable') setOrig({mode:'valuable', tgId:'F-103', file:{name:'Facture — virement trimestriel.eml', kind:'Email'}});
        if(qc && qcCase==='translated' && !trHas(trans)) setTrans({mode:'upload', file:{name:'Lease agreement — Lyon (EN draft).docx', size:96000, kind:'Document'}});
      }
    }
    if(id==='details'){
      const d2=new Date(Date.now()+2*86400000).toISOString().slice(0,10);
      if(interp){ setSess({title:'', date:d2, time:'10:00', duration:90, mode:'Video call', where:'https://meet.example/harbour-7', with:'Kwame O. and the witness'}); titleTouched.current=true; setTitle('Witness interview — harbour master'); }
      else { setDue(d2); setKnowledge(qc?'Legal':rtype==='transcription'?'Maritime & shipping':'Financial'); setScope('full'); setFormatting(qc?'exact':'none'); }
      setLang(rtype==='transcription'?'Arabic':'French'); setTransLang(rtype==='transcription'?'Arabic':'English');
    }
    if(id==='notes' && !interp) setTeam('Lyon Field Office');
    if(id==='notes') setNote(qc ? 'Check the figures in clauses 4 and 7 and the tenant’s name spelling. Flag anything the draft softens.'
      : interp ? 'The witness is nervous and may switch to Darija. Expect names of vessels and berth numbers.'
      : 'Keep names, dates and amounts exactly as written. Note any coded language.');
    setTried(false);
  }
  const canFill = ['file','details','notes'].includes(steps[step][0]);
  const typeLabel = TR_TYPES[rtype].label;
  const err = tried && problem(step);
  const origName = orig.mode==='source' ? (source.file ? source.file.name : source.title) : orig.file ? orig.file.name+(orig.mode==='valuable'?' (valuable file)':'') : '—';
  const transName = qcCase==='mt' ? 'Machine translation made in Transversion' : autoMt ? 'Machine translation · made by IMIN when you send' : trans.file ? trans.file.name+' · '+transLang : '—';
  const sessWhen = sess.date && sess.time ? new Date(sess.date+'T'+sess.time).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : '—';

  const body = (()=>{ switch(steps[step][0]){
    case 'type': return (
      <RadioCards label="Request type" value={rtype} columns={2} onChange={k=>{ setRtype(k); if(k==='transcription') setTransLang(lang); else if(transLang===lang) setTransLang('English'); }}
        options={kinds.map(k=>{ const d = source.mt && (media ? TR_MT_DESC_MEDIA : TR_MT_DESC)[k]; const tt = d ? {...TR_TYPES[k], desc:d} : TR_TYPES[k];
          const off = k==='transcription' && preset && !media;
          return {value:k, label:tt.label, desc:off?'Audio and video only':tt.desc, disabled:off,
            lead:<span className="radio-card__tile" style={{background:tt.tint,color:tt.color}}><Icon name={tt.icon} size={17}/></span>}; })}/>);
    case 'file': return interp ? (
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Add anything the interpreter should read beforehand: notes, images, talking points. This step is optional.</div>
        <DropZone multiple onFiles={addMaterials} label="Add materials: drop files here or browse your computer" title="Drag files here" browse="browse your computer" hint="Any file type · up to 250 MB each"/>
        {materials.map(m=><TrFileCard key={m.name} name={m.name} kind={m.kind} meta={m.kind+' · '+trSize(m.size)} onRemove={()=>setMaterials(x=>x.filter(y=>y!==m))}/>)}
      </div>
    ) : (
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {qc && qcCase!=='mt' && (
          <div><div id="tr-qc-case" className="field-label">What are you sending?</div>
            <SegControl fill label="What are you sending?" value={qcCase} onChange={c=>{ setQcCase(c); setTried(false); if(orig.mode!=='source') setOrig({mode:c==='valuable'?'valuable':'upload'}); setTrans({mode:'upload'}); }}
              options={(orig.mode==='source' ? TR_QC_CASES.filter(([k])=>k!=='valuable').map(([k,l])=>[k, k==='upload'?'Translate it in IMIN':l]) : TR_QC_CASES).map(([k,l])=>[k,l])}/></div>)}
        {orig.mode==='source' ? (
          <div><div className="field-label">Original</div>
            {source.file ? <TrFileCard name={source.file.name} kind={source.kind} meta={source.kind+(source.file.size?' · '+trSize(source.file.size):'')}/>
              : <div className="tr-quote"><TrText lang={lang}>{source.text}</TrText></div>}</div>
        ) : <TrSourcePicker key={qc?qcCase:'orig'} value={orig} onChange={setOrig} label="Original"
              modes={!qc ? ['upload','valuable'] : qcCase==='upload' ? ['upload'] : qcCase==='valuable' ? ['valuable'] : ['upload','valuable']}/>}
        {qc && qcCase==='mt' && (
          <div><div className="field-label">Translation to check</div>
            <TrFileCard name={media?'Machine transcript and translation':'Machine translation'} kind="Document" meta={'Made in Transversion · into '+(source.mtTo||'English')}/></div>)}
        {qc && qcCase==='translated' && <TrSourcePicker value={trans} onChange={setTrans} label="Translation" modes={['upload']}/>}
        {autoMt && (
          <div className="tr-hint" role="note"><Icon name="info" size={17} style={{color:'var(--accent)',flex:'none',marginTop:1}}/>
            <div><b>IMIN will machine-translate this file when you send the request.</b> The QC reviewer checks that translation against the original. Already translated it somewhere else? Choose <b>Already translated</b> and add your translation.</div></div>)}
        {rtype==='translation' && (
          <div className="tr-hint"><Icon name="transversion" size={17} style={{color:'var(--accent)',flex:'none',marginTop:1}}/>
            <div><b>Just need the gist?</b> Transversion machine-translates a file in seconds, so you may not need to wait for a translator.{' '}
              <a className="tr-hint__link" href={location.href.split('#')[0]+'#transversion'} target="_blank" rel="noopener noreferrer">
                Open Transversion in a new tab<Icon name="external" size={13}/><span className="sr-only"> (opens in a new tab)</span></a></div></div>)}
      </div>);
    case 'details': { const p = TR_PRIORITY[priority]; const today = dpIso(new Date());
      return (
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <div><label htmlFor="tr-title" className="field-label">Request title</label>
          <input id="tr-title" value={title} onChange={e=>{ titleTouched.current=true; setTitle(e.target.value); }} placeholder={interp?'e.g. Witness interview — harbour master':'e.g. Lyon lease — clauses 4 to 9'} className="tr-input"/></div>
        <div className="tr-grid2">
          <div><label htmlFor="tr-lang" className="field-label">{interp?'Language':'From'}</label>
            <select id="tr-lang" value={lang} onChange={e=>setLang(e.target.value)} className="tr-input">{TR_LANGS.map(l=><option key={l}>{l}</option>)}</select></div>
          <div><label htmlFor="tr-to" className="field-label">{interp?'Interpreting with':'To'}</label>
            <select id="tr-to" value={toLang} onChange={e=>setTransLang(e.target.value)} className="tr-input">{['English',...TR_LANGS].map(l=><option key={l} disabled={l===lang && rtype!=='transcription'}>{l}</option>)}</select></div>
        </div>
        {interp ? <React.Fragment>
          <div className="tr-grid3">
            <div><label htmlFor="tr-s-date" className="field-label">Date</label><DatePicker id="tr-s-date" min={today} value={sess.date} onChange={v=>setS({date:v})} invalid={tried && !sess.date}/></div>
            <div><label htmlFor="tr-s-time" className="field-label">Start time</label><input id="tr-s-time" type="time" value={sess.time} onChange={e=>setS({time:e.target.value})} className="tr-input"/></div>
            <div><label htmlFor="tr-s-dur" className="field-label">Length</label>
              <select id="tr-s-dur" value={sess.duration} onChange={e=>setS({duration:+e.target.value})} className="tr-input">
                {[30,45,60,90,120,180].map(m=><option key={m} value={m}>{m<60?m+' min':(m/60)+' hr'+(m>60?'s':'')}</option>)}</select></div>
          </div>
          <div className="tr-grid12">
            <div><label htmlFor="tr-s-mode" className="field-label">How</label>
              <select id="tr-s-mode" value={sess.mode} onChange={e=>setS({mode:e.target.value})} className="tr-input">{['On-site','Phone','Video call'].map(m=><option key={m}>{m}</option>)}</select></div>
            <div><label htmlFor="tr-s-where" className="field-label">{sess.mode==='On-site'?'Address':sess.mode==='Phone'?'Number to call':'Meeting link'}</label>
              <input id="tr-s-where" value={sess.where} onChange={e=>setS({where:e.target.value})} className="tr-input"/></div>
          </div>
          <div><label htmlFor="tr-s-with" className="field-label">Who will be there <span className="tr-opt">(optional)</span></label>
            <input id="tr-s-with" value={sess.with} onChange={e=>setS({with:e.target.value})} placeholder="e.g. Kwame O. and the witness" className="tr-input"/></div>
        </React.Fragment> : (
          <div className="tr-grid2">
            <div><label htmlFor="tr-due" className="field-label">Due date</label>
              <DatePicker id="tr-due" min={today} value={due} onChange={setDue} describedBy="tr-due-pri" invalid={tried && !due}/>
              <div id="tr-due-pri" className="tr-due-pri">{dueAt ? <><span className={'attr attr--sm'+(priority!=='routine'?' attr--tone':'')} style={priority!=='routine'?{color:p.color}:undefined}>{p.label}</span>
                <span className="muted"> · sets the priority (within {p.turnaround})</span></> : <span className="muted">The due date sets the priority.</span>}</div></div>
            <div><label htmlFor="tr-know" className="field-label">Knowledge needed <span className="tr-opt">(optional)</span></label>
              <select id="tr-know" value={knowledge} onChange={e=>setKnowledge(e.target.value)} className="tr-input">
                <option value="">None in particular</option>{TR_KNOWLEDGE.map(k=><option key={k}>{k}</option>)}</select></div>
          </div>)}
        {interp && <div><label htmlFor="tr-know" className="field-label">Knowledge needed <span className="tr-opt">(optional)</span></label>
          <select id="tr-know" value={knowledge} onChange={e=>setKnowledge(e.target.value)} className="tr-input">
            <option value="">None in particular</option>{TR_KNOWLEDGE.map(k=><option key={k}>{k}</option>)}</select></div>}
        {!interp && <React.Fragment>
          <div><div id="tr-scope" className="field-label">Scope</div>
            <RadioCards labelledBy="tr-scope" value={scope} onChange={setScope} columns={3} options={TR_SCOPE}/>
            {scope==='partial' && <div style={{marginTop:'var(--space-2-5)'}}><label htmlFor="tr-parts" className="field-label">Which parts?</label>
              <input id="tr-parts" value={parts} onChange={e=>setParts(e.target.value)} autoFocus className="tr-input"
                placeholder={isMedia?'e.g. 00:12:00 to 00:25:00':'e.g. pages 3 to 7, or the payment clauses'}/></div>}</div>
          <div><div id="tr-fmt" className="field-label">Formatting</div>
            <RadioCards labelledBy="tr-fmt" value={formatting} onChange={setFormatting} columns={2} options={TR_FORMAT}/></div>
        </React.Fragment>}
      </div>); }
    case 'notes': return (
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {!interp && <div><label htmlFor="tr-team" className="field-label">Team</label>
          <select id="tr-team" autoFocus value={team} onChange={e=>{ setTeam(e.target.value); setTried(false); }} className="tr-input" aria-invalid={(tried && !team)||undefined}>
            <option value="" disabled>Choose the office that gets this request</option>{TR_TEAMS.map(x=><option key={x}>{x}</option>)}</select></div>}
        <div>
        <label htmlFor="tr-note" className="field-label">{interp?'Anything the interpreter should know?':'What should the linguist look for?'} <span className="tr-opt">(optional)</span></label>
        <textarea id="tr-note" value={note} onChange={e=>setNote(e.target.value)} rows={6} autoFocus={interp} className="tr-input tr-input--area"
          placeholder={qc?'e.g. passages you doubt, names and figures to check, house style':interp?'e.g. background, sensitive topics, names to expect':'e.g. names, dates, places, coded language, what to focus on'}/>
      </div>
      </div>);
    default: { // review
      const Sec = ({title, to, children})=>(
        <section className="tr-review__sec">
          <div className="tr-review__head"><h3>{title}</h3><button className="btn btn-ghost" onClick={()=>go(to)}><Icon name="pen" size={14}/>Edit</button></div>
          <dl className="tr-review__dl">{children}</dl>
        </section>);
      const Row = ({k, children})=><React.Fragment><dt>{k}</dt><dd>{children}</dd></React.Fragment>;
      return (
        <div className="tr-review">
          <Sec title="Request type" to={0}><Row k="Type">{typeLabel}</Row></Sec>
          <Sec title={interp?'Materials':'File'} to={1}>
            {interp ? <Row k="Materials">{materials.length ? materials.map(m=>m.name).join(', ') : 'None'}</Row>
              : <React.Fragment><Row k="Original">{origName}</Row>{qc && <Row k="Translation to check">{transName}</Row>}</React.Fragment>}
          </Sec>
          <Sec title="Details" to={2}>
            <Row k="Title">{title.trim()||'—'}</Row>
            <Row k="Language">{interp?lang+' ↔ '+toLang:lang+' → '+toLang}</Row>
            {interp ? <React.Fragment><Row k="When">{sessWhen} · {sess.duration<60?sess.duration+' min':(sess.duration/60)+' hr'}</Row>
              <Row k="How">{sess.mode}{sess.where?' · '+sess.where:''}</Row></React.Fragment>
              : <Row k="Due">{dueAt?new Date(dueAt).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'—'}</Row>}
            <Row k="Priority"><TrPriority k={priority}/></Row>
            <Row k="Knowledge">{knowledge||<span className="muted">None in particular</span>}</Row>
            {!interp && <><Row k="Scope">{TR_SCOPE.find(x=>x.value===scope).label}{scope==='partial'&&parts.trim()?' · '+parts.trim():''}</Row>
              <Row k="Formatting">{TR_FORMAT.find(x=>x.value===formatting).label}</Row></>}
          </Sec>
          <Sec title="Instructions" to={3}>{!interp && <Row k="Team">{team||'—'}</Row>}<Row k="Notes">{note.trim() || <span className="muted">None</span>}</Row></Sec>
        </div>);
    }
  }})();

  const last = step===steps.length-1;
  return (
    <Dialog onClose={onClose} size="lg" role="dialog" labelledBy="tr-send-title" dirty={seen>0}>
      <div className="dlg-head">
        <div><div id="tr-send-title" className="dlg-title">{preset?'Create language request':'New language request'}</div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>{preset ? (source.file ? source.file.name : source.kind+' · '+source.title) : 'Get a file translated, transcribed, checked or interpreted by a linguist.'}</div></div>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={17}/></button>
      </div>
      <nav aria-label="Steps" className="stepper">
        <ol>{steps.map(([id,l],i)=>{ const done = i<step || (i<=seen && i!==step && !problem(i)) || (id==='file' && preset && !interp && i!==step);
          const reach = i<=seen || (id==='file' && preset);
          return (
            <li key={id} className={'stepper__step'+(i===step?' is-current':'')+(done?' is-done':'')}>
              <button disabled={!reach || i===step} onClick={()=>go(i)} aria-current={i===step?'step':undefined}>
                <span className="stepper__num">{done ? <Icon name="check" size={13}/> : i+1}</span><span className="stepper__label">{l}</span></button>
            </li>); })}</ol>
      </nav>
      <div className="tr-step-body">
        <h2 className="tr-step-title">{steps[step][1]}{steps[step][0]==='file' && !interp ? <span className="muted"> · {typeLabel}</span> : null}</h2>
        {body}
        {err && <div role="alert" className="tr-err"><Icon name="alert" size={15}/>{err}</div>}
      </div>
      <div className="dlg-foot">
        <span className="muted" style={{fontSize:'var(--text-xs)'}}>Step {step+1} of {steps.length}{last?' · goes to '+(interp?'the '+(lang==='English'?toLang:lang)+' team':team||'—'):''}</span>
        {canFill && <button className="btn btn-ghost proto-fill" onClick={fillSample} title="Prototype only: fills this step with sample data"><Icon name="flask" size={14}/>Fill sample</button>}
        <span style={{marginRight:'auto'}}></span>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        {step>0 && <button className="btn btn-secondary" onClick={()=>go(step-1)}><Icon name="chevron_left" size={15}/>Back</button>}
        {last ? <button className="btn btn-primary" onClick={send}><Icon name="send" size={15}/>Send request</button>
              : <button className="btn btn-primary" onClick={next}>Next<Icon name="arrow_right" size={15}/></button>}
      </div>
    </Dialog>
  );
}

// status + result shown on the source record (e.g. an intercept row)
function TrSourceStatus({req}){
  const [open,setOpen] = React.useState(false);
  if(!req) return null;
  if(req.status!=='delivered') return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-2)',flexWrap:'wrap'}}>
      <TrPill map={TR_STATUS} k={req.status}/>
      <span className="muted" style={{fontSize:'var(--text-xs)'}}>With translator · {req.id} · due {req.due}</span>
    </div>
  );
  return (
    <div style={{marginTop:'var(--space-2)'}}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open}
        style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)',border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit'}}>
        <TrPill map={TR_STATUS} k="delivered"/>
        <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--link)'}}>{open?'Hide translation':'View translation'}</span>
      </button>
      {open && (
        <div style={{marginTop:'var(--space-2)',padding:'var(--space-3) var(--space-3-5)',borderRadius:9,background:'var(--success-subtle)',border:'1px solid #BBF7D0'}}>
          <div style={{fontSize:'var(--text-sm)',lineHeight:1.55,color:'var(--foreground)'}}>{req.translation}</div>
          {req.translatorNote && <div style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',marginTop:'var(--space-1-5)'}}><b style={{fontWeight:'var(--weight-semibold)'}}>Translator note:</b> {req.translatorNote}</div>}
          <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>Translated by {req.translator||'Translator'} · {req.id}</div>
        </div>
      )}
    </div>
  );
}

// ---------- translator: queue (dashboard) + workspace ----------
function TranslatorQueue({flash}){
  const list = useTranslations();
  const [openId,setOpenId] = React.useState(null);
  const groups = [
    {id:'new', title:'New requests', items:list.filter(r=>r.status==='new')},
    {id:'in_progress', title:'In progress', items:list.filter(r=>r.status==='in_progress')},
    {id:'delivered', title:'Delivered', items:list.filter(r=>r.status==='delivered')},
  ];
  const stats = [
    {label:'New requests', value:groups[0].items.length},
    {label:'In progress', value:groups[1].items.length},
    {label:'Flash priority', value:list.filter(r=>r.status!=='delivered'&&r.priority==='flash').length, danger:true},
    {label:'Delivered', value:groups[2].items.length},
  ];
  const cur = list.find(r=>r.id===openId);
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',marginBottom:'var(--space-5)'}}>
      <div className="card card-pad">
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginBottom:'var(--space-4)'}}>
          <span style={{width:34,height:34,borderRadius:9,background:'var(--primary-tint)',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="translate" size={18}/></span>
          <div>
            <div className="card-title">Translation queue</div>
            <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:1}}>Foreign-language material sent by investigators · into English</div>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)'}}>
          {stats.map((k,i)=>(
            <div key={k.label} style={{borderLeft:i?'1px solid var(--border)':'0',padding:i?'var(--space-0-5) var(--space-4)':'var(--space-0-5) var(--space-4) var(--space-0-5) var(--space-0-5)'}}>
              <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-medium)',color:'var(--secondary-foreground)'}}>{k.label}</div>
              <div style={{fontSize:'var(--text-2xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',lineHeight:1,marginTop:'var(--space-2)',color:k.danger&&k.value?'var(--destructive)':'var(--foreground)'}}>{k.value}</div>
            </div>
          ))}
        </div>
      </div>

      {groups.map(g=>(
        <div key={g.id} className="card" style={{padding:0,overflow:'hidden'}}>
          <div style={{padding:'var(--space-3-5) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span className="eyebrow">{g.title}</span>
            <span className="muted" style={{fontSize:'var(--text-xs)'}}>{g.items.length}</span>
          </div>
          {g.items.length===0 && <EmptyState size="sm" title="Nothing here."/>}
          {g.items.map((r,i)=>(
            <button key={r.id} onClick={()=>setOpenId(r.id)}
              style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',width:'100%',textAlign:'left',padding:'var(--space-3-5) var(--space-5)',border:0,borderTop:i?'1px solid var(--border)':0,background:'transparent',cursor:'pointer',fontFamily:'inherit'}}
              onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
                  <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{r.title}</span>
                  <TrLang lang={r.lang}/>
                  {r.status!=='delivered' && <TrPriority k={r.priority}/>}
                </div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{r.kind} · from {r.from} · Case {r.caseId} · {r.id}</div>
              </div>
              <div style={{textAlign:'right',flex:'none'}}>
                <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{r.status==='delivered'?'Delivered':'Due '+r.due}</div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>Requested {r.requested}</div>
              </div>
              <Icon name="chevron_right" size={16} style={{color:'var(--muted-foreground)',flex:'none'}}/>
            </button>
          ))}
        </div>
      ))}
      {cur && <TranslateWorkspace req={cur} onClose={()=>setOpenId(null)} flash={flash}/>}
    </div>
  );
}

function TranslateWorkspace({req, onClose, flash}){
  const [text,setText] = React.useState(req.translation||req.draft||'');
  const [tnote,setTnote] = React.useState(req.translatorNote||'');
  const done = req.status==='delivered';
  function start(){ trUpdate(req.id,{status:'in_progress'}); }
  function saveDraft(){ trUpdate(req.id,{status:'in_progress', draft:text, translatorNote:tnote}); flash&&flash('Draft saved'); }
  function deliver(){
    trUpdate(req.id,{status:'delivered', translation:text.trim(), translatorNote:tnote.trim(), translator:'Tyler C.', due:'Delivered just now'});
    flash&&flash('Translation delivered to '+req.from); onClose();
  }
  return (
    <Dialog side="right" size={980} labelledBy="tr-ws-title" onClose={onClose}>
        <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
              <span id="tr-ws-title" style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>{req.title}</span>
              <TrPill map={TR_STATUS} k={req.status}/>
              {!done && <TrPriority k={req.priority}/>}
            </div>
            <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{req.id} · {req.kind} · from {req.from} · Case {req.caseId} · {done?req.due:'due '+req.due}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={17}/></button>
        </div>

        {req.note && (
          <div style={{margin:'var(--space-3-5) var(--space-5) 0',padding:'var(--space-2-5) var(--space-3-5)',borderRadius:9,background:'var(--accent-subtle)',fontSize:'var(--text-sm)',color:'var(--foreground)',display:'flex',gap:'var(--space-2-5)'}}>
            <Icon name="comment" size={16} style={{color:'var(--accent)',flex:'none',marginTop:1}}/>
            <span><b style={{fontWeight:'var(--weight-semibold)'}}>{req.from}:</b> {req.note}</span>
          </div>
        )}

        <div style={{flex:1,minHeight:0,display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-4)',padding:'var(--space-4) var(--space-5)',overflow:'auto'}}>
          <div>
            <div className="field-label">Original · {req.lang}</div>
            <div style={{padding:'var(--space-3-5) var(--space-4)',borderRadius:10,background:'var(--background)',border:'1px solid var(--border)',minHeight:200}}>
              <TrText lang={req.lang}>{req.text}</TrText>
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3-5)'}}>
            <div>
              <label htmlFor="tr-out" className="field-label">Translation · English</label>
              <textarea id="tr-out" value={text} onChange={e=>setText(e.target.value)} readOnly={done||req.status==='new'} rows={8}
                placeholder={req.status==='new'?'Start translating to begin…':'Type the English translation'}
                style={{width:'100%',minHeight:200,borderRadius:10,border:'1px solid var(--border-strong)',padding:'var(--space-3) var(--space-3-5)',fontSize:'var(--text-base)',lineHeight:1.65,fontFamily:'inherit',resize:'vertical',background:done?'var(--background)':'#fff'}}/>
            </div>
            <div>
              <label htmlFor="tr-tnote" className="field-label">Note for {req.from} <span style={{fontWeight:'var(--weight-medium)',color:'var(--muted-foreground)'}}>(optional)</span></label>
              <textarea id="tr-tnote" value={tnote} onChange={e=>setTnote(e.target.value)} readOnly={done} rows={2}
                placeholder="Dialect, slang, uncertain words, anything that changes the meaning"
                style={{width:'100%',borderRadius:8,border:'1px solid var(--border-strong)',padding:'var(--space-2-5) var(--space-3)',fontSize:'var(--text-base)',fontFamily:'inherit',resize:'vertical',lineHeight:1.5,background:done?'var(--background)':'#fff'}}/>
            </div>
            <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} onClick={()=>window.__setPage&&window.__setPage('termbase')}>
              <Icon name="book" size={14}/>Check the term base
            </button>
          </div>
        </div>

        <div style={{padding:'var(--space-3-5) var(--space-5)',borderTop:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'var(--space-2-5)',background:'var(--background)'}}>
          {done
            ? <span className="muted" style={{fontSize:'var(--text-xs)'}}>Delivered to {req.from}. It now shows on the original record.</span>
            : <span className="muted" style={{fontSize:'var(--text-xs)'}}>Delivering sends the translation back to {req.from} and attaches it to the original record.</span>}
          <div style={{flex:1}}></div>
          {req.status==='new' && <button className="btn btn-primary" onClick={start}><Icon name="pen" size={15}/>Start translating</button>}
          {req.status==='in_progress' && <>
            <button className="btn btn-secondary" onClick={saveDraft}><Icon name="save" size={15}/>Save draft</button>
            <button className="btn btn-primary" onClick={deliver} disabled={!text.trim()}><Icon name="send" size={15}/>Deliver translation</button>
          </>}
          {done && <button className="btn btn-secondary" onClick={onClose}><Icon name="x" size={15}/>Close</button>}
        </div>
      </Dialog>
  );
}

Object.assign(window, { demoFresh, TR_TYPES, TR_PRIORITY, TR_STATUS, TR_LANGS, trAll, trForSource, trAdd, trUpdate, useTranslations,
  TrPill, TrLang, TrText, SendToTranslatorModal, TrSourceStatus, TranslatorQueue, TranslateWorkspace });
