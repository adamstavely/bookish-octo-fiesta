// sd_ask.jsx — "Search everything" as a conversation (Explore + Analyze variant).
// Ask in plain language; get a short answer with typed sources, the query behind every count,
// and branch cards that open Explore, Analyze or a profile already filtered to what the answer used.
// This file holds the question box and the scripted text; aisearch.jsx shows the answers (D-171).

// where "search everything" lives: Unified Explore always uses the home page hero
function sdAskWhere(){ return ['unified','specialist','requirements','monitoring'].includes(sdVariant()) ? 'hero' : sdAskMode(); }
function sdAskMode(){ try{ return localStorage.getItem('imin_sd_ask')==='hero'?'hero':'page'; }catch(e){ return 'page'; } }
function setSdAskMode(m){ try{ localStorage.setItem('imin_sd_ask', m); }catch(e){} sdEmit(); }
// go to wherever "search everything" lives in the current placement
function sdAskGo(q){
  if(q){ window.__runAISearch(q); return; }
  window.__setPage && window.__setPage(sdAskWhere()==='hero' ? 'dashboard' : 'ai-search');
  window.scrollTo({top:0});
  setTimeout(()=>{ const el=document.getElementById('sd-ask-input'); el && el.focus(); }, 80);
}

const SD_ASK = { turns:[] };
// where records open: Analyze, or Explore in Unified Explore
function sdRecHome(){ return ['unified','specialist','requirements','monitoring'].includes(sdVariant()) ? 'Explore' : 'Analyze'; }
const SD_ASK_PROMPTS = [
  'Who was Delacroix calling in the days before the Limassol transfer?',
  'Where did the Q2 retainer go?',
  'What do we know about +357 96 555 018?',
];
const SD_TRANSFER_T = Date.UTC(2026,4,15,9,12);

