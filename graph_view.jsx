// graph_view.jsx — the graph explorer (D-170): people, organizations, phones, accounts, vessels and aircraft, and what connects them.
// GxCanvas draws it (pan, zoom, drag, arrow keys). GxExplorer adds the search box, filters and side panel: Explorer › Graph.
// Every connection rests on sources; the panel says how sure we are and opens the passage. Counts are taken from the records.

const GX_TYPE = {person:{label:'People', icon:'user'}, org:{label:'Organizations', icon:'domain'}, phone:{label:'Phones', icon:'phone'}, account:{label:'Bank accounts', icon:'bank'}, craft:{label:'Vessels and aircraft', icon:'ferry'}};
const GX_CONF = ['Confirmed','Likely','Possible'];
// x, y = where it starts on a 1100 × 680 board. more = the neighbour it is tucked behind until expanded.
const GX_NODES = [
  {id:'sbj', type:'person', name:'Marcus A. Delacroix', x:545, y:318, ent:'sbj', sub:'Finance director, Meridian Logistics', about:'Runs Meridian’s finances and gives the instructions for its outgoing payments. He is the person this case is about.', re:/delacroix|900123/i},
  {id:'mer', type:'org', name:'Meridian Logistics', x:330, y:430, ent:'mer', sub:'Freight forwarder, Lyon', about:'Money from Helios comes in here, and payments to Limassol, Dubai and Geneva go out.', re:/meridian/i},
  {id:'num', type:'phone', name:'+357 96 555 018', x:742, y:208, ent:'num', sub:'Cyprus mobile, owner unknown', about:'The number Delacroix’s phone is in touch with most, often late at night. No subscriber record is held for it.', re:/96 ?555 ?018|cyprus mobile/i},
  {id:'acct', type:'account', name:'Limassol acct ••4471', x:625, y:545, sub:'Bank account, Cyprus', about:'Received the €240,000 retainer on 15 May. We can see what Meridian pays in, not where it goes next.', re:/limassol|4471/i},
  {id:'kyr', type:'person', name:'A. Kyriakou', x:855, y:408, ent:'kyr', sub:'Holder of the Limassol account', about:'Named as the holder of the Limassol account. May also be the person using the Cyprus mobile, which isn’t confirmed.', re:/kyriakou/i},
  {id:'kyrenia', type:'org', name:'Kyrenia Marine Ltd', x:1005, y:255, ent:'kyrenia', sub:'Yacht owner, Limassol', about:'Owns the yacht KYRENIA STAR. A sister company operates the aircraft 9H-VJX. Meridian pays it regularly.', re:/kyrenia marine|kyrenia(?! star)/i},
  {id:'leman', type:'org', name:'Banque Léman', x:365, y:200, ent:'leman', sub:'Private bank, Geneva', about:'Holds Meridian’s Swiss accounts. Its staff met Delacroix in Geneva on 2–3 May.', re:/l[ée]man/i},
  {id:'hale', type:'person', name:'Richard Hale', x:165, y:225, ent:'hale', sub:'CFO, Helios Holdings', about:'Signs off payments at Helios. He took the same flights as Delacroix twice in May, on separate bookings.', re:/\bhale\b/i},
  {id:'heli', type:'org', name:'Helios Holdings', x:105, y:425, sub:'Holding company, London', about:'The largest source of money coming into Meridian. Only wire records it handed over voluntarily are held.', re:/helios/i},
  {id:'vasquez', type:'org', name:'Vasquez Trading FZE', x:255, y:600, ent:'vasquez', sub:'Trading company, Dubai', about:'Invoices Meridian for freight and is paid in dirhams.', re:/vasquez/i},
  {id:'jet', type:'craft', name:'9H-VJX', x:845, y:75, icon:'airplane', sub:'Business jet, Kyrenia Air Charter', about:'Flies between Geneva and Larnaca. Passenger lists aren’t held.', re:/9h-?vjx/i},
  {id:'star', type:'craft', name:'KYRENIA STAR', x:1010, y:545, sub:'Motor yacht', about:'Stopped sending its position off Limassol on the night before the transfer.', re:/kyrenia star/i},
  {id:'martel', type:'org', name:'Cabinet Martel', x:535, y:85, more:'sbj', sub:'Law firm, Paris', about:'A lawyer’s office Delacroix calls in working hours. Calls with a lawyer may be privileged.', re:/martel/i},
  {id:'frmob', type:'phone', name:'+33 6 12 00 4480', x:668, y:60, more:'sbj', sub:'French mobile', about:'Also the contact number on a passenger booking for Julien Martel, on Delacroix’s flight to Athens.', re:/12 ?00 ?4480/},
  {id:'atlas', type:'org', name:'Atlas Freight Inc', x:430, y:625, more:'mer', sub:'Freight customer, US', about:'Pays Meridian in dollars for freight.', re:/atlas/i},
  {id:'pelagos', type:'org', name:'Pelagos Consulting Ltd', x:800, y:610, more:'kyr', sub:'Company, Limassol', about:'Uses the same registered agent as Kyriakou and receives round sums every quarter.', re:/pelagos/i},
];
const GX_BY = Object.fromEntries(GX_NODES.map(n=>[n.id,n]));
const gxCalls = n=>SD_CALLS.filter(c=>c.other===n), gxNight = l=>l.filter(c=>SD_NIGHT.includes(new Date(c.t).getUTCHours())).length;
const gxTx = (cp, dir)=>SD_TX.filter(t=>t.ds==='ds-meridian-bank' && t.cp===cp && t.dir===dir);
const gxSum = l=>sdEur(l.reduce((s,t)=>s+t.eur,0));
let GX_E = null;
// w: 1–3, how much evidence there is (line weight). ev: [source id, what it shows]
function gxEdges(){
  if(GX_E) return GX_E;
  const num=gxCalls(SD_CY_NUM), lim=gxTx('Limassol acct ••4471','Out'), hel=gxTx('Helios Holdings Ltd','In'), vas=gxTx('Vasquez Trading FZE','Out'), kym=gxTx('Kyrenia Marine Ltd','Out'), lem=gxTx('Banque Léman','Out'), atl=gxTx('Atlas Freight Inc','In');
  const hc=gxCalls('+44 7700 900456'), lc=gxCalls('+41 22 700 3115'), mc=gxCalls('+33 1 70 36 5521'), fc=gxCalls('+33 6 12 00 4480');
  const E=(id,a,b,label,conf,w,text,ev,gap)=>({id,a,b,label,conf,w,text,ev,gap});
  return GX_E=[
    E('sbj-num','sbj','num',num.length+' calls and messages','Confirmed',3,['Delacroix’s phone is in touch with this number more than any other: '+num.length+' calls and messages, '+gxNight(num)+' of them between 22:00 and 02:00.','On 14 May, the night before the €240,000 transfer, they spoke at 22:38, 23:12 and 23:29. The email telling Meridian to pay was sent at 22:51.'],[['may','Calls on 14 May'],['jun','Calls through June'],['ev','The same number in the handset log']],'What was said. Call records don’t include it.'),
    E('sbj-mer','sbj','mer','Finance director','Confirmed',3,['Delacroix is Meridian’s finance director. Under the retainer agreement, payments go out on his written instruction.'],[['retainer','His signature for Meridian'],['wire','His instruction to pay']]),
    E('mer-acct','mer','acct',lim.length+' payments, '+gxSum(lim),'Confirmed',3,['Meridian paid this account '+lim.length+' times between January and June, '+gxSum(lim)+' in all. The largest was €240,000 on 15 May, with the reference “Consulting retainer Q2”.'],[['bank',lim.length+' payments'],['wire','The instruction for the largest one']],'Where the money goes next. The bank export only covers Meridian’s side.'),
    E('acct-kyr','acct','kyr','Account holder','Likely',2,['Kyriakou is recorded as the holder of this account. The record that shows it is restricted, so ask its owner before relying on it.'],[['form','Bank record']]),
    E('num-kyr','num','kyr','May be the same person','Likely',1,['A colleague linked this number to Kyriakou in an investigation. The link has been proposed for sharing and isn’t approved yet.'],[['form','Bank record']],'Who the number is registered to. The request to the Cyprus carrier is still open.'),
    E('kyr-sbj','kyr','sbj','Paid for his car hire','Possible',1,['A car hired in Limassol in the name “Delacroix M” was paid for with a card in Kyriakou’s name, on the dates Delacroix was in Cyprus.'],[['car','The card used to pay'],['travel','His dates in Cyprus']],'Whether the driver was Delacroix. The licence number is cut off.'),
    E('hale-heli','hale','heli','Chief financial officer','Confirmed',2,['Hale is the chief financial officer of Helios and presents its budgets to the board.'],[['board','Minutes, 16 May']]),
    E('hale-sbj','hale','sbj','Travelled together, '+hc.length+' calls','Likely',2,['Hale and Delacroix were on the same flights to Geneva on 2 May and to Cyprus on 11 May, and stayed in the same hotels. They booked separately.','Their phones also show '+hc.length+' calls and messages. In the payment email, Delacroix says Hale had agreed to skip the second signature.'],[['travel','Shared flights'],['wire','“I have cleared it with R. Hale”']]),
    E('heli-mer','heli','mer',hel.length+' payments, '+gxSum(hel),'Confirmed',3,['Helios paid Meridian '+hel.length+' times between January and June, '+gxSum(hel)+' in all. A good number are just under €10,000.'],[['bank','Payments received'],['helios','Helios’s own list']]),
    E('mer-leman','mer','leman',lem.length+' payments, '+gxSum(lem),'Confirmed',2,['Meridian moved '+gxSum(lem)+' to Banque Léman in '+lem.length+' payments. The bank holds Meridian’s Swiss accounts.'],[['bank',lem.length+' payments']]),
    E('sbj-leman','sbj','leman','Met in Geneva, '+lc.length+' calls','Likely',1,['Delacroix was in Geneva on 2–3 May, and his phone shows '+lc.length+' calls and messages with the bank.'],[['travel','Geneva, 2–3 May'],['may','Calls with the bank']]),
    E('mer-vasquez','mer','vasquez',vas.length+' payments, '+gxSum(vas),'Confirmed',2,['Meridian paid Vasquez '+vas.length+' times for freight, '+gxSum(vas)+' in all.'],[['bank',vas.length+' payments']]),
    E('mer-kyrenia','mer','kyrenia',kym.length+' payments, '+gxSum(kym),'Confirmed',2,['Meridian pays Kyrenia Marine small amounts often: '+kym.length+' payments, '+gxSum(kym)+' in all.'],[['bank',kym.length+' payments']]),
    E('kyrenia-kyr','kyrenia','kyr','Same registered address','Possible',1,['Kyriakou uses Kyrenia Marine’s registered address for correspondence. Many companies can share one address, so this is weak on its own.'],[['registry','Registered address']],'Who owns Kyrenia Marine. The extract doesn’t list shareholders.'),
    E('kyrenia-star','kyrenia','star','Owns','Confirmed',1,['Kyrenia Marine owns the yacht, which stopped sending its position off Limassol for 6 hours 10 minutes on the night before the transfer.'],[['registry','Ownership'],['ais','The gap, 14–15 May']]),
    E('kyrenia-jet','kyrenia','jet','Sister company operates','Confirmed',1,['Kyrenia Air Charter, a sister company, operates the jet.'],[['registry','Sister company'],['adsb','Track, 4 June']]),
    E('jet-sbj','jet','sbj','Left 39 minutes after him','Possible',1,['On 4 June Delacroix’s passport was read at a Geneva departure gate at 06:41. The jet took off for Larnaca at 07:20.'],[['adsb','Take-off, 07:20']],'Whether he was on board. No passenger list is held.'),
    E('sbj-martel','sbj','martel',mc.length+' calls','Confirmed',1,['Delacroix’s phone shows '+mc.length+' calls and messages with this law firm, all in working hours. Check for privilege before opening anything connected to it.'],[['may','Calls in May']]),
    E('sbj-frmob','sbj','frmob',fc.length+' calls','Confirmed',1,['Delacroix’s phone shows '+fc.length+' calls and messages with this number.'],[['may','Calls in May'],['travel','The number on a booking']]),
    E('martel-frmob','martel','frmob','Same surname on a booking','Possible',1,['The number is the contact for a passenger called Julien Martel. Whether he works at the law firm isn’t known.'],[['travel','Booking, 11 May']]),
    E('mer-atlas','atlas','mer',atl.length+' payments, '+gxSum(atl),'Confirmed',2,['Atlas paid Meridian '+atl.length+' times for freight, '+gxSum(atl)+' in all.'],[['bank','Payments received']]),
    E('pelagos-kyr','pelagos','kyr','Same registered agent','Possible',1,['Pelagos and Kyriakou use the same registered agent. This is a lead, not a link: agents act for many clients.'],[['registry','Registered agent']]),
  ];
}
const gxFind = q=>GX_NODES.find(n=>n.re.test(q||''));
const gxOf = (id, es)=>es.filter(e=>e.a===id||e.b===id), gxOther = (e,id)=>e.a===id?e.b:e.a;
function gxPath(from, to){   // shortest chain of connections
  const prev={[from]:null}, queue=[from], es=gxEdges();
  while(queue.length){ const at=queue.shift(); if(at===to) break; gxOf(at,es).forEach(e=>{ const o=gxOther(e,at); if(!(o in prev)){ prev[o]={at,e}; queue.push(o); } }); }
  if(!(to in prev)) return null; const nodes=[to], edges=[]; for(let p=prev[to];p;p=prev[p.at]){ nodes.unshift(p.at); edges.unshift(p.e); } return {nodes, edges};
}
const GxTypeIcon = ({n, size=13})=><Icon name={n.icon||GX_TYPE[n.type].icon} size={size}/>;

