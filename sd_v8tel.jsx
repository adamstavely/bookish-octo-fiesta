// sd_v8tel.jsx — Telemetry in full (Variant 8, workspace mode).
// The whole job in one workspace: triage alerts (shared frame), dig in (map, a timeline across data, areas,
// meetings), decide (label with confidence; labels feed data science), tune (rule builder with a backtest),
// pass on (assessment to a requirement) and work as a team (shift, handover notes).

const SD_T8 = {
  labels:{}, sel:null,
  areas:[
    {id:'AR1', name:'Limassol approaches', pts:[[32.98,34.70],[33.20,34.70],[33.22,34.58],[32.98,34.58]], entries:6, alert:true},
    {id:'AR2', name:'Cape Gata anchorage', pts:[[32.90,34.55],[33.10,34.55],[33.10,34.46],[32.90,34.46]], entries:2, alert:false},
    {id:'AR3', name:'Larnaca approach', pts:[[33.55,34.93],[33.82,34.93],[33.82,34.77],[33.55,34.77]], entries:1, alert:true},
  ],
  meetings:[
    {id:'MT1', a:'KYRENIA STAR', b:'Unidentified vessel', bsrc:'Satellite radar contact S-0515-02 · never broadcast AIS', t:SD_U(2026,5,15,0,40), dur:'38 min', dist:'0.3 nm', where:'23 nm south of Limassol', pos:[33.10,34.30], verdict:'Possibly planned', tone:'warn',
      why:['Happened during KYRENIA STAR’s AIS gap; only satellite radar saw it','Both stopped, 0.3 nm apart, for 38 minutes','The other vessel never broadcast AIS']},
    {id:'MT3', a:'9H-VJX', b:'OE-GVA', bsrc:'ADS-B · business jet registered in Vienna', t:SD_U(2026,5,13,9,0), dur:'3 h', dist:'Same apron', where:'Larnaca airport', pos:[33.62,34.88], verdict:'Worth a look', tone:'warn',
      why:['Both arrived from Geneva within 40 minutes','Parked side by side for 3 hours','OE-GVA appears in a closed case']},
    {id:'MT2', a:'KYRENIA STAR', b:'MARIA K', bsrc:'AIS · fishing vessel · Limassol', t:SD_U(2026,5,2,14,10), dur:'12 min', dist:'0.8 nm', where:'Off Cape Gata', pos:[33.0,34.5], verdict:'Likely chance', tone:'neutral',
      why:['Inside a busy fishing ground','Neither vessel slowed below 4 kn']},
  ],
};
SD_MW.tabs.telemetry=[['map','Map & playback'],['timeline','Timeline'],['areas','Areas'],['meet','Meetings'],['anom','Anomalies'],['pol','Pattern of life'],['fusion','Fusion'],['src','Sources & quality']];
SD_MW.rules.telemetry=[['Watch · 9H-VJX',true],['Arrivals at Larnaca near payments',true],['AIS dark in good coverage',true],['Meeting at sea',true],['Area · Limassol approaches',true],['Area · Larnaca approach',true],['Fusion · new candidates',true]];
SD_MW.views.telemetry.push({name:'Kyrenia assets · timeline', go:{tab:'timeline'}});
SD_MW.team={telemetry:{shift:[['maya','On shift until 18:00'],['diego','Back 06:00'],['tyler','Analyst · REQ-2057']],
  notes:[{who:'diego', when:'Today 06:00', text:'KYRENIA STAR came back into Limassol overnight. Watch 9H-VJX for the return leg: it usually flies back within 48 hours.'}]}};

const SD_T8_KYR = {title:'KYRENIA STAR switched off AIS to meet a vessel at sea', when:'14–15 May',
  text:'KYRENIA STAR switched off AIS at 22:10 on 14 May, 19 minutes after the wire instructions were emailed, in an area where 2% of vessels lose AIS. Satellite radar shows it stopped 0.3 nm from a vessel that never broadcast AIS, for 38 minutes from 00:40. It reappeared off Cape Gata at 04:20. The €240,000 transfer to Limassol acct ••4471 was made at 09:12 the same morning.',
  ev:['AIS track, KYRENIA STAR','Satellite radar contact S-0515-02','Wire instructions email, 14 May 21:51','€240,000 transfer, 15 May 09:12'], ent:'kyrenia', reqs:['REQ-2057','REQ-2041']};
function sdT8Subject(x){
  if(x && (x.asset==='KYRENIA STAR' || x.a==='KYRENIA STAR' || x.track==='TK4') && !/MARIA K|entered/.test((x.b||'')+(x.title||''))) return SD_T8_KYR;
  if(x && x.b) return {title:x.a+' and '+x.b+' at '+x.where, when:sdWhen(x.t), text:x.a+' and '+x.b+' were '+x.dist.toLowerCase()+' apart at '+x.where+' for '+x.dur+', from '+sdWhen(x.t)+'. '+x.why.join('. ')+'.', ev:['Track, '+x.a, x.bsrc], ent:'kyrenia', reqs:['REQ-2057','REQ-2041']};
  return {title:x.title, when:x.when||'', text:x.title+(x.when?' ('+x.when+')':'')+'. '+(x.detail||''), ev:[x.rule||x.src||'Telemetry'], ent:'kyrenia', reqs:['REQ-2057','REQ-2041']};
}

