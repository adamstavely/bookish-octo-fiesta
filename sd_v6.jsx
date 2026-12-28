// sd_v6.jsx — Variant 6: Explore + specialist workspaces.
// Calls and transactions are plain structured results in Explore. Data whose work has its own steps,
// tools and outputs gets a workspace: Travel (itineraries, name matching, co-travellers, watches) and
// Telemetry (tracks: playback, fusion, anomalies, pattern of life). Case work still lives in investigations.

// travel and track data are present in Variants 6 and 7; in 7 they open in viewers, not workspaces
const SD_V6 = () => ['specialist','requirements','monitoring'].includes(sdVariant());
const SD_V7 = () => ['requirements','monitoring'].includes(sdVariant());
const SD_U = (y,m,d,h,mi) => Date.UTC(y,m-1,d,h||0,mi||0);

// ======================= TRAVEL DATA =======================
var SD_TR_DS = {
  'tr-api':    {name:'Airline passenger data (API/PNR)', icon:'airplane'},
  'tr-border': {name:'Border crossings (Schengen, CY)', icon:'passport'},
  'tr-hotel':  {name:'Hotel registrations', icon:'bed'},
  'tr-car':    {name:'Car hire', icon:'car'},
};
const SD_TR_TYPE = {flight:{label:'Flight', icon:'airplane'}, border:{label:'Border crossing', icon:'passport'}, hotel:{label:'Hotel stay', icon:'bed'}, car:{label:'Car hire', icon:'car'}};
// fragments as each source recorded them; "who" is the person they're matched to (null = not matched yet)
const SD_TRAVEL = [
  // trip A · Geneva 2–3 May
  {id:'F1', ds:'tr-api', type:'flight', name:'DELACROIX/MARCUS MR', doc:'FR 19FV40213', contact:'+44 7700 900123', t:SD_U(2026,5,2,7,10), t2:SD_U(2026,5,2,8,5), from:'LYS', to:'GVA', ref:'EZY1386', pnr:'K7Q2LM', seat:'3A', who:'sbj'},
  {id:'F2', ds:'tr-hotel', type:'hotel', name:'Delacroix, Marcus', doc:'FR 19FV40213', contact:'card ••8812', t:SD_U(2026,5,2,15), t2:SD_U(2026,5,3,11), at:'Hôtel Bristol, Geneva', ref:'Room 412', who:'sbj'},
  {id:'F3', ds:'tr-api', type:'flight', name:'DELACROIX/M MR', doc:'FR 19FV40213', contact:'+44 7700 900123', t:SD_U(2026,5,3,19,40), t2:SD_U(2026,5,3,20,30), from:'GVA', to:'LYS', ref:'EZY1391', pnr:'K7Q2LM', seat:'3A', who:'sbj'},
  {id:'F4', ds:'tr-api', type:'flight', name:'HALE/RICHARD MR', doc:'GB 551203988', contact:'r.hale@helios-holdings.co.uk', t:SD_U(2026,5,2,7,10), t2:SD_U(2026,5,2,8,5), from:'LYS', to:'GVA', ref:'EZY1386', pnr:'R2HX8B', seat:'3C', who:'hale'},
  {id:'F5', ds:'tr-hotel', type:'hotel', name:'Hale, Richard', doc:'GB 551203988', contact:'card ••3307', t:SD_U(2026,5,2,16), t2:SD_U(2026,5,3,10), at:'Hôtel Bristol, Geneva', ref:'Room 415', who:'hale'},
  // trip B · Cyprus 11–13 May
  {id:'F6', ds:'tr-api', type:'flight', name:'DELACROIX/MARCUS MR', doc:'FR 19FV40213', contact:'+44 7700 900123', t:SD_U(2026,5,11,6,50), t2:SD_U(2026,5,11,12,40), from:'LYS', to:'LCA', ref:'A3 611 / A3 900 via ATH', pnr:'P9WD3K', seat:'14A', who:'sbj'},
  {id:'F7', ds:'tr-border', type:'border', name:'DELACROIX MARCUS A', doc:'FR 19FV40213', t:SD_U(2026,5,11,13,5), at:'Larnaca Airport · entry', ref:'CY entry', who:'sbj'},
  {id:'F8', ds:'tr-hotel', type:'hotel', name:'Delacroix M.', doc:null, contact:'card ••8812', t:SD_U(2026,5,11,15), t2:SD_U(2026,5,13,11), at:'Amara Hotel, Limassol', ref:'Room 610', who:null},
  {id:'F9', ds:'tr-car', type:'car', name:'DELACROIX M', doc:'Licence FR 0712…', contact:'paid by card in the name A. KYRIAKOU', t:SD_U(2026,5,11,14), t2:SD_U(2026,5,13,16), at:'Limassol · Europcar', ref:'Toyota Corolla · KXM 551', who:null},
  {id:'F10', ds:'tr-border', type:'border', name:'DELACROIX MARCUS A', doc:'FR 19FV40213', t:SD_U(2026,5,13,18,20), at:'Larnaca Airport · exit', ref:'CY exit', who:'sbj'},
  {id:'F11', ds:'tr-api', type:'flight', name:'DELACROIX/MARCUS MR', doc:'FR 19FV40213', contact:'+44 7700 900123', t:SD_U(2026,5,13,19,15), t2:SD_U(2026,5,14,0,10), from:'LCA', to:'LYS', ref:'A3 901 / A3 610 via ATH', pnr:'P9WD3K', seat:'14A', who:'sbj'},
  {id:'F12', ds:'tr-api', type:'flight', name:'HALE/RICHARD MR', doc:'GB 551203988', contact:'r.hale@helios-holdings.co.uk', t:SD_U(2026,5,11,6,50), t2:SD_U(2026,5,11,12,40), from:'LYS', to:'LCA', ref:'A3 611 / A3 900 via ATH', pnr:'T4KQ7Z', seat:'14C', who:'hale'},
  {id:'F13', ds:'tr-hotel', type:'hotel', name:'Hale, R.', doc:'GB 551203988', contact:'card ••3307', t:SD_U(2026,5,11,15), t2:SD_U(2026,5,13,10), at:'Amara Hotel, Limassol', ref:'Room 612', who:'hale'},
  {id:'F14', ds:'tr-api', type:'flight', name:'MARTEL/JULIEN MR', doc:'FR 22KD81004', contact:'+33 6 12 00 4480', t:SD_U(2026,5,11,6,50), t2:SD_U(2026,5,11,9,5), from:'LYS', to:'ATH', ref:'A3 611', pnr:'M8BB2C', seat:'22F', who:'martel'},
  // trip C · Geneva 3–4 June
  {id:'F15', ds:'tr-api', type:'flight', name:'DELACROIX/MARCUS MR', doc:'FR 19FV40213', contact:'+44 7700 900123', t:SD_U(2026,6,3,20,5), t2:SD_U(2026,6,3,21,0), from:'LYS', to:'GVA', ref:'EZY1394', pnr:'C3VN6R', seat:'1A', who:'sbj'},
  {id:'F16', ds:'tr-border', type:'border', name:'M. DELACROIX', doc:'FR 19FV40213', t:SD_U(2026,6,4,6,41), at:'Geneva Airport · eGate, departures to non-Schengen', ref:'GVA_eGate_capture_0604', who:null},
  // a different man with the same surname
  {id:'F17', ds:'tr-api', type:'flight', name:'DELACROIX/MARCEL MR', doc:'FR 08AB11972', contact:'+33 1 44 00 2210', t:SD_U(2026,3,22,9,30), t2:SD_U(2026,3,22,10,35), from:'LYS', to:'CDG', ref:'AF7641', pnr:'D2LL0P', seat:'18D', who:null},
];
const SD_TR_PEOPLE = {
  sbj:   {name:'Marcus A. Delacroix', sub:'Subject · born 14 Mar 1971 · passport FR 19FV40213'},
  hale:  {name:'Richard Hale', sub:'CFO, Helios Holdings · passport GB 551203988'},
  martel:{name:'Julien Martel', sub:'Passport FR 22KD81004'},
};
// name-matching queue: fragments that might be the subject
const SD_TR_MATCH = [
  {id:'M1', frag:'F16', suggest:'Confirmed', why:['Passport number matches exactly (FR 19FV40213)','Name order differs only'], against:[]},
  {id:'M2', frag:'F8', suggest:'Likely', why:['Paid with card ••8812, the same card used at Hôtel Bristol (F2)','Dates fall inside a confirmed trip (11–13 May, Cyprus)'], against:['No passport or date of birth recorded']},
  {id:'M3', frag:'F9', suggest:'Possible', why:['Name and dates fit the Cyprus trip','Driving licence is French'], against:['Licence number is truncated','Paid by someone else: A. KYRIAKOU']},
  {id:'M4', frag:'F17', suggest:'Unlikely', why:['Same surname, initial M'], against:['Different passport (FR 08AB11972)','Contact number not linked to the subject','First name recorded as MARCEL']},
];
const SD_TR = { matches:{}, watches:[
  {id:'W1', what:'Marcus A. Delacroix · any travel', by:'You', alerts:[{t:SD_U(2026,6,4,6,41), text:'Geneva eGate, departures to non-Schengen', isNew:true}]},
  {id:'W2', what:'Route Lyon → Larnaca · anyone booked through Meridian Logistics', by:'Lena B.', alerts:[{t:SD_U(2026,5,11,6,50), text:'2 passengers, A3 611 via Athens'}]},
  {id:'W3', what:'Passport FR 19FV40213', by:'You', alerts:[]},
], scope:null };
function sdTrWho(f){ const m=SD_TR.matches[f.id]; if(m==='yes') return 'sbj'; if(m==='no') return null; return f.who; }
function sdTrTrips(who){
  const fr=SD_TRAVEL.filter(f=>sdTrWho(f)===who).sort((a,b)=>a.t-b.t);
  const trips=[]; fr.forEach(f=>{ const last=trips[trips.length-1]; if(last && f.t-last.end<36*36e5){ last.frags.push(f); last.end=Math.max(last.end,f.t2||f.t); } else trips.push({frags:[f], start:f.t, end:f.t2||f.t}); });
  return trips.map((tr,i)=>{
    const AP={LYS:'Lyon',GVA:'Geneva',LCA:'Larnaca',ATH:'Athens',CDG:'Paris'};
    const places=[...new Set(tr.frags.filter(f=>f.type==='flight'||f.type==='hotel').map(f=>f.type==='flight'?AP[f.to]||f.to:(f.at.split(',')[1]||f.at).trim()))].filter(p=>p!=='Lyon');
    const gaps=[];
    const flights=tr.frags.filter(f=>f.type==='flight');
    const out=flights[0], back=flights[flights.length-1];
    const egate=tr.frags.some(f=>f.type==='border'&&/eGate/.test(f.at)) && !flights.some(f=>f.from==='GVA');
    if(!egate && (!flights.length || (out && back && out===back))) gaps.push('No return flight found');
    if(egate) gaps.push('Left Geneva through the eGate at 06:41 on 4 Jun; no flight record matches. That carrier’s passenger data isn’t in our holdings.');
    if(tr.frags.some(f=>f.type==='flight'&&f.to==='LCA') && !tr.frags.some(f=>f.type==='hotel'||f.type==='car')) gaps.push('No accommodation found in Cyprus');
    return {id:'T'+(i+1), ...tr, places, gaps};
  });
}
function sdTrCoTravel(who){
  const mine=SD_TRAVEL.filter(f=>sdTrWho(f)===who);
  const rows={};
  SD_TRAVEL.filter(f=>sdTrWho(f)&&sdTrWho(f)!==who).forEach(o=>{
    mine.forEach(m=>{
      const sameFlight = o.type==='flight' && m.type==='flight' && o.ref.split(' ')[0]===m.ref.split(' ')[0] && Math.abs(o.t-m.t)<36e5;
      const sameHotel = o.type==='hotel' && m.type==='hotel' && o.at===m.at && o.t<m.t2 && m.t<o.t2;
      if(!sameFlight && !sameHotel) return;
      const k=sdTrWho(o); const r=rows[k]||(rows[k]={who:k, overlaps:[], bookings:new Set()});
      r.overlaps.push({kind:sameFlight?'Same flight':'Same hotel', t:m.t, what:sameFlight?m.ref+' · '+m.from+' → '+m.to+' · seats '+m.seat+' / '+o.seat:o.at+' · rooms '+m.ref.replace('Room ','')+' / '+o.ref.replace('Room ','')}); r.bookings.add(o.pnr||o.ref);
    });
  });
  // the car hire paid by Kyriakou is a different kind of link
  return [...Object.values(rows).map(r=>{
      const indep=r.bookings.size; const strength=r.overlaps.length>=3&&indep>=2?'Strong':r.overlaps.length>=2?'Moderate':'Weak';
      return {...r, name:SD_TR_PEOPLE[r.who].name, sub:SD_TR_PEOPLE[r.who].sub, strength, indep,
        note:strength==='Strong'?'Booked separately each time, so the overlaps aren’t one shared booking.':r.overlaps.length===1?'One overlap on a busy route; could be chance.':''}; }),
    ...(who==='sbj'&&SD_TR.matches.F9==='yes'?[{who:'kyriakou', name:'A. Kyriakou', sub:'Holder of the Limassol account ••4471', overlaps:[{kind:'Paid for travel', t:SD_U(2026,5,11,14), what:'Car hire in Limassol, 11–13 May, paid by card in this name'}], strength:'Different kind of link', indep:1, note:'Not travel together: this person paid for the subject’s car.'}]:[])
  ].sort((a,b)=>b.overlaps.length-a.overlaps.length);
}
function sdTravelSearch(q){
  const l=String(q||'').toLowerCase().replace(/\s+/g,' ').trim(); if(!l) return [];
  const d=l.replace(/[^\d]/g,'');
  return SD_TRAVEL.filter(f=>{ const hay=(f.name+' '+(f.doc||'')+' '+(f.contact||'')+' '+(f.at||'')+' '+(f.from||'')+' '+(f.to||'')+' '+f.ref).toLowerCase();
    return hay.includes(l) || (d.length>=7 && (f.contact||'').replace(/[^\d]/g,'').includes(d)) || (/delacroix|marcus/.test(l)&&/delacroix/i.test(f.name)) || (/limassol|cyprus/.test(l)&&/limassol|LCA|Larnaca/i.test(hay)) || (/geneva|gva/.test(l)&&/geneva|gva/i.test(hay)); });
}

