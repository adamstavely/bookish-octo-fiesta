// sd_data.jsx — structured data prototype: datasets, call and transaction records, matching,
// the prototype variant switch (Explore-led · Domain-led · Investigation-led) and shared analysis state.
// One scenario throughout: case 22-1187 (Helios / Meridian), subject Marcus A. Delacroix, +44 7700 900123.

// ---------- prototype variants ----------
const SD_VARIANTS = [
  {id:'explore',       label:'Explore-led',       sub:'Dataset preview and record filtering in Explore, then a light handoff to one Data Analysis workspace'},
  {id:'domain',        label:'Domain-led',        sub:'Unified Explore results, then dedicated Communications and Financial Analysis workspaces'},
  {id:'investigation', label:'Investigation-led', sub:'Unified Explore results added to a shared investigation of calls, transactions and documents'},
  {id:'unified', label:'Unified Explore', sub:'One Explore for files and records, an AI question box on the home page, lenses as views, and investigations as the only place work is kept'},
  {id:'monitoring', label:'Requirements + monitoring', sub:'Variant 7 plus a second way in: alerts on the dashboard open tailorable Travel, Telemetry and Finance workspaces; right-click anything to search everywhere'},
  {id:'requirements', label:'Requirements-led', sub:'Requirements at the top; people and organizations with access as the answer; drafts, cases and packets; travel and tracks as viewers; a methods workbench for data science'},
  {id:'specialist', label:'Explore + specialist workspaces', sub:'Calls and money as plain Explore results; Travel and Telemetry get workspaces of their own, scoped from an investigation'},
  {id:'analyze', label:'Explore + Analyze', sub:'Explore for content, Analyze for structured data, an AI conversation to search everything, and Investigations from the header'},
];
function sdVariant(){ try{ const v=localStorage.getItem('imin_sd_variant'); return SD_VARIANTS.some(x=>x.id===v)?v:'domain'; }catch(e){ return 'domain'; } }
function setSdVariant(v){ try{ localStorage.setItem('imin_sd_variant', v); }catch(e){} window.dispatchEvent(new Event('sd:change')); }
function useSdTick(){
  const [, setN]=React.useState(0);
  React.useEffect(()=>{ const h=()=>setN(n=>n+1); window.addEventListener('sd:change',h); return ()=>window.removeEventListener('sd:change',h); },[]);
}
// which workspaces exist in each variant
const SD_WS_BY_VARIANT = {explore:['dataanalysis'], domain:['comms','finance'], investigation:['investigations'], analyze:['stewardship'], unified:['stewardship'], specialist:['stewardship','travel','telemetry'], requirements:['stewardship','methods'], monitoring:['stewardship','travel','telemetry','finmon']};
// Variants where investigations are a global layer (header icon, panel, page)
function sdInvGlobal(){ return ['analyze','unified','specialist','requirements','monitoring'].includes(sdVariant()); }
function sdWsVisible(id){
  const all = ['dataanalysis','comms','finance','investigations','stewardship','travel','telemetry','methods','finmon'];
  return !all.includes(id) || SD_WS_BY_VARIANT[sdVariant()].includes(id);
}

