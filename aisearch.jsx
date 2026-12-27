// aisearch.jsx — AI answers (D-171): one conversation page for every AI search (the home page question box and AI Mode in Content Explorer).
// Left: the thread. Each answer has a title, cited text and figures (charts, map, timeline, connections, tables). Right: references, or one source open to read.
// The answers themselves come from answers_data.jsx, the sources from sources_data.jsx.

const AN = {turns:[], past:[], ref:null, doc:null, cite:null};   // the open conversation; it survives leaving the page
let AN_N = 0;
const anTurn = id=>AN.turns.find(t=>t.id===id);
const AN_STEPS = ['Working out what you’re asking','Searching 1,755 files and 5 datasets','Reading the closest sources','Writing the answer'];
const anBlocks = t=>[...(t.a?t.a.blocks.filter(b=>!(t.depth==='quick'&&b.x)):[]), ...t.extra.filter(x=>x.b).map(x=>x.b)];

// an answer goes through: work (steps, then blocks one by one) → ready. Or: none (nothing found), failed, stopped.
function anRun(t){
  clearTimeout(t.timer); t.state='work';
  const ms=simLatency();
  const next=()=>{ if(t.state!=='work') return;
    if(t.step<AN_STEPS.length){ t.step++;
      if(t.step===3 && window.__failNextAnswer){ window.__failNextAnswer=false; t.state='failed'; sdEmit(); return; }
      if(t.step===AN_STEPS.length){ t.a=anAnswer(t.q, t.prev); if(!t.a){ t.state='none'; sdEmit(); return; } }
      sdEmit(); t.timer=setTimeout(next, ms*.55); return; }
    if(t.shown<anBlocks(t).length){ t.shown++; if(t.shown===anBlocks(t).length) t.state='ready'; sdEmit(); t.timer=setTimeout(next, ms*.3); } };
  if(!ms){ while(t.state==='work' && (t.step<AN_STEPS.length || t.shown<anBlocks(t).length)){ const a=t.step, b=t.shown; next(); clearTimeout(t.timer); if(a===t.step&&b===t.shown) break; } return; }
  sdEmit(); t.timer=setTimeout(next, ms*.45);
}
function anAsk(q, {fresh, depth}={}){
  q=(q||'').trim(); if(!q) return;
  if(fresh) anNew();
  const last=[...AN.turns].reverse().find(t=>t.a);
  const t={id:'an'+(++AN_N), q, depth:depth||AN.depth||'full', step:0, shown:0, extra:[], prev:last?last.a:null, fb:null};
  AN.turns=[...AN.turns, t]; AN.ref=t.id; AN.doc=null; AN.cite=null; anRun(t);
}
function anNew(){ AN.turns.forEach(t=>{ if(t.state==='work'){ clearTimeout(t.timer); t.state='stopped'; } }); if(AN.turns.length) AN.past=[AN.turns, ...AN.past.filter(p=>p!==AN.turns)].slice(0,8); AN.turns=[]; AN.ref=null; AN.doc=null; sdEmit(); }
function anOpenPast(p){ const cur=AN.turns; AN.past=[...(cur.length?[cur]:[]), ...AN.past.filter(x=>x!==p)]; AN.turns=p; AN.ref=p[p.length-1].id; AN.doc=null; sdEmit(); }
function anAddFigure(t, k){ if(t.extra.some(x=>x.k===k)) return; const x={k}; t.extra=[...t.extra, x]; sdEmit(); setTimeout(()=>{ x.b=k==='details'?anDetails(t):t.a.extra[k](); if(t.shown<anBlocks(t).length) t.shown=anBlocks(t).length; sdEmit(); }, simLatency()); }
const anListCell = l=>l&&l.length ? l.join(', ') : '—';
function anDetails(t){ const ids=(t.pick&&t.pick.length?t.pick:anRefs(t.a, t.a.blocks).map(r=>r.id)).filter(d=>{ const D=anDoc(d); return !D.restricted&&!D.fail; });
  return {k:'table', title:'Key details from '+ids.length+(ids.length===1?' source':' sources'), src:ids, cols:['Source','Key takeaway','People and organizations','Amounts'], rows:ids.map(d=>{ const D=anDoc(d); return [{c:d,i:0}, D.take, anListCell([...(D.people||[]),...(D.orgs||[])]), anListCell(D.amounts)]; })}; }
window.__canAsk = ()=>sdInvGlobal() || labActive('ai_search_mode');

// ---------- citations ----------
const AnCtx = React.createContext(null);   // {t, refs, openDoc}
function AnCite({d, i=0}){
  const {refs, openDoc, focusRef}=React.useContext(AnCtx), D=anDoc(d), n=refs.findIndex(r=>r.id===d)+1; if(!D) return null;
  return (
    <Popover label={'Source: '+D.title} width={340} align="start" closeOnScroll trigger={({props})=>
      <button {...props} type="button" className="an-cite" aria-label={'Source '+n+': '+D.title} onClick={()=>{ props.onClick(); focusRef(d); }}><Icon name={D.restricted?'lock':AN_ICON[D.kind]} size={12}/>{D.short}<span className="an-cite__n tnum">{n}</span></button>}>
      {close=>(<div className="an-pop">
        <b>{D.title}</b><span className="muted">{[AN_KIND[D.kind], D.date].filter(Boolean).join(' · ')}</span>
        {D.quotes && <blockquote>{D.quotes[i]||D.quotes[0]}</blockquote>}
        <button type="button" className="btn btn-secondary" onClick={()=>{ close(); openDoc(d, i); }}>Read in source</button>
      </div>)}
    </Popover>);
}
function AnParts({parts}){
  return parts.flat().map((x,i)=>{
    if(x==null) return null;
    if(typeof x==='string') return <React.Fragment key={i}>{x}</React.Fragment>;
    if(x.c) return <AnCite key={i} d={x.c} i={x.i}/>;
    if(x.b) return <b key={i}>{x.b}</b>;
    if(x.ent) return <button key={i} type="button" className="an-ent" title={'Ask about '+x.ent} onClick={()=>anAsk('Tell me more about '+x.ent)}>{x.ent}</button>;
    if(x.restricted) return <span key={i} className="an-lock"><Icon name="lock" size={12}/>{x.restricted}</span>;
    return null; });
}

