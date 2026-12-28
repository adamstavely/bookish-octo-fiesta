// explorer.jsx — Explorer (D-173): the start page, and one search seen three ways: Data, Graph and Map.
// Data is ExplorePage (explore.jsx) until you search, then ResultsPage. Graph is GxExplorer (graph_view.jsx). Map is ExMap, below.
// EX holds what you searched for or picked, so it stays with you when you switch.

const EX_VIEWS = [['data','Data','database'],['graph','Graph','graph-outline'],['map','Map','map']];
const EX_NAME = {start:'Start page', data:'Data', graph:'Graph', map:'Map'};
const EX_ASKED = 'imin_explore_asked_v1';
const EX = {view:null, q:'', sel:null, start:null, place:null, ask:false, n:0, pick:0, keep:false};
const exTick = ()=>window.dispatchEvent(new CustomEvent('ex:tick'));
function useExTick(){ const [,f]=React.useState(0); React.useEffect(()=>{ const h=()=>f(x=>x+1); window.addEventListener('ex:tick',h); return ()=>window.removeEventListener('ex:tick',h); },[]); }
// where Explorer opens: the start page until you set a preference
const exPref = ()=>{ const v=(window.IMIN_PREFS||{}).exploreOpens; return EX_VIEWS.some(([id])=>id===v) ? v : 'start'; };
const exView = ()=>EX.view||exPref();
const exAsked = ()=>{ try{ return localStorage.getItem(EX_ASKED)==='1'; }catch(e){ return false; } };
const exSet = o=>{ Object.assign(EX,o); exTick(); };
function exOpen(o){ Object.assign(EX,{view:'data', q:'', sel:null, start:null, place:null, ask:false}, o, {n:EX.n+1, keep:true}); window.__setPage('explore'); exTick(); window.scrollTo(0,0); }
// Explore in the top bar opens on your preference; every other link to 'explore' means its lists of searches, folders and people
const exHome = ()=>exOpen({view:exPref()});
function exLanding(page){ if(page==='explore' && !EX.keep){ Object.assign(EX,{view:'data', q:'', sel:null, start:null, place:null, ask:false, n:EX.n+1}); exTick(); }
  EX.keep=false; if(page!=='explore' && page!=='search') EX.ask=false; }

const exPlaceBy = t=>EX_PLACES.find(p=>p.name.toLowerCase()===String(t||'').trim().toLowerCase());
const exNameBy = t=>{ const s=String(t||'').trim().toLowerCase(); return s ? GX_NODES.find(n=>n.name.toLowerCase().includes(s))||gxFind(s) : null; };
const exTerm = n=>n.name.replace(/^A\. /,'');
// what a typed search means in a view: on the map a place comes before a name
function exMeans(view, t){ const p=view==='map'&&exPlaceBy(t), n=!p&&exNameBy(t); return {q:p||n?'':String(t||'').trim(), sel:n?n.id:null, place:p?p.id:null}; }
function exTo(view, q){   // q: coming from search results
  const ask=EX.ask, at=q!=null ? exMeans(view,q) : {q:EX.q, sel:EX.sel, place:EX.place};
  if(view!=='data') return exOpen({view, ...at, ask});
  const place=EX_PLACES.find(p=>p.id===at.place), term=at.sel ? exTerm(GX_BY[at.sel]) : place ? place.name : at.q;
  if(term){ EX.ask=ask; window.__runSearch(term); } else exOpen({view:'data', ask});
}
function exBegin(view, t){   // from a card on the start page
  const ask=exPref()==='start' && !exAsked(); if(view!=='data') return exOpen({view, ...exMeans(view,t), ask});
  if(String(t||'').trim()){ EX.ask=ask; window.__runSearch(t.trim()); exTick(); } else exOpen({view:'data', ask}); }

function useRoomFor(px){ const ref=React.useRef(null), [ok,setOk]=React.useState(true);
  React.useLayoutEffect(()=>{ const el=ref.current; if(!el) return; const f=()=>setOk(el.clientWidth>=px); f(); const o=new ResizeObserver(f); o.observe(el); return ()=>o.disconnect(); },[px]); return [ref, ok]; }

