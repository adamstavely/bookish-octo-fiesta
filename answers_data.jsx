// answers_data.jsx — what an AI answer contains (D-171). Demo engine: a question is matched to one of the written answers,
// and every count comes from the records. An answer is a title plus blocks; blocks cite sources by id (see sources_data.jsx).
// Text parts: 'plain' · {b} bold · {ent} a name you can open · {c:'wire', i:0} citation of passage i · {restricted, policy}

const AN_DS_DOC = {'ds-car-may':'may','ds-car-jun':'jun','ds-ev2041':'ev','ds-meridian-bank':'bank','ds-helios-wires':'helios'};
const AN_T0 = Date.UTC(2026,4,14,18), AN_T1 = Date.UTC(2026,4,15,9,12);   // the evening before the transfer, and the transfer
const AN_MID = Date.UTC(2026,4,15);
const anWith = (a,z)=>SD_CALLS.filter(c=>c.other===SD_CY_NUM && c.t>=a && c.t<z).sort((x,y)=>x.t-y.t);
const anEve = ()=>anWith(Date.UTC(2026,4,14,22), AN_MID), anMorn = ()=>anWith(AN_MID, AN_T1);   // before midnight, and after it until the money left
const anJoin = l=>l.length<2 ? l.join('') : l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const AN_TOPICS = [
  {t:'Payments to Limassol', q:'Where did the Q2 retainer go?'}, {t:'Late-night calls', q:'What do we know about '+SD_CY_NUM+'?'}, {t:'Who gave the instruction', q:'Did Delacroix arrange the Limassol transfer?'},
  {t:'Helios and Meridian', q:'How are Richard Hale and Meridian Logistics connected?'}, {t:'Kyrenia’s yacht and jet', q:'Tell me more about Kyrenia Marine Ltd'}];

// each call cites the record it is in: some are only in the phone's own log, not in the carrier's
const anCallCite = c=>c.ds==='ds-ev2041' ? {d:'ev', i:1} : {d:'may', i:c.t<AN_MID?0:1};
const anCallCites = l=>[...new Map(l.map(anCallCite).map(x=>[x.d,{c:x.d,i:x.i}])).values()];