// ---------- figures ----------
function AnFig({b, no, children, actions}){
  const [tab,setTab]=React.useState(false), {openDoc}=React.useContext(AnCtx), src=(b.src||[]).map(anDoc).filter(Boolean);
  return (
    <figure className="an-fig">
      <div className="an-fig__box">
        <div className="an-fig__h"><h3>{b.title}</h3>{b.table && <button type="button" className="btn btn-ghost btn-sm" aria-pressed={tab} onClick={()=>setTab(v=>!v)}><Icon name={tab?'chart':'columns'} size={13}/>{tab?'Show chart':'Show table'}</button>}{actions}</div>
        <div className="an-fig__b">{tab ? <AnTable cols={b.table.cols} rows={b.table.rows} num={b.table.num} scroll/> : children}</div>
        {b.note && <p className="an-fig__note"><b>How to read it</b> {b.note}</p>}
        {src.length>0 && <div className="an-fig__src">{src.map(D=><button key={D.id} type="button" onClick={()=>openDoc(D.id)}><Icon name={D.restricted?'lock':AN_ICON[D.kind]} size={12}/>{D.short}</button>)}</div>}
      </div>
      <figcaption>Figure {no}. {b.title}</figcaption>
    </figure>);
}
const AN_W=700, AN_H=210, AN_L=44, AN_B=24, AN_TOP=16;
function AnColumns({b}){
  const [hov,setHov]=React.useState(null), pw=AN_W-AN_L-8, ph=AN_H-AN_B-AN_TOP, X=x=>AN_L+x*pw, Y=v=>AN_TOP+ph-v/b.max*ph;
  const bw=b.thin?7:Math.min(24, pw/b.items.length-4), H=hov!=null&&b.items[hov];
  return (
    <div className="an-chart">
      {b.series.length>1 && <div className="an-legend">{b.series.map(s=><span key={s.label}><i style={{background:s.c}}></i>{s.label}</span>)}</div>}
      <div className="an-chart__p" onMouseLeave={()=>setHov(null)}>
        <svg viewBox={'0 0 '+AN_W+' '+AN_H} role="img" aria-label={b.title+'. '+b.note}>
          {b.ticks.map(t=><g key={t}><line x1={AN_L} x2={AN_W-8} y1={Y(t)} y2={Y(t)} stroke="var(--border)"/><text x={AN_L-8} y={Y(t)+4} textAnchor="end">{b.fmt(t)}</text></g>)}
          {b.xl.map((l,i)=><text key={i} x={X(l.x)} y={AN_H-6} textAnchor={b.thin?'start':'middle'}>{l.l}</text>)}
          {b.items.map((d,i)=>{ let base=0; const tot=d.v.reduce((s,x)=>s+x,0), last=d.v.reduce((m,x,j)=>x?j:m,0); return (
            <g key={i} opacity={hov==null||hov===i?1:.45}>
              {d.v.map((v,j)=>{ if(!v) return null; const y1=Y(base), y0=Y(base+v); base+=v; const h=Math.max(1,y1-y0-(j<last?2:0)), y=y1-h, x=X(d.x)-bw/2, r=j===last?Math.min(4,bw/2,h):0;
                return <path key={j} fill={b.series[j].c} d={`M${x} ${y+h}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+bw-r}Q${x+bw} ${y} ${x+bw} ${y+r}V${y+h}Z`}/>; })}
              {d.label && <text className="an-chart__l" x={X(d.x)-bw/2-6} y={Y(tot)+5} textAnchor="end">{d.label}</text>}
            </g>); })}
          {b.items.map((d,i)=><rect key={'h'+i} x={X(d.x)-Math.max(bw,12)/2-2} width={Math.max(bw,12)+4} y={AN_TOP} height={ph} fill="transparent" onMouseEnter={()=>setHov(i)}/>)}
        </svg>
        {H && <div className="an-tip" style={{left:Math.max(12,Math.min(88,X(H.x)/AN_W*100))+'%'}}><b>{H.tip}</b><span>{H.sub}</span></div>}
      </div>
    </div>);
}
function AnRank({b}){
  const max=b.max||Math.max(...b.rows.map(r=>r.v));
  return <ul className="an-rank">{b.rows.map(r=>{ const In=r.go?'button':'div'; return <li key={r.l}><In {...(r.go?{type:'button',onClick:r.go,title:'Open these records'}:{})} className="an-rank__r">
    <span className="an-rank__l"><b>{r.l}</b>{r.s!==r.l && <span>{r.s}</span>}</span><span className="an-rank__t" aria-hidden="true"><i style={{width:Math.max(1,r.v/max*100)+'%'}}></i></span>
    <span className="an-rank__v tnum">{b.max?r.m:<><b>{r.v.toLocaleString()}</b> {r.m}</>}</span></In></li>; })}</ul>;
}
function AnCell({v}){ return v&&v.c ? <AnCite d={v.c} i={v.i}/> : v&&v.conf ? <GxConf c={v.conf}/> : v; }
function AnTable({cols, rows, num=[], scroll}){
  return <div className={'an-tablewrap'+(scroll?' is-scroll':'')} tabIndex={0} role="region" aria-label="Table"><table className="an-table"><thead><tr>{cols.map((c,i)=><th key={c} scope="col" className={num.includes(i)?'is-num':undefined}>{c}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j} className={num.includes(j)?'is-num tnum':undefined}><AnCell v={v}/></td>)}</tr>)}</tbody></table></div>;
}
function AnVerdict({b}){
  const [open,setOpen]=React.useState(true), n=b.rows.reduce((s,r)=>s+r.docs.length,0);
  return (
    <div className="an-verdict">
      <p className="an-verdict__q">{b.question} <span className="attr tnum">{n} sources</span></p>
      <div className="an-verdict__bar" role="img" aria-label={b.rows.map(r=>r.label+': '+r.docs.length+' of '+n).join('. ')}>{b.rows.map(r=><span key={r.k} style={{flex:r.docs.length,background:r.tone}} title={r.label+': '+r.docs.length}></span>)}</div>
      <div className="an-tablewrap" tabIndex={0} role="region" aria-label="What each source says"><table className="an-table an-table--v"><thead><tr><th scope="col">Result</th>{open && <><th scope="col">Newest</th><th scope="col">Kind of source</th><th scope="col">About him</th></>}</tr></thead>
        <tbody>{b.rows.map(r=><tr key={r.k}><td><span className="an-verdict__l"><i style={{background:r.tone}}></i><b>{r.label}</b><span className="muted tnum">{r.docs.length} of {n}</span></span>
          {open && <><p>{r.text}</p><span className="an-verdict__c">{r.docs.map(d=><AnCite key={d} d={d}/>)}</span></>}</td>{open && <><td>{r.when}</td><td>{r.kind}</td><td>{r.by}</td></>}</tr>)}</tbody></table></div>
      <button type="button" className="btn btn-secondary btn-sm an-verdict__t" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?'Close details':'Show details'}<Icon name={open?'chevron_up':'chevron_down'} size={13}/></button>
    </div>);
}
function AnTime({b}){
  return <ol className="an-time">{b.days.map(d=><li key={d.day}><span className="an-time__d">{d.day}</span><ul>{d.items.map((x,i)=><li key={i} className={x.key?'is-key':undefined}><span className="an-time__i"><Icon name={x.icon} size={13}/></span><span className="an-time__w tnum">{x.w}</span><span className="an-time__x">{x.text} <AnCite d={x.d} i={x.i}/></span></li>)}</ul></li>)}</ol>;
}
// a hand-drawn outline of the Mediterranean, good enough to place a city on
const AN_LAND = [
  [[-5.6,36],[-4.4,36.7],[-2.2,36.7],[-.7,37.6],[.2,38.7],[-.3,39.5],[.9,41],[3.2,41.9],[3.1,43.1],[4.8,43.4],[6.6,43.1],[7.5,43.8],[8.8,44.4],[10.2,43.9],[10.5,42.9],[12.2,41.7],[13.7,41.2],[15,40.2],[15.8,39.9],[16.1,38.7],[15.7,37.9],[16.6,38.4],[17.1,39],[16.6,39.7],[17,40.5],[18.4,39.8],[18.4,40.3],[16,41.4],[16.1,41.9],[15,42],[13.6,43.5],[12.4,44.3],[12.3,45.3],[13.7,45.6],[13.6,45],[14.3,45.2],[15.3,44],[16.9,43],[18.5,42.4],[19.4,41.8],[19.4,40.4],[20.2,39.5],[21.1,38.3],[21.3,37.7],[21.7,36.8],[22.5,36.5],[23.2,36.5],[23,37.4],[24,37.7],[23.8,38.3],[22.9,39.2],[22.7,40.3],[24,40.2],[24.4,40.9],[26.1,40.7],[26.2,40.1],[26.1,39.5],[26.8,38.6],[26.4,38.2],[27.3,37.4],[27.4,36.8],[28.5,36.7],[29.3,36.2],[30.6,36.6],[31.3,36.8],[32.6,36],[34,36.3],[35.6,36.6],[36,35.9],[35.8,34.8],[35,32.8],[34.4,31.5],[33,31.1],[31,31.5],[30,31],[30,28],[42,28],[42,52],[-9,52],[-1.3,46],[-1.7,43.4],[-9,43],[-9,37]],
  [[-6,35.9],[-3,35.3],[-1,35.7],[3,36.9],[7.5,37],[10.2,37.3],[11.1,36.9],[10.2,35.7],[10.9,34.2],[11.2,33.2],[15.3,32.3],[19.8,30.4],[30,31],[30,28],[-10,28]],
  [[12.5,38],[15.5,38.2],[15.1,36.7],[12.5,37.6]], [[8.2,40.8],[9.2,41.2],[9.7,40.5],[9.5,39.2],[8.5,38.9],[8.4,39.9]], [[8.6,42.4],[9.4,43],[9.5,42.1],[9.2,41.4],[8.7,41.7]]];