// ---------- seeded random ----------
function sdRng(seed){ return function(){ let t=seed+=0x6D2B79F5; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function sdPick(r, arr){ return arr[Math.floor(r()*arr.length)]; }
function sdWeighted(r, arr){ const tot=arr.reduce((a,x)=>a+x.w,0); let v=r()*tot; for(const x of arr){ v-=x.w; if(v<=0) return x; } return arr[arr.length-1]; }

// ---------- the subject and the people around them ----------
const SD_SUBJECT = {name:'Marcus A. Delacroix', number:'+44 7700 900123', entityId:'SBJ-4471-K'};
const SD_CONTACTS = [
  {n:'+357 96 555 018', who:'Unknown · CY mobile',        w:22, night:.55, lead:true},
  {n:'+33 4 72 00 1190', who:'Meridian Logistics · Lyon office', w:14, night:.04},
  {n:'+357 22 041 777', who:'Kyrenia Marine Ltd',         w:6,  night:.1},
  {n:'+44 20 7946 0321', who:'Helios Holdings · London',   w:9,  night:.02},
  {n:'+41 22 700 3115', who:'Banque Léman · Geneva',       w:4,  night:.02},
  {n:'+971 4 555 0192', who:'Vasquez Trading FZE',         w:5,  night:.2},
  {n:'+33 6 12 00 4480', who:'Unknown · FR mobile',         w:7,  night:.3},
  {n:'+44 7700 900456', who:'R. Hale (CFO, Helios)',        w:8,  night:.05},
  {n:'+44 7700 900789', who:'Unknown · UK mobile',          w:3,  night:.4},
  {n:'+33 1 70 36 5521', who:'Cabinet Martel (lawyer)',     w:3,  night:0},
  {n:'+44 7700 900302', who:'Family · E. Delacroix',        w:10, night:.1},
  {n:'+44 7700 900877', who:'Taxi · Lyon',                  w:2,  night:.3},
];
const SD_CELLS = [
  {id:'LYO-0412', name:'Lyon Part-Dieu',     x:.62, y:.58, w:30},
  {id:'LYO-0388', name:'Lyon Brotteaux',     x:.64, y:.55, w:18},
  {id:'GVA-0117', name:'Geneva Airport',     x:.70, y:.44, w:2},
  {id:'LON-2231', name:'London Canary Wharf',x:.40, y:.22, w:14},
  {id:'LCA-0044', name:'Larnaca Airport',    x:.94, y:.80, w:1},
  {id:'LYO-0507', name:'Lyon Confluence',    x:.61, y:.60, w:9},
];

// ---------- datasets ----------
const SD_DATASETS = [
  {id:'ds-car-jun', kind:'calls', name:'Carrier records — June', source:'Carrier A (production order PO-2291)', total:84216, start:'2026-06-01', end:'2026-06-30',
    loaded:'2 Jul 2026', by:'maya', ev:'EV-2309', fileName:'carrierA_cdr_202606.csv', quality:{complete:98.6, dupes:212, issues:['Cell site missing on 1.4% of records','212 duplicate rows from a retransmission were set aside']},
    fields:[['record_id','ID','text',100],['start_time','When','date-time',100],['a_party','Caller','phone',100],['b_party','Recipient','phone',100],['direction','Direction','category',100],['call_type','Type','category',100],
      ['duration_s','Duration','number',99.8],['cell_id','Cell site','text',98.6],['cell_lat','Latitude','number',98.6],['cell_lon','Longitude','number',98.6],['imei','Handset','text',96.2],['imsi','SIM','text',100]]},
  {id:'ds-car-may', kind:'calls', name:'Carrier records — May', source:'Carrier A (production order PO-2291)', total:79904, start:'2026-05-01', end:'2026-05-31',
    loaded:'4 Jun 2026', by:'maya', ev:'EV-2287', fileName:'carrierA_cdr_202605.csv', quality:{complete:99.1, dupes:0, issues:['Cell site missing on 0.9% of records']},
    fields:[['record_id','ID','text',100],['start_time','When','date-time',100],['a_party','Caller','phone',100],['b_party','Recipient','phone',100],['direction','Direction','category',100],['call_type','Type','category',100],
      ['duration_s','Duration','number',99.9],['cell_id','Cell site','text',99.1],['cell_lat','Latitude','number',99.1],['cell_lon','Longitude','number',99.1],['imei','Handset','text',97.0],['imsi','SIM','text',100]]},
  {id:'ds-ev2041', kind:'calls', name:'iPhone 15 Pro call log (EV-2041)', source:'Device extraction · iPhone 15 Pro', total:912, start:'2026-01-04', end:'2026-06-12',
    loaded:'14 Jun 2026', by:'diego', ev:'EV-2041', fileName:'EV-2041_calls_export.csv', quality:{complete:100, dupes:0, issues:['No cell sites in a handset log']},
    fields:[['row','ID','text',100],['date','When','date-time',100],['number','Other party','phone',100],['contact_name','Contact name','text',62],['direction','Direction','category',100],['duration','Duration','number',100],['service','Type','category',100]]},
  {id:'ds-meridian-bank', kind:'transactions', name:'Meridian bank statement export', source:'Banque Rhône-Alpes · account FR76 3000 4000 0312 3456 7890 193', total:18442, start:'2026-01-01', end:'2026-06-30',
    loaded:'20 Jun 2026', by:'priya', ev:'EV-2295', fileName:'meridian_statement_2026H1.csv', quality:{complete:97.2, dupes:0, issues:['Counterparty name missing on 2.8% (card payments)','Amounts in EUR, USD and AED; EUR equivalents use the ECB rate on the value date']},
    fields:[['txn_id','ID','text',100],['value_date','Date','date',100],['ordering','Sender','text',100],['beneficiary','Recipient','text',97.2],['benef_iban','Recipient account','IBAN',91.0],['amount','Amount','money',100],['currency','Currency','category',100],
      ['direction','Direction','category',100],['reference','Reference','text',88.4],['channel','Channel','category',100],['balance','Balance','money',100],['eur_amount','Amount (EUR)','money',100],['category','Category','category',74.0],['posted_by','Posted by','text',63.0]]},
  {id:'ds-helios-wires', kind:'transactions', name:'Helios — wire records', source:'Helios Holdings finance team (voluntary production)', total:1204, start:'2025-07-01', end:'2026-06-30',
    loaded:'6 Jun 2026', by:'maya', ev:'EV-2276', fileName:'Helios_Holdings_wires.xlsx', quality:{complete:99.4, dupes:2, issues:['2 rows appear twice in the sheet','Reference empty on 12 rows']},
    fields:[['row','ID','text',100],['value_date','Date','date',100],['ordering_party','Sender','text',100],['beneficiary','Recipient','text',100],['benef_iban','Recipient account','IBAN',100],['amt','Amount','money',100],['ccy','Currency','category',100],['ref_text','Reference','text',99.0],['approver','Approved by','text',84.0]]},
];
const SD_DS = Object.fromEntries(SD_DATASETS.map(d=>[d.id,d]));
const SD_KIND = {
  calls:{label:'Calls', one:'call', icon:'phone', color:'var(--accent)', tint:'var(--accent-subtle)', ws:'comms'},
  transactions:{label:'Transactions', one:'transaction', icon:'bank', color:'var(--brand-gold)', tint:'var(--warning-subtle)', ws:'finance'},
};

// ---------- call records: the subject's number across three datasets ----------
const SD_CALLS = (function(){
  const r=sdRng(4471), out=[];
  const spans=[{ds:'ds-car-may', from:Date.UTC(2026,4,1), days:31, n:1131},{ds:'ds-car-jun', from:Date.UTC(2026,5,1), days:30, n:1159},{ds:'ds-ev2041', from:Date.UTC(2026,0,4), days:159, n:141}];
  let id=0;
  spans.forEach(sp=>{
    for(let i=0;i<sp.n;i++){
      const c=sdWeighted(r, SD_CONTACTS);
      const day=Math.floor(Math.pow(r(), sp.ds==='ds-car-may'?.85:1)*sp.days);
      const night = r()<c.night;
      const hour = night ? sdPick(r,[22,23,0,1]) : 7+Math.floor(r()*13);
      const t = sp.from + day*864e5 + hour*36e5 + Math.floor(r()*60)*6e4;
      const sms = r()<.22;
      const out_ = r()<.58;
      const dur = sms?0:Math.max(4, Math.round((c.lead?260:110)*(0.2+r()*1.8)));
      const cell = sp.ds==='ds-ev2041'?null:sdWeighted(r, SD_CELLS);
      out.push({id:'C'+(++id), ds:sp.ds, t, type:sms?'SMS':'Voice', dir:out_?'Outgoing':'Incoming',
        from:out_?SD_SUBJECT.number:c.n, to:out_?c.n:SD_SUBJECT.number, other:c.n, who:c.who, dur, cell:cell&&cell.id, row:1000+Math.floor(r()*80000)});
    }
  });
  return out.sort((a,b)=>b.t-a.t);
})();

// ---------- transactions: Meridian's account plus Helios wires ----------
const SD_TX = (function(){
  const r=sdRng(9301), out=[]; let id=0;
  const cps=[
    {n:'Helios Holdings Ltd', acct:'GB29 NWBK 6016 1331 9268 19', dir:'In',  ccy:'EUR', base:31000, w:10, recur:true},
    {n:'Limassol acct ••4471', acct:'CY17 0020 0128 0000 0012 0052 4471', dir:'Out', ccy:'EUR', base:60000, w:3, lead:true},
    {n:'Banque Léman', acct:'CH93 0076 2011 6238 5295 7', dir:'Out', ccy:'EUR', base:40000, w:3},
    {n:'Vasquez Trading FZE', acct:'AE07 0331 2345 6789 0123 456', dir:'Out', ccy:'AED', base:120000, w:4},
    {n:'Kyrenia Marine Ltd', acct:'CY21 0020 0195 0000 3570 1234 5678', dir:'Out', ccy:'EUR', base:9000, w:5, recur:true},
    {n:'Payroll', acct:'internal', dir:'Out', ccy:'EUR', base:48000, w:6, recur:true},
    {n:'Atlas Freight Inc', acct:'US64 SVBK US6S 3300 9673 8637', dir:'In', ccy:'USD', base:22000, w:7},
    {n:'Card payments', acct:'—', dir:'Out', ccy:'EUR', base:300, w:20},
  ];
  for(let i=0;i<420;i++){
    const c=sdWeighted(r,cps);
    const day=Math.floor(r()*181);
    const t=Date.UTC(2026,0,1)+day*864e5+ (8+Math.floor(r()*9))*36e5;
    let amt = Math.round(c.base*(0.3+r()*1.4)/10)*10;
    if(c.n==='Helios Holdings Ltd' && r()<.35) amt = sdPick(r,[9900,9750,9980,9900]);
    const fx = c.ccy==='USD'?0.92:c.ccy==='AED'?0.25:1;
    out.push({id:'T'+(++id), ds:'ds-meridian-bank', t, dir:c.dir, from:c.dir==='In'?c.n:'Meridian Logistics SARL', to:c.dir==='In'?'Meridian Logistics SARL':c.n, cp:c.n, acct:c.acct,
      amt, ccy:c.ccy, eur:Math.round(amt*fx), ref:c.n==='Card payments'?sdPick(r,['Fuel','Hotel Lyon','Rail SNCF','Restaurant']):sdPick(r,['INV '+(4400+i),'Consulting','Retainer','Freight '+(200+i),'Services Q'+(1+Math.floor(day/91))]),
      channel:c.n==='Card payments'?'Card':'SEPA', row:2000+i});
  }
  // the big ones the case turns on
  [['15 May',Date.UTC(2026,4,15,9,12),'Limassol acct ••4471','CY17 0020 0128 0000 0012 0052 4471',240000,'EUR','Consulting retainer Q2'],
   ['12 May',Date.UTC(2026,4,12,16,30),'Vasquez Trading FZE','AE07 0331 2345 6789 0123 456',178000,'AED','Freight settlement'],
   ['2 May',Date.UTC(2026,4,2,10,20),'Banque Léman','CH93 0076 2011 6238 5295 7',120000,'EUR','Transfer']]
   .forEach(([,t,n,acct,amt,ccy,ref])=>out.push({id:'T'+(++id), ds:'ds-meridian-bank', t, dir:'Out', from:'Meridian Logistics SARL', to:n, cp:n, acct, amt, ccy, eur:Math.round(amt*(ccy==='AED'?.25:1)), ref, channel:'SWIFT', row:2400+id}));
  // six payments that carry the subject's phone number in their reference (mobile top-ups and a courier)
  [[Date.UTC(2026,3,3),'Carrier A top-up',30],[Date.UTC(2026,3,29),'Carrier A top-up',30],[Date.UTC(2026,4,6),'DHL Express',412],[Date.UTC(2026,4,27),'Carrier A top-up',50],[Date.UTC(2026,5,9),'Carrier A top-up',50],[Date.UTC(2026,5,21),'DHL Express',388]]
   .forEach(([t,n,amt])=>out.push({id:'T'+(++id), ds:'ds-meridian-bank', t, dir:'Out', from:'Meridian Logistics SARL', to:n, cp:n, acct:'—', amt, ccy:'EUR', eur:amt, ref:'Tel '+SD_SUBJECT.number, channel:'Card', row:2500+id}));
  // Helios wires (the other side)
  for(let i=0;i<60;i++){
    const day=Math.floor(r()*181), t=Date.UTC(2026,0,1)+day*864e5+11*36e5;
    const amt=r()<.4?sdPick(r,[9900,9750,9980]):Math.round((5000+r()*60000)/10)*10;
    out.push({id:'T'+(++id), ds:'ds-helios-wires', t, dir:'Out', from:'Helios Holdings Ltd', to:'Meridian Logistics SARL', cp:'Meridian Logistics SARL', acct:'FR76 3000 4000 0312 3456 7890 193', amt, ccy:'EUR', eur:amt, ref:'INV '+(4300+i), channel:'Wire', row:200+i});
  }
  return out.sort((a,b)=>b.t-a.t);
})();

// ---------- matching ----------
function sdDigits(s){ return String(s||'').replace(/[^\d]/g,''); }
function sdMatchCall(c, q){
  const d=sdDigits(q);
  if(d.length>=6) return sdDigits(c.from).includes(d) || sdDigits(c.to).includes(d);
  const l=q.toLowerCase(); return c.who.toLowerCase().includes(l);
}
function sdMatchTx(t, q){
  const d=sdDigits(q);
  if(d.length>=6) return sdDigits(t.ref).includes(d) || sdDigits(t.acct).includes(d);
  const l=q.toLowerCase(); return [t.from,t.to,t.ref,t.acct].some(x=>String(x).toLowerCase().includes(l));
}
// what a search finds in structured data: matching records, and the datasets that contain them
function sdSearch(q){
  q=String(q||'').trim(); if(!q) return {calls:[], tx:[], datasets:[]};
  const calls=SD_CALLS.filter(c=>sdMatchCall(c,q)), tx=SD_TX.filter(t=>sdMatchTx(t,q));
  const byDs={}; [...calls,...tx].forEach(x=>{ byDs[x.ds]=(byDs[x.ds]||0)+1; });
  const nameHit = SD_DATASETS.filter(d=>d.name.toLowerCase().includes(q.toLowerCase())).map(d=>d.id);
  const ids=[...new Set([...Object.keys(byDs), ...nameHit])];
  return {calls, tx, datasets:ids.map(id=>({ds:SD_DS[id], matches:byDs[id]||0}))};
}
// files a scenario query finds (the Files tab count)
const SD_FILE_HITS = {'447700900123':18, 'meridian':164, 'limassol':7};
const SD_FILES = {
  '447700900123':[{id:'f1',title:'Lyon_office_wire_instructions_FINAL.eml',folder:'Emails · EV-2309'},{id:'f2',title:'Delacroix_contact_card.vcf',folder:'iPhone 15 Pro (EV-2041)'},{id:'f3',title:'Meridian retainer agreement (signed).pdf',folder:'Legal'}],
  'limassol':[{id:'f4',title:'Lyon_office_wire_instructions_FINAL.eml',folder:'Emails · EV-2309'},{id:'f5',title:'Kyrenia company register extract.pdf',folder:'Legal'}],
};
function sdFiles(q){ const d=sdDigits(q); return SD_FILES[d.length>=6?d:String(q).trim().toLowerCase()]; }
function sdFileCount(q){ const d=sdDigits(q); return SD_FILE_HITS[d.length>=6?d:String(q).trim().toLowerCase()]; }

// ---------- formatting ----------
const SD_MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function sdDate(t){ const d=new Date(t); return d.getUTCDate()+' '+SD_MON[d.getUTCMonth()]+' '+d.getUTCFullYear(); }
function sdShortDate(t){ const d=new Date(t); return d.getUTCDate()+' '+SD_MON[d.getUTCMonth()]; }
function sdTime(t){ const d=new Date(t); return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0'); }
function sdWhen(t){ return sdShortDate(t)+' · '+sdTime(t); }
function sdDur(s){ if(!s) return '—'; const m=Math.floor(s/60), x=s%60; return m+':'+String(x).padStart(2,'0'); }
function sdHours(s){ const h=Math.floor(s/3600), m=Math.round((s%3600)/60); return h?h+' h '+m+' m':m+' m'; }
function sdMoney(a, ccy){ const sym={EUR:'€',USD:'$',GBP:'£'}[ccy]; return (sym||'')+Math.round(a).toLocaleString('en-GB')+(sym?'':' '+ccy); }
function sdEur(a){ return a>=1e6 ? '€'+(a/1e6).toFixed(2)+' M' : a>=1e4 ? '€'+Math.round(a/1000)+'k' : '€'+Math.round(a).toLocaleString('en-GB'); }
function sdRange(list){ if(!list.length) return '—'; const ts=list.map(x=>x.t); return sdShortDate(Math.min(...ts))+' – '+sdDate(Math.max(...ts)); }
function sdDsRange(d){ const a=new Date(d.start+'T00:00:00Z').getTime(), b=new Date(d.end+'T00:00:00Z').getTime(); return sdShortDate(a)+' – '+sdDate(b); }

// ---------- analyses (shared across workspaces), leads and findings ----------
const SD_STORE = { analyses:[
  {id:'AN-118', name:'Delacroix — April contacts', ws:'comms', kind:'calls', datasets:['ds-ev2041'], ids:SD_CALLS.filter(c=>c.ds==='ds-ev2041').slice(0,60).map(c=>c.id), q:'+44 7700 900123', linked:false, owner:'lena', updated:'3 days ago', findings:1},
  {id:'AN-121', name:'Meridian — outgoing Q1', ws:'finance', kind:'transactions', datasets:['ds-meridian-bank'], ids:SD_TX.filter(t=>t.dir==='Out'&&t.t<Date.UTC(2026,3,1)).map(t=>t.id), q:'Meridian Logistics', linked:true, owner:'priya', updated:'Yesterday', findings:0},
], findings:[], investigations:[
  {id:'INV-7', name:'How did the Q2 retainer reach Limassol?', question:'Trace the €240,000 “consulting retainer” from Helios to the Limassol account, and who arranged it.', owner:'tyler', members:['lena','priya','maya'],
    items:[], updated:'Today'},
]};
function sdEmit(){ window.dispatchEvent(new Event('sd:change')); }
function sdRecords(kind, ids){ const set=new Set(ids); return (kind==='calls'?SD_CALLS:SD_TX).filter(x=>set.has(x.id)); }
function sdById(id){ return (id[0]==='C'?SD_CALLS:SD_TX).find(x=>x.id===id); }
function sdNewAnalysis(o){
  const a={id:'AN-'+(122+SD_STORE.analyses.length), owner:'tyler', updated:'Just now', findings:0, ...o};
  SD_STORE.analyses.unshift(a); sdEmit(); return a;
}

Object.assign(window, { sdInvGlobal, SD_VARIANTS, sdVariant, setSdVariant, useSdTick, sdWsVisible, SD_WS_BY_VARIANT, SD_SUBJECT, SD_CONTACTS, SD_CELLS, SD_DATASETS, SD_DS, SD_KIND,
  SD_CALLS, SD_TX, sdSearch, sdFiles, sdMatchCall, sdMatchTx, sdFileCount, sdDigits, sdDate, sdShortDate, sdTime, sdWhen, sdDur, sdHours, sdMoney, sdEur, sdRange, sdDsRange, SD_STORE, sdEmit, sdRecords, sdById, sdNewAnalysis, SD_MON });
