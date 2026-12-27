// termbase.jsx — the Term base: glossaries of terms, into English (D-133, D-134)
// The page is the Term base; its units are glossaries. Four kinds, in a fixed order when they disagree:
//   1 Matter glossary   — one per matter: people, nicknames, accounts. Owners: translation managers + the matter lead.
//   2 Supplied glossary — handed over from outside (client, co-counsel, regulator). Kept as supplied, versioned,
//                         read-only, attached to matters. A matter term can override it, with a reason.
//   3 Office glossary   — an office's own list (HQ, Gulf…). Applies to work by that office's linguists.
//   4 Shared library    — general terms for every matter. Owners: translation managers.
// A task sees: its matter's glossary, supplied glossaries attached to its matter, the translator's office, the library.
// The highest-ranked answer wins; the others stay visible ("Shared library says …"), never hidden.
// Owners (one or several people) edit directly and approve requests; nobody approves their own request.

const TB_MATTERS = {'22-1187':'Helios', '21-0934':'Henderson'};
const TB_LANGS = ['Arabic','French','German','Russian','Spanish','Turkish'];
const TB_DOMAINS = ['Finance','Corporate','Shipping','Legal','General','People','Places','Companies','Vessels'];
const TB_RTL = {Arabic:true};
const TB_GKIND = {
  matter:  {rank:1, label:'Matter',       icon:'folder', hint:'Only this matter'},
  supplied:{rank:2, label:'From outside', icon:'upload', hint:'Kept exactly as received'},
  office:  {rank:3, label:'Office',       icon:'pin_loc', hint:'Work by this office'},
  library: {rank:4, label:'Shared',       icon:'book', hint:'Every matter'},
};
const tbWho = id=>(typeof LE_TEAM_BY_ID!=='undefined' && LE_TEAM_BY_ID[id]) ? LE_TEAM_BY_ID[id].name : (id==='import' ? 'Import' : id);
const tbOffice = id=>(typeof LE_OFFICE!=='undefined' && LE_OFFICE[id]) || 'HQ Language Services';
function tbAgo(t){ if(!t) return ''; const m = Math.round((Date.now()-t)/60000);
  if(m<60) return Math.max(1,m)+'m ago'; const h = Math.round(m/60); if(h<48) return h+'h ago'; const d = Math.round(h/24); return d<60 ? d+'d ago' : Math.round(d/30)+'mo ago'; }

// ---- glossaries ----
function tbGlossSeed(){ const D = 24*3600e3, now = Date.now();
  return [
    {id:'g-lib', kind:'library', name:'Shared library', owners:['tyler','claire'], desc:'General finance, corporate, shipping and legal terms, and standard spellings of places and names.', at:now-200*D},
    {id:'g-m-22-1187', kind:'matter', caseId:'22-1187', name:'Helios · 22-1187', owners:['tyler','lucia'], desc:'People, companies, accounts and nicknames in the Helios money-routes matter.', at:now-60*D},
    {id:'g-m-21-0934', kind:'matter', caseId:'21-0934', name:'Henderson · 21-0934', owners:['tyler','dmitri'], desc:'Names and places in the Henderson matter.', at:now-40*D},
    {id:'g-s-helios', kind:'supplied', name:'Helios client glossary', supplier:'Client · Helios Holdings', file:'Helios client glossary.xlsx', version:2, versions:[
      {v:1, at:now-50*D, by:'tyler', file:'Helios client glossary.xlsx', note:'First list', terms:[{lang:'Spanish', src:'Helios Trading S.L.', tgt:'Helios Trading Ltd', type:'Name'}]},
      {v:2, at:now-12*D, by:'tyler', file:'Helios client glossary v2.xlsx', note:'2 added', terms:[{lang:'Spanish', src:'Helios Trading S.L.', tgt:'Helios Trading Ltd', type:'Name'},{lang:'Spanish', src:'ordenante', tgt:'payer', type:'Term', note:'Client’s word in its payment reports.'},{lang:'Spanish', src:'Banco de Chipre', tgt:'Bank of Cyprus', type:'Name'}]}],
    next:{file:'Helios client glossary v3.xlsx', terms:[{lang:'Spanish', src:'Helios Trading S.L.', tgt:'Helios Trading S.L.', type:'Name', note:'Client now uses the registered name.'},{lang:'Spanish', src:'ordenante', tgt:'payer', type:'Term', note:'Client’s word in its payment reports.'},{lang:'Spanish', src:'Banco de Chipre', tgt:'Bank of Cyprus', type:'Name'},{lang:'Spanish', src:'apoderado', tgt:'authorised representative', type:'Term'}]},
    matters:['22-1187'], owners:['tyler'], desc:'The client’s own names for its entities and payment roles.', at:now-50*D},
    {id:'g-s-ruiz', kind:'supplied', name:'Ruiz & Asociados exhibit terms', supplier:'Co-counsel · Ruiz & Asociados', file:'Anexos_terminos.csv', version:1, versions:[{v:1, at:now-20*D, by:'tyler', file:'Anexos_terminos.csv', note:'First list', terms:[{lang:'Spanish', src:'Anexo', tgt:'Exhibit', type:'Term'},{lang:'Spanish', src:'escritura', tgt:'deed', type:'Term'}]}], matters:['22-1187'], owners:['tyler'], desc:'How co-counsel labels exhibits and deeds in their filings.', at:now-20*D},
    {id:'g-o-hq', kind:'office', office:'HQ Language Services', name:'HQ Language Services', owners:['tyler','dmitri'], desc:'House style for reports written at HQ.', at:now-120*D},
    {id:'g-o-gulf', kind:'office', office:'Gulf Regional Office', name:'Gulf Regional Office', owners:['amira'], desc:'Port and customs vocabulary used by the Gulf desk.', at:now-100*D},
  ];
}
const TB_GKEY = 'imin_tb_gloss_v2';
function tbGlossLoad(){ try{ const v = JSON.parse(localStorage.getItem(TB_GKEY)||'null'); if(Array.isArray(v)) return v; }catch(e){} return tbGlossSeed(); }
function tbGlossSave(list){ try{ localStorage.setItem(TB_GKEY, JSON.stringify(list)); }catch(e){} window.dispatchEvent(new CustomEvent('tb:change')); }
const tbG = id=>tbGlossLoad().find(g=>g.id===id);
const tbGName = id=>{ const g = tbG(id); return g ? g.name : id; };
const tbOwns = (g, manager)=>!!(manager && g && g.kind!=='supplied' && g.owners.includes(LE_ME));
const tbOwnsSupplied = (g, manager)=>!!(manager && g && g.kind==='supplied' && g.owners.includes(LE_ME));

// ---- supplied glossary versions (D-135): every version keeps its full list, so any can be restored ----
const tbKey = x=>x.lang+'|'+x.src.toLowerCase();
function tbDiff(cur, next){   // cur/next: [{lang,src,tgt,note,type}]
  const a = Object.fromEntries(cur.map(x=>[tbKey(x),x])), b = Object.fromEntries(next.map(x=>[tbKey(x),x]));
  return {added: next.filter(x=>!a[tbKey(x)]), removed: cur.filter(x=>!b[tbKey(x)]),
    changed: next.filter(x=>a[tbKey(x)] && (a[tbKey(x)].tgt!==x.tgt || (a[tbKey(x)].note||'')!==(x.note||''))).map(x=>({from:a[tbKey(x)], to:x}))};
}
// apply a list to a supplied glossary as a new version: add, change, remove (removed terms are retired, so history stays)
function tbApplyVersion(gid, list, meta){
  const g = tbG(gid), v = g.version+1, now = Date.now(), terms = tbLoad();
  const live = terms.filter(t=>t.glossary===gid && t.status==='approved');
  const byKey = Object.fromEntries(live.map(t=>[tbKey(t),t])), want = Object.fromEntries(list.map(x=>[tbKey(x),x]));
  const log = {at:now, by:LE_ME, what:meta.restore?'Restored':'Imported', why:'Version '+v+(meta.restore?' (restores version '+meta.restore+')':'')};
  let next = terms.map(t=>{ if(t.glossary!==gid || t.status!=='approved') return t; const w = want[tbKey(t)];
    if(!w) return {...t, status:'retired', retired:'Removed in version '+v, history:[...t.history, {...log, what:'Removed'}]};
    if(w.tgt!==t.tgt || (w.note||'')!==(t.note||'')) return {...t, tgt:w.tgt, note:w.note||'', history:[...t.history, {...log, what:'Changed', why:log.why+': '+t.tgt+' → '+w.tgt}]};
    return t; });
  list.filter(x=>!byKey[tbKey(x)]).forEach((x,i)=>{ next = [{id:'t-v'+now.toString(36)+i, glossary:gid, lang:x.lang, src:x.src, tgt:x.tgt, note:x.note||'', type:x.type||'Term', domain:'General', also:[], avoid:[], seen:[], keep:false, status:'approved', stats:{ins:0, miss:0}, history:[log]}, ...next]; });
  tbSave(next);
  tbGlossSave(tbGlossLoad().map(x=>x.id===gid ? {...x, version:v, file:meta.file||x.file, next:meta.restore?x.next:null,
    versions:[...x.versions, {v, at:now, by:LE_ME, file:meta.file||x.file, note:meta.note, restoredFrom:meta.restore||null, terms:list}]} : x));
  return v;
}
// matter overrides of a supplied term that may no longer be needed, or newly needed, after a change
function tbOverridesHit(g, diff){
  const keys = new Set([...diff.changed.map(c=>tbKey(c.to)), ...diff.added.map(tbKey), ...diff.removed.map(tbKey)]);
  return tbLoad().filter(t=>t.status==='approved' && keys.has(tbKey(t)) && (tbG(t.glossary)||{}).kind==='matter' && g.matters.includes((tbG(t.glossary)||{}).caseId));
}
// a matter's glossary is created with its first request (D-135)
function tbEnsureMatter(caseId, lead){
  if(!caseId || tbGlossLoad().some(g=>g.kind==='matter' && g.caseId===caseId)) return;
  const owners = ['tyler', ...(lead && lead!=='tyler' ? [lead] : [])];
  tbGlossSave([...tbGlossLoad(), {id:'g-m-'+caseId, kind:'matter', caseId, name:(TB_MATTERS[caseId]?TB_MATTERS[caseId]+' · ':'Matter ')+caseId, owners, desc:'People, companies, accounts and nicknames in this matter.', at:Date.now(), auto:true}]);
}

