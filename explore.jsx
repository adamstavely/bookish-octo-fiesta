// explore.jsx — Explore page: Search tab (content search) + Map tab (geospatial polygon query)

// ---------------- geospatial sample data ----------------
const GEO_KIND = {
  report:  {label:'Field Report', icon:'file',   color:'var(--accent-hover)', tint:'var(--accent-subtle)'},
  imagery: {label:'Imagery',      icon:'image',  color:'var(--success-foreground)', tint:'var(--success-subtle)'},
  signal:  {label:'Signal',       icon:'signal', color:'var(--secondary-foreground)', tint:'var(--secondary)'},
  sensor:  {label:'Sensor',       icon:'pulse',  color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
  cable:   {label:'Cable',        icon:'mail',   color:'var(--info-fg)', tint:'var(--info-subtle)'},
};
const GEO_TITLES = {
  report:['Port activity summary','Convoy movement note','Checkpoint report','District situation report','Infrastructure status','Patrol debrief','Market sentiment note'],
  imagery:['Satellite pass — harbor','UAV ISR frame','Coastal imagery mosaic','Overhead — depot','Thermal capture','Bridge survey frame'],
  signal:['VHF intercept','Emitter geolocation','Comms burst','Radar track','Beacon ping'],
  sensor:['Seismic array reading','Acoustic buoy telemetry','Ground sensor trip','Weather station feed','Flow-meter sample'],
  cable:['Station cable — weekly','Liaison message','Coordination cable','Advisory cable'],
};
const GEO_CLS = {U:{label:'U',color:'var(--secondary-foreground)',tint:'var(--secondary)'}, CUI:{label:'CUI',color:'var(--accent-hover)',tint:'var(--accent-subtle)'}, S:{label:'S',color:'var(--destructive-hover)',tint:'var(--destructive-subtle)'}};
const VBW = 1000, VBH = 620;

function _mulberry(seed){ return function(){ let t=seed+=0x6D2B79F5; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
const GEO = (function(){
  const r=_mulberry(91), kinds=Object.keys(GEO_KIND), clsKeys=['U','U','CUI','U','CUI','S','CUI'];
  const times=['12m','41m','1h','2h','5h','9h','1d','2d','3d'];
  const srcs=['tyler','maya','diego','priya','sam','noah','aria','lena'];
  const clusters=[[250,170,8],[360,300,7],[180,430,6],[700,240,9],[790,430,7],[560,130,5]];
  const out=[]; let id=1;
  clusters.forEach(([cx,cy,n])=>{
    for(let i=0;i<n;i++){
      const ang=r()*Math.PI*2, rad=18+r()*78;
      const x=Math.max(28,Math.min(VBW-28, cx+Math.cos(ang)*rad));
      const y=Math.max(28,Math.min(VBH-28, cy+Math.sin(ang)*rad*0.85));
      const kind=kinds[Math.floor(r()*kinds.length)];
      const titles=GEO_TITLES[kind];
      const col=String.fromCharCode(65+Math.floor(x/(VBW/8)));
      const row=Math.floor(y/(VBH/6))+1;
      out.push({id:id++, x, y, kind, title:titles[Math.floor(r()*titles.length)],
        cls:clsKeys[Math.floor(r()*clsKeys.length)], who:srcs[Math.floor(r()*srcs.length)],
        time:times[Math.floor(r()*times.length)], sector:col+row});
    }
  });
  return out;
})();

function geoLatLng(x,y){
  const lat=(42 - y/VBH*12), lng=(122 - x/VBW*18);
  return `${lat.toFixed(2)}°N  ${lng.toFixed(2)}°W`;
}

// saved polygon area queries — the "Polygon Repo"
const SAVED_AREAS = [
  {id:'pa1', name:'Harbor District',     who:'tyler', when:'2d', pts:[{x:612,y:150},{x:802,y:140},{x:846,y:300},{x:720,y:352},{x:592,y:262}]},
  {id:'pa2', name:'North Convoy Route',  who:'maya',  when:'5d', pts:[{x:168,y:108},{x:344,y:132},{x:392,y:268},{x:236,y:312},{x:140,y:214}]},
  {id:'pa3', name:'Coastal Sensor Belt', who:'diego', when:'1w', pts:[{x:120,y:372},{x:286,y:402},{x:306,y:528},{x:138,y:512}]},
  {id:'pa4', name:'Eastern Depot Grid',  who:'sam',   when:'2w', pts:[{x:690,y:372},{x:868,y:398},{x:884,y:512},{x:712,y:506}]},
];
// tiny normalized thumbnail of a saved polygon
function PolyThumb({pts, color='var(--accent)', w=40, h=28}){
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y);
  const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
  const pad=4, sw=maxX-minX||1, sh=maxY-minY||1, s=Math.min((w-pad*2)/sw,(h-pad*2)/sh);
  const ox=(w-sw*s)/2, oy=(h-sh*s)/2;
  const str=pts.map(p=>`${ox+(p.x-minX)*s},${oy+(p.y-minY)*s}`).join(' ');
  return (
    <svg width={w} height={h} style={{display:'block',borderRadius:7,background:'#E7EEF7',flex:'none'}}>
      <polygon points={str} fill={withAlpha(color,'26')} stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}

// stylized basemap land shapes (abstract, cartographic)
const LAND = [
  "M-20 120 C 120 70, 300 80, 360 160 C 410 226, 360 300, 420 350 C 470 392, 430 470, 320 500 C 200 534, 60 520, -20 470 Z",
  "M560 60 C 700 30, 880 60, 1020 40 L 1020 300 C 920 300, 880 360, 820 410 C 760 458, 700 430, 640 400 C 560 360, 540 300, 540 220 C 540 150, 500 90, 560 60 Z",
  "M840 470 C 900 450, 980 470, 1020 520 L 1020 660 L 800 660 C 790 580, 790 500, 840 470 Z",
];

// ===================== Explore page =====================
function ExplorePage({setPage, openCreate, flash, onSearch, openPerson, openDevice, openTopic, openEntity, onAISearch}){
  // the page header (Search › Explorer) comes from the app shell
  return (
    <div className="rise">
      <ContentWorkspace embed w={CONTENT_WS} setPage={setPage} openCreate={openCreate} flash={flash} onSearch={onSearch}
        openPerson={openPerson} openDevice={openDevice} openTopic={openTopic} openEntity={openEntity} onAISearch={onAISearch}/>
    </div>
  );
}

// ===================== Searches board (Recent · Saved · Subscribed) =====================
const RECENT_SEARCHES = [
  {q:'finance', files:312, when:'12 min ago'},
  {q:'Which contracts mention indemnification or limitation of liability and were modified after the last compliance audit?', files:89, when:'1 hour ago'},
  {q:'type:Email', files:204, when:'3 hours ago'},
  {q:'invoices', files:67, when:'Yesterday'},
  {q:'compliance', files:45, when:'2 days ago'},
];
const SAVED_SEARCHES = [
  {id:'sv1', name:'Large media files', query:'type:Video size:>1GB', files:56, when:'Saved 3 days ago'},
  {id:'sv2', name:'Burner handset messages', query:'device:burner type:SMS lang:any', files:18, when:'Saved last week'},
];

function SearchCol({title, count, meta, children}){
  return (
    <section aria-label={title} style={{minWidth:0}}>
      <div style={{display:'flex',alignItems:'baseline',gap:'var(--space-2)',marginBottom:'var(--space-2-5)'}}>
        <h2 style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',margin:0,color:'var(--foreground)'}}>{title}</h2>
        <span className="muted" style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{count}</span>
        <div style={{flex:1}}></div>
        <span className="muted" style={{fontSize:'var(--text-xs)'}}>{meta}</span>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>{children}</div>
    </section>
  );
}
function SearchCard({onClick, children}){
  return (
    <button onClick={onClick} className="card"
      style={{display:'block',width:'100%',textAlign:'left',padding:'var(--space-3) var(--space-3-5)',cursor:'pointer',fontFamily:'inherit',boxShadow:'var(--shadow-sm)',transition:'border-color .15s, box-shadow .15s'}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--border-strong)';e.currentTarget.style.boxShadow='var(--shadow)';}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor='';e.currentTarget.style.boxShadow='var(--shadow-sm)';}}>
      {children}
    </button>
  );
}
function SearchesBoard({onSearch, flash}){
  const [saved,setSaved] = React.useState(SAVED_SEARCHES);
  const [subs,setSubs] = React.useState(()=>SUB_SEARCHES.map(s=>({id:s.id, name:s.name, query:s.query, meta:s.cadence+' · '+s.last+' · '+s.total+' files', fresh:subNewCount(s,{})})));
  function subscribe(sv){
    setSaved(list=>list.filter(x=>x.id!==sv.id));
    setSubs(list=>[{id:sv.id, name:sv.name, query:sv.query, meta:'Daily · 9:00 AM · '+sv.files+' files', fresh:0}, ...list]);
    flash && flash('Subscribed · '+sv.name);
  }
  const titleSt = {fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',lineHeight:1.4};
  const metaSt = {fontSize:'var(--text-xs)',color:'var(--muted-foreground)',marginTop:'var(--space-1)'};
  const qSt = {fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',fontFamily:'var(--font-mono)',marginTop:'var(--space-0-5)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'};
  return (
    <div className="cq-3col" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'var(--space-6)',alignItems:'start'}}>
      <SearchCol title="Recent" count={RECENT_SEARCHES.length} meta="Last run">
        {RECENT_SEARCHES.map(r=>(
          <SearchCard key={r.q} onClick={()=>onSearch&&onSearch(r.q)}>
            <div style={titleSt}>{r.q}</div>
            <div style={metaSt}>{r.files.toLocaleString()} files · {r.when}</div>
          </SearchCard>
        ))}
      </SearchCol>
      <SearchCol title="Saved" count={saved.length} meta="Not subscribed">
        {saved.length===0 && <EmptyState size="sm" title="No saved searches. Save one from the results page."/>}
        {saved.map(sv=>(
          <div key={sv.id} className="card" style={{padding:'var(--space-3) var(--space-3-5)',boxShadow:'var(--shadow-sm)'}}>
            <button onClick={()=>onSearch&&onSearch(sv.query)} style={{display:'block',width:'100%',textAlign:'left',border:0,background:'transparent',padding:0,cursor:'pointer',fontFamily:'inherit'}}>
              <div style={titleSt}>{sv.name}</div>
              <div style={qSt}>{sv.query}</div>
              <div style={metaSt}>{sv.files} files · {sv.when}</div>
            </button>
            <button className="btn btn-secondary" style={{marginTop:'var(--space-2-5)'}} onClick={()=>subscribe(sv)}><Icon name="bell" size={14}/>Subscribe</button>
          </div>
        ))}
      </SearchCol>
      <SearchCol title="Subscribed" count={subs.length} meta={subs.filter(s=>s.fresh>0).length+' with new files'}>
        {subs.map(s=>(
          <SearchCard key={s.id} onClick={()=>onSearch&&onSearch(s.name)}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2-5)'}}>
              <div style={{...titleSt,flex:1,minWidth:0}}>{s.name}</div>
              {s.fresh>0 && <span className="pill pill--sm" style={{background:'var(--accent)',color:'#fff',flex:'none'}}>+{s.fresh} new</span>}
            </div>
            <div style={qSt}>{s.query}</div>
            <div style={metaSt}>{s.meta}</div>
          </SearchCard>
        ))}
      </SearchCol>
    </div>
  );
}

// ===================== Map / geospatial search =====================
function pointInPoly(p, poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i].x, yi=poly[i].y, xj=poly[j].x, yj=poly[j].y;
    const hit=((yi>p.y)!==(yj>p.y)) && (p.x < (xj-xi)*(p.y-yi)/(yj-yi)+xi);
    if(hit) inside=!inside;
  }
  return inside;
}
function polyArea(poly){
  let a=0;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){ a += (poly[j].x+poly[i].x)*(poly[j].y-poly[i].y); }
  return Math.abs(a/2);
}
function dist(a,b){ return Math.hypot(a.x-b.x, a.y-b.y); }