// ---------- the answer engine (scripted for the scenario; every count comes from running the query) ----------
function sdAskIntent(q, prev){
  const l=q.toLowerCase();
  if(/357|cyprus mobile|know about/.test(l) && !/money|pay|transfer go/.test(l)) return 'entity';
  if(/money|pay|transfer|retainer|limassol|wire|account|after|onward|go\?|go$/.test(l) && !/call|calling|contact|phone/.test(l)) return 'money';
  if(/call|calling|contact|talk|phone|night|late|june|may/.test(l)) return 'calls';
  return prev ? prev.intent : 'none';
}
function sdAskAnswer(q, prev){
  const l=q.toLowerCase();
  const intent=sdAskIntent(q, prev);
  const P = prev && prev.intent===intent ? prev.p : {};
  const a = {id:'A'+(SD_ASK.turns.length+1), q, intent, changed:[], sources:[], branches:[], p:{}};
  const v7 = typeof sdAskV7==='function' && sdAskV7(q, a); if(v7) return v7;
  if(intent==='calls'){
    const p={...P};
    if(/before|leading up|days before/.test(l) || p.from==null){ p.from=Date.UTC(2026,4,8); p.to=Date.UTC(2026,4,15); }
    if(/june/.test(l)){ p.from=Date.UTC(2026,5,1); p.to=Date.UTC(2026,6,1); a.changed.push('Dates → June'); }
    if(/night|late/.test(l)){ p.night=true; a.changed.push('+ Time: 22:00–02:00'); }
    if(/any time|all day/.test(l)){ p.night=false; a.changed.push('− Time filter'); }
    a.p=p;
    const recs=SD_CALLS.filter(c=>(c.from===SD_SUBJECT.number||c.to===SD_SUBJECT.number) && c.t>=p.from && c.t<p.to && (!p.night||SD_NIGHT.includes(new Date(c.t).getUTCHours())));
    const top=sdTop(recs,'other',3);
    const dsN=[...new Set(recs.map(r=>r.ds))];
    const range=sdShortDate(p.from)+' – '+sdShortDate(p.to-1);
    a.text=[
      [(()=>{ const A=new Date(p.from), B=new Date(p.to-1); return A.getUTCMonth()===B.getUTCMonth() ? 'Between '+A.getUTCDate()+' and '+B.getUTCDate()+' '+SD_MON[A.getUTCMonth()] : 'Between '+sdShortDate(p.from)+' and '+sdShortDate(p.to-1); })(),', the subject’s number ',{chip:SD_SUBJECT.number, kind:'entity'},' had ',{b:recs.length.toLocaleString()+' calls and messages'},p.night?' late at night (22:00–02:00)':'','. '],
      top.length?['The most frequent was ',{chip:top[0][0], kind:'entity'},' ('+SD_CONTACTS.find(c=>c.n===top[0][0]).who+', '+top[0][1]+')',
        top[1]?', then '+top[1][0]+' ('+top[1][1]+')':'', top[2]?' and '+top[2][0]+' ('+top[2][1]+')':'','.']:[],
      p.from<SD_TRANSFER_T && p.to>SD_TRANSFER_T-864e5 ? [' The €240,000 transfer to Limassol left the next morning, 15 May at 09:12.'] : [],
    ];
    a.query='calls · number = '+SD_SUBJECT.number+' · '+range+' 2026'+(p.night?' · 22:00–02:00':'')+' · group by other party';
    a.sources=[...dsN.map(d=>({kind:'dataset', label:SD_DS[d].name, ds:d})), {kind:'file', label:'Lyon_office_wire_instructions_FINAL.eml', q:'Lyon_office_wire_instructions_FINAL'}];
    const f={from:p.from, to:p.to, night:!!p.night};
    a.branches=[
      {icon:'table', home:sdRecHome(), label:'Open '+recs.length.toLocaleString()+' calls', sub:'Filtered to '+range+(p.night?', late night':''), go:()=>{ window.__sdInitTab='calls'; window.__sdInitF={kind:'calls', f}; sdRunAnalyze(SD_SUBJECT.number); }},
      top[0] && {icon:'users', home:sdRecHome(), label:'Open '+top[0][0], sub:'Every record with this number', go:()=>sdRunAnalyze(top[0][0])},
      {icon:'file', home:'Explore', label:'Open 3 files', sub:'Emails and documents from that week', go:()=>window.__runSearch&&window.__runSearch(SD_SUBJECT.number)},
    ].filter(Boolean);
    a.follow=p.night?['Now the money','What about June?']:['Only late at night','Now the money'];
    a.lead={kind:'records', rkind:'calls', ids:recs.map(r=>r.id)};
  }
  else if(intent==='money'){
    const onward=/after|onward|where did it go|go after|then/.test(l) && prev && prev.intent==='money';
    const tx=SD_TX.filter(t=>t.cp==='Limassol acct ••4471');
    const big=tx.find(t=>t.eur===240000);
    const tot=tx.reduce((s,t)=>s+t.eur,0);
    a.p={};
    if(onward){
      a.changed.push('Follow the money past Limassol');
      a.text=[['Nothing you can open shows where the money went after Limassol acct ••4471: the bank export only covers Meridian’s side.'],
        [' ',{restricted:'1 restricted item may be relevant', policy:'PA-7'},' — ',{b:'Partner agency material'},'. You can see that it exists, not what it says.']];
      a.query='transactions · from account = CY17 0020 0128 … 4471 · after 15 May 2026';
      a.sources=[{kind:'dataset', label:SD_DS['ds-meridian-bank'].name, ds:'ds-meridian-bank'},{kind:'restricted', label:'Restricted item · PA-7'}];
      a.branches=[{icon:'lock', home:'Access', label:'Request access', sub:'From the Liaison office · logged', go:()=>window.__flash&&window.__flash('Access requested from Liaison office · logged')},
        ['unified','specialist','requirements','monitoring'].includes(sdVariant()) ? {icon:'database', home:'Explore', label:'What the bank export covers', sub:'Dataset coverage and quality', go:()=>sdOpenDataset('ds-meridian-bank')}
          : {icon:'users', home:sdRecHome(), label:'What we hold for this account', sub:'Coverage by month: Identifiers', go:()=>{ window.__setPage('analyze'); window.__flash&&window.__flash('Open the Identifiers tab to see coverage gaps'); }}];
      a.follow=['Who was he calling that week?'];
    } else {
      a.text=[['On ',{b:'15 May'},', ',{b:'€240,000'},' left Meridian Logistics’ account for ',{chip:'Limassol acct ••4471', kind:'entity'},', referenced “',big?big.ref:'Consulting retainer Q2','”. '],
        ['It is one of ',{b:tx.length+' payments'},' to that account this year, ',{b:sdEur(tot)},' in all. The instructions came by email the night before.']];
      a.query='transactions · counterparty = Limassol acct ••4471 · Jan – Jun 2026';
      a.sources=[{kind:'dataset', label:SD_DS['ds-meridian-bank'].name, ds:'ds-meridian-bank'},{kind:'file', label:'Lyon_office_wire_instructions_FINAL.eml', q:'Lyon_office_wire_instructions_FINAL'},{kind:'file', label:'Meridian retainer agreement (signed).pdf', q:'Meridian retainer agreement'}];
      a.branches=[
        {icon:'table', home:sdRecHome(), label:'Open '+tx.length+' transactions', sub:'To Limassol acct ••4471', go:()=>{ window.__sdInitTab='tx'; window.__sdInitF={kind:'transactions', f:{cp:['Limassol acct ••4471']}}; sdRunAnalyze('Limassol'); }},
        {icon:'file', home:'Explore', label:'Open the wire instructions', sub:'Email sent 22:51 on 14 May', go:()=>window.__runSearch&&window.__runSearch('Limassol')},
      ];
      a.follow=['Where did it go after Limassol?','Who was he calling that week?'];
      a.lead={kind:'records', rkind:'transactions', ids:tx.map(t=>t.id)};
    }
  }
  else if(intent==='entity'){
    const n='+357 96 555 018';
    const calls=SD_CALLS.filter(c=>c.other===n), night=calls.filter(c=>SD_NIGHT.includes(new Date(c.t).getUTCHours())).length;
    a.p={};
    a.text=[[{chip:n, kind:'entity'},' is an unidentified Cyprus mobile. It appears in ',{b:calls.length.toLocaleString()+' calls and messages'},' with the subject’s number (',night+' late at night), in the handset log, and in 3 emails.'],
      [' In “How did the Q2 retainer reach Limassol?”, it is linked to ',{b:'A. Kyriakou'},', holder of the Limassol account — a ',{b:'local link, Likely'},', proposed for sharing and not yet approved.']];
    a.query='calls · other party = '+n+' · all datasets';
    a.sources=[{kind:'dataset', label:'Carrier records — May', ds:'ds-car-may'},{kind:'dataset', label:'Carrier records — June', ds:'ds-car-jun'},{kind:'dataset', label:'iPhone 15 Pro call log (EV-2041)', ds:'ds-ev2041'},{kind:'link', label:'Identity link · local · Likely'}];
    a.branches=[
      {icon:'table', home:sdRecHome(), label:'Open '+calls.length.toLocaleString()+' records', sub:'Every call and message', go:()=>sdRunAnalyze(n)},
      {icon:'file', home:'Explore', label:'Open 3 emails', sub:'That mention the number', go:()=>window.__runSearch&&window.__runSearch(n)},
      {icon:'briefcase-search', home:'Investigation', label:'See the identity link', sub:'Local · proposed for sharing', go:()=>window.__setPage('investigation')},
    ];
    a.follow=['Who was Delacroix calling in the days before the Limassol transfer?'];
    a.lead={kind:'entity'};
  }
  else {
    a.text=[['I couldn’t match that to anything in this prototype’s case. Try one of the suggestions below.']];
    a.follow=SD_ASK_PROMPTS;
  }
  return a;
}