// ---- terms ----
function tbSeed(){
  const D = 24*3600e3, now = Date.now();
  const h = (by, what, ago, why)=>({by, what, at:now-ago*D, why:why||''});
  const T = (id, glossary, lang, src, tgt, o)=>({id, glossary, lang, src, tgt, type:'Term', domain:'General', also:[], avoid:[], seen:[], keep:false, note:'', status:'approved',
    stats:{ins:0, miss:0}, history:[h('claire','Approved', 90)], ...o});
  const L = 'g-lib', HM = 'g-m-22-1187', HN = 'g-m-21-0934', SC = 'g-s-helios', SR = 'g-s-ruiz', HQ = 'g-o-hq', GU = 'g-o-gulf';
  return [
    T('t-es1',L,'Spanish','ordenante','originator',{domain:'Finance', note:'Banking: the party sending the payment.', avoid:[{t:'orderer', why:'Not used in banking English.'}], stats:{ins:6, miss:5}}),
    T('t-es2',L,'Spanish','sociedad limitada','limited company',{domain:'Corporate', also:[{t:'LLC', when:'Only when the document compares it to a US company.'}], avoid:[{t:'limited society', why:'Literal.'}], stats:{ins:11, miss:1}}),
    T('t-es3',L,'Spanish','renovación automática','automatic renewal',{domain:'Legal', stats:{ins:3, miss:0}}),
    T('t-es4',L,'Spanish','buena fe','good faith',{domain:'Legal', stats:{ins:2, miss:0}, history:[h('tyler','Proposed', 3), h('claire','Approved', 1.25)]}),
    T('t-es5',L,'Spanish','la abogada','the lawyer (female)',{domain:'Legal', note:'Keep the gender: it identifies the person.', stats:{ins:4, miss:2}}),
    T('t-es6',L,'Spanish','Chipre','Cyprus',{type:'Name', domain:'Places', stats:{ins:14, miss:3}}),
    T('t-es7',L,'Spanish','Limasol','Limassol',{type:'Name', domain:'Places', seen:['Lemesos'], note:'The English spelling, even when the file uses the Spanish one.', stats:{ins:5, miss:1}}),
    T('t-fr1',L,'French','virement','wire transfer',{domain:'Finance', also:[{t:'transfer', when:'Only when “wire” was already said in the sentence.'}], stats:{ins:8, miss:1}}),
    T('t-fr2',L,'French','clôture','period close',{domain:'Finance', avoid:[{t:'closure', why:'Means something else in accounting.'}], stats:{ins:2, miss:1}}),
    T('t-fr3',L,'French','service finance','finance department',{domain:'Corporate', stats:{ins:3, miss:0}}),
    T('t-de1',L,'German','Geschäftsführer','managing director',{domain:'Corporate', avoid:[{t:'CEO', why:'A GmbH has no CEO.'}], stats:{ins:5, miss:0}}),
    T('t-de2',L,'German','Gesellschafter','shareholder',{domain:'Corporate', avoid:[{t:'partner', why:'Wrong for a GmbH.'}], stats:{ins:2, miss:1}}),
    T('t-de3',L,'German','Überweisung','bank transfer',{domain:'Finance', also:[{t:'wire transfer', when:'International payments.'}], stats:{ins:4, miss:0}}),
    T('t-ar1',L,'Arabic','الحاوية','container',{domain:'Shipping', note:'Shipping container.', avoid:[{t:'box', why:'Too vague.'}], stats:{ins:6, miss:0}}),
    T('t-ar2',L,'Arabic','الرصيف','berth',{domain:'Shipping', also:[{t:'dock', when:'When no berth number follows.'}], stats:{ins:3, miss:2}}),
    T('t-ar3',L,'Arabic','مرسين','Mersin',{type:'Name', domain:'Places', note:'Port city in Türkiye.', stats:{ins:4, miss:0}}),
    T('t-ar4',L,'Arabic','محمد','Muhammad',{type:'Name', domain:'People', seen:['Mohammed','Mohamed','Mohammad'], note:'Standard transliteration unless the person’s own documents spell it differently: then add a matter term.', stats:{ins:12, miss:4}}),
    T('t-ru1',L,'Russian','груз','cargo',{domain:'Shipping', stats:{ins:5, miss:0}}),
    T('t-ru2',L,'Russian','номера','licence plates',{domain:'General', note:'In vehicle context only.', stats:{ins:1, miss:0}}),
    T('t-ru3',L,'Russian','Одесса','Odesa',{type:'Name', domain:'Places', avoid:[{t:'Odessa', why:'Use the Ukrainian spelling.'}], stats:{ins:6, miss:0}}),
    T('t-tr1',L,'Turkish','kaptan','captain',{domain:'Shipping', also:[{t:'master', when:'In maritime documents.'}], stats:{ins:2, miss:0}}),
    T('t-tr2',L,'Turkish','navlun','freight charge',{domain:'Shipping', stats:{ins:1, miss:0}}),
    T('t-ru4',L,'Russian','таможенная декларация','customs declaration',{domain:'Shipping', status:'retired', retired:'Duplicate of the customs terms in the Gulf office glossary.', history:[h('claire','Approved', 200), h('tyler','Retired', 20, 'Duplicate of the customs terms in the Gulf office glossary.')]}),
    T('t-hm1',HM,'Spanish','la cuenta de Chipre','the Cyprus account',{domain:'Finance', also:[{t:'the account in Cyprus', when:'When the sentence needs it.'}], note:'On this matter it always means the Helios account at Bank of Cyprus.', stats:{ins:7, miss:2}, history:[h('lucia','Proposed', 30), h('tyler','Approved', 29)]}),
    T('t-hm2',HM,'Spanish','Mijaíl Volkov','Mikhail Volkov',{type:'Name', domain:'People', seen:['Mijail Volkov','Michail Volkov','Mikhail Volkoff'], note:'Spelling from his passport scan (E-071).', stats:{ins:3, miss:0}, history:[h('lucia','Added', 25)]}),
    T('t-hm3',HM,'Spanish','Helios Trading S.L.','Helios Trading S.L.',{type:'Name', domain:'Companies', keep:true, avoid:[{t:'Helios Trading Ltd', why:'Changes the legal form.'}], overrideWhy:'The client calls it “Helios Trading Ltd”, but the registered name is S.L. Court filings must use the registered name.', stats:{ins:9, miss:0}, history:[h('tyler','Added', 11, 'Override of the client glossary')]}),
    T('t-hm4',HM,'Arabic','شركة النور للتجارة','Al-Nour Trading Company',{type:'Name', domain:'Companies', seen:['Al Nour Trading','Alnoor Trading Co.'], note:'Keep “Al-Nour” untranslated.', stats:{ins:5, miss:1}}),
    T('t-hm5',HM,'Turkish','Selin','MV Selin',{type:'Name', domain:'Vessels', note:'Vessel name: always prefix “MV”.', stats:{ins:3, miss:1}}),
    T('t-hn1',HN,'Russian','Сергей Мельник','Serhiy Melnyk',{type:'Name', domain:'People', seen:['Sergei Melnik','Sergey Melnik'], note:'Ukrainian national: Ukrainian transliteration, as on his passport.', stats:{ins:4, miss:2}, history:[h('dmitri','Added', 15)]}),
    T('t-sc1',SC,'Spanish','Helios Trading S.L.','Helios Trading Ltd',{type:'Name', domain:'Companies', history:[h('tyler','Imported', 50, 'Version 1')], stats:{ins:0, miss:0}}),
    T('t-sc2',SC,'Spanish','ordenante','payer',{domain:'Finance', note:'Client’s word in its payment reports.', history:[h('tyler','Imported', 12, 'Version 2')], stats:{ins:4, miss:1}}),
    T('t-sc3',SC,'Spanish','Banco de Chipre','Bank of Cyprus',{type:'Name', domain:'Companies', history:[h('tyler','Imported', 12, 'Version 2')], stats:{ins:6, miss:0}}),
    T('t-sr1',SR,'Spanish','Anexo','Exhibit',{domain:'Legal', history:[h('tyler','Imported', 20, 'Version 1')], stats:{ins:5, miss:0}}),
    T('t-sr2',SR,'Spanish','escritura','deed',{domain:'Legal', history:[h('tyler','Imported', 20, 'Version 1')], stats:{ins:2, miss:0}}),
    T('t-hq1',HQ,'Spanish','expediente','case file',{domain:'Legal', note:'HQ reports say “case file”, not “dossier”.', avoid:[{t:'dossier', why:'Not HQ house style.'}], stats:{ins:6, miss:1}, history:[h('tyler','Added', 70)]}),
    T('t-hq2',HQ,'French','informe','report',{domain:'General', stats:{ins:1, miss:0}, history:[h('dmitri','Added', 70)]}),
    T('t-gu1',GU,'Arabic','المخلص الجمركي','customs broker',{domain:'Shipping', also:[{t:'clearing agent', when:'In Gulf port paperwork.'}], stats:{ins:4, miss:0}, history:[h('amira','Added', 60)]}),
  ];
}
const TB_KEY = 'imin_tb_v3';
function tbLoad(){ try{ const v = JSON.parse(localStorage.getItem(TB_KEY)||'null'); if(Array.isArray(v)) return v; }catch(e){} return tbSeed(); }
function tbSave(list){ try{ localStorage.setItem(TB_KEY, JSON.stringify(list)); }catch(e){} window.dispatchEvent(new CustomEvent('tb:change')); }
function useTb(){ const [,setN] = React.useState(0);
  React.useEffect(()=>{ const f = ()=>setN(x=>x+1); window.addEventListener('tb:change', f); return ()=>window.removeEventListener('tb:change', f); },[]);
  return tbLoad(); }
function tbUpdate(id, patch, log){ tbSave(tbLoad().map(t=>t.id===id ? {...t, ...patch, history:[...(t.history||[]), ...(log?[{at:Date.now(), by:LE_ME, ...log}]:[])]} : t)); }
function tbAdd(term, log){ const t = {id:'t-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5), type:'Term', domain:'General', also:[], avoid:[], seen:[], keep:false, note:'', status:'approved', stats:{ins:0, miss:0}, ...term,
  history:[...(term.history||[]), {at:Date.now(), by:LE_ME, what:'Added', why:'', ...log}]}; tbSave([t, ...tbLoad()]); return t; }
function tbStat(id, key){ if(!id) return; tbSave(tbLoad().map(t=>t.id===id ? {...t, stats:{...t.stats, [key]:(t.stats&&t.stats[key]||0)+1}} : t)); }

// which glossaries a task uses, best first (D-134)
function tbGlossFor(caseId, who){
  const office = tbOffice(who||LE_ME);
  return tbGlossLoad().filter(g=>!g.archived).filter(g=>g.kind==='library' || (g.kind==='matter' && g.caseId===caseId) || (g.kind==='supplied' && (g.matters||[]).includes(caseId)) || (g.kind==='office' && g.office===office))
    .sort((a,b)=>TB_GKIND[a.kind].rank-TB_GKIND[b.kind].rank);
}
// the terms a task can use: one winner per original term; the others stay as "other" so the translator sees them
function leTermsFor(lang, _unused, caseId, who){
  const gl = tbGlossFor(caseId, who), rank = Object.fromEntries(gl.map((g,i)=>[g.id,i]));
  const all = tbLoad().filter(t=>t.status==='approved' && t.lang===lang && rank[t.glossary]!=null).sort((a,b)=>rank[a.glossary]-rank[b.glossary]);
  const by = {};
  all.forEach(t=>{ const k = t.src.toLowerCase(); (by[k] = by[k] || []).push(t); });
  return Object.values(by).map(([win, ...rest])=>({...win, from:tbGName(win.glossary),
    other: rest.filter(r=>r.tgt!==win.tgt).map(r=>({tgt:r.tgt, from:tbGName(r.glossary), kind:(tbG(r.glossary)||{}).kind}))}));
}