const ExSwitch = ({view, onPick, icons})=><SegControl label="Explorer view" overflow={false} iconOnly={icons} value={view} onChange={onPick} options={EX_VIEWS}/>;

// one search box for the header: search results, Graph and Map
function ExSearchBox({value, onGo, onClear, clearLabel='Clear the search', placeholder='', label='Search', names}){
  const [edit,setEdit]=React.useState(false), [d,setD]=React.useState(''), shown=edit?d:value;
  return (
    <label className="chip on rx-qchip" title={value||undefined}>
      <Icon name="search" size={13}/>
      <input aria-label={label} placeholder={placeholder} list={names?'ex-names':undefined} style={{width:Math.min(Math.max(shown.length+1, 8, shown?0:placeholder.length), edit?40:26)+'ch'}} value={shown}
        onFocus={()=>{ setD(value); setEdit(true); }} onChange={e=>setD(e.target.value)} onBlur={()=>setEdit(false)}
        onKeyDown={e=>{ if(e.key==='Enter'){ const t=d.trim(); e.currentTarget.blur(); if(t && t!==value) onGo(t); } if(e.key==='Escape'){ setD(value); e.currentTarget.blur(); } }}/>
      {names && <datalist id="ex-names">{names.map(x=><option key={x} value={x}/>)}</datalist>}
      {value && <button type="button" className="chip__x" aria-label={clearLabel} onMouseDown={e=>e.preventDefault()} onClick={onClear}><Icon name="x" size={12}/></button>}
    </label>);
}

// asked once, after someone starts from the start page and has no preference yet
const exAsking = ()=>EX.ask && exPref()==='start' && !exAsked();
function ExAsk({view}){
  if(!exAsking()) return null;
  const done=yes=>{ try{ localStorage.setItem(EX_ASKED,'1'); }catch(e){} if(yes) prefSave({exploreOpens:view}); exSet({ask:false}); if(yes) window.__flash&&window.__flash('Explorer will open on '+EX_NAME[view]); };
  return <Callout className="ex-askbar" role="status" title={'Open Explorer on '+EX_NAME[view]+' every time?'} action={<><button type="button" className="btn btn-secondary btn-sm" onClick={()=>done(true)}>Always open on {EX_NAME[view]}</button>
    <button type="button" className="btn btn-ghost btn-sm" onClick={()=>done(false)}>Not now</button></>}>You can change it later in Preferences.</Callout>;
}

function ExHeader({view, setPage}){
  const [ref,roomy]=useRoomFor(720), place=EX_PLACES.find(p=>p.id===EX.place), value=view==='data'?'':EX.sel?GX_BY[EX.sel].name:place?place.name:EX.q;
  const go=t=>exSet({...exMeans(view,t), pick:EX.pick+1}), clear=()=>exSet({q:'', sel:null, place:null, pick:EX.pick+1});
  const names=React.useMemo(()=>[...(view==='map'?EX_PLACES.map(p=>p.name):[]), ...GX_NODES.map(n=>n.name)],[view]);
  return <div ref={ref} className="ex-head"><PageHeader title="Explorer" setPage={setPage} wide={view!=='data'} action={<ExSwitch view={view} onPick={exTo} icons={!roomy}/>}
    extra={view!=='data' && <div className="rx-hchips"><ExSearchBox value={value} onGo={go} onClear={clear} names={names} label={view==='map'?'Search for a place or a name':'Search for a name'} placeholder={view==='map'?'Search for a place or a name':'Search for a name'}/></div>}/></div>;
}

function ExplorerPage(props){
  useExTick();
  const v=exView(), {setPage}=props;
  if(v==='start') return <><PageHeader title="Explorer" setPage={setPage}/><ExStart/></>;
  if(v==='data') return <><ExHeader view={v} setPage={setPage}/><ExAsk view={v}/><ExplorePage key={EX.n} {...props}/></>;
  return <><ExHeader view={v} setPage={setPage}/>
    <div className="ex-fill"><ExAsk view={v}/>
      {v==='graph' ? <GxExplorer key={EX.n} q={EX.q} start={EX.start} focus={EX.sel} pick={EX.pick} onSel={id=>exSet({sel:id, start:null})} onMap={id=>exEvents().some(e=>e.who===id)?()=>exTo('map'):null}/>
        : <ExMap key={EX.n}/>}</div></>;
}