const AN_SEA2 = [[28,41.5],[29.1,41.2],[31.3,41.3],[33.3,42],[35.1,42],[37.5,41.1],[41.5,41.5],[38,44.4],[36.6,45.3],[33.5,44.5],[32.6,45.4],[33.5,46.1],[31.5,46.6],[30.5,46],[29.6,45],[28.6,43.8],[27.7,42.6]];
function AnMap({b}){
  const [pick,setPick]=React.useState(null), W=700, x0=0, x1=37, y0=32.4, y1=48, H=Math.round(W*(y1-y0)/(x1-x0)/Math.cos(41*Math.PI/180)), P=(a,c)=>[(a-x0)/(x1-x0)*W,(y1-c)/(y1-y0)*H];
  const poly=p=>p.map(q=>P(...q).map(v=>v.toFixed(1)).join()).join(' '), cur=b.places.find(p=>p.name===pick), SIDE={Limassol:[-1,.9],Larnaca:[.9,-1.1],Lyon:[-1.1,.7],Geneva:[.9,-.5]};
  return (
    <div className="an-map">
      <div className="an-map__p"><svg viewBox={'0 0 '+W+' '+H} aria-hidden="true">
          {[...AN_LAND, SD_LAND.Crete, SD_LAND.Cyprus].map((p,i)=><polygon key={i} points={poly(p)} className="an-map__land"/>)}<polygon points={poly(AN_SEA2)} className="an-map__sea"/>
          {[['Mediterranean Sea',17,35.2],['Black Sea',34,43.2]].map(([t,a,c])=><text key={t} x={P(a,c)[0]} y={P(a,c)[1]} textAnchor="middle" className="an-map__t">{t}</text>)}</svg>
        {b.places.map(p=>{ const [x,y]=P(p.lon,p.lat), s=28+Math.min(16,p.items.length*3), o=SIDE[p.name]||[0,0]; return (
          <button key={p.name} type="button" className="an-map__c tnum" aria-pressed={pick===p.name} aria-label={p.name+', '+p.items.length+' records'} onClick={()=>setPick(pick===p.name?null:p.name)}
            style={{left:x/W*100+'%',top:y/H*100+'%',width:s,height:s,margin:`${-s/2+o[1]*16}px 0 0 ${-s/2+o[0]*18}px`}}>{p.items.length}<span>{p.name}</span></button>); })}
      </div>
      {cur ? <div className="an-map__d" role="status"><b>{cur.name}</b><ul>{cur.items.map((i,k)=><li key={k}><span className="tnum">{i.w}</span>{i.text}</li>)}</ul></div> : <p className="an-map__hint muted">Pick a place to see its records.</p>}
    </div>);
}
function AnGraph({b}){
  const [sel,setSel]=React.useState(b.sel), es=gxEdges().filter(e=>b.ids.includes(e.a)&&b.ids.includes(e.b)), e=sel&&sel.e&&es.find(x=>x.id===sel.e), n=sel&&sel.n&&GX_BY[sel.n];
  return <div className="an-graph"><GxCanvas compact ids={b.ids} edges={es} sel={sel} setSel={setSel} label={b.title}/>
    <div className="an-graph__d" role="status">{e ? <><b>{GX_BY[e.a].name} → {GX_BY[e.b].name}</b> <GxConf c={e.conf}/><p>{e.text[0]} {e.ev.filter(([d])=>!AN_DOCS[d].restricted).map(([d])=><AnCite key={d} d={d}/>)}</p></>
      : n ? <><b>{n.name}</b> <span className="muted">{n.sub}</span><p>{n.about}</p></> : sel&&sel.path ? <p>The highlighted lines are the shortest route between them.</p> : <p className="muted">Pick a name or a line to see what’s behind it.</p>}</div></div>;
}
const AN_FIG = {cols:AnColumns, rank:AnRank, table:({b})=><AnTable cols={b.cols} rows={b.rows}/>, verdict:AnVerdict, time:AnTime, map:AnMap, graph:AnGraph};
function anOpenGraph(b){ window.__rxInitView='graph'; window.__gxStart=b.sel; window.__runSearch(GX_BY[b.sel&&b.sel.n||b.ids[0]].name); }