// ---- requests: new terms, changes, retirements. One queue, routed to each glossary's owners ----
const LE_TREQ_KEY = 'imin_le_termreq_v4';
function leTReqSeed(){ const now = Date.now(), H = 3600e3;
  return [
    {id:'tq1', kind:'new', glossary:'g-lib', type:'Term', lang:'Spanish', src:'sociedad anónima', tgt:'public limited company', note:'Not “anonymous society”.', domain:'Corporate', by:'lucia', reqId:'LX-2074', ctx:'Helios Holdings es una sociedad anónima con sede en Madrid.', at:now-5*H, status:'pending'},
    {id:'tq2', kind:'new', glossary:'g-o-gulf', type:'Term', lang:'Arabic', src:'الشحنة', tgt:'shipment', note:'', domain:'Shipping', by:'yusuf', reqId:'LX-2066', ctx:'الشحنة جاهزة في الميناء.', at:now-20*H, status:'pending'},
    {id:'tq3', kind:'new', glossary:'g-m-22-1187', type:'Term', lang:'French', src:'filiale chypriote', tgt:'Cypriot subsidiary', note:'', domain:'Corporate', by:'claire', reqId:'LX-2071', ctx:'La filiale chypriote a validé le virement.', at:now-28*H, status:'pending'},
    {id:'tq4', kind:'new', glossary:'g-lib', type:'Term', lang:'Spanish', src:'tipo de interés', tgt:'interest rate', note:'Finance; not “type of interest”.', domain:'Finance', by:'tyler', reqId:'LX-2073', ctx:'Los pagos atrasados estarán sujetos al tipo de interés especificado en la Sección 7.', at:now-3*H, status:'pending'},
    {id:'tq5', kind:'edit', glossary:'g-lib', termId:'t-ar2', lang:'Arabic', src:'الرصيف', change:{also:[{t:'dock', when:'When no berth number follows.'},{t:'quay', when:'Port authority documents.'}]}, note:'Port authority letters say “quay”.', by:'amira', reqId:'LX-2066', at:now-9*H, status:'pending'},
    {id:'tq6', kind:'retire', glossary:'g-lib', termId:'t-ru2', lang:'Russian', src:'номера', why:'Too general: in contracts it means “numbers”. Better as a note on the vehicle terms.', by:'dmitri', at:now-30*H, status:'pending'},
    {id:'tq7', kind:'new', glossary:'g-m-22-1187', type:'Name', lang:'Spanish', src:'Andreas Kyriakou', tgt:'Andreas Kyriakou', keep:true, note:'Director of the Cyprus subsidiary.', domain:'People', by:'lucia', reqId:'LX-2073', at:now-2*H, status:'pending'},
    {id:'tq11', kind:'new', glossary:'g-lib', type:'Term', lang:'German', src:'Prokurist', tgt:'authorised officer', note:'A registered signatory, not “procurator”.', domain:'Corporate', by:'hannah', reqId:'LX-2053', ctx:'Der Prokurist unterzeichnete den Vertrag am 3. März.', at:now-7*H, status:'pending'},
    {id:'tq12', kind:'new', glossary:'g-lib', type:'Name', lang:'Turkish', src:'İskenderun', tgt:'Iskenderun', note:'Drop the dotted capital İ in English.', domain:'Places', by:'emre', reqId:'LX-2039', ctx:'Gemi İskenderun limanına yanaştı.', at:now-11*H, status:'pending'},
    {id:'tq13', kind:'edit', glossary:'g-lib', termId:'t-es5', lang:'Spanish', src:'la abogada', change:{tgt:'the (female) lawyer'}, note:'Reads more naturally in English; QC keeps rewording it.', by:'claire', reqId:'LX-2037', at:now-14*H, status:'pending'},
    {id:'tq14', kind:'new', glossary:'g-m-22-1187', type:'Name', lang:'Spanish', src:'Grupo Helios', tgt:'Helios Group', note:'How the shareholder letter refers to all the Helios companies together.', domain:'Companies', by:'lucia', reqId:'LX-2073', ctx:'El Grupo Helios cerró el ejercicio con beneficios.', at:now-4*H, status:'pending'},
    {id:'tq15', kind:'retire', glossary:'g-o-hq', termId:'t-hq2', lang:'French', src:'informe', why:'This is Spanish, not French; it was added under the wrong language.', by:'claire', at:now-26*H, status:'pending'},
    {id:'tq16', kind:'new', glossary:'g-o-hq', type:'Term', lang:'Russian', src:'доверенность', tgt:'power of attorney', note:'HQ reports spell it out; don’t abbreviate to POA.', domain:'Legal', by:'dmitri', reqId:'LX-2040', ctx:'Доверенность выдана на имя директора.', at:now-33*H, status:'pending'},
    {id:'tq17', kind:'new', glossary:'g-lib', type:'Term', lang:'Arabic', src:'بوليصة الشحن', tgt:'bill of lading', note:'', domain:'Shipping', by:'amira', reqId:'LX-2050', ctx:'تم إصدار بوليصة الشحن في ميناء بورسعيد.', at:now-40*H, status:'pending'},
    {id:'tq18', kind:'edit', glossary:'g-m-22-1187', termId:'t-hm2', lang:'Spanish', src:'Mijaíl Volkov', change:{seen:['Mijail Volkov','Michail Volkov','Mikhail Volkoff','M. Volkov']}, note:'The bank statements abbreviate him to “M. Volkov”.', by:'lucia', reqId:'LX-2048', at:now-52*H, status:'pending'},
    {id:'tq19', kind:'new', glossary:'g-lib', type:'Term', lang:'French', src:'commissaire aux comptes', tgt:'statutory auditor', note:'Not “accounts commissioner”.', domain:'Finance', by:'claire', reqId:'LX-2051', at:now-4*24*H, status:'approved', decidedBy:'tyler', decidedAt:now-3*24*H},
    {id:'tq9', kind:'new', glossary:'g-lib', type:'Term', lang:'Spanish', src:'buena fe', tgt:'good faith', note:'', domain:'Legal', by:'tyler', reqId:'LX-2073', at:now-3*24*H, status:'approved', decidedBy:'claire', decidedAt:now-30*H},
    {id:'tq10', kind:'new', glossary:'g-lib', type:'Term', lang:'Spanish', src:'la cuenta', tgt:'the bank account', note:'', domain:'Finance', by:'tyler', reqId:'LX-2073', ctx:'La transferencia se realizará a la cuenta de Helios en Chipre.', at:now-3*24*H, status:'rejected', decidedBy:'claire', decidedAt:now-2*24*H, reason:'Too general: “cuenta” isn’t always a bank account.'},
  ];
}
function leTReqLoad(){ try{ const v = JSON.parse(localStorage.getItem(LE_TREQ_KEY)||'null'); if(Array.isArray(v)) return v; }catch(e){} return leTReqSeed(); }
function leTReqSave(list){ try{ localStorage.setItem(LE_TREQ_KEY, JSON.stringify(list)); }catch(e){} window.dispatchEvent(new CustomEvent('le:termreq')); }
function useTermReqs(){ const [list,setList] = React.useState(leTReqLoad);
  React.useEffect(()=>{ const f = ()=>setList(leTReqLoad()); window.addEventListener('le:termreq', f); return ()=>window.removeEventListener('le:termreq', f); },[]);
  return list; }
function leTReqAdd(r){ leTReqSave([{id:'tq'+Date.now(), at:Date.now(), status:'pending', kind:'new', by:LE_ME, ...r}, ...leTReqLoad()]); }
// can I decide this request? I own its glossary, and it isn't mine
const tbCanDecide = (r, manager)=>!!(manager && r.by!==LE_ME && ((tbG(r.glossary)||{owners:[]}).owners.includes(LE_ME)));
function leTReqDecide(id, patch){
  const r = leTReqLoad().find(x=>x.id===id); if(!r) return;
  const final = {...r, ...patch};
  if(patch.status==='approved'){
    if(r.kind==='new') tbAdd({glossary:final.glossary, lang:final.lang, src:final.src, tgt:final.keep?final.src:final.tgt, type:final.type||'Term', domain:final.domain||'General', note:final.note||'', keep:!!final.keep, overrideWhy:final.overrideWhy||'',
        history:[{at:r.at, by:r.by==='import'?r.importBy:r.by, what:r.by==='import'?'Imported':'Proposed', why:r.note||''}]}, {what:'Approved', why:patch.edited?'Approved with edits':''});
    else if(r.kind==='edit') tbUpdate(r.termId, r.change||{}, {what:'Changed', why:(r.note||'')+' (proposed by '+tbWho(r.by)+')'});
    else if(r.kind==='retire') tbUpdate(r.termId, {status:'retired', retired:r.why}, {what:'Retired', why:r.why+' (proposed by '+tbWho(r.by)+')'});
  }
  leTReqSave(leTReqLoad().map(x=>x.id===id ? {...final, decidedBy:LE_ME, decidedAt:Date.now()} : x));
}
const LE_TREQ_STAT = {pending:['Waiting for approval','var(--warning-subtle)','var(--warning-foreground)'], approved:['Approved','var(--success-subtle)','var(--success-foreground)'], rejected:['Not approved','var(--secondary)','var(--secondary-foreground)']};
function LeTReqStatus({r}){ const [l,bg,fg] = LE_TREQ_STAT[r.status]; return <span className="pill pill--sm" style={{background:bg,color:fg}}>{l}</span>; }
const TB_KIND = {new:'New term', edit:'Change to a term', retire:'Retire a term'};
function TbMark({text, term}){ const k = text.toLowerCase().indexOf(term.toLowerCase());
  return k<0 ? text : <>{text.slice(0,k)}<mark className="le-treq__hit">{text.slice(k,k+term.length)}</mark>{text.slice(k+term.length)}</>; }
function TbOwners({ids}){ return <span className="tb-owners">{ids.slice(0,3).map(id=><LeAvatar key={id} id={id} size={20}/>)}<span className="muted">{ids.map(id=>tbWho(id).split(' ')[0]).join(', ')}</span></span>; }

// ===== page =====
function TermbaseWorkspace({setPage, flash, role}){
  const manager = role!=='translator';
  const terms = useTb(), reqs = useTermReqs(), gloss = tbGlossLoad();
  const [tab,setTab] = React.useState(()=>{ const t = window.__tbTab; window.__tbTab = null; return t==='le' || t==='requests' ? 'requests' : 'glossaries'; });
  const [gid,setGid] = React.useState(()=>{ const id = window.__tbTerm; const t = id && tbLoad().find(x=>x.id===id); return t ? t.glossary : null; });
  const [sel,setSel] = React.useState(()=>{ const id = window.__tbTerm; window.__tbTerm = null; return id || null; });
  const [form,setForm] = React.useState(null);
  const [retire,setRetire] = React.useState(null);
  const [importing,setImporting] = React.useState(false);
  const g = gloss.find(x=>x.id===gid);
  // D-146: the back arrow shows only on pages below the top of the breadcrumb (inside a glossary), never on the term base itself
  React.useState(()=>{ window.__tbReturn = null; });
  const deep = !!(g && tab==='glossaries');
  function back(){ setGid(null); setSel(null); }
  const wait = reqs.filter(r=>r.status==='pending' && tbCanDecide(r, manager)).length;
  const mineWait = reqs.filter(r=>r.by===LE_ME && r.status==='pending').length;
  const crumbs = tab==='requests' ? [{label:'Requests'}] : g ? [{label:'Glossaries', onClick:()=>{ setGid(null); setSel(null); }}, {label:g.name}] : [{label:'Glossaries'}];
  return (
    <div className={'rise'+(deep?' pw-fluid':'')}>{/* D-159: inside a glossary (list + detail) the term base is a work surface */}
      <PageHeader title="Term base" setPage={setPage} crumbs={crumbs}
        lead={deep ? <button className="btn btn-secondary btn-icon" aria-label="Back to glossaries" title="Back to glossaries" onClick={back}><Icon name="arrow_left" size={17}/></button> : null}
        action={manager
          ? <><button className="btn btn-secondary" onClick={()=>setImporting(true)}><Icon name="upload" size={15}/>Import</button>
              <button className="btn btn-primary" onClick={()=>setForm({mode:'new', glossary:g && tbOwns(g,manager) ? g.id : null})}><Icon name="plus" size={15} sw={2.2}/>New term</button></>
          : <button className="btn btn-primary" onClick={()=>setForm({mode:'propose', glossary:g && g.kind!=='supplied' ? g.id : null})}><Icon name="plus" size={15} sw={2.2}/>Propose a term</button>}/>
      <div className="tb-tabs">
        <div className="page seg-host" style={{paddingTop:0,paddingBottom:0}}>
          <SegControl variant="underline" tabs label="Term base sections" value={tab} onChange={setTab}
            options={[['glossaries','Glossaries','book'],['requests',manager?'Requests':'My requests','clock',(manager?wait:mineWait)||undefined]]}/>
        </div>
      </div>
      {tab==='requests'
        ? <TbRequests reqs={reqs} terms={terms} manager={manager} flash={flash} onOpenTerm={t=>{ setTab('glossaries'); setGid(t.glossary); setSel(t.id); }}/>
        : g ? <TbGlossary g={g} terms={terms} reqs={reqs} sel={sel} setSel={setSel} manager={manager} flash={flash} setPage={setPage}
                onEdit={t=>setForm({mode:tbOwns(tbG(t.glossary),manager)?'edit':'suggest', term:t})} onRetire={setRetire}
                onNew={()=>setForm({mode:tbOwns(g,manager)?'new':'propose', glossary:g.id})}/>
            : <TbHome gloss={gloss} terms={terms} reqs={reqs} manager={manager} onOpen={(id, termId)=>{ setGid(id); setSel(termId||null); }}/>}
      {form && <TbTermForm {...form} manager={manager} onClose={()=>setForm(null)} flash={flash} onDone={t=>{ setForm(null); if(t){ setTab('glossaries'); setGid(t.glossary); setSel(t.id); } }}/>}
      {retire && <TbRetire term={retire} manager={manager} onClose={()=>setRetire(null)} flash={flash}/>}
      {importing && <TbImport onClose={()=>setImporting(false)} flash={flash} manager={manager} onDone={(where, id)=>{ setImporting(false); if(where==='requests') setTab('requests'); else { setTab('glossaries'); setGid(id); setSel(null); } }}/>}
    </div>);
}