// ======================= TELEMETRY DATA =======================
// [minutes after start, lon, lat]
const SD_TEL_EPISODES = {
  flight:{label:'4 Jun · 9H-VJX, Geneva → Larnaca', start:SD_U(2026,6,4,7,20), dur:230, bbox:[2.5,33,36,47.8]},
  vessel:{label:'14–15 May · KYRENIA STAR off Limassol', start:SD_U(2026,5,14,21,0), dur:600, bbox:[31.6,33.85,34.9,35.25]},
};
const SD_TRACKS = [
  {id:'TK1', ep:'flight', kind:'aircraft', ident:'9H-VJX', what:'Cessna Citation XLS · operator Kyrenia Air Charter Ltd', src:'ADS-B', color:'#2563EB',
    pts:[[0,6.11,46.24],[20,8.5,45.2],[42,10.0,44.8,'bad'],[50,12.0,42.5],[80,15.5,40.2],[105,17.8,38.9],[112,18.2,38.6],[150,22.6,36.1],[180,26.0,35.3],[205,29.8,34.9],[225,33.62,34.88]], gap:[112,150]},
  {id:'TK2', ep:'flight', kind:'aircraft', ident:'R-0604-117', what:'Radar track, no identity', src:'Radar (civil ATC feed)', color:'#9333EA',
    pts:[[105,17.9,38.85],[110,18.2,38.6],[125,19.6,37.8],[140,21.2,36.9],[155,22.4,36.2]]},
  {id:'TK3', ep:'flight', kind:'aircraft', ident:'R-0604-131', what:'Radar track, no identity · FL 120', src:'Radar (civil ATC feed)', color:'#94A3B8',
    pts:[[118,19.0,39.6],[135,20.1,39.1],[150,21.0,38.7]]},
  {id:'TK4', ep:'vessel', kind:'vessel', ident:'KYRENIA STAR', what:'Motor yacht · IMO 9381442 · owner Kyrenia Marine Ltd', src:'AIS', color:'#0D9488',
    pts:[[30,33.03,34.65],[50,33.0,34.55],[65,32.95,34.45],[70,32.93,34.42],[440,33.35,34.15],[490,33.55,34.32],[540,33.62,34.6],[600,33.63,34.88]], gap:[70,440]},
];
const SD_TEL_ANOM = [
  {id:'A1', track:'TK1', t:SD_U(2026,6,4,9,12), title:'ADS-B gap · 38 min over the Ionian Sea', verdict:'Likely a coverage gap', tone:'neutral',
    detail:'Receivers are sparse here: 31% of flights on this route lose ADS-B in the same stretch. Radar track R-0604-117 covers the gap and is a fusion candidate.'},
  {id:'A2', track:'TK4', t:SD_U(2026,5,14,22,10), title:'AIS off for 6 h 10 min, 10 nm south of Limassol', verdict:'Possibly deliberate', tone:'warn',
    detail:'Coverage here is good: 2% of vessels lose AIS in this area. Went dark at 22:10, 19 minutes after the wire instructions were emailed; reappeared at 04:20 off Cape Gata.'},
  {id:'A3', track:'TK1', t:SD_U(2026,6,4,8,2), title:'Speed jump · one point implies 1,150 kn', verdict:'Sensor error · excluded', tone:'muted',
    detail:'A single position out of sequence. Calibration rules dropped it from the track automatically; it’s kept here for the record.'},
];
const SD_TEL_FUSION = [
  {id:'U1', a:'TK1', b:'TK2', score:96, why:['Starts 1.2 nm from the last ADS-B position and ends 1.0 nm from the first one after the gap','Speed 410–418 kn, the same as 9H-VJX either side','Altitude FL 410, as filed'], recommend:'merge'},
  {id:'U2', a:'TK1', b:'TK3', score:38, why:['Overlaps the gap in time'], against:['Flying at FL 120, 29,000 ft below 9H-VJX','40 nm north of the expected path'], recommend:'separate'},
];
const SD_TEL_VISITS = [SD_U(2026,1,12,11),SD_U(2026,3,3,10),SD_U(2026,4,14,12),SD_U(2026,5,13,9),SD_U(2026,6,4,11,5)];
const SD_TEL_SOURCES = [
  {name:'ADS-B (receiver network)', cover:'Good over land; gaps over open sea', cal:'Positions out of sequence or implying > 700 kn are dropped', n:'1.2 M positions'},
  {name:'Radar (civil ATC feed)', cover:'Ionian and Eastern Mediterranean FIRs', cal:'No identity; ±0.5 nm', n:'84 k tracks'},
  {name:'AIS (terrestrial + satellite)', cover:'Good within 40 nm of Cyprus', cal:'Vessel-reported; can be switched off or spoofed', n:'310 k positions'},
];
const SD_TEL = { fusion:{}, scope:null };
function sdTrackSearch(q){
  const l=String(q||'').toLowerCase(); if(!l) return [];
  return SD_TRACKS.filter(t=>(t.ident+' '+t.what).toLowerCase().includes(l) || (/larnaca|lca|limassol|cyprus|kyrenia/.test(l)&&t.ident!=='R-0604-131') || (/geneva|gva/.test(l)&&t.ep==='flight'&&t.kind==='aircraft'&&t.ident==='9H-VJX'));
}