// ---- the drawing ----
// sel: {n:id} | {e:id} | {path:{nodes,edges}} | null. compact = a figure inside an answer (no wheel, no board controls beyond zoom)
function GxCanvas({ids, edges, sel, setSel, compact, label, hiddenBy={}}){
  const box=React.useRef(null), drag=React.useRef(null), moved=React.useRef(false);
  const [pos,setPos]=React.useState({}), [v,setV]=React.useState(null), [live,setLive]=React.useState(false);
  const at=id=>pos[id]||[GX_BY[id].x,GX_BY[id].y];
  const deg=id=>gxOf(id,edges).length, rad=id=>12+Math.min(7,deg(id))*4.2;
  const fit=React.useCallback(()=>{ const el=box.current; if(!el||!ids.length) return; const W=el.clientWidth, H=el.clientHeight; if(!W||!H) return;
    const xs=ids.map(i=>at(i)[0]), ys=ids.map(i=>at(i)[1]), x0=Math.min(...xs)-90, x1=Math.max(...xs)+90, y0=Math.min(...ys)-50, y1=Math.max(...ys)+(compact?74:96);
    const k=Math.min(1.35, W/(x1-x0), H/(y1-y0)); setV({k, x:(W-(x1-x0)*k)/2-x0*k, y:(H-(y1-y0)*k)/2-y0*k}); },[ids.join(), pos]);
  const fitRef=React.useRef(fit); fitRef.current=fit;
  React.useEffect(()=>{ moved.current=false; fitRef.current(); },[ids.join()]);
  React.useEffect(()=>{ const ob=new ResizeObserver(()=>{ if(!moved.current) fitRef.current(); }); ob.observe(box.current); return ()=>ob.disconnect(); },[]);
  const zoom=(f,cx,cy)=>{ moved.current=true; setV(o=>{ const el=box.current, k=Math.max(.35,Math.min(2.4,o.k*f)); cx=cx??el.clientWidth/2; cy=cy??el.clientHeight/2; return {k, x:cx-(cx-o.x)*k/o.k, y:cy-(cy-o.y)*k/o.k}; }); };
  // scroll moves the board, pinch or Ctrl + scroll zooms; inside an answer the page keeps scrolling
  React.useEffect(()=>{ if(compact) return; const el=box.current; const h=e=>{ e.preventDefault(); if(e.ctrlKey||e.metaKey){ const r=el.getBoundingClientRect(); zoom(Math.exp(-e.deltaY*.01), e.clientX-r.left, e.clientY-r.top); } else { moved.current=true; setV(o=>({...o,x:o.x-e.deltaX,y:o.y-e.deltaY})); } };
    el.addEventListener('wheel',h,{passive:false}); return ()=>el.removeEventListener('wheel',h); },[compact]);
  function down(e, id){ if(e.button) return; e.stopPropagation(); const p=id?at(id):[v.x,v.y]; drag.current={id, sx:e.clientX, sy:e.clientY, p, far:false}; setLive(true);
    const mv=ev=>{ const d=drag.current, dx=ev.clientX-d.sx, dy=ev.clientY-d.sy; if(!d.far && Math.hypot(dx,dy)<4) return; d.far=true; moved.current=true;
      if(d.id) setPos(o=>({...o,[d.id]:[d.p[0]+dx/v.k, d.p[1]+dy/v.k]})); else setV(o=>({...o,x:d.p[0]+dx,y:d.p[1]+dy})); };
    const up=()=>{ window.removeEventListener('pointermove',mv); window.removeEventListener('pointerup',up); setLive(false); if(!id && !drag.current.far) setSel(null); setTimeout(()=>{ drag.current=null; },0); };
    window.addEventListener('pointermove',mv); window.addEventListener('pointerup',up); }
  const ARROW={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const key=(e,id)=>{ const a=ARROW[e.key]; if(!a) return; e.preventDefault(); e.stopPropagation(); moved.current=true; const p=at(id); setPos(o=>({...o,[id]:[p[0]+a[0]*12,p[1]+a[1]*12]})); };
  const pathE=sel&&sel.path ? sel.path.edges.map(e=>e.id) : [], pathN=sel&&sel.path ? sel.path.nodes : [];
  const onE=e=>sel&&(sel.e===e.id||pathE.includes(e.id)), nearE=e=>onE(e)||(sel&&sel.n&&(e.a===sel.n||e.b===sel.n));
  const selE=sel&&sel.e&&edges.find(e=>e.id===sel.e);
  const state=id=>{ if(!sel) return ''; if(sel.n===id||pathN.includes(id)||(selE&&(selE.a===id||selE.b===id))) return ' is-on'; return sel.n&&gxOf(id,edges).some(e=>gxOther(e,id)===sel.n) ? ' is-near' : ' is-dim'; };
  const inv=v?Math.max(compact?.95:.85, Math.min(compact?1.8:1.2,(compact?.92:1)/v.k)):1;
  return (
    <div ref={box} className={'gx-board'+(live?' is-live':'')} role="group" aria-label={label} onPointerDown={e=>v&&down(e)}>
      {v && <div className="gx-world" style={{transform:'translate('+v.x+'px,'+v.y+'px) scale('+v.k+')'}}>
        <svg className="gx-lines" width="1" height="1" aria-hidden="true">
          {[...edges].sort((a,b)=>(nearE(a)?1:0)-(nearE(b)?1:0)).map(e=>{ const [x1,y1]=at(e.a),[x2,y2]=at(e.b); return (
            <g key={e.id} className={'gx-e'+(onE(e)?' is-on':nearE(e)?' is-near':sel?' is-dim':'')} onPointerDown={ev=>ev.stopPropagation()} onClick={()=>setSel({e:e.id})}>
              <title>{GX_BY[e.a].name+' and '+GX_BY[e.b].name+': '+e.label}</title>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={16/v.k}/>
              <line className="gx-e__l" x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={onE(e)?6:1+e.w*.7} strokeDasharray={e.conf==='Possible'?'5 6':undefined}/></g>); })}
        </svg>
        {selE && (()=>{ const [x1,y1]=at(selE.a),[x2,y2]=at(selE.b), f=y2>=y1?.6:.4;   // nearer the lower circle: names sit under circles, so the upper one's name is in the way
          return <span className="gx-elabel" style={{left:x1+(x2-x1)*f,top:y1+(y2-y1)*f,transform:'translate(-50%,-50%) scale('+inv+')'}}>{selE.label}</span>; })()}
        {ids.map(id=>{ const n=GX_BY[id], [x,y]=at(id), r=rad(id); return (
          <button key={id} type="button" className={'gx-n'+state(id)} style={{left:x-r,top:y-r,width:r*2,height:r*2}} aria-pressed={!!(sel&&sel.n===id)} aria-label={n.name+', '+deg(id)+(deg(id)===1?' connection':' connections')}
            onPointerDown={e=>down(e,id)} onClick={()=>{ if(!(drag.current&&drag.current.far)) setSel({n:id}); }} onKeyDown={e=>key(e,id)}>
            {hiddenBy[id]>0 && <span className="gx-n__more" title={hiddenBy[id]+' more not shown'}>+{hiddenBy[id]}</span>}
            <span className="gx-n__t" style={{transform:'translateX(-50%) scale('+inv+')'}}><GxTypeIcon n={n}/>{n.name}</span>
          </button>); })}
      </div>}
      <div className="gx-zoom" onPointerDown={e=>e.stopPropagation()}>
        <button type="button" className="btn btn-secondary btn-icon btn-sm" aria-label="Zoom in" title="Zoom in" onClick={()=>zoom(1.25)}><Icon name="plus" size={14}/></button>
        <button type="button" className="btn btn-secondary btn-icon btn-sm" aria-label="Zoom out" title="Zoom out" onClick={()=>zoom(.8)}><Icon name="minus" size={14}/></button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={()=>{ moved.current=false; fitRef.current(); }}>Fit</button>
      </div>
    </div>);
}

const GX_CONF_TONE = {Confirmed:{color:'var(--success-foreground)',tint:'var(--success-subtle)'}, Likely:{color:'var(--accent-active)',tint:'var(--accent-subtle)'}, Possible:{color:'var(--warning-foreground)',tint:'var(--warning-subtle)'}};
const GxConf = ({c})=><StatusPill sm m={{label:c, ...GX_CONF_TONE[c]}}/>;
function GxConnRow({e, from, onPick}){
  const o=from?GX_BY[gxOther(e,from)]:null;
  return <li><button type="button" className="gx-row" onClick={()=>onPick(e)}>
    <span className="gx-row__b"><b>{o?o.name:GX_BY[e.a].name+' → '+GX_BY[e.b].name}</b><span>{e.label}</span></span><GxConf c={e.conf}/></button></li>;
}
// what a connection rests on; shared by the panel and by answers
function GxEdgeText({e}){ return <>{e.text.map(t=><p key={t}>{t}</p>)}{e.gap && <p><b>Not known:</b> {e.gap}</p>}</>; }

let GX_FAILED = false;   // the first attempt to load more around Kyriakou fails, to show that state
// focus = the name picked outside (the header search); pick counts those picks. onSel reports a name picked here, so it stays when you switch view
function GxExplorer({q, start, focus, pick=0, onSel, onMap}){
  const phase=usePhase('gx|'+q);
  const first=start||(focus?{n:focus}:null), hit=(focus&&GX_BY[focus])||gxFind(q);
  const [open,setOpen]=React.useState(()=>[...new Set([hit, ...(start&&start.path?start.path.nodes.map(i=>GX_BY[i]):[])].map(x=>x&&x.more).filter(Boolean))]);
  const [hide,setHide]=React.useState([]), [types,setTypes]=React.useState(Object.keys(GX_TYPE)), [conf,setConf]=React.useState(GX_CONF);
  const [sel,setSelRaw]=React.useState(first||(hit?{n:hit.id}:null));
  const [doc,setDoc]=React.useState(null), [load,setLoad]=React.useState(null);
  const setSel=s=>{ setSelRaw(s); setDoc(null); setLoad(null); if(onSel && (!s||s.n)) onSel(s?s.n:null); };
  const panel=React.useRef(null); React.useEffect(()=>{ if(panel.current) panel.current.scrollTop=0; },[sel, doc]);
  const timer=React.useRef(0); React.useEffect(()=>()=>clearTimeout(timer.current),[]);
  const all=gxEdges().filter(e=>conf.includes(e.conf)), ok=n=>types.includes(n.type)&&!hide.includes(n.id);
  const ids=GX_NODES.filter(n=>ok(n)&&(!n.more||open.includes(n.more))).map(n=>n.id), es=all.filter(e=>ids.includes(e.a)&&ids.includes(e.b));
  const hiddenBy=Object.fromEntries(ids.map(id=>[id, open.includes(id)?0:GX_NODES.filter(n=>n.more===id&&ok(n)).length]));
  const live=!sel ? null : sel.n ? (ids.includes(sel.n)?sel:null) : sel.e ? (es.some(e=>e.id===sel.e)?sel:null) : (sel.path.nodes.every(i=>ids.includes(i))&&sel.path.edges.every(x=>es.some(e=>e.id===x.id))?sel:null);
  const n=live&&live.n&&GX_BY[live.n], e=live&&live.e&&es.find(x=>x.id===live.e), path=live&&live.path;
  function expand(id){ setLoad({id}); timer.current=setTimeout(()=>{ if(id==='kyr'&&!GX_FAILED){ GX_FAILED=true; setLoad({id,err:true}); } else { setLoad(null); setOpen(o=>[...o,id]); } }, simLatency()); }
  function linkTo(to){ if(!to) return; const p=gxPath(n.id,to); if(!p) return; const need=p.nodes.map(i=>GX_BY[i].more).filter(Boolean); setOpen(o=>[...new Set([...o,...need])]); setTypes(Object.keys(GX_TYPE)); setConf(GX_CONF); setHide([]); setSel({path:p}); }
  const seen=React.useRef(pick);
  React.useEffect(()=>{ if(seen.current===pick) return; seen.current=pick; const f=focus&&GX_BY[focus]; setDoc(null); setLoad(null); if(!f){ setSelRaw(null); return; }
    if(f.more) setOpen(o=>[...new Set([...o,f.more])]); setHide(h=>h.filter(x=>x!==f.id)); setTypes(t=>[...new Set([...t,f.type])]); setSelRaw({n:f.id}); },[pick]);
  const miss=q && !gxFind(q);
  const tog=(l,set,k)=>set(l.includes(k)?l.filter(x=>x!==k):[...l,k]);
  const off=(Object.keys(GX_TYPE).length-types.length)+(3-conf.length)+hide.length;
  const lead=(title, preview)=>window.sdInvGlobal&&sdInvGlobal() && <button type="button" className="btn btn-secondary" onClick={()=>sdInvAdd({kind:'entity', title, source:'Explorer · Graph', preview})}><Icon name="briefcase-search" size={14}/>Add to investigation</button>;
  const askAbout=t=>window.__canAsk&&window.__canAsk() && <button type="button" className="btn btn-secondary" onClick={()=>window.__runAISearch(t)}><Icon name="sparkle" size={14}/>Ask about this</button>;
  const back=(to,label)=><button type="button" className="btn btn-ghost btn-sm gx-back" onClick={to}><Icon name="chevron_left" size={14}/>{label}</button>;

  return (
    <div className="gx">
      <div className="gx-main">
        <div className="gx-bar">
          <Menu label="What the graph shows" width={250} align="start" trigger={({props})=><button {...props} type="button" className="btn btn-secondary"><Icon name="filter" size={14}/>Show{off>0 && <span className="gx-count">{off} hidden</span>}</button>}
            items={[{group:'Kinds'}, ...Object.entries(GX_TYPE).map(([k,t])=>({type:'checkbox', label:t.label, checked:types.includes(k), onSelect:()=>tog(types,setTypes,k)})),
              {group:'How sure we are'}, ...GX_CONF.map(c=>({type:'checkbox', label:c, checked:conf.includes(c), onSelect:()=>tog(conf,setConf,c)}))]}/>
          {off>0 && <button type="button" className="btn btn-ghost" onClick={()=>{ setTypes(Object.keys(GX_TYPE)); setConf(GX_CONF); setHide([]); }}>Show everything</button>}
        </div>
        <Loading phase={phase} label="Loading connections" skeleton={<div className="gx-skel">{[[50,46,84],[28,60,60],[68,30,54],[74,64,50],[20,28,44],[46,78,40]].map(([l,t,s])=><Skel key={l} w={s} h={s} r="50%" style={{position:'absolute',left:l+'%',top:t+'%'}}/>)}</div>}>
          {ids.length ? <GxCanvas ids={ids} edges={es} sel={live} setSel={setSel} hiddenBy={hiddenBy} label="Graph of people, organizations and things"/>
            : <div className="gx-none"><EmptyState icon="graph-outline" title="Everything is hidden" action={<button type="button" className="btn btn-secondary" onClick={()=>{ setTypes(Object.keys(GX_TYPE)); setConf(GX_CONF); setHide([]); }}>Show everything</button>}>Every kind is switched off in Show.</EmptyState></div>}
        </Loading>
      </div>
      <aside ref={panel} className="gx-side" aria-label="Details" aria-live="polite">
        {phase!=='ready' ? <div className="gx-side__in"><SkeletonText lines={6}/></div>
        : doc ? <AnReader doc={doc} onBack={()=>setDoc(null)} backLabel="Back"/>
        : e ? <div className="gx-side__in">
            {back(()=>setSel(null),'All connections')}
            <h2 className="gx-h">{GX_BY[e.a].name} → {GX_BY[e.b].name}</h2>
            <div className="gx-meta"><GxConf c={e.conf}/><span>{e.label}</span></div>
            <div className="gx-text"><GxEdgeText e={e}/></div>
            <h3 className="gx-h3">What this rests on</h3>
            <ul className="gx-list">{e.ev.map(([d,t])=>{ const D=anDoc(d); return <li key={d+t}><button type="button" className="gx-row" onClick={()=>setDoc(d)}><Icon name={D.restricted?'lock':AN_ICON[D.kind]} size={15}/><span className="gx-row__b"><b>{D.title}</b><span>{t}</span></span><Icon name="chevron_right" size={14}/></button></li>; })}</ul>
            <div className="gx-acts">{askAbout('How are '+GX_BY[e.a].name+' and '+GX_BY[e.b].name+' connected?')}{lead(GX_BY[e.a].name+' and '+GX_BY[e.b].name+': '+e.label, e.text[0])}</div>
          </div>
        : path ? <div className="gx-side__in">
            {back(()=>setSel(null),'All connections')}
            <h2 className="gx-h">{GX_BY[path.nodes[0]].name} to {GX_BY[path.nodes[path.nodes.length-1]].name}</h2>
            <p className="gx-text">{path.edges.length===1?'They are connected directly.':'The shortest route is '+path.edges.length+' connections. Each one is only as good as its evidence.'}</p>
            <ol className="gx-list">{path.edges.map(x=><GxConnRow key={x.id} e={x} onPick={y=>setSel({e:y.id})}/>)}</ol>
          </div>
        : n ? <div className="gx-side__in">
            {back(()=>setSel(null),'All connections')}
            <h2 className="gx-h">{n.name}</h2>
            <div className="gx-meta"><GxTypeIcon n={n} size={14}/><span>{n.sub}</span></div>
            <p className="gx-text">{n.about}</p>
            <h3 className="gx-h3">Connections <span className="muted tnum">{gxOf(n.id,es).length}</span></h3>
            {gxOf(n.id,es).length ? <ul className="gx-list">{gxOf(n.id,es).sort((a,b)=>b.w-a.w).map(x=><GxConnRow key={x.id} e={x} from={n.id} onPick={y=>setSel({e:y.id})}/>)}</ul> : <EmptyState size="sm" title="No connections with these filters."/>}
            {load&&load.id===n.id&&load.err && <Callout tone="danger" size="sm" role="alert" title="Couldn’t load more connections" action={<button type="button" className="btn btn-secondary btn-sm" onClick={()=>expand(n.id)}>Try again</button>}>What’s already on the graph is still correct.</Callout>}
            {hiddenBy[n.id]>0 && !(load&&load.err) && <button type="button" className="btn btn-secondary" disabled={!!load} onClick={()=>expand(n.id)}>{load?<Spinner size={14} label="Loading more connections"/>:<Icon name="plus" size={14}/>}{load?'Loading…':'Show '+hiddenBy[n.id]+' more'}</button>}
            <div className="gx-field"><label className="field-label" htmlFor="gx-to">Find how it links to</label>
              <select id="gx-to" className="tr-input" value="" onChange={x=>linkTo(x.target.value)}><option value="">Choose a name</option>{GX_NODES.filter(x=>x.id!==n.id).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
            <div className="gx-acts">
              {onMap && onMap(n.id) && <button type="button" className="btn btn-primary" onClick={onMap(n.id)}><Icon name="map" size={14}/>Show on map</button>}
              {n.ent && SD_V7() && <button type="button" className="btn btn-secondary" onClick={()=>sdOpenProfile(n.ent)}><Icon name="user" size={14}/>Open profile</button>}
              <button type="button" className="btn btn-secondary" onClick={()=>window.__runSearch(n.name.replace(/^A\. /,''))}><Icon name="search" size={14}/>Search for this</button>
              {askAbout('Tell me more about '+n.name)}{lead(n.name, n.about)}
              <button type="button" className="btn btn-ghost" onClick={()=>{ setHide(h=>[...h,n.id]); setSel(null); }}>Hide from graph</button>
            </div>
          </div>
        : <div className="gx-side__in">
            <h2 className="gx-h">How these connect</h2>
            {miss && <p role="status" className="gx-text">No name here matches “{q}”, so this shows everyone.</p>}
            <p className="gx-text">Names found in the files and records you can see. Pick a circle or a line to see what’s behind it.</p>
            <ul className="gx-key"><li><span className="gx-key__c"></span>Bigger circle: more connections</li><li><span className="gx-key__l"></span>Thicker line: more evidence</li><li><span className="gx-key__l is-dash"></span>Dashed line: possible, not confirmed</li></ul>
            <h3 className="gx-h3">Strongest connections</h3>
            {es.length ? <ul className="gx-list">{[...es].sort((a,b)=>b.w-a.w).slice(0,8).map(x=><GxConnRow key={x.id} e={x} onPick={y=>setSel({e:y.id})}/>)}</ul> : <EmptyState size="sm" title="No connections with these filters."/>}
          </div>}
      </aside>
    </div>);
}

Object.assign(window, { GX_NODES, GX_BY, GxCanvas, GxExplorer, GxConf, GxConnRow, GxTypeIcon, gxEdges, gxFind, gxOf, gxOther, gxPath });