// ---- start page ----
const EX_START = [
  {view:'data', title:'Words or a question', text:'Search what files say and what records hold.', hint:'A word, phrase or question', go:'Start with data'},
  {view:'graph', title:'A name or a number', text:'See who and what it connects to, and what each connection rests on.', hint:'A person, company, phone or account', go:'Start with the graph'},
  {view:'map', title:'A place', text:'See what happened there, who passed through and what moved nearby.', hint:'A city, such as Limassol', go:'Start with the map'},
];
const EX_PEEK = {
  data:()=><div className="ex-peek ex-peek--data">{[['mail','Payment instruction, 14 May','Email'],['bank','€240,000 to Limassol','Payment'],['phone','+357 96 555 018, 23:29','Call'],['file','Retainer agreement','PDF']].map(([i,a,b])=><div key={a}><Icon name={i} size={14}/><span>{a}</span><span className="muted">{b}</span></div>)}</div>,
  graph:()=>{ const N=GX_NODES.filter(n=>!n.more); return <svg className="ex-peek" viewBox="60 90 960 420" preserveAspectRatio="xMidYMid slice">
    {gxEdges().filter(e=>!GX_BY[e.a].more&&!GX_BY[e.b].more).map(e=><line key={e.id} x1={GX_BY[e.a].x} y1={GX_BY[e.a].y} x2={GX_BY[e.b].x} y2={GX_BY[e.b].y} className="ex-peek__l" strokeWidth={1+e.w*1.6}/>)}
    {N.map(n=><circle key={n.id} cx={n.x} cy={n.y} r={14+Math.min(7,gxOf(n.id,gxEdges()).length)*3} className={'ex-peek__c'+(n.id==='sbj'?' is-on':'')}/>)}</svg>; },
  map:()=><svg className="ex-peek ex-peek--map" viewBox="300 120 760 440" preserveAspectRatio="xMidYMid slice"><ExLand/><ExRoutes on={['sbj','jet']}/>{EX_PLACES.map(p=>{ const [x,y]=exXY(p.lon,p.lat); return <circle key={p.id} cx={x} cy={y} r="8" className="ex-peek__p"/>; })}</svg>,
};
function ExStart(){
  const recent=RECENT_SEARCHES[0], back=[
    {icon:'graph-outline', title:'Delacroix and the Limassol account', sub:'Graph · yesterday', go:()=>exOpen({view:'graph', start:{path:gxPath('sbj','acct')}})},
    {icon:'map', title:'Limassol', sub:'Map · Tuesday', go:()=>exOpen({view:'map', place:'limassol'})},
    {icon:'search', title:recent.q, sub:'Data · '+recent.files+' files · '+recent.when, go:()=>window.__runSearch(recent.q)}];
  return (
    <div className="page ex-start">
      <h2 className="ex-start__h">What do you have to start with?</h2>
      <div className="ex-start__cards">{EX_START.map(c=>{ const Peek=EX_PEEK[c.view]; return (
        <form key={c.view} className="card ex-card" onSubmit={e=>{ e.preventDefault(); exBegin(c.view, e.currentTarget.elements.q.value); }}>
          <div aria-hidden="true"><Peek/></div>
          <div className="ex-card__b">
            <h3 className="ex-card__t"><label htmlFor={'ex-q-'+c.view}>{c.title}</label></h3>
            <p className="ex-card__p">{c.text}</p>
            <input id={'ex-q-'+c.view} name="q" className="tr-input" autoComplete="off" placeholder={c.hint}/>
            <button type="submit" className="btn btn-primary"><Icon name={EX_VIEWS.find(v=>v[0]===c.view)[2]} size={15}/>{c.go}</button>
          </div>
        </form>); })}</div>
      <h2 className="card-title">Pick up where you left off</h2>
      <div className="ex-start__cards">{back.map(b=><button key={b.title} type="button" className="card ex-back" onClick={b.go}><Icon name={b.icon} size={18}/><span><b>{b.title}</b><span>{b.sub}</span></span></button>)}</div>
    </div>);
}