// ======================= SHARED BITS =======================
function sdWsScopeFromInv(){ const inv=sdInvActive(); return {inv:inv.name, people:['Marcus A. Delacroix','Richard Hale'], range:'25 Apr – 20 Jun 2026'}; }
function sdOpenWs(ws, scoped){ window.__sdWsMode='viewer'; const sc=scoped?sdWsScopeFromInv():null; if(ws==='travel') SD_TR.scope=sc; else SD_TEL.scope=sc; window.__sdWsOpen=(window.__sdWsOpen||0)+1; window.__setPage&&window.__setPage(ws); window.dispatchEvent(new Event('sd:change')); window.scrollTo({top:0}); }
function SdScopeBar({scope, onClear}){
  if(!scope) return null;
  return <div role="status" style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-2) var(--space-5)',background:'var(--accent-subtle)',color:'var(--accent)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
    <Icon name="briefcase-search" size={15}/><span style={{flex:1}}>Scoped to <b>“{scope.inv}”</b> · {scope.people.join(', ')} · {scope.range}. What you confirm here goes to that investigation’s Review as a lead.</span>
    <button className="btn btn-ghost" onClick={()=>window.__setPage('investigation')}>Back to the investigation</button>
    <button className="btn btn-ghost" onClick={onClear}>Clear scope</button></div>;
}
function SdLeadBtn({mk, label}){
  const [sent,setSent]=React.useState(false);
  return <button className="btn btn-secondary" disabled={sent} onClick={()=>{ sdInvAdd({...mk(), state:'lead', pattern:true}); setSent(true); }}><Icon name="briefcase-search" size={14}/>{sent?'Added as a lead':(label||'Add to investigation as a lead')}</button>;
}
const SD_KIND_ICON_V6 = {travel:'airplane', track:'radar'};
Object.assign(SD_KIND_ICON, SD_KIND_ICON_V6);

