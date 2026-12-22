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
  ev:['AIS track, KYRENIA STAR','Satellite radar contact S-0515-02','Wire instructions email, 14 May 21:51','€240,000 transfer, 15 May 09:12']};
function sdT8Subject(x){
  if(x && (x.asset==='KYRENIA STAR' || x.a==='KYRENIA STAR' || x.track==='TK4') && !/MARIA K|entered/.test((x.b||'')+(x.title||''))) return SD_T8_KYR;
  if(x && x.b) return {title:x.a+' and '+x.b+' at '+x.where, when:sdWhen(x.t), text:x.a+' and '+x.b+' were '+x.dist.toLowerCase()+' apart at '+x.where+' for '+x.dur+', from '+sdWhen(x.t)+'. '+x.why.join('. ')+'.', ev:['Track, '+x.a, x.bsrc]};
  return {title:x.title, when:x.when||'', text:x.title+(x.when?' ('+x.when+')':'')+'. '+(x.detail||''), ev:[x.rule||x.src||'Telemetry']};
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
function SdTelAssessDialog({subj, onClose}){
  const [to,setTo]=React.useState('REQ-2057');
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
        <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>Send to<select value={to} onChange={e=>setTo(e.target.value)} style={{...field,height:32}}>{['REQ-2057','REQ-2041'].map(r=><option key={r} value={r}>{r} · {PEOPLE[sdReq(r).owner].name}</option>)}</select></label>
      </div>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>It appears on the requirement under Kyrenia Marine Ltd, with its evidence, and stays linked to the tracks it rests on.</div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!ev.length||!text.trim()} onClick={()=>{ const r=sdReq(to); let a=r.assess.find(x=>x.ent==='kyrenia'); if(!a){ a={ent:'kyrenia', conf, access:'Assessed from telemetry.', ev:[], packet:null}; r.assess.push(a); } a.ev.push('Telemetry assessment · '+subj.title); a.conf=conf; sdEmit(); window.__flash&&window.__flash('Assessment sent to '+to+' · under Kyrenia Marine Ltd'); onClose(); }}>Send assessment</button></div>
    </div></Dialog>;
}