function AnBlock({b, no}){
  if(b.k==='p') return <p className="an-p"><AnParts parts={b.parts}/></p>;
  if(b.k==='h') return <h3 className="an-h">{b.text}</h3>;
  if(b.k==='list') return <ul className="an-ul">{b.items.map(i=><li key={i}>{i}</li>)}</ul>;
  if(b.k==='chips') return <div className="an-chips">{b.items.map(i=><button key={i.t} type="button" className="chip" onClick={i.go}><Icon name="search" size={12}/>{i.t}</button>)}</div>;
  if(b.k==='quote') return <blockquote className="an-quote"><p>“{anDoc(b.d).quotes[b.i]}”</p><footer>{anDoc(b.d).by}, {anDoc(b.d).date} <AnCite d={b.d} i={b.i}/></footer></blockquote>;
  if(b.k==='callout') return <Callout tone="warning" title={b.title}><AnParts parts={b.parts}/></Callout>;
  if(b.k==='restricted'){ const D=anDoc(b.d); return <Callout icon="lock" title={D.cat+' · '+D.restricted} action={<AnAccess D={D}/>}><AnParts parts={b.parts}/></Callout>; }
  const F=AN_FIG[b.k]; return F ? <AnFig b={b} no={no} actions={b.k==='graph'&&<button type="button" className="btn btn-ghost btn-sm" onClick={()=>anOpenGraph(b)}><Icon name="graph-outline" size={13}/>Open in Explore</button>}><F b={b}/></AnFig> : null;
}
const AN_ASKED = new Set();
function AnAccess({D}){ const [ok,setOk]=React.useState(AN_ASKED.has(D.restricted)); return <button type="button" className="btn btn-secondary btn-sm" disabled={ok} onClick={()=>{ AN_ASKED.add(D.restricted); setOk(true); window.__flash('Access requested from '+D.owner); }}>{ok?'Access requested':'Request access'}</button>; }