// ---- landing: search across every glossary, then the glossary cards ----
const TB_SORTS = [['az','A to Z'],['recent','Recently updated'],['terms','Most terms'],['waiting','Waiting requests']];
function TbHome({gloss, terms, reqs, manager, onOpen}){
  const [q,setQ] = React.useState('');
  const ql = q.trim().toLowerCase();
  const hits = ql ? terms.filter(t=>t.status==='approved' && [t.src, t.tgt, t.note, ...t.also.map(a=>a.t), ...t.avoid.map(a=>a.t), ...t.seen].join(' ').toLowerCase().includes(ql)).slice(0,40) : [];
  const nG = new Set(hits.map(t=>t.glossary)).size;
  const cnt = id=>terms.filter(t=>t.glossary===id && t.status==='approved');
  const [showArch,setShowArch] = React.useState(false);
  const arch = gloss.filter(g=>g.archived);
  const pref = (k, d)=>{ try{ return localStorage.getItem(k)||d; }catch(e){ return d; } };
  const [sort,setSort] = React.useState(()=>pref('imin_tb_sort','az'));
  const [layout,setLayout] = React.useState(()=>pref('imin_tb_layout','card'));
  const [favs,setFavs] = React.useState(()=>{ try{ return JSON.parse(localStorage.getItem('imin_tb_favs')||'null') || {'g-m-22-1187':true, 'g-lib':true}; }catch(e){ return {}; } });
  const [favOnly,setFavOnly] = React.useState(false);
  const [types,setTypes] = React.useState({type:[]});
  const [details,setDetails] = React.useState(null);
  React.useEffect(()=>{ try{ localStorage.setItem('imin_tb_sort', sort); localStorage.setItem('imin_tb_layout', layout); localStorage.setItem('imin_tb_favs', JSON.stringify(favs)); }catch(e){} },[sort, layout, favs]);
  const toggleFav = id=>setFavs(f=>{ const n = {...f}; if(n[id]) delete n[id]; else n[id] = true; return n; });
  const lastAt = g=>Math.max(g.at||0, ...terms.filter(t=>t.glossary===g.id).flatMap(t=>(t.history||[]).map(h=>h.at||0)));
  const wait = id=>reqs.filter(r=>r.status==='pending' && r.glossary===id).length;
  const scopeLine = g=>g.kind==='supplied' ? 'Used on '+g.matters.map(m=>(TB_MATTERS[m]||'matter')+' '+m).join(', ') : g.kind==='matter' ? 'Only matter '+g.caseId : g.kind==='office' ? 'Work by '+g.office : 'Every matter';
  const shownG = gloss.filter(g=>(showArch ? g.archived : !g.archived) && (!favOnly || favs[g.id]) && (!types.type.length || types.type.includes(g.kind))).sort((a,b)=>
    sort==='recent' ? lastAt(b)-lastAt(a) : sort==='terms' ? cnt(b.id).length-cnt(a.id).length : sort==='waiting' ? wait(b.id)-wait(a.id) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
  const dot = <span className="tb-dot" aria-hidden="true"></span>;
  const meta = g=>{ const list = cnt(g.id), langs = [...new Set(list.map(t=>t.lang))].sort(), w = wait(g.id);
    return <>
      <span className="tb-meta__i"><Icon name="termbase" size={13}/>{list.length} term{list.length===1?'':'s'}</span>{dot}
      <span className="tb-meta__i" title={langs.join(', ')}>{langs.length ? langs.length+' language'+(langs.length===1?'':'s') : 'No terms yet'}</span>{dot}
      <span className="tb-meta__i tb-meta__scope">{scopeLine(g)}</span>
      {w>0 && <>{dot}<span className="tb-flag">{w} waiting</span></>}
    </>; };
  const sub = g=><>{TB_GKIND[g.kind].label}{g.kind==='supplied'?' · v'+g.version:''} · {g.archived ? 'Archived '+tbAgo(g.archived.at) : 'Updated '+tbAgo(lastAt(g))}</>;
  const typeGroups = [{key:'type', title:'Type', options:['matter','supplied','office','library'].map(k=>[k, TB_GKIND[k].label, gloss.filter(g=>g.kind===k && !g.archived).length])}];
  return (
    <div className="page" style={{paddingTop:'var(--space-5)'}}>
      <div className="tb-search tb-search--lg"><Icon name="search" size={16}/>
        <input aria-label="Search all glossaries" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search every glossary: a word in any language, an English term or a spelling"/></div>
      {ql ? (
        <div className="card tb-results">
          <div className="tb-results__head">{hits.length ? hits.length+' term'+(hits.length===1?'':'s')+' in '+nG+' glossar'+(nG===1?'y':'ies') : 'No terms match.'}</div>
          {hits.map(t=>{ const gg = gloss.find(x=>x.id===t.glossary)||{kind:'library', name:''};
            return <button key={t.id} className="tb-row" onClick={()=>onOpen(t.glossary, t.id)}>
              <span className="tb-row__src" dir={TB_RTL[t.lang]?'rtl':'ltr'}>{t.src}</span><span className="tb-row__tgt">{t.tgt}</span>
              <span className="tb-row__meta"><Icon name={TB_GKIND[gg.kind].icon} size={12}/> {gg.name} · {t.lang}</span></button>; })}
        </div>) : (
        <>
          <div className="tb-browse">
            <span className="muted tb-count">{shownG.length} glossar{shownG.length===1?'y':'ies'}{showArch?' archived':''}</span>
            <div style={{flex:1}}></div>
            <button onClick={()=>setFavOnly(v=>!v)} aria-pressed={favOnly} className="btn btn-secondary"><Icon name={favOnly?'star_fill':'star'} size={15}/>Favorites</button>
            <FilterPopover title="Filter glossaries" groups={typeGroups} value={types} onChange={setTypes} width={240}/>
            <Menu label="Sort glossaries" width={220} align="end"
              items={TB_SORTS.map(([v,l])=>({type:'radio', label:l, checked:sort===v, onSelect:()=>setSort(v)}))}
              trigger={({props})=><button {...props} className="btn btn-secondary" aria-label={'Sort glossaries: '+(TB_SORTS.find(x=>x[0]===sort)||TB_SORTS[0])[1]}>
                <Icon name="arrow_down" size={15}/>{(TB_SORTS.find(x=>x[0]===sort)||TB_SORTS[0])[1]}<Icon name="chevron_down" size={14}/></button>}/>
            <SegControl iconOnly label="Layout" value={layout} onChange={setLayout} options={[['card','Card view','grid'],['list','List view','list']]}/>
          </div>
          {shownG.length===0 ? <div className="card"><EmptyState size="sm" icon="termbase" title={favOnly ? 'No favorite glossaries yet.' : 'No glossaries match.'}>{favOnly ? 'Star a glossary to keep it here.' : null}</EmptyState></div>
          : layout==='list' ? (
            <div className="card" style={{padding:0,overflow:'hidden'}}>
              {shownG.map((g,i)=>(
                <div key={g.id} className="tb-lrow" style={{borderTop:i?'1px solid var(--border)':0}}>
                  <FavStar on={!!favs[g.id]} onToggle={()=>toggleFav(g.id)}/>
                  <div className="tb-lrow__name">
                    <div className="tb-gname-t">{g.name}</div>
                    <div className="muted tb-small">{sub(g)}</div>
                  </div>
                  <div className="tb-meta tb-lrow__meta">{meta(g)}</div>
                  <CardActions stacked viewLabel="View terms" viewIcon="termbase" onView={()=>onOpen(g.id)} onDetails={()=>setDetails(g)}/>
                </div>))}
            </div>
          ) : (
            <div className="fold-grid tb-fgrid">
              {shownG.map(g=>(
                <div key={g.id} className="card card-hover tb-fcard">
                  <div className="tb-fcard__top">
                    <span style={{marginTop:1}}><FavStar on={!!favs[g.id]} onToggle={()=>toggleFav(g.id)}/></span>
                    <div style={{flex:1,minWidth:0}}>
                      <div className="tb-gname-t">{g.name}</div>
                      <div className="muted tb-small" style={{marginTop:1}}>{sub(g)}</div>
                    </div>
                  </div>
                  <div className="tb-meta">{meta(g)}</div>
                  <CardActions viewLabel="View terms" viewIcon="termbase" onView={()=>onOpen(g.id)} onDetails={()=>setDetails(g)}/>
                </div>))}
            </div>
          )}
          {(arch.length>0 || showArch) && <button className="linkish tb-archlink" onClick={()=>setShowArch(x=>!x)}>{showArch ? 'Back to glossaries in use' : 'Archived glossaries · '+arch.length}</button>}
          <div className="tb-order"><Icon name="info" size={14}/><span>Glossaries can disagree. On a task, translators see every answer, with the <b>Matter</b> one first, then <b>From outside</b>, <b>Office</b> and <b>Shared</b>.</span></div>
        </>)}
      {details && <TbGlossDetails g={details} terms={cnt(details.id)} waiting={wait(details.id)} lastAt={lastAt(details)} fav={!!favs[details.id]} onFav={()=>toggleFav(details.id)}
        onClose={()=>setDetails(null)} onOpen={()=>{ setDetails(null); onOpen(details.id); }}/>}
    </div>);
}

// ---- a glossary's details, like a folder's (D-139) ----
function TbGlossDetails({g, terms, waiting, lastAt, fav, onFav, onClose, onOpen}){
  const K = TB_GKIND[g.kind];
  const byLang = TB_LANGS.map(l=>[l, terms.filter(t=>t.lang===l).length]).filter(x=>x[1]);
  const missed = terms.filter(t=>t.stats && t.stats.miss>=3 && t.stats.miss*2>=t.stats.ins);
  return (
    <Dialog onClose={onClose} side="right" size="md" labelledBy="tb-gd">
      <div className="dlg-head"><div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2-5)',minWidth:0}}>
          <span style={{marginTop:3}}><FavStar on={fav} onToggle={onFav}/></span>
          <div style={{minWidth:0}}><div id="tb-gd" className="dlg-title">{g.name}</div>
            <div className="muted" style={{fontSize:'var(--text-sm)'}}>{K.label} glossary · {K.hint}</div></div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="tb-gd">
        {g.desc && <p className="tb-gd__desc">{g.desc}</p>}
        <div className="tb-gd__stats">
          <div><span>Terms</span><b>{terms.length}</b></div>
          <div><span>Waiting</span><b>{waiting}</b></div>
          <div><span>Updated</span><b>{tbAgo(lastAt)}</b></div>
        </div>
        <dl className="tb-gd__dl">
          <dt>Used on</dt><dd>{g.kind==='supplied' ? g.matters.map(m=>(TB_MATTERS[m]||'Matter')+' · '+m).join(', ') : g.kind==='matter' ? 'Only matter '+g.caseId : g.kind==='office' ? 'Work by '+g.office+' linguists, on any matter' : 'Every matter'}</dd>
          {g.kind==='supplied' ? <><dt>Supplied by</dt><dd>{g.supplier}</dd><dt>File</dt><dd>{g.file} · version {g.version} of {g.versions.length}</dd></>
            : <><dt>Approvers</dt><dd><TbOwners ids={g.owners}/></dd></>}
          <dt>Languages</dt><dd>{byLang.length ? byLang.map(([l,n])=>l+' '+n).join(' · ') : 'No terms yet'}</dd>
        </dl>
        {missed.length>0 && <div className="tb-note tb-note--warn"><Icon name="alert" size={14}/><span>Often missed: {missed.map(t=>t.src).join(', ')}. Check their notes.</span></div>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Close</button>
        <button className="btn btn-primary" onClick={onOpen}><Icon name="termbase" size={15}/>View terms</button></div>
    </Dialog>);
}

// ---- one glossary: header, toolbar, list + detail ----
function TbGlossary({g, terms, reqs, sel, setSel, manager, flash, setPage, onEdit, onRetire, onNew}){
  const [q,setQ] = React.useState('');
  const [f,setF] = React.useState({lang:[], type:[], status:['approved']});
  const own = g.kind==='supplied' ? tbOwnsSupplied(g,manager) : tbOwns(g,manager);
  const mine = terms.filter(t=>t.glossary===g.id);
  const ql = q.trim().toLowerCase();
  const shown = mine.filter(t=>(!ql || [t.src, t.tgt, t.note, ...t.also.map(a=>a.t), ...t.avoid.map(a=>a.t), ...t.seen].join(' ').toLowerCase().includes(ql))
      && (!f.lang.length || f.lang.includes(t.lang)) && (!f.type.length || f.type.includes(t.type)) && (!f.status.length || f.status.includes(t.status)))
    .sort((a,b)=>a.lang.localeCompare(b.lang) || a.src.localeCompare(b.src));
  const n = (k,v)=>mine.filter(t=>t[k]===v).length;
  const groups = [
    {key:'lang', title:'Language', options:TB_LANGS.filter(l=>n('lang',l)).map(l=>[l, l+' → English', n('lang',l)])},
    {key:'type', title:'Type', options:[['Term','Terms',n('type','Term')],['Name','Names',n('type','Name')]]},
    {key:'status', title:'Status', options:[['approved','Approved',n('status','approved')],['retired','Retired',n('status','retired')]]},
  ];
  const chips = groups.flatMap(gr=>(f[gr.key]||[]).map(v=>({gr, v, l:(gr.options.find(o=>o[0]===v)||[v,v])[1]})));
  const term = mine.find(t=>t.id===sel) || null;
  React.useEffect(()=>{ if(!term && shown[0] && window.innerWidth>=1024) setSel(shown[0].id); },[g.id]);
  const K = TB_GKIND[g.kind];
  const [ver,setVer] = React.useState(null);   // {mode:'load'|'restore', v?}
  const [hist,setHist] = React.useState(false);
  const [archiving,setArchiving] = React.useState(false);
  return (
    <div className="page" style={{paddingTop:'var(--space-5)'}}>
      <div className="tb-ghead">
        <span className={'tb-gcard__icon tb-gcard__icon--'+g.kind}><Icon name={K.icon} size={18}/></span>
        <div style={{minWidth:0,flex:'1 1 320px'}}>
          <div className="tb-ghead__kind">{K.label} glossary · {K.hint}</div>
          <div className="tb-ghead__desc">{g.desc}</div>
          <div className="tb-ghead__meta">
            {g.kind==='supplied' ? <><span>Supplied by {g.supplier}</span><span>{g.file} · version {g.version}</span><span>Attached to {g.matters.map(m=>'matter '+m).join(', ')}</span></>
              : <><span>Approvers</span><TbOwners ids={g.owners}/></>}
          </div>
          {g.kind==='supplied' && <div className="tb-small muted" style={{marginTop:'var(--space-1-5)'}}>Kept exactly as supplied. To disagree with a term, override it in the matter glossary, with a reason.</div>}
        </div>
        {g.kind==='supplied' && <button className="btn btn-ghost" onClick={()=>setHist(true)}><Icon name="clock" size={15}/>Versions · {g.versions.length}</button>}
        {g.kind==='supplied' && own && <button className="btn btn-secondary" onClick={()=>setVer({mode:'load'})}><Icon name="upload" size={15}/>Load new version</button>}
        {g.kind!=='supplied' && !own && !g.archived && <button className="btn btn-secondary" onClick={onNew}><Icon name="plus" size={14}/>Propose a term here</button>}
        {g.kind==='matter' && own && !g.archived && <button className="btn btn-ghost" onClick={()=>setArchiving(true)}><Icon name="archive" size={15}/>Archive glossary</button>}
        {g.archived && own && <button className="btn btn-secondary" onClick={()=>{ tbGlossSave(tbGlossLoad().map(x=>x.id===g.id ? {...x, archived:null, log:[...(x.log||[]), {at:Date.now(), by:LE_ME, what:'Unarchived'}]} : x)); flash && flash(g.name+' is back in use.'); }}>Unarchive</button>}
      </div>
      {g.archived && <div className="tb-note tb-note--muted" style={{marginBottom:'var(--space-4)'}}>Archived {tbAgo(g.archived.at)} by {tbWho(g.archived.by).replace(/\.$/,'')}. Read-only, and no task uses it.{own?' Unarchive it if the matter reopens.':''}</div>}
      <div className="tb-bar">
        <div className="tb-search"><Icon name="search" size={15}/>
          <input aria-label={'Search '+g.name} value={q} onChange={e=>setQ(e.target.value)} placeholder={'Search '+g.name}/></div>
        <FilterPopover title="Filter terms" groups={groups} value={f} onChange={setF} width={260}/>
        <span className="muted tb-count">{shown.length} term{shown.length===1?'':'s'}</span>
      </div>
      {chips.length>0 && <div className="tb-chips">{chips.map(c=><button key={c.gr.key+c.v} className="chip" onClick={()=>setF({...f, [c.gr.key]:f[c.gr.key].filter(x=>x!==c.v)})} aria-label={'Remove '+c.l}>{c.l}<Icon name="x" size={12}/></button>)}</div>}
      <div className={'tb-grid'+(term?' has-detail':'')}>
        <div className="tb-list card" role="list" aria-label="Terms">{term && <PaneResizer k="tb-list" vname="--tb-a" edge="right" min={260} max={760} maxPct={0.6} label="Resize the term list"/>}
          {shown.length===0 && <EmptyState size="sm" icon="termbase" title={mine.length?'No terms match.':'No terms yet.'}/>}
          {shown.map(t=>(
            <button key={t.id} role="listitem" className={'tb-row'+(t.id===sel?' is-on':'')+(t.status==='retired'?' is-retired':'')} onClick={()=>setSel(t.id)}>
              <span className="tb-row__src" dir={TB_RTL[t.lang]?'rtl':'ltr'}>{t.src}</span>
              <span className="tb-row__tgt">{t.keep ? <>{t.tgt} <span className="muted">· kept as is</span></> : t.tgt}</span>
              <span className="tb-row__meta">{t.lang} · {t.type}{t.status==='retired'?' · retired':''}</span>
            </button>))}
        </div>
        {term && <TbDetail term={term} g={g} reqs={reqs} manager={manager} own={own} onEdit={onEdit} onRetire={onRetire} onClose={()=>setSel(null)} setPage={setPage}/>}
      </div>
      {hist && <TbVersions g={g} own={own} onClose={()=>setHist(false)} onRestore={v=>{ setHist(false); setVer({mode:'restore', v}); }}/>}
      {ver && <TbVersionLoad g={g} mode={ver.mode} v={ver.v} flash={flash} onClose={()=>setVer(null)}/>}
      {archiving && <TbArchive g={g} manager={manager} flash={flash} onClose={()=>setArchiving(false)}/>}
    </div>);
}

// sentences where a term appears. Privilege: past translations only from its own matter(s) or the approved library
function tbUses(term, g){
  const scope = g && g.kind==='matter' ? [g.caseId] : g && g.kind==='supplied' ? g.matters : [];
  return (typeof LE_TM!=='undefined' ? (LE_TM[term.lang]||[]) : []).filter(e=>e.src.toLowerCase().includes(term.src.toLowerCase()) && (e.lib || scope.includes(e.caseId)));
}
function TbDetail({term:t, g, reqs, manager, own, onEdit, onRetire, onClose, setPage, peek}){
  const rtl = TB_RTL[t.lang];
  const tm = tbUses(t, g);
  const list = useLeItems();
  const scope = g.kind==='matter' ? [g.caseId] : g.kind==='supplied' ? g.matters : null;
  const inReqs = list.filter(it=>it.lang===t.lang && (!scope || scope.includes(it.caseId)) && ((it.text||'')+' '+(it.title||'')).toLowerCase().includes(t.src.toLowerCase()));
  const pending = reqs.filter(r=>r.status==='pending' && r.termId===t.id);
  // the same original term in other glossaries, and which one wins where they meet
  const others = tbLoad().filter(x=>x.id!==t.id && x.status==='approved' && x.lang===t.lang && x.src.toLowerCase()===t.src.toLowerCase())
    .map(x=>({x, gg:tbG(x.glossary)})).filter(o=>o.gg).sort((a,b)=>TB_GKIND[a.gg.kind].rank-TB_GKIND[b.gg.kind].rank);
  const myRank = TB_GKIND[g.kind].rank;
  const st = t.stats||{ins:0,miss:0};
  const struggling = st.miss>=3 && st.miss*2>=st.ins;
  const canChange = g.kind!=='supplied' && !g.archived;
  return (
    <aside className={'tb-detail'+(peek?' tb-detail--peek':' card')} aria-label={'Term: '+t.src}>
      <div className="tb-detail__head">
        <div style={{minWidth:0,flex:1}}>
          <div className="tb-detail__eyebrow">{t.lang} → English · {t.type} · {t.domain}</div>
          <h2 className="tb-detail__src" dir={rtl?'rtl':'ltr'}>{t.src}</h2>
          <div className="tb-detail__tags"><span className="attr attr--sm"><Icon name={TB_GKIND[g.kind].icon} size={12}/>{g.name}</span>
            {t.status==='retired' && <span className="pill pill--sm" style={{background:'var(--secondary)',color:'var(--secondary-foreground)'}}>Retired</span>}</div>
        </div>
        {!peek && <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button>}
      </div>
      {t.status==='retired' && <div className="tb-note tb-note--muted">Retired: {t.retired||'no reason given'}. Translators no longer see it.</div>}
      <section className="tb-sec">
        <div className="tb-sec__label">{t.keep ? 'Keep as is' : 'Approved translation'}</div>
        <div className="tb-approved">{t.tgt}</div>
        {t.keep && <div className="muted tb-small">Don’t translate this name. Copy it exactly.</div>}
        {t.note && <div className="tb-note">{t.note}</div>}
      </section>
      {(others.length>0 || t.overrideWhy) && <section className="tb-sec"><div className="tb-sec__label">In other glossaries</div>
        {others.map(({x, gg})=>{ const wins = myRank < TB_GKIND[gg.kind].rank;
          return <div key={x.id} className={'tb-other'+(wins?'':' is-wins')}>
            <div><b>{x.tgt}</b> <span className="muted">in {gg.name}</span></div>
            <div className="tb-small muted">{x.tgt===t.tgt ? 'Same answer.' : wins ? 'Translators see both; this one comes first.' : 'Translators see both; '+gg.name+' comes first.'}</div>
          </div>; })}
        {t.overrideWhy && <div className="tb-note"><b>Why this differs:</b> {t.overrideWhy}</div>}
      </section>}
      {t.also.length>0 && <section className="tb-sec"><div className="tb-sec__label">Also acceptable</div>
        {t.also.map((a,i)=><div key={i} className="tb-alt"><b>{a.t}</b><span className="muted">{a.when}</span></div>)}</section>}
      {(t.avoid.length>0 || t.seen.length>0) && <section className="tb-sec"><div className="tb-sec__label">Don’t use</div>
        {t.avoid.map((a,i)=><div key={i} className="tb-alt"><s>{a.t}</s><span className="muted">{a.why}</span></div>)}
        {t.seen.filter(x=>x!==t.tgt && x!==t.src).length>0 && <div className="tb-alt"><span className="tb-seen">{t.seen.filter(x=>x!==t.tgt && x!==t.src).map(x=><s key={x}>{x}</s>)}</span>
          <span className="muted">Spellings seen in files. The quality check flags them.</span></div>}
      </section>}
      <section className="tb-sec"><div className="tb-sec__label">How it’s doing</div>
        <div className="tb-stats"><div><b>{st.ins}</b><span>inserted by translators</span></div><div className={struggling?'is-warn':''}><b>{st.miss}</b><span>times flagged missing</span></div></div>
        {struggling && <div className="tb-note tb-note--warn"><Icon name="alert" size={14}/>Translators often leave this out. Check the note says when to use it, and whether another glossary disagrees.</div>}
      </section>
      <section className="tb-sec"><div className="tb-sec__label">Where it’s used</div>
        {inReqs.length===0 && tm.length===0 && <div className="muted tb-small">Not in any open request or past translation yet.</div>}
        {inReqs.length>0 && <div className="tb-reqs">{inReqs.slice(0,8).map(it=><button key={it.id} className="chip" onClick={()=>window.leOpenRequest && window.leOpenRequest(it.id, setPage)}>{it.id}</button>)}</div>}
        {tm.map((e,i)=><div key={i} className="tb-use"><div dir={rtl?'rtl':'ltr'}><TbMark text={e.src} term={t.src}/></div><div className="muted">{e.tgt}</div>
          <div className="tb-small muted">{e.lib?'Approved library':e.from+' · matter '+e.caseId}</div></div>)}
      </section>
      <section className="tb-sec"><div className="tb-sec__label">History</div>
        <ol className="tb-hist">{[...(t.history||[])].reverse().map((h,i)=><li key={i}><span><b>{h.what}</b> by {tbWho(h.by)}</span><span className="muted">{tbAgo(h.at)}</span>{h.why && <div className="muted tb-small">{h.why}</div>}</li>)}</ol>
      </section>
      {pending.length>0 && !peek && <div className="tb-note tb-note--warn"><Icon name="clock" size={14}/>{pending.length} request{pending.length>1?'s':''} to change this term {pending.length>1?'are':'is'} waiting in Requests.</div>}
      {t.status==='approved' && canChange && !peek && <div className="tb-detail__foot">
        <button className="btn btn-ghost" onClick={()=>onRetire(t)}>{own?'Retire':'Suggest retiring'}</button>
        <button className="btn btn-secondary" onClick={()=>onEdit(t)}><Icon name="pen" size={14}/>{own?'Edit':'Suggest a change'}</button>
      </div>}
      {t.status==='approved' && !canChange && !g.archived && !peek && <div className="tb-detail__foot tb-small muted" style={{justifyContent:'flex-start'}}>Terms from outside can’t be changed here. To use something else on a matter, add the term to that matter’s glossary with a reason.</div>}
    </aside>);
}

// ---- archive a matter glossary, promoting general terms first (D-136) ----
// words that would reveal the matter: its names (people, companies, accounts), its case number, file IDs (D-137)
function tbMatterWords(g){
  const names = tbLoad().filter(t=>t.glossary===g.id && t.status==='approved' && (t.type==='Name' || t.domain==='People' || t.domain==='Companies'))
    .flatMap(t=>[t.src, t.tgt, ...(t.seen||[])]).filter(x=>x && x.length>2);
  return [...new Set([...names, g.caseId, TB_MATTERS[g.caseId]].filter(Boolean))];
}
function tbLeaks(text, words){
  const low = (text||'').toLowerCase(), hit = words.filter(w=>low.includes(w.toLowerCase()));
  const ids = (text||'').match(/\b[A-HJ-NP-Z2-9]{10}\b/g) || [];   // 10-character file IDs
  return [...hit, ...ids];
}
function TbArchive({g, manager, flash, onClose}){
  const terms = tbLoad().filter(t=>t.glossary===g.id && t.status==='approved');
  const lib = tbLoad().filter(t=>t.glossary==='g-lib' && t.status==='approved');
  const cands = terms.filter(t=>t.type==='Term' && !lib.some(l=>l.lang===t.lang && l.src.toLowerCase()===t.src.toLowerCase()));
  const dests = tbGlossLoad().filter(x=>!x.archived && (x.kind==='library' || (x.kind==='office' && x.office===tbOffice(LE_ME))));
  const words = tbMatterWords(g);
  const [pick,setPick] = React.useState({});      // id → new general note
  const [dest,setDest] = React.useState('g-lib');
  const dg = tbG(dest);
  const leaks = id=>{ const t = terms.find(x=>x.id===id); return t ? tbLeaks([t.src, t.tgt, pick[id]].join(' · '), words) : []; };
  const ids = Object.keys(pick), blocked = ids.filter(id=>leaks(id).length);
  const others = (dg && dg.owners || []).filter(x=>x!==LE_ME);
  function go(){
    // the term only, with a new note; always a request, so a different owner approves it
    ids.forEach(id=>{ const t = terms.find(x=>x.id===id);
      leTReqAdd({kind:'new', glossary:dest, lang:t.lang, src:t.src, tgt:t.tgt, type:t.type, domain:t.domain, note:(pick[id]||'').trim(), promoted:true}); });
    tbGlossSave(tbGlossLoad().map(x=>x.id===g.id ? {...x, archived:{at:Date.now(), by:LE_ME}, log:[...(x.log||[]), {at:Date.now(), by:LE_ME, what:'Archived', why:ids.length?ids.length+' terms sent for promotion':''}]} : x));
    flash && flash(g.name+' archived.'+(ids.length?' '+ids.length+' term'+(ids.length>1?'s':'')+' sent to '+(others.length?others.map(x=>tbWho(x).split(' ')[0]).join(' or '):'another owner')+' to approve.':'')); onClose(); }
  return (
    <Dialog onClose={onClose} size="md" labelledBy="tb-arch">
      <div className="dlg-head"><div><div id="tb-arch" className="dlg-title">Archive {g.name}?</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Use this when the matter’s work is finished. The glossary becomes read-only and no task uses it. Nothing is deleted, and its owners can unarchive it if the matter reopens.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="tb-form">
        <div className="tb-field"><span>Keep any general terms? (optional)</span>
          <span className="tb-small muted">Only the term moves, never its note: write a new note that makes sense on any matter. Another owner approves it before anyone sees it.</span></div>
        {cands.length===0 ? <div className="tb-note tb-note--muted">No general terms to keep: everything here is a name, or the shared library already has it.</div> : <>
          <div className="tb-promote">{cands.map(t=>{ const on = pick[t.id]!=null, lk = on ? leaks(t.id) : [];
            return <div key={t.id} className="tb-promote__row">
              <label className="tb-check"><input type="checkbox" checked={on} onChange={e=>{ const n = {...pick}; if(e.target.checked) n[t.id] = ''; else delete n[t.id]; setPick(n); }}/>
                <span><b>{t.src}</b> → {t.tgt} <span className="muted">· {t.lang}</span></span></label>
              {on && <input className="tr-input" aria-label={'General note for '+t.src} placeholder="General note (optional): when to use it on any matter" value={pick[t.id]} onChange={e=>setPick({...pick, [t.id]:e.target.value})}/>}
              {lk.length>0 && <div className="tb-small" style={{color:'var(--destructive-hover)'}}>Mentions this matter ({lk.join(', ')}). Reword it, or leave it in the matter.</div>}
            </div>; })}</div>
          {ids.length>0 && <label className="tb-field"><span>Send them to</span>
            <ListSelect value={dest} label="Send them to" onChange={setDest} options={dests.map(x=>({value:x.id, label:x.name}))} minWidth={260}/></label>}
        </>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={blocked.length>0} onClick={go}><Icon name="archive" size={15}/>{ids.length ? 'Send '+ids.length+' and archive' : 'Archive'}</button></div>
    </Dialog>);
}

// ---- version history and loading (D-135) ----
function TbVersions({g, own, onClose, onRestore}){
  return (
    <Dialog onClose={onClose} size="md" labelledBy="tb-ver">
      <div className="dlg-head"><div><div id="tb-ver" className="dlg-title">Versions of {g.name}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Every version keeps its full list. Restoring one makes it the newest version; nothing is deleted.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <ol className="tb-vers">{[...g.versions].reverse().map((x,i,arr)=>{ const prev = arr[i+1]; const d = prev ? tbDiff(prev.terms, x.terms) : null;
        return <li key={x.v} className={x.v===g.version?'is-cur':''}>
          <div className="tb-vers__top"><b>Version {x.v}</b>{x.v===g.version && <span className="pill pill--sm" style={{background:'var(--accent-subtle)',color:'var(--accent)'}}>In use</span>}
            <span className="muted">{tbAgo(x.at)} · {tbWho(x.by)}</span>
            {own && x.v!==g.version && <button className="btn btn-ghost btn-sm" style={{marginLeft:'auto'}} onClick={()=>onRestore(x.v)}>Restore</button>}</div>
          <div className="tb-small muted">{x.file} · {x.terms.length} term{x.terms.length===1?'':'s'}{x.restoredFrom?' · restores version '+x.restoredFrom:''}</div>
          {d && <div className="tb-small">{[d.added.length && d.added.length+' added', d.changed.length && d.changed.length+' changed', d.removed.length && d.removed.length+' removed'].filter(Boolean).join(' · ') || 'No changes'}</div>}
        </li>; })}</ol>
      <div className="dlg-foot"><button className="btn btn-secondary" onClick={onClose}>Close</button></div>
    </Dialog>);
}
function TbVersionLoad({g, mode, v, flash, onClose}){
  const live = tbLoad().filter(t=>t.glossary===g.id && t.status==='approved').map(t=>({lang:t.lang, src:t.src, tgt:t.tgt, note:t.note, type:t.type}));
  const src = mode==='restore' ? g.versions.find(x=>x.v===v) : (g.next || {file:g.file.replace(/(\.\w+)$/,' (new)$1'), terms:live});
  const [file,setFile] = React.useState(mode==='restore' ? src.file : null);
  const d = tbDiff(live, src.terms);
  const hit = tbOverridesHit(g, d);
  const none = !d.added.length && !d.changed.length && !d.removed.length;
  function go(){ const nv = tbApplyVersion(g.id, src.terms, {file:src.file, restore:mode==='restore'?v:null, note:[d.added.length&&d.added.length+' added', d.changed.length&&d.changed.length+' changed', d.removed.length&&d.removed.length+' removed'].filter(Boolean).join(', ')||'No changes'});
    flash && flash('Version '+nv+' is now in use.'+(hit.length?' Check '+hit.length+' matter override'+(hit.length>1?'s':'')+'.':'')); onClose(); }
  return (
    <Dialog onClose={onClose} size="md" labelledBy="tb-vl">
      <div className="dlg-head"><div><div id="tb-vl" className="dlg-title">{mode==='restore' ? 'Restore version '+v : 'Load a new version'}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{mode==='restore' ? 'It becomes version '+(g.version+1)+'. Version '+g.version+' stays in the history.' : 'Check what changes before it goes live. Version '+g.version+' stays in the history, so you can restore it.'}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="tb-form">
        {!file ? <button className="tb-drop" onClick={()=>setFile(src.file)}><Icon name="upload" size={20}/><b>Choose the new file</b><span className="muted">.xlsx or .csv · demo: picks {src.file}</span></button> : <>
          <div className="tb-small muted">{file}</div>
          {none && <div className="tb-note tb-note--muted">No differences from version {g.version}.</div>}
          {d.added.length>0 && <div className="tb-dsec"><div className="tb-sec__label">Added · {d.added.length}</div>{d.added.map(x=><div key={tbKey(x)} className="tb-drow tb-drow--add"><b>{x.src}</b> → {x.tgt}</div>)}</div>}
          {d.changed.length>0 && <div className="tb-dsec"><div className="tb-sec__label">Changed · {d.changed.length}</div>{d.changed.map(c=><div key={tbKey(c.to)} className="tb-drow tb-drow--chg"><b>{c.to.src}</b> <s>{c.from.tgt}</s> → {c.to.tgt}{c.to.note && <span className="muted"> · {c.to.note}</span>}</div>)}</div>}
          {d.removed.length>0 && <div className="tb-dsec"><div className="tb-sec__label">Removed · {d.removed.length}</div>{d.removed.map(x=><div key={tbKey(x)} className="tb-drow tb-drow--del"><s><b>{x.src}</b> → {x.tgt}</s></div>)}</div>}
          {hit.length>0 && <div className="tb-note tb-note--warn"><Icon name="alert" size={14}/><span>{hit.length} matter override{hit.length>1?'s':''} touch{hit.length>1?'':'es'} these terms: {hit.map(t=>'“'+t.src+'” in '+tbGName(t.glossary)).join(', ')}. After loading, check whether {hit.length>1?'they’re':'it’s'} still needed.</span></div>}
        </>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!file || none} onClick={go}>{mode==='restore' ? 'Restore as version '+(g.version+1) : 'Load as version '+(g.version+1)}</button></div>
    </Dialog>);
}

// ---- new / edit / propose / suggest a change ----
const tbParseList = (s, key)=>s.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{ const [a,...b] = x.split(' — '); return {t:a.trim(), [key]:b.join(' — ').trim()}; });
const tbListText = (l, key)=>(l||[]).map(a=>a.t+(a[key]?' — '+a[key]:'')).join('\n');
function TbTermForm({mode, term, glossary, manager, onClose, onDone, flash, ctx, caseId, initial}){
  const edit = mode==='edit' || mode==='suggest', request = mode==='propose' || mode==='suggest';
  const gl = tbGlossLoad().filter(x=>x.kind!=='supplied' && !x.archived);
  // where it can go: owners add to glossaries they own; anyone proposes to the library, their own office and matter glossaries
  const dests = (mode==='new' ? gl.filter(x=>tbOwns(x, manager)) : gl.filter(x=>x.kind!=='office' || x.office===tbOffice(LE_ME)))
    .sort((a,b)=>TB_GKIND[a.kind].rank-TB_GKIND[b.kind].rank);
  const defDest = (glossary && dests.some(d=>d.id===glossary) && glossary) || (caseId && (dests.find(x=>x.kind==='matter' && x.caseId===caseId)||{}).id) || (dests[0]||{}).id;
  const [v,setV] = React.useState(()=>term ? {...term, alsoText:tbListText(term.also,'when'), avoidText:tbListText(term.avoid,'why'), seenText:(term.seen||[]).join(', '), why:'', overrideWhy:term.overrideWhy||''}
    : {glossary:defDest, lang:'Spanish', type:'Term', src:'', tgt:'', note:'', domain:'General', keep:false, alsoText:'', avoidText:'', seenText:'', why:'', overrideWhy:'', ...(initial||{})});
  const set = p=>setV(x=>({...x, ...p}));
  const dg = tbG(v.glossary);
  const same = v.src.trim() ? tbLoad().filter(t=>t.status==='approved' && t.lang===v.lang && t.src.toLowerCase()===v.src.trim().toLowerCase() && t.id!==(term&&term.id)) : [];
  const dup = !edit && same.some(t=>t.glossary===v.glossary);
  // overriding a supplied glossary on this matter needs a reason (D-134)
  const final = (v.keep ? v.src : v.tgt).trim();
  const overSupplied = dg && dg.kind==='matter' ? same.filter(t=>{ const og = tbG(t.glossary); return og && og.kind==='supplied' && (og.matters||[]).includes(dg.caseId) && t.tgt!==final; }) : [];
  const needWhy = overSupplied.length>0 && !(v.overrideWhy||'').trim();
  const ok = !!dests.length && v.glossary && v.src.trim() && final && !dup && !needWhy && (mode!=='suggest' || v.why.trim());
  function save(){
    const data = {glossary:v.glossary, lang:v.lang, type:v.type, src:v.src.trim(), tgt:final, note:v.note.trim(), domain:v.domain, keep:v.type==='Name' && v.keep,
      also:tbParseList(v.alsoText,'when'), avoid:tbParseList(v.avoidText,'why'), seen:v.seenText.split(',').map(x=>x.trim()).filter(Boolean), overrideWhy:(v.overrideWhy||'').trim()};
    if(mode==='new'){ const t = tbAdd(data, {what:'Added', why:data.overrideWhy?'Override: '+data.overrideWhy:''}); flash && flash('Added “'+t.src+'” to '+tbGName(t.glossary)+'.'); onDone(t); }
    else if(mode==='edit'){ tbUpdate(term.id, data, {what:'Changed', why:v.why.trim()}); flash && flash('Saved. The change is in the history.'); onDone({...term, ...data}); }
    else if(mode==='propose'){ leTReqAdd({kind:'new', ...data, ctx:ctx||''}); flash && flash('Sent to the owners of '+tbGName(data.glossary)+'. You can use it once it’s approved.'); onDone(null); }
    else { leTReqAdd({kind:'edit', glossary:term.glossary, termId:term.id, lang:term.lang, src:term.src, change:data, note:v.why.trim()}); flash && flash('Change sent for approval.'); onDone(term); }
  }
  const title = {new:'New term', edit:'Edit term', propose:'Propose a term', suggest:'Suggest a change'}[mode];
  return (
    <Dialog onClose={onClose} size="md" labelledBy="tb-form-t" dirty={!!(v.src||v.tgt)}>
      <div className="dlg-head"><div><div id="tb-form-t" className="dlg-title">{title}</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>{request ? 'The glossary’s owners approve it before anyone, you included, can use it.' : 'Changes apply straight away and are logged in the term’s history.'}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="tb-form">
        {!dests.length ? <div className="tb-note tb-note--muted">You don’t own any glossary, so you can’t add terms directly. Propose one instead.</div> : <>
        <label className="tb-field"><span>Glossary</span>
          <ListSelect value={v.glossary} disabled={edit} label="Glossary" onChange={x=>set({glossary:x})} minWidth={300}
            options={dests.map(x=>({value:x.id, label:x.name, note:TB_GKIND[x.kind].hint.toLowerCase()}))}/></label>
        {dg && dg.kind==='library' && v.type==='Name' && v.domain==='People' && <div className="tb-small" style={{color:'var(--warning-foreground)'}}>A person’s name usually belongs in the matter glossary. Use the shared library only for a standard transliteration.</div>}
        <div className="tb-form__row">
          <label className="tb-field"><span>Language</span>
            <ListSelect value={v.lang} disabled={edit} label="Language" onChange={x=>set({lang:x})} options={TB_LANGS.map(l=>({value:l, label:l+' → English'}))} minWidth={220}/></label>
          <div className="tb-field"><span>Type</span>
            <SegControl size="sm" fill label="Type" value={v.type} onChange={x=>set({type:x})} options={[['Term','Term'],['Name','Name']]}/></div>
        </div>
        <label className="tb-field"><span>{v.type==='Name'?'Name as written in the original':v.lang+' term'}</span>
          <input className="tr-input" disabled={edit} dir={TB_RTL[v.lang]?'rtl':'ltr'} value={v.src} onChange={e=>set({src:e.target.value})}/></label>
        {v.type==='Name' && <label className="tb-check"><input type="checkbox" checked={v.keep} onChange={e=>set({keep:e.target.checked})}/>Keep as is (don’t translate, e.g. a registered company name)</label>}
        {!v.keep && <label className="tb-field"><span>{v.type==='Name'?'Approved English spelling':'Approved English'}</span>
          <input className="tr-input" value={v.tgt} onChange={e=>set({tgt:e.target.value})}/></label>}
        {dup && <div className="tb-small" style={{color:'var(--warning-foreground)'}}>This term is already in {tbGName(v.glossary)}.</div>}
        {!dup && same.length>0 && <div className="tb-other-note">{same.map(t=><div key={t.id}><b>{t.tgt}</b> <span className="muted">in {tbGName(t.glossary)}</span></div>)}
          <div className="tb-small muted">Already in other glossaries. Translators see every answer; this matter’s comes first.</div></div>}
        {overSupplied.length>0 && <label className="tb-field"><span>Why this matter differs from {overSupplied.map(t=>tbGName(t.glossary)).join(', ')} (required)</span>
          <input className="tr-input" value={v.overrideWhy} onChange={e=>set({overrideWhy:e.target.value})} placeholder="Translators and reviewers see this"/></label>}
        <div className="tb-form__row">
          <label className="tb-field"><span>Domain</span>
            <ListSelect value={v.domain} label="Domain" onChange={x=>set({domain:x})} options={TB_DOMAINS.map(d=>({value:d, label:d}))} minWidth={200}/></label>
          <label className="tb-field"><span>Note for translators (optional)</span>
            <input className="tr-input" value={v.note} onChange={e=>set({note:e.target.value})} placeholder="When to use it"/></label>
        </div>
        <label className="tb-field"><span>Also acceptable (optional)</span>
          <textarea className="tr-input tr-input--area" rows={2} value={v.alsoText} onChange={e=>set({alsoText:e.target.value})} placeholder={'One per line: translation — when to use it'}/></label>
        <label className="tb-field"><span>Don’t use (optional)</span>
          <textarea className="tr-input tr-input--area" rows={2} value={v.avoidText} onChange={e=>set({avoidText:e.target.value})} placeholder={'One per line: translation — why not'}/></label>
        {v.type==='Name' && <label className="tb-field"><span>Spellings seen in files (optional)</span>
          <input className="tr-input" value={v.seenText} onChange={e=>set({seenText:e.target.value})} placeholder="Comma-separated, e.g. Mohammed, Mohamed"/></label>}
        {edit && <label className="tb-field"><span>{mode==='suggest'?'Why change it':'Reason for the change (optional)'}</span>
          <input className="tr-input" value={v.why} onChange={e=>set({why:e.target.value})}/></label>}
        </>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!ok} onClick={save}><Icon name={request?'send':'check'} size={15}/>{request?'Send for approval':mode==='new'?'Add term':'Save'}</button></div>
    </Dialog>);
}

function TbRetire({term, manager, onClose, flash}){
  const [why,setWhy] = React.useState('');
  const own = tbOwns(tbG(term.glossary), manager);
  function go(){ if(own){ tbUpdate(term.id, {status:'retired', retired:why.trim()}, {what:'Retired', why:why.trim()}); flash && flash('Retired. Translators no longer see it.'); }
    else { leTReqAdd({kind:'retire', glossary:term.glossary, termId:term.id, lang:term.lang, src:term.src, why:why.trim()}); flash && flash('Sent for approval.'); }
    onClose(); }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="tb-ret">
      <div className="dlg-head"><div><div id="tb-ret" className="dlg-title">{own?'Retire':'Suggest retiring'} “{term.src}”?</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Retired terms stay in the history but translators stop seeing them. {own?'You can’t undo this here; add the term again if needed.':'The glossary’s owners decide.'}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="tb-form"><label className="tb-field"><span>Why</span><input className="tr-input" autoFocus value={why} onChange={e=>setWhy(e.target.value)}/></label></div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!why.trim()} onClick={go}>{own?'Retire':'Send for approval'}</button></div>
    </Dialog>);
}