// ---- map ----
const EX_PLACES = [{id:'lyon', name:'Lyon', lon:4.85, lat:45.76, side:'left'},{id:'geneva', name:'Geneva', lon:6.11, lat:46.24, side:'right'},{id:'athens', name:'Athens', lon:23.94, lat:37.94, side:'right'},
  {id:'larnaca', name:'Larnaca', lon:33.62, lat:34.88, side:'right', nudge:[8,-9]},{id:'limassol', name:'Limassol', lon:33.04, lat:34.68, side:'left', nudge:[-8,9]}];
const EX_KIND = {travel:{label:'Travel', icon:'airplane'}, craft:{label:'Aircraft and vessels', icon:'ferry'}, site:{label:'Addresses and accounts', icon:'bank'}};
const EX_AWAY = {num:'No place is recorded for this number.', heli:'Helios Holdings is in London, outside this map.', vasquez:'Vasquez Trading is in Dubai, outside this map.', martel:'Cabinet Martel is in Paris, outside this map.', atlas:'Atlas Freight is in the United States, outside this map.'};
// every record that has a place. Travel comes from the travel records; doc opens the source; maybe = not confirmed yet
function exEvents(){
  const AP={LYS:'lyon',GVA:'geneva',ATH:'athens',LCA:'larnaca'}, out=[], add=(place,who,t,w,text,kind,doc,maybe)=>out.push({id:out.length, place, who, t, w, text, kind, doc, maybe});
  SD_TRAVEL.forEach(f=>{ const guess=['F8','F9','F16'].includes(f.id), w0=sdTrWho(f), who=w0==='martel'?'frmob':w0||(guess&&SD_TR.matches[f.id]!=='no'?'sbj':null); if(!who||!GX_BY[who]) return;
    const may=f.t<SD_U(2026,6,1), doc=f.type==='car'?'car':may&&f.type!=='hotel'?'travel':null, maybe=!w0, nm=k=>(EX_PLACES.find(p=>p.id===k)||{}).name;
    if(f.type==='flight'){ const a=AP[f.from], b=AP[f.to]; add(a,who,f.t,sdWhen(f.t),'Flies to '+nm(b),'travel',doc,maybe); if(/via ATH/.test(f.ref)) add('athens',who,f.t+1,sdWhen(f.t).split(',')[0],'Changes planes','travel',doc,maybe); add(b,who,f.t2,sdWhen(f.t2),'Lands from '+nm(a),'travel',doc,maybe); }
    else { const p=EX_PLACES.find(x=>f.at.includes(x.name)); if(p) add(p.id,who,f.t,sdWhen(f.t),f.type==='hotel'?'Checks in, '+f.at.split(',')[0]:f.type==='car'?'Hires a car, '+f.ref.split(' · ')[0]:/entry/.test(f.at)?'Enters Cyprus':/exit/.test(f.at)?'Leaves Cyprus':'Passport read at the departure gate','travel',doc,maybe); } });
  const D=(m,d,h=0,i=0)=>SD_U(2026,m,d,h,i);
  add('limassol','kyr',D(5,11,14),'11 May','Card in this name pays for the hired car','travel','car',true);
  add('limassol','star',D(5,14,23),'14–15 May','Stops sending its position for 6 h 10 min, offshore','craft','ais');
  add('geneva','jet',D(6,4,7,20),'4 Jun, 07:20','Takes off for Larnaca','craft','adsb'); add('larnaca','jet',D(6,4,11),'4 Jun','Lands from Geneva','craft','adsb');
  add('limassol','acct',D(5,15,9,12),'15 May, 09:12','Is sent €240,000','site','bank');
  add('lyon','mer',0,'Office','Meridian’s office','site'); add('geneva','leman',0,'Office','Bank office','site');
  add('limassol','kyrenia',0,'Address','Registered address','site','registry'); add('limassol','pelagos',0,'Address','Same registered agent as Kyriakou','site','registry');
  return out.sort((a,b)=>(a.t||9e15)-(b.t||9e15));   // addresses have no date: last
}
// a flat projection, true to scale at 41° north
const EXM = {s:1100/37, top:48}; EXM.sy=EXM.s/Math.cos(41*Math.PI/180);
const exXY = (lon,lat)=>[lon*EXM.s, (EXM.top-lat)*EXM.sy];
const EXM_BOX = {x0:-9*EXM.s, x1:42*EXM.s, y0:(48-70)*EXM.sy, y1:(48-10)*EXM.sy};
// plain land north and south of the outline, so a tall window has no edge, and a patch over the seam where two outlines meet
const EXM_FILL = [[-9.5,70,51.9,42.5],[-10.5,28.3,10,42.5],[29.8,30.9,28,30.2]];
const exPoly = p=>p.map(q=>exXY(...q).map(v=>v.toFixed(1)).join()).join(' ');
const ExLand = React.memo(()=><>{[...AN_LAND, SD_LAND.Crete, SD_LAND.Cyprus].map((p,i)=><polygon key={i} points={exPoly(p)} className="ex-land"/>)}<polygon points={exPoly(AN_SEA2)} className="ex-sea"/>
  {EXM_FILL.map(([a,n,s,b],i)=>{ const [x,y]=exXY(a,n), [X,Y]=exXY(b,s); return <rect key={i} x={x} y={y} width={X-x} height={Y-y} className="ex-fillin"/>; })}</>);