function MapSearch({flash, setPage}){
  const svgRef=React.useRef(null);
  const [active,setActive]=React.useState({report:true,imagery:true,signal:true,sensor:true,cable:true});
  const [pts,setPts]=React.useState([]);
  const [mode,setMode]=React.useState('idle');   // idle | draw | done
  const [cursor,setCursor]=React.useState(null);
  const [hover,setHover]=React.useState(null);    // hovered marker id
  const [drag,setDrag]=React.useState(null);      // vertex index being dragged
  const [saved,setSaved]=React.useState(SAVED_AREAS);

  const CLOSE_R=18;
  const visible=GEO.filter(g=>active[g.kind]);

  function toMap(e){
    const r=svgRef.current.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width*VBW, y:(e.clientY-r.top)/r.height*VBH};
  }
  function start(){ setMode('draw'); setPts([]); setCursor(null); }
  function clear(){ setMode('idle'); setPts([]); setCursor(null); }
  function close(arr){
    let p=arr||pts;
    if(p.length>=2 && dist(p[p.length-1],p[0])<CLOSE_R) p=p.slice(0,-1);
    if(p.length<3) return;
    setPts(p); setMode('done'); setCursor(null);
  }
  function onClick(e){
    if(mode!=='draw') return;
    const p=toMap(e);
    if(pts.length>=3 && dist(p,pts[0])<CLOSE_R){ close(pts); return; }
    setPts(a=>[...a,p]);
  }
  function onMove(e){ if(mode==='draw') setCursor(toMap(e)); }

  function loadArea(a){ setMode('done'); setPts(a.pts.map(p=>({...p}))); setCursor(null); }
  function saveArea(){
    if(pts.length<3) return;
    setSaved(s=>[{id:'pa'+Date.now(), name:'Saved area '+(s.length+1), who:'tyler', when:'now', pts:pts.map(p=>({...p}))}, ...s]);
    flash&&flash('Saved to Polygon Repo');
  }

  // vertex drag
  React.useEffect(()=>{
    if(drag===null) return;
    function mv(e){ const p=toMap(e); setPts(a=>a.map((v,i)=>i===drag?p:v)); }
    function up(){ setDrag(null); }
    window.addEventListener('mousemove',mv); window.addEventListener('mouseup',up);
    return ()=>{ window.removeEventListener('mousemove',mv); window.removeEventListener('mouseup',up); };
  },[drag]);
  // esc to cancel
  React.useEffect(()=>{
    function k(e){ if(e.key==='Escape') clear(); }
    window.addEventListener('keydown',k); return ()=>window.removeEventListener('keydown',k);
  },[]);

  const inside = React.useMemo(()=> mode==='done' ? visible.filter(g=>pointInPoly(g,pts)) : [], [mode,pts,active]);
  const insideIds = React.useMemo(()=>new Set(inside.map(g=>g.id)),[inside]);
  const areaKm = mode==='done' ? Math.round(polyArea(pts)*0.56) : 0;

  const polyStr = pts.map(p=>`${p.x},${p.y}`).join(' ');
  const drawStr = cursor && mode==='draw' ? polyStr+` ${cursor.x},${cursor.y}` : polyStr;

  return (
    <div className="page" style={{paddingTop:'var(--space-6)'}}>
      {/* toolbar */}
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',flexWrap:'wrap',marginBottom:'var(--space-3-5)'}}>
        <button onClick={mode==='idle'?start:start} className={'btn '+(mode!=='idle'?'btn-primary':'btn-secondary')}
          style={mode!=='idle'?{}:{borderColor:'var(--border-strong)'}}>
          <Icon name="polygon" size={16}/>{mode==='idle'?'Draw area':'Redraw'}
        </button>
        <button onClick={clear} className="btn btn-ghost" disabled={!pts.length}
          style={{opacity:pts.length?1:.45,pointerEvents:pts.length?'auto':'none',border:'1px solid var(--border-strong)'}}>
          <Icon name="trash" size={14}/>Clear
        </button>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}>
          <Icon name={mode==='draw'?'pin_loc':'globe'} size={14} style={{color:'var(--ink-4)'}}/>
          {mode==='idle' && 'Draw a polygon to query geotagged data within it'}
          {mode==='draw' && 'Click to add points · click the first point (or double-click) to close'}
          {mode==='done' && 'Drag any point to refine the area'}
        </div>
        <div style={{flex:1}}></div>
        <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>
          {Object.entries(GEO_KIND).map(([k,v])=>(
            <button key={k} onClick={()=>setActive(a=>({...a,[k]:!a[k]}))}
              style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',height:28,padding:'0 var(--space-2-5)',borderRadius:999,cursor:'pointer',
                fontSize:'var(--text-xs)',fontWeight:'var(--weight-medium)',transition:'.12s',
                border:'1px solid '+(active[k]?v.color:'var(--border-strong)'),
                background:active[k]?v.tint:'#fff', color:active[k]?v.color:'var(--ink-4)'}}>
              <span style={{width:8,height:8,borderRadius:'50%',background:active[k]?v.color:'var(--ink-4)'}}></span>{v.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 372px',gap:'var(--space-5)',alignItems:'start'}}>
        {/* MAP */}
        <div className="card" style={{padding:0,overflow:'hidden',position:'relative'}}>
          <svg ref={svgRef} viewBox={`0 0 ${VBW} ${VBH}`} width="100%" style={{display:'block',aspectRatio:`${VBW}/${VBH}`,
            cursor:mode==='draw'?'crosshair':'default', background:'#E7EEF7', userSelect:'none'}}
            onClick={onClick} onMouseMove={onMove} onDoubleClick={()=>mode==='draw'&&close(pts)}>
            {/* water grain */}
            <defs>
              <pattern id="grid" width="62.5" height="62" patternUnits="userSpaceOnUse">
                <path d="M62.5 0H0V62" fill="none" stroke="#CFDDEC" strokeWidth="1"/>
              </pattern>
              <linearGradient id="landg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F4F2EA"/><stop offset="1" stopColor="#ECE8DC"/>
              </linearGradient>
            </defs>
            <rect width={VBW} height={VBH} fill="url(#grid)"/>
            {/* land */}
            {LAND.map((d,i)=><path key={i} d={d} fill="url(#landg)" stroke="#D8D2C2" strokeWidth="1.5"/>)}
            {/* graticule labels */}
            {[1,2,3,4].map(i=>(
              <text key={'lx'+i} x={i*VBW/5} y={14} fontSize="10" fill="#9DB0C6" textAnchor="middle" fontWeight="500">{(122-i*VBW/5/VBW*18).toFixed(0)}°W</text>
            ))}
            {[1,2,3,4].map(i=>(
              <text key={'ly'+i} x={6} y={i*VBH/5+3} fontSize="10" fill="#9DB0C6" fontWeight="500">{(42-i*VBH/5/VBH*12).toFixed(0)}°N</text>
            ))}

            {/* markers */}
            {visible.map(g=>{
              const v=GEO_KIND[g.kind];
              const isIn = mode==='done' && insideIds.has(g.id);
              const dim = mode==='done' && !isIn;
              const hot = hover===g.id;
              const r = isIn?7:5.2;
              return (
                <g key={g.id} opacity={dim?0.22:1} style={{transition:'opacity .25s'}}
                  onMouseEnter={()=>setHover(g.id)} onMouseLeave={()=>setHover(null)}>
                  {(isIn||hot) && <circle cx={g.x} cy={g.y} r={r+6} fill={v.color} opacity="0.16"/>}
                  <circle cx={g.x} cy={g.y} r={hot?r+1.5:r} fill={v.color} stroke="#fff" strokeWidth="1.6"
                    style={{transition:'r .12s'}}/>
                  <title>{g.title} · {GEO_KIND[g.kind].label} · {g.sector}</title>
                </g>
              );
            })}

            {/* polygon */}
            {pts.length>0 && (mode==='done'
              ? <polygon points={polyStr} fill="rgba(29,107,208,.13)" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round"/>
              : <polyline points={drawStr} fill="rgba(29,107,208,.08)" stroke="var(--accent)" strokeWidth="2.2" strokeDasharray="2 0" strokeLinejoin="round" strokeLinecap="round"/>
            )}
            {/* vertices */}
            {pts.map((p,i)=>{
              const first = i===0;
              const closeable = mode==='draw' && first && pts.length>=3;
              return (
                <circle key={i} cx={p.x} cy={p.y} r={closeable?8:5.5}
                  fill={closeable?'var(--accent)':'#fff'} stroke="var(--accent)" strokeWidth="2.2"
                  style={{cursor:mode==='done'?'grab':'pointer'}}
                  onMouseDown={e=>{ if(mode==='done'){ e.stopPropagation(); setDrag(i);} }}/>
              );
            })}

            {/* compass + scale */}
            <g transform={`translate(${VBW-46},42)`}>
              <circle r="17" fill="rgba(255,255,255,.85)" stroke="#D8D2C2" strokeWidth="1"/>
              <path d="M0 -11 L4 2 L0 -1 L-4 2 Z" fill="var(--destructive)"/>
              <text y="-12" fontSize="8.5" fill="var(--secondary-foreground)" textAnchor="middle" fontWeight="700" dy="-1">N</text>
            </g>
            <g transform={`translate(28,${VBH-26})`}>
              <rect x="0" y="0" width="84" height="4" fill="var(--secondary-foreground)" rx="1"/>
              <text x="0" y="-5" fontSize="9.5" fill="var(--secondary-foreground)" fontWeight="600">50 km</text>
            </g>
          </svg>

          {/* coord readout */}
          <div style={{position:'absolute',left:12,top:12,display:'flex',alignItems:'center',gap:'var(--space-2)',
            background:'rgba(255,255,255,.9)',border:'1px solid var(--border)',borderRadius:8,padding:'var(--space-1-5) var(--space-2-5)',
            fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)',fontFamily:'ui-monospace,Menlo,monospace',boxShadow:'var(--shadow-sm)'}}>
            <Icon name="target" size={13} style={{color:'var(--accent)'}}/>
            {cursor?geoLatLng(cursor.x,cursor.y):'—'}
          </div>

          {/* idle CTA overlay */}
          {mode==='idle' && pts.length===0 && (
            <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}>
              <div className="pop" style={{background:'rgba(255,255,255,.94)',border:'1px solid var(--border)',borderRadius:14,padding:'var(--space-5) var(--space-6)',
                textAlign:'center',boxShadow:'var(--shadow-md)',pointerEvents:'auto',maxWidth:300}}>
                <span style={{width:42,height:42,borderRadius:11,background:'var(--accent-subtle)',color:'var(--accent)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}><Icon name="polygon" size={21}/></span>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',marginTop:'var(--space-3)'}}>Query by area</div>
                <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1)',lineHeight:1.5}}>Draw a polygon to return every geotagged item that falls inside it.</div>
                <button className="btn btn-primary" style={{marginTop:'var(--space-3-5)'}} onClick={start}><Icon name="polygon" size={14}/>Draw area</button>
              </div>
            </div>
          )}
        </div>

        {/* RESULTS */}
        <div style={{position:'sticky',top:'calc(var(--header-h) + 16px)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
          <div className="card card-pad">
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)'}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                <span style={{width:30,height:30,borderRadius:8,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="pin_loc" size={16}/></span>
                <div>
                  <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',letterSpacing:'-.01em'}}>{mode==='done'?'In selected area':'Geotagged data'}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)'}}>{mode==='done'?`≈ ${areaKm.toLocaleString()} km² · ${pts.length} vertices`:`${visible.length} items on map`}</div>
                </div>
              </div>
              {mode==='done' && <span style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',color:'var(--accent)',letterSpacing:'-.02em'}}>{inside.length}</span>}
            </div>

            {mode!=='done' && (
              <div style={{marginTop:'var(--space-3-5)',borderTop:'1px solid var(--border)',paddingTop:'var(--space-3-5)'}}>
                <div className="eyebrow" style={{marginBottom:'var(--space-2-5)'}}>On map by type</div>
                <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
                  {Object.entries(GEO_KIND).map(([k,v])=>{
                    const n=GEO.filter(g=>g.kind===k).length;
                    return (
                      <div key={k} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                        <span style={{width:24,height:24,borderRadius:7,background:v.tint,color:v.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={v.icon} size={13}/></span>
                        <span style={{flex:1,fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)'}}>{v.label}</span>
                        <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)'}}>{n}</span>
                      </div>
                    );
                  })}
                </div>
                <div style={{marginTop:'var(--space-3-5)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',lineHeight:1.5,background:'var(--background)',border:'1px solid var(--border)',borderRadius:10,padding:'var(--space-3) var(--space-3-5)'}}>
                  <Icon name="polygon" size={13} style={{color:'var(--accent)',verticalAlign:'-2px',marginRight:'var(--space-1-5)'}}/>
                  Draw an area on the map to filter these down to a specific region.
                </div>
              </div>
            )}
          </div>

          {mode==='done' && (
            <div className="card card-pad" style={{maxHeight:'calc(100vh - var(--header-h) - 190px)',overflowY:'auto'}}>
              {inside.length===0 ? (
                <div style={{textAlign:'center',padding:'var(--space-6) var(--space-2)'}}>
                  <span style={{width:38,height:38,borderRadius:10,background:'var(--background)',color:'var(--ink-4)',display:'inline-flex',alignItems:'center',justifyContent:'center',border:'1px solid var(--border)'}}><Icon name="search" size={18}/></span>
                  <div style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',marginTop:'var(--space-2-5)',fontWeight:'var(--weight-medium)'}}>No geotagged items in this area.</div>
                  <button className="btn btn-secondary" style={{marginTop:'var(--space-3)'}} onClick={start}><Icon name="polygon" size={15}/>Redraw area</button>
                </div>
              ) : (
                <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
                  {inside.map((g,i)=>{
                    const v=GEO_KIND[g.kind], c=GEO_CLS[g.cls];
                    return (
                      <div key={g.id} onMouseEnter={()=>setHover(g.id)} onMouseLeave={()=>setHover(null)}
                        onClick={()=>flash&&flash(`Opening ${g.title}…`)}
                        style={{display:'flex',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,
                          background:hover===g.id?'var(--background)':'transparent',transition:'.12s'}}>
                        <span style={{width:30,height:30,borderRadius:8,background:v.tint,color:v.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={v.icon} size={15}/></span>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{g.title}</div>
                          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-1)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
                            <span style={{fontFamily:'ui-monospace,Menlo,monospace'}}>{g.sector}</span>
                            <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                            <Avatar id={g.who} size={15}/>{PEOPLE[g.who].name.split(' ')[0]}
                            <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{g.time}
                          </div>
                        </div>
                        <span className="attr attr--sm attr--tone" style={{color:c.color,flex:'none',alignSelf:'flex-start'}}>{c.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              {inside.length>0 && (
                <div style={{display:'flex',gap:'var(--space-2)',marginTop:'var(--space-3-5)',paddingTop:'var(--space-3-5)',borderTop:'1px solid var(--border)'}}>
                  <button className="btn btn-primary" style={{flex:1}} onClick={()=>flash&&flash(`${inside.length} items added to a new collection`)}><Icon name="download" size={14}/>Export {inside.length}</button>
                  <button className="btn btn-secondary" onClick={saveArea}><Icon name="save" size={15}/>Save</button>
                </div>
              )}
            </div>
          )}

          {/* Polygon Repo */}
          <div className="card card-pad">
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)',marginBottom:'var(--space-3)'}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                <span style={{width:30,height:30,borderRadius:8,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="polygon" size={16}/></span>
                <div>
                  <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',letterSpacing:'-.01em'}}>Polygon Repo</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)'}}>Saved area queries</div>
                </div>
              </div>
              <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)'}}>{saved.length}</span>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)',maxHeight:268,overflowY:'auto',margin:'0 calc(-1 * var(--space-2))'}}>
              {saved.map((a,i)=>{
                const n=GEO.filter(g=>active[g.kind]&&pointInPoly(g,a.pts)).length;
                return (
                  <div key={a.id} onClick={()=>loadArea(a)} title="Load this area"
                    style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <PolyThumb pts={a.pts}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{a.name}</div>
                      <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-1)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
                        <Avatar id={a.who} size={14}/>{PEOPLE[a.who].name.split(' ')[0]}
                        <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{a.when}
                      </div>
                    </div>
                    <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent-hover)',flex:'none'}}>{n}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== Subscription searches =====================
// Saved searches that auto-run on a schedule and surface NEW matches.
const SUB_KIND = {
  doc:    {icon:'file',  color:'var(--accent-hover)', tint:'var(--accent-subtle)', label:'Document'},
  image:  {icon:'image', color:'var(--success-foreground)', tint:'var(--success-subtle)', label:'Image'},
  video:  {icon:'video', color:'var(--warning-foreground)', tint:'var(--warning-subtle)', label:'Video'},
  mail:   {icon:'mail',  color:'var(--secondary-foreground)', tint:'var(--secondary)', label:'Email'},
  sheet:  {icon:'sheet',  color:'var(--success-foreground)', tint:'var(--success-subtle)', label:'Spreadsheet'},
  device: {icon:'phone', color:'var(--primary)', tint:'var(--primary-tint)', label:'Device'},
};
const SUB_SEARCHES = [
  {id:'sub1', name:'Project Atlas mentions', query:'"Project Atlas" OR "Atlas routing"', cadence:'Realtime', last:'4m ago', owner:'tyler',
    scope:['All content','Devices'], total:38,
    results:[
      {kind:'mail',  title:'FW: Atlas specs (to personal)', who:'maya',  time:'4m',  isNew:true,  snippet:'Forwarding these so I have a copy at home before things get complicated…'},
      {kind:'doc',   title:'Project_Atlas_specs_v3.pdf',     who:'diego', time:'2h',  isNew:true,  snippet:'Routing algorithm — §4 updated with revised throughput targets.'},
      {kind:'doc',   title:'routing_algorithm_notes.docx',   who:'noah',  time:'1d',  isNew:false, snippet:'Working notes on the Atlas routing heuristics.'},
      {kind:'sheet', title:'client_list_west.xlsx',          who:'priya', time:'3d',  isNew:false, snippet:'Western region client roster referenced in Atlas planning.'},
    ]},
  {id:'sub2', name:'Conveyor safety — Line 3', query:'conveyor AND (safety OR defect) AND "Line 3"', cadence:'Hourly', last:'22m ago', owner:'aria',
    scope:['All content'], total:54,
    results:[
      {kind:'doc',   title:'Internal Safety Audit — Line 3',  who:'tyler', time:'18m', isNew:true,  snippet:'Audit flags actuator wear on the Line 3 conveyor as a serious risk.'},
      {kind:'image', title:'line3_actuator_closeup.png',      who:'aria',  time:'40m', isNew:true,  snippet:'Field photo of the worn actuator referenced in the maintenance ticket.'},
      {kind:'video', title:'Line3_CCTV_0312_0900.mp4',        who:'aria',  time:'1h',  isNew:true,  snippet:'CCTV capture of the line during the reported incident window.'},
      {kind:'mail',  title:'Conveyor safety — URGENT',        who:'tyler', time:'1d',  isNew:false, snippet:'Repeated warnings about the Line 3 conveyor going unaddressed.'},
    ]},
  {id:'sub3', name:'Privileged / confidential flags', query:'tag:privileged OR "attorney-client"', cadence:'Realtime', last:'9m ago', owner:'sam',
    scope:['All content','Email'], total:12,
    results:[
      {kind:'mail',  title:'PRIVILEGED & CONFIDENTIAL — strategy', who:'sam', time:'9m', isNew:true, snippet:'Counsel strategy memo — flagged for privilege review before production.'},
      {kind:'doc',   title:'severance_model_privileged.pdf',       who:'sam', time:'2d', isNew:false, snippet:'Privileged severance modeling worksheet.'},
    ]},
  {id:'sub4', name:'Henderson — severance & comp', query:'Henderson AND (severance OR compensation OR "back pay")', cadence:'Daily', last:'6h ago', owner:'priya',
    scope:['All content'], total:21,
    results:[
      {kind:'sheet', title:'Henderson_severance_calc.xlsx', who:'priya', time:'6h', isNew:false, snippet:'Severance calculation worksheet — figures unchanged since last run.'},
      {kind:'doc',   title:'comp_band_review.pdf',          who:'sam',   time:'2d', isNew:false, snippet:'Compensation band review referencing the Henderson matter.'},
    ]},
  {id:'sub5', name:'Maritime — northern terminal', query:'"northern terminal" AND (throughput OR convoy)', cadence:'Weekly', last:'2d ago', owner:'maya',
    scope:['All content','Devices'], total:9,
    results:[
      {kind:'doc',   title:'Quarterly throughput assessment.pdf', who:'maya', time:'2d', isNew:false, snippet:'Container throughput up ~18% QoQ at the northern terminal.'},
    ]},
];
function subNewCount(s, seen){ return seen[s.id] ? 0 : s.results.filter(r=>r.isNew).length; }
function subTotalNew(seen){ return SUB_SEARCHES.reduce((a,s)=>a+subNewCount(s,seen),0); }

// ---- schedule / scope options for the New Subscription flow ----
const SUB_CADENCES = [
  {id:'Realtime', label:'Realtime', note:'Alert the moment a match lands'},
  {id:'Hourly',   label:'Hourly',   note:'Check for new matches every hour'},
  {id:'Daily',    label:'Daily',    note:'One digest each morning'},
  {id:'Weekly',   label:'Weekly',   note:'A summary once a week'},
];
const SUB_SCOPES = ['All content','Documents','Email','Images','Devices'];

function NewSubscriptionModal({onClose, onCreate, prefill}){
  const [name,setName]=React.useState('');
  const [query,setQuery]=React.useState(prefill||'');
  const [cadence,setCadence]=React.useState('Realtime');
  const [scope,setScope]=React.useState(['All content']);
  const [notify,setNotify]=React.useState(['In-app']);
  function toggle(arr,set,v){ set(arr.includes(v)?arr.filter(x=>x!==v):[...arr,v]); }
  function toggleScope(v){
    if(v==='All content'){ setScope(['All content']); return; }
    setScope(prev=>{ const base=prev.filter(x=>x!=='All content'); const next=base.includes(v)?base.filter(x=>x!==v):[...base,v]; return next.length?next:['All content']; });
  }
  const valid = name.trim() && query.trim();
  const cad = SUB_CADENCES.find(c=>c.id===cadence);
  function submit(){
    if(!valid) return;
    onCreate({ id:'sub'+Math.floor(Math.random()*9000+1000), name:name.trim(), query:query.trim(), cadence, last:'just now', owner:'tyler',
      scope:scope.slice(), total:0, results:[] });
    onClose();
  }
  const inputStyle={width:'100%',height:40,border:'1px solid var(--border-strong)',borderRadius:9,padding:'0 var(--space-3)',fontSize:14,fontFamily:'inherit',outline:'none'};
  return (
    <Dialog onClose={onClose} size="md" label="New subscription" panelStyle={{maxHeight:'84vh'}}>
        <div style={{padding:'var(--space-5) var(--space-6)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between',flex:'none'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
            <span style={{width:32,height:32,borderRadius:9,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="bell" size={17}/></span>
            <div>
              <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>New subscription</div>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>Save a search and get alerted when new matches land</div>
            </div>
          </div>
          <button aria-label="Close" title="Close" className="btn btn-ghost btn-icon" onClick={onClose}><Icon name="x" size={17}/></button>
        </div>
        <div style={{padding:'var(--space-5) var(--space-6)',display:'flex',flexDirection:'column',gap:'var(--space-5)',overflowY:'auto'}}>
          <div>
            <label className="field-label">Name</label>
            <input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Project Atlas mentions"
              style={inputStyle} onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border-strong)'}/>
          </div>
          <div>
            <label className="field-label">Query</label>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',border:'1px solid var(--border-strong)',borderRadius:9,padding:'0 var(--space-3)',height:40}}
              onFocus={e=>e.currentTarget.style.borderColor='var(--accent)'} onBlur={e=>e.currentTarget.style.borderColor='var(--border-strong)'}>
              <Icon name="search" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder='"Project Atlas" OR tag:privileged'
                style={{flex:1,border:0,outline:'none',fontSize:'var(--text-sm)',fontFamily:'ui-monospace,Menlo,monospace',background:'transparent',color:'var(--foreground)'}}/>
            </div>
            <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>Use quotes for phrases, <b>AND</b>/<b>OR</b> to combine, and <code>tag:</code> for labels.</div>
          </div>
          <div>
            <label className="field-label">Search within</label>
            <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>{SUB_SCOPES.map(sc=>{
              const on=scope.includes(sc);
              return <button key={sc} onClick={()=>toggleScope(sc)} aria-pressed={on} className={'chip'+(on?' on':'')}>{sc}</button>;
            })}</div>
          </div>
          <div>
            <label className="field-label">Run schedule</label>
            <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>{SUB_CADENCES.map(c=>(
              <button key={c.id} onClick={()=>setCadence(c.id)} aria-pressed={cadence===c.id} className={'chip'+(cadence===c.id?' on':'')}>
                {c.label}
              </button>
            ))}</div>
            <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-2)',display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><Icon name="history" size={13} style={{color:'var(--ink-4)'}}/>{cad.note}.</div>
          </div>
          <div>
            <label className="field-label">Notify me by</label>
            <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>{['In-app','Email'].map(n=>{
              const on=notify.includes(n);
              return <button key={n} onClick={()=>toggle(notify,setNotify,n)} aria-pressed={on} className={'chip'+(on?' on':'')}>{n}</button>;
            })}</div>
          </div>
        </div>
        <div style={{padding:'var(--space-3-5) var(--space-6)',borderTop:'1px solid var(--border)',display:'flex',justifyContent:'flex-end',gap:'var(--space-2-5)',background:'var(--background)',flex:'none'}}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={!valid} style={valid?{}:{opacity:.5,pointerEvents:'none'}}><Icon name="plus" size={16} sw={2.2}/>Create subscription</button>
        </div>
      </Dialog>
  );
}

function SubscriptionSearches({flash, setPage, onSearch}){
  const [seen,setSeen]=React.useState({});
  const [subs,setSubs]=React.useState(SUB_SEARCHES);
  const [showNew,setShowNew]=React.useState(false);
  const withNew=subs.filter(s=>subNewCount(s,seen)>0).length;
  // default-select the first subscription that has new content
  const firstNew=(subs.find(s=>s.results.some(r=>r.isNew))||subs[0]).id;
  const [selId,setSelId]=React.useState(firstNew);
  const sel=subs.find(s=>s.id===selId);

  function markRead(id){ setSeen(m=>({...m,[id]:true})); flash&&flash('Marked results as read'); }
  function openInSearch(s){ onSearch ? onSearch(s.query) : (flash&&flash('Opening “'+s.name+'” in Search')); }
  function createSub(sub){ setSubs(prev=>[sub,...prev]); setSelId(sub.id); flash&&flash('Subscription “'+sub.name+'” created · '+sub.cadence.toLowerCase()); }

  const selNew = sel ? subNewCount(sel,seen) : 0;

  return (
    <div className="page" style={{paddingTop:'var(--space-6)',paddingBottom:'var(--space-12)'}}>
      {/* summary */}
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',flexWrap:'wrap',marginBottom:'var(--space-4)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
          <span style={{width:34,height:34,borderRadius:9,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="bell" size={18}/></span>
          <div>
            <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',color:'var(--foreground)'}}>Subscription searches</div>
            <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:1}}>Saved searches that auto-run &mdash; {withNew?`${withNew} ${withNew===1?'query has':'queries have'} new results`:'all caught up'}.</div>
          </div>
        </div>
        <div style={{flex:1}}></div>
        <button className="btn btn-primary" onClick={()=>setShowNew(true)}><Icon name="plus" size={15} sw={2.2}/>New subscription</button>
      </div>
      {showNew && <NewSubscriptionModal onClose={()=>setShowNew(false)} onCreate={createSub}/>}

      <div style={{display:'grid',gridTemplateColumns:'360px minmax(0,1fr)',gap:'var(--space-5)',alignItems:'start'}}>
        {/* LEFT — subscription list */}
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
          {subs.map(s=>{
            const n=subNewCount(s,seen), on=selId===s.id;
            return (
              <div key={s.id} onClick={()=>setSelId(s.id)} className="card"
                style={{padding:'var(--space-3-5) var(--space-4)',cursor:'pointer',borderColor:on?'var(--accent)':n?'#CBDDF5':'var(--border)',
                  boxShadow:on?'0 0 0 1px var(--accent), var(--shadow-sm)':'var(--shadow-sm)',transition:'.14s'}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                  <span style={{width:28,height:28,borderRadius:8,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',
                    background:n?'var(--accent-subtle)':'var(--background)',color:n?'var(--accent)':'var(--muted-foreground)'}}><Icon name={n?'bell':'search'} size={15}/></span>
                  <span style={{flex:1,minWidth:0,fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{s.name}</span>
                  {n>0
                    ? <span style={{flex:'none',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'#fff',background:'var(--accent)',borderRadius:999,padding:'var(--space-0-5) var(--space-2)'}}>{n} new</span>
                    : <Icon name="check" size={15} sw={2.4} style={{color:'var(--success)',flex:'none'}}/>}
                </div>
                <div style={{fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',margin:'var(--space-2-5) 0 0',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',
                  background:'var(--background)',border:'1px solid var(--border)',borderRadius:6,padding:'var(--space-1-5) var(--space-2)'}}>{s.query}</div>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-2-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
                  <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1)',fontWeight:'var(--weight-semibold)',color:s.cadence==='Realtime'?'var(--success)':'var(--muted-foreground)'}}>
                    <span style={{width:6,height:6,borderRadius:'50%',background:s.cadence==='Realtime'?'var(--success)':'var(--ink-4)'}}></span>{s.cadence}
                  </span>
                  <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                  <Icon name="clock" size={12} style={{color:'var(--ink-4)'}}/>{s.last}
                  <div style={{flex:1}}></div>
                  <Avatar id={s.owner} size={16}/>
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT — selected subscription results */}
        {sel && (
          <div className="card" style={{padding:0,overflow:'hidden'}}>
            <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
              <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'var(--space-3-5)'}}>
                <div style={{minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                    <h2 style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.015em',color:'var(--foreground)',margin:0}}>{sel.name}</h2>
                    {selNew>0 && <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'#fff',background:'var(--accent)',borderRadius:999,padding:'var(--space-0-5) var(--space-2-5)'}}>{selNew} new</span>}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',flexWrap:'wrap'}}>
                    <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontWeight:'var(--weight-semibold)',whiteSpace:'nowrap',color:sel.cadence==='Realtime'?'var(--success)':'var(--secondary-foreground)'}}><Icon name="history" size={13}/>{sel.cadence}</span>
                    <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)',flex:'none'}}></span>
                    <span style={{whiteSpace:'nowrap'}}>Last run {sel.last}</span>
                    <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)',flex:'none'}}></span>
                    <span style={{whiteSpace:'nowrap'}}>{sel.total} total matches</span>
                    <span style={{display:'inline-flex',gap:'var(--space-1-5)',marginLeft:'var(--space-0-5)'}}>{sel.scope.map((sc)=><span key={sc} className="attr attr--sm" style={{whiteSpace:'nowrap'}}>{sc}</span>)}</span>
                  </div>
                </div>
                <div style={{display:'flex',gap:'var(--space-2)',flex:'none'}}>
                  {selNew>0 && <button className="btn btn-secondary" onClick={()=>markRead(sel.id)}><Icon name="check" size={14}/>Mark read</button>}
                  <button className="btn btn-primary" onClick={()=>openInSearch(sel)}><Icon name="search" size={14}/>Open in Search</button>
                </div>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-3-5)',fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',
                background:'var(--background)',border:'1px solid var(--border)',borderRadius:8,padding:'var(--space-2) var(--space-3)'}}>
                <Icon name="search" size={13} style={{color:'var(--ink-4)',flex:'none'}}/>
                <span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{sel.query}</span>
              </div>
            </div>

            <div style={{padding:'var(--space-2) var(--space-3) var(--space-3-5)'}}>
              {sel.results.length===0 && (
                <div style={{padding:'var(--space-10) var(--space-5)',textAlign:'center'}}>
                  <span style={{width:44,height:44,borderRadius:12,background:'var(--accent-subtle)',color:'var(--accent)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}><Icon name="bell" size={22}/></span>
                  <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',marginTop:'var(--space-3)'}}>Watching for matches</div>
                  <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1)',maxWidth:340,marginLeft:'auto',marginRight:'auto',lineHeight:1.5}}>This subscription is live. New results will appear here as they arrive{sel.cadence==='Realtime'?' in real time':' on the '+sel.cadence.toLowerCase()+' run'}.</div>
                  <button className="btn btn-secondary" style={{marginTop:'var(--space-4)'}} onClick={()=>openInSearch(sel)}><Icon name="search" size={14}/>Run it now in Search</button>
                </div>
              )}
              {selNew>0 && (
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3) var(--space-2) var(--space-2)'}}>
                  <span className="eyebrow" style={{color:'var(--accent)'}}>New since last viewed</span>
                  <span style={{flex:1,height:1,background:'var(--border)'}}></span>
                </div>
              )}
              {sel.results.map((r,i)=>{
                const v=SUB_KIND[r.kind], isNew=r.isNew && selNew>0;
                // when this is the first non-new after the new group, render a divider
                const prevNew=i>0 && sel.results[i-1].isNew && selNew>0;
                const showEarlierLabel = !isNew && (i===0 || (sel.results[i-1].isNew && selNew>0));
                return (
                  <React.Fragment key={i}>
                    {showEarlierLabel && (
                      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3) var(--space-2) var(--space-2)'}}>
                        <span className="eyebrow">Earlier results</span>
                        <span style={{flex:1,height:1,background:'var(--border)'}}></span>
                      </div>
                    )}
                    <div onClick={()=>flash&&flash('Opening '+r.title+'…')}
                      style={{display:'flex',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2-5)',borderRadius:10,cursor:'pointer',transition:'.12s',
                        background:isNew?'var(--accent-subtle)':'transparent',opacity:isNew?1:.92}}
                      onMouseEnter={e=>e.currentTarget.style.background=isNew?'var(--cat-blue-subtle)':'var(--background)'}
                      onMouseLeave={e=>e.currentTarget.style.background=isNew?'var(--accent-subtle)':'transparent'}>
                      <span style={{width:34,height:34,borderRadius:9,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',background:v.tint,color:v.color}}><Icon name={v.icon} size={17}/></span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
                          <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.title}</span>
                          {isNew && <span style={{flex:'none',width:7,height:7,borderRadius:'50%',background:'var(--accent)'}}></span>}
                        </div>
                        <div style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',lineHeight:1.45,marginTop:'var(--space-1)',display:'-webkit-box',WebkitLineClamp:1,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{r.snippet}</div>
                        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
                          <span className="attr attr--sm">{v.label}</span>
                          <Avatar id={r.who} size={15}/>{PEOPLE[r.who].name.split(' ')[0]}
                          <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{r.time} ago
                        </div>
                      </div>
                      <Icon name="chevron_right" size={16} style={{color:'var(--ink-4)',flex:'none',alignSelf:'center'}}/>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { SearchesBoard, RECENT_SEARCHES, SAVED_SEARCHES });
Object.assign(window, { ExplorePage, MapSearch, SubscriptionSearches });