// ---- figures ----
function anTimeline(){
  const row=c=>({w:sdTime(c.t), text:c.type==='SMS'?'Text message with '+SD_CY_NUM:'Call with '+SD_CY_NUM+', '+Math.max(1,Math.round(c.dur/60))+' min', ...anCallCite(c), icon:c.type==='SMS'?'message':'phone', t:c.t}), eve=anEve().map(row);
  const night=[...eve, {w:'22:51', text:'Email tells Meridian to pay €240,000', d:'wire', i:0, icon:'mail', t:Date.UTC(2026,4,14,22,51), key:true}].sort((a,b)=>a.t-b.t);
  return {k:'time', title:'From the Cyprus trip to the transfer', src:['travel','ev','wire','may','ais','bank'], note:'Read it top to bottom. Bold rows are the instruction and the payment.', days:[
    {day:'11 May', items:[{w:'13:05', text:'Delacroix enters Cyprus at Larnaca', d:'travel', i:0, icon:'airplane'}]},
    {day:'13 May', items:[{w:'18:20', text:'Delacroix leaves Cyprus', d:'travel', i:1, icon:'airplane'}]},
    {day:'14 May', items:night},
    {day:'15 May', items:[{w:'Overnight', text:'KYRENIA STAR stops sending its position for 6 h 10 min', d:'ais', i:0, icon:'ferry'}, ...anMorn().map(row), {w:'09:12', text:'€240,000 leaves for Limassol acct ••4471', d:'bank', i:0, icon:'bank', key:true}]}]};
}
function anMap(who='sbj'){
  const P={Lyon:[4.85,45.76],Geneva:[6.11,46.24],Athens:[23.94,37.94],Larnaca:[33.62,34.88],Limassol:[33.04,34.68]}, AP={LYS:'Lyon',GVA:'Geneva',ATH:'Athens',LCA:'Larnaca'}, at={};
  const add=(p,f,text)=>{ (at[p]=at[p]||[]).push({w:sdWhen(f.t), text, t:f.t}); };
  SD_TRAVEL.filter(f=>sdTrWho(f)===who || (who==='sbj'&&['F8','F9','F16'].includes(f.id))).forEach(f=>{
    if(f.type==='flight'){ add(AP[f.from], f, 'Flew out, '+f.ref); if(AP[f.to]) add(AP[f.to], {...f,t:f.t2}, 'Landed, '+f.ref); }
    else add(Object.keys(P).find(p=>f.at.includes(p))||'Lyon', f, f.at); });
  return {k:'map', title:'Where '+(who==='hale'?'Hale':'Delacroix')+' was, May and June', src:['travel','car'], note:'Each number counts travel records at that place. Pick one to see them. The map is a sketch, not to survey accuracy.',
    places:Object.entries(at).map(([name,l])=>({name, lon:P[name][0], lat:P[name][1], items:l.sort((a,b)=>a.t-b.t)}))};
}
const anGraphFig = (ids, sel, title)=>({k:'graph', title, ids, sel, src:[], note:'Bigger circles have more connections. Dashed lines are possible, not confirmed. Pick a name or a line for what’s behind it.'});
function anPayments(){
  const l=gxTx('Limassol acct ••4471','Out').sort((a,b)=>a.t-b.t), a=Date.UTC(2026,0,1), z=Date.UTC(2026,6,1);
  return {k:'cols', title:'Payments from Meridian to Limassol acct ••4471, 2026', src:['bank'], thin:true, max:250000, ticks:[0,100000,200000], fmt:v=>v?'€'+v/1000+'k':'0', series:[{label:'Payment', c:'var(--cat-blue)'}],
    note:'Each bar is one payment. The 15 May payment is more than twice the size of any other.', xl:[0,1,2,3,4,5].map(m=>({x:(Date.UTC(2026,m,1)-a)/(z-a), l:SD_MON[m]})),
    items:l.map(t=>({x:(t.t-a)/(z-a), v:[t.eur], tip:sdDate(t.t), sub:'€'+t.eur.toLocaleString('en-GB')+' · '+t.ref, label:t.eur===240000?'€240,000, 15 May':null})),
    table:{cols:['Date','Amount','Reference'], num:[1], rows:l.map(t=>[sdDate(t.t),'€'+t.eur.toLocaleString('en-GB'),t.ref])}};
}
function anCallDays(recs, from, to){
  const n=Math.round((to-from)/864e5), day=Array.from({length:n},(_,i)=>({t:from+i*864e5, v:[0,0]}));
  recs.forEach(r=>{ const d=day[Math.floor((r.t-from)/864e5)]; if(d) d.v[SD_NIGHT.includes(new Date(r.t).getUTCHours())?1:0]++; });
  const max=Math.max(...day.map(d=>d.v[0]+d.v[1])), step=max>60?40:max>24?20:10;
  return {k:'cols', title:'Delacroix’s calls and messages per day', src:[], max:Math.ceil(max/step)*step, ticks:Array.from({length:Math.ceil(max/step)+1},(_,i)=>i*step), fmt:v=>v, series:[{label:'Daytime', c:'var(--cat-blue)'},{label:'22:00 to 02:00', c:'var(--cat-orange)'}],
    note:'Each bar is one day. The orange part is late at night.', xl:day.map((d,i)=>({x:(i+.5)/n, l:n>12&&i%5?'':sdShortDate(d.t)})),
    items:day.map((d,i)=>({x:(i+.5)/n, v:d.v, tip:sdShortDate(d.t), sub:d.v[0]+' daytime · '+d.v[1]+' late at night'})), table:{cols:['Day','Daytime','22:00 to 02:00'], num:[1,2], rows:day.map(d=>[sdShortDate(d.t),d.v[0],d.v[1]])}};
}