const EX_LEGS = [['sbj','lyon','geneva',-.5],['sbj','lyon','athens',.14],['sbj','athens','larnaca',.14],['jet','geneva','larnaca',.18]];
const ExRoutes = ({on})=><>{EX_LEGS.filter(l=>on.includes(l[0])).map(([w,a,b,bend])=>{ const A=EX_PLACES.find(p=>p.id===a), B=EX_PLACES.find(p=>p.id===b), [x1,y1]=exXY(A.lon,A.lat), [x2,y2]=exXY(B.lon,B.lat);
  return <path key={w+a+b} className={'ex-route'+(w==='jet'?' is-jet':'')} d={`M${x1} ${y1}Q${(x1+x2)/2+(y2-y1)*bend} ${(y1+y2)/2-(x2-x1)*bend} ${x2} ${y2}`}/>; })}</>;

function ExMapBoard({counts, cur, onPick, routes}){
  const box=React.useRef(null), moved=React.useRef(false), [v,setV]=React.useState(null), [live,setLive]=React.useState(false);
  const clamp=o=>{ const el=box.current, W=el.clientWidth, H=el.clientHeight, B=EXM_BOX, k=Math.min(7, Math.max(o.k, W/(B.x1-B.x0), H/(B.y1-B.y0)));
    return {k, x:Math.min(-B.x0*k, Math.max(W-B.x1*k, o.x)), y:Math.min(-B.y0*k, Math.max(H-B.y1*k, o.y))}; };
  const fit=()=>{ const el=box.current; if(!el||!el.clientWidth||!el.clientHeight) return; const W=el.clientWidth, H=el.clientHeight, xy=EX_PLACES.map(p=>exXY(p.lon,p.lat)), xs=xy.map(p=>p[0]), ys=xy.map(p=>p[1]);
    const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys), k=Math.min((W-(W<560?220:240))/(x1-x0), (H-190)/(y1-y0)); setV(clamp({k, x:W/2-(x0+x1)/2*k, y:H/2-(y0+y1)/2*k})); };
  const fitRef=React.useRef(fit); fitRef.current=fit;
  React.useEffect(()=>{ const ob=new ResizeObserver(()=>{ if(!moved.current) fitRef.current(); else setV(o=>o&&clamp(o)); }); ob.observe(box.current); return ()=>ob.disconnect(); },[]);
  const zoom=(f,cx,cy)=>{ moved.current=true; setV(o=>{ const el=box.current; cx=cx??el.clientWidth/2; cy=cy??el.clientHeight/2; const k=clamp({...o,k:o.k*f}).k; return clamp({k, x:cx-(cx-o.x)*k/o.k, y:cy-(cy-o.y)*k/o.k}); }); };
  React.useEffect(()=>{ const el=box.current, h=e=>{ e.preventDefault(); if(e.ctrlKey||e.metaKey){ const r=el.getBoundingClientRect(); zoom(Math.exp(-e.deltaY*.01), e.clientX-r.left, e.clientY-r.top); } else { moved.current=true; setV(o=>clamp({...o,x:o.x-e.deltaX,y:o.y-e.deltaY})); } };
    el.addEventListener('wheel',h,{passive:false}); return ()=>el.removeEventListener('wheel',h); },[]);
  function down(e){ if(e.button||!v) return; const s={x:e.clientX,y:e.clientY}, o=v; let far=false; setLive(true);
    const mv=ev=>{ const dx=ev.clientX-s.x, dy=ev.clientY-s.y; if(!far && Math.hypot(dx,dy)<4) return; far=true; moved.current=true; setV(clamp({...o,x:o.x+dx,y:o.y+dy})); };
    const up=()=>{ window.removeEventListener('pointermove',mv); window.removeEventListener('pointerup',up); setLive(false); if(!far) onPick(null); };
    window.addEventListener('pointermove',mv); window.addEventListener('pointerup',up); }
  const show=p=>{ const el=box.current, [x,y]=exXY(p.lon,p.lat), X=v.x+x*v.k, Y=v.y+y*v.k; if(X<20||Y<20||X>el.clientWidth-20||Y>el.clientHeight-20){ moved.current=true; setV(o=>clamp({...o,x:el.clientWidth/2-x*o.k,y:el.clientHeight/2-y*o.k})); } };   // Tab reaches places off screen
  return (
    <div ref={box} className={'gx-board ex-board'+(live?' is-live':'')} role="group" aria-label="Map of places in the records" onPointerDown={down}>
      {v && <><svg width="100%" height="100%" aria-hidden="true"><g transform={`translate(${v.x} ${v.y}) scale(${v.k})`}><ExLand/>
          {[['France',2.6,46.9],['Italy',12.3,43.2],['Greece',22.4,40.7],['Türkiye',31.5,39.2],['Libya',17.5,29.6],['Mediterranean Sea',18.2,35.1],['Black Sea',34,43.2]].map(([t,a,c])=><text key={t} x={exXY(a,c)[0]} y={exXY(a,c)[1]} fontSize={13/v.k} textAnchor="middle" className="ex-label">{t}</text>)}
          <ExRoutes on={routes}/></g></svg>
        {EX_PLACES.filter(p=>counts[p.id]).map(p=>{ const [x,y]=exXY(p.lon,p.lat), o=v.k<4&&p.nudge||[0,0]; return (
          <button key={p.id} type="button" className={'ex-pin is-'+p.side} style={{left:v.x+x*v.k+o[0], top:v.y+y*v.k+o[1]}} aria-pressed={cur===p.id} aria-label={p.name+', '+counts[p.id]+(counts[p.id]===1?' record':' records')}
            onPointerDown={e=>e.stopPropagation()} onFocus={()=>show(p)} onClick={()=>onPick(cur===p.id?null:p.id)}><i className="tnum">{counts[p.id]}</i><span>{p.name}</span></button>); })}</>}
      {routes.length>0 && <div className="ex-legend">{routes.includes('sbj')&&<span><i></i>Delacroix’s flights</span>}{routes.includes('jet')&&<span><i className="is-jet"></i>9H-VJX, 4 June</span>}</div>}
      <div className="gx-zoom" onPointerDown={e=>e.stopPropagation()}>
        <button type="button" className="btn btn-secondary btn-icon btn-sm" aria-label="Zoom in" title="Zoom in" onClick={()=>zoom(1.4)}><Icon name="plus" size={14}/></button>
        <button type="button" className="btn btn-secondary btn-icon btn-sm" aria-label="Zoom out" title="Zoom out" onClick={()=>zoom(1/1.4)}><Icon name="minus" size={14}/></button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={()=>{ moved.current=false; fit(); }}>Fit</button>
      </div>
    </div>);
}

