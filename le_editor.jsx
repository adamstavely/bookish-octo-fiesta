// le_editor.jsx — one linguist's task: preview → accept → segment editor → QC review (D-058)
// Opened from the LE queue (Preview, Continue, Review) with window.__leWork(requestId, taskN).
// Documents and email: paragraph segments by page. Audio, video and voice notes: ~8-second cues with a player.
// Each segment carries its own machine translation and a confidence score; "Copy" puts it in the target box.
// Documents show the file itself in LeDocViewer, with segment highlights (D-126). Segment settings live in LeSegSettings.

const LE_SEG_BANK = {
  Spanish:[['Condiciones de pago','Payment terms'],['El pago vence a los treinta días de la fecha de la factura.','Payment is due thirty days from the invoice date.'],
    ['Los pagos atrasados estarán sujetos al tipo de interés especificado en la Sección 7.','Late payments will be subject to the interest rate specified in Section 7.'],
    ['El comité revisó los riesgos identificados en la auditoría.','The committee reviewed the risks identified in the audit.'],
    ['La transferencia se realizará a la cuenta de Helios en Chipre.','The transfer will be made to the Helios account in Cyprus.'],
    ['Cada parte cumplirá sus obligaciones de buena fe.','Each party shall perform its obligations in good faith.']],
  French:[['Conditions générales','General terms'],['Le virement trimestriel sera effectué vendredi.','The quarterly transfer will be made on Friday.'],
    ['Merci de confirmer le montant avant 17 heures.','Please confirm the amount before 5 p.m.'],
    ['Le bureau de Lyon a validé les instructions de virement.','The Lyon office approved the wire instructions.'],
    ['Aucune copie signée n’a été conservée.','No signed copy was kept.'],['Le conseil se réunira le 14 décembre.','The board will meet on 14 December.']],
  German:[['Allgemeine Bedingungen','General conditions'],['Die Zahlung ist innerhalb von dreißig Tagen fällig.','Payment is due within thirty days.'],
    ['Der Geschäftsführer hat die Überweisung genehmigt.','The managing director approved the transfer.'],
    ['Bitte rufen Sie mich vor Freitag zurück.','Please call me back before Friday.'],
    ['Die Gesellschaft wurde 2019 im Handelsregister eingetragen.','The company was entered in the commercial register in 2019.'],['Die Unterlagen liegen in Frankfurt.','The documents are in Frankfurt.']],
  Arabic:[['تعليمات الدفع','Payment instructions'],['سيصل الشحن إلى بورسعيد يوم الخميس.','The shipment will arrive in Port Said on Thursday.'],
    ['لا تذكر اسم الشركة على الهاتف.','Don’t mention the company name on the phone.'],['الدفعة الثانية جاهزة.','The second payment is ready.'],
    ['تواصل مع الوسيط بعد الظهر.','Contact the broker in the afternoon.'],['المستندات عند المحامي.','The documents are with the lawyer.']],
  Russian:[['Устав компании','Company charter'],['Акционеры утвердили изменения в уставе.','The shareholders approved the changes to the charter.'],
    ['Совет директоров состоит из трёх человек.','The board of directors has three members.'],['Перевод был отправлен из Кипра.','The transfer was sent from Cyprus.'],
    ['Документы подписаны в Москве.','The documents were signed in Moscow.'],['Срок полномочий — пять лет.','The term of office is five years.']],
  Turkish:[['Sesli not','Voice note'],['Kargo yarın limana varacak.','The cargo will arrive at the port tomorrow.'],
    ['Parayı ikinci hesaba gönder.','Send the money to the second account.'],['Gümrükte sorun çıkmasın.','Make sure there’s no trouble at customs.'],
    ['Akşam seni ararım.','I’ll call you in the evening.'],['Belgeleri Demir’e ver.','Give the documents to Demir.']],
};
const LE_MEDIA_KINDS = ['Audio','Video','Voice note'];
// image regions: where each piece of text sits on the picture (percent boxes)
const LE_REGIONS = [{label:'Title', box:[8,6,84,12]},{label:'Header', box:[8,22,60,8]},{label:'Sign', box:[56,38,36,22]},{label:'Caption', box:[8,66,52,10]},{label:'Footer note', box:[8,84,84,8]}];
const LE_AUTOFILL_AT = 85;   // auto-fill confidence threshold (D-061)
const LE_AUTOFILL_KEY = 'imin_le_autofill';
const LE_RTL = {Arabic:true};
// segment settings (D-126): one popover in the segment bar, remembered per translator
const LE_SEGSET_KEY = 'imin_le_segset';
const LE_SEGSET_DEF = {layout:'stack', hl:'status', sync:'follow', after:'next'};
function leSegSetLoad(){ try{ return {...LE_SEGSET_DEF, ...JSON.parse(localStorage.getItem(LE_SEGSET_KEY)||'{}')}; }catch(e){ return {...LE_SEGSET_DEF}; } }
const leHash = s=>{ let h=0; for(const c of String(s)) h=(h*31+c.charCodeAt(0))|0; return Math.abs(h); };
const leClockShort = s=>{ s=Math.max(0,Math.round(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

// the task's segments: made once, then kept on the task
function leMakeSegs(item, t){
  const bank = LE_SEG_BANK[item.lang] || LE_SEG_BANK.Spanish;
  const media = LE_MEDIA_KINDS.includes(item.kind);
  const unitType = leUnits(item).type;
  const out = [];
  if(unitType==='regions'){
    for(let k=t.start||0; k<Math.min(t.end||5, LE_REGIONS.length); k++){ const p = bank[k%bank.length];
      out.push({id:'r'+k, region:LE_REGIONS[k].label, box:LE_REGIONS[k].box, src:p[0], mt:p[1], conf:62+leHash(item.id+t.n+k)%36, target:'', status:'todo'}); }
    return out;
  }
  if(unitType==='messages'){
    const first = t.start||0, last = Math.min(t.end||1, first+30);
    for(let m=first, k=0; m<last; m++, k++){ const p = bank[(k+1)%bank.length];
      out.push({id:'m'+k, msg:m+1, src:p[0], mt:p[1], conf:62+leHash(item.id+t.n+k)%36, target:'', status:'todo'}); }
    return out;
  }
  if(media){
    const step = 8, start = t.start||0, end = Math.min(t.end||60, start+step*30);
    for(let s=start, k=0; s<end; s+=step, k++){ const p = bank[k%bank.length];
      out.push({id:'c'+k, at:s, to:Math.min(end,s+step), page:null, src:p[0], mt:p[1], conf:62+leHash(item.id+t.n+k)%36, target:'', status:'todo'}); }
  } else {
    const first = (t.start||0)+1, last = Math.min(t.end||1, first+9);
    let k=0;
    for(let pg=first; pg<=last; pg++) for(let j=0;j<3;j++,k++){ const p = bank[(k + (pg===first&&j===0?0:1))%bank.length];
      out.push({id:'s'+k, page:pg, heading:j===0 && pg===first, src:p[0], mt:p[1], conf:62+leHash(item.id+t.n+k)%36, target:'', status:'todo'}); }
  }
  return out;
}
const leSegWords = s=>(s.trim()?s.trim().split(/\s+/).length:0);
// fill empty to-do segments the machine is sure about (marked so turning auto-fill off can undo it)
function leAutofill(list){ return list.map(s=>s.status==='todo' && !s.target && s.conf>=LE_AUTOFILL_AT ? {...s, target:s.mt, status:'draft', auto:true} : s); }
function leUnfill(list){ return list.map(s=>s.auto && s.status==='draft' && s.target===s.mt ? {...s, target:'', status:'todo', auto:false} : s); }
// ---- translation memory (D-128) ----
// Past confirmed translations. Privilege: a task only sees its own matter (caseId) plus the approved library
// of generic phrases cleared for reuse anywhere. Other matters' translations are never shown, not even as a count.
const LE_TM = {
  Spanish:[
    {src:'Condiciones de pago', tgt:'Payment terms', from:'LX-2041', caseId:'22-1187'},
    {src:'El pago vence a los treinta días de la fecha de la factura.', tgt:'Payment falls due thirty days after the invoice date.', from:'LX-2041', caseId:'22-1187'},
    {src:'Los pagos atrasados estarán sujetos al tipo de interés especificado en la Sección 9.', tgt:'Late payments will be subject to the interest rate specified in Section 9.', from:'LX-2041', caseId:'22-1187'},
    {src:'Cada parte cumplirá sus obligaciones de buena fe.', tgt:'Each party shall perform its obligations in good faith.', from:'Library', lib:true},
    {src:'La transferencia se realizará a la cuenta de Helios en Chipre.', tgt:'The transfer shall be made to the Helios account in Cyprus.', from:'LX-1873', caseId:'19-0042'}],
  French:[
    {src:'Conditions générales', tgt:'General terms', from:'Library', lib:true},
    {src:'Merci de confirmer le montant avant 16 heures.', tgt:'Please confirm the amount before 4 p.m.', from:'LX-2033', caseId:'22-1187'}],
  German:[
    {src:'Allgemeine Bedingungen', tgt:'General conditions', from:'Library', lib:true},
    {src:'Die Zahlung ist innerhalb von vierzehn Tagen fällig.', tgt:'Payment is due within fourteen days.', from:'LX-2019', caseId:'22-1187'}],
  Russian:[
    {src:'Совет директоров состоит из трёх человек.', tgt:'The board of directors consists of three members.', from:'LX-2007', caseId:'22-1187'}],
};
const LE_TM_MIN = 70;   // below this a past translation is more distraction than help
function leSim(a, b){   // word overlap, 0–100
  const x = a.toLowerCase().split(/\s+/).filter(Boolean), y = b.toLowerCase().split(/\s+/).filter(Boolean);
  if(!x.length || !y.length) return 0; if(a.trim()===b.trim()) return 100;
  const L = Array.from({length:x.length+1},()=>new Array(y.length+1).fill(0));
  for(let i=x.length-1;i>=0;i--) for(let j=y.length-1;j>=0;j--) L[i][j] = x[i]===y[j] ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
  return Math.min(99, Math.round(200*L[0][0]/(x.length+y.length)));
}
function leTmMatch(item, src){
  let best = null;
  (LE_TM[item.lang]||[]).filter(e=>e.lib || e.caseId===item.caseId).forEach(e=>{ const pct = leSim(e.src, src); if(pct>=LE_TM_MIN && (!best || pct>best.pct)) best = {...e, pct}; });
  return best;
}
// demo: a returned task carries the text QC objected to (t.seedTargets), applied once
function leSeedFix(t, list){ if(!t || !t.seedTargets || t.seedDone) return list;
  return list.map((s,i)=>t.seedTargets[i]!=null ? {...s, target:t.seedTargets[i], status:'draft', fill:null, auto:false} : s); }
// fill empty to-dos from an identical sentence already translated in this file
function leRepeats(list){
  return list.map((s,i)=>{ if(s.status!=='todo' || s.target) return s;
    const j = list.findIndex((x,k)=>k!==i && x.src===s.src && x.target.trim() && x.status!=='todo');
    return j<0 ? s : {...s, target:list[j].target, status:'draft', fill:'repeat', repOf:j, fillText:list[j].target}; });
}
// at task start: exact memory matches, then repeats. Drafts only: nothing is ever confirmed for the translator.
function lePrefill(item, list){
  return leRepeats(list.map(s=>{ if(s.status!=='todo' || s.target) return s; const m = leTmMatch(item, s.src);
    return m && m.pct===100 ? {...s, target:m.tgt, status:'draft', fill:'exact', fillFrom:m.lib?'the approved library':m.from, fillText:m.tgt} : s; }));
}
// where a draft came from, for the meta line and the review screen
function leFillTag(s){
  if(s.status!=='draft') return '';
  if(s.fill && s.target!==s.fillText) return 'edited';
  if(s.fill==='exact') return 'exact match';
  if(s.fill==='repeat') return 'repeat of '+(s.repOf+1);
  if(s.auto && s.target===s.mt) return 'auto-filled';
  return '';
}
// open where the work is: the segment a QC note names, then the first to do, then the first draft
function leResume(list, t){
  const q = t && t.qcNote && /segment (\d+)/i.exec(t.qcNote.text||''); if(q && list[+q[1]-1]) return +q[1]-1;
  let k = list.findIndex(s=>s.status==='todo'); if(k>=0) return k;
  k = list.findIndex(s=>s.status==='draft'); return k<0 ? 0 : k;
}

// ---- quality checks (D-131): run on every translated segment, shown on it and at Submit for QC ----
const leNums = t=>(t.match(/\d[\d.,]*\d|\d/g)||[]).map(n=>n.replace(/[.,](?=\d{3}\b)/g,'').replace(',','.'));   // 142.500,00 and 142,500.00 compare equal
function leQa(s, hits){
  const out = [], tgt = (s.target||'').trim(); if(!tgt) return out;
  const low = tgt.toLowerCase();
  hits.forEach(h=>{ const want = h.tgt.replace(/\s*\(.*\)\s*$/,'').trim();
    const ok = [want, ...(h.also||[]).map(a=>a.t)].some(x=>low.includes(x.toLowerCase()));   // an acceptable alternative counts (D-133)
    if(!ok) out.push({kind:'term', text:'“'+h.src+'” should be “'+want+'”', fix:want, termId:h.id});
    // a lower-ranked glossary's answer (D-134): say which glossary wins here
    (h.other||[]).filter(o=>o.tgt.toLowerCase()!==want.toLowerCase() && low.includes(o.tgt.toLowerCase()) && !ok).forEach(o=>
      out.push({kind:'note', text:o.from+' says “'+o.tgt+'”. '+(h.from||'This matter')+' says “'+want+'”, shown first here.', fix:want, termId:h.id}));
    [...(h.avoid||[]).map(a=>a.t), ...(h.seen||[]).filter(x=>x!==want && x!==h.src)].forEach(bad=>{
      if(new RegExp('(^|[^\\p{L}])'+bad.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^\\p{L}])','iu').test(tgt))
        out.push({kind:'avoid', text:'Don’t use “'+bad+'”: write “'+want+'”', termId:h.id}); }); });
  const a = leNums(s.src), b = leNums(tgt);
  a.filter(n=>!b.includes(n)).forEach(n=>out.push({kind:'number', text:n+' is in the original but not in the translation'}));
  b.filter(n=>!a.includes(n)).forEach(n=>out.push({kind:'number', text:n+' is in the translation but not in the original'}));
  if(tgt===s.src.trim() && leSegWords(tgt)>2) out.push({kind:'same', text:'The translation is the same as the original'});
  return out;
}
const LE_KEYS = [['⌘/Ctrl + Enter','Confirm'],['Alt + ↓ / ↑','Next / previous segment'],['Alt + 1–9','Insert term 1–9 at the cursor'],
  ['Alt + M','Copy the machine translation'],['Alt + P','Use the past translation'],['Alt + I','Go to the next segment with an issue'],['?','Show these shortcuts (outside a text box)']];

// word-level diff: what the translator changed from the machine translation
function leDiff(a, b){
  const x = a.split(/(\s+)/).filter(Boolean), y = b.split(/(\s+)/).filter(Boolean);
  const m = x.length, n = y.length, L = Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--) for(let j=n-1;j>=0;j--) L[i][j] = x[i]===y[j] ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
  const out = []; let i=0, j=0;
  while(i<m && j<n){ if(x[i]===y[j]){ out.push(['=',x[i]]); i++; j++; } else if(L[i+1][j]>=L[i][j+1]) out.push(['-',x[i++]]); else out.push(['+',y[j++]]); }
  while(i<m) out.push(['-',x[i++]]); while(j<n) out.push(['+',y[j++]]);
  return out;
}
function LeDiff({mt, target}){
  if(!target.trim()) return <span className="muted">Not translated yet.</span>;
  if(target.trim()===mt.trim()) return <span className="muted">Same as the machine translation.</span>;
  return <span>{leDiff(mt, target).map(([op, w], k)=> op==='=' ? w : /^\s+$/.test(w) ? null : op==='+' ? <ins key={k} className="lew-ins">{w}</ins> : <del key={k} className="lew-del">{w}</del>)}</span>;
}

function LeTaskWork({item, n, role, onBack, flash, backLabel}){
  const backTo = backLabel || 'Back to queue';
  const t = item.tasks.find(x=>x.n===n);
  const media = LE_MEDIA_KINDS.includes(item.kind);
  const ut = leUnits(item).type;
  const image = ut==='regions', msgs = ut==='messages';
  const unit = media ? 'cue' : image ? 'region' : msgs ? 'message' : 'segment';
  const segFail = item.segFail && t && !t.segOk && !t.free;
  const free = t && t.free;
  const translatorView = role==='translator';
  const mineToTranslate = t && t.assignee===LE_ME && t.stage==='translation';
  const preview = t && mineToTranslate && !t.started && !(t.progress>0);   // anyone accepting their own task previews first
  const canReview = t && t.stage==='qc' && (!translatorView || t.qc===LE_ME);
  const [autofill,setAutofillState] = React.useState(()=>{ try{ return localStorage.getItem(LE_AUTOFILL_KEY)!=='0'; }catch(e){ return true; } });
  const [segs,setSegs] = React.useState(()=>{ if(!t) return []; if(t.segs) return leSeedFix(t, t.segs);
    let base = leMakeSegs(item, t);
    // a task that already had progress before segments were stored: its earlier share counts as confirmed
    const k = Math.round(base.length*(t.progress||0)/100); base = base.map((s,i)=>i<k ? {...s, target:s.mt, status:'confirmed'} : s);
    base = lePrefill(item, leSeedFix(t, base));   // D-128
    return autofill ? leAutofill(base) : base; });
  const cm = useLeComments(item, segs);   // D-148
  const narrow = useLeNarrow();
  const [freeText,setFreeText] = React.useState(()=> t && t.freeText || '');
  const [active,setActive] = React.useState(()=>leResume(segs, t));   // D-128: open where the work is
  const [reviewing,setReviewing] = React.useState(false);
  const treqs = useTermReqs();   // approved terms only (D-130)
  useTb();   // re-render when the term base changes (D-133)
  React.useEffect(()=>{ item && tbEnsureMatter(item.caseId, t && t.assignee); },[]);
  React.useEffect(()=>{ window.__le2Current = item ? {id:item.id, n} : null; },[]);   // lets the term base come back to this task (D-140)   // a matter's glossary exists from its first task (D-135)
  const [termPrefill,setTermPrefill] = React.useState(null);
  const [keysOpen,setKeysOpen] = React.useState(false);
  const [gate,setGate] = React.useState(false);   // Submit for QC with open issues
  const [filter,setFilter] = React.useState('all');
  const [side,setSide] = React.useState(false);   // Terms · Request · History start closed (D-126)
  const docMode = !media && !image && !msgs;
  const [set,setSetState] = React.useState(leSegSetLoad);
  function upSet(p){ setSetState(s=>{ const nx={...s, ...p}; try{ localStorage.setItem(LE_SEGSET_KEY, JSON.stringify(nx)); }catch(e){} return nx; }); }
  const [fileOpen,setFileOpen] = React.useState(()=>window.innerWidth>=1280);   // narrower: the file starts as a rail
  const docRef = React.useRef(null);
  const ignore = React.useRef({list:0, doc:0});   // lock scroll: skip the echo of our own scrolling
  const [sideTab,setSideTab] = React.useState('terms');
  function openSide(tab){ setSideTab(tab); setSide(true); }
  function goFromComment(i){ setFilter('all'); setReviewing(false); go(i); if(narrow) setSide(false);
    setTimeout(()=>{ const el = listRef.current && listRef.current.querySelector('[data-idx="'+i+'"]'); el && el.scrollIntoView({block:'center', behavior:'smooth'}); }, 60); }
  const [srcTab,setSrcTab] = React.useState('original');
  const [reviewEdit,setReviewEdit] = React.useState(false);
  const [returning,setReturning] = React.useState(false);
  const [retNote,setRetNote] = React.useState('');
  const [stopping,setStopping] = React.useState(false);
  const [stopWhy,setStopWhy] = React.useState('');
  const [playing,setPlaying] = React.useState(false);
  const canEdit = (mineToTranslate && !preview) || (canReview && reviewEdit);
  const canComment = (mineToTranslate && !preview) || canReview;
  function setAutofill(on){ setAutofillState(on); try{ localStorage.setItem(LE_AUTOFILL_KEY, on?'1':'0'); }catch(e){}
    if(mineToTranslate){ setSegs(ss=>{ const nx = on ? leAutofill(ss) : leUnfill(ss); persist(nx); return nx; }); } }
  function bulk(kind){
    setSegs(ss=>{ let c=0; const nx = ss.map(s=>{
      if(kind==='copy' && s.status==='todo' && !s.target){ c++; return {...s, target:s.mt, status:'draft'}; }
      if(kind==='confirm' && s.status==='draft' && s.target.trim()){ c++; return {...s, status:'confirmed'}; }
      return s; });
      persist(nx); flash && flash(c ? (kind==='copy' ? 'Copied the machine translation into '+c+' '+unit+(c===1?'':'s') : 'Confirmed '+c+' draft'+(c===1?'':'s')) : 'Nothing to change'); return nx; });
  }
  const dirty = React.useRef(false), saveT = React.useRef(null);
  const segsRef = React.useRef(segs), itemRef = React.useRef(item);   // the latest, for saves that run after a render
  segsRef.current = segs; itemRef.current = item;
  const listRef = React.useRef(null);

  // save to the task (debounced) — progress is the share confirmed
  function persist(next){
    dirty.current = true; clearTimeout(saveT.current);
    saveT.current = setTimeout(()=>flush(next), 500);
  }
  function flush(next){
    if(!dirty.current) return; dirty.current=false;
    const list = next || segsRef.current, done = list.filter(s=>s.status==='confirmed').length;
    leTaskUpdate(itemRef.current, n, {segs:list, progress:Math.round(done/list.length*100)}, null);
  }
  React.useEffect(()=>()=>{ clearTimeout(saveT.current); if(dirty.current) flush(); },[]);
  React.useEffect(()=>{ if(t && t.seedTargets && !t.seedDone){ dirty.current = true; leTaskUpdate(item, n, {seedDone:true, segs:segsRef.current}, null); } },[]);   // demo seed applied once
  // the QC reviewer opening the review counts as starting it (My team: Assigned → In work)
  React.useEffect(()=>{ if(t && t.stage==='qc' && t.qc===LE_ME && !t.qcStarted) leTaskUpdate(item, n, {qcStarted:true}, null); },[]);
  function change(i, patch){ setSegs(ss=>{ const nx = ss.map((s,k)=>k===i?{...s,...patch}:s); persist(nx); return nx; }); }
  function setTarget(i, v){ change(i, {target:v, status: v.trim() ? 'draft' : 'todo'}); }
  // put text where the cursor is in the open segment's text box (D-130); spaces added where needed
  function insertAt(i, text){ const s0 = segs[i]; if(!s0) return; const el = document.getElementById('lew-t-'+s0.id);
    const v = s0.target, a = el && document.activeElement===el ? el.selectionStart : v.length, b = el && document.activeElement===el ? el.selectionEnd : v.length;
    const pre = v.slice(0,a), post = v.slice(b), sp1 = pre && !/\s$/.test(pre) ? ' ' : '', sp2 = post && !/^[\s.,;:!?)]/.test(post) ? ' ' : '';
    setTarget(i, pre+sp1+text+sp2+post);
    requestAnimationFrame(()=>{ const e2 = document.getElementById('lew-t-'+s0.id); if(e2){ const c = (pre+sp1+text).length; e2.focus(); e2.setSelectionRange(c,c); } }); }
  function confirm(i){ if(!segs[i] || !segs[i].target.trim()) return;
    issuesOf(segs[i]).filter(q=>q.kind==='term').forEach(q=>tbStat(q.termId,'miss'));   // feeds "How it's doing" in the term base (D-133)
    // confirming fills identical sentences that are empty (or still hold an older repeat) as drafts (D-128)
    const tgt = segs[i].target; let reps = 0;
    const nx = segs.map((x,k)=>{ if(k===i) return {...x, status:'confirmed'};
      if(x.src===segs[i].src && ((x.status==='todo' && !x.target) || (x.fill==='repeat' && x.status==='draft' && x.target===x.fillText && x.target!==tgt))){
        reps++; return {...x, target:tgt, status:'draft', fill:'repeat', repOf:i, fillText:tgt}; }
      return x; });
    setSegs(nx); persist(nx);
    if(reps && flash) flash('Filled '+reps+' repeat'+(reps===1?'':'s')+' of this '+unit+' as draft'+(reps===1?'':'s'));
    if(set.after==='open'){   // next unconfirmed after this one, then from the top
      const open = k=>k!==i && segs[k].status!=='confirmed';
      let k = segs.findIndex((s,j)=>j>i && open(j)); if(k<0) k = segs.findIndex((s,j)=>open(j));
      go(k<0 ? i+1 : k);
    } else go(i+1); }
  function go(i){ const max = segs.length-1; setActive(Math.max(0, Math.min(max, i))); }
  function pick(i){ if(filter!=='all' && segs[i] && segs[i].status!==filter) setFilter('all'); go(i); }
  React.useEffect(()=>{ const el = listRef.current && listRef.current.querySelector('[data-active="1"]'); if(!el) return;
    ignore.current.list = Date.now()+400; el.scrollIntoView({block:'nearest', behavior:'smooth'}); },[active]);
  // lock scroll (D-126): whichever pane you scroll, the other follows to the same segment
  const lockOn = docMode && fileOpen && set.sync==='lock';
  function firstShown(box, sel){ const top = box.getBoundingClientRect().top+8;
    for(const el of box.querySelectorAll(sel)) if(el.getBoundingClientRect().bottom>top) return el; return null; }
  function onListScroll(){ const L = listRef.current, D = docRef.current;
    if(!lockOn || !L || !D || Date.now()<ignore.current.list) return;
    const row = firstShown(L, '[data-idx]'); if(!row) return; const k = +row.dataset.idx, s = segs[k];
    const at = D.querySelector('[data-seg="'+k+'"]') || (s && D.querySelector('[data-page="'+s.page+'"]')); if(!at) return;
    ignore.current.doc = Date.now()+150; D.scrollTop += at.getBoundingClientRect().top - D.getBoundingClientRect().top - 24; }
  function onDocScroll(){ const L = listRef.current, D = docRef.current;
    if(!lockOn || !L || !D || Date.now()<ignore.current.doc) return;
    const sp = firstShown(D, '[data-seg]'); if(!sp) return;
    const row = L.querySelector('[data-idx="'+sp.dataset.seg+'"]'); if(!row) return;
    ignore.current.list = Date.now()+150; L.scrollTop += row.getBoundingClientRect().top - L.getBoundingClientRect().top - 12; }

  if(!t) return <div className="page" style={{paddingTop:'var(--space-8)'}}><div className="card"><EmptyState icon="file" title="This task isn’t here any more"
    action={<button className="btn btn-secondary" onClick={onBack}><Icon name="chevron_left" size={15}/>{backTo}</button>}/></div></div>;

  const done = segs.filter(s=>s.status==='confirmed').length, drafts = segs.filter(s=>s.status==='draft').length, todo = segs.length-done-drafts;
  const terms = leTermsFor(item.lang, treqs, item.caseId);
  const issuesOf = s=>leQa(s, termsIn(s.src)).filter(q=>q.kind!=='note');   // notes about other glossaries aren't issues (D-137)
  const notesOf = s=>leQa(s, termsIn(s.src)).filter(q=>q.kind==='note');
  const issueIx = segs.map((s,i)=>issuesOf(s).length ? i : -1).filter(i=>i>=0);
  const shown = segs.map((s,i)=>[s,i]).filter(([s,i])=>filter==='all' || (filter==='issues' ? issueIx.includes(i) : s.status===filter));
  function termsIn(src){ return terms.filter(x=>src.toLowerCase().includes(x.src.toLowerCase())); }
  const scope = leRange(item, t.start, t.end);
  const multi = item.tasks.length>1;
  const qcName = t.qc && LE_TEAM_BY_ID[t.qc] ? LE_TEAM_BY_ID[t.qc].name : null;
  const assigneeName = t.assignee && LE_TEAM_BY_ID[t.assignee] ? LE_TEAM_BY_ID[t.assignee].name : '—';
  const due = leDue(item);
  const log = what=>[...(item.history||[]), {t:Date.now(), who:LE_ME, what}];
  const needFmt = item.formatting!=='none';

  function retrySeg(){ const tries = (t.segTries||0)+1;
    if(tries<2){ leTaskUpdate(item, n, {segTries:tries}, null); flash&&flash('Still couldn’t split it. Try once more, or translate without segments.'); }
    else { leTaskUpdate(item, n, {segTries:tries, segOk:true}, 'Segmented on retry'); flash&&flash('Split into '+segs.length+' '+unit+'s'); } }
  function goFree(on){ leTaskUpdate(item, n, {free:on, freeText}, on?'Switched to translating without segments':null); }
  function saveFree(v){ setFreeText(v); clearTimeout(saveT.current); saveT.current=setTimeout(()=>leTaskUpdate(itemRef.current, n, {freeText:v, progress:v.trim()?50:0}, null), 500); }
  function accept(){ leTaskUpdate(item, n, {started:true, startedAt:Date.now(), segs}, (multi?'Task '+n+' ':'')+'accepted by '+assigneeName); flash&&flash('Started · your clock is running'); }
  function submitQC(){ flush(segs); leTaskUpdate(item, n, {stage:'qc', segs, progress:100, qcNote:null, submittedAt:Date.now()}, (multi?'Task '+n+' ':'')+'submitted for QC'); flash&&flash('Sent to QC'); onBack(); }
  function approve(){
    const next = needFmt ? 'format' : 'complete';
    leTaskUpdate(item, n, {stage:next, segs, ...(next==='complete'?{completedAt:Date.now()}:{})}, (multi?'Task '+n+' ':'')+'passed QC'+(needFmt?' · to formatting':' · complete'));
    flash&&flash(needFmt?'Approved · sent to formatting':'Approved · complete'); onBack();
  }
  function sendBack(){
    leTaskUpdate(item, n, {stage:'translation', qcNote:{text:retNote.trim(), by:LE_ME, at:Date.now()}, segs}, (multi?'Task '+n+' ':'')+'returned to the translator');
    setReturning(false); flash&&flash('Returned to '+assigneeName); onBack();
  }
  function stop(){ leUpdate(item, {hold:'stopped', heldAt:Date.now(), heldBy:LE_ME, holdReason:stopWhy.trim(), history:log('Stopped · '+stopWhy.trim())}); setStopping(false); flash&&flash('Work stopped · moved to Archive'); onBack(); }

  // keyboard: ⌘/Ctrl+Enter confirms, Alt+↑/↓ moves
  function keys(e){
    if((e.metaKey||e.ctrlKey) && e.key==='Enter'){ e.preventDefault(); if(canEdit) confirm(active); }
    else if(e.altKey && e.key==='ArrowDown'){ e.preventDefault(); go(active+1); }
    else if(e.altKey && e.key==='ArrowUp'){ e.preventDefault(); go(active-1); }
    else if(e.altKey && /^Digit[1-9]$/.test(e.code)){ const h = termsIn(segs[active].src)[+e.code.slice(5)-1]; if(h && canEdit){ e.preventDefault(); insertAt(active, h.tgt.replace(/\s*\(.*\)\s*$/,'')); tbStat(h.id,'ins'); } }
    else if(e.altKey && e.code==='KeyM'){ if(canEdit){ e.preventDefault(); setTarget(active, segs[active].mt); } }
    else if(e.altKey && e.code==='KeyP'){ const m = leTmMatch(item, segs[active].src); if(m && canEdit){ e.preventDefault(); setTarget(active, m.tgt); } }
    else if(e.altKey && e.code==='KeyI'){ e.preventDefault(); const k = issueIx.find(x=>x>active); const to = k!=null ? k : issueIx[0]; if(to!=null){ setReviewing(false); go(to); } }
    else if(e.key==='?' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable){ e.preventDefault(); setKeysOpen(true); }
  }

  const header = (
    <div className="tg-jhead">
      <button className="btn btn-secondary btn-icon" aria-label={backTo} title={backTo} onClick={()=>{ flush(); onBack(); }}><Icon name="arrow_left" size={17}/></button>
      <div style={{minWidth:0,flex:1}}>
        <nav aria-label="Breadcrumb"><ol className="tg-crumbs">
          <li><button className="crumb" onClick={()=>{ flush(); onBack(); }}>Language Support</button></li><Icon name="chevron_right" size={12}/>
          <li><span>{item.id}</span></li>{multi && <><Icon name="chevron_right" size={12}/><li aria-current="page" style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>Task {n} · {scope}</li></>}
        </ol></nav>
        <h1 className="t-display t-page" style={{margin:'var(--space-1) 0 0',display:'flex',minWidth:0}}><LeFileName name={item.title}/></h1>
      </div>
      <LeTaskStatus t={t}/>
      {preview && <button className="btn btn-primary" onClick={accept}><Icon name="check" size={15}/>Accept and start</button>}
      {mineToTranslate && !preview && !segFail && (free
        ? <button className="btn btn-primary" disabled={!freeText.trim()} onClick={()=>{ leTaskUpdate(item, n, {stage:'qc', freeText, progress:100, qcNote:null, submittedAt:Date.now()}, (multi?'Task '+n+' ':'')+'submitted for QC'); flash&&flash('Sent to QC'); onBack(); }}><Icon name="send" size={15}/>Submit for QC</button>
        : <button className="btn btn-primary" aria-disabled={done<segs.length||undefined}
        title={done<segs.length ? (segs.length-done)+' '+unit+(segs.length-done===1?'':'s')+' still to confirm' : 'Send this task to QC'}
        onClick={()=>{ if(done<segs.length){ setFilter('all'); go(segs.findIndex(s=>s.status!=='confirmed')); return; } if(issueIx.length){ setGate(true); return; } submitQC(); }}><Icon name="send" size={15}/>Submit for QC</button>)}
      {canReview && <React.Fragment>
        <button className="btn btn-secondary" onClick={()=>setReturning(true)}><Icon name="undo" size={15}/>Return to translator</button>
        <button className="btn btn-primary" onClick={approve}><Icon name="check" size={15}/>Approve QC</button>
      </React.Fragment>}
      {!translatorView && ['translation','qc','format'].includes(t.stage) && (t.started || t.stage!=='translation') &&
        <Menu label="More task actions" width={220} align="end" trigger={({props})=><button {...props} className="btn btn-ghost btn-icon" aria-label="More task actions"><Icon name="dots-vertical" size={16}/></button>}
          items={[{icon:'x', label:'Stop work…', danger:true, onSelect:()=>setStopping(true)}]}/>}
    </div>
  );

  // ---- preview: look first, then accept ----
  if(preview){
    const rx = {id:item.id, title:item.title, lang:item.lang, snippet:item.text, machine:item.machine||'Machine translation unavailable for this file.', human:null, who:item.who||'lena',
      path:['Case '+item.caseId, item.kind], time:leAgo(item.createdAt), size:leTotalLabel(item), type:'documents'};
    return (
      <div className="lew">
        {header}
        <div className="lew-preview">
          <aside className="lew-preview__left"><PaneResizer k="lew-preview" vname="--lew-prev" edge="right" min={320} max={760} maxPct={0.6} label="Resize the task summary"/>
            <div className="lew-callout">
              <div className="lew-callout__eyebrow">Assigned to you · not started</div>
              <div className="lew-callout__title">{scope}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>{segs.length} {unit}s · due {due.label.replace('Due ','').toLowerCase()}</div>
              {item.note && <div className="lew-note"><div className="lew-note__who">Note from {item.from}</div>{item.note}</div>}
              <div className="muted" style={{fontSize:'var(--text-sm)',lineHeight:1.5}}>Look through the file and the request first. The work, and your clock, starts when you accept.</div>
            </div>
            <LeTaskFacts item={item} t={t} scope={scope}/>
          </aside>
          <section className="lew-preview__file card">
            <div className="rpage__fhead"><div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',display:'flex',minWidth:0}}><LeFileName name={item.title}/></div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>Case {item.caseId} › {item.kind} · {leTotalLabel(item)}</div></div>
            <div style={{flex:1,display:'flex',minHeight:0}}><RxViewer key={rx.id} r={rx} q="" showDetails={false} setShowDetails={()=>{}} req={{status:'in_progress'}} plainOriginal noHuman/></div>
          </section>
        </div>
      </div>
    );
  }

  // ---- the editor ----
  const a = segs[active];
  const statusLine = t.stage==='qc' ? (canReview ? (reviewEdit ? 'Editing in QC. Your changes are saved to the task.' : 'In QC. Read through it, then approve or return it with a note.') : 'In QC with '+(qcName||'a reviewer')+'.')
    : t.stage==='format' ? 'Passed QC. Formatting is the last step.' : t.stage==='complete' ? 'Complete. This translation is delivered.'
    : !mineToTranslate ? 'With '+assigneeName+'. You’re viewing it.' : null;
  return (
    <div className="lew" onKeyDown={keys}>
      {header}
      {statusLine && <div className="lew-status" role="status"><Icon name="info" size={15}/>{statusLine}
        {canReview && <button className="btn btn-ghost" style={{marginLeft:'auto'}} onClick={()=>setReviewEdit(v=>!v)}><Icon name={reviewEdit?'eye':'pen'} size={14}/>{reviewEdit?'Stop editing':'Edit'}</button>}</div>}
      {t.qcNote && t.stage==='translation' && <div className="lew-feedback" role="status"><Icon name="undo" size={15}/><div><b>QC feedback from {(LE_TEAM_BY_ID[t.qcNote.by]||{name:'the reviewer'}).name}:</b> {t.qcNote.text}</div></div>}
      <div className={'lew-grid'+(side && !narrow?'':' lew-grid--noside')+(docMode && !segFail && !free?' lew-grid--doc'+(fileOpen?'':' lew-grid--rail'):'')}>
        {/* source: documents get the file viewer (D-126); media, images and messages keep their own views */}
        {docMode && !segFail && !free ? (fileOpen
          ? <LeDocViewer item={item} segs={segs} active={active} hl={set.hl} follow={set.sync!=='off'} onPick={pick}
              bodyRef={docRef} onScroll={onDocScroll} onCollapse={()=>setFileOpen(false)} ignore={ignore}/>
          : <aside className="lew-rail" aria-label="File">
              <button className="btn btn-ghost btn-icon" aria-label="Show the file" title="Show the file" onClick={()=>setFileOpen(true)}><Icon name="file" size={17}/></button>
            </aside>) : (
        <section className="lew-src" aria-label="Source"><PaneResizer k="lew-file" vname="--lew-a" edge="right" min={260} max={900} maxPct={0.55} label="Resize the source panel"/>
          <div className="lew-bar">
            <SegControl size="sm" label="Source view" value={srcTab} onChange={setSrcTab} options={[['original','Original · '+item.lang],['machine','Machine translation']]}/>
            <span className="muted" style={{fontSize:'var(--text-xs)',marginLeft:'auto'}}>{scope}</span>
          </div>
          <div className="lew-src__body">
            {image ? (
              <div className="lew-image">
                <div className="lew-image__frame" role="img" aria-label={item.title}>
                  {segs.map((s,i)=><button key={s.id} className={'lew-region lew-region--'+s.status+(i===active?' is-on':'')}
                    style={{left:s.box[0]+'%', top:s.box[1]+'%', width:s.box[2]+'%', height:s.box[3]+'%'}} onClick={()=>go(i)} aria-label={s.region+', '+s.status}>
                    <span className="lew-region__tag">{s.region}</span></button>)}
                </div>
                {a && <div className="lew-caption" dir={srcTab==='original' && LE_RTL[item.lang]?'rtl':'ltr'}>{srcTab==='original'?a.src:a.mt}</div>}
              </div>
            ) : media ? (
              <div className="lew-media">
                <div className="lew-player">
                  <button className="btn btn-primary btn-icon" aria-label={playing?'Pause cue':'Play cue'} onClick={()=>setPlaying(p=>!p)} style={{borderRadius:'50%'}}><Icon name={playing?'pause':'play'} size={16}/></button>
                  <div className="lew-wave" aria-hidden="true">{Array.from({length:48},(_,i)=><span key={i} style={{height:8+((leHash(item.id+i)%28))}}/>)}</div>
                  <span className="muted" style={{fontSize:'var(--text-xs)',fontVariantNumeric:'tabular-nums'}}>{a?leClockShort(a.at)+' – '+leClockShort(a.to):''}</span>
                </div>
                {a && <div className="lew-caption" dir={srcTab==='original' && LE_RTL[item.lang]?'rtl':'ltr'}>{srcTab==='original'?a.src:a.mt}</div>}
                <div className="lew-cues" role="list" aria-label="Cues">{segs.map((s,i)=>(
                  <button key={s.id} role="listitem" className={'lew-cue lew-cue--'+s.status+(i===active?' is-on':'')} onClick={()=>go(i)} aria-label={'Cue '+(i+1)+', '+leClockShort(s.at)+', '+s.status}>{leClockShort(s.at)}</button>))}</div>
              </div>
            ) : msgs ? (
              <div className="lew-page">{segs.map((s,i)=>(
                <p key={s.id} className={'lew-para'+(i===active?' is-on':'')} dir={srcTab==='original' && LE_RTL[item.lang]?'rtl':'ltr'} onClick={()=>go(i)}>
                  <span className="lew-msgno">#{s.msg}</span> {srcTab==='original'?s.src:s.mt}</p>))}</div>
            ) : (
              [...new Set(segs.map(s=>s.page))].map(pg=>(
                <div key={pg} className="lew-page"><div className="lew-page__no">Page {pg}</div>
                  {segs.map((s,i)=>s.page===pg && (
                    <p key={s.id} className={'lew-para'+(s.heading?' lew-para--h':'')+(i===active?' is-on':'')} dir={srcTab==='original' && LE_RTL[item.lang]?'rtl':'ltr'}
                      onClick={()=>go(i)}>{srcTab==='original'?s.src:s.mt}</p>))}
                </div>))
            )}
          </div>
        </section>)}
        {/* workbench (or the can't-segment pane / free text) */}
        {segFail ? (
          <section className="lew-work" aria-label="Can’t segment">
            <div className="lew-fail">
              <span className="lew-fail__icon"><Icon name="alert" size={22}/></span>
              <h2>We couldn’t split this file into {unit}s</h2>
              <p className="muted">The export’s layout didn’t come through cleanly{t.segTries?' again':''}. You can try again, translate it as one block of text, or work from the original.</p>
              {mineToTranslate ? <div className="lew-fail__actions">
                <button className="btn btn-primary" onClick={retrySeg}><Icon name="sync" size={15}/>Retry segmentation</button>
                <button className="btn btn-secondary" onClick={()=>goFree(true)}><Icon name="text" size={15}/>Translate without segments</button>
                <button className="btn btn-secondary" onClick={()=>flash&&flash('Downloading '+item.title)}><Icon name="download" size={15}/>Download the original</button>
              </div> : <p className="muted">Only {assigneeName} can choose what to do.</p>}
            </div>
          </section>
        ) : free ? (
          <section className="lew-work" aria-label="Translation">
            <div className="lew-bar"><span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>Translating without segments</span>
              {mineToTranslate && <button className="btn btn-ghost" style={{marginLeft:'auto'}} onClick={()=>goFree(false)}><Icon name="sync" size={14}/>Try segmenting again</button>}</div>
            <div className="lew-list">
              <div className="tr-hint" role="note"><Icon name="info" size={16} style={{color:'var(--accent)',flex:'none',marginTop:1}}/><div>Term matching and segment-by-segment progress aren’t available in this mode.</div></div>
              <label htmlFor="lew-free" className="field-label">Translation into English</label>
              <textarea id="lew-free" className="tr-input tr-input--area" style={{minHeight:'50vh'}} value={freeText} readOnly={!canEdit} onChange={e=>saveFree(e.target.value)} placeholder="Type the whole translation here"/>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>{leSegWords(freeText)} words</span>
            </div>
          </section>
        ) : (
        <section className="lew-work" aria-label="Segments">
          <div className="lew-bar">
            {reviewing ? <b style={{fontSize:'var(--text-sm)',whiteSpace:'nowrap'}}>Review drafts</b> : <div className="lew-bar__seg">{/* D-148: never more than 40% of the bar; folds into ⋮ past that */}
              <SegControl size="sm" label="Show" value={filter} onChange={setFilter}
              options={[['all','All',null,segs.length],['todo','To do',null,todo],['draft','Draft',null,drafts],['confirmed','Confirmed',null,done],...(issueIx.length||filter==='issues'?[['issues','Issues',null,issueIx.length]]:[])]}/></div>}
            <div className="lew-progress" title={done+' of '+segs.length+' confirmed'}>
              <span className="muted" style={{fontSize:'var(--text-xs)',whiteSpace:'nowrap'}}>{done} of {segs.length} confirmed</span>
              <span className="lew-progress__bar"><span style={{width:(done/segs.length*100)+'%'}}/></span>
            </div>
            <LeSegSettings set={set} upSet={upSet} unit={unit} doc={docMode} autofill={mineToTranslate && !preview ? {on:autofill, set:setAutofill} : null}/>
            {canEdit && <Menu label="Bulk actions" width={280} align="end" trigger={({props})=><button {...props} className="btn btn-ghost btn-icon" aria-label="Bulk actions" title="Bulk actions"><Icon name="dots-vertical" size={16}/></button>}
              items={[{icon:'copy', label:'Copy machine translation into empty '+unit+'s', description:todo+' to do', onSelect:()=>bulk('copy')},
                      {icon:'check', label:'Review and confirm drafts', description:drafts+' draft'+(drafts===1?'':'s')+' to read', onSelect:()=>setReviewing(true)}]}/>}
          </div>
          {reviewing ? <LeReview segs={segs} item={item} unit={unit} issuesOf={issuesOf} onBack={()=>setReviewing(false)}
              onOpen={i=>{ setReviewing(false); setFilter('all'); go(i); }}
              onConfirm={ix=>{ const nx = segs.map((x,k)=>ix.includes(k) ? {...x, status:'confirmed'} : x); setSegs(nx); persist(nx); setReviewing(false);
                flash && flash('Confirmed '+ix.length+' '+unit+(ix.length===1?'':'s')); }}/> :
          <div className={'lew-list'+(set.layout==='side'?' lew-list--side':'')} ref={listRef} onScroll={onListScroll}>
            {shown.length===0 && <EmptyState size="sm" title={filter==='issues' ? 'No issues left.' : 'No '+(filter==='todo'?'to do':filter)+' '+unit+'s.'}/>}
            {shown.map(([s,i])=>{
              const on = i===active, st = {todo:'To do', draft:'Draft', confirmed:'Confirmed'}[s.status];
              if(!on) return (
                <button key={s.id} data-idx={i} className={'lew-seg lew-seg--'+s.status} onClick={()=>go(i)}>
                  <span className="lew-seg__dot" aria-hidden="true"></span>
                  <span className="lew-seg__meta">{i+1} · {media?leClockShort(s.at):image?s.region:msgs?'message '+s.msg:'page '+s.page} · {st}{leFillTag(s)?' · '+leFillTag(s):''}{(()=>{ const q = issuesOf(s).length; return q ? <span className="lew-issue-n"> · {q} issue{q>1?'s':''}</span> : null; })()}{(s.comments||[]).length?' · '+s.comments.length+' comment'+(s.comments.length>1?'s':''):''}</span>
                  <span className="lew-seg__pair">
                    <span className="lew-seg__src" dir={LE_RTL[item.lang]?'rtl':'ltr'}>{s.src}</span>
                    {s.target ? <span className="lew-seg__tgt">{s.target}</span> : set.layout==='side' && <span className="lew-seg__tgt muted">Not translated yet</span>}
                  </span>
                </button>);
              const hits = termsIn(s.src);
              const srcCol = <div className="lew-seg__col">
                  <div className="lew-src-box" dir={LE_RTL[item.lang]?'rtl':'ltr'}><LeHl text={s.src} terms={hits}/></div>
                  {(hits.length>0 || canEdit) && <div className="lew-terms"><span className="muted" style={{fontSize:'var(--text-xs)'}}>Terms</span>
                    {hits.map((h,k)=><button key={h.src} className="chip" disabled={!canEdit} onMouseDown={e=>e.preventDefault()} onClick={()=>{ insertAt(i, h.tgt.replace(/\s*\(.*\)\s*$/,'')); tbStat(h.id,'ins'); }}
                      title={(canEdit?'Insert “'+h.tgt+'” at the cursor'+(k<9?' (Alt+'+(k+1)+')':''):h.tgt)+' · from '+h.from+((h.other||[]).length?' · '+h.other.map(o=>o.from+' says “'+o.tgt+'”').join(' · '):'')}>{canEdit && k<9 && <kbd className="lew-kbd">{k+1}</kbd>}{h.src} → {h.tgt}{(h.other||[]).length>0 && <span className="lew-chip-other" aria-label={'Other glossaries disagree'}>≠</span>}</button>)}
                    {hits.length===0 && <span className="muted" style={{fontSize:'var(--text-xs)'}}>None in this {unit}.</span>}
                    {canEdit && <button className="btn btn-ghost btn-sm lew-terms__add" onMouseDown={e=>e.preventDefault()}
                      onClick={()=>{ const sel = String(window.getSelection()||'').trim(); setTermPrefill({src:s.src.includes(sel)?sel:'', ctx:s.src}); setSideTab('terms'); setSide(true); }}
                      title="Select words in the original first to fill them in"><Icon name="plus" size={13}/>Propose a term</button>}</div>}
                </div>;
              const mtBox = <div className="lew-mt">
                    <div className="lew-mt__head"><span className="lew-mt__label">Machine translation</span>
                      <span className={'attr attr--sm'+(s.conf<75?' attr--tone':'')} style={s.conf<75?{color:'var(--warning-foreground)'}:undefined} title="How sure the machine is about this segment">{s.conf}% confidence</span>
                      {(()=>{ const used = hits.filter(h=>s.mt.toLowerCase().includes(h.tgt.replace(/\s*\(.*\)\s*$/,'').toLowerCase())).length;
                        return used ? <span className="muted" style={{fontSize:'var(--text-xs)'}} title="Approved terms are sent with the text, so the machine uses them">Uses {used} approved term{used>1?'s':''}</span> : null; })()}
                      {canEdit && <button className="btn btn-ghost lew-mt__copy" onClick={()=>setTarget(i, s.mt)} title="Alt+M"><Icon name="copy" size={14}/>Copy</button>}</div>
                    <div className="lew-mt__text">{s.mt}</div>
                  </div>;
              const tm = leTmMatch(item, s.src), issues = issuesOf(s), notes = notesOf(s);
              const tmBox = tm && <div className="lew-mt lew-tm">
                    <div className="lew-mt__head"><span className="lew-mt__label">Past translation</span>
                      <span className="attr attr--sm" style={tm.pct===100?{color:'var(--success-foreground)'}:undefined}>{tm.pct===100?'Exact match':tm.pct+'% match'}</span>
                      <span className="muted" style={{fontSize:'var(--text-xs)'}}>{tm.lib?'Approved library':tm.from+' · this matter'}</span>
                      {canEdit && <button className="btn btn-ghost lew-mt__copy" onClick={()=>setTarget(i, tm.tgt)} title="Alt+P"><Icon name="copy" size={14}/>Use</button>}</div>
                    {tm.pct<100 && <div className="lew-tm__diff"><span className="lew-mt__label">Original then → now</span><LeDiff mt={tm.src} target={s.src}/></div>}
                    <div className="lew-mt__text">{tm.tgt}</div>
                  </div>;
              const targetBox = <React.Fragment>
                  <label htmlFor={'lew-t-'+s.id} className="sr-only">Translation of {media?'cue':'segment'} {i+1}</label>
                  <textarea id={'lew-t-'+s.id} className="tr-input tr-input--area lew-target" rows={3} value={s.target} readOnly={!canEdit} autoFocus={canEdit}
                    onChange={e=>setTarget(i, e.target.value)} placeholder={canEdit?'Type the English, or copy the machine translation and edit it':'Not translated yet'}/>
                  {issues.length>0 && <ul className="lew-qa" aria-label="Issues">{issues.map((q,k)=><li key={k}><Icon name="alert" size={14}/><span>{q.text}</span>
                    {q.fix && canEdit && <button className="btn btn-ghost btn-sm" onMouseDown={e=>e.preventDefault()} onClick={()=>insertAt(i, q.fix)}>Insert “{q.fix}”</button>}</li>)}</ul>}
                  {notes.length>0 && <ul className="lew-notes" aria-label="Notes">{notes.map((q,k)=><li key={k}><Icon name="info" size={13}/><span>{q.text}</span></li>)}</ul>}
                </React.Fragment>;
              const diffBox = canReview && !reviewEdit && <div className="lew-diff"><div className="lew-mt__label">Changes from the machine translation</div><LeDiff mt={s.mt} target={s.target}/></div>;
              return (
                <div key={s.id} data-idx={i} className="lew-seg lew-seg--active" data-active="1">
                  <div className="lew-seg__head">
                    <span className="lew-seg__pos">{media?'Cue':image?'Region':msgs?'Message':'Segment'} {i+1} of {segs.length} · {media?leClockShort(s.at)+'–'+leClockShort(s.to):image?s.region:msgs?'message '+s.msg:'page '+s.page+(s.heading?' · heading':'')}</span>
                    <span className="attr attr--sm">{st}{s.auto && s.status==='draft'?' · auto-filled':''}</span>
                    <span style={{marginLeft:'auto',display:'flex',gap:'var(--space-1)'}}>
                      <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Previous '+unit} disabled={i===0} onClick={()=>go(i-1)}><Icon name="chevron_up" size={15}/></button>
                      <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Next '+unit} disabled={i===segs.length-1} onClick={()=>go(i+1)}><Icon name="chevron_down" size={15}/></button></span>
                  </div>
                  {set.layout==='side'
                    ? <div className="lew-seg__pair">{srcCol}<div className="lew-seg__col">{targetBox}{tmBox}{mtBox}</div></div>
                    : <React.Fragment>{srcCol}{tmBox}{mtBox}{targetBox}</React.Fragment>}
                  {diffBox}
                  <div className="lew-seg__foot">
                    <span className="muted" style={{fontSize:'var(--text-xs)'}}>{leSegWords(s.target)} words{canEdit?' · ⌘/Ctrl+Enter to confirm · ':''}{canEdit && <button className="linkish lew-keys-link" onClick={()=>setKeysOpen(true)}>Shortcuts</button>}</span>
                    {(canComment || cm.chain(i).length>0) && (()=>{ const n = cm.chain(i).length, isNew = cm.unread(i, cm.chain(i));
                      return <Popover label={'Comments on '+unit+' '+(i+1)} width={380} align="start" trigger={({props})=>
                        <button {...props} className="btn btn-ghost lew-cbtn" aria-label={'Comments on this '+unit+(n?', '+n:'')+(isNew?', new':'')}>
                          <span className="lew-cbtn__ic"><Icon name="comment" size={14}/>{isNew && <span className="lew-dot" aria-hidden="true"></span>}</span>Comment{n>0 && <span className="lew-count">{n}</span>}</button>}>
                        {()=><LeCmtPop i={i} s={s} unit={unit} cm={cm} canComment={canComment}/>}</Popover>; })()}
                    {canEdit && (s.status==='confirmed'
                      // D-129: confirmed shows a status, not a button; editing the text makes it a draft and Confirm comes back
                      ? <><span className="lew-done" role="status" style={{marginLeft:'auto'}}><Icon name="check" size={15}/>Confirmed</span>
                          <button className="btn btn-ghost" onClick={()=>go(i+1)}>Next</button></>
                      : <><button className="btn btn-ghost" style={{marginLeft:'auto'}} onClick={()=>go(i+1)}>Skip</button>
                          <button className="btn btn-primary" disabled={!s.target.trim()} onClick={()=>confirm(i)} title={'Confirm (⌘/Ctrl+Enter), then open the '+(set.after==='open'?'next unconfirmed '+unit:'next '+unit)}><Icon name="check" size={15}/>Confirm</button></>)}
                  </div>
                </div>);
            })}
          </div>}
        </section>)}
        {/* side panel */}
        {/* D-148: the panel collapses to a rail of stacked icons, like the file viewer; on small screens the rail is a bottom bar and the panel slides up over the view */}
        {(!side || narrow) && <aside className="lew-srail" aria-label="Task panel">
          {LE_SIDE_TABS.map(([k,l,ic])=><button key={k} className={'lew-srail__btn'+(side && sideTab===k?' is-on':'')} aria-label={l+(k==='comments'&&cm.newCount?', '+cm.newCount+' new':'')} title={l}
            aria-pressed={side && sideTab===k} onClick={()=>side && sideTab===k ? setSide(false) : openSide(k)}>
            <span className="lew-cbtn__ic"><Icon name={ic} size={17}/>{k==='comments' && cm.newCount>0 && <span className="lew-dot" aria-hidden="true"></span>}</span><span className="lew-srail__lbl">{l}</span></button>)}
        </aside>}
        {side && narrow && <div className="lew-scrim" onClick={()=>setSide(false)} aria-hidden="true"></div>}
        {side && <aside className="lew-side" aria-label="Task panel" onKeyDown={e=>{ if(narrow && e.key==='Escape'){ e.stopPropagation(); setSide(false); } }}>
          {narrow ? <div className="lew-side__grab" aria-hidden="true"></div> : <PaneResizer k="lew-side" vname="--lew-c" edge="left" min={280} max={640} maxPct={0.4} label="Resize the task panel"/>}
          <div className="lew-bar"><div className="lew-side__tabs">{narrow ? <b className="lew-side__title">{(LE_SIDE_TABS.find(x=>x[0]===sideTab)||[])[1]}</b> : <SegControl size="sm" tabs iconOnly="auto" labelAt={80} label="Panel" value={sideTab} onChange={setSideTab}
            options={LE_SIDE_TABS.map(([k,l,ic])=>[k,l,ic])}/>}</div>
            <button className="btn btn-ghost btn-icon btn-sm" aria-label="Hide the panel" title="Hide the panel" onClick={()=>setSide(false)}><Icon name={narrow?'x':'panel_right'} size={16}/></button></div>
          <div className={'lew-side__body'+(sideTab==='comments'?' lew-side__body--flush':'')}>
            {sideTab==='comments' && <LeCommentsPanel cm={cm} segs={segs} unit={unit} onGo={goFromComment} canComment={canComment}/>}
            {sideTab==='terms' && <LeTermPanel item={item} flash={flash} ctx={segs.map(x=>x.src).join(' ')} prefill={termPrefill} onPrefillUsed={()=>setTermPrefill(null)}/>}
            {sideTab==='details' && <LeTaskFacts item={item} t={t} scope={scope}/>}
            {sideTab==='history' && ((item.history||[]).length ? <ul className="rhist">{item.history.slice().reverse().map((h,k)=><li key={k}><span>{h.what}</span><span className="muted">{leAgo(h.t)}</span></li>)}</ul>
              : <EmptyState size="sm" title="Nothing yet."/>)}
          </div>
        </aside>}
      </div>
      {returning && <Dialog onClose={()=>setReturning(false)} size="sm" labelledBy="lew-ret" dirty={!!retNote}>
        <div className="dlg-head"><div><div id="lew-ret" className="dlg-title">Return to {assigneeName}</div><div className="muted" style={{fontSize:'var(--text-sm)'}}>It goes back to translation with your note.</div></div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setReturning(false)}><Icon name="x" size={17}/></button></div>
        <div style={{padding:'var(--space-4) var(--space-5)'}}><label htmlFor="lew-ret-t" className="field-label">What needs to change?</label>
          <textarea id="lew-ret-t" autoFocus rows={4} className="tr-input tr-input--area" value={retNote} onChange={e=>setRetNote(e.target.value)} placeholder="e.g. Segments 4–6 drop the amounts; keep account numbers exactly as written"/></div>
        <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setReturning(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={!retNote.trim()} onClick={sendBack}><Icon name="undo" size={15}/>Return to translator</button></div>
      </Dialog>}
      {gate && <Dialog onClose={()=>setGate(false)} size="sm" labelledBy="lew-gate">
        <div className="dlg-head"><div><div id="lew-gate" className="dlg-title">{issueIx.length} {unit}{issueIx.length>1?'s have':' has'} issues</div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>QC is likely to send these back. Fix them, or send them anyway and say why.</div></div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setGate(false)}><Icon name="x" size={17}/></button></div>
        <ul className="lew-gate">{issueIx.slice(0,8).map(k=><li key={k}><button className="linkish" onClick={()=>{ setGate(false); setFilter('issues'); go(k); }}>{unit[0].toUpperCase()+unit.slice(1)} {k+1}</button>
          <span>{issuesOf(segs[k]).map(q=>q.text).join(' · ')}</span></li>)}</ul>
        <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>{ setGate(false); submitQC(); }}>Send anyway</button>
          <button className="btn btn-primary" onClick={()=>{ setGate(false); setFilter('issues'); go(issueIx[0]); }}>Fix them</button></div>
      </Dialog>}
      {keysOpen && <Dialog onClose={()=>setKeysOpen(false)} size="sm" labelledBy="lew-keys">
        <div className="dlg-head"><div id="lew-keys" className="dlg-title">Keyboard shortcuts</div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setKeysOpen(false)}><Icon name="x" size={17}/></button></div>
        <dl className="lew-keys">{LE_KEYS.map(([k,v])=><React.Fragment key={k}><dt><kbd className="lew-kbd">{k}</kbd></dt><dd>{v}</dd></React.Fragment>)}</dl>
        <div className="muted" style={{fontSize:'var(--text-xs)',padding:'0 var(--space-5) var(--space-4)'}}>On a Mac, Alt is ⌥ Option.</div>
      </Dialog>}
      {stopping && <Dialog onClose={()=>setStopping(false)} size="sm" labelledBy="lew-stop" dirty={!!stopWhy}>
        <div className="dlg-head"><div><div id="lew-stop" className="dlg-title">Stop work on this request?</div><div className="muted" style={{fontSize:'var(--text-sm)'}}>It moves to the Archive as Stopped. The requester isn’t sent a translation.</div></div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setStopping(false)}><Icon name="x" size={17}/></button></div>
        <div style={{padding:'var(--space-4) var(--space-5)'}}><label htmlFor="lew-stop-t" className="field-label">Reason</label>
          <textarea id="lew-stop-t" autoFocus rows={3} className="tr-input tr-input--area" value={stopWhy} onChange={e=>setStopWhy(e.target.value)} placeholder="e.g. The case was closed"/></div>
        <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setStopping(false)}>Cancel</button>
          <button className="btn btn-danger" disabled={!stopWhy.trim()} onClick={stop}><Icon name="x" size={15}/>Stop work</button></div>
      </Dialog>}
    </div>
  );
}