// ======================= TUNE =======================
const SD_T8_COND = {
  area:{label:'enters an area', opts:()=>SD_T8.areas.map(a=>a.name), n:v=>(SD_T8.areas.find(a=>a.name===v)||{entries:0}).entries*3},
  dark:{label:'goes dark for more than', opts:()=>['1 h','2 h','4 h','6 h'], n:v=>({'1 h':23,'2 h':9,'4 h':3,'6 h':1}[v])},
  meet:{label:'stops near another vessel within', opts:()=>['0.3 nm','0.5 nm','1 nm','2 nm'], n:v=>({'0.3 nm':1,'0.5 nm':2,'1 nm':7,'2 nm':19}[v])},
  pay:{label:'lands within this long of a payment to ••4471', opts:()=>['24 h','48 h','72 h'], n:v=>({'24 h':2,'48 h':4,'72 h':5}[v])},
};
const SD_T8_WHO = {'9H-VJX':1,'KYRENIA STAR':1,'Any Kyrenia-registered asset':2,'Any vessel in the area':12};
function sdT8RuleFrom(a){
  if(!a) return {who:'KYRENIA STAR', cond:'dark', val:'2 h'};
  const r=a.rule||'';
  if(/dark/.test(r)) return {who:a.asset, cond:'dark', val:'2 h'};
  if(/Meeting/.test(r)) return {who:a.asset, cond:'meet', val:'0.5 nm'};
  if(/Area/.test(r)) return {who:a.asset, cond:'area', val:r.replace('Area · ','')};
  if(/payments/.test(r)) return {who:a.asset, cond:'pay', val:'48 h'};
  return {who:a.asset||'9H-VJX', cond:'area', val:'Larnaca approach'};
}
function SdRuleDialog({from, onClose}){
  const init=sdT8RuleFrom(from);
  const [who,setWho]=React.useState(SD_T8_WHO[init.who]?init.who:'9H-VJX');
  const [cond,setCond]=React.useState(init.cond);
  const [val,setVal]=React.useState(init.val);
  const [notify,setNotify]=React.useState('Me and the telemetry team');
  const C=SD_T8_COND[cond], opts=C.opts(), v=opts.includes(val)?val:opts[0];
  const n=(C.n(v)||0)*SD_T8_WHO[who];
  const tone=n<=3?['Quiet','var(--success-foreground)']:n<=12?['Manageable','var(--accent)']:['Noisy: about '+Math.round(n/13)+' a week','var(--warning-foreground)'];
  const marks=Array.from({length:Math.min(n,90)},(_,k)=>(k*37+11)%90);
  const field={height:32,borderRadius:8,border:'1px solid var(--border-strong)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'};
  const name=who+' '+C.label.replace('this long',v).replace('more than','more than '+v).replace('within','within '+v).replace('an area',v);
  return <Dialog onClose={onClose} size={640} label={from?'Tune rule':'New alert rule'}>
    <div style={{padding:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>{from?'Tune “'+from.rule+'”':'New alert rule'}</h2>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap',fontSize:'var(--text-sm)'}}>
        <span>When</span><select aria-label="Asset" value={who} onChange={e=>setWho(e.target.value)} style={field}>{Object.keys(SD_T8_WHO).map(x=><option key={x}>{x}</option>)}</select>
        <select aria-label="Condition" value={cond} onChange={e=>{ setCond(e.target.value); setVal(SD_T8_COND[e.target.value].opts()[0]); }} style={field}>{Object.entries(SD_T8_COND).map(([k,c])=><option key={k} value={k}>{c.label}</option>)}</select>
        <select aria-label="Threshold" value={v} onChange={e=>setVal(e.target.value)} style={field}>{opts.map(o=><option key={o}>{o}</option>)}</select>
      </div>
      <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>Tell<select value={notify} onChange={e=>setNotify(e.target.value)} style={field}>{['Me','Me and the telemetry team','Me and the requirement owner'].map(x=><option key={x}>{x}</option>)}</select></label>
      <div className="card" style={{padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2)',background:'var(--background)'}}>
        <div style={{display:'flex',alignItems:'baseline',gap:'var(--space-2)'}}><b style={{fontSize:'var(--text-md)'}}>Would have fired {n} time{n===1?'':'s'}</b><span className="muted" style={{fontSize:'var(--text-sm)'}}>in the last 90 days</span><span style={{flex:1}}></span><b style={{color:tone[1],fontSize:'var(--text-sm)'}}>{tone[0]}</b></div>
        <svg viewBox="0 0 450 28" style={{width:'100%',display:'block'}} role="img" aria-label={'Backtest: '+n+' alerts in 90 days'}>
          <line x1="0" x2="450" y1="20" y2="20" stroke="var(--border-strong)"/>
          {[0,30,60,89].map(d=><line key={d} x1={d*5+2} x2={d*5+2} y1="17" y2="23" stroke="var(--border-strong)"/>)}
          {marks.map((d,i)=><rect key={i} x={d*5} y={6} width={4} height={12} rx={1} fill="var(--accent)"/>)}
        </svg>
        <div className="muted" style={{fontSize:'var(--text-xs)',display:'flex',justifyContent:'space-between'}}><span>8 Mar</span><span>7 Apr</span><span>7 May</span><span>Today</span></div>
        {cond==='meet'&&v!=='2 nm' && <div style={{fontSize:'var(--text-xs)'}}>Includes the 15 May meeting south of Limassol{SD_T8.labels.MT1?', which you labelled “'+SD_T8.labels.MT1.label+'”':''}.</div>}
        {cond==='dark'&&v!=='1 h' && <div style={{fontSize:'var(--text-xs)'}}>Includes KYRENIA STAR’s 6 h 10 min gap on 14–15 May.</div>}
      </div>
      <div className="muted" style={{fontSize:'var(--text-xs)'}}>Alerts you dismiss with a reason are counted against the rule, so you can see which rules are noisy.</div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:'var(--space-2)'}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={()=>{ if(!from) SD_MW.rules.telemetry.push([name,true]); sdEmit(); window.__flash&&window.__flash((from?'Rule updated':'Rule saved')+' · about '+n+' alert'+(n===1?'':'s')+' a quarter'); onClose(); }}>{from?'Update rule':'Save rule'}</button></div>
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

// ======================= THE WORKSPACE =======================
function SdTelWorkspace8({setPage}){
  useSdTick();
  const [tab,setTab]=React.useState('map');
  const [rule,setRule]=React.useState(undefined);
  const [assess,setAssess]=React.useState(null);
  const apply=g=>{ if(g.ep) SD_TEL.ep=g.ep; if(g.sel) SD_T8.sel=g.sel; g.tab&&setTab(g.tab); sdEmit(); };
  const n=(l)=>l?String(l):null;
  const opts=[['map','Map & playback'],['timeline','Timeline'],['areas','Areas',null,n(SD_T8.areas.length)],['meet','Meetings',null,n(SD_T8.meetings.filter(m=>!SD_T8.labels[m.id]).length)],['anom','Anomalies',null,n(SD_TEL_ANOM.filter(a=>a.tone!=='muted'&&!SD_T8.labels[a.id]).length)],['pol','Pattern of life'],['fusion','Fusion',null,n(SD_TEL_FUSION.filter(u=>!SD_TEL.fusion[u.id]).length)],['src','Sources & quality']];
  return <div>
    <PageHeader title="Telemetry" setPage={setPage} wide crumbs={[{label:'Workspaces',page:'workspaces'},{label:'Telemetry'}]}
      action={<React.Fragment><span className="muted" style={{fontSize:'var(--text-sm)',display:'flex',alignItems:'center',gap:6}}><Avatar id="maya" size={20}/>Maya O. on shift</span>
        <button className="btn btn-secondary" onClick={()=>setRule(null)}><Icon name="bell-plus-outline" size={14}/>New rule</button></React.Fragment>}/>
    <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
      <SegControl variant="underline" tabs label="Telemetry" value={tab} onChange={setTab} options={sdTabsFor('telemetry','workspace',opts)}/>
    </div>
    <SdMonitorFrame ws="telemetry" mode="workspace" cur={{tab, ep:SD_TEL.ep}} apply={apply} onNewRule={a=>setRule(a)}
      extra={fa=><React.Fragment><button className="btn btn-secondary" onClick={()=>setAssess(sdT8Subject(fa))}>Write assessment</button>
        <button className="btn btn-secondary" onClick={()=>sdStartDraft({name:'Draft · '+fa.title, item:{kind:'track', title:fa.title+' · '+fa.when, source:'Alert · '+fa.rule, t:null, preview:'From the Telemetry workspace.'}})}><Icon name="plus" size={14}/>Start a draft</button></React.Fragment>}>
      <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {tab==='map' && <SdTelPlayback key={SD_TEL.ep||'flight'}/>}
        {tab==='timeline' && <SdTelTimeline key={SD_T8.sel||'x'}/>}
        {tab==='areas' && <SdTelAreas/>}
        {tab==='meet' && <SdTelMeetings onAssess={setAssess}/>}
        {tab==='anom' && <SdTelAnoms8 onAssess={setAssess}/>}
        {tab==='pol' && <SdTelPattern/>}
        {tab==='fusion' && <SdTelFusion/>}
        {tab==='src' && <SdTelSources/>}
      </div>
    </SdMonitorFrame>
    {rule!==undefined && <SdRuleDialog from={rule} onClose={()=>setRule(undefined)}/>}
    {assess && <SdTelAssessDialog subj={assess} onClose={()=>setAssess(null)}/>}
  </div>;
}

Object.assign(window, { SD_T8, SdTelWorkspace8, SdTelTimeline, SdTelAreas, SdTelMeetings, SdTelAnoms8, SdTelDecide, SdRuleDialog, SdTelAssessDialog });