// turn the older scripted text (sd_ask.jsx) into citable parts
const anParts = l=>l.map(x=>x && x.chip ? {ent:x.chip} : x);

// ---- the answers ----
const AN_FILE_RE = /financ|budget|\bq[1-4]\b|quarter|invoice|vendor|ledger|contract|revenue|earning|cost|report/i;
const AN_FOLLOW_RE = /night|late|june|\bmay\b|any time|all day|after|onward|where did it go|then\b|that week|the money|before/i;
function anAnswer(q, prev){
  const l=q.toLowerCase(), names=GX_NODES.filter(n=>n.re.test(q));
  if(/arrange|behind the|who (sent|ordered|approved|instructed)|responsible/.test(l)) return anArrange();
  if(/connect|linked|link between|relationship|know each other/.test(l) && names.length>1) return anLink(names[0], names[1]);
  const asksCase = /call|contact|transfer|retainer|the money|limassol|night/.test(l) && !/^(tell me more|what do we know|who is)/.test(l);
  if(!/more like|similar|others like|req-\d+/.test(l) && names.length && !asksCase) return anEntity(names[0]);
  if(!names.length && !asksCase && AN_FILE_RE.test(l)) return anFiles();
  const a=sdAskAnswer(q, prev && AN_FOLLOW_RE.test(l) ? prev.base : null);
  if(a.intent==='none') return null;
  if(a.intent==='entity') return anEntity(GX_BY.num);
  return a.intent==='calls' ? anCalls(a) : a.intent==='money' ? (a.sources.some(s=>s.kind==='restricted') ? anOnward(a) : anMoney(a)) : anOther(a);
}
function anCalls(a){
  const p=a.p, recs=SD_CALLS.filter(c=>c.t>=p.from&&c.t<p.to&&(!p.night||SD_NIGHT.includes(new Date(c.t).getUTCHours()))), dsc=[...new Set(recs.map(r=>AN_DS_DOC[r.ds]))].map(d=>({c:d,i:0}));
  const top=sdTop(recs,'other',6), who=n=>SD_CONTACTS.find(c=>c.n===n).who, eve=anEve(), hasEve=p.from<=AN_T0&&p.to>AN_T0, tot=recs.length;
  const topT=top[0]&&top[0][0]===SD_CY_NUM;
  return {title:topT?'One Cyprus mobile stands out'+(p.night?' late at night':''):'Who Delacroix was in touch with', base:a, query:a.query, term:SD_SUBJECT.number, changed:a.changed, go:a.branches, follow:[...a.follow,'Did Delacroix arrange the Limassol transfer?'], also:['travel','registry'], topics:AN_TOPICS, extra:{map:anMap, graph:()=>anGraphFig(['sbj','num','kyr','acct','mer','hale'],{e:'sbj-num'},'The people around the Cyprus mobile'), time:hasEve?null:anTimeline},
    blocks:[
      {k:'p', parts:[...anParts(a.text[0]), ...anParts(a.text[1]||[]), ' ', ...dsc]},
      ...(hasEve?[{k:'p', parts:['On the evening before the transfer they spoke at ',{b:anJoin(eve.map(c=>sdTime(c.t)))},'. ',...anCallCites(eve),' The email telling Meridian to pay went out at ',{b:'22:51'},', between the first two. ',{c:'wire',i:0},...(anMorn().length?[' They were in touch again at '+anJoin(anMorn().map(c=>sdTime(c.t)))+', before the money left at 09:12. ',...anCallCites(anMorn())]:[])]}]:[]),
      {...anCallDays(recs,p.from,p.to), src:dsc.map(d=>d.c)},
      {k:'h', text:'Who he was in touch with most', x:1},
      {k:'rank', x:1, title:'Calls and messages by contact', src:dsc.map(d=>d.c), note:'The share is of all '+tot.toLocaleString()+' calls and messages in this period.', rows:top.map(([n,k])=>({l:n, s:who(n), v:k, m:Math.round(k/tot*100)+'%', go:()=>sdRunAnalyze(n)}))},
      ...(hasEve?[{k:'h', text:'What happened around those calls', x:1}, {...anTimeline(), x:1}]:[]),
      {k:'h', text:'What this doesn’t show', x:1},
      {k:'p', x:1, parts:['Call records show who, when and for how long, not what was said. The Cyprus number has no registered owner on file. A colleague has linked it to ',{ent:'A. Kyriakou'},', but that link isn’t approved yet.']}]};
}
function anMoney(a){
  const l=gxTx('Limassol acct ••4471','Out');
  return {title:'It went to an account in Limassol', base:a, query:a.query, term:'Limassol', go:a.branches, follow:[...a.follow,'Did Delacroix arrange the Limassol transfer?'], also:['helios','registry','board'], topics:AN_TOPICS, extra:{map:anMap, time:anTimeline},
    blocks:[
      {k:'p', parts:[...anParts(a.text[0]), {c:'bank',i:0}]},
      {k:'p', parts:['It is one of ',{b:l.length+' payments'},' to that account since January, ',{b:gxSum(l)},' in all. The instruction came by email the night before. ',{c:'wire',i:0},' It asked the team to skip the usual second signature. ',{c:'wire',i:1}]},
      anPayments(),
      {k:'h', text:'How it was arranged', x:1},
      {k:'quote', x:1, d:'wire', i:0},
      {k:'p', x:1, parts:['The retainer agreement lets Meridian’s finance director order payments in writing. ',{c:'retainer',i:0},' It describes the work in one line and asks for nothing to be delivered. ',{c:'retainer',i:2}]},
      {...anGraphFig(['heli','mer','acct','kyr','sbj','hale'],{e:'mer-acct'},'The money, and the people around it'), x:1},
      {k:'h', text:'Where the trail stops', x:1},
      {k:'restricted', x:1, d:'partner', parts:['Our bank records only cover Meridian’s side, so nothing here shows where the money went after Limassol. One restricted item may help.']}]};
}
function anOnward(a){
  return {title:'We can’t see past Limassol', base:a, query:a.query, term:'Limassol', go:a.branches.slice(1), changed:a.changed, follow:['Who was he calling that week?','What do we know about '+SD_CY_NUM+'?'], also:['registry','ais'], topics:AN_TOPICS, extra:{map:anMap, time:anTimeline},
    blocks:[{k:'p', parts:['Nothing you can open shows where the money went after it reached ',{ent:'Limassol acct ••4471'},'. The bank export only covers payments in and out of Meridian’s own account. ',{c:'bank',i:0}]},
      {k:'restricted', d:'partner', parts:['One restricted item may be relevant. You can see that it exists, not what it says.']},
      anGraphFig(['mer','acct','kyr','num','sbj'],{n:'acct'},'What we do know about the account'),
      {k:'h', text:'What would answer this', x:1}, {k:'list', x:1, items:['Bank records for the Limassol account itself, from the bank in Cyprus.','The restricted partner item, if its owner agrees to share it.','The owner of the Cyprus mobile. That request is still open.']}]};
}
const AN_VERDICT = [
  {k:'yes', label:'Supports it', tone:'var(--cat-green)', docs:['wire','retainer','bank','may'], text:'He sent the instruction, had the authority to, and the payment went out the next morning as asked.', when:'15 May', kind:'Email, contract, records', by:'3 of 4 name him'},
  {k:'part', label:'Partly supports it', tone:'var(--cat-amber)', docs:['travel','car'], text:'He was in Limassol two days before, and the account holder’s card paid for his car. Neither mentions the payment.', when:'13 May', kind:'Travel records', by:'1 match not confirmed'},
  {k:'none', label:'Doesn’t say', tone:'var(--neutral-400)', docs:['board'], text:'The Helios board minutes from the next day mention neither Meridian nor a retainer.', when:'16 May', kind:'Minutes', by:'Doesn’t name him'},
  {k:'no', label:'Points elsewhere', tone:'var(--cat-red)', docs:['helios'], text:'Much of Meridian’s money came from Helios, so someone there may have decided on the payment.', when:'June', kind:'Records', by:'Handed over by Helios'},
];
function anArrange(){
  return {title:'He gave the instruction. Who decided isn’t clear', term:'Limassol', query:null, follow:['Who was Delacroix calling in the days before the Limassol transfer?','How are Richard Hale and Marcus A. Delacroix connected?','Where did the Q2 retainer go?'], also:['registry','ev'], topics:AN_TOPICS, extra:{map:anMap, graph:()=>anGraphFig(['sbj','mer','acct','kyr','hale','heli'],{n:'sbj'},'Delacroix and the payment')},
    blocks:[{k:'verdict', title:'What each source says', question:'Did Delacroix arrange the Limassol transfer?', src:[], rows:AN_VERDICT, note:'Counts sources, not how strong they are. Four weak sources don’t outweigh one good one.'},
      {k:'p', parts:['Delacroix sent the instruction to pay at 22:51 on 14 May, ',{c:'wire',i:0},' and the agreement gives him the authority to do that. ',{c:'retainer',i:0},' The bank shows the money leaving at 09:12 the next morning, with the reference he asked for. ',{c:'bank',i:0}]},
      {k:'p', parts:['His email also says ',{ent:'Richard Hale'},' agreed to skip the second signature. ',{c:'wire',i:1},' So the sources show who gave the instruction, not who made the decision.']},
      {k:'h', text:'The three days before', x:1}, {...anTimeline(), x:1},
      {k:'h', text:'What would settle it', x:1}, {k:'list', x:1, items:['Messages between Hale and Delacroix on 14 May. Only the times of their calls are held.','Helios’s own approval records. The wire list it handed over doesn’t say who approved what.','What the consultant did for the money. The agreement asks for nothing to be delivered.']}]};
}
function anEntity(n){
  const es=gxOf(n.id, gxEdges()).sort((a,b)=>b.w-a.w), gaps=es.filter(e=>e.gap), low=es.filter(e=>e.conf==='Possible'), others=es.map(e=>GX_BY[gxOther(e,n.id)]);
  const cite=e=>e.ev.filter(([d])=>!AN_DOCS[d].restricted).map(([d])=>({c:d,i:0}));
  return {title:n.name, term:n.name, query:null, follow:[...others.slice(0,2).map(o=>'How are '+n.name+' and '+o.name+' connected?'), ...(SD_V7()&&n.ent?['Find more like '+n.name]:[])], also:['registry','board','travel'], topics:AN_TOPICS, extra:{...(['sbj','hale'].includes(n.id)?{map:()=>anMap(n.id)}:{}), time:anTimeline},
    go:[{icon:'search', home:'Explore', label:'Search for '+n.name, sub:'Files and records that mention it', go:()=>window.__runSearch(n.name)}],
    blocks:[{k:'p', parts:[{b:n.sub+'. '}, n.about]},
      ...es.slice(0,3).map(e=>({k:'p', parts:[e.text[0]+' ', ...cite(e)]})),
      anGraphFig([n.id,...others.map(o=>o.id)],{n:n.id},n.name+' and '+(others.length===1?'one connection':others.length+' connections')),
      {k:'h', text:'Every connection', x:1},
      {k:'table', x:1, title:'What '+n.name+' connects to', src:[], cols:['Name','How','How sure'], rows:es.map(e=>[GX_BY[gxOther(e,n.id)].name, e.label, {conf:e.conf}])},
      ...(gaps.length||low.length?[{k:'h', text:'What we don’t know', x:1},{k:'list', x:1, items:[...gaps.map(e=>e.gap), ...low.filter(e=>!e.gap).map(e=>'“'+e.label+'” with '+GX_BY[gxOther(e,n.id)].name+' is possible, not confirmed.')]}]:[])]};
}
function anLink(a, b){
  const p=gxPath(a.id,b.id); if(!p) return null;
  const weakest=p.edges.slice().sort((x,y)=>GX_CONF.indexOf(y.conf)-GX_CONF.indexOf(x.conf))[0], one=p.edges.length===1;
  return {title:one?'They’re connected directly':'They’re connected through '+anJoin(p.nodes.slice(1,-1).map(i=>GX_BY[i].name)), term:a.name, query:null, follow:['Tell me more about '+a.name,'Tell me more about '+b.name], also:['registry','board'], topics:AN_TOPICS, extra:{time:anTimeline},
    blocks:[...p.edges.map(e=>({k:'p', parts:[...(one?[]:[{b:GX_BY[e.a].name+' and '+GX_BY[e.b].name+'. '}]), e.text.join(' ')+' ', ...e.ev.filter(([d])=>!AN_DOCS[d].restricted).map(([d])=>({c:d,i:0}))]})),
      anGraphFig([...new Set([...p.nodes, ...p.nodes.flatMap(i=>gxOf(i,gxEdges()).slice(0,3).map(e=>gxOther(e,i)))])], one?{e:p.edges[0].id}:{path:p}, a.name+' and '+b.name),
      {k:'p', x:1, parts:[one?'This connection is ':'The weakest part of this chain is “'+weakest.label+'”, which is ',{b:weakest.conf.toLowerCase()},'.', ...(weakest.gap?[' Still not known: '+weakest.gap.charAt(0).toLowerCase()+weakest.gap.slice(1)]:[])]}]};
}
function anFiles(){
  return {title:'Costs are down, but two files need a closer look', term:'finance', files:true, query:null, follow:['How are Helios Holdings and A. Kyriakou connected?','Tell me more about Helios Holdings'], also:['f3','f4','f6','f7','f9'], topics:[{t:'Helios', q:'Tell me more about Helios Holdings'},{t:'Meridian and Lyon', q:'Tell me more about Meridian Logistics'}], extra:{},
    go:[{icon:'layout', home:'Explore', label:'Compare every file', sub:'In a table, with a column per detail', go:()=>{ window.__rxInitView='list'; window.__rxInitTv='key'; window.__runSearch('finance'); }}],
    blocks:[{k:'p', parts:['The Q3 report expects running costs to fall by about ',{b:'4.2%'},', as long as the new vendor terms hold. ',{c:'f1',i:0},' A one-page summary of the same quarter reports revenue up 23% and a 71% gross margin, without saying where the figures come from. ',{c:'f8',i:0}]},
      {k:'h', text:'What needs a closer look'},
      {k:'p', parts:[{b:'A payment is being kept from Finance. '},'An email from the Lyon office says €142,500 goes out on Friday and asks the reader not to tell the finance department until the quarter closes. ',{c:'f10',i:0}]},
      {k:'p', parts:[{b:'Two ledger items are waiting for legal review. '},'The Q3 close email flags them before filing but doesn’t say what’s wrong. ',{c:'f5',i:0}]},
      {k:'callout', title:'The same number appears twice', parts:['An invoice shown in the Q4 video is for $142,500. ',{c:'f2',i:0},' The Lyon email is about €142,500. ',{c:'f10',i:0},' The currencies differ and nothing links them, so this may be a coincidence.']},
      {k:'table', x:1, title:'Amounts these files mention', src:['f1','f2','f4','f8','f10'], cols:['Amount','What it’s for','Source'], rows:[['€142,500','Transfer from the Lyon office, due Friday',{c:'f10',i:0}],['$142,500','Invoice INV-2024-0891, due in 30 days',{c:'f2',i:0}],['4.2%','Expected fall in running costs, Q3',{c:'f1',i:0}],['23%','Revenue growth on the year, Q3',{c:'f8',i:0}],['12%','Price rise suggested for Q1',{c:'f4',i:0}]]},
      {k:'h', text:'A contract to watch', x:1},
      {k:'p', x:1, parts:['The Helios services contract is paid through an account in Cyprus and renews by itself unless someone gives 90 days’ notice. ',{c:'f11',i:0}]}]};
}
// starting points and "more like this": the older scripted text, with a fuller body
function anOther(a){
  const sim=a.intent==='similar' && SD_SIMILAR[sdEntByName(a.q.toLowerCase())], C=a.intent==='cold' && SD_COLD['REQ-2102'];
  return {title:a.intent==='cold'?'Start with the export records':sim?'The closest matches':'No method for this yet', base:a, term:null, query:null, go:a.branches, follow:a.follow, also:sim?['bank','travel']:['bank'], topics:AN_TOPICS, extra:{},
    blocks:[...a.text.map(t=>({k:'p', parts:anParts(t)})),
      ...(sim?[{k:'rank', title:'How similar each one is', src:[], note:'Scores come from “'+sim.method+'”. Similar isn’t the same as connected.', max:100, rows:sim.list.map(s=>({l:s.name, s:s.sub, v:s.score, m:s.score+'%'}))},
        {k:'h', text:'Why they came up', x:1}, ...sim.list.map(s=>({k:'p', x:1, parts:[{b:s.name+'. '}, s.why.join('. ')+'.']}))]:[]),
      ...(C?[{k:'table', title:'Data that can answer it', src:[], cols:['Dataset','How much we hold'], rows:C.data.map(([n,s])=>[n,s])},
        {k:'h', text:'Searches to try first', x:1}, {k:'chips', x:1, items:C.searches.map(s=>({t:s, go:()=>window.__runSearch(s)}))},
        {k:'h', text:'Similar questions already answered', x:1}, {k:'list', x:1, items:C.like.map(([r,t,o])=>r+'. '+t+'. '+o+'.')}]:[])]};
}