// ---------- the home page question box (answers open on their own page: aisearch.jsx, D-171) ----------
function SdAskInput({onAsk, big, placeholder}){
  const [q,setQ]=React.useState(()=>{ const p=window.__sdAskPrefill||''; window.__sdAskPrefill=null; return p; });
  return (
    <form onSubmit={e=>{ e.preventDefault(); if(q.trim()){ onAsk(q.trim()); setQ(''); } }} className="card" style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'0 var(--space-2) 0 var(--space-4)',height:big?60:52,borderRadius:14,boxShadow:'var(--shadow-md)'}}>
      <Icon name="sparkle" size={18} style={{color:'var(--purple)'}}/>
      <input id="sd-ask-input" aria-label="Ask across files and data" value={q} onChange={e=>setQ(e.target.value)} placeholder={placeholder||'Ask anything across files and data…'} style={{flex:1,minWidth:0,border:0,outline:'none',background:'transparent',fontFamily:'inherit',fontSize:big?'var(--text-md)':'var(--text-base)'}}/>
      <button className="btn btn-primary btn-icon" aria-label="Ask" disabled={!q.trim()}><Icon name="arrow_right" size={16}/></button>
    </form>
  );
}
function SdAskPrompts({onAsk}){
  return <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-2)',justifyContent:'center'}}>{SD_ASK_PROMPTS.map(p=><button key={p} className="chip" style={{height:32}} onClick={()=>onAsk(p)}><Icon name="sparkle" size={12}/>{p}</button>)}</div>;
}

// ---------- the dashboard hero ----------
function SdAskHero(){
  useSdTick();
  const ask=q=>window.__runAISearch(q), last=AN.turns[0];
  return (
    <div style={{position:'relative',padding:'var(--space-8) 0 var(--space-6)',background:'linear-gradient(180deg,var(--purple-subtle) 0%,transparent 100%)',borderBottom:'1px solid var(--border)'}}>
      <div className="page" style={{paddingBottom:0,display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        <div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>Friday, June 5, 2026</div>
          <h1 className="t-display" style={{margin:'var(--space-1) 0 0',fontSize:28,letterSpacing:'-.02em'}}>What do you want to find, Tyler?</h1>
        </div>
        <SdAskInput onAsk={ask} big placeholder="Ask anything across files and data: a person, a number, a payment, a question…"/>
        {last && <button type="button" className="an-resume" onClick={()=>window.__setPage('aisearch')}><Icon name="history" size={14}/><span>Go back to “{last.q}”</span></button>}
        {SD_V7() ? <SdAskModes onAsk={ask}/> : <SdAskPrompts onAsk={ask}/>}
      </div>
    </div>
  );
}

// small "ask" entry shown in Explore and Analyze
function SdAskEntry({style}){
  useSdTick();
  if(!sdInvGlobal()) return null;
  return <button className="linkish" onClick={()=>window.__runAISearch('')} style={{...btnLink,display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',whiteSpace:'nowrap',color:'var(--purple)',...style}}><Icon name="sparkle" size={13}/>Ask across everything</button>;
}

Object.assign(window, { sdAskWhere, sdAskMode, setSdAskMode, sdAskGo, SD_ASK, SdAskHero, SdAskEntry });