const exRecs = n=>n+(n===1?' record':' records');
function ExMapRow({e, onDoc}){
  const body=<><Icon name={EX_KIND[e.kind].icon} size={15}/><span className="gx-row__b"><b>{e.text}</b><span>{e.w}{e.maybe?' · Not confirmed':''}</span></span></>;
  return <li>{e.doc ? <button type="button" className="gx-row" onClick={()=>onDoc(e.doc)}>{body}<Icon name="chevron_right" size={14}/></button> : <div className="gx-row is-flat">{body}</div>}</li>;
}
function ExMap(){
  const [tries,setTries]=React.useState(0), phase=usePhase('exmap|'+EX.n+'|'+tries);
  const [err,setErr]=React.useState(()=>{ const f=!!window.__failNextMap; window.__failNextMap=false; return f; });
  const [kinds,setKinds]=React.useState(Object.keys(EX_KIND)), [doc,setDoc]=React.useState(null);
  const sel=EX.sel, n=sel&&GX_BY[sel], place=EX_PLACES.find(p=>p.id===EX.place), all=exEvents(), on=all.filter(e=>kinds.includes(e.kind)), mine=on.filter(e=>!sel||e.who===sel), here=mine.filter(e=>!place||e.place===place.id);
  const counts={}; mine.forEach(e=>{ counts[e.place]=(counts[e.place]||0)+1; });
  const panel=React.useRef(null); React.useEffect(()=>{ setDoc(null); if(panel.current) panel.current.scrollTop=0; },[EX.sel, EX.place]);
  const everything=()=>setKinds(Object.keys(EX_KIND)), off=3-kinds.length, groups=(l,k)=>l.reduce((o,e)=>{ const g=o.find(x=>x.id===e[k]); g?g.l.push(e):o.push({id:e[k], l:[e]}); return o; },[]);
  const routes=[...(kinds.includes('travel')&&(!sel||sel==='sbj')?['sbj']:[]), ...(kinds.includes('craft')&&(!sel||sel==='jet')?['jet']:[])];
  const back=(o,label)=><button type="button" className="btn btn-ghost btn-sm gx-back" onClick={()=>exSet(o)}><Icon name="chevron_left" size={14}/>{label}</button>;
  const missing=EX.q && !sel && !place, anywhere=n&&all.some(e=>e.who===sel);
  return (
    <div className="gx">
      <div className="gx-main">
        {!err && <div className="gx-bar">
          <Menu label="What the map shows" width={250} align="start" trigger={({props})=><button {...props} type="button" className="btn btn-secondary"><Icon name="filter" size={14}/>Show{off>0 && <span className="gx-count">{off} hidden</span>}</button>}
            items={Object.entries(EX_KIND).map(([k,t])=>({type:'checkbox', label:t.label, checked:kinds.includes(k), onSelect:()=>setKinds(l=>l.includes(k)?l.filter(x=>x!==k):[...l,k])}))}/>
          {off>0 && <button type="button" className="btn btn-ghost" onClick={everything}>Show everything</button>}
        </div>}
        <Loading phase={phase} label="Loading the map" skeleton={<div className="gx-skel ex-board">{[[14,24],[18,18],[58,56],[83,72],[80,78]].map(([l,t])=><Skel key={l} w={28} h={28} r="50%" style={{position:'absolute',left:l+'%',top:t+'%'}}/>)}</div>}>
          {err ? <div className="gx-none"><EmptyState icon="alert" title="Couldn’t load the map" action={<button type="button" className="btn btn-secondary" onClick={()=>{ setErr(false); setTries(t=>t+1); }}>Try again</button>}>Your search is still here, and Data and Graph still work.</EmptyState></div>
            : <ExMapBoard counts={counts} cur={EX.place} routes={routes} onPick={id=>exSet({place:id, ...(id?{q:''}:{})})}/>}
        </Loading>
      </div>
      <aside ref={panel} className="gx-side" aria-label="Details" aria-live="polite">
        {phase!=='ready' ? <div className="gx-side__in"><SkeletonText lines={6}/></div>
        : err ? null
        : doc ? <AnReader doc={doc} onBack={()=>setDoc(null)} backLabel="Back"/>
        : n ? <div className="gx-side__in">
            {place ? back({place:null},'All places for this name') : back({sel:null, pick:EX.pick+1},'All places')}
            <h2 className="gx-h">{n.name}{place?' in '+place.name:''}</h2>
            <div className="gx-meta"><GxTypeIcon n={n} size={14}/><span>{n.sub}</span></div>
            <div className="gx-acts"><button type="button" className="btn btn-primary" onClick={()=>exTo('graph')}><Icon name="graph-outline" size={14}/>Show in graph</button><button type="button" className="btn btn-secondary" onClick={()=>{ EX.place=null; exTo('data'); }}><Icon name="database" size={14}/>See the data</button></div>
            {here.length ? groups(here,'place').map(g=><React.Fragment key={g.id}>{!place && <h3 className="gx-h3">{EX_PLACES.find(p=>p.id===g.id).name}</h3>}<ul className="gx-list">{g.l.map(e=><ExMapRow key={e.id} e={e} onDoc={setDoc}/>)}</ul></React.Fragment>)
              : !anywhere ? <EmptyState size="sm" title="Not on this map.">{EX_AWAY[sel]||'No place is recorded for this name.'}</EmptyState>
              : <EmptyState size="sm" title={off?'Hidden by what you chose in Show.':'Nothing recorded here for this name.'}/>}
          </div>
        : place ? <div className="gx-side__in">
            {back({place:null},'All places')}
            <h2 className="gx-h">{place.name}</h2>
            <div className="gx-meta"><span>{exRecs(here.length)}, {groups(here,'who').length} {groups(here,'who').length===1?'name':'names'}</span></div>
            <div className="gx-acts"><button type="button" className="btn btn-secondary" onClick={()=>exTo('data')}><Icon name="database" size={14}/>See the data</button></div>
            {here.length ? groups(here,'who').map(g=><React.Fragment key={g.id}><h3 className="gx-h3"><button type="button" className="ex-who" onClick={()=>exSet({sel:g.id, place:null, pick:EX.pick+1})}><GxTypeIcon n={GX_BY[g.id]} size={14}/>{GX_BY[g.id].name}</button></h3><ul className="gx-list">{g.l.map(e=><ExMapRow key={e.id} e={e} onDoc={setDoc}/>)}</ul></React.Fragment>)
              : <EmptyState size="sm" title={off?'Hidden by what you chose in Show.':'Nothing recorded here.'}/>}
          </div>
        : <div className="gx-side__in">
            <h2 className="gx-h">What happened where</h2>
            {missing && <p role="status" className="gx-text">No place or name here matches “{EX.q}”, so this shows everything.</p>}
            <p className="gx-text">Travel, aircraft and vessels, and addresses that have a place in the records. Pick a place to see what’s behind it.</p>
            <h3 className="gx-h3">Places</h3>
            {mine.length ? <ul className="gx-list">{EX_PLACES.filter(p=>counts[p.id]).sort((a,b)=>counts[b.id]-counts[a.id]).map(p=><li key={p.id}><button type="button" className="gx-row" onClick={()=>exSet({place:p.id, q:''})}><Icon name="pin_loc" size={15}/><span className="gx-row__b"><b>{p.name}</b><span>{exRecs(counts[p.id])}</span></span><Icon name="chevron_right" size={14}/></button></li>)}</ul>
              : <><EmptyState size="sm" title="Everything is hidden."/><button type="button" className="btn btn-secondary btn-sm" onClick={everything}>Show everything</button></>}
            <p className="gx-text">The map is a sketch, not to survey accuracy. London, Paris and Dubai are outside it, and records with no place aren’t shown.</p>
          </div>}
      </aside>
    </div>);
}

Object.assign(window, { EX, ExplorerPage, ExSwitch, ExSearchBox, ExAsk, ExMap, exHome, exOpen, exTo, exView, exLanding, exAsking, exPref, useExTick, useRoomFor });