// ---- import: a supplied glossary (kept as supplied), or rows for one of our glossaries (they become requests) ----
const TB_IMPORT_ROWS = [['sociedad de responsabilidad limitada','limited liability company','Same as S.L.'],['cuenta corriente','current account',''],['apoderado','authorised representative','Not “attorney”.'],['Chipre','Cyprus','']];
function TbImport({onClose, onDone, flash, manager}){
  const [file,setFile] = React.useState(null);
  const [as,setAs] = React.useState('supplied');
  const [lang,setLang] = React.useState('Spanish');
  const [name,setName] = React.useState('');
  const [supplier,setSupplier] = React.useState('');
  const [matters,setMatters] = React.useState(['22-1187']);
  const own = tbGlossLoad().filter(g=>g.kind!=='supplied' && !g.archived && tbOwns(g, manager));
  const [dest,setDest] = React.useState((own.find(g=>g.kind==='matter')||own[0]||{}).id);
  const have = r=>as!=='supplied' && tbLoad().some(t=>t.status==='approved' && t.glossary===dest && t.lang===lang && t.src.toLowerCase()===r[0].toLowerCase());
  const rows = TB_IMPORT_ROWS.filter(r=>!have(r));
  const ok = file && rows.length && (as==='supplied' ? name.trim() && supplier.trim() && matters.length : dest);
  function go(){ const now = Date.now();
    if(as==='supplied'){ const id = 'g-s-'+now.toString(36);
      tbGlossSave([...tbGlossLoad(), {id, kind:'supplied', name:name.trim(), supplier:supplier.trim(), file, version:1, versions:[{v:1, at:now, by:LE_ME, file, note:'First list', terms:rows.map(r=>({lang, src:r[0], tgt:r[1], note:r[2], type:'Term'}))}], matters, owners:[LE_ME], desc:'Supplied by '+supplier.trim()+'.', at:now}]);
      tbSave([...rows.map((r,i)=>({id:'t-i'+now.toString(36)+i, glossary:id, lang, src:r[0], tgt:r[1], note:r[2], type:'Term', domain:'General', also:[], avoid:[], seen:[], keep:false, status:'approved', stats:{ins:0, miss:0},
        history:[{at:now, by:LE_ME, what:'Imported', why:'Version 1 · '+file}]})), ...tbLoad()]);
      flash && flash(name.trim()+' added with '+rows.length+' terms, attached to '+matters.join(', ')+'.'); onDone('glossary', id); }
    else { leTReqSave([...rows.map((r,i)=>({id:'tqi'+now+i, kind:'new', glossary:dest, type:'Term', lang, src:r[0], tgt:r[1], note:r[2], domain:'General', by:'import', importBy:LE_ME, importFile:file, at:now, status:'pending'})), ...leTReqLoad()]);
      flash && flash(rows.length+' terms added to Requests. Review them one by one.'); onDone('requests'); }
  }
  return (
    <Dialog onClose={onClose} size="md" labelledBy="tb-imp">
      <div className="dlg-head"><div><div id="tb-imp" className="dlg-title">Import a glossary</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>A spreadsheet with the original in the first column and the English in the second.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="tb-form">
        {!file ? <button className="tb-drop" onClick={()=>setFile('Helios_board_terms.xlsx')}><Icon name="upload" size={20}/><b>Choose a file</b><span className="muted">.xlsx or .csv · demo: picks a sample</span></button>
          : <>
            <div className="tb-field"><span>What is it?</span>
              <SegControl size="sm" fill label="What is it" value={as} onChange={setAs} options={[['supplied','A list from outside'],['ours','Terms for our glossary']]}/>
              <span className="tb-small muted">{as==='supplied' ? 'Becomes a glossary from outside, kept exactly as received and attached to matters. To use something else on a matter, add the term to its matter glossary.' : 'Each row becomes a request, so every term is checked before translators see it.'}</span></div>
            {as==='supplied' ? <>
              <div className="tb-form__row">
                <label className="tb-field"><span>Name</span><input className="tr-input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Helios board terms"/></label>
                <label className="tb-field"><span>Supplied by</span><input className="tr-input" value={supplier} onChange={e=>setSupplier(e.target.value)} placeholder="e.g. Client · Helios Holdings"/></label>
              </div>
              <div className="tb-field"><span>Attach to matters</span>
                <div className="tb-checks">{Object.keys(TB_MATTERS).map(m=><label key={m} className="tb-check"><input type="checkbox" checked={matters.includes(m)} onChange={e=>setMatters(e.target.checked?[...matters,m]:matters.filter(x=>x!==m))}/>{TB_MATTERS[m]} · {m}</label>)}</div></div>
            </> : own.length ? <label className="tb-field"><span>Glossary</span>
              <ListSelect value={dest} label="Glossary" onChange={setDest} options={own.map(g=>({value:g.id, label:g.name}))} minWidth={260}/></label>
              : <div className="tb-note tb-note--muted">You don’t own any glossary to import into.</div>}
            <label className="tb-field"><span>Language of the first column</span>
              <ListSelect value={lang} label="Language" onChange={setLang} options={TB_LANGS.map(l=>({value:l, label:l}))} minWidth={200}/></label>
            <div className="tb-small muted">{file} · {TB_IMPORT_ROWS.length} rows</div>
            <table className="tbl tb-imp"><thead><tr><th>{lang}</th><th>English</th><th>Note</th><th></th></tr></thead>
              <tbody>{TB_IMPORT_ROWS.map(r=><tr key={r[0]} className={have(r)?'is-dim':''}><td>{r[0]}</td><td>{r[1]}</td><td className="muted">{r[2]}</td><td className="muted">{have(r)?'Already there: skipped':''}</td></tr>)}</tbody></table>
          </>}
      </div>
      <div className="dlg-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!ok} onClick={go}>{as==='supplied' ? 'Add glossary' : 'Send '+rows.length+' to Requests'}</button></div>
    </Dialog>);
}

