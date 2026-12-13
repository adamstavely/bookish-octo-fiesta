// le2.jsx — Language Support
// An investigator marks a file Valuable and requests a translation. The request lands here, routed to
// the team for that language. A Translation Manager turns the request into one or more TASKS — the whole
// file, or split into parts (page / time / message ranges, or equal splits). Each task has its own
// pipeline: Translation → QC → Format → Complete, with its own translator, QC reviewer and formatter.
// The request is complete when every part of the file is covered by a completed task.
// Live-linked: requests from "Send to translator" (translation.jsx store) appear alongside LE samples.

const LE_STAGES = [
  {id:'unassigned',  label:'New',  color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  {id:'translation', label:'Translation', color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  {id:'qc',          label:'QC',          color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  {id:'format',      label:'Format',      color:'var(--primary)', tint:'var(--primary-tint)'},
  {id:'complete',    label:'Complete',    color:'var(--success-foreground)', tint:'var(--success-subtle)'},
];
// interpretation is a scheduled session, not a file
const LE_STAGES_INT = [
  {id:'unassigned', label:'New', color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  {id:'scheduled',  label:'Scheduled',  color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  {id:'session',    label:'In session', color:'var(--cat-orange)', tint:'var(--cat-orange-subtle)'},
  {id:'notes',      label:'Notes',      color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  {id:'complete',   label:'Complete',   color:'var(--success-foreground)', tint:'var(--success-subtle)'},
];
const LE_STAGE = Object.fromEntries([...LE_STAGES, ...LE_STAGES_INT].map(s=>[s.id,s]));
const LE_STAGE_IDX = {...Object.fromEntries(LE_STAGES.map((s,n)=>[s.id,n])), scheduled:1, session:2, notes:3};
// stages each request type goes through
function leStages(rt){
  if(rt==='interpretation') return LE_STAGES_INT;
  if(rt==='qc') return LE_STAGES.filter(s=>s.id!=='translation');
  if(rt==='transcription') return LE_STAGES.map(s=>s.id==='translation'?{...s,label:'Transcription'}:s);
  return LE_STAGES;
}
function leIn(stage, rt){
  if(stage==='translation' && rt==='transcription') return 'In transcription';
  return {unassigned:'Not started', translation:'In translation', qc:'In QC', format:'In formatting', complete:'Complete',
    scheduled:'Scheduled', session:'In session', notes:'Notes due'}[stage];
}
// who works each step, per type
function leSteps(rt){
  if(rt==='interpretation') return [{field:'assignee', stage:'scheduled', label:'Interpreter', what:'interpretation'}];
  const first = rt==='transcription' ? {field:'assignee', stage:'translation', label:'Transcriber', what:'transcription'}
    : {field:'assignee', stage:'translation', label:'Translator', what:'translation'};
  const rest = [{field:'qc', stage:'qc', label:'QC reviewer', what:'QC'}, {field:'fmt', stage:'format', label:'Formatter', what:'formatting'}];
  return rt==='qc' ? rest : [first, ...rest];
}
function leFirstStage(rt){ return rt==='interpretation' ? 'scheduled' : rt==='qc' ? 'qc' : 'translation'; }
function leNext(stage, rt){
  if(rt==='interpretation') return {scheduled:['session','Start session'], session:['notes','End session'], notes:['complete','Submit notes and complete']}[stage];
  if(stage==='translation') return ['qc', rt==='transcription'?'Mark transcription complete':'Mark translation complete'];
  return {qc:['format','QC passed — send to formatting'], format:['complete','Mark complete']}[stage];
}
function leNeedPill(n, rt){
  if(n==='translator' && rt==='transcription') return {...LE_NEED.translator, label:'Needs transcriber'};
  return LE_NEED[n];
}
const LE_IN = {unassigned:'Not started', translation:'In translation', qc:'In QC', format:'In formatting', complete:'Complete'};
const LE_NEXT = {translation:['qc','Mark translation complete'], qc:['format','QC passed — send to formatting'], format:['complete','Mark complete']};
// each working stage of a task has its own person; any of them can be set ahead of time
const LE_STEPS = [
  {field:'assignee', stage:'translation', label:'Translator',  what:'translation'},
  {field:'qc',       stage:'qc',          label:'QC reviewer', what:'QC'},
  {field:'fmt',      stage:'format',      label:'Formatter',   what:'formatting'},
];
const LE_STEP_BY_STAGE = Object.fromEntries(LE_STEPS.map(x=>[x.stage,x]));
const LE_NEED = {
  translator:{label:'Needs translator',  color:'var(--accent-hover)', tint:'var(--accent-subtle)', field:'assignee'},
  partial:   {label:'Part unassigned',   color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  qc:        {label:'Needs QC reviewer', color:'var(--warning-foreground)', tint:'var(--warning-subtle)', field:'qc'},
  fmt:       {label:'Needs formatter',   color:'var(--primary)', tint:'var(--primary-tint)', field:'fmt'},
  several:   {label:'Tasks need people', color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  interpreter:{label:'Needs interpreter', color:'var(--cat-orange)', tint:'var(--cat-orange-subtle)', field:'assignee'},
};
const LE_HOLD = {
  cancelled:{label:'Cancelled', color:'var(--destructive-hover)', tint:'var(--destructive-subtle)', icon:'x'},
  on_hold:  {label:'On hold',   color:'var(--warning-foreground)', tint:'var(--warning-subtle)', icon:'clock'},
  stopped:  {label:'Stopped',   color:'var(--destructive-hover)', tint:'var(--destructive-subtle)', icon:'x'},
};
const LE_LEVELS = {5:'Native', 4:'Expert', 3:'Professional', 2:'Working', 1:'Elementary'};
const LE_PRI_ORDER = {flash:0, priority:1, routine:2};
const LE_KIND_ICON = {'Voice note':'mic', Audio:'mic', Video:'video', Email:'mail', Document:'file', SMS:'message', Chat:'message'};
const H = 3600e3, D = 24*H;

// ---------- task helpers ----------
// a task needs someone when its current stage has nobody on it
function leTaskNeeds(t){
  if(t.stage==='complete') return null;
  if(t.rtype==='interpretation') return t.assignee ? null : 'interpreter';
  if(t.rtype!=='qc' && !t.assignee) return 'translator';
  if(t.stage==='qc' && !t.qc) return 'qc';
  if(t.stage==='format' && !t.fmt) return 'fmt';
  return null;
}
function leTaskOwner(t){
  if(t.rtype==='interpretation') return t.assignee || null;
  const st=LE_STEP_BY_STAGE[t.stage]; return st ? t[st.field] : null;
}

// ---------- file units: what a task's range is measured in ----------
const LE_UNIT_BY_KIND = {Document:'pages', Email:'pages', Audio:'time', 'Voice note':'time', Video:'time', SMS:'messages', Chat:'messages', Image:'regions'};
function leUnits(r){ return r.units || {type:LE_UNIT_BY_KIND[r.kind]||'pages', total:1}; }
function leClock(s){ s=Math.round(s); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=String(s%60).padStart(2,'0'); return h? h+':'+String(m).padStart(2,'0')+':'+x : m+':'+x; }
function leParseClock(v){ const p=String(v).trim().split(':').map(Number); if(p.some(isNaN)) return NaN; return p.reduce((a,b)=>a*60+b,0); }
// ranges are half-open [start, end) in units: pages and messages count from 0, time is seconds
function leRange(r, start, end){
  const u = leUnits(r);
  if(u.type==='time') return leClock(start)+'–'+leClock(end);
  const word = u.type==='pages' ? 'Page' : u.type==='regions' ? 'Region' : 'Message';
  return end-start===1 ? word+' '+(start+1) : word+'s '+(start+1)+'–'+end;
}
function leTotalLabel(r){ const u=leUnits(r); const w={pages:['page','pages'], messages:['message','messages'], regions:['text region','text regions']}[u.type]||['page','pages'];
  return u.type==='time' ? leClock(u.total) : u.total+' '+w[u.total===1?0:1]; }
// parts of the file no task covers yet
function leGaps(r){
  const total = leUnits(r).total;
  const iv = (r.tasks||[]).map(t=>[t.start,t.end]).sort((a,b)=>a[0]-b[0]);
  const gaps = []; let at = 0;
  iv.forEach(([s,e])=>{ if(s>at) gaps.push([at,s]); at=Math.max(at,e); });
  if(at<total) gaps.push([at,total]);
  return gaps;
}
// equal parts of [start, end); whole units for pages and messages
function leSplitEven(r, start, end, n){
  const len = end-start, out = [];
  for(let k=0;k<n;k++){
    const a = Math.round(start + len*k/n), b = Math.round(start + len*(k+1)/n);
    if(b>a) out.push([a,b]);
  }
  return out;
}

// ---------- request view: everything derived from its tasks ----------
function leView(raw){
  const rt = raw.rtype || 'translation';
  const r = {...raw, rtype:rt, tasks:(raw.tasks||[]).map(t=>({...t, rtype:rt, stage:t.stage||(t.assignee?leFirstStage(rt):'unassigned')}))};
  const gaps = leGaps(r), total = leUnits(r).total;
  const covered = total - gaps.reduce((a,[s,e])=>a+(e-s),0);
  const taskNeeds = r.tasks.map(leTaskNeeds).filter(Boolean);
  let need = null;
  if(!r.hold){
    if(!r.tasks.length || gaps.length) need = rt==='qc' ? 'qc' : rt==='interpretation' ? 'interpreter' : 'translator';   // assignment always covers the whole file
    else if(taskNeeds.length===1 || (taskNeeds.length && taskNeeds.every(x=>x===taskNeeds[0]))) need = taskNeeds[0];
    else if(taskNeeds.length) need = 'several';
  }
  const done = r.tasks.length>0 && !gaps.length && r.tasks.every(t=>t.stage==='complete');
  const stage = done ? 'complete' : !r.tasks.length ? 'unassigned'
    : r.tasks.map(t=>t.stage).sort((a,b)=>LE_STAGE_IDX[a]-LE_STAGE_IDX[b])[0];
  const owners = [...new Set(r.tasks.filter(t=>t.stage!=='complete').map(leTaskOwner).filter(Boolean))];
  return {...r, gaps, covered, coverPct:total?covered/total:0, need:done?null:need, taskNeedCount:taskNeeds.length, stage, owners,
    completedAt: done ? (r.completedAt || Math.max(0,...r.tasks.map(t=>t.completedAt||0)) || null) : null};
}

// ---------- team ----------
const LE_TEAM = [
  {id:'tyler',  name:'Tyler Chen',      initials:'TC', title:'Translation Manager', base:8,  cap:16, langs:[['Spanish',3],['French',2]]},
  {id:'amira',  name:'Amira Haddad',    initials:'AH', title:'Senior Linguist',     base:28, cap:40, langs:[['Arabic',5],['French',4]]},
  {id:'dmitri', name:'Dmitri Sokolov',  initials:'DS', title:'Linguist',            base:30, cap:40, langs:[['Russian',5],['German',2]]},
  {id:'lucia',  name:'Lucía Fernández', initials:'LF', title:'Linguist',            base:14, cap:40, langs:[['Spanish',5],['French',3]]},
  {id:'emre',   name:'Emre Kaya',       initials:'EK', title:'Linguist',            base:22, cap:40, langs:[['Turkish',5],['German',3],['Arabic',2]]},
  {id:'claire', name:'Claire Dubois',   initials:'CD', title:'QC Lead',             base:20, cap:40, langs:[['French',5],['Spanish',3]]},
  {id:'hannah', name:'Hannah Weiss',    initials:'HW', title:'Linguist',            base:10, cap:40, langs:[['German',5],['Russian',3]]},
  {id:'yusuf',  name:'Yusuf Rahman',    initials:'YR', title:'Linguist',            base:0,  cap:40, langs:[['Arabic',4],['Turkish',3]]},
];
LE_TEAM.forEach(m=>{ m.full=m.name; m.name=shortName(m.name); m.dept='Language Services'; m.role=m.title; });
// contact and office for the member view in My team (D-062; offices are the request Team placeholders)
const LE_OFFICE = {tyler:'HQ Language Services', amira:'Gulf Regional Office', dmitri:'HQ Language Services', lucia:'HQ Language Services',
  emre:'Gulf Regional Office', claire:'Lyon Field Office', hannah:'Lyon Field Office', yusuf:'Rapid Response Cell'};
LE_TEAM.forEach(m=>{ m.office = LE_OFFICE[m.id] || 'HQ Language Services';
  m.email = m.full.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,'.')+'@imin.example'; });
const LE_TEAM_BY_ID = Object.fromEntries(LE_TEAM.map(m=>[m.id,m]));

// ---------- leave (D-066): added on the Tasks calendar, applies straight away ----------
// {id, who, from:'yyyy-mm-dd', to:'yyyy-mm-dd', type, note}. m.leave reads it: "Back Tue, Dec 15" while away today.
const LE_LEAVE_KEY = 'imin_le_leave_v1';
const LE_LEAVE_TYPES = {annual:{label:'Annual leave'}, sick:{label:'Sick leave'}, training:{label:'Training'}};
const leIso = t=>{ const d=new Date(t); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const leIsoTime = iso=>new Date(iso+'T00:00').getTime();
const leIsoLabel = iso=>new Date(iso+'T00:00').toLocaleDateString('en-US',{weekday:'short', month:'short', day:'numeric'});
function leLeaveSeed(){ const n=Date.now(), DD=864e5; return [
  {id:'lv-seed-1', who:'yusuf', from:leIso(n-3*DD), to:leIso(n+6*DD), type:'annual', note:''},
  {id:'lv-seed-2', who:'amira', from:leIso(n+2*DD), to:leIso(n+4*DD), type:'training', note:'Interpreting course'}]; }
let leLeaveCache = null;
function leLeaveLoad(){ if(leLeaveCache) return leLeaveCache; try{ const v=JSON.parse(localStorage.getItem(LE_LEAVE_KEY)||'null'); leLeaveCache = Array.isArray(v) ? v : leLeaveSeed(); }catch(e){ leLeaveCache = leLeaveSeed(); } return leLeaveCache; }
function leLeaveSave(list){ leLeaveCache = list; try{ localStorage.setItem(LE_LEAVE_KEY, JSON.stringify(list)); }catch(e){}
  try{ window.dispatchEvent(new CustomEvent('leleave:change')); window.dispatchEvent(new CustomEvent('le2:change')); }catch(e){} }
if(typeof window!=='undefined' && window.addEventListener) window.addEventListener('storage', e=>{ if(e.key===LE_LEAVE_KEY) leLeaveCache=null; });
function useLeLeave(){ const [v,setV] = React.useState(leLeaveLoad);
  React.useEffect(()=>{ const h=()=>setV(leLeaveLoad()); window.addEventListener('leleave:change',h); return ()=>window.removeEventListener('leleave:change',h); },[]); return v; }
// leave that covers today, or the next one coming up, for a person
function leLeaveNow(id){ const t=leIso(Date.now()); return leLeaveLoad().find(l=>l.who===id && l.from<=t && l.to>=t) || null; }
function leLeaveBetween(id, fromT, toT){ const a=leIso(fromT), b=leIso(toT); return leLeaveLoad().filter(l=>l.who===id && l.from<=b && l.to>=a).sort((x,y)=>x.from<y.from?-1:1)[0] || null; }
const leLeaveRange = l=> l.from===l.to ? leIsoLabel(l.from) : leIsoLabel(l.from)+' – '+leIsoLabel(l.to);
LE_TEAM.forEach(m=>Object.defineProperty(m, 'leave', {configurable:true, get(){ const l=leLeaveNow(m.id); return l ? 'Back '+leIsoLabel(leIso(leIsoTime(l.to)+864e5)) : null; }}));
const LE_TASK_HOURS = 6;
function leLevel(m, lang){ const l=m.langs.find(x=>x[0]===lang); return l?l[1]:0; }
function leLoad(m, items){
  let active = 0;
  items.forEach(i=>{ if(!i.hold) (i.tasks||[]).forEach(t=>{ if(t.stage!=='complete' && leTaskOwner(t)===m.id) active++; }); });
  const hours = m.base + active*LE_TASK_HOURS;
  const pct = m.leave ? 0 : hours/m.cap;
  const state = m.leave ? 'leave' : pct>=1 ? 'full' : pct>=.75 ? 'near' : 'open';
  return {active, hours, pct, state};
}
// tasks with this person now that are due within a day
function leDueSoon(m, items){
  const now = Date.now(); let n = 0;
  items.forEach(i=>{ if(!i.hold && i.dueAt && i.dueAt>=now && i.dueAt-now<D) (i.tasks||[]).forEach(t=>{ if(t.stage!=='complete' && leTaskOwner(t)===m.id) n++; }); });
  return n;
}
// what a person has across requests, for My team (D-062): assigned (not started or lined up), in work, completed
function leMemberWork(m, items){
  const out = {assigned:[], work:[], done:[]};
  items.forEach(i=>{ if(i.hold) return; (i.tasks||[]).forEach(t=>{ leSteps(i.rtype).forEach(st=>{
    if(t[st.field]!==m.id) return;
    const entry = {i, t, st};
    if(i.rtype==='interpretation'){ (t.stage==='complete' ? out.done : t.stage==='session'||t.stage==='notes' ? out.work : out.assigned).push(entry); return; }
    const si = LE_STAGE_IDX[st.stage], ci = LE_STAGE_IDX[t.stage];
    if(t.stage==='complete' || si<ci) out.done.push(entry);
    else if(si>ci) out.assigned.push({...entry, later:true});
    else (st.field==='assignee' ? (t.started || (t.progress||0)>0) : st.field==='qc' ? t.qcStarted : true) ? out.work.push(entry) : out.assigned.push(entry);
  }); }); });
  const due = e=>e.i.dueAt||9e15;
  out.assigned.sort((a,b)=>(a.later?1:0)-(b.later?1:0) || due(a)-due(b)); out.work.sort((a,b)=>due(a)-due(b));
  out.done.sort((a,b)=>(b.t.completedAt||b.i.createdAt)-(a.t.completedAt||a.i.createdAt));
  return out;
}
const LE_CAP = {
  open:{label:'Has capacity',  color:'var(--success-foreground)', tint:'var(--success-subtle)'},
  near:{label:'Near capacity', color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  full:{label:'At capacity',   color:'var(--destructive-hover)', tint:'var(--destructive-subtle)'},
  leave:{label:'On leave',     color:'var(--secondary-foreground)', tint:'var(--secondary)'},
};
// the Tasks board and avatars elsewhere resolve people by id
if(typeof P!=='undefined') LE_TEAM.forEach(m=>{ if(!P[m.id]) P[m.id]={name:m.name, full:m.full, initials:m.initials, role:m.title, dept:'Language Services'}; });

// ---------- sample requests (own store; live TR- requests are merged in) ----------
function leSeed(){
  const now = Date.now();
  const mk = (o)=>({valuable:true, hold:null, history:[], tasks:[], ...o});
  // one task covering the whole file
  const whole = (total, o)=>[{n:1, start:0, end:total, ...o}];
  return [
    mk({id:'LX-2058', rtype:'transcription', lang:'Arabic', kind:'Audio', title:'PortSaid_broker_call_0412.mp3', priority:'flash', units:{type:'time', total:312},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-2*H, dueAt:now+2*H,
      text:'الشحنة تصل ليلة الجمعة. الدفع نقداً عند الرصيف، ولا أحد يتكلم عن الحاوية الثانية.',
      machine:'The shipment arrives Friday night. Payment in cash at the dock, and no one talks about the second container.',
      note:'Names of vessels, the berth number, anything about the second container.'}),
    mk({id:'LX-2063', rtype:'translation', lang:'Spanish', kind:'Document', title:'Helios_Cyprus_account_opening_forms.pdf', priority:'priority', units:{type:'pages', total:5},
      from:'Maya O.', who:'diego', caseId:'22-1187', createdAt:now-28*H, dueAt:now+7*H,
      text:'Beneficiario final: Ricardo Hale. Origen de los fondos: honorarios de consultoría.',
      machine:'Ultimate beneficiary: Ricardo Hale. Source of funds: consulting fees.',
      note:'Beneficial owner and source of funds.',
      tasks:whole(5,{stage:'qc', assignee:'lucia', progress:100}), taskSeq:1,
      history:[{t:now-26*H, who:'tyler', what:'Assigned to Lucía F. for translation'},{t:now-2*H, who:'lucia', what:'Translation complete — needs a QC reviewer'}]}),
    mk({id:'LX-2062', rtype:'transcription', lang:'German', kind:'Audio', title:'Zurich_lawyer_call_2026-11-30.wav', priority:'routine', units:{type:'time', total:540},
      from:'Maya O.', who:'lena', caseId:'22-1187', createdAt:now-2*D, dueAt:now+26*H,
      text:'Die Struktur über Zypern bleibt, bis die Prüfung abgeschlossen ist.',
      machine:'The structure via Cyprus stays until the audit is completed.',
      tasks:whole(540,{stage:'qc', assignee:'hannah', progress:100}), taskSeq:1,
      history:[{t:now-44*H, who:'tyler', what:'Assigned to Hannah W. for transcription'},{t:now-4*H, who:'hannah', what:'Transcription complete — needs a QC reviewer'}]}),
    mk({id:'LX-2057', rtype:'translation', lang:'French', kind:'Email', title:'Lyon_office_wire_instructions_FINAL.eml', priority:'routine', units:{type:'pages', total:2},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-5*H, dueAt:now+3*D,
      text:'Le virement de 142 500 € sera effectué vendredi. Merci de ne pas en parler au service finance avant la clôture.',
      machine:'The transfer of €142,500 will be made on Friday. Please do not mention it to the finance department before the close.',
      note:'Who is being kept out of the loop, and why.'}),
    mk({id:'LX-2055', rtype:'transcription', lang:'Arabic', kind:'Video', title:'AlNour_warehouse_meeting_2026-11-28.mp4', priority:'priority', units:{type:'time', total:1260},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-9*H, dueAt:now+22*H,
      text:'نحتاج إلى نقل البضاعة قبل التفتيش. المخزن الثاني فارغ الآن.',
      machine:'We need to move the goods before the inspection. The second warehouse is empty now.',
      note:'Two speakers. Anything about the inspection date.',
      tasks:[{n:1, start:0, end:600, stage:'translation', assignee:'amira', qc:'yusuf', progress:33, note:'Both speakers'},
             {n:2, start:600, end:1260, stage:'translation', assignee:'emre', qc:'amira', progress:10}], taskSeq:2,
      history:[{t:now-7*H, who:'tyler', what:'Split into 2 tasks: 0:00–10:00 (Amira H.), 10:00–21:00 (Emre K.)'}]}),
    mk({id:'LX-2056', rtype:'transcription', lang:'Turkish', kind:'Voice note', title:'Demir_voice_note_unknown_number.m4a', priority:'priority', units:{type:'time', total:48},
      from:'Kwame O.', who:'diego', caseId:'21-0934', createdAt:now-20*H, dueAt:now+4*H,
      text:'Paketi Selin’e yükledik. Kaptan sorun çıkarmaz, parasını aldı.',
      machine:'We loaded the package onto the Selin. The captain won’t cause trouble, he got his money.'}),
    mk({id:'LX-2054', rtype:'translation', lang:'Spanish', kind:'Document', title:'Contrato_de_servicios_Helios_2026.pdf', priority:'flash', units:{type:'pages', total:14},
      from:'Maya O.', who:'diego', caseId:'22-1187', createdAt:now-2*D, dueAt:now+5*H,
      text:'El pago se realizará a través de una cuenta en Chipre, con renovación automática salvo aviso con 90 días de antelación.',
      machine:'Payment will be made through an account in Cyprus, with automatic renewal unless notice is given 90 days in advance.',
      note:'Payment terms and any named banks.'}),
    mk({id:'LX-2043', rtype:'translation', lang:'Russian', kind:'Document', title:'Odessa_port_customs_declaration.pdf', priority:'priority', units:{type:'pages', total:4},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-4*D, dueAt:now-26*H,
      text:'Груз: запчасти. Отправитель: ООО «Меридиан».', machine:'Cargo: spare parts. Sender: Meridian LLC.',
      tasks:whole(4,{stage:'translation', assignee:'hannah', progress:75}), taskSeq:1,
      history:[{t:now-3*D, who:'tyler', what:'Assigned to Hannah W. for translation'}]}),
    mk({id:'LX-2053', rtype:'qc', lang:'German', kind:'Document', title:'Handelsregister_Vantage_GmbH_extract_translated.docx', priority:'priority', units:{type:'pages', total:3},
      from:'Jonas R.', who:'lena', caseId:'22-1187', createdAt:now-3*D, dueAt:now+14*H,
      text:'Geschäftsführer: R. Hale. Gesellschafter: Meridian Holdings Ltd., Limassol (100 %).',
      machine:'Managing director: R. Hale. Shareholder: Meridian Holdings Ltd., Limassol (100%).',
      note:'Officers and ownership.'}),
    mk({id:'LX-2052', rtype:'translation', lang:'Russian', kind:'SMS', title:'Warehouse7_driver_sms_export.txt', priority:'priority', units:{type:'messages', total:18},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-26*H, dueAt:now-2*D,
      text:'Груз забрали. Водитель говорит, что номера сменили в Одессе.',
      machine:'The cargo has been picked up. The driver says the plates were changed in Odessa.',
      tasks:whole(18,{stage:'translation', assignee:'dmitri', progress:40}), taskSeq:1,
      history:[{t:now-20*H, who:'tyler', what:'Assigned to Dmitri S. for translation'}]}),
    mk({id:'LX-2041', rtype:'translation', lang:'Arabic', kind:'Chat', title:'WhatsApp_AlNour_group_export.txt', priority:'flash', units:{type:'messages', total:120},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-3*D, dueAt:now+3*H,
      text:'الشاحنة الثانية جاهزة. لا تستخدموا الهاتف القديم بعد اليوم.',
      machine:'The second truck is ready. Do not use the old phone after today.',
      note:'Any phone numbers or vehicle details.',
      tasks:whole(120,{stage:'format', assignee:'amira', qc:'yusuf', progress:100}), taskSeq:1,
      history:[{t:now-3*D, who:'tyler', what:'Assigned to Amira H. for translation'},{t:now-30*H, who:'tyler', what:'Assigned to Yusuf R. for QC'},{t:now-1*H, who:'yusuf', what:'QC passed — needs a formatter'}]}),
    mk({id:'LX-2040', rtype:'translation', lang:'Russian', kind:'Document', title:'Meridian_LLC_charter_and_amendments.pdf', priority:'priority', units:{type:'pages', total:16},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-4*D, dueAt:now+16*H,
      text:'Единственный участник общества: Meridian Holdings Ltd. (Кипр).',
      machine:'Sole member of the company: Meridian Holdings Ltd. (Cyprus).',
      note:'Directors, members and any changes of ownership.',
      tasks:[{n:1, start:0, end:8, stage:'qc', assignee:'dmitri', progress:100},{n:2, start:8, end:16, stage:'translation', assignee:'hannah', qc:'dmitri', progress:60}], taskSeq:2,
      history:[{t:now-4*D, who:'tyler', what:'Split into 2 tasks: Pages 1–8 (Dmitri S.), Pages 9–16 (Hannah W.)'},{t:now-3*H, who:'dmitri', what:'Task 1 translation complete — needs a QC reviewer'}]}),
    mk({id:'LX-2039', rtype:'translation', lang:'Turkish', kind:'Document', title:'Mersin_port_authority_letter.docx', priority:'routine', units:{type:'pages', total:2},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-5*D, dueAt:now+2*D,
      text:'Konteyner MSKU 448210 gümrük denetimi için bekletilmektedir.',
      machine:'Container MSKU 448210 is being held for customs inspection.',
      tasks:whole(2,{stage:'format', assignee:'emre', qc:'yusuf', progress:100}), taskSeq:1,
      history:[{t:now-5*D, who:'tyler', what:'Assigned to Emre K. for translation'},{t:now-2*D, who:'tyler', what:'Assigned to Yusuf R. for QC'},{t:now-6*H, who:'yusuf', what:'QC passed — needs a formatter'}]}),
    mk({id:'LX-2038', rtype:'qc', lang:'French', kind:'Document', title:'Geneva_notary_deed_EN_vendor.docx', priority:'routine', units:{type:'pages', total:7},
      from:'Maya O.', who:'maya', caseId:'22-1187', createdAt:now-6*D, dueAt:now+36*H,
      text:'Les parts sont cédées à la société Aurelia SA pour un franc symbolique.',
      machine:'The shares are transferred to Aurelia SA for a symbolic franc.',
      note:'Vendor translation — formatting to match the original deed.',
      tasks:whole(7,{stage:'format', qc:'claire', progress:100}), taskSeq:1,
      history:[{t:now-5*D, who:'tyler', what:'Assigned to Claire D. for QC'},{t:now-20*H, who:'claire', what:'QC passed — needs a formatter'}]}),
    mk({id:'LX-2037', rtype:'translation', lang:'Spanish', kind:'Email', title:'Helios_CFO_to_Cyprus_bank.eml', priority:'priority', units:{type:'pages', total:2},
      from:'Maya O.', who:'diego', caseId:'22-1187', createdAt:now-2*D, dueAt:now+9*H,
      text:'Adjunto las instrucciones firmadas. Por favor, no copien a la auditoría externa.',
      machine:'Attached are the signed instructions. Please do not copy the external audit.',
      tasks:whole(2,{stage:'qc', assignee:'lucia', qc:'tyler', progress:100}), taskSeq:1,
      history:[{t:now-2*D, who:'tyler', what:'Assigned to Lucía F. for translation'},{t:now-5*H, who:'tyler', what:'Assigned to Tyler C. for QC'}]}),
    mk({id:'LX-2036', rtype:'translation', lang:'French', kind:'Document', title:'Aurelia_SA_share_register.pdf', priority:'routine', units:{type:'pages', total:3},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-4*D, dueAt:now+2*D,
      text:'Actionnaire unique : Meridian Holdings Ltd., Limassol.',
      machine:'Sole shareholder: Meridian Holdings Ltd., Limassol.',
      tasks:whole(3,{stage:'format', assignee:'claire', qc:'lucia', fmt:'tyler', progress:100}), taskSeq:1,
      history:[{t:now-4*D, who:'tyler', what:'Assigned to Claire D. for translation'},{t:now-1*D, who:'lucia', what:'QC passed'},{t:now-20*H, who:'tyler', what:'Assigned to Tyler C. for formatting'}]}),
    mk({id:'LX-2051', rtype:'qc', lang:'French', kind:'Document', title:'Meridian_board_minutes_Q3_EN.docx', priority:'priority', units:{type:'pages', total:9},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-3*D, dueAt:now+8*H,
      text:'Le conseil approuve le transfert des actifs vers la filiale chypriote avant la fin du trimestre.',
      machine:'The board approves the transfer of assets to the Cypriot subsidiary before the end of the quarter.',
      note:'Vendor translation — check names and figures against the original.',
      history:[{t:now-3*H, who:'tyler', what:'Vendor translation received — needs a QC reviewer'}]}),
    mk({id:'LX-2059', rtype:'interpretation', lang:'Turkish', kind:'Session', title:'Witness interview — Selin crew member', priority:'priority', units:{type:'time', total:5400},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-3*H, dueAt:now+2*D,
      session:{when:now+2*D, duration:90, mode:'Video call', where:'Teams link sent to the interpreter', with:'Kwame O. and the witness'},
      note:'Witness speaks Turkish only. Expect place names around Mersin.'}),
    mk({id:'LX-2042', rtype:'interpretation', lang:'Arabic', kind:'Session', title:'Phone call — Port Said harbour master', priority:'flash', units:{type:'time', total:2700},
      from:'Jonas R.', who:'maya', caseId:'21-0934', createdAt:now-30*H, dueAt:now+20*H,
      session:{when:now+20*H, duration:45, mode:'Phone', where:'Bridge line +1 (212) 555-0190', with:'Jonas R.'},
      tasks:whole(2700,{stage:'scheduled', assignee:'amira'}), taskSeq:1,
      history:[{t:now-26*H, who:'tyler', what:'Assigned to Amira H. for interpretation'}]}),
    mk({id:'LX-2050', rtype:'translation', lang:'Arabic', kind:'Document', title:'MV_Selin_shipping_manifest.pdf', priority:'priority', units:{type:'pages', total:6},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-2*D, dueAt:now-12*H,
      text:'الحمولة: قطع غيار آلات زراعية — ١٢ صندوقاً. المرسل إليه: شركة النور للتجارة، مرسين.',
      machine:'Cargo: agricultural machinery spare parts — 12 crates. Consignee: Al-Nour Trading Company, Mersin.',
      tasks:whole(6,{stage:'qc', assignee:'amira', qc:'claire', progress:100}), taskSeq:1,
      history:[{t:now-40*H, who:'tyler', what:'Assigned to Amira H. for translation'},{t:now-6*H, who:'amira', what:'Translation complete'},{t:now-5*H, who:'tyler', what:'Assigned to Claire D. for QC'}]}),
    mk({id:'LX-2048', rtype:'translation', lang:'Spanish', kind:'Document', title:'Banco_Atlantico_statements_Jan-Jun_2026.pdf', priority:'priority', units:{type:'pages', total:12},
      from:'Maya O.', who:'diego', caseId:'22-1187', createdAt:now-30*H, dueAt:now+18*H,
      text:'Transferencia recibida: 98.000 € — ordenante: Meridian Holdings Ltd. Concepto: consultoría.',
      machine:'Transfer received: €98,000 — originator: Meridian Holdings Ltd. Description: consulting.',
      note:'Every incoming transfer over €10,000.',
      tasks:[{n:1, start:0, end:6, stage:'translation', assignee:'lucia', qc:'claire', progress:50},{n:2, start:6, end:12, stage:'translation', assignee:'tyler', qc:'claire', progress:0}], taskSeq:2,
      history:[{t:now-26*H, who:'tyler', what:'Split into 2 tasks: Pages 1–6 (Lucía F.), Pages 7–12 (Tyler C.)'}]}),
    mk({id:'LX-2049', rtype:'translation', lang:'French', kind:'Chat', title:'Telegram_Geneva_contact_export.html', priority:'routine', units:{type:'messages', total:64},
      from:'Maya O.', who:'maya', caseId:'22-1187', createdAt:now-4*D, dueAt:now+28*H,
      text:'On se voit à Genève mardi. Apporte les clés USB, pas les ordinateurs.',
      machine:'See you in Geneva on Tuesday. Bring the USB keys, not the computers.',
      tasks:whole(64,{stage:'format', assignee:'claire', qc:'lucia', fmt:'claire'}), taskSeq:1,
      history:[{t:now-3*D, who:'tyler', what:'Assigned to Claire D. for translation'},{t:now-2*D, who:'tyler', what:'Assigned to Lucía F. for QC'},{t:now-1*D, who:'lucia', what:'QC passed'}]}),
    mk({id:'LX-2047', rtype:'translation', lang:'Spanish', kind:'Email', title:'Villa_Aurelia_caretaker.eml', priority:'routine', units:{type:'pages', total:1},
      from:'Kwame O.', who:'diego', caseId:'22-1187', createdAt:now-6*D, dueAt:now-2*D,
      text:'La villa está lista. Las llaves están con la abogada, no con el guardia.',
      machine:'The villa is ready. The keys are with the lawyer, not with the guard.',
      translation:'The villa is ready. The keys are with the lawyer (female), not with the guard.',
      tasks:whole(1,{stage:'complete', assignee:'lucia', qc:'claire', fmt:'lucia', completedAt:now-2*D}), taskSeq:1}),
    mk({id:'LX-2044', rtype:'translation', lang:'Russian', kind:'Document', title:'Ledger_page_2_scan.jpg', priority:'priority', units:{type:'pages', total:1},
      from:'Jonas R.', who:'maya', caseId:'22-1187', createdAt:now-8*D, dueAt:now-4*D,
      text:'Партия 15 — оплачено через Кипр.', machine:'Batch 15 — paid via Cyprus.', translation:'Batch 15 — paid through Cyprus.',
      tasks:whole(1,{stage:'complete', assignee:'dmitri', qc:'hannah', fmt:'dmitri', completedAt:now-4*D}), taskSeq:1}),
    mk({id:'LX-2046', rtype:'translation', lang:'Turkish', kind:'Document', title:'Mersin_freight_invoice_0921.pdf', priority:'routine', hold:'cancelled', units:{type:'pages', total:2},
      from:'Kwame O.', who:'lena', caseId:'21-0934', createdAt:now-5*D, dueAt:now-1*D, heldAt:now-3*D, holdReason:'Duplicate of an English copy already in the case file.',
      text:'Navlun bedeli: 4.800 USD. Ödeme vadesi: 30 gün.', machine:'Freight cost: 4,800 USD. Payment term: 30 days.'}),
    mk({id:'LX-2045', rtype:'transcription', lang:'German', kind:'Audio', title:'Frankfurt_bank_officer_voicemail.wav', priority:'priority', hold:'on_hold', units:{type:'time', total:95},
      from:'Maya O.', who:'lena', caseId:'22-1187', createdAt:now-4*D, dueAt:now+2*D, heldAt:now-1*D, holdReason:'Waiting on a cleaner audio copy from the lab.',
      text:'Rufen Sie mich bitte vor Freitag zurück, es geht um die Überweisung nach Zypern.',
      machine:'Please call me back before Friday, it is about the transfer to Cyprus.',
      tasks:whole(95,{stage:'translation', assignee:'hannah'}), taskSeq:1}),
  ];
}
const LE_KEY = 'imin_le2_items_v10';
function leExtraSeeds(){
  const now = Date.now();
  const base = {valuable:true, hold:null, from:'Maya O.', who:'maya', caseId:'22-1187', taskSeq:1};
  return [
    {...base, id:'LX-2071', rtype:'translation', lang:'French', kind:'Image', title:'Lyon_warehouse_sign_photo.jpg', priority:'priority', units:{type:'regions', total:5},
      createdAt:now-6*H, dueAt:now+20*H, text:'ENTREPÔT 7 — ACCÈS RÉSERVÉ', machine:'WAREHOUSE 7 — RESTRICTED ACCESS', note:'Every sign in the photo, please. The caption matters most.',
      tasks:[{n:1, start:0, end:5, stage:'translation', assignee:'tyler', qc:'claire'}], history:[{t:now-5*H, who:'lena', what:'Assigned to Tyler C. for translation'}]},
    {...base, id:'LX-2072', rtype:'translation', lang:'Spanish', kind:'Chat', title:'Signal_Helios_backup_export.html', priority:'routine', units:{type:'messages', total:40}, segFail:true,
      createdAt:now-1*D, dueAt:now+3*D, text:'Mañana movemos el dinero a la cuenta nueva.', machine:'Tomorrow we move the money to the new account.',
      tasks:[{n:1, start:0, end:40, stage:'translation', assignee:'tyler', qc:'lucia'}], history:[{t:now-20*H, who:'lena', what:'Assigned to Tyler C. for translation'}]},
    {...base, id:'LX-2073', rtype:'translation', lang:'Spanish', kind:'Document', title:'Helios_shareholder_letter.pdf', priority:'priority', units:{type:'pages', total:3},
      createdAt:now-2*D, dueAt:now+30*H, text:'Los accionistas aprobaron la transferencia.', machine:'The shareholders approved the transfer.',
      tasks:[{n:1, start:0, end:3, stage:'translation', assignee:'tyler', qc:'lucia', started:true, progress:89, seedTargets:{3:'The transfer will be made to the Helios account.'},
        qcNote:{text:'Segment 4 drops “in Cyprus”. Please keep every place name.', by:'lucia', at:now-3*H}}],
      history:[{t:now-2*D, who:'lena', what:'Assigned to Tyler C. for translation'},{t:now-3*H, who:'lucia', what:'Returned to the translator'}]},
    // D-062: one completed and one in review, so the translator's In review and Completed tabs have something
    {...base, id:'LX-2074', rtype:'translation', lang:'Spanish', kind:'Document', title:'Helios_board_minutes_March.pdf', priority:'routine', units:{type:'pages', total:4},
      createdAt:now-9*D, dueAt:now-4*D, text:'La junta aprobó la venta.', machine:'The board approved the sale.',
      tasks:[{n:1, start:0, end:4, stage:'complete', assignee:'tyler', qc:'lucia', fmt:'tyler', progress:100, started:true, completedAt:now-5*D}],
      history:[{t:now-9*D, who:'lena', what:'Assigned to Tyler C. for translation'},{t:now-7*D, who:'tyler', what:'Translation complete'},{t:now-5*D, who:'lucia', what:'QC passed'}]},
    {...base, id:'LX-2076', rtype:'transcription', lang:'Arabic', kind:'Audio', title:'Port_radio_channel_16_capture.wav', priority:'routine', units:{type:'time', total:420},
      createdAt:now-6*D, dueAt:now+1*D, hold:'stopped', heldAt:now-2*D, heldBy:'tyler', holdReason:'Wrong file: this is the Mersin channel, not Latakia. Waiting on the right capture.',
      tasks:[{n:1, start:0, end:420, stage:'translation', assignee:'amira', qc:'yusuf', progress:30, started:true}],
      history:[{t:now-6*D, who:'lena', what:'Assigned to Amira H. for transcription'},{t:now-2*D, who:'tyler', what:'Stopped · Wrong file'}]},
    {...base, id:'LX-2075', rtype:'translation', lang:'French', kind:'Document', title:'Meridian_invoice_batch_14.pdf', priority:'priority', units:{type:'pages', total:6},
      createdAt:now-3*D, dueAt:now+2*D, text:'Facture n° 14 — virement reçu.', machine:'Invoice no. 14 — transfer received.',
      tasks:[{n:1, start:0, end:6, stage:'qc', assignee:'tyler', qc:'claire', progress:100, started:true}],
      history:[{t:now-3*D, who:'lena', what:'Assigned to Tyler C. for translation'},{t:now-8*H, who:'tyler', what:'Translation complete'}]},
  ];
}
function leLoadOwn(){ try{ const s=demoFresh(LE_KEY); if(Array.isArray(s)){ const add = leExtraSeeds().filter(x=>!s.some(i=>i.id===x.id)); return add.length ? [...s, ...add] : s; } }catch(e){}
  return [...leSeed(), ...leExtraSeeds()]; }
function leSaveOwn(list){ try{ localStorage.setItem(LE_KEY, JSON.stringify(list)); localStorage.setItem(LE_KEY+'_at', String(Date.now())); }catch(e){} try{ window.dispatchEvent(new CustomEvent('le2:change')); }catch(e){} }

// translation-store request → LE request
const PRI_HOURS = {flash:4, priority:24, routine:72};
function leFromTr(r){
  const created = r.createdAt || 0;
  // older requests without tasks: an in-progress or delivered one was worked as a single task
  let tasks = r.tasks;
  if(!tasks){
    const total = (r.units&&r.units.total) || 1;
    tasks = r.status==='in_progress' ? [{n:1, start:0, end:total, stage:'translation', assignee:'tyler'}]
      : r.status==='delivered' ? [{n:1, start:0, end:total, stage:'complete', assignee:'tyler', completedAt:created||null}] : [];
  }
  return {
    id:r.id, live:true, rtype:r.rtype||'translation', session:r.session, lang:r.lang, kind:r.kind||'Document', title:r.title, priority:r.priority||'routine', units:r.units,
    hold:r.hold||null, holdReason:r.holdReason, heldAt:r.heldAt, tasks, taskSeq:r.taskSeq||tasks.length,
    from:r.from||'Investigator', who:'lena', caseId:r.caseId||'—', createdAt:created, valuable:true,
    dueAt:r.dueAt || (created ? created+PRI_HOURS[r.priority||'routine']*H : null), dueLabel:r.due,
    text:r.text, machine:r.machine, note:r.note, translation:r.translation, history:r.history||[], source:r.source,
    formatting:r.formatting, knowledge:r.knowledge, scope:r.scope, parts:r.parts, team:r.team,
  };
}
// the signed-in manager (D-054)
const LE_ME = 'tyler';
const LE_NEED_FIELD = {translator:'assignee', interpreter:'assignee', qc:'qc', fmt:'fmt'};
// Claim (managers only): put yourself on whatever the request needs next. Split requests are claimed task by task on the request page.
function leClaim(item, flash){
  const clean = ts=>ts.map(({rtype, ...x})=>x);
  if(!item.tasks.length){
    const f = item.rtype==='qc' ? 'qc' : 'assignee';
    leUpdate(item, {tasks:[{n:1, start:0, end:leUnits(item).total, stage:leFirstStage(item.rtype), assignee:f==='assignee'?LE_ME:null, qc:f==='qc'?LE_ME:null, fmt:null, progress:0}]});
  } else {
    const k = item.tasks.findIndex(x=>leTaskNeeds(x)); if(k<0) return false;
    const f = LE_NEED_FIELD[leTaskNeeds(item.tasks[k])]; if(!f) return false;
    leUpdate(item, {tasks:clean(item.tasks.map((x,i)=>i===k?{...x, [f]:LE_ME}:x))});
  }
  flash && flash('Claimed · '+item.id+' is with you'); return true;
}
// D-064: tell the requester about changes to a request they made (picked up, delivered, due/priority, hold)
function leNotifyRequester(item, patch){
  if(typeof reqNotify!=='function' || item.from!=='Tyler C.') return;
  const base = {reqId:item.id, title:item.title, who:'The language team'};
  const before = leView(item), after = leView({...item, ...patch});
  const has = v=>v.tasks.some(t=>t.assignee || t.qc);
  if(patch.tasks && !has(before) && has(after)){ const t = after.tasks.find(x=>x.assignee||x.qc);
    reqNotify({...base, kind:'assigned', who:LE_TEAM_BY_ID[t.assignee||t.qc].name, verb:'picked up'}); }
  if(patch.tasks && before.stage!=='complete' && after.stage==='complete') reqNotify({...base, kind:'delivered', verb:'delivered', tail:' · ready to review'});
  if('hold' in patch && patch.hold!==item.hold){
    const why = patch.holdReason ? ' — '+patch.holdReason : '';
    if(patch.hold==='on_hold') reqNotify({...base, kind:'hold', verb:'put', tail:' on hold'+why});
    else if(patch.hold==='cancelled') reqNotify({...base, kind:'hold', verb:'cancelled', tail:why});
    else if(patch.hold==='stopped') reqNotify({...base, kind:'hold', verb:'stopped work on', tail:why});
    else if(!patch.hold) reqNotify({...base, kind:'hold', verb:item.hold==='on_hold'?'resumed':'reopened', tail:''});
  }
  if(('dueAt' in patch && patch.dueAt!==item.dueAt) || ('priority' in patch && patch.priority!==item.priority)){
    const d = patch.dueAt || item.dueAt, pri = patch.priority || item.priority;
    reqNotify({...base, kind:'due', verb:'moved the due date of', tail:' to '+LE_DATE(d)+(pri!==item.priority?' · now '+(TR_PRIORITY[pri]||{label:pri}).label:'')});
  }
}
function leUpdate(item, patch){
  // D-094: a task's board card shows when it reached its current step
  if(patch.tasks){ const now=Date.now();
    patch = {...patch, tasks:patch.tasks.map(t=>{ const o=(item.tasks||[]).find(x=>x.n===t.n);
      return !o || leBoardCol(o)!==leBoardCol(t) ? {...t, stageAt:now} : t; })}; }
  if(item.live){
    leNotifyRequester(item, patch);
    const p = {...patch};
    if(patch.tasks){
      const v = leView({...item, ...patch});
      p.status = v.stage==='complete' ? 'delivered' : v.tasks.length ? 'in_progress' : 'new';
      if(v.stage==='complete' && !item.translation) p.translation = item.machine || 'Reviewed translation delivered by the language team.';
      const firstT = v.tasks.find(t=>t.assignee); if(firstT) p.translator = LE_TEAM_BY_ID[firstT.assignee].name;
    }
    trUpdate(item.id, p);
  } else {
    leSaveOwn(leLoadOwn().map(i=>i.id===item.id?{...i, ...patch}:i));
  }
}
// change one task; returns nothing — the store event re-renders everyone
function leTaskUpdate(item, n, patch, what){
  const tasks = item.tasks.map(t=>t.n===n?{...t, ...patch}:t).map(({rtype, ...x})=>x);
  leUpdate(item, what ? {tasks, history:[...(item.history||[]), {t:Date.now(), who:'tyler', what}]} : {tasks});
}
function useLeItems(){
  const tr = useTranslations();
  const [own,setOwn] = React.useState(leLoadOwn);
  React.useEffect(()=>{
    const h=()=>setOwn(leLoadOwn());
    window.addEventListener('le2:change',h); window.addEventListener('storage',h);
    return ()=>{ window.removeEventListener('le2:change',h); window.removeEventListener('storage',h); };
  },[]);
  return React.useMemo(()=>[...tr.map(leFromTr), ...own].map(leView), [tr, own]);
}

// ---------- small helpers ----------
function leAgo(t){
  if(!t) return 'Earlier';
  const d = Date.now()-t;
  if(d<H) return Math.max(1,Math.round(d/60e3))+'m ago';
  if(d<D) return Math.round(d/H)+'h ago';
  const n=Math.round(d/D); return n===1?'Yesterday':n+' days ago';
}
function leDue(i){
  if(!i.dueAt) return {label:i.dueLabel||'—', tone:'var(--secondary-foreground)'};
  const d = i.dueAt-Date.now();
  if(d<0) return {label:'Overdue '+leAgo(i.dueAt).replace(' ago',''), tone:'var(--destructive-hover)'};
  if(d<H) return {label:'Due in '+Math.max(1,Math.round(d/60e3))+'m', tone:'var(--destructive-hover)'};
  if(d<D) return {label:'Due in '+Math.round(d/H)+'h', tone:d<6*H?'var(--destructive-hover)':'var(--warning-foreground)'};
  return {label:'Due in '+Math.round(d/D)+'d', tone:'var(--secondary-foreground)'};
}
function LeAvatar({id, size=26}){
  const m = LE_TEAM_BY_ID[id]; if(!m) return null;
  return <span className="av" data-person={id} style={{width:size,height:size,fontSize:size*.38,fontWeight:'var(--weight-semibold)',boxShadow:'none'}}>{m.initials}</span>;
}
function LePill({m, children}){ return <StatusPill m={m} variant="label">{children}</StatusPill>; }
function LeLevel({level}){
  return (
    <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}} aria-label={LE_LEVELS[level]+' ('+level+' of 5)'}>
      <span aria-hidden="true" style={{display:'inline-flex',gap:'var(--space-0-5)'}}>
        {[1,2,3,4,5].map(n=><span key={n} style={{width:6,height:6,borderRadius:2,background:n<=level?'var(--primary)':'var(--border)'}}></span>)}
      </span>
      <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>{LE_LEVELS[level]}</span>
    </span>
  );
}
function LeCapBar({load, m}){
  const c = LE_CAP[load.state];
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',minWidth:0}}>
      <div style={{flex:1,height:6,borderRadius:3,background:'var(--secondary)',overflow:'hidden',minWidth:40}}>
        <div style={{width:Math.min(100,load.pct*100)+'%',height:'100%',background:c.color,borderRadius:3}}></div>
      </div>
      <span style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)',whiteSpace:'nowrap',fontVariantNumeric:'tabular-nums'}}>{m.leave?'—':load.hours+'/'+m.cap+'h'}</span>
    </div>
  );
}

// right-side slide-out
function LeDrawer({title, sub, icon, onClose, width=560, children, head, lead, onBack, backLabel}){
  return (
    <Dialog side="right" size={width} label={title} onClose={onClose}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
          {onBack && <button className="btn btn-ghost btn-icon" onClick={onBack} aria-label={backLabel||'Back'}><Icon name="chevron_left" size={18}/></button>}
          {lead || <span style={{width:36,height:36,borderRadius:9,background:'var(--primary-tint)',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={icon} size={18}/></span>}
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>{title}</div>
            {sub && <div className="muted" style={{fontSize:'var(--text-sm)'}}>{sub}</div>}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={18}/></button>
        </div>
        {head}
        <div style={{flex:1,overflowY:'auto',minHeight:0}}>{children}</div>
      </Dialog>
  );
}

// queue tabs and archive tabs use the design-system Segmented Control

// ---------- Archive drawer ----------
// D-063: Completed · Cancelled · Stopped, as Queue rows in the slide-out. Reopen puts a cancelled or stopped request back where it left off.
function LeArchive({items, onClose, onOpen, flash, role}){
  const [tab,setTab] = React.useState('completed');
  const [q,setQ] = React.useState('');
  const doneAt = i=>Math.max(0,...i.tasks.map(t=>t.completedAt||0)) || i.completedAt || 0;
  // translators see only requests they worked on (D-054)
  if(role==='translator') items = items.filter(i=>i.tasks.some(t=>[t.assignee,t.qc,t.fmt].includes(LE_ME)));
  const lists = {
    completed: items.filter(i=>!i.hold && i.stage==='complete').sort((a,b)=>doneAt(b)-doneAt(a)),
    cancelled: items.filter(i=>i.hold==='cancelled').sort((a,b)=>(b.heldAt||0)-(a.heldAt||0)),
    stopped:   items.filter(i=>i.hold==='stopped').sort((a,b)=>(b.heldAt||0)-(a.heldAt||0)),
  };
  const rows = lists[tab].filter(i=>!q.trim() || (i.title+' '+i.id+' '+i.lang+' '+i.from+' '+(i.holdReason||'')).toLowerCase().includes(q.trim().toLowerCase()));
  const manager = role!=='translator';
  const byWho = i=>{ const id = i.heldBy || ([...(i.history||[])].reverse().find(h=>/^(Cancelled|Stopped)/.test(h.what))||{}).who; return id && LE_TEAM_BY_ID[id] ? LE_TEAM_BY_ID[id].name : null; };
  function reopen(i){ leUpdate(i, {hold:null, holdReason:null, heldBy:null, history:[...(i.history||[]), {t:Date.now(), who:LE_ME, what:'Reopened'}]}); flash&&flash('Reopened · '+i.id+' is back in the queue where it left off'); }
  const people = i=>[...new Set(i.tasks.map(t=>t.assignee||t.qc).filter(Boolean))].map(id=>LE_TEAM_BY_ID[id].name).join(', ');
  return (
    <LeDrawer title="Archive" sub="Requests that are complete, cancelled or stopped" icon="archive" onClose={onClose} width={680}>
      <div style={{padding:'0 var(--space-5) var(--space-6)'}}>
        <QueueToolbar search={{value:q, onChange:setQ, placeholder:'Search the archive', label:'Search the archive'}}>
          <SegControl size="sm" label="Archive" value={tab} onChange={setTab}
            options={[['completed','Completed',null,lists.completed.length],['cancelled','Cancelled',null,lists.cancelled.length],['stopped','Stopped',null,lists.stopped.length]]}/>
        </QueueToolbar>
        <Queue label={'Archive · '+{completed:'Completed',cancelled:'Cancelled',stopped:'Stopped'}[tab]} rows={rows} rowKey={i=>i.id} actionsWidth="120px"
          columns={[{key:'file', label:'File', w:'minmax(0,1fr)'}, {key:'when', label:tab==='completed'?'Completed':tab==='cancelled'?'Cancelled':'Stopped', w:'124px'}]}
          empty={<div className="card"><EmptyState icon="archive" title={q?'No requests match':'Nothing here'}>{q?'Try another search.':{completed:'Completed requests show here.', cancelled:'No requests have been cancelled.', stopped:'No work has been stopped.'}[tab]}</EmptyState></div>}
          cells={i=>({
            file:<QueueTitle lead={<LeTypeIcon rt={i.rtype} size={32}/>} title={<LeFileName name={i.title} file={i.rtype!=='interpretation'}/>} titleAttr={i.title} onOpen={()=>onOpen(i.id)}
              meta={<>{i.id}{i.rtype!=='interpretation' && <> · <FileUid name={i.title}/></>} · {leLangPair(i)}{i.tasks.length>1?' · '+i.tasks.length+' tasks':''}{people(i)?' · '+people(i):''}</>}/>,
            when: tab==='completed'
              ? <QueueDate at={doneAt(i)?LE_DATE(doneAt(i)):'—'} sub={doneAt(i)?leAgo(doneAt(i)):null}/>
              : <QueueDate at={i.heldAt?LE_DATE(i.heldAt):'—'} sub={byWho(i)?'by '+byWho(i):i.heldAt?leAgo(i.heldAt):null}/>,
          })}
          actions={i=> tab!=='completed' && manager ? <QueueAction icon="undo" onClick={()=>reopen(i)}>Reopen</QueueAction> : <QueueAction onClick={()=>onOpen(i.id)}>View</QueueAction>}
          below={i=> tab!=='completed' && <div className="queue__note" style={{background:LE_HOLD[i.hold].tint}} title={i.holdReason||''}>
            <b style={{color:LE_HOLD[i.hold].color}}>Reason:</b> {i.holdReason||'No reason given.'}</div>}/>
      </div>
    </LeDrawer>
  );
}

// ---------- Add or change leave (D-066) ----------
// From/To date pickers, a type and an optional note. Applies straight away. Lists your work due in that time:
// it also shows on the manager's Need attention card.
function LeLeaveDialog({entry, initialFrom, who=LE_ME, onClose, flash}){
  const today = leIso(Date.now());
  const [from,setFrom] = React.useState(entry ? entry.from : initialFrom||'');
  const [to,setTo] = React.useState(entry ? entry.to : initialFrom||'');
  const [type,setType] = React.useState(entry ? entry.type : 'annual');
  const [note,setNote] = React.useState(entry ? entry.note||'' : '');
  const [tried,setTried] = React.useState(false);
  const items = useLeItems();
  const err = !from ? 'Choose the first day.' : !to ? 'Choose the last day.' : to<from ? 'The last day can’t be before the first.' : null;
  const clash = !err && leLeaveLoad().find(l=>l.who===who && (!entry || l.id!==entry.id) && l.from<=to && l.to>=from);
  const due = !err ? [] : null;
  if(!err) items.forEach(i=>{ if(i.hold || !i.dueAt) return; const d=leIso(i.dueAt);
    i.tasks.forEach(t=>{ if(leTaskOwner(t)===who && t.stage!=='complete' && d>=from && d<=to) due.push({i, t}); }); });
  function save(){
    setTried(true); if(err || clash) return;
    const rec = {id:entry?entry.id:'lv-'+Date.now().toString(36), who, from, to, type, note:note.trim()};
    leLeaveSave(entry ? leLeaveLoad().map(l=>l.id===entry.id?rec:l) : [...leLeaveLoad(), rec]);
    flash && flash((entry?'Leave updated':'Leave added')+' · '+leLeaveRange(rec)+(due.length?' · '+due.length+' due then, flagged to your manager':''));
    onClose();
  }
  function remove(){ leLeaveSave(leLeaveLoad().filter(l=>l.id!==entry.id)); flash && flash('Leave removed · '+leLeaveRange(entry)); onClose(); }
  const m = LE_TEAM_BY_ID[who];
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="lv-title">
      <div className="dlg-head"><div><div id="lv-title" className="dlg-title">{entry?'Change leave':'Add leave'}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{who===LE_ME?'Your team sees it on the calendar straight away.':m.full}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div style={{padding:'var(--space-4) var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3)'}}>
          <div><label htmlFor="lv-from" className="field-label">First day</label>
            <DatePicker id="lv-from" value={from} min={entry?undefined:today} invalid={tried&&!from} onChange={v=>{ setFrom(v); if(!to || to<v) setTo(v); }}/></div>
          <div><label htmlFor="lv-to" className="field-label">Last day</label>
            <DatePicker id="lv-to" value={to} min={from||today} invalid={tried&&(!to||to<from)} onChange={setTo}/></div>
        </div>
        {tried && err && <div role="alert" style={{fontSize:'var(--text-sm)',color:'var(--destructive-hover)',marginTop:'calc(-1 * var(--space-2))'}}>{err}</div>}
        {clash && <div role="alert" style={{fontSize:'var(--text-sm)',color:'var(--destructive-hover)',marginTop:'calc(-1 * var(--space-2))'}}>You already have leave on {leLeaveRange(clash)}. Change that one instead.</div>}
        <div><div id="lv-type" className="field-label">Type</div>
          <RadioCards labelledBy="lv-type" value={type} onChange={setType} columns={3} options={Object.entries(LE_LEAVE_TYPES).map(([k,v])=>({value:k, label:v.label}))}/></div>
        <div><label htmlFor="lv-note" className="field-label">Note <span className="muted" style={{fontWeight:'var(--weight-regular)'}}>(optional)</span></label>
          <input id="lv-note" className="tr-input" value={note} onChange={e=>setNote(e.target.value)} placeholder="e.g. Back on email in the afternoons"/></div>
        {due && due.length>0 && (
          <div className="tr-hint" role="note" style={{background:'var(--warning-subtle)',borderColor:'color-mix(in srgb, var(--warning-foreground) 25%, transparent)'}}>
            <Icon name="alert" size={16} style={{color:'var(--warning-foreground)',flex:'none',marginTop:1}}/>
            <div><div style={{fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1)'}}>{due.length} {due.length===1?'task is':'tasks are'} due while you’re away</div>
              {due.map(({i,t})=><div key={i.id+t.n} style={{fontSize:'var(--text-sm)'}}>{i.title}{i.tasks.length>1?' · Task '+t.n:''} <span className="muted">· {LE_DATE(i.dueAt)}</span></div>)}
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>Your translation manager will see these under Need attention.</div></div>
          </div>)}
      </div>
      <div className="dlg-foot">
        {entry && <button className="btn btn-danger" style={{marginRight:'auto'}} onClick={remove}><Icon name="trash" size={15}/>Remove leave</button>}
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}><Icon name="save" size={15}/>{entry?'Save changes':'Add leave'}</button></div>
    </Dialog>
  );
}

// ---------- Team drawer ----------
// D-062: click a person to see them: workload, languages, contact, then Assigned / In work / Completed
function LeTeam({items, onClose, onOpen, flash}){
  const [lang,setLang] = React.useState('All');
  const [who,setWho] = React.useState(null);
  const members = LE_TEAM.map(m=>({m, load:leLoad(m, items)}))
    .filter(x=>lang==='All' || leLevel(x.m, lang)>0)
    .sort((a,b)=> lang!=='All' ? leLevel(b.m,lang)-leLevel(a.m,lang) || a.load.pct-b.load.pct : a.load.pct-b.load.pct);
  const avail = LE_TEAM.filter(m=>leLoad(m,items).state==='open').length;
  if(who) return <LeMember m={LE_TEAM_BY_ID[who]} items={items} onClose={onClose} onBack={()=>setWho(null)} onOpen={onOpen} flash={flash}/>;
  return (
    <LeDrawer title="My team" sub={LE_TEAM.length+' linguists · '+avail+' with capacity'} icon="users" onClose={onClose} width={600}
      head={<div style={{padding:'var(--space-3) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}} role="group" aria-label="Filter by language">
        {['All',...TR_LANGS].map(l=>{
          const on=lang===l, n = l==='All'?LE_TEAM.length:LE_TEAM.filter(m=>leLevel(m,l)>0).length;
          return <button key={l} aria-pressed={on} onClick={()=>setLang(l)} className={'chip'+(on?' on':'')}>
            {l==='All'?'All languages':l} <span style={{opacity:.7}}>{n}</span></button>;
        })}
      </div>}>
      {members.map(({m,load})=>(
        <div key={m.id} style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
          <button className="le-member-row" onClick={()=>setWho(m.id)} aria-label={'See '+m.full+'’s work and details'}>
            <LeAvatar id={m.id} size={38}/>
            <div style={{flex:1,minWidth:0}}>
              <div className="le-member-row__name" style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)'}}>{m.name}{m.id==='tyler' && <span className="muted" style={{fontWeight:'var(--weight-regular)'}}> (you)</span>}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>{m.title} · {m.office}{m.leave?' · '+m.leave:''}</div>
            </div>
            <LePill m={LE_CAP[load.state]}/>
            <Icon name="chevron_right" size={16} style={{color:'var(--muted-foreground)',flex:'none'}}/>
          </button>
          <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1.3fr)',gap:'var(--space-5)',marginTop:'var(--space-3)',paddingLeft:'var(--space-12)'}}>
            <div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginBottom:'var(--space-1-5)'}}>Workload · {load.active} active</div>
              <LeCapBar load={load} m={m}/>
            </div>
            <div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginBottom:'var(--space-1-5)'}}>Languages</div>
              <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
                {m.langs.slice().sort((a,b)=>b[1]-a[1]).map(([l,lv])=>(
                  <div key={l} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)',fontSize:'var(--text-sm)',fontWeight:l===lang?600:500,color:'var(--foreground)'}}>
                    <span>{l}</span><LeLevel level={lv}/>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </LeDrawer>
  );
}

// one person in My team (D-062)
function LeMember({m, items, onClose, onBack, onOpen, flash}){
  const [tab,setTab] = React.useState('assigned');
  const load = leLoad(m, items), soon = leDueSoon(m, items), w = leMemberWork(m, items);
  const list = w[tab==='work'?'work':tab==='done'?'done':'assigned'];
  const stepName = st=>st.what==='QC' ? 'QC review' : st.what[0].toUpperCase()+st.what.slice(1);
  return (
    <LeDrawer title={m.full} sub={m.title+' · '+m.office} onClose={onClose} width={600} onBack={onBack} backLabel="Back to My team"
      lead={<LeAvatar id={m.id} size={40}/>}
      head={<div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'var(--space-5)'}}>
          <div>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2)',marginBottom:'var(--space-2)'}}>
              <h3 className="eyebrow" style={{margin:0}}>Workload</h3><LePill m={LE_CAP[load.state]}/>
            </div>
            <LeCapBar load={load} m={m}/>
            <div style={{fontSize:'var(--text-sm)',marginTop:'var(--space-2)',color:'var(--secondary-foreground)'}}>
              {m.leave ? 'On leave · '+m.leave : (load.active ? load.active+' active' : 'No active tasks')+(soon?' · '+soon+' due in 24h':'')}
            </div>
          </div>
          <div>
            <h3 className="eyebrow" style={{margin:'0 0 var(--space-2)'}}>Languages</h3>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
              {m.langs.slice().sort((a,b)=>b[1]-a[1]).map(([l,lv])=>(
                <div key={l} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)',fontSize:'var(--text-sm)'}}><span>{l}</span><LeLevel level={lv}/></div>))}
            </div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',flexWrap:'wrap'}}>
          <div style={{flex:1,minWidth:200,fontSize:'var(--text-sm)',display:'flex',flexDirection:'column',gap:'var(--space-1)'}}>
            <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><Icon name="mail" size={14} style={{color:'var(--muted-foreground)'}}/><a className="linkish" href={'mailto:'+m.email}>{m.email}</a></span>
            <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',color:'var(--secondary-foreground)'}}><Icon name="pin_loc" size={14} style={{color:'var(--muted-foreground)'}}/>{m.office}</span>
          </div>
          {m.id!==LE_ME && <button className="btn btn-secondary" onClick={()=>flash&&flash('Message to '+m.full+' started')}><Icon name="message" size={15}/>Message</button>}
        </div>
        <SegControl size="sm" label={m.name+'’s work'} value={tab} onChange={setTab} fill
          options={[['assigned','Assigned',null,w.assigned.length],['work','In work',null,w.work.length],['done','Completed',null,w.done.length]]}/>
      </div>}>
      {list.length ? list.map(({i,t,st,later},k)=>{
        const d = leDue(i);
        return (
          <button key={i.id+t.n+st.field+k} className="le-mwork" onClick={()=>onOpen(i.id)}>
            <LeTypeIcon rt={i.rtype} size={32}/>
            <span style={{flex:1,minWidth:0}}>
              <span style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{i.title}</span>
              <span className="muted" style={{display:'block',fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>
                {stepName(st)}{i.tasks.length>1?' · Task '+t.n+' ('+leRange(i,t.start,t.end)+')':''} · {leLangPair(i)} · {i.id}{later?' · after '+(st.field==='fmt'?'QC':'translation'):''}</span>
            </span>
            <span style={{textAlign:'right',flex:'none',fontSize:'var(--text-xs)',lineHeight:1.4}}>
              {tab==='done'
                ? <span className="muted">{t.completedAt ? 'Completed '+leAgo(t.completedAt).toLowerCase() : 'Passed on'}</span>
                : <><span style={{display:'block',color:d.tone,fontWeight:'var(--weight-medium)'}}>{d.label}</span>
                    {tab==='work' && st.field==='assignee' && <span className="muted">{leTaskPct(t)}% confirmed</span>}</>}
            </span>
            <Icon name="chevron_right" size={15} style={{color:'var(--muted-foreground)',flex:'none'}}/>
          </button>);
      }) : <div style={{padding:'var(--space-8) var(--space-5)'}}><EmptyState icon="check_circle" title={{assigned:'Nothing assigned', work:'Nothing in work', done:'Nothing completed yet'}[tab]}>
          {{assigned:'Tasks given to '+m.name+' that haven’t started show here.', work:'Tasks '+m.name+' has started show here.', done:'Steps '+m.name+' has finished show here.'}[tab]}</EmptyState></div>}
    </LeDrawer>
  );
}

// ⋮ more options on a queue row (portaled so the card's overflow doesn't clip it)
function LeRowMenu({item, role, onOpen, flash}){
  const log = what=>[...(item.history||[]), {t:Date.now(), who:'tyler', what}];
  const need = item.need, manager = role!=='translator';
  return (
    <Menu label={'Options for '+item.id} width={210}
      trigger={({props,open})=><button {...props} className="btn btn-secondary btn-icon btn-sm" aria-label={'More options for '+item.title}
        style={{flex:'none',background:open?'var(--secondary)':undefined}}><Icon name="dots-vertical" size={18}/></button>}
      items={[
        {icon:'eye', label:'View details', onSelect:()=>onOpen(item.id)},
        need && manager && {icon:'user', label:'Assign…', onSelect:()=>onOpen(item.id)},
        need && manager && {icon:'hand', label:'Claim', description:need==='several'?'Pick the task on the request page':'Assign it to yourself', onSelect:()=>{ if(need==='several' || !leClaim(item, flash)) onOpen(item.id); }},
        !need && manager && {icon:'user_plus', label:'Reassign…', onSelect:()=>onOpen(item.id)},
        {icon:'message', label:'Contact requestor', onSelect:()=>flash&&flash('Message to '+item.from+' about '+item.id+' started')},
        {icon:'link', label:'Copy link to request', onSelect:()=>{ try{ navigator.clipboard.writeText(location.href.split('#')[0]+'#'+item.id); }catch(e){} flash&&flash('Link copied · '+item.id); }},
        manager && 'sep',
        manager && !item.hold && {icon:'clock', label:'Place on hold', onSelect:()=>{ leUpdate(item, {hold:'on_hold', heldAt:Date.now(), heldBy:LE_ME, history:log('On hold')}); flash&&flash('On hold · '+item.id+' stays in the queue'); }},
        manager && {icon:'x', label:'Cancel request', danger:true, onSelect:()=>{ leUpdate(item, {hold:'cancelled', heldAt:Date.now(), heldBy:LE_ME, history:log('Cancelled')}); flash&&flash('Cancelled · '+item.id+' moved to Archive'); }},
      ]}/>
  );
}


// ---------- queue ----------
const LE_SEEN_KEY = 'imin_le2_seen';
const LE_DATE = t => new Date(t).toLocaleDateString('en-US',{weekday:'short', month:'short', day:'numeric'});

// how far the translators have got: confirmed share of the file (QC and later count as fully confirmed)
function leTaskPct(t){ return t.stage==='translation' ? (t.progress||0) : (t.stage==='unassigned' ? 0 : 100); }
function leConfirmed(r){
  const total = leUnits(r).total || 1;
  return Math.round(r.tasks.reduce((a,t)=>a+(t.end-t.start)*leTaskPct(t)/100,0)/total*100);
}
// status shown in the queue: what it needs, or where it is
const LE_QSTAT = {
  unassigned:{label:'New',            color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  awaittrans:{label:'Translation',    color:'var(--accent-hover)', tint:'#fff', ring:true},
  awaittranscr:{label:'Transcription',color:'var(--accent-hover)', tint:'#fff', ring:true},
  preevent:  {label:'Pre-event',      color:'var(--cat-orange)', tint:'#fff', ring:true},
  assigned:  {label:'Assigned',       color:'var(--accent-hover)', tint:'#fff', ring:true},
  translation:{label:'In translation',color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  transcription:{label:'In transcription',color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  scheduled: {label:'Scheduled',      color:'var(--accent-hover)', tint:'#fff', ring:true},
  session:   {label:'In session',     color:'var(--cat-orange)', tint:'var(--cat-orange-subtle)'},
  notes:     {label:'Notes due',      color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  needqc:    {label:'Awaiting QC',    color:'var(--warning-foreground)', tint:'var(--warning-subtle)', ring:true},
  qc:        {label:'In QC',          color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  needfmt:   {label:'Awaiting formatting',color:'var(--primary)', tint:'#fff', ring:true},
  format:    {label:'In formatting',  color:'var(--primary)', tint:'var(--primary-tint)'},
  complete:  {label:'Complete',       color:'var(--success-foreground)', tint:'var(--success-subtle)'},
};
function leTaskStat(t){
  // interpretation: everything before the session is "Pre-event"
  if(t.rtype==='interpretation') return (!t.assignee || t.stage==='scheduled' || t.stage==='unassigned') ? 'preevent' : t.stage;
  if(t.stage==='unassigned') return 'unassigned';
  // the translator was removed mid-translation: the task is still in Translation, waiting for someone
  if(t.rtype!=='qc' && !t.assignee) return t.rtype==='transcription' ? 'awaittranscr' : 'awaittrans';
  if(t.stage==='translation') return ((t.progress||0)>0 || t.started) ? (t.rtype==='transcription'?'transcription':'translation') : 'assigned';
  if(t.stage==='qc') return t.qc ? 'qc' : 'needqc';
  if(t.stage==='format') return t.fmt ? 'format' : 'needfmt';
  return 'complete';
}
function leReqStat(r){
  if(!r.tasks.length) return r.rtype==='interpretation' ? 'preevent' : 'unassigned';
  // the request takes its least-advanced task's status: a task still in translation keeps the request in translation even if another is in QC
  const order = ['unassigned','awaittrans','awaittranscr','preevent','assigned','translation','transcription','session','notes','needqc','qc','needfmt','format','complete'];
  return r.tasks.map(leTaskStat).sort((a,b)=>order.indexOf(a)-order.indexOf(b))[0];
}
function LeQStat({k, sub}){
  const m = LE_QSTAT[k];
  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:'var(--space-1)'}}>
      <StatusPill m={m}/>
      {sub && <span className="muted" style={{fontSize:'var(--text-xs)',paddingLeft:'var(--space-0-5)'}}>{sub}</span>}
    </div>
  );
}
function LeDueCell({r}){
  if(r.stage==='complete'){ const c = Math.max(0,...r.tasks.map(t=>t.completedAt||0));
    return <div style={{lineHeight:1.3}}><div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)'}}>{c?LE_DATE(c):'—'}</div><div className="muted" style={{fontSize:'var(--text-xs)'}}>completed</div></div>; }
  if(!r.dueAt) return <span className="muted" style={{fontSize:'var(--text-sm)'}}>{r.dueLabel||'—'}</span>;
  const d = r.dueAt-Date.now(), today = new Date().toDateString()===new Date(r.dueAt).toDateString();
  const sub = d<0 ? leAgo(r.dueAt).replace(' ago','').replace('Yesterday','1 day')+' overdue' : today ? 'due today' : 'in '+Math.max(1,Math.round(d/D))+'d';
  const tone = d<0 ? 'var(--destructive-hover)' : (today || d<D) ? 'var(--warning-foreground)' : 'var(--foreground)';
  return (
    <div style={{lineHeight:1.3}}>
      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:tone}}>{LE_DATE(r.dueAt)}</div>
      <div style={{fontSize:'var(--text-xs)',color:d<0||today||d<D?tone:'var(--muted-foreground)'}}>{sub}</div>
    </div>
  );
}

// request type in the queue: icon tile with the type's own tint
function LeTypeIcon({rt, size=34}){
  const t = TR_TYPES[rt] || TR_TYPES.translation;
  return <span role="img" aria-label={t.label} title={t.label} style={{width:size,height:size,borderRadius:8,background:t.tint,color:t.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={t.icon} size={Math.round(size*.5)}/></span>;
}
// long file names shorten in the middle so the extension always shows
function LeFileName({name, file=true}){
  const m = file && /^(.*?)(\.[A-Za-z0-9]{1,6})$/.exec(name||'');
  if(!m) return <span className="le-fname-base">{name}</span>;
  return <span className="le-fname"><span className="le-fname-base">{m[1]}</span><span className="le-fname-ext">{m[2]}</span></span>;
}
function leLangPair(r){
  if(r.rtype==='transcription') return r.lang+' transcript';
  if(r.rtype==='interpretation') return r.lang+' ↔ English';
  return r.lang+' → English';
}

// summary card that opens a list of what's behind the number
function LeStatCard({id, open, setOpen, icon, tone, tint, value, label, title, items, empty, footer}){
  const ref = React.useRef(null), on = open===id;
  React.useEffect(()=>{
    if(!on) return;
    const down = e=>{ if(!ref.current?.contains(e.target)) setOpen(null); };
    const key = e=>{ if(e.key==='Escape') setOpen(null); };
    document.addEventListener('mousedown',down); window.addEventListener('keydown',key);
    return ()=>{ document.removeEventListener('mousedown',down); window.removeEventListener('keydown',key); };
  },[on]);
  return (
    <div ref={ref} style={{position:'relative',minWidth:0}}>
      <button onClick={()=>setOpen(on?null:id)} aria-expanded={on} aria-controls={'le-pop-'+id} className="card"
        style={{width:'100%',display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3-5) var(--space-3-5) var(--space-3-5) var(--space-4)',textAlign:'left',fontFamily:'inherit',cursor:'pointer',
          border:'1px solid '+(on?'var(--border-strong)':'var(--border)'),boxShadow:on?'var(--shadow-md)':'var(--shadow-sm)',background:'#fff',transition:'.14s'}}>
        <span style={{width:38,height:38,borderRadius:10,background:tint,color:tone,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={icon} size={19}/></span>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:'block',fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',lineHeight:1.1,color:'var(--foreground)'}}>{value}</span>
          <span style={{display:'block',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',marginTop:'var(--space-0-5)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{label}</span>
        </span>
        <Icon name="chevron_down" size={16} style={{color:'var(--muted-foreground)',flex:'none',transition:'transform .15s',transform:on?'rotate(180deg)':'none'}}/>
      </button>
      {on && (
        <div id={'le-pop-'+id} role="region" aria-label={label} className="pop card"
          style={{position:'absolute',top:'calc(100% + 6px)',left:0,width:'max(100%, 320px)',zIndex:60,boxShadow:'var(--shadow-lg)',borderRadius:10,overflow:'hidden'}}>
          {title && <div className="muted" style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',padding:'var(--space-2-5) var(--space-3-5) var(--space-1-5)'}}>{title}</div>}
          <div style={{maxHeight:300,overflowY:'auto'}}>
            {items.length===0 && <div className="muted" style={{padding:'var(--space-3-5)',fontSize:'var(--text-sm)'}}>{empty}</div>}
            {items.map((it,n)=>(
              <div key={it.key} style={{padding:'var(--space-2-5) var(--space-3-5)',borderTop:n||title?'1px solid var(--border)':0,fontSize:'var(--text-sm)',lineHeight:1.45,color:'var(--foreground)'}}>
                {it.body}
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{it.meta}</div>
              </div>
            ))}
          </div>
          {footer && <div style={{padding:'var(--space-2) var(--space-3-5)',borderTop:'1px solid var(--border)',background:'var(--background)'}}>{footer}</div>}
        </div>
      )}
    </div>
  );
}

// filter popover: language, priority, file type (D-108: the shared FilterPopover)
function LeFilter({value, onChange}){
  return <FilterPopover title="Filter requests" value={value} onChange={onChange} groups={[
    {key:'langs', title:'Language', options:TR_LANGS.map(l=>[l,l])},
    {key:'pris', title:'Priority', options:[['flash','Flash'],['priority','Priority'],['routine','Routine']]},
    {key:'kinds', title:'File type', options:[['Document','Document'],['Email','Email'],['Audio','Audio & voice notes'],['Video','Video'],['SMS','SMS & chat']]}]}/>;
}
const LE_KIND_GROUP = {'Voice note':'Audio', Chat:'SMS'};

function LeQueue({items, role, onOpen, seenAt, markSeen, flash}){
  // D-054: translators see only requests they're part of (any task where they translate, QC or format), and can't claim
  const isTranslator = role==='translator';
  const termWait = useTermReqs().filter(r=>r.status==='pending');   // D-130: managers only, hidden at zero
  const [tab,setTab] = React.useState(isTranslator?'withme':'unassigned');
  React.useEffect(()=>{ setTab(isTranslator?'withme':'unassigned'); },[isTranslator]);
  const [filt,setFilt] = React.useState({langs:[], pris:[], kinds:[]});
  const [q,setQ] = React.useState('');
  const [sortDir,setSortDir] = React.useState(1);    // due date: 1 soonest first
  const [open,setOpen] = React.useState({});         // request id → tasks expanded
  const [card,setCard] = React.useState(null);       // which summary card is open
  const now = Date.now();
  const inMine = i=>i.tasks.some(t=>[t.assignee,t.qc,t.fmt].includes(LE_ME));
  const withMe = i=>i.tasks.some(t=>leTaskOwner(t)===LE_ME && t.stage!=='complete');
  const pool = isTranslator ? items.filter(inMine) : items;
  // D-063: on-hold requests stay in the queue (In progress / All, or With me); cancelled, stopped and complete are in the Archive
  const live = pool.filter(i=>(!i.hold || i.hold==='on_hold') && i.stage!=='complete');
  const active = live.filter(i=>!i.hold);
  // D-062: With me (yours to do now) · In review (you finished your part; QC or formatting has it) · Completed (last 30 days)
  const mineNow = live.filter(withMe), mineReview = active.filter(i=>!withMe(i));
  const mineDone = pool.filter(i=>!i.hold && i.stage==='complete' && Math.max(0,...i.tasks.map(t=>t.completedAt||0))>now-30*D)
    .sort((a,b)=>Math.max(0,...b.tasks.map(t=>t.completedAt||0))-Math.max(0,...a.tasks.map(t=>t.completedAt||0)));
  const unassigned = active.filter(i=>i.need);
  const inProgress = live.filter(i=>i.hold || !i.need);
  const fresh = active.filter(i=>i.createdAt>seenAt).sort((a,b)=>b.createdAt-a.createdAt);
  const due24 = active.filter(i=>i.dueAt && i.dueAt>=now && i.dueAt-now<D).sort((a,b)=>a.dueAt-b.dueAt);
  const qcWait = []; active.forEach(i=>i.tasks.forEach(t=>{ if(t.stage==='qc' && !t.qc) qcWait.push({r:i,t}); }));
  // needs attention: overdue, flash requests nobody has, and work sitting with someone on leave
  const attention = [];
  active.forEach(i=>{
    if(i.dueAt && i.dueAt<now) attention.push({r:i, why:'Overdue by '+leAgo(i.dueAt).replace(' ago','').replace('Yesterday','1 day')});
    else if(i.priority==='flash' && i.need) attention.push({r:i, why:'Flash request with no one assigned'});
    i.tasks.forEach(t=>{ const o=leTaskOwner(t); if(!o) return;
      if(LE_TEAM_BY_ID[o].leave) attention.push({r:i, why:(i.tasks.length>1?'Task '+t.n+' is':'It’s')+' with '+LE_TEAM_BY_ID[o].name+', who is on leave'});
      else if(i.dueAt){ const l=leLeaveBetween(o, Date.now(), i.dueAt); if(l) attention.push({r:i, why:'Due while '+LE_TEAM_BY_ID[o].name+' is away ('+leLeaveRange(l)+')'}); } });
  });

  const base = isTranslator ? (tab==='withme'?mineNow : tab==='review'?mineReview : mineDone)
    : tab==='unassigned'?unassigned : tab==='progress'?inProgress : live;
  const rows = base
    .filter(i=>!filt.langs.length || filt.langs.includes(i.lang))
    .filter(i=>!filt.pris.length || filt.pris.includes(i.priority))
    .filter(i=>!filt.kinds.length || filt.kinds.includes(LE_KIND_GROUP[i.kind]||i.kind))
    .filter(i=>!q.trim() || (i.title+' '+i.id+' '+i.from+' '+i.lang+' '+i.tasks.map(t=>t.assignee?LE_TEAM_BY_ID[t.assignee].name:'').join(' ')).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a,b)=>isTranslator&&tab==='done' ? 0 : ((a.dueAt||9e15)-(b.dueAt||9e15))*sortDir || LE_PRI_ORDER[a.priority]-LE_PRI_ORDER[b.priority]);
  const go = id=>{ setCard(null); onOpen(id); };
  const work = (id, n)=>{ setCard(null); window.__leWork && window.__leWork(id, n); };
  const link = (r)=> <button className="linkish" onClick={()=>go(r.id)} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:'var(--weight-medium)',textAlign:'left'}}>{r.title}</button>;
  const names = ids=>ids.map(id=>LE_TEAM_BY_ID[id].name).join(', ');

  // the one button a row needs
  function action(r, t){
    if(r.hold==='on_hold') return isTranslator ? <QueueAction onClick={()=>go(r.id)}>View</QueueAction>
      : <QueueAction icon="play" onClick={()=>{ leUpdate(r, {hold:null, holdReason:null, heldBy:null, history:[...(r.history||[]), {t:Date.now(), who:LE_ME, what:'Resumed'}]}); flash&&flash('Resumed · '+r.id); }}>Resume</QueueAction>;
    const st = t ? leTaskStat(t) : leReqStat(r);
    // the task this row stands for: the sub-row's, or the request's only (or my) task
    const tt = t || (r.tasks.length===1 ? r.tasks[0] : r.tasks.find(x=>leTaskOwner(x)===LE_ME));
    if(isTranslator){   // no claiming: preview, continue or review your own task, or view the request
      if(t && ![t.assignee,t.qc,t.fmt].includes(LE_ME)) return null;
      if(tt && tt.stage==='translation' && tt.assignee===LE_ME)
        return <QueueAction primary onClick={()=>work(r.id, tt.n)}>{tt.started||(tt.progress||0)>0?'Continue':'Preview'}</QueueAction>;
      if(tt && tt.stage==='qc' && tt.qc===LE_ME) return <QueueAction primary onClick={()=>work(r.id, tt.n)}>Review</QueueAction>;
      return <QueueAction onClick={()=>go(r.id)}>View</QueueAction>;
    }
    if(tt && st==='qc') return <QueueAction primary onClick={()=>work(r.id, tt.n)}>Review</QueueAction>;
    if(tt && tt.stage==='translation' && tt.assignee===LE_ME) return <QueueAction primary onClick={()=>work(r.id, tt.n)}>{tt.started||(tt.progress||0)>0?'Continue':'Preview'}</QueueAction>;
    const needsTranslator = t ? (st==='unassigned' || st==='awaittrans' || st==='awaittranscr') : (r.need==='translator' || r.need==='interpreter' || (r.rtype==='qc' && !r.tasks.length));
    if(needsTranslator || st==='needqc' || st==='needfmt') return <QueueAction primary icon="user" onClick={()=>go(r.id)}>Assign</QueueAction>;
    return <QueueAction onClick={()=>go(r.id)}>View</QueueAction>;
  }

  return (
    <div className="page" style={{paddingTop:'var(--space-6)',paddingBottom:'var(--space-16)'}}>
      {isTranslator ? (()=>{   // the translator's own cards (D-061)
        const mine = []; active.forEach(r=>r.tasks.forEach(x=>{ if(x.assignee===LE_ME && x.stage==='translation') mine.push({r, x}); }));
        const fresh = mine.filter(({x})=>!x.started && !(x.progress>0));
        const returned = mine.filter(({x})=>x.qcNote);
        const soon = mine.filter(({r})=>r.dueAt && r.dueAt>=now && r.dueAt-now<D);
        const fail = mine.filter(({r, x})=>r.segFail && !x.segOk && !x.free);
        const row = ({r, x}, meta)=>({key:r.id+x.n, body:<span><button className="linkish" onClick={()=>work(r.id, x.n)} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:'var(--weight-medium)',textAlign:'left'}}>{r.title}</button>{r.tasks.length>1?' · Task '+x.n:''}</span>, meta});
        return <div className="le-cards">
          <LeStatCard id="tnew" open={card} setOpen={setCard} icon="inbox" tone="var(--accent)" tint="var(--accent-subtle)" value={fresh.length} label="New tasks"
            empty="No new tasks." items={fresh.map(o=>row(o, leRange(o.r, o.x.start, o.x.end)+' · '+leDue(o.r).label))}/>
          <LeStatCard id="tret" open={card} setOpen={setCard} icon="undo" tone="var(--cat-orange)" tint="var(--cat-orange-subtle)" value={returned.length} label="Returned from QC"
            empty="Nothing was sent back." items={returned.map(o=>row(o, <span style={{color:'var(--cat-orange)'}}>{o.x.qcNote.text}</span>))}/>
          <LeStatCard id="tsoon" open={card} setOpen={setCard} icon="clock" tone="var(--warning-foreground)" tint="var(--warning-subtle)" value={soon.length} label="Due soon"
            empty="Nothing is due in the next 24 hours." items={soon.map(o=>row(o, <span style={{color:leDue(o.r).tone}}>{leDue(o.r).label}</span>))}/>
          <LeStatCard id="tfail" open={card} setOpen={setCard} icon="alert" tone="var(--destructive-hover)" tint="var(--destructive-subtle)" value={fail.length} label="Can’t segment"
            empty="Every file split into segments." items={fail.map(o=>row(o, 'Retry, or translate without segments'))}/>
        </div>; })() : (
      <div className="le-cards">
        <LeStatCard id="new" open={card} setOpen={setCard} icon="inbox" tone="var(--accent)" tint="var(--accent-subtle)"
          value={fresh.length} label="New requests" title={'Since your last visit '+leAgo(seenAt).toLowerCase()} empty="Nothing new since you were last here."
          items={fresh.map(r=>({key:r.id, body:<span><b style={{fontWeight:'var(--weight-semibold)'}}>{r.from}</b> requested {r.lang==='Arabic'?'an':'a'} {r.lang} translation for {link(r)}</span>, meta:leAgo(r.createdAt)+' · '+leTotalLabel(r)}))}
          footer={fresh.length>0 && <button className="linkish" onClick={()=>{ markSeen(); setCard(null); }} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontSize:'var(--text-sm)',fontFamily:'inherit'}}>Mark all as seen</button>}/>
        <LeStatCard id="due" open={card} setOpen={setCard} icon="clock" tone="var(--warning-foreground)" tint="var(--warning-subtle)"
          value={due24.length} label="Due in 24 hours" empty="Nothing is due in the next 24 hours."
          items={due24.map(r=>{ const d=leDue(r); return {key:r.id, body:<span>{link(r)}</span>,
            meta:<span><span style={{color:d.tone,fontWeight:'var(--weight-medium)'}}>{d.label}</span> · {r.lang} · {LE_QSTAT[leReqStat(r)].label}{r.owners.length?' · '+names(r.owners):''}</span>}; })}/>
        <LeStatCard id="qc" open={card} setOpen={setCard} icon="check_circle" tone="var(--warning-foreground)" tint="var(--warning-subtle)"
          value={qcWait.length} label="Ready for QC" empty="No translations are waiting for a QC reviewer."
          items={qcWait.map(({r,t})=>({key:r.id+t.n, body:<span>{link(r)}{r.tasks.length>1?' · Task '+t.n:''} is translated and needs a QC reviewer</span>,
            meta:'Translated by '+(t.assignee?LE_TEAM_BY_ID[t.assignee].name:'—')+' · '+r.lang}))}/>
        <LeStatCard id="attn" open={card} setOpen={setCard} icon="alert" tone="var(--destructive-hover)" tint="var(--destructive-subtle)"
          value={attention.length} label="Need attention" empty="Nothing needs your attention."
          items={attention.map((a,n)=>({key:a.r.id+n, body:<span>{link(a.r)}</span>, meta:<span style={{color:'var(--destructive-hover)'}}>{a.why}</span>}))}/>
        {termWait.length>0 && <LeStatCard id="terms" open={card} setOpen={setCard} icon="termbase" tone="var(--accent)" tint="var(--cat-blue-subtle)"
          value={termWait.length} label="Term requests" title="Approve them in the term base"
          items={termWait.map(r=>({key:r.id, body:<span><b style={{fontWeight:'var(--weight-semibold)'}}>{r.src}</b> → {r.tgt}</span>,
            meta:r.lang+' · '+(LE_TEAM_BY_ID[r.by]?LE_TEAM_BY_ID[r.by].name:r.by)+' · '+leAgo(r.at).toLowerCase()}))}
          footer={<button className="linkish" onClick={()=>{ setCard(null); window.__tbTab='le'; window.__setPage&&window.__setPage('termbase'); }} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontSize:'var(--text-sm)',fontFamily:'inherit'}}>Review in the term base</button>}/>}
      </div>)}

      <QueueToolbar search={{value:q, onChange:setQ, placeholder:'Search by file, language, person or ID', label:'Search the queue'}}>
        <SegControl size="sm" label="Queue" value={tab} onChange={setTab}
          options={(isTranslator ? [['withme','With me',mineNow.length],['review','In review',mineReview.length],['done','Completed',mineDone.length]]
            : [['unassigned','Unassigned',unassigned.length],['progress','In progress',inProgress.length],['all','All',live.length]]).map(([id,lb,n])=>[id,lb,null,n])}/>
        <LeFilter value={filt} onChange={setFilt}/>
      </QueueToolbar>

      <Queue label="Language requests" rows={rows} rowKey={r=>r.id} actionsWidth="230px"
        columns={[
          {key:'file', label:'File', w:'minmax(0,2.4fr)'},
          {key:'lang', label:'Language', w:'minmax(0,1fr)', hide:760},
          {key:'pri', label:'Priority', w:'92px'},
          {key:'due', label:'Due', w:'108px', sort:{dir:sortDir, onToggle:()=>setSortDir(d=>-d), label:'Sort by due date, '+(sortDir>0?'soonest':'latest')+' first'}},
          {key:'status', label:'Status', w:'150px'},
          {key:'who', label:'Assignees', w:'minmax(0,1fr)', hide:980},
        ]}
        empty={<div className="card"><EmptyState icon="check_circle" title={isTranslator&&!q ? ({withme:'Nothing is with you right now', review:'Nothing is in review', done:'Nothing completed in the last 30 days'}[tab]) : tab==='unassigned'&&!q&&!filt.langs.length?'Everything is assigned':'No requests match'}>
          {isTranslator&&!q ? {withme:'Tasks that are yours to translate, review or format show here.', review:'Work you’ve handed on shows here while QC or formatting has it.', done:'Requests you worked on show here for 30 days after they’re complete.'}[tab] : tab==='unassigned'&&!q?'New translation requests from investigators will land here.':'Try another filter or clear your search.'}</EmptyState></div>}
        cells={r=>{
          const split = r.tasks.length>1;
          const st = leReqStat(r), pct = leConfirmed(r);
          const sub = ['translation','transcription','qc','assigned'].includes(st) && r.tasks.length && r.rtype!=='interpretation' ? pct+'% confirmed' : null;
          return {
            file:<QueueTitle lead={<LeTypeIcon rt={r.rtype}/>} title={<LeFileName name={r.title} file={r.rtype!=='interpretation'}/>} titleAttr={r.title} onOpen={()=>go(r.id)}
              meta={<>{TR_TYPES[r.rtype].label} · {r.rtype==='interpretation' && r.session ? r.session.mode+' · '+LE_DATE(r.session.when)+', '+new Date(r.session.when).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})+' · '+r.session.duration+' min'
                : r.kind+' · '+(leUnits(r).type==='time'?leClock(leUnits(r).total):leTotalLabel(r))} · {r.id}{r.rtype!=='interpretation' && <> · <FileUid name={r.title}/></>}{split?' · '+r.tasks.length+' tasks':''}</>}/>,
            lang:<span style={{fontSize:'var(--text-sm)'}}>{leLangPair(r)}</span>,
            pri:<TrPriority k={r.priority}/>,
            who:<div style={{fontSize:'var(--text-sm)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}} title={names(r.owners)}>{names(r.owners)||<span className="muted">—</span>}</div>,
            due:<LeDueCell r={r}/>,
            status:r.hold ? <div style={{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:'var(--space-1)'}}><LePill m={LE_HOLD.on_hold}/>
                <span className="muted" style={{fontSize:'var(--text-xs)',paddingLeft:'var(--space-0-5)'}}>{leAgo(r.heldAt)}</span></div> : <LeQStat k={st} sub={sub}/>,
          };
        }}
        actions={r=>{
          // split requests are assigned task by task, so the request row has no Assign; tasks start expanded
          const split = r.tasks.length>1, expanded = split && open[r.id]!==false;
          return <>
            {split && !r.hold && <button className="btn btn-secondary" aria-expanded={!!expanded} onClick={()=>setOpen(o=>({...o,[r.id]:!expanded}))}>
              {r.tasks.length} tasks<Icon name="chevron_down" size={13} style={{transition:'transform .15s',transform:expanded?'rotate(180deg)':'none'}}/></button>}
            {(!split || r.hold) && action(r)}
            <LeRowMenu item={r} role={role} onOpen={go} flash={flash}/>
          </>;
        }}
        below={(r, SubRow)=> r.tasks.length>1 && !r.hold && open[r.id]!==false && r.tasks.slice().sort((a,b)=>a.start-b.start).map(t=>{
          const ts = leTaskStat(t), owner = leTaskOwner(t);
          return <SubRow key={t.n} cells={{
            file:<div style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}><b style={{fontWeight:'var(--weight-semibold)'}}>Task {t.n}</b><span className="muted"> · {leRange(r,t.start,t.end)}{t.note?' · '+t.note:''}</span></div>,
            who:<div style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{owner?LE_TEAM_BY_ID[owner].name:<span className="muted">—</span>}</div>,
            status:<LeQStat k={ts} sub={ts==='translation'||ts==='transcription'||ts==='qc'||ts==='assigned'?leTaskPct(t)+'% confirmed':null}/>,
          }} actions={<>{action(r,t)}<span style={{width:32,flex:'none'}}></span></>}/>;
        })}/>
    </div>
  );
}

// status pill for a request: what it needs, or where it is
// status pills everywhere use the workflow names from the queue and the Tasks board
function leStatPill(k){ return LE_QSTAT[k]; }
function LeStatus({r}){
  if(r.hold) return <LePill m={LE_HOLD[r.hold]}/>;
  return <LePill m={leStatPill(leReqStat(r))}/>;
}
function LeTaskStatus({t}){ return <LePill m={leStatPill(leTaskStat(t))}/>; }

// ---------- assignment: tasks on the request page ----------
const leSelSt = {width:'100%',height:32,borderRadius:6,border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)',fontSize:13,fontFamily:'inherit',background:'#fff'};

// range inputs in the file's own units (1-based pages/messages, m:ss for time)
function LeRangeInputs({item, value, onChange, idp}){
  const u = leUnits(item);
  const time = u.type==='time';
  const show = (v, end)=> time ? leClock(v) : String(end ? v : v+1);
  const [a,setA] = React.useState(show(value[0])), [b,setB] = React.useState(show(value[1], true));
  React.useEffect(()=>{ setA(show(value[0])); setB(show(value[1], true)); },[value[0], value[1]]);
  function commit(na, nb){
    const s = time ? leParseClock(na) : parseInt(na,10)-1, e = time ? leParseClock(nb) : parseInt(nb,10);
    onChange([s, e]);
  }
  const unit = time ? 'Time' : u.type==='pages' ? 'Pages' : 'Messages';
  const inp = {height:32,width:time?76:64,borderRadius:6,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontSize:13,fontFamily:'inherit',fontVariantNumeric:'tabular-nums'};
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
      <label htmlFor={idp+'-a'} className="field-label" style={{marginBottom:0}}>{unit}</label>
      <input id={idp+'-a'} value={a} inputMode={time?'text':'numeric'} onChange={e=>{ setA(e.target.value); commit(e.target.value, b); }} style={inp}/>
      <span className="muted" style={{fontSize:'var(--text-sm)'}}>to</span>
      <input aria-label={unit+' end'} value={b} inputMode={time?'text':'numeric'} onChange={e=>{ setB(e.target.value); commit(a, e.target.value); }} style={inp}/>
      <span className="muted" style={{fontSize:'var(--text-xs)'}}>of {time?leClock(u.total):u.total}</span>
    </div>
  );
}
function leRangeError(item, [s,e], others){
  const total = leUnits(item).total;
  if(isNaN(s) || isNaN(e)) return 'Enter a start and an end.';
  if(s<0 || e>total) return 'Must be within '+leRange(item,0,total)+'.';
  if(e<=s) return 'The end must come after the start.';
  return null;
}
function leOverlaps(item, [s,e], skipN){
  return item.tasks.filter(t=>t.n!==skipN && t.start<e && s<t.end).map(t=>'Task '+t.n);
}

// coverage bar: each task's part of the file, gaps in grey
function LeCoverage({item}){
  const total = leUnits(item).total || 1;
  return (
    <div>
      <div aria-hidden="true" style={{position:'relative',height:10,borderRadius:5,background:'repeating-linear-gradient(135deg,var(--seg-track) 0 5px,var(--border) 5px 10px)',overflow:'hidden'}}>
        {item.tasks.map(t=>(
          <span key={t.n} title={'Task '+t.n+' · '+leRange(item,t.start,t.end)} style={{position:'absolute',top:0,bottom:0,left:(t.start/total*100)+'%',width:((t.end-t.start)/total*100)+'%',
            background:LE_STAGE[t.stage].color,opacity:.85,borderRight:'2px solid #fff'}}></span>
        ))}
      </div>
      <div className="muted" style={{display:'flex',justifyContent:'space-between',fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>
        <span>{leUnits(item).type==='time'?'0:00':'1'}</span>
        <span>{Math.round(item.coverPct*100)}% in tasks</span>
        <span>{leUnits(item).type==='time'?leClock(total):total}</span>
      </div>
    </div>
  );
}

// people for one task: three steps, each set on its own (saves on change)
// options for the two-row people picker (D-062): name, then level · active tasks · due within a day
function leWhoOption({m, lv, load}, items, note, item){
  const soon = leDueSoon(m, items);
  const away = !m.leave && item && item.dueAt ? leLeaveBetween(m.id, Date.now(), item.dueAt) : null;   // D-066
  return {value:m.id, label:m.name, note:[m.id===LE_ME?'(me)':null, note].filter(Boolean).join(' '),
    lead:<LeAvatar id={m.id} size={28}/>, disabled:load.state==='leave',
    sub:LE_LEVELS[lv]+' · '+(m.leave ? 'On leave · '+m.leave : (load.active ? load.active+' active' : 'No active tasks')+(soon ? ' · '+soon+' due in 24h' : '')+(away ? ' · away '+leLeaveRange(away) : ''))};
}
function LeTaskPeople({item, t, items, role, flash, onBack}){
  const isTranslator = role==='translator';
  const sIdx = LE_STAGE_IDX[t.stage];
  const need = leTaskNeeds(t);
  const cands = (field)=> LE_TEAM.map(m=>({m, lv:leLevel(m,item.lang), load:leLoad(m,items)}))
    .filter(x=>x.lv>0 && !(field==='qc' && x.m.id===t.assignee) && !(field==='assignee' && x.m.id===t.qc))
    .sort((a,b)=>(a.load.state==='leave')-(b.load.state==='leave') || (a.load.state==='full')-(b.load.state==='full') || b.lv-a.lv || a.load.pct-b.load.pct);
  const label = 'Task '+t.n+(item.tasks.length>1?' ('+leRange(item,t.start,t.end)+')':'');
  function set(field, id){
    const st = leSteps(item.rtype).find(x=>x.field===field);
    const patch = {[field]:id||null};
    if(field==='assignee' && id && t.stage==='unassigned') patch.stage = leFirstStage(item.rtype);
    const what = id ? (id==='tyler'?'Claimed by Tyler C.':'Assigned to '+LE_TEAM_BY_ID[id].name)+' for '+st.what : st.label+' removed';
    leTaskUpdate(item, t.n, patch, what+(item.tasks.length>1?' · '+label:''));
    flash&&flash(what+' · '+item.id);
  }
  function claimBlock(field){
    if(leLevel(LE_TEAM_BY_ID.tyler, item.lang)===0) return 'you don’t know '+item.lang;
    if(field==='qc' && t.assignee==='tyler') return 'you translated it';
    if(field==='assignee' && t.qc==='tyler') return 'you’re the QC reviewer';
    return null;
  }
  function advance(){
    const [next, nextLabel] = leNext(t.stage, item.rtype);
    const patch = {stage:next};
    // formatting defaults to the original translator unless someone else was picked
    // formatting defaults to whoever did the first step (the QC reviewer on a QC Review)
    const firstDone = t.assignee || t.qc;
    if(next==='format' && !t.fmt && firstDone && !LE_TEAM_BY_ID[firstDone].leave) patch.fmt = firstDone;
    if(next==='complete') patch.completedAt = Date.now();
    const st = item.rtype==='interpretation' ? null : LE_STEP_BY_STAGE[next], gap = st && !(patch[st.field] || t[st.field]);
    const done = {qc:item.rtype==='transcription'?'Transcription complete':'Translation complete', format:'QC passed', complete:'Complete', session:'Session started', notes:'Session ended'}[next];
    leTaskUpdate(item, t.n, patch, done+(item.tasks.length>1?' · '+label:'')+(gap?' — needs a '+st.label.toLowerCase():''));
    const after = leView({...item, tasks:item.tasks.map(x=>x.n===t.n?{...x,...patch}:x)});
    if(after.stage==='complete'){ flash&&flash('Request complete · '+item.id); onBack(); }
    else if(gap) flash&&flash(done+' · '+(item.tasks.length>1?label+' is':item.id+' is')+' back in the queue for a '+st.label.toLowerCase());
    else if(st) flash&&flash(done+' · '+LE_TEAM_BY_ID[patch[st.field]||t[st.field]].name+' has it now');
    else flash&&flash(done+' · '+label);
  }
  return (
    <div>
      {leSteps(item.rtype).map((st,n)=>{
        const field = st.field, who = t[field];
        const stepIdx = LE_STAGE_IDX[st.stage];
        const past = item.rtype==='interpretation' ? t.stage==='complete' : (stepIdx<sIdx || t.stage==='complete');
        const current = item.rtype==='interpretation' ? (t.stage!=='complete' && t.stage!=='unassigned') : stepIdx===sIdx;
        const needsThis = need && LE_NEED[need].field===field;
        const list = cands(field), best = list.find(c=>c.load.state==='open'||c.load.state==='near');
        const id = 'le-'+item.id+'-'+t.n+'-'+field;
        return (
          <div key={field} style={{display:'grid',gridTemplateColumns:'92px minmax(0,1fr)',gap:'var(--space-2-5)',alignItems:'center',padding:'var(--space-1-5) 0'}}>
            <label htmlFor={id} style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',display:'flex',flexDirection:'column',lineHeight:1.3}}>
              <span style={{fontWeight:'var(--weight-semibold)'}}>{st.label}</span>
              {past ? <span style={{fontSize:'var(--text-xs)',color:'var(--success-foreground)'}}>Done</span>
                : current && who ? <span style={{fontSize:'var(--text-xs)',color:'var(--accent)',fontWeight:'var(--weight-semibold)'}}>Working now</span>
                : needsThis ? <span style={{fontSize:'var(--text-xs)',color:LE_NEED[need].color,fontWeight:'var(--weight-semibold)'}}>Needed now</span>
                : field==='fmt' && !who ? <span style={{fontSize:'var(--text-xs)'}}>Defaults to translator</span> : null}
            </label>
            {isTranslator ? (
              who ? <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><LeAvatar id={who} size={24}/>{LE_TEAM_BY_ID[who].name}</div>
              : <span className="muted" style={{fontSize:'var(--text-sm)'}}>{needsThis?'Waiting for a translation manager to assign':'Not assigned yet'}</span>
            ) : (
              // two-row picker (D-062): name, then level for this language · active tasks · due within a day
              <ListSelect id={id} value={who||''} disabled={past} onChange={v=>set(field, v)} label={st.label+' for '+label}
                placeholder={needsThis?'Choose a '+st.label.toLowerCase()+'…':'Not assigned yet'} tone={needsThis?LE_NEED[need].color:null}
                options={[
                  ...(who && field!=='assignee' ? [{value:'', label:'Not assigned', sub:'Take '+LE_TEAM_BY_ID[who].name+' off this step'}] : []),
                  ...list.map(c=>({...leWhoOption(c, items, field==='fmt'&&c.m.id===t.assignee?'· translator':null, item), disabled:c.load.state==='leave' && c.m.id!==who}))]}/>
            )}
          </div>
        );
      })}
      {/* D-060: translation and QC finish in the task editor (Submit for QC, Approve QC), not here; formatting and interpretation steps still advance here */}
      {item.rtype!=='interpretation' && (t.stage==='translation' || t.stage==='qc') && (t.assignee || t.qc) && (()=>{
        const mine = t.stage==='translation' ? t.assignee===LE_ME : (t.qc===LE_ME || role!=='translator');
        if(leTaskOwner(t)===LE_ME) return null;   // D-062: your own task's button is on the Your task card at the top
        const label = t.stage==='qc' ? (mine?'Review QC':'Open task') : !mine ? 'Open task' : (t.started||(t.progress||0)>0) ? 'Continue translating' : 'Preview and start';
        return <button className={'btn '+(mine?'btn-primary':'btn-secondary')} style={{width:'100%',marginTop:'var(--space-2)'}} onClick={()=>window.__leWork && window.__leWork(item.id, t.n)}>{label}<Icon name="arrow_right" size={15}/></button>;
      })()}
      {!need && leNext(t.stage, item.rtype) && !(item.rtype!=='interpretation' && (t.stage==='translation' || t.stage==='qc')) && (
        <button className="btn btn-primary" style={{width:'100%',marginTop:'var(--space-2)'}} onClick={advance}>{leNext(t.stage, item.rtype)[1]}<Icon name="arrow_right" size={15}/></button>
      )}
      {t.stage==='complete' && <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--success-foreground)',marginTop:'var(--space-1-5)'}}><Icon name="check_circle" size={15}/>Complete {t.completedAt?leAgo(t.completedAt).toLowerCase():''}</div>}
    </div>
  );
}

// one task in a split request
function LeTaskCard({item, t, items, role, flash, onBack, defaultOpen}){
  const [open,setOpen] = React.useState(defaultOpen);
  const [editing,setEditing] = React.useState(false);
  const [splitting,setSplitting] = React.useState(false);
  const [parts,setParts] = React.useState(2);
  const manager = role!=='translator';
  const sorted = item.tasks.slice().sort((a,b)=>a.start-b.start);
  const next = sorted[sorted.findIndex(x=>x.n===t.n)+1];
  const time = leUnits(item).type==='time';
  const [end,setEnd] = React.useState(t.end);
  React.useEffect(()=>setEnd(t.end),[t.end]);
  const endErr = !editing ? null
    : (isNaN(end) || end<=t.start) ? 'Task '+t.n+' needs to end after it starts.'
    : end>=next.end ? 'Leave at least part of the file for Task '+next.n+'.' : null;
  function saveBoundary(){
    // the next task starts where this one now ends, so the whole file stays covered
    const tasks = item.tasks.map(x=>x.n===t.n?{...x,end}:x.n===next.n?{...x,start:end}:x);
    leUpdate(item, {tasks, history:[...(item.history||[]), {t:Date.now(), who:'tyler', what:'Moved the split: Task '+t.n+' is now '+leRange(item,t.start,end)+', Task '+next.n+' is '+leRange(item,end,next.end)}]});
    setEditing(false); flash&&flash('Split moved · Task '+t.n+' is now '+leRange(item,t.start,end));
  }
  function splitTask(){
    // the parts keep this task's people and stage
    let seq = item.taskSeq || item.tasks.length;
    const pieces = leSplitEven(item, t.start, t.end, parts);
    const made = pieces.map(([s,e],k)=> k===0 ? {...t, start:s, end:e} : {...t, n:++seq, start:s, end:e});
    const tasks = item.tasks.flatMap(x=>x.n===t.n?made:[x]);
    leUpdate(item, {tasks, taskSeq:seq, history:[...(item.history||[]), {t:Date.now(), who:'tyler', what:'Split Task '+t.n+' into '+made.length+' tasks'}]});
    setSplitting(false); flash&&flash('Split into '+made.length+' tasks');
  }
  const canEdit = manager && t.stage!=='complete';
  return (
    <div style={{border:'1px solid var(--border)',borderRadius:8,overflow:'hidden'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-2-5) var(--space-2-5) var(--space-3)',background:'#fff'}}>
        <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{flex:1,minWidth:0,display:'flex',alignItems:'center',gap:'var(--space-2)',border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',textAlign:'left'}}>
          <Icon name="chevron_right" size={14} style={{color:'var(--muted-foreground)',transition:'transform .15s',transform:open?'rotate(90deg)':'none',flex:'none'}}/>
          <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',whiteSpace:'nowrap'}}>Task {t.n}</span>
          <span className="muted" style={{fontSize:'var(--text-sm)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{leRange(item,t.start,t.end)}</span>
        </button>
        <LeTaskStatus t={t}/>
        {leTaskOwner(t) && <LeAvatar id={leTaskOwner(t)} size={22}/>}
      </div>
      {open && (
        <div style={{padding:'var(--space-1) var(--space-3) var(--space-3)',borderTop:'1px solid var(--border)'}}>
          {t.note && <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',padding:'var(--space-2) 0 var(--space-0-5)'}}>{t.note}</div>}
          {editing ? (
            <div style={{padding:'var(--space-2-5) 0'}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',fontSize:'var(--text-sm)'}}>
                <label htmlFor={'le-end-'+item.id+'-'+t.n}>Task {t.n} ends at</label>
                <input id={'le-end-'+item.id+'-'+t.n} defaultValue={time?leClock(t.end):String(t.end)} inputMode={time?'text':'numeric'}
                  onChange={e=>setEnd(time?leParseClock(e.target.value):parseInt(e.target.value,10))}
                  style={{height:32,width:time?76:64,borderRadius:6,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontSize:'var(--text-sm)',fontFamily:'inherit'}}/>
                <span className="muted">Task {next.n} picks up right after</span>
              </div>
              {endErr && <div role="alert" style={{fontSize:'var(--text-xs)',color:'var(--destructive-hover)',marginTop:'var(--space-1-5)'}}>{endErr}</div>}
              <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)',marginTop:'var(--space-2-5)'}}>
                <button className="btn btn-ghost" onClick={()=>{ setEditing(false); setEnd(t.end); }}>Cancel</button>
                <button className="btn btn-primary" disabled={!!endErr} onClick={saveBoundary}><Icon name="split" size={15}/>Move split</button>
              </div>
            </div>
          ) : splitting ? (
            <div style={{padding:'var(--space-2-5) 0',display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
              <label htmlFor={'le-sp-'+item.id+'-'+t.n} style={{fontSize:'var(--text-sm)'}}>Split into</label>
              <select id={'le-sp-'+item.id+'-'+t.n} value={parts} onChange={e=>setParts(+e.target.value)} style={{...leSelSt,width:64}}>
                {[2,3,4,5,6].filter(n=>n<=t.end-t.start).map(n=><option key={n} value={n}>{n}</option>)}</select>
              <span style={{fontSize:'var(--text-sm)'}}>equal parts, same people</span>
              <span style={{flex:1}}></span>
              <button className="btn btn-ghost" onClick={()=>setSplitting(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={splitTask}><Icon name="split" size={15}/>Split</button>
            </div>
          ) : (
            <React.Fragment>
              <LeTaskPeople item={item} t={t} items={items} role={role} flash={flash} onBack={onBack}/>
              {canEdit && (next || t.end-t.start>1) && (
                <div style={{display:'flex',gap:'var(--space-1)',marginTop:'var(--space-2)',borderTop:'1px solid var(--border)',paddingTop:'var(--space-2)'}}>
                  {next && next.stage!=='complete' && <button className="btn btn-ghost" onClick={()=>setEditing(true)}><Icon name="pen" size={13}/>Move split</button>}
                  {t.end-t.start>1 && <button className="btn btn-ghost" onClick={()=>setSplitting(true)}><Icon name="split" size={13}/>Split</button>}
                </div>
              )}
            </React.Fragment>
          )}
        </div>
      )}
    </div>
  );
}

// assigning a new request: every part of the file gets a person before anything is saved
function leAssignTitle(rt){ return {translation:'Assign translators', transcription:'Assign transcribers', qc:'Assign QC reviewers', interpretation:'Assign an interpreter'}[rt]; }
function leAssignHelp(item){
  if(item.rtype==='interpretation') return 'Pick the interpreter for this session.';
  const who = leSteps(item.rtype)[0].label.toLowerCase();
  return 'Each task is one '+who+'’s share of this file. Give each person their own '+(leUnits(item).type==='time'?'stretch of the recording':leUnits(item).type)+'.';
}
function LeAssignPlan({item, items, flash}){
  const total = leUnits(item).total, time = leUnits(item).type==='time', unit = leUnits(item).type;
  const steps = leSteps(item.rtype), lead = steps[0];
  const blank = ()=>[{start:0, end:total, assignee:'', qc:'', fmt:''}];
  const [rows,setRows] = React.useState(blank);
  const [tried,setTried] = React.useState(false);
  const [splitting,setSplitting] = React.useState(false);
  const [parts,setParts] = React.useState(2);
  React.useEffect(()=>{ setRows(blank()); setTried(false); setSplitting(false); },[item.id]);
  const canSplit = item.rtype!=='interpretation';
  const setRow = (k, patch)=>setRows(rs=>rs.map((r,i)=>i===k?{...r,...patch}:r));
  // moving a task's end moves the next task's start, so tasks always cover the whole file
  const setEnd = (k, v)=>setRows(rs=>rs.map((r,i)=> i===k?{...r,end:v} : i===k+1?{...r,start:v} : r));
  function addTask(){
    // split the last task in two; the new one starts empty
    setRows(rs=>{ const last = rs[rs.length-1]; if(last.end-last.start<2) return rs;
      const mid = Math.round((last.start+last.end)/2);
      return [...rs.slice(0,-1), {...last, end:mid}, {start:mid, end:last.end, assignee:'', qc:'', fmt:''}]; });
  }
  function removeTask(k){
    // its part goes to the task before it (or after it, for the first one)
    setRows(rs=>{ if(rs.length<2) return rs;
      if(k===0) return [{...rs[1], start:rs[0].start}, ...rs.slice(2)];
      return rs.flatMap((r,i)=> i===k ? [] : i===k-1 ? [{...r, end:rs[k].end}] : [r]); });
  }
  function splitEven(n){
    const pieces = leSplitEven(item, 0, total, n);
    setRows(old=>pieces.map(([s,e],k)=>({start:s, end:e, assignee:(old[k]||{}).assignee||'', qc:(old[k]||{}).qc||'', fmt:(old[k]||{}).fmt||''})));
    setSplitting(false);
  }
  const cands = (field, row)=> LE_TEAM.map(m=>({m, lv:leLevel(m,item.lang), load:leLoad(m,items)}))
    .filter(x=>x.lv>0 && !(field==='qc' && x.m.id===row.assignee) && !(field==='assignee' && x.m.id===row.qc))
    .sort((a,b)=>(a.load.state==='leave')-(b.load.state==='leave') || (a.load.state==='full')-(b.load.state==='full') || b.lv-a.lv || a.load.pct-b.load.pct);
  const rangeBad = rows.some((r,k)=>isNaN(r.end) || r.end<=r.start || (k<rows.length-1 && r.end>=rows[k+1].end));
  const missing = rows.filter(r=>!r[lead.field]).length;
  const ready = !rangeBad && !missing;
  const amount = n => time ? leClock(n) : n+' '+(unit==='pages'?(n===1?'page':'pages'):(n===1?'message':'messages'));
  const assigned = rows.filter(r=>r[lead.field]).reduce((a,r)=>a+(r.end-r.start),0);
  const open = rows.filter(r=>!r[lead.field]);
  const canClaim = leLevel(LE_TEAM_BY_ID.tyler, item.lang)>0;
  const nm = id=>LE_TEAM_BY_ID[id].name;
  function save(list){
    const tasks = list.map((r,k)=>({n:k+1, start:r.start, end:r.end, stage:leFirstStage(item.rtype), assignee:r.assignee||null, qc:r.qc||null, fmt:r.fmt||null, progress:0}));
    const what = list.length===1 ? 'Assigned to '+nm(list[0][lead.field])+' for '+lead.what
      : 'Split into '+list.length+' tasks: '+list.map(r=>leRange(item,r.start,r.end)+' ('+nm(r[lead.field])+')').join(', ');
    leUpdate(item, {tasks, taskSeq:list.length, history:[...(item.history||[]), {t:Date.now(), who:'tyler', what}]});
    flash&&flash(list.length===1 ? 'Assigned to '+nm(list[0][lead.field])+' · '+item.id : 'Split into '+list.length+' tasks and assigned · '+item.id);
  }
  function submit(){ setTried(true); if(ready) save(rows); }
  function takeAll(){ save([{start:0, end:total, assignee:'', qc:'', fmt:'', [lead.field]:'tyler'}]); }

  const [extra,setExtra] = React.useState(false);   // also set QC and formatting now
  const sel = (k, field, label, required)=>{
    const r = rows[k], list = cands(field, r), best = list.find(c=>c.load.state==='open'||c.load.state==='near');
    const err = tried && required && !r[field];
    return (
      <ListSelect value={r[field]||''} invalid={err} label={label+(rows.length>1?' for task '+(k+1):'')} onChange={v=>setRow(k,{[field]:v})}
        placeholder={required?'Choose…':field==='fmt'?'Same as '+steps[0].label.toLowerCase():'Assign later'}
        options={[...(!required && r[field] ? [{value:'', label:field==='fmt'?'Same as '+steps[0].label.toLowerCase():'Assign later'}] : []), ...list.map(c=>leWhoOption(c, items, null, item))]}/>
    );
  };
  const rangeCell = (r,k)=>(
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',whiteSpace:'nowrap'}}>
      <span>{time?leClock(r.start):r.start+1}</span><span className="muted">–</span>
      {k<rows.length-1 ? (
        <input aria-label={'Task '+(k+1)+' ends at'} key={rows.length+'-'+k+'-'+r.start} defaultValue={time?leClock(r.end):String(r.end)} inputMode={time?'text':'numeric'}
          onChange={e=>setEnd(k, time?leParseClock(e.target.value):parseInt(e.target.value,10))}
          style={{height:30,width:time?62:46,border:'1px solid var(--border-strong)',borderRadius:6,padding:'0 var(--space-1-5)',fontSize:'var(--text-sm)',fontFamily:'inherit'}}/>
      ) : <span>{time?leClock(r.end):r.end}</span>}
    </div>
  );
  const cols = canSplit ? '52px 112px minmax(0,1fr) 28px' : 'minmax(0,1fr)';
  const missingTasks = rows.map((r,k)=>!r[lead.field]?k+1:null).filter(Boolean);

  return (
    <div>
      {/* coverage on one line, with a thin bar */}
      {canSplit && (
        <div style={{marginBottom:'var(--space-3)'}}>
          <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',gap:'var(--space-2-5)',fontSize:'var(--text-sm)'}}>
            <span><b style={{fontWeight:'var(--weight-semibold)'}}>{amount(assigned)}</b><span className="muted"> of {amount(total)} assigned</span></span>
            {open.length
              ? <span style={{fontWeight:'var(--weight-semibold)',color:'#B45309'}}>{open.map(r=>leRange(item,r.start,r.end).replace(/^Pages? |^Messages? /,'')).join(', ')} unassigned</span>
              : <span style={{fontWeight:'var(--weight-semibold)',color:'var(--success-foreground)'}}>All assigned</span>}
          </div>
          <div aria-hidden="true" style={{display:'flex',gap:'var(--space-0-5)',height:4,marginTop:'var(--space-1-5)'}}>
            {rows.map((r,k)=><span key={k} style={{flex:(r.end-r.start),borderRadius:2,background:r[lead.field]?'var(--accent)':'var(--border)'}}></span>)}
          </div>
        </div>
      )}

      {/* tasks as compact rows */}
      <div role="table" aria-label="Tasks" style={{border:'1px solid var(--border)',borderRadius:8,overflow:'hidden'}}>
        {canSplit && (
          <div role="row" style={{display:'grid',gridTemplateColumns:cols,gap:'var(--space-2-5)',padding:'var(--space-2) var(--space-3)',background:'var(--background)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)'}}>
            <span role="columnheader">Task</span><span role="columnheader">{time?'Time':unit==='pages'?'Pages':'Messages'}</span><span role="columnheader">{lead.label}</span><span></span>
          </div>
        )}
        {rows.map((r,k)=>(
          <div key={k} role="row" style={{padding:'var(--space-2) var(--space-3)',borderTop:k?'1px solid var(--border)':0}}>
            <div style={{display:'grid',gridTemplateColumns:cols,gap:'var(--space-2-5)',alignItems:'center'}}>
              {canSplit && <span role="cell" style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{k+1}</span>}
              {canSplit && <span role="cell">{rangeCell(r,k)}</span>}
              <span role="cell" style={{minWidth:0}}>{sel(k, lead.field, lead.label, true)}</span>
              {canSplit && <span role="cell">{rows.length>1 && <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Remove task '+(k+1)} onClick={()=>removeTask(k)}><Icon name="x" size={14}/></button>}</span>}
            </div>
            {extra && steps.length>1 && (
              <div style={{display:'grid',gridTemplateColumns:canSplit?'174px repeat(2,minmax(0,1fr)) 28px':'repeat(2,minmax(0,1fr))',gap:'var(--space-2-5)',marginTop:'var(--space-2)',alignItems:'center'}}>
                {canSplit && <span className="muted" style={{fontSize:'var(--text-xs)',textAlign:'right'}}>Then</span>}
                {steps.slice(1).map(st=><span key={st.field} style={{minWidth:0}}>{sel(k, st.field, st.label, false)}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
      {tried && missingTasks.length>0 && <div role="alert" style={{fontSize:'var(--text-sm)',color:'var(--destructive-hover)',marginTop:'var(--space-1-5)'}}>
        {rows.length===1?'Choose a '+lead.label.toLowerCase()+'.':'Task '+missingTasks.join(', ')+(missingTasks.length===1?' needs':' need')+' a '+lead.label.toLowerCase()+'.'}</div>}
      {tried && rangeBad && <div role="alert" style={{fontSize:'var(--text-sm)',color:'var(--destructive-hover)',marginTop:'var(--space-1-5)'}}>Each task needs to end after it starts, and before the next task ends.</div>}

      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',marginTop:'var(--space-2-5)',flexWrap:'wrap',fontSize:'var(--text-sm)'}}>
        {canSplit && <button className="linkish" onClick={addTask} disabled={rows[rows.length-1].end-rows[rows.length-1].start<2}
          style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)'}}>+ Add a task</button>}
        {canSplit && (splitting ? (
          <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}>
            <label htmlFor={'le-even-'+item.id}>Split evenly into</label>
            <select id={'le-even-'+item.id} value={parts} onChange={e=>setParts(+e.target.value)} style={{...leSelSt,width:60,height:28}}>
              {[2,3,4,5,6,8,10].filter(n=>n<=total).map(n=><option key={n} value={n}>{n}</option>)}</select>
            <button className="btn btn-secondary" onClick={()=>splitEven(parts)}><Icon name="split" size={15}/>Split</button>
            <button className="btn btn-ghost" onClick={()=>setSplitting(false)}>Cancel</button>
          </span>
        ) : <button className="linkish" onClick={()=>setSplitting(true)} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)'}}>Split evenly…</button>)}
        {steps.length>1 && <button className="linkish" aria-pressed={extra} onClick={()=>setExtra(x=>!x)} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',marginLeft:'auto'}}>
          {extra?'Hide QC and formatting':'Also assign QC and formatting'}</button>}
      </div>

      <div style={{display:'flex',gap:'var(--space-2)',marginTop:'var(--space-4)',flexWrap:'wrap'}}>
        <button className="btn btn-primary" onClick={submit}><Icon name="user" size={15}/>{rows.length===1?'Assign':'Assign '+rows.length+' tasks'}</button>
        {canClaim && <button className="btn btn-secondary" onClick={takeAll}><Icon name="user" size={15}/>Assign to me</button>}
      </div>
      <p className="muted" style={{fontSize:'var(--text-xs)',margin:'var(--space-2) 0 0'}}>{LE_TEAM.filter(m=>leLevel(m,item.lang)>0).length} people on your team know {item.lang}.</p>
    </div>
  );
}

// the whole assignment area: new request → assign plan; single task → its people; split → task cards
function LeAssignment({item, items, role, flash, onBack}){
  const manager = role!=='translator';
  const single = item.tasks.length===1;
  // translators only claim, and only the whole file
  function claimWhole(){
    const total = leUnits(item).total;
    const f = leSteps(item.rtype)[0].field;
    leUpdate(item, {tasks:[{n:1, start:0, end:total, stage:leFirstStage(item.rtype), [f]:'tyler', progress:0}], taskSeq:1,
      history:[...(item.history||[]), {t:Date.now(), who:'tyler', what:'Claimed by Tyler C. for '+leSteps(item.rtype)[0].what}]});
    flash&&flash('Claimed · '+item.id);
  }
  const canClaim = leLevel(LE_TEAM_BY_ID.tyler, item.lang)>0;
  if(!item.tasks.length) return manager ? <LeAssignPlan item={item} items={items} flash={flash}/> : (
    <button className="btn btn-primary" style={{width:'100%'}} disabled={!canClaim} onClick={claimWhole}>
      <Icon name="hand" size={15}/>{canClaim?'Claim it myself':'Can’t claim — you don’t know '+item.lang}</button>
  );
  return (
    <div>
      {!single && <div style={{marginBottom:'var(--space-3)'}}><LeCoverage item={item}/></div>}
      {single && <LeTaskPeople item={item} t={item.tasks[0]} items={items} role={role} flash={flash} onBack={onBack}/>}
      {!single && (
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          {item.tasks.slice().sort((a,b)=>a.start-b.start).map(t=>
            <LeTaskCard key={t.n} item={item} t={t} items={items} role={role} flash={flash} onBack={onBack} defaultOpen={!!leTaskNeeds(t) || t.assignee==='tyler' || item.tasks.length<=2}/>)}
        </div>
      )}
      {single && manager && item.rtype!=='interpretation' && item.tasks[0].stage!=='complete' && item.tasks[0].end-item.tasks[0].start>1 && (
        <button className="btn btn-ghost" style={{marginTop:'var(--space-1-5)'}} onClick={()=>{
          // splitting a single task: same people on every part, then adjust
          const t = item.tasks[0]; let seq = item.taskSeq||1;
          const made = leSplitEven(item, t.start, t.end, 2).map(([s,e],k)=>k===0?{...t,start:s,end:e}:{...t,n:++seq,start:s,end:e});
          leUpdate(item, {tasks:made, taskSeq:seq, history:[...(item.history||[]), {t:Date.now(), who:'tyler', what:'Split into 2 tasks'}]});
          flash&&flash('Split into 2 tasks — change people or move the split below');
        }}><Icon name="split" size={13}/>Split this request</button>
      )}
    </div>
  );
}

// ---------- term base / glossary, inside the file viewer ----------
const LE_GLOSS = {
  Arabic:[
    {src:'الحاوية', tgt:'container', type:'Term', note:'Shipping container, not “box”.', status:'approved'},
    {src:'الرصيف', tgt:'dock (berth)', type:'Term', note:'Use “berth” when a number follows.', status:'approved'},
    {src:'شركة النور للتجارة', tgt:'Al-Nour Trading Company', type:'Name', note:'Company name — do not translate “Al-Nour”.', status:'approved'},
    {src:'مرسين', tgt:'Mersin', type:'Name', note:'Port city in Türkiye.', status:'approved'},
    {src:'الشحنة', tgt:'shipment', type:'Term', note:'', status:'proposed'}],
  French:[
    {src:'virement', tgt:'wire transfer', type:'Term', note:'Not “transfer” on its own in finance context.', status:'approved'},
    {src:'clôture', tgt:'period close', type:'Term', note:'Accounting close, not “closure”.', status:'approved'},
    {src:'service finance', tgt:'finance department', type:'Term', note:'', status:'approved'},
    {src:'filiale chypriote', tgt:'Cypriot subsidiary', type:'Term', note:'', status:'proposed'}],
  Spanish:[
    {src:'la abogada', tgt:'the lawyer (female)', type:'Term', note:'Keep the gender — it identifies the person.', status:'approved'},
    {src:'Chipre', tgt:'Cyprus', type:'Name', note:'', status:'approved'},
    {src:'renovación automática', tgt:'automatic renewal', type:'Term', note:'', status:'approved'},
    {src:'ordenante', tgt:'originator', type:'Term', note:'Banking: the party sending the payment.', status:'approved'}],
  German:[
    {src:'Geschäftsführer', tgt:'managing director', type:'Term', note:'Not “CEO”.', status:'approved'},
    {src:'Gesellschafter', tgt:'shareholder', type:'Term', note:'For a GmbH; “partner” is wrong here.', status:'approved'},
    {src:'Überweisung', tgt:'bank transfer', type:'Term', note:'', status:'approved'}],
  Russian:[
    {src:'груз', tgt:'cargo', type:'Term', note:'', status:'approved'},
    {src:'номера', tgt:'licence plates', type:'Term', note:'In vehicle context only.', status:'approved'},
    {src:'Одесса', tgt:'Odesa', type:'Name', note:'Use the Ukrainian spelling.', status:'approved'}],
  Turkish:[
    {src:'kaptan', tgt:'captain', type:'Term', note:'Ship’s master.', status:'approved'},
    {src:'navlun', tgt:'freight charge', type:'Term', note:'', status:'approved'},
    {src:'Selin', tgt:'MV Selin', type:'Name', note:'Vessel name — always prefix “MV”.', status:'approved'}],
};
// ---- term requests (D-130): translators propose, a translation manager approves in the term base ----
// Nobody sees a proposed term in their work until it's approved, not even the proposer.
const LE_TREQ_KEY = 'imin_le_termreq';
function leTReqSeed(){ const now = Date.now(), H = 3600e3;
  return [
    {id:'tq1', lang:'Spanish', src:'sociedad limitada', tgt:'limited company', note:'Not “limited society”.', by:'lucia', reqId:'LX-2074', ctx:'Helios Trading es una sociedad limitada con sede en Limasol.', at:now-5*H, status:'pending'},
    {id:'tq2', lang:'Arabic', src:'الشحنة', tgt:'shipment', note:'', by:'amira', reqId:'LX-2066', ctx:'الشحنة جاهزة في الميناء.', at:now-20*H, status:'pending'},
    {id:'tq3', lang:'French', src:'filiale chypriote', tgt:'Cypriot subsidiary', note:'', by:'claire', reqId:'LX-2071', ctx:'La filiale chypriote a validé le virement.', at:now-28*H, status:'pending'},
    {id:'tq4', lang:'Spanish', src:'tipo de interés', tgt:'interest rate', note:'Finance; not “type of interest”.', by:'tyler', reqId:'LX-2073', ctx:'Los pagos atrasados estarán sujetos al tipo de interés especificado en la Sección 7.', at:now-3*H, status:'pending'},
    {id:'tq5', lang:'Spanish', src:'buena fe', tgt:'good faith', note:'', by:'tyler', reqId:'LX-2073', ctx:'Cada parte cumplirá sus obligaciones de buena fe.', at:now-2*24*H, status:'approved', decidedBy:'claire', decidedAt:now-30*H},
    {id:'tq6', lang:'Spanish', src:'la cuenta', tgt:'the bank account', note:'', by:'tyler', reqId:'LX-2073', ctx:'La transferencia se realizará a la cuenta de Helios en Chipre.', at:now-3*24*H, status:'rejected', decidedBy:'claire', decidedAt:now-2*24*H, reason:'Too general: “cuenta” isn’t always a bank account.'},
  ];
}
function leTReqLoad(){ try{ const v = JSON.parse(localStorage.getItem(LE_TREQ_KEY)||'null'); if(Array.isArray(v)) return v; }catch(e){} return leTReqSeed(); }
function leTReqSave(list){ try{ localStorage.setItem(LE_TREQ_KEY, JSON.stringify(list)); }catch(e){} window.dispatchEvent(new CustomEvent('le:termreq')); }
function useTermReqs(){
  const [list,setList] = React.useState(leTReqLoad);
  React.useEffect(()=>{ const f = ()=>setList(leTReqLoad()); window.addEventListener('le:termreq', f); return ()=>window.removeEventListener('le:termreq', f); },[]);
  return list;
}
function leTReqAdd(r){ leTReqSave([{id:'tq'+Date.now(), at:Date.now(), status:'pending', by:LE_ME, ...r}, ...leTReqLoad()]); }
function leTReqDecide(id, patch){ leTReqSave(leTReqLoad().map(r=>r.id===id ? {...r, ...patch, decidedBy:LE_ME, decidedAt:Date.now()} : r)); }
// the terms a translator can use: approved base entries plus approved requests
function leTermsFor(lang, reqs){
  const base = (LE_GLOSS[lang]||[]).filter(t=>t.status==='approved');
  const extra = (reqs||leTReqLoad()).filter(r=>r.lang===lang && r.status==='approved' && !base.some(b=>b.src.toLowerCase()===r.src.toLowerCase()))
    .map(r=>({src:r.src, tgt:r.tgt, type:'Term', note:r.note, status:'approved'}));
  return [...base, ...extra];
}
const LE_TREQ_STAT = {pending:['Waiting for approval','var(--warning-subtle)','var(--warning-foreground)'], approved:['Approved','var(--success-subtle)','var(--success-foreground)'], rejected:['Not approved','var(--secondary)','var(--secondary-foreground)']};
function LeTReqStatus({r}){ const [l,bg,fg] = LE_TREQ_STAT[r.status]; return <span className="pill pill--sm" style={{background:bg,color:fg}}>{l}</span>; }

function LeTermPanel({item, flash, ctx, prefill, onPrefillUsed}){
  const reqs = useTermReqs();
  const [q,setQ] = React.useState('');
  const [adding,setAdding] = React.useState(false);
  const [form,setForm] = React.useState({src:'', tgt:'', note:''});
  // "Propose term" from a segment opens the form already filled (D-130)
  React.useEffect(()=>{ if(prefill){ setForm({src:prefill.src||'', tgt:prefill.tgt||'', note:''}); setAdding(true); onPrefillUsed && onPrefillUsed(); } },[prefill]);
  const list = leTermsFor(item.lang, reqs);
  const mine = reqs.filter(r=>r.by===LE_ME && r.lang===item.lang);
  const text = (item.text||'')+' '+(item.machine||'')+' '+(ctx||'');
  const inFile = t => text.toLowerCase().includes(t.src.toLowerCase());
  const shown = list.filter(t=>!q.trim() || (t.src+' '+t.tgt+' '+t.note).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a,b)=>inFile(b)-inFile(a));
  const dup = form.src.trim() && (list.some(t=>t.src.toLowerCase()===form.src.trim().toLowerCase()) || mine.some(r=>r.status==='pending' && r.src.toLowerCase()===form.src.trim().toLowerCase()));
  function save(){
    if(!form.src.trim() || !form.tgt.trim() || dup) return;
    leTReqAdd({lang:item.lang, src:form.src.trim(), tgt:form.tgt.trim(), note:form.note.trim(), reqId:item.id, ctx:prefill && prefill.ctx || item.text || ''});
    setForm({src:'',tgt:'',note:''}); setAdding(false);
    flash&&flash('Sent to a translation manager. You can use it once it’s approved.');
  }
  const inSt = {width:'100%',height:32,borderRadius:6,border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)',fontSize:13,fontFamily:'inherit',background:'#fff'};
  return (
    <div style={{padding:'var(--space-3) var(--space-4)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2)',marginBottom:'var(--space-2-5)'}}>
        <span className="eyebrow">{item.lang} → English</span>
        <button className="linkish" onClick={()=>window.__setPage&&window.__setPage('termbase')} style={{border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)'}}>Open term base</button>
      </div>
      <div style={{position:'relative',marginBottom:'var(--space-2-5)'}}>
        <Icon name="search" size={14} style={{position:'absolute',left:9,top:9,color:'var(--muted-foreground)'}}/>
        <input aria-label={'Search the '+item.lang+' term base'} value={q} onChange={e=>setQ(e.target.value)} placeholder="Search terms" style={{...inSt,paddingLeft:'var(--space-8)'}}/>
      </div>
      {adding ? (
        <div style={{border:'1px solid var(--border)',borderRadius:8,padding:'var(--space-2-5)',marginBottom:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2)',background:'var(--background)'}}>
          <label className="sr-only" htmlFor="le-tb-src">{item.lang} term</label>
          <input id="le-tb-src" autoFocus value={form.src} onChange={e=>setForm(f=>({...f,src:e.target.value}))} placeholder={item.lang+' term'} dir={TR_RTL&&TR_RTL[item.lang]?'rtl':'ltr'} style={inSt}/>
          <label className="sr-only" htmlFor="le-tb-tgt">English</label>
          <input id="le-tb-tgt" value={form.tgt} onChange={e=>setForm(f=>({...f,tgt:e.target.value}))} placeholder="English" style={inSt}/>
          <label className="sr-only" htmlFor="le-tb-note">Note</label>
          <input id="le-tb-note" value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))} placeholder="Why, or when to use it (optional)" style={inSt}/>
          {dup && <div style={{fontSize:'var(--text-xs)',color:'var(--warning-foreground)'}}>This term is already in the term base or waiting for approval.</div>}
          <div className="muted" style={{fontSize:'var(--text-xs)',lineHeight:1.45}}>A translation manager approves it before anyone, you included, can use it.</div>
          <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-1-5)'}}>
            <button className="btn btn-ghost" onClick={()=>setAdding(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={!form.src.trim()||!form.tgt.trim()||dup} onClick={save}><Icon name="send" size={15}/>Send for approval</button>
          </div>
        </div>
      ) : <button className="btn btn-secondary" style={{width:'100%',marginBottom:'var(--space-3)'}} onClick={()=>setAdding(true)}><Icon name="plus" size={13}/>Propose a term</button>}
      {mine.length>0 && <details className="le-myreq" open={mine.some(r=>r.status!=='approved')}>
        <summary>Your requests <span className="muted">{mine.filter(r=>r.status==='pending').length} waiting</span></summary>
        {mine.map(r=>(
          <div key={r.id} className="le-myreq__row">
            <div><b dir={TR_RTL&&TR_RTL[item.lang]?'rtl':'ltr'}>{r.src}</b> <span className="muted">→</span> {r.tgt}</div>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',flexWrap:'wrap',marginTop:'var(--space-1)'}}><LeTReqStatus r={r}/>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>{r.status==='pending' ? 'Sent '+leAgo(r.at).toLowerCase() : (LE_TEAM_BY_ID[r.decidedBy]?LE_TEAM_BY_ID[r.decidedBy].name.split(' ')[0]:'A manager')+' · '+leAgo(r.decidedAt).toLowerCase()}</span></div>
            {r.reason && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',lineHeight:1.45}}>“{r.reason}”</div>}
          </div>))}
      </details>}
      {shown.length===0 && <div className="muted" style={{fontSize:'var(--text-sm)',padding:'var(--space-2-5) 0'}}>{list.length?'No terms match.':'No '+item.lang+' terms yet.'}</div>}
      <div style={{display:'flex',flexDirection:'column'}}>
        {shown.map((t,i)=>(
          <div key={i} style={{padding:'var(--space-2-5) 0',borderTop:i?'1px solid var(--border)':0}}>
            <div style={{display:'flex',alignItems:'baseline',gap:'var(--space-1-5)',flexWrap:'wrap'}}>
              <span dir={TR_RTL&&TR_RTL[item.lang]?'rtl':'ltr'} style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)'}}>{t.src}</span>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>→</span>
              <span style={{fontSize:'var(--text-base)'}}>{t.tgt}</span>
            </div>
            {t.note && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',lineHeight:1.45}}>{t.note}</div>}
            <div style={{display:'flex',gap:'var(--space-1-5)',marginTop:'var(--space-1-5)',flexWrap:'wrap'}}>
              {inFile(t) && <span className="attr attr--sm">In this file</span>}
              <span className="attr attr--sm">{t.type}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- the term base's "Term requests" tab (D-130): a translation manager approves, edits or rejects ----
function LeTermRequests({flash}){
  const reqs = useTermReqs();
  const [view,setView] = React.useState('pending');
  const [edit,setEdit] = React.useState(null);     // {id, tgt, note}
  const [rej,setRej] = React.useState(null);       // {id, reason}
  const rows = reqs.filter(r=>view==='pending' ? r.status==='pending' : r.status!=='pending').sort((a,b)=>(view==='pending'?a.at-b.at:(b.decidedAt||0)-(a.decidedAt||0)));
  const who = id=>LE_TEAM_BY_ID[id] ? LE_TEAM_BY_ID[id].name : id;
  const mark = (ctx, term)=>{ const k = ctx.toLowerCase().indexOf(term.toLowerCase()); return k<0 ? ctx : <>{ctx.slice(0,k)}<mark className="le-treq__hit">{ctx.slice(k,k+term.length)}</mark>{ctx.slice(k+term.length)}</>; };
  function approve(r){ const e = edit && edit.id===r.id ? edit : null;
    leTReqDecide(r.id, {status:'approved', ...(e ? {tgt:e.tgt.trim(), note:e.note.trim(), edited:true} : {})}); setEdit(null);
    flash && flash('Approved “'+r.src+'”. Translators can use it now.'); }
  function reject(r){ leTReqDecide(r.id, {status:'rejected', reason:rej.reason.trim()}); setRej(null); flash && flash('Not approved. '+who(r.by).split(' ')[0]+' will see your reason.'); }
  return (
    <div style={{maxWidth:920,margin:'0 auto',padding:'var(--space-6) var(--space-8) var(--space-12)'}}>
      <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-4)',flexWrap:'wrap',marginBottom:'var(--space-4)'}}>
        <div style={{minWidth:0,flex:'1 1 320px'}}>
          <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)'}}>Language Support term requests</div>
          <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-0-5)'}}>Terms translators want to add. Nobody can use one until a translation manager approves it.</div>
        </div>
        <SegControl size="sm" label="Show" value={view} onChange={setView} options={[['pending','Waiting',null,reqs.filter(r=>r.status==='pending').length],['done','Decided',null,reqs.filter(r=>r.status!=='pending').length]]}/>
      </div>
      {rows.length===0 && <div className="card"><EmptyState size="sm" icon="termbase" title={view==='pending'?'No term requests waiting.':'Nothing decided yet.'}/></div>}
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {rows.map(r=>{ const own = r.by===LE_ME, ed = edit && edit.id===r.id, rj = rej && rej.id===r.id, rtl = TR_RTL && TR_RTL[r.lang];
          return (
          <div key={r.id} className="card le-treq">
            <div className="le-treq__top">
              <div style={{minWidth:0,flex:1}}>
                <div className="le-treq__term"><b dir={rtl?'rtl':'ltr'}>{r.src}</b><span className="muted">→</span>
                  {ed ? <input aria-label="English" className="tr-input" style={{height:32,maxWidth:280}} value={edit.tgt} onChange={e=>setEdit({...edit, tgt:e.target.value})}/> : <span>{r.tgt}</span>}
                  <span className="attr attr--sm">{r.lang} → English</span>{r.status!=='pending' && <LeTReqStatus r={r}/>}</div>
                {ed ? <input aria-label="Note" className="tr-input" style={{height:32,marginTop:'var(--space-2)'}} placeholder="Note for translators (optional)" value={edit.note} onChange={e=>setEdit({...edit, note:e.target.value})}/>
                  : r.note && <div className="le-treq__note">{r.note}</div>}
                {r.ctx && <div className="le-treq__ctx" dir={rtl?'rtl':'ltr'}>{mark(r.ctx, r.src)}</div>}
                <div className="le-treq__by"><LeAvatar id={r.by} size={18}/>{who(r.by)} · {r.reqId} · {leAgo(r.at).toLowerCase()}
                  {r.status!=='pending' && <> · {r.status==='approved'?'approved':'not approved'} by {who(r.decidedBy)}{r.edited?' (edited)':''}</>}</div>
                {r.reason && <div className="le-treq__note">“{r.reason}”</div>}
              </div>
            </div>
            {r.status==='pending' && (rj
              ? <div className="le-treq__act"><label className="sr-only" htmlFor={'rej-'+r.id}>Reason</label>
                  <input id={'rej-'+r.id} autoFocus className="tr-input" style={{height:32,flex:'1 1 240px'}} placeholder="Tell the translator why (required)" value={rej.reason} onChange={e=>setRej({...rej, reason:e.target.value})}/>
                  <button className="btn btn-ghost" onClick={()=>setRej(null)}>Cancel</button>
                  <button className="btn btn-secondary" disabled={!rej.reason.trim()} onClick={()=>reject(r)}>Don’t approve</button></div>
              : <div className="le-treq__act">
                  {own && <span className="muted" style={{fontSize:'var(--text-xs)',marginRight:'auto'}}>Your own request: another manager approves it.</span>}
                  {ed ? <button className="btn btn-ghost" onClick={()=>setEdit(null)}>Cancel edit</button>
                    : <button className="btn btn-ghost" disabled={own} onClick={()=>setEdit({id:r.id, tgt:r.tgt, note:r.note||''})}><Icon name="pen" size={14}/>Edit</button>}
                  <button className="btn btn-secondary" disabled={own} onClick={()=>setRej({id:r.id, reason:''})}>Don’t approve</button>
                  <button className="btn btn-primary" disabled={own || (ed && !edit.tgt.trim())} onClick={()=>approve(r)}><Icon name="check" size={14}/>{ed?'Approve with edits':'Approve'}</button>
                </div>)}
          </div>); })}
      </div>
    </div>);
}

// interpretation has no file: the right side shows the session
function LeSessionPanel({item, showList, setShowList}){
  const s = item.session || {};
  const when = s.when ? new Date(s.when) : null;
  const owner = item.tasks[0] && item.tasks[0].assignee;
  const row = (icon, k, v)=>(
    <div style={{display:'flex',gap:'var(--space-3-5)',padding:'var(--space-3-5) 0',borderTop:'1px solid var(--border)'}}>
      <span style={{width:34,height:34,borderRadius:9,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={icon} size={16}/></span>
      <div><div className="muted" style={{fontSize:'var(--text-xs)'}}>{k}</div><div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-medium)',marginTop:'var(--space-0-5)'}}>{v}</div></div>
    </div>
  );
  return (
    <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',background:'var(--background)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-2) var(--space-3)',borderBottom:'1px solid var(--border)',background:'#fff'}}>
        <button className="btn btn-ghost btn-icon" aria-label={showList?'Hide request details':'Show request details'} onClick={()=>setShowList(v=>!v)}><PanelIcon side="left" open={showList}/></button>
        <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>Session</span>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'var(--space-6)'}}>
        <div className="card" style={{maxWidth:560,margin:'0 auto',padding:'var(--space-5) var(--space-6)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',marginBottom:'var(--space-3-5)'}}>
            <LeTypeIcon rt="interpretation" size={40}/>
            <div style={{minWidth:0}}>
              <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em'}}>{item.title}</div>
              <div className="muted" style={{fontSize:'var(--text-sm)'}}>{leLangPair(item)}</div>
            </div>
          </div>
          {row('calendar','When', when ? when.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+' · '+when.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}) : '—')}
          {row('clock','Length', (s.duration||'—')+' minutes')}
          {row(s.mode==='Phone'?'phone':s.mode==='On-site'?'pin':'video', s.mode||'How', s.where||'Not set yet')}
          {row('users','Who will be there', s.with||'—')}
          {row('user','Interpreter', owner ? LE_TEAM_BY_ID[owner].name : <span style={{color:'var(--cat-orange)'}}>Not assigned yet</span>)}
        </div>
      </div>
    </div>
  );
}

// ---------- request detail: details + assignment on the left, file viewer on the right ----------
// D-062: the task that is yours, first on the request panel — what it is, how far along, when it's due, and the one button
function LeMyTask({item, t}){
  const qc = t.stage==='qc', pct = leTaskPct(t), due = leDue(item), multi = item.tasks.length>1;
  const started = qc ? t.qcStarted : (t.started || (t.progress||0)>0);
  const label = qc ? (started?'Continue review':'Review QC') : started ? 'Continue translating' : 'Preview and start';
  return (
    <div className="le-mytask">
      <div className="le-mytask__title">{qc ? 'QC review' : TR_TYPES[item.rtype].label}{multi ? ' · Task '+t.n : ''}</div>
      <div className="le-mytask__meta">{multi ? leRange(item, t.start, t.end) : 'Whole file · '+leTotalLabel(item)} · {leLangPair(item)}{qc && t.assignee ? ' · translated by '+LE_TEAM_BY_ID[t.assignee].name : ''}</div>
      {!qc && <>
        <div className="le-mytask__bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Segments confirmed"><span style={{width:pct+'%'}}></span></div>
        <div style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>{pct}% confirmed</div>
      </>}
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',marginTop:'var(--space-2-5)'}}>
        <Icon name="clock" size={14} style={{color:due.tone||'var(--muted-foreground)'}}/>
        <span style={{color:due.tone,fontWeight:'var(--weight-medium)'}}>{item.dueAt ? LE_DATE(item.dueAt)+' · '+due.label.replace('Due ','') : due.label}</span>
      </div>
      {t.qcNote && !qc && (
        <div className="le-note" style={{marginTop:'var(--space-3)',background:'var(--cat-orange-subtle)',borderColor:'transparent'}}>
          <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--cat-orange)',marginBottom:'var(--space-1)'}}>Returned from QC by {(LE_TEAM_BY_ID[t.qcNote.by]||{}).name||'the reviewer'}</div>
          <div style={{fontSize:'var(--text-sm)',lineHeight:1.5}}>{t.qcNote.text}</div>
        </div>)}
      <button className="btn btn-primary" style={{width:'100%',marginTop:'var(--space-3)'}} onClick={()=>window.__leWork && window.__leWork(item.id, t.n)}>{label}<Icon name="arrow_right" size={15}/></button>
    </div>
  );
}
function LeDetail({item, items, role, onBack, flash}){
  const [showList,setShowList] = React.useState(true);
  const [showDetails,setShowDetails] = React.useState(false);
  const [tab,setTab] = React.useState('meta');
  const [holding,setHolding] = React.useState(null);   // 'on_hold' | 'cancelled'
  const [reason,setReason] = React.useState('');
  React.useEffect(()=>{ setHolding(null); },[item.id]);
  const isTranslator = role==='translator';
  const due = leDue(item);
  const log = (what)=>[...(item.history||[]), {t:Date.now(), who:'tyler', what}];
  function hold(){
    leUpdate(item, {hold:holding, heldAt:Date.now(), heldBy:LE_ME, holdReason:reason.trim()||null, history:log(LE_HOLD[holding].label)});
    // D-063: on hold stays in the queue; cancelled goes to the Archive
    if(holding==='cancelled'){ flash&&flash('Cancelled · moved to Archive'); onBack(); }
    else { flash&&flash('On hold · it stays in the queue'); setHolding(null); setReason(''); }
  }
  function reopen(){ const was=item.hold; leUpdate(item, {hold:null, holdReason:null, heldBy:null, history:log(was==='on_hold'?'Resumed':'Reopened')}); flash&&flash((was==='on_hold'?'Resumed':'Reopened')+' · '+item.id); }

  // the file viewer from the results page, fed with this request's text
  const r = {id:item.id, title:item.title, lang:item.lang, snippet:item.text, machine:item.machine||'Machine translation unavailable for this file.',
    human:item.stage==='complete'?(item.translation||item.machine):null, who:item.who||'lena', path:['Case '+item.caseId, item.kind], time:leAgo(item.createdAt), size:leTotalLabel(item), type:'documents'};
  const reqStub = {status:item.stage==='complete'?'delivered':item.tasks.length?'in_progress':'new', due:due.label.replace('Due in ','in ')};
  // only this workspace's viewer has the Term base tab
  const leTermTabs = [{id:'terms', label:'Term base', icon:'termbase', render:()=><LeTermPanel item={item} flash={flash}/>}];

  const sec = (title, children, extra)=>(
    <section style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)',marginBottom:'var(--space-2-5)'}}><h3 className="eyebrow" style={{margin:0}}>{title}</h3>{extra}</div>
      {children}
    </section>
  );
  const row = (k,v)=><div style={{display:'flex',gap:'var(--space-3)',fontSize:'var(--text-sm)',padding:'var(--space-1) 0'}}><span className="muted" style={{width:96,flex:'none'}}>{k}</span><span style={{flex:1,color:'var(--foreground)',minWidth:0}}>{v}</span></div>;
  const stageIdx = LE_STAGE_IDX[item.stage];
  // tasks that are yours to work on in the editor now (translation or QC)
  const mine = item.rtype==='interpretation' || item.hold ? [] : item.tasks.filter(t=>leTaskOwner(t)===LE_ME && (t.stage==='translation' || t.stage==='qc'));

  return (
    // full-height work area: request panel flush on the left, the file viewer (as on search results) on the right
    <div style={{height:'calc(100vh - var(--app-top) - 63px)',display:'flex',minHeight:420,borderTop:'1px solid var(--border)'}}>
        {showList && (
          <aside aria-label="Request details" style={{width:'clamp(460px, 46%, 660px)',flex:'none',borderRight:'1px solid var(--border)',display:'flex',flexDirection:'column',minHeight:0,background:'#fff'}}>
            <div style={{flex:1,overflowY:'auto',minHeight:0}}>
              {/* 1 · D-062: your task (or the assignment) comes first, highlighted */}
              {!item.hold && item.stage!=='complete' && (
                <section className="le-psec le-psec--task" aria-label={mine.length?"Your task":"Assignment"}>
                  <h3 className="eyebrow" style={{margin:'0 0 var(--space-2-5)'}}>{mine.length ? 'Your task' : item.tasks.length ? (item.tasks.length>1?'Tasks':'Assignment') : leAssignTitle(item.rtype)}</h3>
                  {mine.map(t=><LeMyTask key={t.n} item={item} t={t}/>)}
                  {mine.length>0 && <h4 className="eyebrow" style={{margin:'var(--space-4) 0 var(--space-1)',fontSize:'var(--text-xs)'}}>{item.tasks.length>1?'All tasks':'People'}</h4>}
                  {!item.tasks.length && <p className="muted" style={{fontSize:'var(--text-sm)',margin:'0 0 var(--space-3-5)',lineHeight:1.5}}>{leAssignHelp(item)}</p>}
                  {item.tasks.length===1 && (
                    <ol aria-label="Workflow stages" style={{display:'flex',listStyle:'none',margin:'var(--space-3) 0 var(--space-4)',padding:0}}>
                      {leStages(item.rtype).map((s,n,all)=>{
                        const si = all.findIndex(x=>x.id===item.stage);
                        const done=n<si, cur=n===si;
                        return (
                          <li key={s.id} aria-current={cur?'step':undefined} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:'var(--space-1-5)',position:'relative'}}>
                            {n>0 && <span aria-hidden="true" style={{position:'absolute',zIndex:0,top:10,left:'calc(-50% + 15px)',right:'calc(50% + 15px)',height:2,borderRadius:1,background:n<=si?'var(--primary)':'var(--border)'}}></span>}
                            <span style={{position:'relative',zIndex:1,boxSizing:'border-box',flex:'none',width:22,height:22,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',
                              background:done?'var(--primary)':'#fff',border:'2px solid '+(cur?'var(--accent)':done?'var(--primary)':'var(--border-strong)'),color:'#fff'}}>
                              {done ? <Icon name="check" size={12} sw={3}/> : cur ? <span style={{width:8,height:8,borderRadius:'50%',background:'var(--accent)'}}></span> : null}
                            </span>
                            <span style={{fontSize:'var(--text-xs)',fontWeight:cur?600:500,color:cur?'var(--accent)':done?'var(--foreground)':'var(--muted-foreground)'}}>{s.label}</span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  {item.tasks.length>1 && <div className="muted" style={{fontSize:'var(--text-sm)',margin:'0 0 var(--space-3)'}}>{item.tasks.length} tasks · {item.tasks.filter(t=>t.stage==='complete').length} complete</div>}
                  <LeAssignment item={item} items={items} role={role} flash={flash} onBack={onBack}/>
                </section>
              )}
              {/* 2 · then the request and its notes */}
              <section className="le-psec">
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)',marginBottom:'var(--space-3)'}}>
                  <h3 className="eyebrow" style={{margin:0}}>Request {item.id}</h3>
                  <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}>
                    {item.hold ? <LePill m={LE_HOLD[item.hold]}/> : <LeStatus r={item}/>}
                    {!item.hold && item.stage!=='complete' && !isTranslator && (
                      <LeMenu label="Request actions" width={220}
                        button={({props})=><button {...props} className="btn btn-ghost btn-icon" aria-label="More actions for this request"><Icon name="dots-vertical" size={17}/></button>}
                        items={[['calendar','Change due date…',null,()=>{ setHolding('due'); setReason(item.dueAt?dpIso(new Date(item.dueAt)):''); }], ['clock','Place on hold…',null,()=>setHolding('on_hold')], ['x','Cancel request…',null,()=>setHolding('cancelled'),true]]}/>
                    )}
                  </span>
                </div>
                {holding==='due' && (
                  <div className="le-note" style={{marginTop:0,marginBottom:'var(--space-4)'}}>
                    <label htmlFor="le-due" style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1-5)'}}>New due date</label>
                    <DatePicker id="le-due" value={reason} onChange={setReason} min={dpIso(new Date())}/>
                    <div className="muted" style={{fontSize:'var(--text-xs)',margin:'var(--space-1-5) 0 var(--space-2-5)'}}>Priority follows the date. {item.from} is told about the change.</div>
                    <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}>
                      <button className="btn btn-ghost" onClick={()=>{setHolding(null);setReason('');}}>Cancel</button>
                      <button className="btn btn-primary" disabled={!reason} onClick={()=>{ const at=trDueAt(reason), pri=trPriorityFor(at)||item.priority;
                        leUpdate(item, {dueAt:at, due:LE_DATE(at), priority:pri, history:log('Due date moved to '+LE_DATE(at))});
                        flash&&flash('Due date moved to '+LE_DATE(at)+' · '+item.from+' was told'); setHolding(null); setReason(''); }}><Icon name="save" size={15}/>Save due date</button>
                    </div>
                  </div>
                )}
                {holding && holding!=='due' && (
                  <div className="le-note" style={{marginTop:0,marginBottom:'var(--space-4)',background:holding==='cancelled'?'var(--destructive-subtle)':'var(--warning-subtle)',borderColor:'transparent'}}>
                    <label htmlFor="le-reason" style={{display:'block',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1-5)'}}>{holding==='cancelled'?'Why cancel this request?':'Why put this on hold?'} <span className="muted" style={{fontWeight:'var(--weight-regular)'}}>(optional)</span></label>
                    <input id="le-reason" autoFocus value={reason} onChange={e=>setReason(e.target.value)} placeholder={holding==='cancelled'?'e.g. duplicate request':'e.g. waiting on cleaner audio'}
                      style={{width:'100%',height:32,borderRadius:6,border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)',fontSize:'var(--text-sm)',fontFamily:'inherit',marginBottom:'var(--space-2-5)',background:'#fff'}}/>
                    <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}>
                      <button className="btn btn-secondary" onClick={()=>{setHolding(null);setReason('');}}><Icon name="check" size={15}/>Keep request</button>
                      <button className={'btn '+(holding==='cancelled'?'btn-danger':'btn-primary')} onClick={hold}><Icon name={holding==='cancelled'?'x':'clock'} size={15}/>{holding==='cancelled'?'Cancel request':'Place on hold'}</button>
                    </div>
                  </div>
                )}
                <dl className="le-rows">
                  <dt>Type</dt><dd>{TR_TYPES[item.rtype].label}{item.rtype!=='interpretation'?' · '+item.kind:''}</dd>
                  <dt>Languages</dt><dd><b>{leLangPair(item)}</b></dd>
                  <dt>Team</dt><dd>{item.lang} team</dd>
                  {item.dueAt && <><dt>Due</dt><dd><b>{LE_DATE(item.dueAt)}</b> <span style={{color:due.tone}}>{due.label.replace('Due ','')}</span></dd></>}
                  <dt>Priority</dt><dd><TrPriority k={item.priority}/></dd>
                  {item.rtype==='interpretation' && item.session ? (
                    <React.Fragment>
                      <dt>Session</dt><dd>{item.session.mode} · {LE_DATE(item.session.when)}, {new Date(item.session.when).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})} · {item.session.duration} min</dd>
                      <dt>Where</dt><dd>{item.session.where||'Not set yet'}</dd>
                    </React.Fragment>
                  ) : (
                    <React.Fragment><dt>Scope</dt><dd>{leUnits(item).type==='time'?'Whole file ('+leClock(leUnits(item).total)+')':'All '+leTotalLabel(item)}</dd></React.Fragment>
                  )}
                  {item.rtype!=='interpretation' && <React.Fragment><dt>Marked</dt><dd style={{color:'var(--success-foreground)'}}>Valuable</dd></React.Fragment>}
                  <dt>Case</dt><dd>{item.caseId}</dd>
                  <dt>Requested</dt><dd>{item.from} · {leAgo(item.createdAt)}</dd>
                </dl>
                {item.note && (
                  <div className="le-note">
                    <div className="muted" style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1)'}}>Note from {item.from}</div>
                    <div style={{fontSize:'var(--text-base)',lineHeight:1.5}}>{item.note}</div>
                  </div>
                )}
                {item.hold && (
                  <div className="le-note" style={{background:LE_HOLD[item.hold].tint,borderColor:'transparent'}}>
                    <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',marginBottom:'var(--space-1)',color:LE_HOLD[item.hold].color}}>{LE_HOLD[item.hold].label} {leAgo(item.heldAt).toLowerCase()}</div>
                    <div style={{fontSize:'var(--text-base)',lineHeight:1.5,marginBottom:'var(--space-2-5)'}}>{item.holdReason||'No reason given.'}</div>
                    {!isTranslator && <button className="btn btn-secondary" onClick={reopen}><Icon name={item.hold==='on_hold'?'play':'undo'} size={15}/>{item.hold==='on_hold'?'Resume':'Reopen'}</button>}
                  </div>
                )}
              </section>

              {item.stage==='complete' && item.tasks.length>0 && (
                <section className="le-psec">
                  <h3 className="eyebrow" style={{margin:'0 0 var(--space-2-5)'}}>{item.tasks.length>1?'Tasks':'Done by'}</h3>
                  <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
                    {item.tasks.map(t=><div key={t.n} style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><Icon name="check_circle" size={15} style={{color:'var(--success-foreground)'}}/>{item.tasks.length>1?'Task '+t.n+' · '+leRange(item,t.start,t.end):'Whole file'}<span style={{flex:1}}></span>{(t.assignee||t.qc) && LE_TEAM_BY_ID[t.assignee||t.qc].name}</div>)}
                  </div>
                </section>
              )}

              {/* 3 · history */}
              <section className="le-psec">
                <h3 className="eyebrow" style={{margin:'0 0 var(--space-3)'}}>History</h3>
                <ol style={{listStyle:'none',margin:0,padding:0,display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
                  {[...(item.history||[])].reverse().map((h,n)=>(
                    <li key={n} style={{display:'flex',gap:'var(--space-2-5)',fontSize:'var(--text-sm)'}}>
                      <span style={{width:7,height:7,borderRadius:'50%',background:'var(--border-strong)',marginTop:'var(--space-1-5)',flex:'none'}}></span>
                      <span style={{flex:1}}>{h.what}<span className="muted"> · {(LE_TEAM_BY_ID[h.who]||{}).name||'—'} · {leAgo(h.t)}</span></span>
                    </li>
                  ))}
                  <li style={{display:'flex',gap:'var(--space-2-5)',fontSize:'var(--text-sm)'}}>
                    <span style={{width:7,height:7,borderRadius:'50%',background:'var(--border-strong)',marginTop:'var(--space-1-5)',flex:'none'}}></span>
                    <span style={{flex:1}}>{item.rtype==='interpretation'?'Requested an interpreter':'Marked valuable and sent'} to the {item.lang} team<span className="muted"> · {item.from} · {leAgo(item.createdAt)}</span></span>
                  </li>
                </ol>
              </section>
            </div>
          </aside>
        )}
        {item.rtype==='interpretation' ? <LeSessionPanel item={item} showList={showList} setShowList={setShowList}/> : (
          <div style={{flex:1,minWidth:0,display:'flex',padding:'var(--space-3)',background:'var(--background)'}}>
            <div className="card" style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',overflow:'hidden',padding:0}}>
              {/* file header, as in the search-results viewer */}
              <div style={{padding:'var(--space-3-5) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',display:'flex',minWidth:0}}><LeFileName name={item.title}/></div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)',display:'flex',alignItems:'center',gap:'var(--space-1)',flexWrap:'wrap'}}>{item.rtype!=='interpretation' && <><FileUid name={item.title} copy/> · </>}Case {item.caseId} › {item.kind} · {leTotalLabel(item)}</div>
              </div>
              <div style={{flex:1,display:'flex',minHeight:0}}>
                <RxViewer r={r} q="" showList={showList} setShowList={setShowList} showDetails={showDetails} setShowDetails={setShowDetails} req={reqStub} plainOriginal/>
                {showDetails
                  ? <RxDetails r={r} q="" status="valuable" val={null} history={[]} flags={[]} fmap={{}} tab={tab} setTab={setTab} extraTabs={leTermTabs}/>
                  : <DetailsRail tab={tab} onPick={t=>{ setTab(t); setShowDetails(true); }} extraTabs={leTermTabs}/>}
              </div>
            </div>
          </div>)}
    </div>
  );
}

// a button that opens a menu — thin adapter over the shared Menu (D-029). items: [icon, label, description, fn, danger] or 'sep'
function LeMenu({button, label, items, width=260, align='right'}){
  return <Menu label={label} width={width} align={align==='right'?'end':'start'} trigger={button}
    items={items.map(it=> it==='sep' ? 'sep' : ({icon:it[0], label:it[1], description:it[2]||undefined, onSelect:it[3], danger:!!it[4]}))}/>;
}

// language tools, reachable from the workspace header
function LeToolsMenu({setPage, openTool}){
  return (
    <LeMenu label="Language tools" width={290}
      button={({props})=><button {...props} className="btn btn-secondary"><Icon name="translate" size={15}/>Language tools<Icon name="chevron_down" size={14}/></button>}
      items={[
        ['translate','Transversion','Translate your own file or digitise handwriting', ()=>openTool('transversion')],
        ['book','Term base','Shared names, terms and approved translations', ()=>setPage('termbase')],
        ['grid','All tools','Everything in the Tools catalogue', ()=>setPage('tools')],
      ]}/>
  );
}

// ---------- workspace ----------
function LE2Workspace({setPage, flash, role}){
  const items = useLeItems();
  const [openId,setOpenId] = React.useState(()=>{ const v=window.__le2Open; window.__le2Open=null; return v||null; });
  const [drawer,setDrawer] = React.useState(null);  // 'archive' | 'team'
  const [creating,setCreating] = React.useState(false);
  const [work,setWork] = React.useState(()=>{ const v=window.__le2Work; window.__le2Work=null; return v||null; });   // {id, n, back}: a task open in preview, the editor or QC review (D-058)
  window.__leWork = (id, n)=>setWork({id, n});
  const [tool,setTool] = React.useState(null);   // a language tool opened from here
  const [seenAt,setSeenAt] = React.useState(()=>{ try{ return +localStorage.getItem(LE_SEEN_KEY) || Date.now()-30*H; }catch(e){ return Date.now()-30*H; } });
  React.useEffect(()=>{
    const t=()=>setDrawer('team'); window.addEventListener('le2:team',t);
    const o=()=>{ if(window.__le2Open){ setOpenId(window.__le2Open); window.__le2Open=null; } }; window.addEventListener('le2:open',o);
    const w=()=>{ if(window.__le2Work){ setWork(window.__le2Work); window.__le2Work=null; } }; window.addEventListener('le2:work',w);
    // leaving the page counts as a visit
    return ()=>{ window.removeEventListener('le2:team',t); window.removeEventListener('le2:open',o); window.removeEventListener('le2:work',w); try{ localStorage.setItem(LE_SEEN_KEY, String(Date.now())); }catch(e){} };
  },[]);
  // switching between the queue and a request starts at the top, so the header is never left half under the nav
  React.useEffect(()=>{ window.scrollTo(0,0); requestAnimationFrame(()=>window.scrollTo(0,0)); },[openId, work && work.id, work && work.n]);
  function markSeen(){ const n=Date.now(); setSeenAt(n); try{ localStorage.setItem(LE_SEEN_KEY,String(n)); }catch(e){} }
  const item = openId && items.find(i=>i.id===openId);
  const workItem = work && items.find(i=>i.id===work.id);
  if(workItem) return <div className="rise"><LeTaskWork key={work.id+'#'+work.n} item={workItem} n={work.n} role={role} flash={flash}
    backLabel={work.back==='tasks'?'Back to Tasks':null} onBack={()=>{ if(work.back==='tasks'){ setWork(null); setPage('tasks'); } else setWork(null); }}/></div>;
  const archived = items.filter(i=>i.hold || i.stage==='complete').length;

  const actions = (
    <React.Fragment>
      <button className="btn btn-secondary" onClick={()=>setDrawer('archive')}><Icon name="archive" size={15}/>Archive</button>
      <LeToolsMenu setPage={setPage} openTool={setTool}/>
      {role!=='translator' && <button className="btn btn-secondary" onClick={()=>setDrawer('team')}><Icon name="users" size={15}/>My team</button>}
      <button className="btn btn-primary" onClick={()=>setCreating(true)}><Icon name="plus" size={16} sw={2.2}/>New request</button>
    </React.Fragment>
  );

  return (
    <div className="rise">
      <PageHeader title="Language Support" setPage={setPage} tourRoot="ws-header" tour="ws-title" tourAction="ws-action"
        crumbs={item ? [{label:'Queue', onClick:()=>setOpenId(null)}, {label:item.id}] : [{label:'Queue'}]}
        wide={!!item} action={actions}/>
      {item
        ? <LeDetail item={item} items={items} role={role} onBack={()=>setOpenId(null)} flash={flash}/>
        : <LeQueue items={items} role={role} onOpen={setOpenId} seenAt={seenAt} markSeen={markSeen} flash={flash}/>}
      {drawer==='archive' && <LeArchive items={items} role={role} onClose={()=>setDrawer(null)} onOpen={id=>{ setDrawer(null); setOpenId(id); }} flash={flash}/>}
      {drawer==='team' && <LeTeam items={items} onClose={()=>setDrawer(null)} onOpen={id=>{ setDrawer(null); setOpenId(id); }} flash={flash}/>}
      {tool==='transversion' && <TransversionModal onClose={()=>setTool(null)} flash={flash}/>}
      {creating && <SendToTranslatorModal source={{key:'manual:'+Date.now(), kind:'Document', title:'', caseId:'22-1187'}}
        onClose={()=>setCreating(false)} onSent={r=>{ setCreating(false); flash&&flash('Request '+r.id+' added to the queue'); }}/>}
    </div>
  );
}
// D-094: a board card opens its task at its step: editable if it's yours, read-only otherwise (the editor decides). Back returns to Tasks.
function leOpenTask(id, n, setPage){
  window.__le2Work = {id, n, back:'tasks'};
  (setPage || window.__setPage)('le2');
  setTimeout(()=>window.dispatchEvent(new CustomEvent('le2:work')),0);
}
function leOpenRequest(id, setPage){
  window.__le2Open = id || null;
  (setPage || window.__setPage)('le2');
  setTimeout(()=>window.dispatchEvent(new CustomEvent('le2:open')),0);
}

// D-094: Details on a Language Support board card — this task, the request, recent activity
function LeCardDetails({card, onClose}){
  const items = useLeItems();
  const r = items.find(i=>i.id===card.req);
  if(!r) return null;
  const t = r.tasks.find(x=>x.n===card.n) || {};
  const due = leBoardDue(t.stage==='complete'?null:r.dueAt);
  const col = ((WF.translation.cols||[]).find(c=>c.id===leBoardCol(t))||{}).label;
  const multi = r.tasks.length>1;
  const mine = leTaskOwner(t)===LE_ME;
  const sec = (title, children)=>(
    <section style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
      <h3 className="eyebrow" style={{margin:'0 0 var(--space-2-5)'}}>{title}</h3>{children}
    </section>);
  const row = (k,v)=>v ? <div style={{display:'flex',gap:'var(--space-3)',fontSize:'var(--text-sm)',padding:'var(--space-1) 0'}}><span className="muted" style={{width:110,flex:'none'}}>{k}</span><span style={{flex:1,minWidth:0,overflowWrap:'anywhere'}}>{v}</span></div> : null;
  const person = id=>id && LE_TEAM_BY_ID[id] ? <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)'}}><LeAvatar id={id} size={20}/>{LE_TEAM_BY_ID[id].name}</span> : <span className="muted">Not assigned</span>;
  const steps = leSteps(r.rtype);
  const open = ()=>{ onClose(); r.rtype==='interpretation' ? leOpenRequest(r.id) : leOpenTask(r.id, t.n); };
  const hist = [...(r.history||[])].reverse().slice(0,4);
  return (
    <LeDrawer title={r.title} sub={r.id+' · '+TR_TYPES[r.rtype].label+(multi?' · Task '+t.n+' of '+r.tasks.length:'')} lead={<LeTypeIcon rt={r.rtype}/>} onClose={onClose} width={480}
      head={<div style={{display:'flex',gap:'var(--space-2)',padding:'var(--space-3) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
        <button className="btn btn-primary" onClick={open}>{mine && t.stage!=='complete' ? 'Continue working' : 'Open task'}<Icon name="arrow_right" size={15}/></button>
        <button className="btn btn-secondary" onClick={()=>{ onClose(); leOpenRequest(r.id); }} title="Every part, the requester, history and manager actions">View full request</button>
      </div>}>
      {sec('This task', <>
        {row('Step', col ? col+' · since '+leSinceLabel(leStageAt(r, t)) : null)}
        {multi && row('Part', leRange(r, t.start, t.end))}
        {row('Due', due ? <span style={{color:due.color,fontWeight:due.weight}}>{due.label}</span> : t.stage==='complete' ? 'Complete' : '—')}
        {t.stage!=='complete' && r.rtype!=='interpretation' && row('Progress', (t.progress||0)+'%')}
        {steps.map(st=><React.Fragment key={st.field}>{row(st.label, person(t[st.field]))}</React.Fragment>)}
        {!mine && t.stage!=='complete' && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}}>You’re not on this step, so the task opens read-only.</div>}
      </>)}
      {sec('Request', <>
        {row('File ID', <FileUid name={r.title} copy/>)}
        {row('Language', r.lang+' → English')}
        {row('Scope', leScope(r))}
        {row('Priority', ({flash:'Flash', priority:'Priority', routine:'Routine'})[r.priority])}
        {row('Size', typeof leTotalLabel==='function' ? leTotalLabel(r) : null)}
        {row('Requested by', r.from)}
        {row('Case', r.caseId)}
        {row('Requested', r.createdAt ? leSinceLabel(r.createdAt) : null)}
        {row('Instructions', r.note)}
      </>)}
      {hist.length>0 && sec('Recent activity', <ul style={{listStyle:'none',margin:0,padding:0,display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        {hist.map((h,k)=><li key={k} style={{fontSize:'var(--text-sm)'}}>{h.what}<div className="muted" style={{fontSize:'var(--text-xs)'}}>{(LE_TEAM_BY_ID[h.who]||{name:'Someone'}).name} · {leAgo(h.t)}</div></li>)}
      </ul>)}
    </LeDrawer>
  );
}

// dashboard panel for the Translation Manager role
function LeAssignPanel({setPage}){
  const items = useLeItems();
  const un = items.filter(i=>i.need).sort((a,b)=>LE_PRI_ORDER[a.priority]-LE_PRI_ORDER[b.priority] || (a.dueAt||9e15)-(b.dueAt||9e15));
  const open = id=>leOpenRequest(id, setPage);
  return (
    <div className="card" style={{overflow:'hidden',marginBottom:'var(--space-5)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3-5) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
        <span style={{width:34,height:34,borderRadius:9,background:'var(--primary-tint)',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="translate" size={17}/></span>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)'}}>Needs assignment</div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>{un.length} request{un.length===1?'':'s'} waiting for someone to be assigned</div>
        </div>
        <button className="btn btn-secondary" onClick={()=>open(null)}>Open queue<Icon name="arrow_right" size={14}/></button>
      </div>
      {un.slice(0,4).map(i=>{ const d=leDue(i); return (
        <div key={i.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
          <LeTypeIcon rt={i.rtype} size={30}/>
          <div style={{flex:1,minWidth:0}}>
            <button className="le-title" onClick={()=>open(i.id)} title={i.title}><LeFileName name={i.title} file={i.rtype!=='interpretation'}/></button>
            <div className="muted" style={{fontSize:'var(--text-xs)'}}>{i.lang} team · {leTotalLabel(i)} · from {i.from}</div>
          </div>
          <LeStatus r={i}/>
          <TrPriority k={i.priority}/>
          <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-medium)',color:d.tone,width:90,textAlign:'right'}}>{d.label}</span>
          <button className="btn btn-primary" onClick={()=>open(i.id)}><Icon name="user" size={15}/>Assign</button>
        </div>
      ); })}
      {un.length===0 && <div className="muted" style={{padding:'var(--space-5) var(--space-5)',fontSize:'var(--text-sm)'}}>Everything is assigned.</div>}
    </div>
  );
}

// ---------- tasks on the Tasks page and in My tasks ----------
// every task someone is working on becomes a card in a "Translation" workflow
// D-065 board columns: Assigned (not started) · In work · In QC · Finalize · Complete
function leBoardCol(t){
  const started = t.started || (t.progress||0)>0;
  return t.stage==='complete' ? 'complete' : t.stage==='format' ? 'finalize' : t.stage==='qc' ? 'qc'
    : t.stage==='session' || t.stage==='notes' || (t.stage==='translation' && started) ? 'work' : 'assigned';
}
const LE_SCOPE_LABEL = {gist:'Gist / Summary', partial:'Partial', full:'Full'};
const LE_SEED_SCOPE = {'LX-2054':'partial', 'LX-2058':'gist', 'LX-2062':'partial'};   // demo requests made before scope was asked
const leScope = r=>LE_SCOPE_LABEL[r.scope || LE_SEED_SCOPE[r.id] || 'full'];
// when a task reached its current step: stamped on change; older tasks fall back to the request's latest activity
function leStageAt(r, t){
  if(t.stageAt) return t.stageAt;
  if(t.stage==='complete' && t.completedAt) return t.completedAt;
  const h = r.history||[]; return h.length ? h[h.length-1].t : r.createdAt;
}
// D-094: board due line. Red overdue · orange under 48 hours · gray 2 days or more
function leBoardDue(dueAt){
  if(!dueAt) return null;
  const d = dueAt-Date.now();
  if(d<0){ const a=-d; return {label:'Overdue '+(a<H ? Math.max(1,Math.round(a/60e3))+'m' : a<D ? Math.round(a/H)+'h' : Math.round(a/D)+'d'), color:'var(--destructive-hover)', weight:500}; }
  const v = d<H ? Math.max(1,Math.round(d/60e3))+'m' : d<2*D ? Math.round(d/H)+'h' : Math.round(d/D)+'d';
  return d<2*D ? {label:'Due in '+v, color:'var(--cat-orange)', weight:500} : {label:'Due in '+v, color:'var(--muted-foreground)', weight:400};
}
// everyone on a task, in step order
const leTaskPeople = t=>[t.assignee, t.qc, t.fmt].filter((x,i,a)=>x && a.indexOf(x)===i);
function leSinceLabel(t){
  const d = new Date(t), today = new Date(); const y = new Date(); y.setDate(today.getDate()-1);
  const time = d.toLocaleTimeString('en-US',{hour:'numeric', minute:'2-digit'});
  const day = d.toDateString()===today.toDateString() ? 'Today' : d.toDateString()===y.toDateString() ? 'Yesterday' : d.toLocaleDateString('en-US',{weekday:'short', month:'short', day:'numeric'});
  return day+', '+time;
}
function leTaskCards(items){
  const out = [];
  items.forEach(r=>{
    if(r.hold) return;
    r.tasks.forEach(t=>{
      const who = leTaskOwner(t) || (t.stage==='complete' ? t.assignee : null);
      if(!who) return;
      const due = leDue(r), soon = r.dueAt && r.dueAt>=Date.now() && r.dueAt-Date.now()<D;
      const w = leBoardCol(t);
      out.push({ id:r.id+'·'+t.n, le:true, req:r.id, n:t.n, wf:'translation', w, g:t.stage==='complete'?'done':'in_progress',
        title:r.title+(r.tasks.length>1?' — '+leRange(r,t.start,t.end):''),
        desc:TR_TYPES[r.rtype].label+' · '+leIn(t.stage, r.rtype)+(r.tasks.length>1?' · Task '+t.n+' of '+r.tasks.length:''),
        file:r.title, part:r.tasks.length>1?{n:r.tasks.findIndex(x=>x.n===t.n)+1, of:r.tasks.length, range:leRange(r,t.start,t.end)}:null,
        typeLabel:TR_TYPES[r.rtype].label, rtype:r.rtype, lang:r.lang, scope:leScope(r), people:leTaskPeople(t).length?leTaskPeople(t):[who],
        stageAt:leStageAt(r, t), dueAt:t.stage==='complete'?null:r.dueAt,
        who, pri:r.priority==='flash'?'urgent':r.priority==='priority'?'high':null, due:t.stage==='complete'?'':due.label.replace('Due in ','in '),
        tone:soon&&t.stage!=='complete'?'today':null, done:t.stage==='complete', doneDate:t.completedAt?leAgo(t.completedAt):'', mine:who==='tyler' });
    });
  });
  return out;
}
function useLeTaskCards(){ const items = useLeItems(); return React.useMemo(()=>leTaskCards(items),[items]); }
if(typeof WF!=='undefined'){
  WF.translation = {label:'Language Support', icon:'ws_language', color:'var(--primary)', tint:'var(--primary-tint)',
    cols:[{id:'assigned',label:'Assigned'},{id:'work',label:'In work'},{id:'qc',label:'In QC'},{id:'finalize',label:'Finalize'},{id:'complete',label:'Complete',tail:true}]};
}

Object.assign(window, { leOpenTask, LeCardDetails, leBoardDue, leSinceLabel, LeLeaveDialog, useLeLeave, leLeaveLoad, leLeaveRange, LE_LEAVE_TYPES, leIso, leTaskOwner, leDue, LE_DATE, LE_TEAM_BY_ID, LE_ME, LE2Workspace, LeAssignPanel, useLeItems, useLeTaskCards, leOpenRequest, LE_TEAM });