// ======================= TRAVEL WORKSPACE =======================
function TravelWorkspace({setPage}){
  useSdTick();
  const [mode]=React.useState(sdTakeWsMode);
  const [tab,setTab]=React.useState(()=>SD_V8()&&mode==='workspace'?'queue':'itinerary');
  const [who,setWho]=React.useState('sbj');
  const pending=SD_TR_MATCH.filter(m=>!SD_TR.matches[m.frag]).length;
  const newAlerts=SD_TR.watches.reduce((s,w)=>s+w.alerts.filter(a=>a.isNew).length,0);
  if(SD_V8() && mode==='workspace') return <SdQueueShell ws="travel" setPage={setPage} tab={tab} setTab={setTab} apply={g=>{ g.tab&&setTab(g.tab); g.who&&setWho(g.who); }} cur={{tab, who}}
    tools={[['itinerary','Itinerary'],['match','Name matching',null,pending?String(pending):null],['co','Co-travellers'],['watch','Watches']]}
    above={<SdScopeBar scope={SD_TR.scope} onClear={()=>{ SD_TR.scope=null; sdEmit(); }}/>}
    action={<label style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Person
      <select value={who} onChange={e=>setWho(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{Object.entries(SD_TR_PEOPLE).map(([k,p])=><option key={k} value={k}>{p.name}</option>)}</select></label>}>
    {()=><React.Fragment>
      {tab==='itinerary' && <SdItinerary who={who}/>}
      {tab==='match' && <SdNameMatch/>}
      {tab==='co' && <SdCoTravel who={who}/>}
      {tab==='watch' && <SdWatches/>}
    </React.Fragment>}
  </SdQueueShell>;
  return (
    <div>
      <PageHeader title={sdIsViewer(mode)?'Itinerary viewer':'Travel'} setPage={setPage} wide crumbs={sdIsViewer(mode)?[{label:'Explorer',onClick:exHome},{label:SD_TR_PEOPLE[who].name}]:[{label:'Workspaces',page:'workspaces'},{label:'Travel'}]}
        action={<React.Fragment>
          {SD_V7() && <SdStartDraftBtn what={()=>({name:'Draft · travel of '+SD_TR_PEOPLE[who].name, item:{kind:'travel', title:'Travel history · '+SD_TR_PEOPLE[who].name, source:'Itinerary viewer', t:SD_U(2026,5,2), preview:sdTrTrips(who).map(t=>sdShortDate(t.start)+' '+t.places.join(', ')).join(' · ')}})}/>}
          <label style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Person
            <select value={who} onChange={e=>setWho(e.target.value)} style={{height:32,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-2)',fontFamily:'inherit',fontSize:'var(--text-sm)',background:'#fff'}}>{Object.entries(SD_TR_PEOPLE).map(([k,p])=><option key={k} value={k}>{p.name}</option>)}</select></label>
        </React.Fragment>}/>
      <SdScopeBar scope={SD_TR.scope} onClear={()=>{ SD_TR.scope=null; sdEmit(); }}/>
      <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
        <SegControl variant="underline" tabs label="Travel" value={tab} onChange={setTab} options={sdTabsFor('travel', mode, [['itinerary','Itinerary'],['match','Name matching',null,String(pending)],['co','Co-travellers'],['watch','Watches',null,newAlerts?newAlerts+' new':null]])}/>
      </div>
      <SdMonitorFrame ws="travel" mode={mode} cur={{tab, who}} apply={g=>{ g.tab&&setTab(g.tab); g.who&&setWho(g.who); }}>
      <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {tab==='itinerary' && <SdItinerary who={who}/>}
        {tab==='match' && <SdNameMatch/>}
        {tab==='co' && <SdCoTravel who={who}/>}
        {tab==='watch' && <SdWatches/>}
      </div>
      </SdMonitorFrame>
    </div>
  );
}
function SdFrag({f, compact}){
  const T=SD_TR_TYPE[f.type];
  return <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2-5)',fontSize:'var(--text-sm)'}}>
    <span style={{width:26,height:26,borderRadius:7,border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none',color:'var(--secondary-foreground)'}}><Icon name={T.icon} size={13}/></span>
    <span style={{flex:1,minWidth:0}}>
      <span style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{f.type==='flight'?f.from+' → '+f.to+' · '+f.ref:f.at}</span>
      <span className="muted"> · {sdWhen(f.t)}{f.t2&&f.type!=='flight'?' – '+sdShortDate(f.t2):''}</span>
      {!compact && <span className="muted" style={{display:'block',fontSize:'var(--text-xs)'}}>Recorded as “{f.name}”{f.doc?' · '+f.doc:''}{f.contact?' · '+f.contact:''} · {SD_TR_DS[f.ds].name}</span>}
    </span></div>;
}
function SdItinerary({who}){
  const trips=sdTrTrips(who), P=SD_TR_PEOPLE[who];
  const unmatched=who==='sbj'?SD_TR_MATCH.filter(m=>!SD_TR.matches[m.frag]&&m.suggest!=='Unlikely').length:0;
  return <React.Fragment>
    <div style={{display:'flex',alignItems:'flex-end',gap:'var(--space-3)'}}>
      <div style={{flex:1}}><h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>{P.name}</h2><div className="muted" style={{fontSize:'var(--text-sm)'}}>{P.sub} · {trips.length} trips built from {trips.reduce((s,t)=>s+t.frags.length,0)} records</div></div>
      <SdLeadBtn label="Add travel history to investigation" mk={()=>({kind:'travel', title:'Travel history · '+P.name+' · '+trips.length+' trips', source:'Travel · itinerary built from '+trips.reduce((s,t)=>s+t.frags.length,0)+' records', t:trips[0]&&trips[0].start, preview:trips.map(t=>sdShortDate(t.start)+' '+t.places.join(', ')).join(' · ')})}/>
    </div>
    {unmatched>0 && <div className="card" style={{padding:'var(--space-3) var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',background:'var(--warning-subtle)',color:'var(--warning-foreground)'}}><Icon name="alert" size={15}/><span style={{flex:1}}>{unmatched} records might be {P.name} but aren’t matched yet, so they’re not in these trips.</span><span className="muted">See Name matching</span></div>}
    {trips.map(tr=>(
      <section key={tr.id} className="card" style={{padding:'var(--space-4)',display:'flex',gap:'var(--space-4)'}}>
        <div style={{width:150,flex:'none'}}>
          <div className="eyebrow">Trip</div>
          <div style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>{sdShortDate(tr.start)}{sdShortDate(tr.start)!==sdShortDate(tr.end)?' – '+sdShortDate(tr.end):''}</div>
          <div className="muted" style={{fontSize:'var(--text-sm)'}}>{tr.places.join(' · ')}</div>
        </div>
        <div style={{flex:1,display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          {tr.frags.map(f=><SdFrag key={f.id} f={f}/>)}
          {tr.gaps.map(g=><div key={g} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--warning-foreground)',padding:'var(--space-2) var(--space-2-5)',borderRadius:8,background:'var(--warning-subtle)'}}><Icon name="alert" size={14}/><span style={{flex:1}}>{g}</span>
            {/eGate/.test(g) && <button className="linkish" style={{...btnLink,whiteSpace:'nowrap'}} onClick={()=>{ SD_TEL.ep='flight'; sdOpenWs('telemetry', !!SD_TR.scope); }}>Check Telemetry →</button>}</div>)}
        </div>
      </section>))}
  </React.Fragment>;
}
function SdNameMatch(){
  useSdTick();
  const tone={Confirmed:'var(--success-foreground)',Likely:'var(--accent)',Possible:'var(--warning-foreground)',Unlikely:'var(--muted-foreground)'};
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>Records that might be <b style={{color:'var(--foreground)'}}>Marcus A. Delacroix</b>. A match adds the record to his itinerary; the link stays local until a steward approves sharing it.</p>
    {SD_TR_MATCH.map(m=>{ const f=SD_TRAVEL.find(x=>x.id===m.frag), d=SD_TR.matches[m.frag];
      return <section key={m.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)',opacity:d?.75:1}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><b style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>“{f.name}”</b>
          <span className="pill pill--sm" style={{background:'#fff',border:'1px solid var(--border)',color:tone[m.suggest]}}>Suggested: {m.suggest}</span><span style={{flex:1}}></span>
          {d && <span className="pill pill--sm" style={{background:d==='yes'?'var(--success-subtle)':'var(--secondary)',color:d==='yes'?'var(--success-foreground)':'var(--secondary-foreground)'}}>{d==='yes'?'Matched':'Not him'}</span>}</div>
        <SdFrag f={f}/>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3)',fontSize:'var(--text-sm)'}}>
          <div><div className="eyebrow">For</div>{m.why.map(w=><div key={w} style={{display:'flex',gap:6}}><Icon name="check" size={13} style={{color:'var(--success-foreground)',marginTop:3}}/>{w}</div>)}</div>
          <div><div className="eyebrow">Against</div>{m.against.length?m.against.map(w=><div key={w} style={{display:'flex',gap:6}}><Icon name="x" size={13} style={{color:'var(--warning-foreground)',marginTop:3}}/>{w}</div>):<span className="muted">Nothing</span>}</div>
        </div>
        <div style={{display:'flex',gap:'var(--space-2)'}}>
          {!d ? <React.Fragment><button className="btn btn-primary" onClick={()=>{ SD_TR.matches[m.frag]='yes'; sdEmit(); window.__flash&&window.__flash('Matched to Marcus A. Delacroix · added to his itinerary'); }}>It’s him</button>
            <button className="btn btn-secondary" onClick={()=>{ SD_TR.matches[m.frag]='no'; sdEmit(); }}>Not him</button></React.Fragment>
            : <button className="btn btn-ghost" onClick={()=>{ delete SD_TR.matches[m.frag]; sdEmit(); }}>Undo</button>}
        </div>
      </section>; })}
  </React.Fragment>;
}
function SdCoTravel({who}){
  useSdTick();
  const rows=sdTrCoTravel(who);
  const col={Strong:'var(--danger, #DC2626)',Moderate:'var(--warning-foreground)',Weak:'var(--muted-foreground)'};
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>People who shared a flight or hotel with <b style={{color:'var(--foreground)'}}>{SD_TR_PEOPLE[who].name}</b>, scored on how many times and whether they booked separately.{SD_TR.matches.F9!=='yes'&&who==='sbj'?' Match the Limassol car hire to see who paid for it.':''}</p>
    {rows.map(r=><section key={r.who} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
        <div style={{flex:1}}><b style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>{r.name}</b><div className="muted" style={{fontSize:'var(--text-sm)'}}>{r.sub}</div></div>
        <span style={{fontSize:'var(--text-sm)'}}><b>{r.overlaps.length}</b> overlap{r.overlaps.length===1?'':'s'} · <b>{r.indep}</b> separate booking{r.indep===1?'':'s'}</span>
        <span className="pill pill--sm" style={{background:'#fff',border:'1px solid var(--border)',color:col[r.strength]||'var(--accent)'}}>{r.strength}</span>
      </div>
      {r.overlaps.map((o,i)=><div key={i} style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}><span style={{width:110,flex:'none'}}>{sdShortDate(o.t)}</span><span style={{width:120,flex:'none',color:'var(--foreground)'}}>{o.kind}</span><span>{o.what}</span></div>)}
      {r.note && <div className="muted" style={{fontSize:'var(--text-xs)'}}>{r.note}</div>}
      <div><SdLeadBtn mk={()=>({kind:'travel', title:'Travelled with '+r.name+' · '+r.overlaps.length+' overlaps', source:'Travel · co-travellers · '+SD_TR_PEOPLE[who].name, t:r.overlaps[0].t, preview:r.overlaps.map(o=>sdShortDate(o.t)+' '+o.kind.toLowerCase()).join(', ')+'. '+(r.note||'')})}/></div>
    </section>)}
  </React.Fragment>;
}
function SdWatches(){
  useSdTick();
  const [adding,setAdding]=React.useState(false); const [what,setWhat]=React.useState('');
  return <React.Fragment>
    <div style={{display:'flex',alignItems:'center'}}><p className="muted" style={{margin:0,flex:1,fontSize:'var(--text-sm)'}}>Standing watches alert you when new travel records arrive for a person, document or route.</p>
      <button className="btn btn-primary" onClick={()=>setAdding(true)}><Icon name="plus" size={14}/>New watch</button></div>
    {adding && <form className="card" onSubmit={e=>{ e.preventDefault(); if(!what.trim()) return; SD_TR.watches.push({id:'W'+(SD_TR.watches.length+1), what:what.trim(), by:'You', alerts:[]}); setWhat(''); setAdding(false); sdEmit(); }} style={{padding:'var(--space-3)',display:'flex',gap:'var(--space-2)'}}>
      <input autoFocus aria-label="What to watch" value={what} onChange={e=>setWhat(e.target.value)} placeholder="A person, passport number or route, e.g. Richard Hale" style={{flex:1,height:34,borderRadius:8,border:'1px solid var(--border-strong)',padding:'0 var(--space-3)',fontFamily:'inherit',fontSize:'var(--text-sm)'}}/>
      <button className="btn btn-primary">Save watch</button><button type="button" className="btn btn-ghost" onClick={()=>setAdding(false)}>Cancel</button></form>}
    {SD_TR.watches.map(w=><section key={w.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Icon name="eye" size={16}/><b style={{flex:1,fontWeight:'var(--weight-semibold)'}}>{w.what}</b><span className="muted" style={{fontSize:'var(--text-sm)'}}>Set by {w.by}</span></div>
      {w.alerts.length?w.alerts.map((a,i)=><div key={i} style={{display:'flex',gap:'var(--space-2)',alignItems:'center',fontSize:'var(--text-sm)',paddingLeft:24}}>
        {a.isNew && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>New</span>}<span>{sdWhen(a.t)} · {a.text}</span></div>)
        : <span className="muted" style={{fontSize:'var(--text-sm)',paddingLeft:24}}>No alerts yet</span>}
    </section>)}
  </React.Fragment>;
}

// ======================= TELEMETRY WORKSPACE =======================
function sdTelPos(tr, m){
  const P=tr.pts.filter(p=>p[3]!=='bad'); if(m<P[0][0]||m>P[P.length-1][0]) return null;
  if(tr.gap && m>tr.gap[0] && m<tr.gap[1]) return null;
  for(let i=1;i<P.length;i++){ if(m<=P[i][0]){ const a=P[i-1], b=P[i], k=(m-a[0])/((b[0]-a[0])||1); return [a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k]; } }
  return null;
}
const SD_PLACES = [['Lyon',4.85,45.76,'flight'],['Geneva',6.11,46.24,'flight'],['Athens',23.94,37.94,'flight'],['Larnaca',33.62,34.88],['Limassol',33.04,34.68,'vessel'],['Cape Gata',33.05,34.56,'vessel'],['Paphos',32.42,34.77,'vessel']];
const SD_LAND = {Cyprus:[[32.27,35.1],[32.32,34.9],[32.45,34.72],[32.7,34.64],[32.95,34.64],[33.05,34.56],[33.1,34.68],[33.35,34.72],[33.62,34.8],[33.75,34.97],[34.08,34.98],[34.6,35.68],[34.1,35.45],[33.6,35.36],[33.0,35.36],[32.6,35.18]],
  Crete:[[23.5,35.3],[24.3,35.6],[25.5,35.4],[26.3,35.25],[26.2,35.0],[24.8,34.92],[23.6,35.2]]};
function SdTelMap({ep, m, fused, focus}){
  const E=SD_TEL_EPISODES[ep], [x0,y0,x1,y1]=E.bbox, W=900, H=Math.round(W*(y1-y0)/(x1-x0)/Math.cos((y0+y1)/2*Math.PI/180));
  const px=(lon,lat)=>[(lon-x0)/(x1-x0)*W, (y1-lat)/(y1-y0)*H];
  const tracks=SD_TRACKS.filter(t=>t.ep===ep);
  const line=pts=>pts.map(p=>px(p[1],p[2]).map(v=>v.toFixed(1)).join(',')).join(' ');
  return <svg viewBox={'0 0 '+W+' '+H} style={{width:'100%',display:'block',background:'#EEF5FB',borderRadius:10}} role="img" aria-label={'Schematic map, '+E.label}>
    {Array.from({length:9},(_,i)=>{ const lon=x0+(x1-x0)*i/8; return <line key={'g'+i} x1={px(lon,0)[0]} x2={px(lon,0)[0]} y1={0} y2={H} stroke="#DCE7F2"/>; })}
    {Array.from({length:6},(_,i)=>{ const lat=y0+(y1-y0)*i/5; return <line key={'h'+i} y1={px(0,lat)[1]} y2={px(0,lat)[1]} x1={0} x2={W} stroke="#DCE7F2"/>; })}
    {Object.entries(SD_LAND).map(([k,p])=><polygon key={k} points={line(p.map(q=>[0,q[0],q[1]]))} fill="#E7E3D8" stroke="#CFC8B6"/>)}
    {ep==='flight' && [['Alps',8,46.6],['Italy',13,42.8],['Ionian Sea',19.5,37.3],['Greece',22.2,39.8],['Crete',24.9,35.75],['Cyprus',32.4,35.5]].map(([n,a,b])=><text key={n} x={px(a,b)[0]} y={px(a,b)[1]} fontSize="13" fill="#8A97A8" fontStyle="italic">{n}</text>)}
    {tracks.map(t=>{ const P=t.pts.filter(p=>p[3]!=='bad'); const segs=t.gap?[P.filter(p=>p[0]<=t.gap[0]),P.filter(p=>p[0]>=t.gap[1])]:[P];
      const dim=focus&&focus!==t.id&&!(fused&&t.id==='TK2'&&focus==='TK1');
      const asPart=fused&&t.id==='TK2';
      return <g key={t.id} opacity={dim?.35:1}>
        {segs.map((s,i)=><polyline key={i} points={line(s)} fill="none" stroke={asPart?SD_TRACKS[0].color:t.color} strokeWidth={2.5} strokeDasharray={asPart?'6 4':null}/>)}
        {t.gap && <polyline points={line([P.find(p=>p[0]===t.gap[0]),P.find(p=>p[0]===t.gap[1])])} fill="none" stroke={t.color} strokeWidth={1.5} strokeDasharray="2 5" opacity=".7"/>}
        {t.pts.filter(p=>p[3]==='bad').map((p,i)=><g key={'b'+i}><circle cx={px(p[1],p[2])[0]} cy={px(p[1],p[2])[1]} r={5} fill="none" stroke="#DC2626" strokeWidth={1.5}/><text x={px(p[1],p[2])[0]+8} y={px(p[1],p[2])[1]+4} fontSize="11" fill="#DC2626">dropped point</text></g>)}
      </g>; })}
    {SD_PLACES.map(([n,a,b,only])=>{ if(a<x0||a>x1||b<y0||b>y1||(only&&only!==ep)) return null; const [x,y]=px(a,b); return <g key={n}><circle cx={x} cy={y} r={3.5} fill="#334155"/><text x={x+6} y={y-6} fontSize="12" fill="#334155" fontWeight="600">{n}</text></g>; })}
    {tracks.map(t=>{ if(fused&&t.id==='TK2') return null; const p=sdTelPos(t,m)||(fused&&t.id==='TK1'?sdTelPos(SD_TRACKS[1],m):null); if(!p) return null; const [x,y]=px(p[0],p[1]);
      return <g key={'m'+t.id}><circle cx={x} cy={y} r={7} fill={t.color} stroke="#fff" strokeWidth={2.5}/><text x={x+10} y={y+4} fontSize="12" fontWeight="700" fill={t.color}>{t.ident}</text></g>; })}
  </svg>;
}
function TelemetryWorkspace({setPage}){
  useSdTick();
  const [tab,setTab]=React.useState('map');
  const [mode]=React.useState(sdTakeWsMode);
  if(SD_V8() && mode==='workspace') return <SdTelWorkspace8 setPage={setPage}/>;
  return (
    <div>
      <PageHeader title={sdIsViewer(mode)?'Track viewer':'Telemetry'} setPage={setPage} wide crumbs={sdIsViewer(mode)?[{label:'Explorer',onClick:exHome},{label:'Tracks'}]:[{label:'Workspaces',page:'workspaces'},{label:'Telemetry'}]}
        action={SD_V7() && <SdStartDraftBtn what={()=>({name:'Draft · 9H-VJX and KYRENIA STAR', item:{kind:'track', title:'9H-VJX Geneva → Larnaca, 4 Jun', source:'Track viewer · ADS-B', t:SD_U(2026,6,4,7,20), preview:'Departed 07:20, 39 minutes after Delacroix passed the Geneva eGate.'}})}/>}/>
      <SdScopeBar scope={SD_TEL.scope} onClear={()=>{ SD_TEL.scope=null; sdEmit(); }}/>
      <div className="seg-host" style={{flex:'none',padding:'0 var(--space-5)',borderBottom:'1px solid var(--border)',background:'#fff',height:45}}>
        <SegControl variant="underline" tabs label="Telemetry" value={tab} onChange={setTab} options={sdTabsFor('telemetry', mode, [['map','Map & playback'],['fusion','Fusion',null,String(SD_TEL_FUSION.filter(u=>!SD_TEL.fusion[u.id]).length)],['anom','Anomalies',null,String(SD_TEL_ANOM.length)],['pol','Pattern of life'],['src','Sources & quality']])}/>
      </div>
      <SdMonitorFrame ws="telemetry" mode={mode} cur={{tab, ep:SD_TEL.ep}} apply={g=>{ g.tab&&setTab(g.tab); if(g.ep){ SD_TEL.ep=g.ep; sdEmit(); } }}>
      <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {tab==='map' && <SdTelPlayback/>}
        {tab==='fusion' && <SdTelFusion/>}
        {tab==='anom' && <SdTelAnoms/>}
        {tab==='pol' && <SdTelPattern/>}
        {tab==='src' && <SdTelSources/>}
      </div>
      </SdMonitorFrame>
    </div>
  );
}
function SdTelPlayback(){
  useSdTick();
  const [ep,setEp]=React.useState(()=>SD_TEL.ep||'flight');
  const E=SD_TEL_EPISODES[ep];
  const [m,setM]=React.useState(ep==='flight'?120:60);
  const [play,setPlay]=React.useState(false);
  const [focus,setFocus]=React.useState(null);
  React.useEffect(()=>{ if(!play) return; const iv=setInterval(()=>setM(x=>{ if(x>=E.dur){ setPlay(false); return E.dur; } return x+E.dur/120; }),60); return ()=>clearInterval(iv); },[play,ep]);
  const fused=SD_TEL.fusion.U1==='merge';
  const tracks=SD_TRACKS.filter(t=>t.ep===ep);
  const now=E.start+m*6e4;
  const anoms=SD_TEL_ANOM.filter(a=>SD_TRACKS.find(t=>t.id===a.track).ep===ep);
  return <React.Fragment>
    <div style={{display:'flex',gap:'var(--space-2)',alignItems:'center',flexWrap:'wrap'}}>
      {Object.entries(SD_TEL_EPISODES).map(([k,v])=><button key={k} className="chip" aria-pressed={ep===k} style={ep===k?{background:'var(--accent-subtle)',color:'var(--accent)',borderColor:'var(--accent)'}:null} onClick={()=>{ setEp(k); SD_TEL.ep=k; setM(k==='flight'?120:60); setPlay(false); setFocus(null); }}>{v.label}</button>)}
    </div>
    <div style={{display:'flex',gap:'var(--space-4)',alignItems:'flex-start'}}>
      <section className="card" style={{flex:1,minWidth:0,padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <SdTelMap ep={ep} m={m} fused={fused} focus={focus}/>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
          <button className="btn btn-primary btn-icon" aria-label={play?'Pause':'Play'} onClick={()=>{ if(m>=E.dur) setM(0); setPlay(p=>!p); }}><Icon name={play?'pause':'play'} size={16}/></button>
          <input type="range" aria-label="Time" min={0} max={E.dur} step={1} value={m} onChange={e=>{ setPlay(false); setM(Number(e.target.value)); }} style={{flex:1,accentColor:'var(--accent)'}}/>
          <span style={{width:130,textAlign:'right',fontVariantNumeric:'tabular-nums',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)'}}>{sdWhen(now)}</span>
        </div>
        <div className="muted" style={{fontSize:'var(--text-xs)'}}>Schematic map. Dotted line: no positions received. {fused&&ep==='flight'?'Dashed blue: radar track R-0604-117, merged into 9H-VJX.':''}</div>
      </section>
      <aside style={{width:320,flex:'none',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        <div className="card" style={{padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          <div className="eyebrow">Tracks</div>
          {tracks.map(t=>{ const merged=fused&&t.id==='TK2'; return <button key={t.id} onClick={()=>setFocus(f=>f===t.id?null:t.id)} aria-pressed={focus===t.id} style={{...btnLink,display:'flex',gap:'var(--space-2)',alignItems:'flex-start',textAlign:'left',padding:'var(--space-1-5)',borderRadius:8,background:focus===t.id?'var(--accent-subtle)':'transparent'}}>
            <span style={{width:10,height:10,borderRadius:5,background:t.color,marginTop:5,flex:'none'}}></span>
            <span style={{fontSize:'var(--text-sm)'}}><b style={{color:'var(--foreground)'}}>{t.ident}</b>{merged && <span className="muted"> · merged into 9H-VJX</span>}<br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{t.what} · {t.src}</span></span></button>; })}
        </div>
        <div className="card" style={{padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
          <div className="eyebrow">In this window</div>
          {anoms.map(a=><button key={a.id} onClick={()=>{ setM(Math.max(0,Math.round((a.t-E.start)/6e4))); setPlay(false); }} style={{...btnLink,textAlign:'left',fontSize:'var(--text-sm)',display:'flex',gap:'var(--space-2)'}}><Icon name="alert" size={14} style={{marginTop:3,color:a.tone==='warn'?'var(--warning-foreground)':'var(--muted-foreground)'}}/><span><span style={{color:'var(--foreground)'}}>{a.title}</span><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{sdTime(a.t)} · {a.verdict} · jump to</span></span></button>)}
          {ep==='flight' && <div style={{fontSize:'var(--text-xs)',padding:'var(--space-2)',borderRadius:8,background:'var(--accent-subtle)',color:'var(--accent)'}}>Departed Geneva 07:20, 39 minutes after Delacroix passed the Geneva eGate (Travel).</div>}
        </div>
      </aside>
    </div>
  </React.Fragment>;
}
function SdTelFusion(){
  useSdTick();
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>Tracks from different sensors that may be the same object. Merging fills gaps; the decision and its reasons are kept with the track.</p>
    {SD_TEL_FUSION.map(u=>{ const A=SD_TRACKS.find(t=>t.id===u.a), B=SD_TRACKS.find(t=>t.id===u.b), d=SD_TEL.fusion[u.id];
      return <section key={u.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><b style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>{B.ident}</b><span className="muted">({B.src})</span><Icon name="arrow_right" size={14}/><b style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>{A.ident}</b><span className="muted">({A.src})</span>
          <span style={{flex:1}}></span><span className="pill pill--sm" style={{background:u.score>80?'var(--success-subtle)':'var(--secondary)',color:u.score>80?'var(--success-foreground)':'var(--secondary-foreground)'}}>Same object: {u.score}%</span>
          {d && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>{d==='merge'?'Merged':'Kept separate'}</span>}</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3)',fontSize:'var(--text-sm)'}}>
          <div><div className="eyebrow">For</div>{u.why.map(w=><div key={w} style={{display:'flex',gap:6}}><Icon name="check" size={13} style={{color:'var(--success-foreground)',marginTop:3}}/>{w}</div>)}</div>
          <div><div className="eyebrow">Against</div>{(u.against||[]).length?u.against.map(w=><div key={w} style={{display:'flex',gap:6}}><Icon name="x" size={13} style={{color:'var(--warning-foreground)',marginTop:3}}/>{w}</div>):<span className="muted">Nothing</span>}</div>
        </div>
        <div style={{display:'flex',gap:'var(--space-2)'}}>
          {!d ? <React.Fragment><button className={'btn '+(u.recommend==='merge'?'btn-primary':'btn-secondary')} onClick={()=>{ SD_TEL.fusion[u.id]='merge'; sdEmit(); window.__flash&&window.__flash(B.ident+' merged into '+A.ident); }}>Merge</button>
            <button className={'btn '+(u.recommend==='separate'?'btn-primary':'btn-secondary')} onClick={()=>{ SD_TEL.fusion[u.id]='separate'; sdEmit(); }}>Keep separate</button></React.Fragment>
            : <button className="btn btn-ghost" onClick={()=>{ delete SD_TEL.fusion[u.id]; sdEmit(); }}>Undo</button>}
        </div>
      </section>; })}
  </React.Fragment>;
}
function SdTelAnoms(){
  return <React.Fragment>
    <p className="muted" style={{margin:0,fontSize:'var(--text-sm)'}}>Breaks in a track, each judged against what’s normal for that sensor and place, so coverage gaps aren’t mistaken for something deliberate.</p>
    {SD_TEL_ANOM.map(a=>{ const T=SD_TRACKS.find(t=>t.id===a.track);
      return <section key={a.id} className="card" style={{padding:'var(--space-4)',display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Icon name={T.kind==='vessel'?'ferry':'airplane'} size={16}/><b style={{fontWeight:'var(--weight-semibold)'}}>{T.ident}</b><span className="muted">· {sdWhen(a.t)}</span><span style={{flex:1}}></span>
          <span className="pill pill--sm" style={{background:a.tone==='warn'?'var(--warning-subtle)':'var(--secondary)',color:a.tone==='warn'?'var(--warning-foreground)':'var(--secondary-foreground)'}}>{a.verdict}</span></div>
        <div style={{fontWeight:'var(--weight-semibold)',fontSize:'var(--text-md)'}}>{a.title}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{a.detail}</div>
        {a.tone!=='muted' && <div><SdLeadBtn mk={()=>({kind:'track', title:T.ident+': '+a.title, source:'Telemetry · '+T.src+' · '+a.verdict.toLowerCase(), t:a.t, preview:a.detail})}/></div>}
      </section>; })}
  </React.Fragment>;
}
function SdTelPattern(){
  const pays=SD_TX.filter(t=>/Limassol/.test(t.cp));
  const rows=SD_TEL_VISITS.map(v=>{ const p=pays.reduce((best,t)=>!best||Math.abs(t.t-v)<Math.abs(best.t-v)?t:best,null); return {v, p, h:p?Math.round(Math.abs(p.t-v)/36e5):null}; });
  const near=rows.filter(r=>r.h!=null&&r.h<=48).length;
  return <React.Fragment>
    <div style={{display:'flex',alignItems:'flex-end',gap:'var(--space-3)'}}>
      <div style={{flex:1}}><h2 style={{margin:0,fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)'}}>9H-VJX at Larnaca</h2>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{rows.length} arrivals, Jan – Jun 2026. {near} of them within 48 hours of a payment to Limassol acct ••4471 (from the bank export).</div></div>
      <SdLeadBtn mk={()=>({kind:'track', title:'9H-VJX lands at Larnaca near Limassol payments · '+near+' of '+rows.length, source:'Telemetry · pattern of life · ADS-B + bank export', t:SD_TEL_VISITS[0], preview:rows.map(r=>sdShortDate(r.v)+(r.h!=null?' ('+r.h+' h from a payment)':'')).join(', ')})}/>
    </div>
    <section className="card" style={{padding:0,overflow:'hidden'}}>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:'var(--text-sm)'}}>
        <thead><tr style={{textAlign:'left',color:'var(--secondary-foreground)'}}>{['Arrival','Nearest payment to Limassol','Amount','Hours apart'].map(h=><th key={h} style={{padding:'var(--space-2-5) var(--space-4)',fontWeight:'var(--weight-medium)',borderBottom:'1px solid var(--border)'}}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.v}><td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{sdWhen(r.v)}</td><td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{r.p?sdWhen(r.p.t)+' · '+r.p.ref:'—'}</td><td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}>{r.p?sdEur(r.p.eur):'—'}</td>
          <td style={{padding:'var(--space-2-5) var(--space-4)',borderBottom:'1px solid var(--border)'}}><span className="pill pill--sm" style={{background:r.h<=48?'var(--warning-subtle)':'var(--secondary)',color:r.h<=48?'var(--warning-foreground)':'var(--secondary-foreground)'}}>{r.h!=null?r.h+' h':'—'}</span></td></tr>)}</tbody>
      </table>
    </section>
    <p className="muted" style={{margin:0,fontSize:'var(--text-xs)'}}>Payments are counted live from the bank export. A lead, not a finding: other aircraft land at Larnaca every day.</p>
  </React.Fragment>;
}
function SdTelSources(){
  return <section className="card" style={{padding:0,overflow:'hidden'}}>
    <table style={{width:'100%',borderCollapse:'collapse',fontSize:'var(--text-sm)'}}>
      <thead><tr style={{textAlign:'left',color:'var(--secondary-foreground)'}}>{['Source','Coverage','Calibration and limits','Holdings'].map(h=><th key={h} style={{padding:'var(--space-2-5) var(--space-4)',fontWeight:'var(--weight-medium)',borderBottom:'1px solid var(--border)'}}>{h}</th>)}</tr></thead>
      <tbody>{SD_TEL_SOURCES.map(s=><tr key={s.name}>{[s.name,s.cover,s.cal,s.n].map((c,i)=><td key={i} style={{padding:'var(--space-3) var(--space-4)',borderBottom:'1px solid var(--border)',color:i?'var(--secondary-foreground)':'var(--foreground)',fontWeight:i?400:'var(--weight-medium)'}}>{c}</td>)}</tr>)}</tbody>
    </table></section>;
}

// ======================= EXPLORE RESULTS =======================
function SdTravelResults({q, items}){
  return <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><b style={{fontSize:'var(--text-md)'}}>{items.length} travel records</b><span className="muted" style={{flex:1,fontSize:'var(--text-sm)'}}>as each source recorded them, before name matching</span>
      <button className="btn btn-primary" onClick={()=>sdOpenWs('travel')}><Icon name="airplane" size={14}/>{SD_V7()?'Open itinerary viewer':'Open in Travel'}</button></div>
    <section className="card" style={{padding:0,overflow:'hidden'}}>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:'var(--text-sm)'}}>
        <thead><tr style={{textAlign:'left',color:'var(--secondary-foreground)'}}>{['When','Type','Name as recorded','Route or place','Reference','Source'].map(h=><th key={h} style={{padding:'var(--space-2-5) var(--space-3)',fontWeight:'var(--weight-medium)',borderBottom:'1px solid var(--border)'}}>{h}</th>)}</tr></thead>
        <tbody>{items.map(f=><tr key={f.id}>{[sdWhen(f.t),SD_TR_TYPE[f.type].label,f.name,f.type==='flight'?f.from+' → '+f.to:f.at,f.ref,SD_TR_DS[f.ds].name].map((c,i)=><td key={i} style={{padding:'var(--space-2-5) var(--space-3)',borderBottom:'1px solid var(--border)',color:i===2?'var(--foreground)':'var(--secondary-foreground)'}}>{c}</td>)}</tr>)}</tbody>
      </table></section>
  </div>;
}
function SdTrackResults({q, items}){
  return <div className="page" style={{paddingTop:'var(--space-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
    <div style={{display:'flex',alignItems:'center'}}><b style={{fontSize:'var(--text-md)',flex:1}}>{items.length} tracks</b></div>
    {items.map(t=>{ const E=SD_TEL_EPISODES[t.ep]; return <section key={t.id} className="card" style={{padding:'var(--space-3) var(--space-4)',display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
      <span style={{width:10,height:10,borderRadius:5,background:t.color}}></span>
      <span style={{flex:1,fontSize:'var(--text-sm)'}}><b>{t.ident}</b> <span className="muted">· {t.what}</span><br/><span className="muted">{E.label} · {t.src}</span></span>
      <button className="btn btn-secondary" onClick={()=>{ SD_TEL.ep=t.ep; sdOpenWs('telemetry'); }}><Icon name="radar" size={14}/>{SD_V7()?'Open in track viewer':'Open in Telemetry'}</button></section>; })}
  </div>;
}

// ======================= INVESTIGATION =======================
const SD_LANES_V6 = [['travel','Travel','airplane','#0EA5E9'],['telemetry','Telemetry','radar','#0D9488']];
// marks drawn in the investigation timeline's extra lanes
function SdV6LaneMarks({lane, x, t0, t1}){
  if(lane==='travel') return <React.Fragment>{sdTrTrips('sbj').filter(tr=>tr.end>=t0&&tr.start<t1).map(tr=><span key={tr.id} title={'Trip · '+tr.places.join(', ')} style={{position:'absolute',left:(x(tr.start)*100)+'%',width:Math.max(1,(x(tr.end)-x(tr.start))*100)+'%',top:10,height:12,borderRadius:6,background:'#0EA5E9',opacity:.75}}></span>)}</React.Fragment>;
  if(lane==='telemetry') return <React.Fragment>{SD_TEL_ANOM.filter(a=>a.t>=t0&&a.t<t1).map(a=><span key={a.id} title={a.title} style={{position:'absolute',left:'calc('+(x(a.t)*100)+'% - 6px)',top:10,width:12,height:12,background:'#0D9488',clipPath:'polygon(50% 0,100% 100%,0 100%)'}}></span>)}</React.Fragment>;
  return null;
}
function SdInvWorkspaces(){
  useSdTick();
  if(!SD_V6()) return null;
  return <div className="card card-pad">
    <SectionHead title={SD_V7()?'Viewers':'Specialist workspaces'} sub="Open with this investigation’s people and dates already set. What you confirm there comes back to Review as a lead." icon="layers"/>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-2)',marginTop:'var(--space-3)'}}>
      {[['travel','Travel','airplane',sdTrTrips('sbj').length+' trips for Delacroix · '+SD_TR_MATCH.filter(m=>!SD_TR.matches[m.frag]).length+' records to match'],['telemetry','Telemetry','radar','9H-VJX and KYRENIA STAR · '+SD_TEL_ANOM.filter(a=>a.tone==='warn').length+' anomaly worth a look']].map(([id,l,ic,sub])=>(
        <button key={id} className="card card-hover" onClick={()=>sdOpenWs(id,true)} style={{padding:'var(--space-3)',display:'flex',gap:'var(--space-3)',alignItems:'center',textAlign:'left',cursor:'pointer',fontFamily:'inherit'}}>
          <span style={{width:34,height:34,borderRadius:9,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name={ic} size={18}/></span>
          <span style={{flex:1}}><b style={{fontSize:'var(--text-sm)',color:'var(--foreground)'}}>{SD_V7()?(id==='travel'?'Itinerary viewer →':'Track viewer →'):'Open in '+l+' →'}</b><br/><span className="muted" style={{fontSize:'var(--text-xs)'}}>{sub}</span></span></button>))}
    </div></div>;
}

// register the workspaces
[['travel',{name:'Travel', icon:'airplane', color:'#0EA5E9', tint:'#E0F2FE', desc:'Itineraries, name matching, co-travellers and watches'}],
 ['telemetry',{name:'Telemetry', icon:'radar', color:'#0D9488', tint:'#CCFBF1', desc:'Tracks from ADS-B, radar and AIS: playback, fusion, anomalies, pattern of life'}]]
  .forEach(([id,w])=>{ if(!WORKSPACES.some(x=>x.id===id)) WORKSPACES.push({id, ...w, active:0, today:0}); });

Object.assign(window, { SD_V7, SD_TR_DS, SD_V6, SD_TRAVEL, SD_TRACKS, SD_TR, SD_TEL, sdTravelSearch, sdTrackSearch, sdTrTrips, sdOpenWs, TravelWorkspace, TelemetryWorkspace,
  SdTravelResults, SdTrackResults, SD_LANES_V6, SdV6LaneMarks, SdInvWorkspaces });