// ---- Requests: one queue, each request routed to its glossary's owners ----
function TbRequests({reqs, terms, manager, flash, onOpenTerm}){
  const [view,setView] = React.useState('pending');
  const [peek,setPeek] = React.useState(null);   // a term shown in a side panel, so you stay in Requests (D-140)
  const [edit,setEdit] = React.useState(null);
  const [rej,setRej] = React.useState(null);
  const pool = manager ? reqs.filter(r=>tbCanDecide(r, manager) || r.by===LE_ME || r.decidedBy===LE_ME) : reqs.filter(r=>r.by===LE_ME);
  // To approve = what's waiting on you (matches the tab count); Yours = what you sent; Decided = done (D-140)
  const inView = (r,v)=>v==='pending' ? r.status==='pending' && tbCanDecide(r, manager) : v==='mine' ? r.status==='pending' && r.by===LE_ME : r.status!=='pending';
  const v0 = manager ? view : (view==='pending' ? 'mine' : view);
  const rows = pool.filter(r=>inView(r, v0)).sort((a,b)=>v0==='done' ? (b.decidedAt||0)-(a.decidedAt||0) : a.at-b.at);
  function approve(r){ const e = edit && edit.id===r.id ? edit : null;
    leTReqDecide(r.id, {status:'approved', ...(e ? {tgt:e.tgt.trim(), note:e.note.trim(), edited:true} : {})}); setEdit(null);
    flash && flash(r.kind==='retire' ? 'Retired “'+r.src+'”.' : r.kind==='edit' ? 'Change applied to “'+r.src+'”.' : 'Approved “'+r.src+'” in '+tbGName(r.glossary)+'.'); }
  function reject(r){ leTReqDecide(r.id, {status:'rejected', reason:rej.reason.trim()}); setRej(null); flash && flash('Not approved. The reason goes back to them.'); }
  return (
    <div className="page" style={{paddingTop:'var(--space-5)',maxWidth:960}}>
      <div className="tb-bar" style={{justifyContent:'space-between'}}>
        <div className="muted" style={{fontSize:'var(--text-sm)',flex:'1 1 320px'}}>{manager ? 'Requests for the glossaries you approve, and your own. Nothing reaches translators until an owner approves it.' : 'Terms you’ve proposed and changes you’ve suggested.'}</div>
        <SegControl size="sm" label="Show" value={v0} onChange={setView} options={[...(manager?[['pending','To approve',null,pool.filter(r=>inView(r,'pending')).length]]:[]),['mine','Yours',null,pool.filter(r=>inView(r,'mine')).length],['done','Decided',null,pool.filter(r=>inView(r,'done')).length]]}/>
      </div>
      {rows.length===0 && <div className="card"><EmptyState size="sm" icon="termbase" title={v0==='pending'?'Nothing waiting for you.':v0==='mine'?'You haven’t sent any requests.':'Nothing decided yet.'}/></div>}
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {rows.map(r=>{ const own = r.by===LE_ME, can = tbCanDecide(r, manager), ed = edit && edit.id===r.id, rj = rej && rej.id===r.id, rtl = TB_RTL[r.lang];
          const cur = r.termId && terms.find(t=>t.id===r.termId); const gg = tbG(r.glossary);
          return (
          <div key={r.id} className="card le-treq">
            <div className="le-treq__kind"><span className="attr attr--sm">{TB_KIND[r.kind||'new']}{r.type==='Name'?' · Name':''}</span>
              <span className="attr attr--sm">{r.lang} → English</span>
              {gg && <span className="attr attr--sm"><Icon name={TB_GKIND[gg.kind].icon} size={12}/> {gg.name}</span>}
              {r.status!=='pending' && <LeTReqStatus r={r}/>}</div>
            <div className="le-treq__term"><b dir={rtl?'rtl':'ltr'}>{r.src}</b>
              {r.kind==='new' && <><span className="muted">→</span>{ed ? <input aria-label="English" className="tr-input" style={{height:32,maxWidth:280}} value={edit.tgt} onChange={e=>setEdit({...edit, tgt:e.target.value})}/> : <span>{r.keep?r.src+' (keep as is)':r.tgt}</span>}</>}
              {cur && <button className="linkish tb-open" onClick={()=>setPeek(cur)}>View term</button>}</div>
            {r.kind==='edit' && cur && <div className="tb-diff">
              {r.change.tgt && r.change.tgt!==cur.tgt && <div><span className="muted">Translation</span> <s>{cur.tgt}</s> → <b>{r.change.tgt}</b></div>}
              {r.change.also && <div><span className="muted">Also acceptable</span> {r.change.also.map(a=>a.t).filter(x=>!cur.also.some(c=>c.t===x)).map(x=><b key={x}> + {x}</b>)}</div>}
              {r.change.seen && <div><span className="muted">Spellings seen</span> {r.change.seen.filter(x=>!(cur.seen||[]).includes(x)).map(x=><b key={x}> + {x}</b>)}</div>}
            </div>}
            {r.kind==='retire' && <div className="le-treq__note">{tbWho(r.by).split(' ')[0]} asks to retire this term{cur?' (“'+cur.tgt+'”)':''}. If you approve, translators stop seeing it; it stays in the history. Reason: {r.why}</div>}
            {r.kind==='edit' && <div className="le-treq__note">{tbWho(r.by).split(' ')[0]} asks to change this term. If you approve, the change applies straight away.</div>}
            {r.kind!=='retire' && (ed ? <input aria-label="Note" className="tr-input" style={{height:32,marginTop:'var(--space-2)'}} placeholder="Note for translators (optional)" value={edit.note} onChange={e=>setEdit({...edit, note:e.target.value})}/>
              : r.note && <div className="le-treq__note">{r.note}</div>)}
            {r.promoted && <div className="le-treq__note">Promoted from a matter glossary that was archived. Check it reads as general vocabulary.</div>}
            {r.overrideWhy && <div className="le-treq__note"><b>Differs from a list from outside:</b> {r.overrideWhy}</div>}
            {r.ctx && <div className="le-treq__ctx" dir={rtl?'rtl':'ltr'}><TbMark text={r.ctx} term={r.src}/></div>}
            <div className="le-treq__by">{r.by==='import' ? <><Icon name="upload" size={14}/>Imported from {r.importFile} by {tbWho(r.importBy)}</> : <><LeAvatar id={r.by} size={18}/>{tbWho(r.by)}{r.reqId?' · '+r.reqId:''}</>} · {tbAgo(r.at)}
              {r.status!=='pending' && <> · {r.status==='approved'?'approved':'not approved'} by {tbWho(r.decidedBy)}{r.edited?' (edited)':''}</>}</div>
            {r.reason && <div className="le-treq__note">“{r.reason}”</div>}
            {r.status==='pending' && !can && <div className="le-treq__act"><span className="muted" style={{fontSize:'var(--text-xs)',marginRight:'auto'}}>
              {own ? 'Waiting for '+(gg?gg.owners.filter(x=>x!==LE_ME).map(x=>tbWho(x).split(' ')[0]).join(' or '):'an owner')+'. You can’t approve your own request.' : 'Waiting for the owners of '+(gg?gg.name:'this glossary')+'.'}</span></div>}
            {r.status==='pending' && can && (rj
              ? <div className="le-treq__act"><label className="sr-only" htmlFor={'rej-'+r.id}>Reason</label>
                  <input id={'rej-'+r.id} autoFocus className="tr-input" style={{height:32,flex:'1 1 240px'}} placeholder="Tell them why (required)" value={rej.reason} onChange={e=>setRej({...rej, reason:e.target.value})}/>
                  <button className="btn btn-ghost" onClick={()=>setRej(null)}>Cancel</button>
                  <button className="btn btn-secondary" disabled={!rej.reason.trim()} onClick={()=>reject(r)}>Don’t approve</button></div>
              : <div className="le-treq__act">
                  {r.kind==='new' && (ed ? <button className="btn btn-ghost" onClick={()=>setEdit(null)}>Cancel edit</button>
                    : <button className="btn btn-ghost" onClick={()=>setEdit({id:r.id, tgt:r.tgt, note:r.note||''})}><Icon name="pen" size={14}/>Edit</button>)}
                  <button className="btn btn-secondary" onClick={()=>setRej({id:r.id, reason:''})}>Don’t approve</button>
                  <button className="btn btn-primary" disabled={ed && !edit.tgt.trim()} onClick={()=>approve(r)}><Icon name="check" size={14}/>{ed?'Approve with edits':'Approve'}</button>
                </div>)}
          </div>); })}
      </div>
      {peek && (()=>{ const gg = tbG(peek.glossary); const t = tbLoad().find(x=>x.id===peek.id) || peek;
        return <Dialog onClose={()=>setPeek(null)} side="right" size="md" labelledBy="tb-peek">
          <div className="dlg-head"><div><div id="tb-peek" className="dlg-title">Term as it is now</div>
            <div className="muted" style={{fontSize:'var(--text-sm)'}}>In {gg?gg.name:'its glossary'}. Decide the request when you’re done.</div></div>
            <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={()=>setPeek(null)}><Icon name="x" size={17}/></button></div>
          <div className="tb-peek"><TbDetail term={t} g={gg} reqs={reqs} manager={manager} own={false} peek onEdit={()=>{}} onRetire={()=>{}} onClose={()=>setPeek(null)}/></div>
          <div className="dlg-foot"><button className="btn btn-ghost" onClick={()=>setPeek(null)}>Close</button>
            <button className="btn btn-secondary" onClick={()=>{ setPeek(null); onOpenTerm(t); }}>Open in glossary</button></div>
        </Dialog>; })()}
    </div>);
}

Object.assign(window, { tbEnsureMatter, TB_KIND, TB_RTL, TB_GKIND, TB_MATTERS, tbWho, tbG, tbGName, tbGlossFor, tbCanDecide, TermbaseWorkspace, TbTermForm, leTermsFor, useTb, tbLoad, tbStat, useTermReqs, leTReqAdd, leTReqDecide, LeTReqStatus });