// ---------- one question and its answer ----------
const AN_WRONG = ['It’s wrong','Something is missing','A source doesn’t support it','Something else'];
function AnFeedback({t}){
  const [why,setWhy]=React.useState(null), [text,setText]=React.useState('');
  const set=v=>{ t.fb=v; sdEmit(); };
  return <><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Good answer" title="Good answer" aria-pressed={t.fb==='up'} onClick={()=>{ set(t.fb==='up'?null:'up'); }}><Icon name="thumb-up-outline" size={15}/></button>
    <Popover label="What was wrong with this answer" width={300} align="start" trigger={({props})=><button {...props} type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Bad answer" title="Bad answer" aria-pressed={t.fb==='down'}><Icon name="thumb-down-outline" size={15}/></button>}>
      {close=><form className="an-pop" onSubmit={e=>{ e.preventDefault(); set('down'); close(); window.__flash('Thanks. Your feedback was sent.'); }}>
        <b>What was wrong?</b><div className="an-chips">{AN_WRONG.map(w=><button key={w} type="button" className="chip" aria-pressed={why===w} onClick={()=>setWhy(w)}>{w}</button>)}</div>
        <label className="field-label" htmlFor={'fb'+t.id}>Details (optional)</label><textarea id={'fb'+t.id} className="tr-input tr-input--area" rows={3} value={text} onChange={e=>setText(e.target.value)}/>
        <button type="submit" className="btn btn-primary" disabled={!why}>Send</button></form>}
    </Popover></>;
}
function AnTurn({t, last, openDoc, showRefs, focusRef}){
  const [steps,setSteps]=React.useState(false), [how,setHow]=React.useState(false), a=t.a, bl=anBlocks(t), vis=bl.slice(0,t.shown), refs=a?anRefs(a,bl):[];
  const unread=refs.concat(a?a.also.map(id=>({id})):[]).map(r=>anDoc(r.id)).filter(d=>d&&d.fail), done=t.state==='ready', pend=t.extra.filter(x=>!x.b);
  let fig=0; const text=()=>anText(a, vis, refs);
  const again=()=>{ t.step=0; t.shown=0; t.a=null; anRun(t); };
  const figs=vis.map(b=>AN_FIG[b.k]?++fig:0);
  return (
    <AnCtx.Provider value={{t, refs, openDoc:(d,i)=>openDoc(t,d,i), focusRef:d=>focusRef(t,d)}}>
      <section className="an-turn" id={t.id} aria-label={'Question: '+t.q}>
        <div className="an-q">{t.q}</div>
        {(t.state==='work'||a) && <div className="an-steps">
          {t.state==='work' && t.step<AN_STEPS.length ? <ol className="an-steps__l" role="status">{AN_STEPS.slice(0,t.step+1).map((s,i)=><li key={s} className={i<t.step?'is-done':undefined}>{i<t.step?<Icon name="check" size={14}/>:<Spinner size={14}/>}{s}{i===t.step?'…':''}</li>)}</ol>
          : a && <><button type="button" className="an-steps__b" aria-expanded={steps} onClick={()=>setSteps(v=>!v)}>Read {refs.length} {refs.length===1?'source':'sources'}{unread.length?', '+unread.length+' couldn’t be read':''}<Icon name={steps?'chevron_down':'chevron_right'} size={14}/></button>
            {steps && <ol className="an-steps__l">{AN_STEPS.slice(0,3).map(s=><li key={s} className="is-done"><Icon name="check" size={14}/>{s}</li>)}{unread.map(d=><li key={d.id} className="is-bad"><Icon name="alert" size={14}/>Couldn’t read {d.title}. It isn’t part of this answer.</li>)}</ol>}</>}
        </div>}
        {t.state==='work' && t.step<AN_STEPS.length && <SkeletonText lines={4}/>}
        {t.state==='failed' && <Callout tone="danger" role="alert" title="The answer didn’t finish" action={<button type="button" className="btn btn-secondary btn-sm" onClick={again}>Try again</button>}>Something went wrong while reading the sources. Your question is saved.</Callout>}
        {t.state==='none' && <EmptyState icon="search" title="Nothing you can open answers this" action={<div className="an-chips an-chips--c"><button type="button" className="btn btn-secondary" onClick={()=>window.__runSearch(t.q)}><Icon name="search" size={14}/>Search for these words</button></div>}>I looked through 1,755 files and 5 datasets. Try naming a person, a number, a company or a date.</EmptyState>}
        {a && <><h2 className="an-title">{a.title}</h2>
          {a.changed&&a.changed.length>0 && <div className="an-chips">{a.changed.map(c=><span key={c} className="attr">{c}</span>)}</div>}
          <div className="an-body" aria-busy={t.state==='work'}>{vis.map((b,i)=><div key={i} className="an-b"><AnBlock b={b} no={figs[i]}/></div>)}
            {t.state==='work' && <SkeletonText lines={2}/>}
            {done && pend.map(x=><div key={x.k} className="an-fig__box an-fig--load" role="status"><span className="muted"><Spinner size={14}/> Adding it to this answer…</span><SkeletonText lines={4}/></div>)}
          </div></>}
        {t.state==='stopped' && <div className="an-stopped"><span className="muted">You stopped this answer.</span><button type="button" className="btn btn-secondary btn-sm" onClick={()=>anRun(t)}>Continue</button></div>}
        {done && <>
          <div className="an-foot">
            <button type="button" className="btn btn-secondary btn-sm" onClick={()=>showRefs(t)}>All {refs.length} references</button>
            <AnFeedback t={t}/>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Copy the answer with its sources" title="Copy with sources" onClick={()=>{ const c=navigator.clipboard; c ? c.writeText(text()).then(()=>window.__flash('Copied with its sources'),()=>window.__flash('Couldn’t copy. Select the text and copy it instead.','error')) : window.__flash('Couldn’t copy. Select the text and copy it instead.','error'); }}><Icon name="copy" size={15}/></button>
            {a.query && <button type="button" className="btn btn-ghost btn-sm" aria-expanded={how} onClick={()=>setHow(v=>!v)}>How it was counted</button>}
            {sdInvGlobal() && <button type="button" className="btn btn-ghost btn-sm" disabled={!!t.added} onClick={()=>{ t.added=true; const L=a.base&&a.base.lead; sdInvAdd({kind:L&&L.kind==='records'?'records':'search', rkind:L&&L.rkind, ids:L&&L.ids, title:'Answer: '+t.q, source:'AI answer', preview:a.title}); }}><Icon name="briefcase-search" size={14}/>{t.added?'Added':'Add to investigation'}</button>}
          </div>
          {how && <div className="an-how"><code>{a.query}</code><span className="muted">The counts come from this search of the records, not from the AI.</span></div>}
          <p className="an-warn muted">AI can get things wrong. Check the sources before you rely on this.</p>
          {t.depth==='quick' && a.blocks.some(b=>b.x) && <button type="button" className="btn btn-secondary" onClick={()=>{ t.depth='full'; anRun(t); }}>Show the full answer</button>}
          {last && <div className="an-next"><h3>Ask next</h3>{a.follow.map(f=><button key={f} type="button" onClick={()=>anAsk(f)}><Icon name="arrow-right-bottom" size={15}/><span>{f}</span></button>)}
            {(a.go||[]).filter(Boolean).slice(0,2).map(g=><button key={g.label} type="button" onClick={g.go}><Icon name={g.icon} size={15}/><span>{g.label}<small>{g.sub}</small></span></button>)}</div>}
        </>}
      </section>
    </AnCtx.Provider>);
}

// ---------- reading one source ----------
// Passages the answer used are highlighted; the arrows step through them. Picking a name highlights it in the text.
function anSplit(text, marks){
  const cut=[]; marks.forEach(m=>{ let at=0, i; const low=text.toLowerCase(), k=m.t.toLowerCase(); while(k&&(i=low.indexOf(k,at))>=0){ cut.push([i,i+k.length,m.k]); at=i+k.length; } });
  const pts=[...new Set([0,text.length,...cut.flat().filter(x=>typeof x==='number')])].sort((a,b)=>a-b);
  return pts.slice(0,-1).map((p,i)=>({t:text.slice(p,pts[i+1]), q:cut.some(c=>c[2]==='q'&&c[0]<=p&&c[1]>=pts[i+1]), n:cut.some(c=>c[2]==='n'&&c[0]<=p&&c[1]>=pts[i+1])}));
}
function AnReader({doc, at=0, onBack, backLabel='References'}){
  const [,tick]=React.useState(0), d=anDoc(doc), phase=usePhase('doc|'+doc), [name,setName]=React.useState(null), [cur,setCur]=React.useState(at), [retry,setRetry]=React.useState(false), box=React.useRef(null);
  const marks=[...(d.quotes||[]).map(t=>({t,k:'q'})), ...(name?[{t:name,k:'n'}]:[])], sel=name?'mark.is-n':'mark.is-q';
  const goTo=(i, smooth)=>{ const m=box.current?[...box.current.querySelectorAll(sel)]:[]; if(box.current) box.current.querySelectorAll('mark.is-cur').forEach(x=>x.classList.remove('is-cur')); if(!m.length) return; const k=(i+m.length)%m.length; setCur(k); m.forEach((x,j)=>x.classList.toggle('is-cur',j===k)); if(smooth!==null) m[k].scrollIntoView({block:'center', behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'}); };
  React.useEffect(()=>{ if(phase==='ready') goTo(name?0:at, name?true:at?true:null); },[phase, name, doc]);
  const count=t=>d.full?d.full.join('\n').toLowerCase().split(t.toLowerCase()).length-1:0, hits=name?count(name):(d.quotes||[]).length;
  const ext=[['People',d.people],['Organizations',d.orgs],['Amounts',d.amounts],['Dates',d.dates]].filter(x=>x[1]&&x[1].length);
  const rows=d.rows?d.rows():null;
  return (
    <div className="an-read" ref={box}>
      <button type="button" className="btn btn-ghost btn-sm gx-back" onClick={onBack}><Icon name="chevron_left" size={14}/>{backLabel}</button>
      <div className="an-read__m">{[d.date, d.from].filter(Boolean).join(' · ')}</div>
      <h2 className="an-read__t">{d.title}</h2>
      {d.tags&&d.tags.length>0 && <div className="an-read__m">{d.tags.join(' · ')}</div>}
      {d.restricted ? <EmptyState icon="lock" title="You can’t open this one" action={<AnAccess D={d}/>}>{d.take} You can see that it exists, not what it says. {d.owner} decides who can read it.</EmptyState>
      : d.fail ? <EmptyState icon="alert" title="Couldn’t read this file" action={<button type="button" className="btn btn-secondary" disabled={retry} onClick={()=>{ setRetry(true); setTimeout(()=>{ AN_FIXED.add(doc); setRetry(false); tick(x=>x+1); sdEmit(); }, simLatency()); }}>{retry?<><Spinner size={14}/>Reading…</>:'Try again'}</button>}>It wasn’t used in the answer.</EmptyState>
      : <Loading phase={phase} label="Loading the source" skeleton={<SkeletonText lines={9}/>}>
        <h3 className="an-read__h"><Icon name="sparkle" size={14}/>AI summary</h3><p>{d.sum}</p>
        {ext.length>0 && <div className="an-read__x"><h3 className="an-read__h">Found in this source</h3>{d.full && <span className="muted">Pick one to highlight it.</span>}
          {ext.map(([l,v])=><div key={l} className="an-read__g"><span>{l}</span><div className="an-chips">{v.map(t=>d.full&&count(t)?<button key={t} type="button" className="chip" aria-pressed={name===t} onClick={()=>setName(name===t?null:t)}>{t}</button>:<span key={t} className="attr">{t}</span>)}</div></div>)}</div>}
        {d.full ? <><div className="an-read__bar"><h3 className="an-read__h">Full text</h3><span className="muted tnum" role="status">{name?'“'+name+'”, ':''}{hits?Math.min(cur+1,hits)+' of '+hits:'none'}{name?'':' passages used'}</span>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Previous passage" title="Previous" onClick={()=>goTo(cur-1,true)}><Icon name="arrow_up" size={14}/></button><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Next passage" title="Next" onClick={()=>goTo(cur+1,true)}><Icon name="arrow_down" size={14}/></button></div>
          <div className="an-read__f">{d.full.map((p,i)=><p key={i}>{anSplit(p,marks).map((s,j)=>s.q||s.n?<mark key={j} className={(s.q?'is-q':'')+(s.n?' is-n':'')}>{s.t}</mark>:s.t)}</p>)}</div></>
        : rows ? <><h3 className="an-read__h">Records used <span className="muted tnum">{rows.length.toLocaleString()}</span></h3>
          <AnTable num={[]} cols={['When',rows[0].id[0]==='C'?'With':'To or from',rows[0].id[0]==='C'?'Length':'Amount']} rows={rows.slice(0,8).map(r=>r.id[0]==='C'?[sdWhen(r.t),r.other,r.type==='SMS'?'Text':sdDur(r.dur)]:[sdShortDate(r.t),r.cp,sdMoney(r.amt,r.ccy)])}/>
          {rows.length>8 && <p className="muted an-read__more">Showing 8 of {rows.length.toLocaleString()}.</p>}
          {d.issues&&d.issues.length>0 && <><h3 className="an-read__h">Known gaps</h3><ul className="an-ul">{d.issues.map(i=><li key={i}>{i}</li>)}</ul></>}</>
        : <><h3 className="an-read__h">Passage used{d.at?' · '+d.at:''}</h3><blockquote className="an-quote"><p>{d.quotes[0]}</p></blockquote></>}
        <button type="button" className="btn btn-secondary" onClick={()=>anOpenSource(d)}><Icon name={d.ds?'database':'external'} size={14}/>{d.ds?'Open the dataset':'Find it in Content Explorer'}</button>
      </Loading>}
    </div>);
}

// ---------- references ----------
const AN_ADD = {time:['clock','Timeline','Events from the sources, in order'], map:['map','Map','Places in the travel records'], graph:['graph-outline','Connections','How the names link up']};
function AnRef({r, n, cited, big, on, picked, onPick, onOpen}){
  const [q,setQ]=React.useState(false), d=anDoc(r.id), ref=React.useRef(null), qs=(cited?r.q:[0]).filter(i=>d.quotes&&d.quotes[i]);
  React.useEffect(()=>{ if(on&&ref.current) ref.current.scrollIntoView({block:'nearest'}); },[on]);
  return (
    <li ref={ref} className={'an-ref'+(on?' is-on':'')}>
      <span className="an-ref__n tnum">{n||'·'}</span>
      <div className="an-ref__b">
        <button type="button" className="an-ref__t" onClick={()=>onOpen(r.id)}>{d.title}</button>
        {d.restricted ? <p className="an-ref__k"><Icon name="lock" size={12}/> {d.take}</p> : d.fail ? <p className="an-ref__k is-bad"><Icon name="alert" size={12}/> Couldn’t read this file. Open it to try again.</p> : big && <p className="an-ref__k"><b>Key takeaway</b> {d.take}</p>}
        {big && (qs.length>0&&!d.fail || (d.tags||[]).length>0) && <div className="an-chips">
          {qs.length>0&&!d.fail && <button type="button" className="chip" aria-expanded={q} onClick={()=>setQ(v=>!v)}>{qs.length} {qs.length===1?'passage':'passages'}<Icon name={q?'chevron_down':'chevron_right'} size={12}/></button>}
          {(d.tags||[]).length>0 && <span className="an-ref__m">{d.tags.join(' · ')}</span>}</div>}
        {q && qs.map(i=><button key={i} type="button" className="an-ref__q" onClick={()=>onOpen(r.id,i)}>{d.quotes[i]}</button>)}
        <div className="an-ref__m"><Icon name={AN_ICON[d.kind]} size={13}/>{[AN_KIND[d.kind], d.date, d.by].filter(Boolean).join(' · ')}</div>
      </div>
      {!d.restricted && <input type="checkbox" checked={picked} onChange={()=>onPick(r.id)} aria-label={'Select '+d.title}/>}
    </li>);
}
function AnRefs({t, openDoc}){
  const [tab,setTab]=React.useState('cited'), [big,setBig]=React.useState('full');
  if(!t || (!t.a && t.state!=='work')) return <div className="an-side__pad"><EmptyState icon="file" title="No references">{t?'There is no answer to show sources for.':'Sources appear here once you ask something.'}</EmptyState></div>;
  if(!t.a) return <div className="an-side__pad"><SkeletonCards count={3}/></div>;
  const bl=anBlocks(t), cited=anRefs(t.a,bl), also=t.a.also.filter(id=>!cited.some(c=>c.id===id)).map(id=>({id,q:[]})), list=tab==='cited'?cited:also, pick=t.pick||[];
  const set=p=>{ t.pick=p; sdEmit(); }, adds=Object.keys(AN_ADD).filter(k=>t.a.extra[k]), used=k=>t.extra.some(x=>x.k===k)||bl.some(b=>b.k===k), ready=t.state==='ready';
  const what=pick.length?pick.length+' selected':'All '+cited.length, ids=pick.length?pick:cited.map(c=>c.id), toThread=()=>setTimeout(()=>{ const f=document.querySelectorAll('#'+t.id+' .an-fig, #'+t.id+' .an-fig--load'); f.length&&f[f.length-1].scrollIntoView({block:'center'}); },60);
  return (<>
    <div className="an-side__s">
      {adds.length>0 && <section className="an-add" aria-label="Add to this answer"><h3>Add to this answer</h3>{adds.map(k=>{ const [ic,l,s]=AN_ADD[k], u=used(k); return <button key={k} type="button" disabled={u||!ready} onClick={()=>{ anAddFigure(t,k); toThread(); }}><Icon name={u?'check':'plus'} size={16}/><b>{l}</b><span>{u?'In the answer':s}</span></button>; })}</section>}
      {t.a.topics.length>0 && <section className="an-topics"><h3>Related topics</h3><div className="an-chips">{t.a.topics.filter(x=>x.q!==t.q).map(x=><button key={x.t} type="button" className="chip" disabled={!ready} onClick={()=>anAsk(x.q)}>{x.t}</button>)}</div></section>}
      <div className="an-side__t"><SegControl size="sm" label="Which sources" value={tab} onChange={setTab} options={[['cited','Used '+cited.length],['also','Also found '+also.length]]}/>
        <SegControl iconOnly size="sm" label="Detail" value={big} onChange={setBig} options={[['full','Full','list'],['short','Short','menu']]}/></div>
      {list.length ? <ul className="an-refs">{list.map((r,i)=><AnRef key={r.id} r={r} n={tab==='cited'?i+1:null} cited={tab==='cited'} big={big==='full'} on={AN.cite===r.id} picked={pick.includes(r.id)} onPick={id=>set(pick.includes(id)?pick.filter(x=>x!==id):[...pick,id])} onOpen={(id,q)=>openDoc(t,id,q)}/>)}</ul> : <EmptyState size="sm" title="Nothing else was found."/>}
    </div>
    {cited.length>0 && <div className="an-side__a"><span className="muted">{what}</span>
      <Menu label="Save to folder" width={200} trigger={({props})=><button {...props} type="button" className="btn btn-secondary btn-sm"><Icon name="folder" size={13}/>Save<Icon name="chevron_down" size={12}/></button>} items={SEARCH_FOLDERS.map(f=>({label:f.n, onSelect:()=>window.__flash('Saved '+ids.length+(ids.length===1?' source to ':' sources to ')+f.n)}))}/>
      <button type="button" className="btn btn-secondary btn-sm" disabled={!ready} onClick={()=>{ t.extra=t.extra.filter(x=>x.k!=='details'); anAddFigure(t,'details'); toThread(); }}><Icon name="layout" size={13}/>Compare details</button>
      {pick.length>0 && <button type="button" className="btn btn-ghost btn-sm" onClick={()=>set([])}>Clear</button>}</div>}
  </>);
}

// ---------- question box ----------
function AnComposer({big, busy}){
  const [q,setQ]=React.useState(''), ref=React.useRef(null), [depth,setDepth]=React.useState(AN.depth||'full'), LB={full:'Full answer', quick:'Quick answer'};
  React.useEffect(()=>{ const el=ref.current; el.style.height='auto'; if(q) el.style.height=Math.min(140,el.scrollHeight)+'px'; },[q]);   // empty: its own rows decide
  const send=()=>{ if(!q.trim()||busy) return; anAsk(q,{depth}); setQ(''); };
  return (
    <form className="an-box" onSubmit={e=>{ e.preventDefault(); send(); }}>
      <textarea ref={ref} rows={big?2:1} id="an-input" aria-label="Your question" value={q} onChange={e=>setQ(e.target.value)} placeholder={big?'Ask about a person, a number, a payment or a file':'Ask a follow-up'} onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){ e.preventDefault(); send(); } }}/>
      <div className="an-box__r">
        <span style={{flex:1}}></span>
        <Menu label="Answer length" width={250} trigger={({props})=><button {...props} type="button" className="btn btn-ghost btn-sm">{LB[depth]}<Icon name="chevron_down" size={12}/></button>} items={[['full','Full answer'],['quick','Quick answer: the main point only']].map(([k,l])=>({type:'radio', label:l, checked:depth===k, onSelect:()=>{ AN.depth=k; setDepth(k); }}))}/>
        {busy ? <button type="button" className="btn btn-secondary" onClick={()=>{ clearTimeout(busy.timer); busy.state='stopped'; sdEmit(); }}><Icon name="stop" size={14}/>Stop</button>
          : <button type="submit" className="btn btn-primary btn-icon" aria-label="Ask" title="Ask" disabled={!q.trim()}><Icon name="arrow_up" size={16} sw={2.2}/></button>}
      </div>
    </form>);
}

// ---------- the page ----------
function AnswersPage({setPage}){
  useSdTick();
  const root=React.useRef(null), thread=React.useRef(null), [w,setW]=React.useState(1400), [show,setShow]=React.useState(true), [sheet,setSheet]=React.useState(false);
  const turns=AN.turns, busy=turns.find(t=>t.state==='work'), cur=anTurn(AN.ref), narrow=w<1000, tiny=w<560, bt=(l)=>tiny?<span className="sr-only">{l}</span>:l;
  React.useEffect(()=>{ const ob=new ResizeObserver(e=>setW(e[0].contentRect.width)); ob.observe(root.current); return ()=>ob.disconnect(); },[]);
  // a new question moves to the top of the thread, so the answer is read from its start
  const n=turns.length, first=React.useRef(true);
  React.useEffect(()=>{ const el=n&&document.getElementById(turns[n-1].id); if(el&&thread.current&&n>1) thread.current.scrollTo({top:el.offsetTop-16, behavior:first.current||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); first.current=false; },[n, turns[0]&&turns[0].id]);
  const openDoc=(t,d,i=0)=>{ AN.ref=t.id; AN.doc={id:d, i}; sdEmit(); if(narrow) setSheet(true); else setShow(true); };
  const showRefs=t=>{ AN.ref=t.id; AN.doc=null; sdEmit(); if(narrow) setSheet(true); else setShow(true); };
  const focusRef=(t,d)=>{ AN.ref=t.id; AN.doc=null; AN.cite=d; sdEmit(); };
  const side=AN.doc ? <div className="an-side__s"><AnReader key={AN.doc.id+AN.doc.i} doc={AN.doc.id} at={AN.doc.i} onBack={()=>{ AN.doc=null; sdEmit(); }}/></div> : <AnRefs t={cur} openDoc={openDoc}/>;
  const head=close=><div className="an-side__h"><h2>{AN.doc?'Source':'References'}</h2>
    {!AN.doc && turns.length>1 && cur && <Menu label="Which question" width={320} align="start" trigger={({props})=><button {...props} type="button" className="btn btn-ghost btn-sm an-side__w"><span>{cur.q}</span><Icon name="chevron_down" size={12}/></button>} items={turns.map(t=>({type:'radio', label:t.q, checked:t.id===cur.id, onSelect:()=>showRefs(t)}))}/>}
    <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Close references" title="Close" onClick={close}><Icon name="x" size={16}/></button></div>;
  const past=AN.past.filter(p=>p.length);
  return (
    <div className="an" ref={root}>
      <PageHeader wide title={turns.length?turns[0].q:'Ask across files and data'} setPage={setPage} crumbs={[{label:'Search',page:'explore'},{label:'AI answers'}]}
        action={<>
          {past.length>0 && <Menu label="Earlier conversations" width={340} trigger={({props})=><button {...props} type="button" title={tiny?'Earlier':undefined} className="btn btn-secondary"><Icon name="history" size={14}/>{bt('Earlier')}</button>} items={past.map(p=>({label:p[0].q, meta:p.length>1?p.length+' questions':undefined, onSelect:()=>anOpenPast(p)}))}/>}
          {turns.length>0 && !narrow && !show && <button type="button" className="btn btn-secondary" onClick={()=>setShow(true)}><Icon name="panel_right" size={14}/>References</button>}
          {turns.length>0 && narrow && <button type="button" className="btn btn-secondary" onClick={()=>setSheet(true)}><Icon name="panel_right" size={14}/>References</button>}
          {turns.length>0 && <button type="button" className="btn btn-secondary" onClick={()=>{ anNew(); setTimeout(()=>{ const i=document.getElementById('an-input'); i&&i.focus({preventScroll:true}); },60); }}><Icon name="plus" size={14}/>{bt('New question')}</button>}
        </>}/>
      <span className="sr-only" role="status">{busy?'':turns.length?(turns[turns.length-1].state==='ready'?'Answer ready':''):''}</span>
      {turns.length===0 ? <div className="an-start"><div className="an-start__in">
          <h2>What do you want to find out?</h2><p className="muted">Answers come from the files, calls, payments and travel records you can open. Every point links to its source.</p>
          <AnComposer big/>{SD_V7() ? <SdAskModes onAsk={q=>anAsk(q)}/> : null}<div className="an-chips an-chips--c">{[...SD_ASK_PROMPTS,'Did Delacroix arrange the Limassol transfer?','What do the Q3 finance reports say?'].map(p=><button key={p} type="button" className="chip" onClick={()=>anAsk(p)}>{p}</button>)}</div>
        </div></div>
      : <div className="an-main">
          <div className="an-col">
            <div className="an-thread" ref={thread} tabIndex={0} role="region" aria-label="Conversation"><div className="an-thread__in">{turns.map((t,i)=><AnTurn key={t.id} t={t} last={i===turns.length-1} openDoc={openDoc} showRefs={showRefs} focusRef={focusRef}/>)}</div></div>
            <div className="an-dock"><AnComposer busy={busy}/></div>
          </div>
          {show && !narrow && <aside className="an-side" aria-label="References"><PaneResizer k="an-refs" vname="--an-r" edge="left" on="self" min={320} max={720} maxPct={.55} label="Resize references"/>{head(()=>setShow(false))}{side}</aside>}
        </div>}
      {sheet && narrow && turns.length>0 && <Dialog side="right" size={440} label="References" onClose={()=>setSheet(false)}><div className="an-side an-side--sheet">{head(()=>setSheet(false))}{side}</div></Dialog>}
    </div>);
}

Object.assign(window, { AN, AnswersPage, AnReader, anAsk, anNew });