// sources in the order the answer uses them; that order is their number
function anRefs(a, blocks){
  const out=[], add=(d,i)=>{ if(!AN_DOCS[d] && !/^f\d+$/.test(d)) return; let r=out.find(x=>x.id===d); if(!r) out.push(r={id:d, q:[]}); if(i!=null && !r.q.includes(i)) r.q.push(i); };
  const parts=l=>(l||[]).forEach(x=>x&&x.c&&add(x.c,x.i));
  blocks.forEach(b=>{ parts(b.parts); if(b.d) add(b.d,b.i); (b.rows||[]).forEach(r=>Array.isArray(r)?parts(r):(r.docs||[]).forEach(d=>add(d,0))); (b.days||[]).forEach(d=>d.items.forEach(i=>add(i.d,i.i))); (b.src||[]).forEach(d=>add(d)); });
  return out;
}
// plain text for Copy
function anText(a, blocks, refs){
  const no=d=>refs.findIndex(r=>r.id===d)+1, t=l=>l.map(x=>typeof x==='string'?x:x.b||x.ent||x.restricted||(x.c?'['+no(x.c)+']':'')).join('').replace(/\s+/g,' ').trim();
  return [a.title, ...blocks.map(b=>b.k==='h'?b.text:b.k==='quote'?'“'+anDoc(b.d).quotes[b.i]+'” ['+no(b.d)+']':b.k==='list'?b.items.map(i=>'- '+i).join('\n'):b.parts?t(b.parts):null).filter(Boolean),
    'Sources\n'+refs.map((r,i)=>'['+(i+1)+'] '+anDoc(r.id).title).join('\n')].join('\n\n');
}

Object.assign(window, { anAnswer, anRefs, anText, anTimeline, anMap });