// source text with term-base matches underlined
// ---- review screen (D-128): read the drafts together, then confirm them. No blind "confirm all". ----
function LeReview({segs, item, unit, issuesOf, onBack, onOpen, onConfirm}){
  const rows = segs.map((s,i)=>[s,i]).filter(([s])=>s.status==='draft' && s.target.trim());
  const listRef = React.useRef(null);
  const [end,setEnd] = React.useState(false);
  function check(){ const el = listRef.current; if(el && el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setEnd(true); }
  React.useEffect(()=>{ check(); },[rows.length]);
  const tag = s=>{ const f = leFillTag(s); return f==='exact match' ? 'Exact match · '+s.fillFrom : f==='auto-filled' ? 'Machine translation · '+s.conf+'%' : f==='edited' ? 'Filled for you, then edited' : f ? f[0].toUpperCase()+f.slice(1) : 'Your draft'; };
  return (
    <div className="lew-review">
      <div className="lew-review__head">
        <b>{rows.length ? 'Read '+rows.length+' draft'+(rows.length===1?'':'s')+', then confirm' : 'No drafts to review'}</b>
        <span className="muted">Filled-in {unit}s still need a person to read them. To change one, open it and confirm it there.</span>
      </div>
      <div className="lew-review__list" ref={listRef} onScroll={check}>
        {rows.length===0 && <EmptyState size="sm" title="Nothing waiting.">Every {unit} is either to do or confirmed.</EmptyState>}
        {rows.map(([s,i])=>(
          <div key={s.id} className="lew-review__row">
            <div className="lew-review__meta"><span className="lew-seg__meta">{i+1} · {tag(s)}{issuesOf && issuesOf(s).length ? <span className="lew-issue-n"> · {issuesOf(s).map(q=>q.text).join(' · ')}</span> : null}</span>
              <button className="btn btn-ghost btn-sm" onClick={()=>onOpen(i)}>Open</button></div>
            <div className="lew-review__pair">
              <div className="lew-seg__src" dir={LE_RTL[item.lang]?'rtl':'ltr'}>{s.src}</div>
              <div className="lew-seg__tgt">{s.target}</div>
            </div>
          </div>))}
      </div>
      <div className="lew-review__foot">
        <button className="btn btn-ghost" onClick={onBack}>Back to {unit}s</button>
        {rows.length>0 && !end && <span className="muted" style={{fontSize:'var(--text-xs)'}}>Scroll to the end to confirm</span>}
        <button className="btn btn-primary" style={{marginLeft:'auto'}} disabled={!rows.length || !end} onClick={()=>onConfirm(rows.map(r=>r[1]))}><Icon name="check" size={15}/>Confirm {rows.length}</button>
      </div>
    </div>);
}

// ---- segment settings popover (D-126): changes apply live, so it's a Popover, not a modal ----
function LeSegSettings({set, upSet, unit, doc, autofill}){
  const row = (id, title, hint, ctl)=>(
    <div className="lew-set__row">
      <div id={id} className="lew-set__title">{title}</div>{ctl}
      {hint && <div className="lew-set__hint">{hint}</div>}
    </div>);
  return (
    <Popover label="Segment settings" width={340} align="end" trigger={({props, open})=>
      <button {...props} className={'btn btn-ghost btn-icon'+(open?' is-on':'')} aria-label="Segment settings" title="Segment settings"><Icon name="settings" size={16}/></button>}>
      {()=>(
        <div className="lew-set">
          <div className="lew-set__head">Segment settings<span className="muted">Saved for all your tasks</span></div>
          {row('lew-set-l', 'Layout', 'Side by side stacks by itself when the column is narrow.',
            <SegControl size="sm" fill label="Layout" value={set.layout} onChange={v=>upSet({layout:v})} options={[['stack','Stacked'],['side','Side by side']]}/>)}
          {doc && row('lew-set-h', 'Highlights in the file', {status:'The '+unit+' you’re on is strong; the rest are tinted by status.', active:'Only the '+unit+' you’re on.', off:'No highlights. Clicking the file does nothing.'}[set.hl],
            <SegControl size="sm" fill label="Highlights in the file" value={set.hl} onChange={v=>upSet({hl:v})} options={[['status','All, by status'],['active','Current'],['off','Off']]}/>)}
          {doc && row('lew-set-s', 'Keep the file in step', {off:'The file stays where you leave it.', follow:'The file scrolls to each '+unit+' you open.', lock:'Scrolling either side scrolls the other.'}[set.sync],
            <SegControl size="sm" fill label="Keep the file in step" value={set.sync} onChange={v=>upSet({sync:v})} options={[['off','Off'],['follow','Follow'],['lock','Lock scroll']]}/>)}
          {row('lew-set-a', 'After Confirm, go to', set.after==='open' ? 'Skips '+unit+'s you’ve already confirmed.' : null,
            <SegControl size="sm" fill label="After Confirm, go to" value={set.after} onChange={v=>upSet({after:v})} options={[['next','Next '+unit],['open','Next unconfirmed']]}/>)}
          {autofill && <label className="lew-set__row lew-set__check">
            <input type="checkbox" checked={autofill.on} onChange={e=>autofill.set(e.target.checked)}/>
            <span><span className="lew-set__title">Auto-fill ≥{LE_AUTOFILL_AT}%</span>
              <span className="lew-set__hint">Empty {unit}s get the machine translation when it’s at least {LE_AUTOFILL_AT}% confident. They stay drafts until you confirm.</span></span>
          </label>}
        </div>)}
    </Popover>);
}

// ---- the editor's file viewer for documents (D-126) ----
// Shows the file as it is: pages, letterhead, tables, stamps. Segments are not rebuilt as blocks.
// Production: Apryse WebViewer. Each segment keeps its page and text range from segmentation;
// getTextPosition(page, start, end) gives the quads for a TextHighlightAnnotation. Text search is the fallback.
// Prototype: the CSS Custom Highlight API over the same text. A scanned page has no text layer,
// so its segments can't be marked: the viewer goes to the page and says so.
function LeDocViewer({item, segs, active, hl, follow, onPick, bodyRef, onScroll, onCollapse, ignore}){
  const [zoom,setZoom] = React.useState(100);
  const pages = [...new Set(segs.map(s=>s.page))];
  const scan = pages.length>=3 ? pages[pages.length-1] : null;
  const [pageNow,setPageNow] = React.useState(pages[0]);
  const rtl = LE_RTL[item.lang];
  const a = segs[active];
  const [missing,setMissing] = React.useState(false);
  // highlights: strong for the active segment, faint by status for the rest
  React.useEffect(()=>{
    const root = bodyRef.current; const ok = window.CSS && CSS.highlights && window.Highlight;
    const names = ['lew-hl-todo','lew-hl-draft','lew-hl-confirmed','lew-hl-on'];
    if(ok) names.forEach(n=>CSS.highlights.delete(n));
    const found = !!(root && root.querySelector('[data-seg="'+active+'"]'));
    setMissing(!found);
    if(!ok || !root || hl==='off') return;
    const by = {todo:[], draft:[], confirmed:[]}, on = [];
    root.querySelectorAll('[data-seg]').forEach(el=>{ const i = +el.dataset.seg, s = segs[i]; if(!s) return;
      const r = document.createRange(); r.selectNodeContents(el); if(i===active) on.push(r); else if(hl==='status') by[s.status].push(r); });
    Object.entries(by).forEach(([k,rs])=>rs.length && CSS.highlights.set('lew-hl-'+k, new Highlight(...rs)));
    if(on.length) CSS.highlights.set('lew-hl-on', new Highlight(...on));
  },[segs, active, hl, zoom]);
  React.useEffect(()=>()=>{ if(window.CSS && CSS.highlights) ['lew-hl-todo','lew-hl-draft','lew-hl-confirmed','lew-hl-on'].forEach(n=>CSS.highlights.delete(n)); },[]);
  // follow: bring the active segment (or, when it can't be found, its page) into view
  function show(i, smooth){ const root = bodyRef.current, s = segs[i]; if(!root || !s) return;
    const el = root.querySelector('[data-seg="'+i+'"]') || root.querySelector('[data-page="'+s.page+'"]'); if(!el) return;
    const r = root.getBoundingClientRect(), e = el.getBoundingClientRect();
    if(el.dataset.seg!=null && e.top>=r.top+16 && e.bottom<=r.bottom-16) return;   // already in view
    ignore.current.doc = Date.now()+600;
    root.scrollTo({top: root.scrollTop + e.top - r.top - (el.dataset.seg!=null ? r.height/3 : 12), behavior: smooth?'smooth':'auto'}); }
  React.useEffect(()=>{ if(follow) show(active, true); },[active, follow]);
  function scrolled(){ const root = bodyRef.current; if(!root) return; const top = root.getBoundingClientRect().top + root.clientHeight/3;
    let pg = pages[0]; root.querySelectorAll('[data-page]').forEach(el=>{ if(el.getBoundingClientRect().top<=top) pg = +el.dataset.page; });
    setPageNow(pg); onScroll && onScroll(); }
  function click(e){ if(hl==='off') return; const sel = window.getSelection(); if(sel && !sel.isCollapsed) return;
    const el = e.target.closest('[data-seg]'); if(el) onPick(+el.dataset.seg); }
  const seg = i=><span key={i} data-seg={i}>{segs[i].src}</span>;
  const idx = pg=>segs.map((s,i)=>[s,i]).filter(([s])=>s.page===pg).map(([,i])=>i);
  return (
    <section className="lew-src lew-file" aria-label="File"><PaneResizer k="lew-file" vname="--lew-a" edge="right" min={280} max={900} maxPct={0.55} label="Resize the file viewer"/>
      <div className="lew-bar">
        <span className="lew-file__pos">Page {pageNow} of {pages.length}</span>
        <span style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:'var(--space-1)'}}>
          <button className="btn btn-ghost btn-icon btn-sm" aria-label="Zoom out" disabled={zoom<=80} onClick={()=>setZoom(z=>z-10)}><Icon name="zoom_out" size={15}/></button>
          <span className="lew-file__zoom" aria-live="polite">{zoom}%</span>
          <button className="btn btn-ghost btn-icon btn-sm" aria-label="Zoom in" disabled={zoom>=150} onClick={()=>setZoom(z=>z+10)}><Icon name="zoom_in" size={15}/></button>
        </span>
        <button className="btn btn-ghost btn-icon" aria-label="Hide the file" title="Hide the file" onClick={onCollapse}><Icon name="panel_right" size={16} style={{transform:'scaleX(-1)'}}/></button>
      </div>
      {missing && a && <div className="lew-file__miss" role="status"><Icon name="info" size={15}/>
        <span>Couldn’t find segment {active+1} in the file. Page {a.page} is a scan with no text layer, so it can’t be marked.</span>
        {!follow && <button className="btn btn-ghost" onClick={()=>show(active, true)}>Go to page {a.page}</button>}</div>}
      <div className={'lew-file__body'+(hl==='off'?'':' is-linked')} ref={bodyRef} onScroll={scrolled} onClick={click} style={{'--z':zoom/100}}>
        {pages.map((pg,p)=>{ const ix = idx(pg);
          return (
          <div key={pg} data-page={pg} className={'lew-sheet'+(pg===scan?' lew-sheet--scan':'')} dir={rtl?'rtl':'ltr'}>
            {p===0 && <div className="lew-sheet__head" dir="ltr"><span className="lew-sheet__logo" aria-hidden="true">H</span>
              <span><b>HELIOS TRADING</b><br/>Ref. {item.id}-{String(leHash(item.id)%900+100)} · 12.03.2024</span></div>}
            {pg===scan
              ? ix.map(i=><p key={i}>{segs[i].src}</p>)   // a scan: no text layer to find the segments in
              : <React.Fragment>
                  {ix.filter(i=>segs[i].heading).map(i=><h3 key={i}>{seg(i)}</h3>)}
                  {(()=>{ const body = ix.filter(i=>!segs[i].heading), out = [];
                    // sentences share paragraphs, the way a real page does
                    for(let k=0;k<body.length;k+=2) out.push(<p key={k}>{seg(body[k])}{body[k+1]!=null && <React.Fragment>{' '}{seg(body[k+1])}</React.Fragment>}</p>);
                    if(p===1) out.splice(1, 0, <table key="t" className="lew-sheet__tbl" dir="ltr"><tbody>
                      <tr><td>INV-2024-0891</td><td>08.03.2024</td><td>142.500,00 €</td></tr>
                      <tr><td>INV-2024-0904</td><td>11.03.2024</td><td>38.120,00 €</td></tr></tbody></table>);
                    return out; })()}
                  {p===pages.length-2 && <div className="lew-sheet__stamp" aria-hidden="true">HELIOS<br/>✓ 14.03</div>}
                </React.Fragment>}
            <div className="lew-sheet__foot" dir="ltr">— {pg} —</div>
          </div>); })}
      </div>
    </section>);
}
function LeHl({text, terms}){
  if(!terms.length) return text;
  const re = new RegExp('('+terms.map(x=>x.src.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');
  return text.split(re).map((p,i)=> i%2 ? <mark key={i} className="lew-term">{p}</mark> : p);
}
const LE_SIDE_TABS = [['terms','Terms','termbase'],['comments','Comments','comment'],['details','Details','info'],['history','History','clock']];
function LeTaskFacts({item, t, scope}){
  const who = id=>id && LE_TEAM_BY_ID[id] ? LE_TEAM_BY_ID[id].name : null;
  const rows = [['Request', item.id], ['Type', (TR_TYPES[item.rtype]||{}).label+' · '+item.kind], ['Language', leLangPair(item)], ['Scope', scope], ['Due', leDue(item).label],
    ['Priority', <TrPriority k={item.priority}/>], ['Formatting', item.formatting==='none'?'No formatting':'Exact match'], item.knowledge && ['Knowledge', item.knowledge],
    ['Translator', who(t.assignee)||'—'], ['QC reviewer', who(t.qc)||'Not assigned yet'], ['Requested by', item.from]].filter(Boolean);
  const u = leUnits(item);
  const fileRows = [['Name', item.title], ['File ID', <FileUid name={item.title}/>], ['Kind', item.kind], u && u.total && ['Length', u.total+' '+u.type],
    ['Original language', item.lang], item.caseId && ['Matter', item.caseId], ['Added', leAgo(item.createdAt)]].filter(Boolean);
  return (
    <div className="lew-facts">
      <dl className="tr-review__dl">{rows.map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
      {item.note && <div className="lew-note"><div className="lew-note__who">Note from {item.from}</div>{item.note}</div>}
      <div className="lew-facts__h">File</div>
      <dl className="tr-review__dl">{fileRows.map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
    </div>
  );
}

// ===== D-148 comments: one chain per segment, plus general comments on the task =====
// Segment chains open from the segment's Comment button (popover) and are all listed in the Comments panel.
// "New" = someone else wrote since you last opened that chain (a red dot). Nothing is resolved or hidden.
const LE_CMT_KEY = 'imin_le_comments_v1', LE_SEEN_KEY = 'imin_le_seen_v1';
function leCmtSeed(){ const now = Date.now(), H = 3600e3;
  return {'LX-2073':{
    seg:{1:[{by:'lucia', text:'Is “Helios” the company or the account here? The letter uses both.', t:now-5*H}],
         3:[{by:'tyler', text:'Do we keep “en Chipre” even though the account is named elsewhere?', t:now-4*H},
            {by:'claire', text:'Yes, keep every place name. That’s what my QC note is about.', t:now-2*H}]},
    gen:[{by:'claire', text:'Client wants UK spelling throughout (organisation, cheque).', t:now-26*H}]}}; }
function leCmtLoadAll(){ try{ const v = JSON.parse(localStorage.getItem(LE_CMT_KEY)||'null'); if(v) return v; }catch(e){} return leCmtSeed(); }
function useLeComments(item, segs){
  const id = item ? item.id : '';
  const [all,setAll] = React.useState(leCmtLoadAll);
  const [seen,setSeen] = React.useState(()=>{ try{ return JSON.parse(localStorage.getItem(LE_SEEN_KEY)||'{}'); }catch(e){ return {}; } });
  const mine = all[id] || {seg:{}, gen:[]};
  const chain = i=>[...((segs[i]&&segs[i].comments)||[]), ...((mine.seg||{})[i]||[])];
  const key = k=>id+':'+k;
  const unread = (k, list)=>list.some(c=>c.by!==LE_ME && c.t > (seen[key(k)]||0));
  function save(nx){ setAll(nx); try{ localStorage.setItem(LE_CMT_KEY, JSON.stringify(nx)); }catch(e){} }
  function add(i, text){ const c = {by:LE_ME, text, t:Date.now()}; const m = all[id] || {seg:{}, gen:[]};
    const nx = i==null ? {...m, gen:[...(m.gen||[]), c]} : {...m, seg:{...(m.seg||{}), [i]:[...((m.seg||{})[i]||[]), c]}};
    save({...all, [id]:nx}); markSeen(i==null?'g':i); }
  function markSeen(...ks){ setSeen(sn=>{ const nx = {...sn}; ks.forEach(k=>{ nx[key(k)] = Date.now(); }); try{ localStorage.setItem(LE_SEEN_KEY, JSON.stringify(nx)); }catch(e){} return nx; }); }
  const segIdx = segs.map((_,i)=>i).filter(i=>chain(i).length);
  const gen = mine.gen || [];
  const newCount = segIdx.filter(i=>unread(i, chain(i))).length + (unread('g', gen)?1:0);
  return {chain, gen, segIdx, add, markSeen, unread, newCount};
}
const leWho = id=>(LE_TEAM_BY_ID[id]||{name:id});
function LeCmtList({list}){
  return <div className="lew-cl">{list.map((c,k)=>{ const w = leWho(c.by);
    return <div key={k} className={'lew-cl__item'+(c.by===LE_ME?' is-me':'')}>
      <span className="lew-cl__av" aria-hidden="true">{w.initials||(w.name||'?')[0]}</span>
      <div className="lew-cl__body"><div className="lew-cl__who"><b>{c.by===LE_ME?'You':w.name}</b><span className="muted">{leAgo(c.t)}</span></div>
        <div className="lew-cl__text">{c.text}</div></div></div>; })}</div>;
}
function LeCmtBox({onSend, placeholder, label, autoFocus}){
  const [v,setV] = React.useState('');
  const send = ()=>{ const x = v.trim(); if(!x) return; onSend(x); setV(''); };
  return <div className="lew-cbox">
    <textarea className="tr-input tr-input--area" rows={2} autoFocus={autoFocus} value={v} onChange={e=>setV(e.target.value)} aria-label={label} placeholder={placeholder}
      onKeyDown={e=>{ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); send(); } }}/>
    <button className="btn btn-primary btn-icon" aria-label={label} title={label+' (Enter)'} disabled={!v.trim()} onClick={send}><Icon name="send" size={15}/></button>
  </div>;
}
function LeCmtPop({i, s, unit, cm, canComment}){
  React.useEffect(()=>{ cm.markSeen(i); },[]);
  const list = cm.chain(i);
  const U = unit[0].toUpperCase()+unit.slice(1);
  return <div className="lew-cpop">
    <div className="lew-cpop__head"><b>{U} {i+1}</b>{s.page && <span className="muted"> · page {s.page}</span>}</div>
    {list.length ? <LeCmtList list={list}/> : <div className="muted lew-cpop__empty">No comments on this {unit} yet.</div>}
    {canComment && <LeCmtBox autoFocus onSend={x=>cm.add(i, x)} label={list.length?'Reply':'Comment'} placeholder={list.length?'Reply':'Comment on this '+unit}/>}
  </div>;
}
function LeCommentsPanel({cm, segs, unit, onGo, canComment}){
  const [order,setOrder] = React.useState(()=>{ try{ return localStorage.getItem('imin_le_cmt_order')||'seg'; }catch(e){ return 'seg'; } });
  const [replyTo,setReplyTo] = React.useState(null);
  const [fresh] = React.useState(()=>new Set([...cm.segIdx.filter(i=>cm.unread(i, cm.chain(i))), ...(cm.unread('g', cm.gen)?['g']:[])]));
  React.useEffect(()=>{ cm.markSeen(...cm.segIdx, 'g'); },[]);
  const ORD = [['seg', unit[0].toUpperCase()+unit.slice(1)+' order'], ['new','Newest first'], ['old','Oldest first']];
  const pick = v=>{ setOrder(v); try{ localStorage.setItem('imin_le_cmt_order', v); }catch(e){} };
  const last = l=>l.reduce((a,c)=>Math.max(a,c.t),0);
  let items = [...cm.segIdx.map(i=>({k:'s'+i, i, t:last(cm.chain(i))})), ...cm.gen.map((c,k)=>({k:'g'+k, g:c, t:c.t}))];
  if(order==='new') items.sort((a,b)=>b.t-a.t); else if(order==='old') items.sort((a,b)=>a.t-b.t);
  const U = unit[0].toUpperCase()+unit.slice(1);
  return <div className="lew-cpanel">
    <div className="lew-cpanel__top">
      <span className="muted" style={{fontSize:'var(--text-xs)'}}>{items.length} {items.length===1?'thread':'threads'}</span>
      <Menu label="Sort comments" width={200} align="end" items={ORD.map(([v,l])=>({type:'radio', label:l, checked:order===v, onSelect:()=>pick(v)}))}
        trigger={({props})=><button {...props} className="btn btn-secondary btn-sm" aria-label={'Sort comments: '+ORD.find(o=>o[0]===order)[1]}><Icon name="arrow_down" size={13}/>{ORD.find(o=>o[0]===order)[1]}<Icon name="chevron_down" size={13}/></button>}/>
    </div>
    <div className="lew-cpanel__list">
      {items.length===0 && <EmptyState size="sm" icon="comment" title="No comments yet.">Comment on a {unit} from its Comment button, or on the whole task below.</EmptyState>}
      {items.map(it=> it.g
        ? <div key={it.k} className="lew-cthread lew-cthread--gen"><LeCmtList list={[it.g]}/></div>
        : <div key={it.k} className="lew-cthread">
            <div className="lew-cthread__head">
              <button className="linkish lew-cthread__link" onClick={()=>onGo(it.i)}>{U} {it.i+1}<Icon name="arrow_right" size={13}/></button>
              {fresh.has(it.i) && <span className="lew-new">New</span>}
              <span className="muted lew-cthread__src">{segs[it.i].src}</span></div>
            <LeCmtList list={cm.chain(it.i)}/>
            {canComment && (replyTo===it.i
              ? <LeCmtBox autoFocus onSend={x=>{ cm.add(it.i, x); setReplyTo(null); }} label="Reply" placeholder="Reply"/>
              : <button className="linkish lew-cthread__reply" onClick={()=>setReplyTo(it.i)}>Reply</button>)}
          </div>)}
    </div>
    {canComment && <div className="lew-cpanel__foot"><LeCmtBox onSend={x=>cm.add(null, x)} label="Comment" placeholder="Comment on this task"/></div>}
  </div>;
}
function useLeNarrow(){ const q = '(max-width: 1023.98px)';
  const [n,setN] = React.useState(()=>window.matchMedia(q).matches);
  React.useEffect(()=>{ const m = window.matchMedia(q), h = ()=>setN(m.matches); m.addEventListener('change', h); return ()=>m.removeEventListener('change', h); },[]);
  return n; }

Object.assign(window, {LeTaskWork});