// ======================= DECIDE =======================
const SD_T8_OUT = {anom:['Deliberate','Coverage gap','Explained','Unsure'], meet:['Planned meeting','Chance encounter','Unsure']};
function SdTelDecide({id, kind, onAssess}){
  useSdTick();
  const L=SD_T8.labels[id];
  const [out,setOut]=React.useState(''); const [conf,setConf]=React.useState('Likely'); const [note,setNote]=React.useState('');
  if(L) return <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',padding:'var(--space-2) var(--space-3)',borderRadius:8,background:'var(--background)',fontSize:'var(--text-sm)'}}>
    <Icon name="tag-outline" size={14}/><span style={{flex:1,minWidth:200}}><b>{L.label}</b> · {L.conf} · by you{L.note?' · “'+L.note+'”':''}<br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>Sent to data science as a labelled case for “{kind==='anom'?'AIS dark in good coverage':'Meeting at sea'}”.</span></span>
    {/Deliberate|Planned/.test(L.label) && <button className="btn btn-primary" onClick={onAssess}>Write assessment</button>}
    <button className="btn btn-ghost" onClick={()=>{ delete SD_T8.labels[id]; sdEmit(); }}>Change</button></div>;
  return <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',padding:'var(--space-2) var(--space-3)',borderRadius:8,border:'1px dashed var(--border-strong)',fontSize:'var(--text-sm)'}}>
    <span className="eyebrow">Your call</span>
    {SD_T8_OUT[kind].map(o=><button key={o} className="chip" aria-pressed={out===o} onClick={()=>setOut(o)} style={out===o?{background:'var(--accent-subtle)',color:'var(--accent)',borderColor:'var(--accent)'}:null}>{o}</button>)}
    <select aria-label="Confidence" value={conf} onChange={e=>setConf(e.target.value)} style={{height:30,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}>{['Possible','Likely','Confirmed'].map(c=><option key={c}>{c}</option>)}</select>
    <input aria-label="Why" placeholder="Why? (optional)" value={note} onChange={e=>setNote(e.target.value)} style={{flex:1,minWidth:140,height:30,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
    <button className="btn btn-primary" disabled={!out} onClick={()=>{ SD_T8.labels[id]={label:out, conf, note:note.trim()}; sdEmit(); window.__flash&&window.__flash('Labelled “'+out+'” · sent to data science'); }}>Save</button></div>;
}

// ======================= PASS ON =======================
const SD_Q_ENT = {'Marcus A. Delacroix':'sbj','Richard Hale':'hale','Julien Martel':'mer','Limassol acct ••4471':'kyr','Helios Holdings Ltd':'hale','Kyrenia Marine Ltd':'kyrenia','Banque Léman':'leman','Vasquez Trading FZE':'vasquez','9H-VJX':'kyrenia','KYRENIA STAR':'kyrenia'};
function sdQReqsFor(ent){ const l=SD_REQS.filter(r=>r.assess.some(a=>a.ent===ent)).map(r=>r.id); return l.length?l:['REQ-2041']; }
function sdQSubject(ws, a){
  const Q=SD_Q_INFO[a.id]||{}, ent=SD_Q_ENT[a.asset]||'sbj';
  return {title:a.title, when:a.when, ent, reqs:sdQReqsFor(ent),
    text:a.title+' ('+a.when+'). '+(Q.why||'')+((Q.ctx||[]).length?' '+Q.ctx.join('. ')+'.':''), ev:['Alert · '+a.rule,...(Q.ctx||[])]};
}
function SdTelAssessDialog({subj, onClose, onSent}){
  const ent=subj.ent||'kyrenia', reqs=subj.reqs||sdQReqsFor(ent);
  const [to,setTo]=React.useState(reqs[0]);
  const [conf,setConf]=React.useState('Likely');
  const [text,setText]=React.useState(subj.text);
  const [ev,setEv]=React.useState(subj.ev);
  const field={borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)'};
  return <Dialog onClose={onClose} size={640} label="Write assessment">
    <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>Write assessment</h2>
      <b>{subj.title}</b>
      <textarea aria-label="Assessment" value={text} onChange={e=>setText(e.target.value)} rows={6} style={{...field,padding:'var(--space-2-5)',lineHeight:1.5,resize:'vertical'}}/>
      <div className="eyebrow">Evidence</div>
      {subj.ev.map(x=><label key={x} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}><input type="checkbox" checked={ev.includes(x)} onChange={()=>setEv(l=>l.includes(x)?l.filter(y=>y!==x):[...l,x])}/>{x}</label>)}
      <div style={{display:'flex',gap:'var(--space-4)',flexWrap:'wrap'}}>
        <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>Confidence<select value={conf} onChange={e=>setConf(e.target.value)} style={{...field,height:32}}>{['Possible','Likely','Confirmed'].map(c=><option key={c}>{c}</option>)}</select></label>
        <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>Send to<select value={to} onChange={e=>setTo(e.target.value)} style={{...field,height:32}}>{reqs.map(r=><option key={r} value={r}>{r} · {PEOPLE[sdReq(r).owner].name}</option>)}</select></label>
      </div>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>It appears on the requirement under {SD_ENT[ent].name}, with its evidence, and stays linked to the records it rests on.</div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!ev.length||!text.trim()} onClick={()=>{ const r=sdReq(to); let a=r.assess.find(x=>x.ent===ent); if(!a){ a={ent, conf, access:'Assessed from a workspace alert.', ev:[], packet:null}; r.assess.push(a); } a.ev.push('Assessment · '+subj.title); a.conf=conf; sdEmit(); window.__flash&&window.__flash('Assessment sent to '+to+' · under '+SD_ENT[ent].name); onClose(); onSent&&onSent(to); }}>Send assessment</button></div>
    </div></Dialog>;
}

// ======================= TUNE =======================
const SD_T8_COND = {
  area:{label:'enters an area', fmt:(w,v)=>w+' enters '+v, re:/Area/, opts:()=>SD_T8.areas.map(a=>a.name), n:v=>(SD_T8.areas.find(a=>a.name===v)||{entries:0}).entries*3},
  dark:{label:'goes dark for more than', re:/dark/, opts:()=>['1 h','2 h','4 h','6 h'], n:v=>({'1 h':23,'2 h':9,'4 h':3,'6 h':1}[v])},
  meet:{label:'stops near another vessel within', re:/Meeting/, opts:()=>['0.3 nm','0.5 nm','1 nm','2 nm'], n:v=>({'0.3 nm':1,'0.5 nm':2,'1 nm':7,'2 nm':19}[v])},
  pay:{label:'lands near a payment to ••4471, within', re:/payments/, opts:()=>['24 h','48 h','72 h'], n:v=>({'24 h':2,'48 h':4,'72 h':5}[v])},
};
const SD_T8_WHO = {'9H-VJX':1,'KYRENIA STAR':1,'Any Kyrenia-registered asset':2,'Any vessel in the area':12};
const SD_RULE_SPEC = {
  telemetry:{who:SD_T8_WHO, cond:SD_T8_COND, def:{who:'KYRENIA STAR', cond:'dark', val:'2 h'},
    note:(c,v)=>c==='meet'&&v!=='2 nm'?'Includes the 15 May meeting south of Limassol'+(SD_T8.labels.MT1?', which you labelled “'+SD_T8.labels.MT1.label+'”':'')+'.':c==='dark'&&v!=='1 h'?'Includes KYRENIA STAR’s 6 h 10 min gap on 14–15 May.':null},
  travel:{who:{'Marcus A. Delacroix':1,'Richard Hale':1,'Julien Martel':1,'Anyone on REQ-2041':4}, def:{who:'Marcus A. Delacroix', cond:'route', val:'Geneva → Larnaca'},
    cond:{
      route:{label:'flies the route', re:/route|Watch/, opts:()=>['Lyon → Geneva','Geneva → Larnaca','Any route to Cyprus'], n:v=>({'Lyon → Geneva':9,'Geneva → Larnaca':3,'Any route to Cyprus':5}[v])},
      hotel:{label:'stays at a watched person’s hotel for at least', re:/hotel|Co-travel/, opts:()=>['1 night','2 nights','3 nights'], n:v=>({'1 night':6,'2 nights':2,'3 nights':1}[v])},
      border:{label:'crosses a border through', re:/eGate|border/, opts:()=>['An eGate','Any border post'], n:v=>({'An eGate':4,'Any border post':11}[v])},
      match:{label:'may match new records scoring above', re:/matching/, opts:()=>['0.7','0.8','0.9'], n:v=>({'0.7':21,'0.8':7,'0.9':2}[v])},
    }, note:(c,v)=>c==='route'&&v!=='Lyon → Geneva'?'Includes the 4 Jun eGate exit with no matching flight.':c==='match'&&v==='0.7'?'At 0.7, about 2 in 3 matches were rejected last quarter.':null},
  finmon:{who:{'Limassol acct ••4471':1,'Helios Holdings Ltd':1,'Kyrenia Marine Ltd':1,'Banque Léman':1,'Any watched account':5}, def:{who:'Limassol acct ••4471', cond:'over', val:'€50,000'},
    cond:{
      over:{label:'receives more than', re:/Over/, opts:()=>['€10,000','€50,000','€100,000'], n:v=>({'€10,000':14,'€50,000':2,'€100,000':1}[v])},
      under:{label:'sends transfers just under €10,000, in a week at least', re:/under/, opts:()=>['2','3','5'], n:v=>({'2':9,'3':5,'5':2}[v])},
      near:{label:'is paid near a Larnaca arrival, within', re:/Larnaca/, opts:()=>['24 h','48 h','72 h'], n:v=>({'24 h':2,'48 h':4,'72 h':5}[v])},
      vol:{label:'gets more than usual in a month, by', re:/volume|Recurring/, opts:()=>['50%','100%','200%'], n:v=>({'50%':8,'100%':3,'200%':1}[v])},
    }, note:(c,v)=>c==='over'&&v!=='€100,000'?'Includes the €240,000 transfer on 15 May.':c==='near'?'Includes the €46,000 payment on 5 Jun.':null},
};
function sdRuleFrom(ws, a){
  const S=SD_RULE_SPEC[ws]; if(!a) return S.def;
  const r=a.rule||'', k=Object.keys(S.cond).find(k=>S.cond[k].re.test(r));
  if(!k) return {...S.def, who:S.who[a.asset]?a.asset:S.def.who};
  const C=S.cond[k], opts=C.opts(), fromName=opts.find(o=>r.includes(o));
  return {who:S.who[a.asset]?a.asset:S.def.who, cond:k, val:fromName||opts[Math.min(1,opts.length-1)]};
}
function SdRuleDialog({ws='telemetry', from, onClose}){
  const S=SD_RULE_SPEC[ws], init=sdRuleFrom(ws, from);
  const [who,setWho]=React.useState(init.who);
  const [cond,setCond]=React.useState(init.cond);
  const [val,setVal]=React.useState(init.val);
  const team='Me and the '+SD_MW.name[ws].toLowerCase()+' team';
  const [notify,setNotify]=React.useState(team);
  const C=S.cond[cond], opts=C.opts(), v=opts.includes(val)?val:opts[0];
  const n=(C.n(v)||0)*S.who[who];
  const tone=n<=3?['Quiet','var(--success-foreground)']:n<=12?['Manageable','var(--accent)']:['Noisy: about '+Math.round(n/13)+' a week','var(--warning-foreground)'];
  const marks=Array.from({length:Math.min(n,90)},(_,k)=>(k*37+11)%90);
  const field={height:32,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff',width:'auto'};
  const name=C.fmt?C.fmt(who,v):who+' '+C.label+' '+v;
  const note=S.note&&S.note(cond,v);
  return <Dialog onClose={onClose} size={640} label={from?'Tune rule':'New alert rule'}>
    <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>{from?'Tune “'+from.rule+'”':'New alert rule'}</h2>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',fontSize:'var(--text-sm)'}}>
        <span>When</span><select aria-label="Asset" value={who} onChange={e=>setWho(e.target.value)} style={field}>{Object.keys(S.who).map(x=><option key={x}>{x}</option>)}</select>
        <select aria-label="Condition" value={cond} onChange={e=>{ setCond(e.target.value); setVal(S.cond[e.target.value].opts()[0]); }} style={field}>{Object.entries(S.cond).map(([k,c])=><option key={k} value={k}>{c.label}</option>)}</select>
        <select aria-label="Threshold" value={v} onChange={e=>setVal(e.target.value)} style={field}>{opts.map(o=><option key={o}>{o}</option>)}</select>
      </div>
      <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>Tell<select value={notify} onChange={e=>setNotify(e.target.value)} style={field}>{['Me',team,'Me and the requirement owner'].map(x=><option key={x}>{x}</option>)}</select></label>
      <div className="card" style={{padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2)',background:'var(--background)'}}>
        <div style={{display:'flex',alignItems:'baseline',gap:'var(--space-2)'}}><b style={{fontSize:'var(--text-md)'}}>Would have fired {n} time{n===1?'':'s'}</b><span className="muted" style={{fontSize:'var(--text-sm)'}}>in the last 90 days</span><span style={{flex:1}}></span><b style={{color:tone[1],fontSize:'var(--text-sm)'}}>{tone[0]}</b></div>
        <svg viewBox="0 0 450 28" style={{width:'100%',display:'block'}} role="img" aria-label={'Backtest: '+n+' alerts in 90 days'}>
          <line x1="0" x2="450" y1="20" y2="20" stroke="var(--border-strong)"/>
          {[0,30,60,89].map(d=><line key={d} x1={d*5+2} x2={d*5+2} y1="17" y2="23" stroke="var(--border-strong)"/>)}
          {marks.map((d,i)=><rect key={i} x={d*5} y={6} width={4} height={12} rx={1} fill="var(--accent)"/>)}
        </svg>
        <div className="muted" style={{fontSize:'var(--text-xs)',display:'flex',justifyContent:'space-between'}}><span>8 Mar</span><span>7 Apr</span><span>7 May</span><span>Today</span></div>
        {note && <div style={{fontSize:'var(--text-xs)'}}>{note}</div>}
      </div>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>Alerts you dismiss with a reason are counted against the rule, so you can see which rules are noisy.</div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={()=>{ if(!from) SD_MW.rules[ws].push([name,true]); sdEmit(); window.__flash&&window.__flash((from?'Rule updated':'Rule saved')+' · about '+n+' alert'+(n===1?'':'s')+' a quarter'); onClose(); }}>{from?'Update rule':'Save rule'}</button></div>
    </div></Dialog>;
}

// ======================= DIG IN: TIMELINE ACROSS DATA =======================
const SD_T8_LANES=[['jet','9H-VJX','#2563EB'],['yacht','KYRENIA STAR','#0D9488'],['travel','Delacroix travel','#0EA5E9'],['pay','Payments to ••4471','#B45309'],['calls','Calls with +357 number','#7C3AED']];
function sdT8Events(){
  const t0=SD_U(2026,5,1), t1=SD_U(2026,6,9), ev=[];
  SD_TEL_VISITS.filter(v=>v>=t0&&v<t1).forEach(v=>ev.push({id:'v-'+new Date(v).toISOString().slice(5,10).replace('-',''), lane:'jet', t:v, label:'9H-VJX lands at Larnaca'}));
  ev.push({id:'f-0604', lane:'jet', t:SD_U(2026,6,4,7,20), label:'9H-VJX departs Geneva'});
  ev.push({id:'a-dark', lane:'yacht', t:SD_U(2026,5,14,22,10), t2:SD_U(2026,5,15,4,20), label:'KYRENIA STAR AIS off, 6 h 10 min'});
  ev.push({id:'m-0515', lane:'yacht', t:SD_U(2026,5,15,0,40), label:'KYRENIA STAR meets an unidentified vessel'});
  ev.push({id:'m-0502', lane:'yacht', t:SD_U(2026,5,2,14,10), label:'KYRENIA STAR passes MARIA K'});
  ev.push({id:'e-0605', lane:'yacht', t:SD_U(2026,6,5,5,50), label:'KYRENIA STAR enters Limassol approaches'});
  sdTrTrips('sbj').forEach((tr,i)=>{ if(tr.start<t1 && (tr.end||tr.start)>=t0) ev.push({id:'tr-'+i, lane:'travel', t:tr.start, t2:Math.max(tr.end||tr.start, tr.start+6*36e5), label:'Delacroix: '+(tr.places.filter(Boolean).join(', ')||'Geneva eGate')}); });
  SD_TX.filter(t=>t.cp==='Limassol acct ••4471'&&t.t>=t0&&t.t<t1).forEach(t=>ev.push({id:'p-'+t.id, lane:'pay', t:t.t, label:sdEur(t.eur)+' to Limassol acct ••4471', big:t.eur>=100000}));
  const days={}; SD_CALLS.filter(c=>c.other==='+357 96 555 018'&&c.t>=t0&&c.t<t1).forEach(c=>{ const d=Math.floor((c.t-t0)/864e5); days[d]=(days[d]||0)+1; });
  Object.entries(days).forEach(([d,n])=>ev.push({id:'c-'+d, lane:'calls', t:t0+d*864e5, t2:t0+(+d+1)*864e5, n, label:n+' calls and messages with +357 96 555 018'}));
  return {t0,t1,ev};
}
function SdTelTimeline(){
  const {t0,t1,ev}=React.useMemo(sdT8Events,[]);
  const [sel,setSel]=React.useState(SD_T8.sel||'a-dark');
  const [win,setWin]=React.useState(48);
  const S=ev.find(e=>e.id===sel)||ev.find(e=>e.id==='a-dark');
  const W=1000, L=214, R=984, top=40, lh=56, H=top+lh*SD_T8_LANES.length+8;
  const X=t=>L+(t-t0)/(t1-t0)*(R-L);
  const maxN=Math.max(1,...ev.filter(e=>e.lane==='calls').map(e=>e.n));
  const lo=S.t-win*36e5, hi=(S.t2||S.t)+win*36e5;
  const near=ev.filter(e=>e.id!==S.id && e.t<=hi && (e.t2||e.t)>=lo);
  const nearCalls=near.filter(e=>e.lane==='calls').reduce((s,e)=>s+e.n,0);
  const list=near.filter(e=>e.lane!=='calls').sort((a,b)=>a.t-b.t);
  const ticks=[1,8,15,22,29].map(d=>SD_U(2026,5,d)).concat([SD_U(2026,6,5)]);
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>The two Kyrenia assets beside travel, payments and calls from the rest of IMIN. Pick anything to see what else happened around it.</p>
    <div style={{display:'flex',gap:'var(--space-4)',alignItems:'flex-start'}}>
      <section className="card" style={{flex:1,minWidth:0,padding:'var(--space-3)'}}>
        <svg viewBox={'0 0 '+W+' '+H} style={{width:'100%',display:'block'}} role="img" aria-label="Timeline across telemetry, travel, payments and calls, 1 May to 8 June">
          <rect x={X(lo)} y={top-6} width={Math.max(3,X(hi)-X(lo))} height={H-top} fill="var(--accent)" opacity=".08"/>
          {ticks.map(t=><g key={t}><line x1={X(t)} x2={X(t)} y1={top-6} y2={H-6} stroke="#E2E8F0"/><text x={X(t)} y={22} fontSize="16" textAnchor="middle" fill="#64748B">{sdShortDate(t)}</text></g>)}
          {SD_T8_LANES.map(([k,l,c],i)=>{ const y=top+i*lh+lh/2; return <g key={k}>
            <line x1={L} x2={R} y1={y} y2={y} stroke="#EEF2F7"/>
            <text x={4} y={y+5} fontSize="16.5" fontWeight="600" fill="#334155">{l}</text>
            {ev.filter(e=>e.lane===k).map(e=>{ const on=e.id===S.id, x=X(e.t);
              const body = k==='calls' ? <rect x={x} y={y+14-Math.max(3,e.n/maxN*28)} width={Math.max(2,X(e.t2)-x-1)} height={Math.max(3,e.n/maxN*28)} fill={c} opacity={on?1:.55}/>
                : e.t2 ? <rect x={x} y={y-7} width={Math.max(5,X(e.t2)-x)} height={14} rx={4} fill={c} opacity={on?1:.7} stroke={on?'#0F172A':'none'} strokeWidth={1.5}/>
                : k==='pay' ? <path d={`M${x} ${y-(e.big?10:7)}l${e.big?10:7} ${e.big?10:7}l-${e.big?10:7} ${e.big?10:7}l-${e.big?10:7} -${e.big?10:7}z`} fill={c} stroke={on?'#0F172A':'#fff'} strokeWidth={1.5}/>
                : <circle cx={x} cy={y} r={on?8:6} fill={c} stroke={on?'#0F172A':'#fff'} strokeWidth={1.5}/>;
              return <g key={e.id} onClick={()=>setSel(e.id)} style={{cursor:'pointer'}}><title>{sdWhen(e.t)+' · '+e.label}</title>{body}</g>; })}
          </g>; })}
        </svg>
        <div className="muted" style={{fontSize:'var(--text-xs)',paddingTop:'var(--space-1)'}}>1 May – 8 Jun 2026. Shaded: ±{win} h around what you picked. Bigger diamonds: payments of €100,000 or more.</div>
      </section>
      <aside className="card" style={{width:330,flex:'none',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <div className="eyebrow">Picked</div><b>{S.label}</b><span className="muted" style={{fontSize:'var(--text-sm)'}}>{sdWhen(S.t)}{S.t2&&S.lane!=='calls'?' – '+sdWhen(S.t2):''}</span>
        <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',marginTop:'var(--space-2)'}}>Within<select value={win} onChange={e=>setWin(+e.target.value)} style={{height:30,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}>{[24,48,72].map(h=><option key={h} value={h}>{h} hours</option>)}</select></label>
        {list.map(e=>{ const ln=SD_T8_LANES.find(x=>x[0]===e.lane); return <button key={e.id} onClick={()=>setSel(e.id)} style={{...btnLink,textAlign:'left',display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)',padding:'var(--space-1) 0'}}>
          <span style={{width:9,height:9,borderRadius:5,background:ln[2],flex:'none',marginTop:6}}></span><span><span style={{color:'var(--foreground)'}}>{e.label}</span><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{sdWhen(e.t)} · {ln[1]}</span></span></button>; })}
        {nearCalls>0 && <div style={{fontSize:'var(--text-sm)',display:'flex',gap:'var(--space-2)'}}><span style={{width:9,height:9,borderRadius:5,background:'#7C3AED',flex:'none',marginTop:6}}></span>{nearCalls} calls and messages with +357 96 555 018</div>}
        {!list.length && !nearCalls && <span className="muted" style={{fontSize:'var(--text-sm)'}}>Nothing else in this window.</span>}
        <SdLeadBtn mk={()=>({kind:'track', title:'Around '+S.label+' · '+sdShortDate(S.t), source:'Telemetry · timeline across data · ±'+win+' h', t:S.t, preview:list.map(e=>sdShortDate(e.t)+' '+e.label).join('; ')+(nearCalls?'; '+nearCalls+' calls with +357 96 555 018':'')})} label="Add this window to investigation"/>
      </aside>
    </div>
  </React.Fragment>;
}

// ======================= DIG IN: AREAS =======================
function SdTelAreas(){
  useSdTick();
  const [cov,setCov]=React.useState(true);
  const [draw,setDraw]=React.useState(null);
  const [name,setName]=React.useState('');
  const ref=React.useRef(null);
  const [x0,y0,x1,y1]=[32.2,34.0,34.2,35.1], W=900, H=Math.round(W*(y1-y0)/(x1-x0)/Math.cos(34.55*Math.PI/180));
  const px=(lon,lat)=>[(lon-x0)/(x1-x0)*W, (y1-lat)/(y1-y0)*H];
  const pts=p=>p.map(q=>px(q[0],q[1]).map(v=>v.toFixed(1)).join(',')).join(' ');
  const T=SD_TRACKS.find(t=>t.id==='TK4'), P=T.pts, a=P.filter(p=>p[0]<=T.gap[0]), b=P.filter(p=>p[0]>=T.gap[1]);
  const click=e=>{ if(!draw) return; const r=ref.current.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H; setDraw(d=>[...d,[x0+x/W*(x1-x0), y1-y/H*(y1-y0)]]); };
  const save=()=>{ const n=name.trim(); SD_T8.areas.push({id:'AR'+(SD_T8.areas.length+1), name:n, pts:draw, entries:0, alert:true}); SD_MW.rules.telemetry.push(['Area · '+n,true]); setDraw(null); setName(''); sdEmit(); window.__flash&&window.__flash('Area “'+n+'” saved · you’ll be alerted when a watched asset enters it'); };
  const M=SD_T8.meetings[0], mp=px(M.pos[0],M.pos[1]);
  return <div style={{display:'flex',gap:'var(--space-4)',alignItems:'flex-start'}}>
    <section className="card" style={{flex:1,minWidth:0,padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
      <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center',flexWrap:'wrap'}}>
        {!draw ? <button className="btn btn-secondary" onClick={()=>setDraw([])}><Icon name="vector-polygon" size={14}/>Draw an area</button>
          : <React.Fragment><span style={{fontSize:'var(--text-sm)'}} className="muted">Click the map to add corners · {draw.length} so far</span>
            <input aria-label="Area name" placeholder="Name the area" value={name} onChange={e=>setName(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
            <button className="btn btn-primary" disabled={draw.length<3||!name.trim()} onClick={save}>Save area</button><button className="btn btn-ghost" onClick={()=>setDraw(null)}>Cancel</button></React.Fragment>}
        <span style={{flex:1}}></span>
        <label style={{display:'flex',gap:6,alignItems:'center',fontSize:'var(--text-sm)'}}><input type="checkbox" checked={cov} onChange={()=>setCov(c=>!c)}/>Show sensor coverage</label>
      </div>
      <svg ref={ref} onClick={click} viewBox={'0 0 '+W+' '+H} style={{width:'100%',display:'block',background:'#EEF5FB',borderRadius:10,cursor:draw?'crosshair':'default'}} role="img" aria-label="Map of areas around southern Cyprus">
        {cov && <g><rect x={0} y={px(0,34.22)[1]} width={W} height={H-px(0,34.22)[1]} fill="#94A3B8" opacity=".16"/><text x={12} y={H-12} fontSize="14" fill="#64748B">Thinner AIS coverage beyond about 25 nm: a gap here is less telling</text></g>}
        <polygon points={pts(SD_LAND.Cyprus)} fill="#E7E3D8" stroke="#CFC8B6"/>
        {SD_T8.areas.map(A=>{ const c=A.pts.reduce((s,q)=>[s[0]+q[0]/A.pts.length,s[1]+q[1]/A.pts.length],[0,0]), [cx,cy]=px(c[0],c[1]);
          return <g key={A.id}><polygon points={pts(A.pts)} fill="var(--accent)" fillOpacity=".12" stroke="var(--accent)" strokeWidth={1.5} strokeDasharray={A.alert?null:'5 4'}/><text x={cx} y={cy+4} fontSize="14" textAnchor="middle" fill="#1D4ED8" fontWeight="600">{A.name}</text></g>; })}
        <polyline points={pts(a.map(p=>[p[1],p[2]]))} fill="none" stroke={T.color} strokeWidth={2.5}/>
        <polyline points={pts(b.map(p=>[p[1],p[2]]))} fill="none" stroke={T.color} strokeWidth={2.5}/>
        <polyline points={pts([[a[a.length-1][1],a[a.length-1][2]],[b[0][1],b[0][2]]])} fill="none" stroke={T.color} strokeWidth={1.5} strokeDasharray="2 5"/>
        <circle cx={mp[0]} cy={mp[1]} r={9} fill="none" stroke="#DC2626" strokeWidth={2}/><text x={mp[0]+13} y={mp[1]+4} fontSize="14.5" fill="#DC2626" fontWeight="600">Meeting · 15 May 00:40</text>
        {[['Limassol',33.04,34.68],['Larnaca',33.62,34.92],['Paphos',32.42,34.77]].map(([n,lo,la])=>{ const [x,y]=px(lo,la); return <g key={n}><circle cx={x} cy={y} r={3.5} fill="#334155"/><text x={x+6} y={y-6} fontSize="15" fill="#334155" fontWeight="600">{n}</text></g>; })}
        <text x={px(33.4,34.2)[0]} y={px(33.4,34.2)[1]} fontSize="14.5" fontWeight="700" fill={T.color}>KYRENIA STAR · 14–15 May</text>
        {draw && draw.length>0 && <g><polyline points={pts(draw.length>2?[...draw,draw[0]]:draw)} fill="none" stroke="#0F172A" strokeWidth={1.5} strokeDasharray="4 3"/>{draw.map((q,i)=>{ const [x,y]=px(q[0],q[1]); return <circle key={i} cx={x} cy={y} r={4} fill="#0F172A"/>; })}</g>}
      </svg>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>Schematic map. Dotted line: KYRENIA STAR’s AIS was off. Dashed outline: an area you watch without alerts.</div>
    </section>
    <aside className="card" style={{width:300,flex:'none',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
      <b>Your areas</b>
      {SD_T8.areas.map(A=><div key={A.id} style={{display:'flex',flexDirection:'column',gap:2,paddingTop:'var(--space-2)',borderTop:'1px solid var(--border)'}}>
        <span style={{fontWeight:600,fontSize:'var(--text-sm)'}}>{A.name}</span>
        <span className="muted" style={{fontSize:'var(--text-xs)'}}>{A.entries?A.entries+' entries by watched assets in 30 days':'No entries yet · watching from now'}</span>
        <label style={{display:'flex',gap:6,alignItems:'center',fontSize:'var(--text-xs)'}}><input type="checkbox" checked={A.alert} onChange={()=>{ A.alert=!A.alert; const r=SD_MW.rules.telemetry.find(x=>x[0]==='Area · '+A.name); if(r) r[1]=A.alert; else SD_MW.rules.telemetry.push(['Area · '+A.name,A.alert]); sdEmit(); }}/>Alert me on entry</label></div>)}
    </aside>
  </div>;
}

// ======================= DIG IN: MEETINGS, ANOMALIES =======================
function SdTelMeetings({onAssess}){
  useSdTick();
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>Two assets stopped close together. Satellite radar fills in vessels that switch AIS off. Your call on each one is sent to data science to improve the method.</p>
    {SD_T8.meetings.map(m=><section key={m.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}><Icon name={m.a==='9H-VJX'?'airplane':'ferry'} size={16}/><b>{m.a}</b><span className="muted">and</span><b>{m.b}</b><span className="muted">· {sdWhen(m.t)} · {m.where}</span><span style={{flex:1}}></span>
        <span className="pill pill--sm" style={{background:m.tone==='warn'?'var(--warning-subtle)':'var(--secondary)',color:m.tone==='warn'?'var(--warning-foreground)':'var(--secondary-foreground)'}}>{m.verdict}</span></div>
      <div style={{display:'flex',gap:'var(--space-5)',fontSize:'var(--text-sm)'}}><span><span className="muted">Apart </span><b>{m.dist}</b></span><span><span className="muted">For </span><b>{m.dur}</b></span><span className="muted">{m.bsrc}</span></div>
      {m.why.map(w=><div key={w} style={{fontSize:'var(--text-sm)',display:'flex',gap:6}}><Icon name="check" size={13} style={{marginTop:3,color:'var(--success-foreground)'}}/>{w}</div>)}
      <SdTelDecide id={m.id} kind="meet" onAssess={()=>onAssess(sdT8Subject(m))}/>
    </section>)}
  </React.Fragment>;
}
function SdTelAnoms8({onAssess}){
  useSdTick();
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>Breaks in a track, judged against what’s normal for that sensor and place. Label each one; your labels train the method that flags them.</p>
    {SD_TEL_ANOM.map(a=>{ const T=SD_TRACKS.find(t=>t.id===a.track);
      return <section key={a.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Icon name={T.kind==='vessel'?'ferry':'airplane'} size={16}/><b>{T.ident}</b><span className="muted">· {sdWhen(a.t)}</span><span style={{flex:1}}></span>
          <span className="pill pill--sm" style={{background:a.tone==='warn'?'var(--warning-subtle)':'var(--secondary)',color:a.tone==='warn'?'var(--warning-foreground)':'var(--secondary-foreground)'}}>{a.verdict}</span></div>
        <div style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>{a.title}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{a.detail}</div>
        {a.tone!=='muted' && <SdTelDecide id={a.id} kind="anom" onAssess={()=>onAssess(sdT8Subject({...a, title:T.ident+': '+a.title, src:T.src}))}/>}
      </section>; })}
  </React.Fragment>;
}

// ======================= THE QUEUE (shared by Telemetry, Travel and Finance) =======================
// Entering a workspace lands on its alert queue: pick one, work it with the tools (the other tabs), close it, take the next.
const SD_Q_INFO = {
  AL1:{why:'Watch on 9H-VJX: any departure.', ctx:['Left 39 minutes after Delacroix passed the Geneva eGate (Travel)','4 of its 5 Larnaca arrivals this year came within 48 h of a payment to ••4471'], next:'Follow the flight on the map, then check the timeline for payments around the arrival.'},
  AL4:{why:'Landed at Larnaca within 48 h of a payment to Limassol acct ••4471.', ctx:['4 of 5 arrivals this year were within 48 h of a payment','No accommodation found in Cyprus for Delacroix (Travel)'], next:'See what else happened around the arrival on the timeline.'},
  AL6:{why:'Entered an area you watch: Limassol approaches.', ctx:['Its home port: 6 entries in 30 days','Diego mentioned it in his handover note'], next:'Usually routine. Check the area, and close it if nothing is unusual.'},
  AL5:{why:'Stopped within 0.5 nm of another vessel for more than 15 minutes.', ctx:['Happened during its 6 h AIS gap; only satellite radar saw it','The other vessel never broadcast AIS'], next:'Look at the meeting and label it planned or chance.'},
  AL2:{why:'AIS off for more than 2 h where coverage is good: only 2% of vessels lose AIS here.', ctx:['Went dark 19 minutes after the wire instructions were emailed','€240,000 went to ••4471 the next morning'], next:'Label the gap, then write an assessment for REQ-2057.'},
  AL3:{why:'A radar track may be the same aircraft as 9H-VJX.', ctx:['96% match; it would fill a 38-minute ADS-B gap'], next:'Merge the tracks or keep them separate.'},
  AT5:{why:'Watch on Marcus A. Delacroix: a new booking.', ctx:['Booked 4 hours after €46,000 went to Limassol acct ••4471 (Finance)','Paid with a card in Meridian’s name'], next:'Check the trip on his itinerary. 9H-VJX may fly the same day (Telemetry).'},
  AT1:{why:'Watch on Marcus A. Delacroix: any border crossing.', ctx:['No flight record matches: that carrier’s passenger data isn’t in our holdings','9H-VJX left Geneva for Larnaca 39 minutes later (Telemetry)'], next:'Look at the gap in his itinerary, then at 9H-VJX in Telemetry.'},
  AT2:{why:'New travel records score above 0.8 against his name, date of birth or passport.', ctx:['One uses a passport number one digit off his','Two are on the Geneva → Larnaca route'], next:'Accept or reject each match in Name matching.'},
  AT3:{why:'Co-travel score with Delacroix went above 0.8.', ctx:['Third time at the same hotel this year','Hale is on REQ-2110 (Helios Holdings)'], next:'Compare their trips in Co-travellers.'},
  AT4:{why:'Watched route: Lyon → Geneva.', ctx:['Martel works for Meridian and flies this route most months'], next:'Usually routine. Check his itinerary and close it.'},
  AF4:{why:'Paid within 48 h of 9H-VJX landing at Larnaca (Telemetry).', ctx:['The 5th payment like this this year','Delacroix booked a flight home 4 hours later (Travel)'], next:'Filter to the Limassol account and look at its pattern, then write an assessment for REQ-2041.'},
  AF1:{why:'Over €50,000 to a watched account.', ctx:['Wire instructions emailed by Delacroix the night before','KYRENIA STAR was dark at sea that night (Telemetry)'], next:'Look at money in and out of ••4471, then write an assessment for REQ-2041.'},
  AF2:{why:'Several transfers between €9,000 and €10,000 in one week.', ctx:['The same pattern appeared in March','Lena flagged it in her handover note'], next:'Filter to just under €10,000 and check the dates.'},
  AF5:{why:'Payments to Banque Léman this month are double the usual.', ctx:['Its relationship manager met Delacroix in Geneva, 2–3 May','Banque Léman holds Meridian’s Swiss accounts'], next:'Compare it with other counterparties by value.'},
  AF3:{why:'Paid a watched company on its usual day of the month.', ctx:['Kyrenia Marine Ltd is paid at the start of each month'], next:'Usually routine. Check Recurring and close it.'},
};
SD_MW.alerts.telemetry.push(
  {id:'AL0b', isNew:false, sev:'Low', asset:'KYRENIA STAR', who:'diego', when:'3 Jun', title:'KYRENIA STAR left Limassol', rule:'Area · Limassol approaches', go:{tab:'areas'}, state:'done', outcome:'No further action · scheduled charter'},
  {id:'AL0a', isNew:false, sev:'Medium', asset:'9H-VJX', who:'diego', when:'2 Jun', title:'9H-VJX returned to Geneva', rule:'Watch · 9H-VJX', go:{tab:'map', ep:'flight'}, state:'done', outcome:'Added to an investigation · INV-9'});
SD_MW.alerts.travel.unshift({id:'AT5', isNew:true, sev:'High', asset:'Marcus A. Delacroix', when:'Today 07:55', title:'Delacroix booked Larnaca → Geneva for Sunday', rule:'Watch · Marcus A. Delacroix', go:{tab:'itinerary', who:'sbj'}});
SD_MW.alerts.travel.push({id:'ATa', isNew:false, sev:'Low', asset:'Richard Hale', who:'lena', when:'1 Jun', title:'Hale flew London → Geneva', rule:'Watch · Richard Hale', go:{tab:'itinerary', who:'hale'}, state:'done', outcome:'No further action · Helios board meeting'});
SD_MW.alerts.finmon.unshift({id:'AF4', isNew:true, sev:'High', asset:'Limassol acct ••4471', when:'Today 10:00', title:'€46,000 to Limassol acct ••4471, a day after 9H-VJX landed', rule:'Payments to ••4471 near a Larnaca arrival', go:{tab:'records', filter:'limassol'}});
SD_MW.alerts.finmon.splice(3,0,{id:'AF5', isNew:true, sev:'Medium', asset:'Banque Léman', when:'Yesterday', title:'Payments to Banque Léman doubled this month', rule:'Unusual volume to a watched counterparty', go:{tab:'counterparties'}});
SD_MW.alerts.finmon.push({id:'AFa', isNew:false, sev:'Medium', asset:'Vasquez Trading FZE', who:'priya', when:'30 May', title:'Vasquez Trading invoice paid twice', rule:'Duplicate payments', go:{tab:'records'}, state:'done', outcome:'Added to an investigation · INV-9'});
SD_MW.rules.finmon.push(['Payments to ••4471 near a Larnaca arrival',true],['Unusual volume to a watched counterparty',true],['Duplicate payments',true]);
SD_MW.team.travel={shift:[['lena','On shift until 17:00'],['priya','Back 07:00'],['tyler','Analyst · REQ-2041']],
  notes:[{who:'priya', when:'Today 07:00', text:'Two of the new name matches look like Delacroix using his middle name. Hale is in Geneva again this week.'}]};
SD_MW.team.finmon={shift:[['priya','On shift until 18:00'],['lena','Back Monday'],['tyler','Analyst · REQ-2041']],
  notes:[{who:'lena', when:'Yesterday 18:10', text:'Helios is splitting transfers under €10,000 again. I haven’t looked at who receives them yet.'}]};
const SD_Q_HEALTH = {
  telemetry:{'Watch · 9H-VJX':[3,0],'Arrivals at Larnaca near payments':[2,0],'AIS dark in good coverage':[4,1],'Meeting at sea':[2,1],'Area · Limassol approaches':[6,4],'Area · Larnaca approach':[1,0],'Fusion · new candidates':[5,2]},
  travel:{'Watch · Marcus A. Delacroix':[4,0],'Watch · route LYS–GVA':[9,6],'Name matching · new records':[7,2],'Co-travel score above 0.8':[2,0],'Watch · Richard Hale':[3,2]},
  finmon:{'Over €50,000 to a watched account':[2,0],'Just under the reporting line':[5,1],'Recurring payments to watched companies':[8,6],'Payments to ••4471 near a Larnaca arrival':[2,0],'Unusual volume to a watched counterparty':[1,0],'Duplicate payments':[1,0]},
};
const SD_Q_DISMISS = {
  telemetry:['Coverage gap','Known, explained activity','Not relevant to any requirement','Duplicate'],
  travel:['Not the same person','Known, explained travel','Not relevant to any requirement','Duplicate'],
  finmon:['Normal business payment','Known, explained activity','Not relevant to any requirement','Duplicate'],
};
const SD_Q_DONE=['Labelled','Added to an investigation','Assessment sent','No further action'];
const SD_SEV_RANK={High:0,Medium:1,Low:2};
const SD_SEV_COL={High:['#FEE2E2','#B91C1C'],Medium:['var(--warning-subtle)','var(--warning-foreground)'],Low:['var(--secondary)','var(--secondary-foreground)']};
const SD_Q_STEPS={
  telemetry:'the map, the timeline, areas, meetings',
  travel:'the itinerary, name matching, co-travellers',
  finmon:'transactions, money in and out, counterparties',
};
function sdQOpen(ws){ return SD_MW.alerts[ws].filter(a=>!a.state||a.state==='progress'); }
function sdQOrder(l){ return [...l].sort((a,b)=>(SD_SEV_RANK[a.sev]-SD_SEV_RANK[b.sev])||((b.isNew?1:0)-(a.isNew?1:0))); }
function SdSev({s}){ return <span className="pill pill--sm" style={{background:SD_SEV_COL[s][0],color:SD_SEV_COL[s][1]}}>{s}</span>; }
function SdQStatus({a}){
  const st=a.state==='done'?['Done','var(--success-subtle)','var(--success-foreground)']:a.state==='dismissed'?['Dismissed','var(--secondary)','var(--secondary-foreground)']:a.state==='snoozed'?['Snoozed','var(--secondary)','var(--secondary-foreground)']:a.state==='progress'?['In progress','var(--accent-subtle)','var(--accent)']:a.isNew?['New','var(--accent)','#fff']:['Open','var(--secondary)','var(--secondary-foreground)'];
  return <span className="pill pill--sm" style={{background:st[1],color:st[2]}}>{st[0]}</span>;
}
const sdSel={width:'auto',height:30,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'};
function SdWsQueue({ws, sel, setSel, onWork, onRule, work}){
  useSdTick();
  const [f,setF]=React.useState('open');
  const [grp,setGrp]=React.useState(false);
  const [chk,setChk]=React.useState([]);
  const [note,setNote]=React.useState('');
  const all=SD_MW.alerts[ws], open=sdQOpen(ws), DIS=SD_Q_DISMISS[ws], H=SD_Q_HEALTH[ws]||{};
  const team=SD_MW.team[ws], mates=team.shift.map(s=>s[0]);
  const cnt={open:open.length, mine:open.filter(a=>a.who==='tyler').length, none:open.filter(a=>!a.who).length, snoozed:all.filter(a=>a.state==='snoozed').length, closed:all.filter(a=>a.state==='done'||a.state==='dismissed').length};
  const list=f==='open'?sdQOrder(open):f==='mine'?sdQOrder(open.filter(a=>a.who==='tyler')):f==='none'?sdQOrder(open.filter(a=>!a.who)):f==='snoozed'?all.filter(a=>a.state==='snoozed'):all.filter(a=>a.state==='done'||a.state==='dismissed');
  const groups=grp?[...new Set(list.map(a=>a.asset))].map(g=>[g,list.filter(a=>a.asset===g)]):[[null,list]];
  const S=all.find(a=>a.id===sel), Q=S&&(SD_Q_INFO[S.id]||{});
  const highNone=open.filter(a=>!a.who&&a.sev==='High').length;
  const cols='28px 76px minmax(0,1fr) 150px 110px 96px';
  const bulk=fn=>{ chk.forEach(id=>fn(all.find(a=>a.id===id))); setChk([]); sdEmit(); };
  const chip=(k,l)=><button key={k} className="chip" aria-pressed={f===k} onClick={()=>{ setF(k); setChk([]); }} style={f===k?{background:'var(--accent-subtle)',color:'var(--accent)',borderColor:'var(--accent)'}:null}>{l} <span className="muted" style={{marginLeft:4}}>{cnt[k]}</span></button>;
  return <div style={{display:'flex',gap:'var(--space-4)',alignItems:'flex-start'}}>
    <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
      <section className="card" aria-label="From the last shift" style={{padding:'var(--space-3) var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}><Icon name="swap-horizontal" size={16}/><b style={{flex:1}}>From the last shift</b>
          {team.shift.map(([p,s])=><span key={p} title={PEOPLE[p].name+' · '+s} style={{display:'flex',alignItems:'center',gap:4,fontSize:'var(--text-xs)'}} className="muted"><Avatar id={p} size={18}/>{PEOPLE[p].name.split(' ')[0]}: {s}</span>)}</div>
        {team.notes.slice(0,2).map((n,i)=><div key={i} style={{fontSize:'var(--text-sm)'}}><span className="muted">{PEOPLE[n.who].name} · {n.when}: </span>{n.text}</div>)}
        <div style={{display:'flex',gap:'var(--space-2)'}}><input aria-label="Handover note" value={note} onChange={e=>setNote(e.target.value)} placeholder="Leave a note for the next shift…" style={{...sdSel,flex:1,height:32,padding:'0 var(--space-2)'}}/>
          <button className="btn btn-ghost" disabled={!note.trim()} onClick={()=>{ team.notes.unshift({who:'tyler', when:'Just now', text:note.trim()}); setNote(''); sdEmit(); }}>Add note</button></div>
      </section>
      <section className="card" style={{padding:0,overflow:'hidden'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3) var(--space-4)',flexWrap:'wrap',borderBottom:'1px solid var(--border)'}}>
          {chip('open','Open')}{chip('mine','Mine')}{chip('none','Unassigned')}{chip('snoozed','Snoozed')}{chip('closed','Closed')}
          <span style={{flex:1}}></span>
          {highNone>0 && f==='open' && <span style={{fontSize:'var(--text-sm)',color:'#B91C1C',fontWeight:600}}>{highNone} high, nobody on {highNone>1?'them':'it'}</span>}
          <label className="muted" style={{display:'flex',gap:4,alignItems:'center',fontSize:'var(--text-sm)'}}><input type="checkbox" checked={grp} onChange={()=>setGrp(g=>!g)}/>Group by {ws==='travel'?'person':ws==='finmon'?'account':'asset'}</label>
        </div>
        {chk.length>0 && <div role="toolbar" aria-label="Selected alerts" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-4)',background:'var(--accent-subtle)',fontSize:'var(--text-sm)'}}>
          <b>{chk.length} selected</b><span style={{flex:1}}></span>
          <button className="btn btn-ghost" onClick={()=>bulk(a=>{ a.who='tyler'; })}>Assign to me</button>
          <button className="btn btn-ghost" onClick={()=>bulk(a=>{ a.state='snoozed'; })}>Snooze</button>
          <select aria-label="Dismiss selected" defaultValue="" style={{...sdSel,width:148}} onChange={e=>{ const r=e.target.value; if(r) bulk(a=>{ a.state='dismissed'; a.isNew=false; a.outcome='Dismissed · '+r.toLowerCase(); }); }}><option value="">Dismiss…</option>{DIS.map(x=><option key={x}>{x}</option>)}</select></div>}
        <div role="row" style={{display:'grid',gridTemplateColumns:cols,gap:'var(--space-3)',padding:'var(--space-2) var(--space-4)',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',borderBottom:'1px solid var(--border)'}}>
          <span></span><span>Severity</span><span>Alert</span><span>{ws==='travel'?'Person':ws==='finmon'?'Account':'Asset'}</span><span>Assigned</span><span>Status</span></div>
        {groups.map(([g,l])=><React.Fragment key={g||'all'}>
          {g && <div className="eyebrow" style={{padding:'var(--space-2) var(--space-4)',background:'var(--background)'}}>{g} · {l.length}</div>}
          {l.map(a=><div key={a.id} role="row" aria-selected={sel===a.id} onClick={()=>setSel(a.id)} onDoubleClick={()=>onWork(a)}
            style={{display:'grid',gridTemplateColumns:cols,gap:'var(--space-3)',alignItems:'center',padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)',cursor:'pointer',background:sel===a.id?'var(--accent-subtle)':work===a.id?'#F8FAFF':'#fff'}}>
            <input type="checkbox" aria-label={'Select '+a.title} checked={chk.includes(a.id)} onClick={e=>e.stopPropagation()} onChange={()=>setChk(c=>c.includes(a.id)?c.filter(x=>x!==a.id):[...c,a.id])}/>
            <span><SdSev s={a.sev}/></span>
            <button style={{...btnLink,textAlign:'left',minWidth:0}} onClick={e=>{ e.stopPropagation(); setSel(a.id); }}><span style={{display:'block',color:'var(--foreground)',fontWeight:a.isNew?600:400,fontSize:'var(--text-sm)'}}>{a.title}</span>
              <span className="muted" style={{fontSize:'var(--text-xs)'}}>{a.when} · {a.rule}{a.outcome?' · '+a.outcome:''}</span></button>
            <span style={{fontSize:'var(--text-sm)'}}>{a.asset}</span>
            <span style={{display:'flex',alignItems:'center',gap:6,fontSize:'var(--text-sm)'}}>{a.who?<React.Fragment><Avatar id={a.who} size={20}/>{PEOPLE[a.who].name.split(' ')[0]}</React.Fragment>:<span className="muted">Nobody</span>}</span>
            <span><SdQStatus a={a}/></span>
          </div>)}
        </React.Fragment>)}
        {!list.length && <div className="muted" style={{padding:'var(--space-5) var(--space-4)',fontSize:'var(--text-sm)'}}>{f==='mine'?'Nothing assigned to you. Pick one from Open.':'Nothing here.'}</div>}
      </section>
      <section className="card" style={{padding:0,overflow:'hidden'}} aria-label="Alert rules">
        <div style={{display:'flex',alignItems:'center',padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)'}}><b style={{flex:1}}>Alert rules</b><span className="muted" style={{fontSize:'var(--text-xs)',marginRight:'var(--space-3)'}}>Last 30 days. Dismissals with a reason count against a rule.</span>
          <button className="btn btn-ghost" onClick={()=>onRule(null)}><Icon name="plus" size={14}/>New rule</button></div>
        {SD_MW.rules[ws].map(r=>{ const h=H[r[0]]||[0,0], noisy=h[0]>=4&&h[1]/h[0]>=.5;
          return <div key={r[0]} style={{display:'grid',gridTemplateColumns:'28px minmax(0,1fr) 80px 160px 64px',gap:'var(--space-3)',alignItems:'center',padding:'var(--space-2) var(--space-4)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
            <input type="checkbox" aria-label={'Rule on: '+r[0]} checked={r[1]} onChange={()=>{ r[1]=!r[1]; sdEmit(); }}/>
            <span style={{opacity:r[1]?1:.5}}>{r[0]}</span>
            <span className="muted">{h[0]?h[0]+' fired':r[1]?'New':'Off'}</span>
            <span>{h[1]?<span style={{color:noisy?'var(--warning-foreground)':'var(--secondary-foreground)',fontWeight:noisy?600:400}}>{h[1]} dismissed{noisy?' · noisy':''}</span>:<span className="muted">None dismissed</span>}</span>
            <button className="btn btn-ghost" onClick={()=>onRule(all.find(a=>a.rule===r[0])||{rule:r[0], asset:null})}>Tune</button></div>; })}
      </section>
    </div>
    <aside className="card" aria-label={S?'Alert preview':'How to use this workspace'} style={{width:360,flex:'none',padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-3)',position:'sticky',top:'var(--space-4)'}}>
      {!S ? <React.Fragment>
        <b style={{fontSize:'var(--text-md)'}}>How this workspace works</b>
        {[['1','Pick an alert','Highest severity first. Assign it to yourself or a teammate.'],['2','Work it','Start working opens the right tool: '+SD_Q_STEPS[ws]+'. A bar at the top keeps the alert in view.'],['3','Close it','Write an assessment, add it to an investigation or dismiss it with a reason. Then take the next one.']].map(([n,t,d])=>
          <div key={n} style={{display:'flex',gap:'var(--space-3)'}}><span style={{width:24,height:24,borderRadius:12,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,flex:'none',fontSize:'var(--text-sm)'}}>{n}</span><span style={{fontSize:'var(--text-sm)'}}><b>{t}</b><br/><span className="muted">{d}</span></span></div>)}
        <div className="muted" style={{fontSize:'var(--text-xs)'}}>The other tabs are the tools. You can open them any time to look around without an alert.</div>
        {open.length>0 && <button className="btn btn-primary" onClick={()=>onWork(sdQOrder(open.filter(a=>a.who==='tyler'||!a.who))[0]||sdQOrder(open)[0])}>Start with the top alert</button>}
      </React.Fragment> : <React.Fragment>
        <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center'}}><SdSev s={S.sev}/><SdQStatus a={S}/><span style={{flex:1}}></span><button className="btn btn-ghost btn-icon" aria-label="Close preview" onClick={()=>setSel(null)}><Icon name="x" size={14}/></button></div>
        <b style={{fontSize:'var(--text-md)'}}>{S.title}</b>
        <span className="muted" style={{fontSize:'var(--text-sm)'}}>{S.asset} · {S.when}</span>
        {S.outcome && <div style={{fontSize:'var(--text-sm)',padding:'var(--space-2)',borderRadius:8,background:'var(--background)'}}><b>{S.state==='done'?'Closed':'Dismissed'}</b> by {PEOPLE[S.who||'tyler'].name}: {S.outcome}</div>}
        {Q.why && <div><div className="eyebrow">Why it fired</div><div style={{fontSize:'var(--text-sm)'}}>{Q.why} <span className="muted">Rule: {S.rule}</span></div></div>}
        {Q.ctx && <div><div className="eyebrow">Already known</div>{Q.ctx.map(c=><div key={c} style={{fontSize:'var(--text-sm)',display:'flex',gap:6}}><Icon name="chevron-right" size={14} style={{marginTop:3,color:'var(--muted-foreground)'}}/>{c}</div>)}</div>}
        {Q.next && <div style={{fontSize:'var(--text-sm)',padding:'var(--space-2) var(--space-2-5)',borderRadius:8,background:'var(--accent-subtle)',color:'var(--accent)'}}><b>Suggested first step: </b>{Q.next}</div>}
        {S.state!=='done'&&S.state!=='dismissed' ? <React.Fragment>
          <button className="btn btn-primary" onClick={()=>onWork(S)}>{work===S.id?'Back to working on it':'Start working'}<Icon name="arrow_right" size={14}/></button>
          <div style={{display:'flex',gap:'var(--space-2)',flexWrap:'wrap',alignItems:'center'}}>
            <select aria-label="Assign alert" value={S.who||''} onChange={e=>{ S.who=e.target.value||null; sdEmit(); }} style={sdSel}><option value="">Nobody</option>{mates.map(p=><option key={p} value={p}>{PEOPLE[p].name}</option>)}</select>
            <button className="btn btn-ghost" onClick={()=>{ S.state=S.state==='snoozed'?null:'snoozed'; sdEmit(); window.__flash&&window.__flash(S.state?'Snoozed until tomorrow':'Back in the queue'); }}>{S.state==='snoozed'?'Unsnooze':'Snooze'}</button>
            <select aria-label="Dismiss alert" defaultValue="" style={{...sdSel,width:148}} onChange={e=>{ const r=e.target.value; if(!r) return; S.state='dismissed'; S.isNew=false; S.outcome='Dismissed · '+r.toLowerCase(); setSel(null); sdEmit(); window.__flash&&window.__flash('Dismissed · counted against “'+S.rule+'”'); }}><option value="">Dismiss…</option>{DIS.map(x=><option key={x}>{x}</option>)}</select>
          </div></React.Fragment>
          : <button className="btn btn-ghost" style={{alignSelf:'flex-start'}} onClick={()=>{ S.state=null; S.outcome=null; sdEmit(); }}>Reopen</button>}
      </React.Fragment>}
    </aside>
  </div>;
}

// ======================= WORKING ON AN ALERT =======================
function SdQWorkBar({ws, a, onQueue, onNext, onClose, onAssess, nextUp}){
  const Q=SD_Q_INFO[a.id]||{};
  return <div role="status" aria-label="Working on" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2-5) var(--space-5)',background:'var(--accent-subtle)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)',flexWrap:'wrap'}}>
    <button className="btn btn-ghost" onClick={onQueue}><Icon name="chevron-left" size={14}/>Queue</button>
    <SdSev s={a.sev}/>
    <span style={{flex:1,minWidth:260}}><b>{a.title}</b>{Q.next && <span className="muted"> · Next step: {Q.next}</span>}</span>
    <span className="eyebrow" style={{marginRight:2}}>Close it</span>
    <button className="btn btn-secondary" onClick={onAssess}>Write assessment</button>
    <select aria-label="Mark done" defaultValue="" style={{...sdSel,width:148}} onChange={e=>{ const r=e.target.value; if(r) onClose('done', r); }}><option value="">Done because…</option>{SD_Q_DONE.map(x=><option key={x}>{x}</option>)}</select>
    <select aria-label="Dismiss alert" defaultValue="" style={{...sdSel,width:148}} onChange={e=>{ const r=e.target.value; if(r) onClose('dismissed', r); }}><option value="">Dismiss…</option>{SD_Q_DISMISS[ws].map(x=><option key={x}>{x}</option>)}</select>
    {nextUp && <button className="btn btn-ghost" onClick={onNext} title={'Next: '+nextUp.title}>Skip to next<Icon name="chevron-right" size={14}/></button>}
  </div>;
}

// ======================= VIEWS MENU =======================
function SdQViewsMenu({ws, apply, cur}){
  useSdTick();
  const [open,setOpen]=React.useState(false);
  return <div style={{position:'relative',marginLeft:'auto'}}>
    <button className="btn btn-ghost" aria-expanded={open} onClick={()=>setOpen(o=>!o)}><Icon name="bookmark-outline" size={14}/>Views<Icon name="chevron-down" size={14}/></button>
    {open && <React.Fragment><div onClick={()=>setOpen(false)} style={{position:'fixed',inset:0,zIndex:40}}></div>
      <div role="menu" className="card" style={{position:'absolute',right:0,top:'calc(100% + 4px)',zIndex:41,width:280,padding:'var(--space-2)',display:'flex',flexDirection:'column',gap:2,boxShadow:'0 8px 24px rgba(15,23,42,.14)'}}>
        <div className="eyebrow" style={{padding:'var(--space-1) var(--space-2)'}}>Saved views</div>
        {SD_MW.views[ws].map(v=><button key={v.name} role="menuitem" onClick={()=>{ apply(v.go); setOpen(false); }} style={{...btnLink,textAlign:'left',padding:'var(--space-1-5) var(--space-2)',borderRadius:6,color:'var(--foreground)',fontSize:'var(--text-sm)'}}>{v.name}</button>)}
        <button role="menuitem" onClick={()=>{ const n=SD_MW.views[ws].filter(v=>/^My view/.test(v.name)).length+1; SD_MW.views[ws].push({name:'My view '+n, go:{...cur}}); sdEmit(); setOpen(false); window.__flash&&window.__flash('Saved as “My view '+n+'”'); }} style={{...btnLink,textAlign:'left',padding:'var(--space-1-5) var(--space-2)',fontSize:'var(--text-sm)',display:'flex',gap:6,alignItems:'center'}}><Icon name="plus" size={14}/>Save current view</button>
        <div className="eyebrow" style={{padding:'var(--space-2) var(--space-2) var(--space-1)',borderTop:'1px solid var(--border)',marginTop:'var(--space-1)'}}>Show tabs</div>
        {SD_MW.tabs[ws].map(([id,l])=><label key={id} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)',padding:'2px var(--space-2)'}}><input type="checkbox" checked={!SD_MW.hidden[ws].includes(id)} onChange={()=>{ const h=SD_MW.hidden[ws]; const i=h.indexOf(id); i>=0?h.splice(i,1):h.push(id); sdEmit(); }}/>{l}</label>)}
      </div></React.Fragment>}
  </div>;
}

// ======================= THE SHELL: header, Queue + tools, working-on bar =======================
// The parent owns which tool tab is open (tab, setTab) and how a saved view or an alert is applied (apply).
// children is a function: ({assess}) => the open tool's content.
function SdQueueShell({ws, setPage, tab, setTab, tools, apply, cur, action, above, subject, children}){
  useSdTick();
  const [sel,setSel]=React.useState(()=>{ const id=window.__sdAlertFocus; window.__sdAlertFocus=null; return id||null; });
  const [work,setWork]=React.useState(null);
  const [rule,setRule]=React.useState(undefined);
  const [assess,setAssess]=React.useState(null);
  const subj=subject||(a=>sdQSubject(ws,a));
  const go=g=>{ apply(g); window.scrollTo({top:0}); };
  const W=SD_MW.alerts[ws].find(a=>a.id===work);
  const nextAfter=a=>sdQOrder(sdQOpen(ws).filter(x=>x.id!==(a&&a.id)&&(x.who==='tyler'||!x.who)))[0]||null;
  const onWork=a=>{ if(!a) return; a.state='progress'; if(!a.who) a.who='tyler'; a.isNew=false; setWork(a.id); setSel(a.id); sdEmit(); go(a.go||{tab:tools[0][0]}); };
  const close=(state,why)=>{ const a=W; if(!a) return; a.state=state; a.outcome=(state==='dismissed'?'Dismissed · ':'')+why; const nx=nextAfter(a); setWork(null); setSel(nx&&nx.id); setTab('queue'); sdEmit(); window.scrollTo({top:0});
    window.__flash&&window.__flash((state==='done'?'Closed':'Dismissed')+(nx?' · next up: '+nx.title:' · your queue is clear')); };
  const n=sdQOpen(ws).length, onShift=SD_MW.team[ws].shift[0][0];
  const shown=[['queue','Queue','inbox-outline',n?String(n):null],...sdTabsFor(ws,'workspace',tools)];
  return <div>
    <PageHeader title={SD_MW.name[ws]} setPage={setPage} wide crumbs={[{label:'Workspaces',page:'workspaces'},{label:SD_MW.name[ws]}]}
      action={<React.Fragment><span className="muted" style={{fontSize:'var(--text-sm)',display:'flex',alignItems:'center',gap:6}}><Avatar id={onShift} size={20}/>{PEOPLE[onShift].name} on shift</span>
        {tab!=='queue' && action}
        <button className="btn btn-secondary" onClick={()=>setRule(null)}><Icon name="bell-plus-outline" size={14}/>New rule</button></React.Fragment>}/>
    {tab!=='queue' && above}
    <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45,display:'flex',alignItems:'center'}}>
      <SegControl variant="underline" tabs label={SD_MW.name[ws]} value={tab} onChange={t=>{ setTab(t); window.scrollTo({top:0}); }} options={shown}/>
      {tab!=='queue' && <SdQViewsMenu ws={ws} apply={go} cur={cur}/>}
    </div>
    {W && tab!=='queue' && <SdQWorkBar ws={ws} a={W} nextUp={nextAfter(W)} onQueue={()=>{ setSel(W.id); setTab('queue'); }} onNext={()=>onWork(nextAfter(W))} onClose={close} onAssess={()=>setAssess(subj(W))}/>}
    {W && tab==='queue' && <div role="status" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-5)',background:'var(--accent-subtle)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
      <span style={{flex:1}}>You’re working on <b>{W.title}</b></span><button className="btn btn-ghost" onClick={()=>go(W.go)}>Resume<Icon name="arrow_right" size={14}/></button></div>}
    <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
      {tab==='queue' ? <SdWsQueue ws={ws} sel={sel} setSel={setSel} onWork={onWork} onRule={a=>setRule(a)} work={work}/> : children({assess:setAssess})}
    </div>
    {rule!==undefined && <SdRuleDialog ws={ws} from={rule} onClose={()=>setRule(undefined)}/>}
    {assess && <SdTelAssessDialog subj={assess} onClose={()=>setAssess(null)} onSent={to=>{ if(W) close('done','Assessment sent to '+to); }}/>}
  </div>;
}

// ======================= TELEMETRY =======================
function SdTelWorkspace8({setPage}){
  useSdTick();
  const [tab,setTab]=React.useState('queue');
  const apply=g=>{ if(g.ep) SD_TEL.ep=g.ep; if(g.sel) SD_T8.sel=g.sel; g.tab&&setTab(g.tab); sdEmit(); };
  const n=l=>l?String(l):null;
  const tools=[['map','Map & playback'],['timeline','Timeline'],['areas','Areas',null,n(SD_T8.areas.length)],['meet','Meetings',null,n(SD_T8.meetings.filter(m=>!SD_T8.labels[m.id]).length)],['anom','Anomalies',null,n(SD_TEL_ANOM.filter(a=>a.tone!=='muted'&&!SD_T8.labels[a.id]).length)],['pol','Pattern of life'],['fusion','Fusion',null,n(SD_TEL_FUSION.filter(u=>!SD_TEL.fusion[u.id]).length)],['src','Sources & quality']];
  return <SdQueueShell ws="telemetry" setPage={setPage} tab={tab} setTab={setTab} tools={tools} apply={apply} cur={{tab, ep:SD_TEL.ep}} subject={sdT8Subject}>
    {({assess})=><React.Fragment>
      {tab==='map' && <SdTelPlayback key={SD_TEL.ep||'flight'}/>}
      {tab==='timeline' && <SdTelTimeline key={SD_T8.sel||'x'}/>}
      {tab==='areas' && <SdTelAreas/>}
      {tab==='meet' && <SdTelMeetings onAssess={assess}/>}
      {tab==='anom' && <SdTelAnoms8 onAssess={assess}/>}
      {tab==='pol' && <SdTelPattern/>}
      {tab==='fusion' && <SdTelFusion/>}
      {tab==='src' && <SdTelSources/>}
    </React.Fragment>}
  </SdQueueShell>;
}

Object.assign(window, { SD_T8, SD_Q_INFO, SdQueueShell, SdWsQueue, SdQWorkBar, SdQViewsMenu, SdTelWorkspace8, SdTelTimeline, SdTelAreas, SdTelMeetings, SdTelAnoms8, SdTelDecide, SdRuleDialog, SdTelAssessDialog });
