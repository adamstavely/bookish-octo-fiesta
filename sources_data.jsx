// sources_data.jsx — the sources that AI answers and the Graph view cite (D-170, D-171).
// One record per source: what it is, one takeaway, the passages used, and what was found in it. Demo text.
// quotes = passages an answer can cite; each is also part of `full`, so the reader can highlight it.
// ds = a dataset (its records are counted live). restricted = you can see it exists, not what it says.

const AN_ICON = {email:'mail', pdf:'file', doc:'file', dataset:'database', travel:'airplane', track:'radar', audio:'audio', image:'image', video:'video', code:'code', other:'file'};
const AN_KIND = {email:'Email', pdf:'PDF', doc:'Document', dataset:'Dataset', travel:'Travel records', track:'Tracks', audio:'Audio', image:'Image', video:'Video', code:'Code', other:'File'};
const SD_CY_NUM = '+357 96 555 018';

const AN_DOCS = {
  wire:{kind:'email', title:'Lyon_office_wire_instructions_FINAL.eml', short:'Wire email', date:'14 May 2026, 22:51', by:'M. Delacroix', from:'Emails · EV-2309', tags:['Machine translation','French'],
    take:'Delacroix told Meridian’s accounts team to pay €240,000 to the Limassol account the next morning, and to skip the second signature.',
    sum:'An email from Marcus Delacroix to Meridian’s accounts team in Lyon, sent late on 14 May. It asks for €240,000 to go to the Limassol account ending 4471 first thing the next day. It says the usual second signature isn’t needed because R. Hale at Helios has agreed, and that any call from the bank should come to Delacroix directly.',
    quotes:['Please pay the Q2 consulting retainer, €240,000, to the Limassol account ending 4471 first thing tomorrow.','Do not hold the payment for the usual second signature; I have cleared it with R. Hale at Helios.','If the bank calls about the amount, send them to me directly and not to the Geneva office.'],
    full:['Good evening,','Please pay the Q2 consulting retainer, €240,000, to the Limassol account ending 4471 first thing tomorrow. The reference should read “Consulting retainer Q2”. The account details have not changed since March.','Do not hold the payment for the usual second signature; I have cleared it with R. Hale at Helios. I will sign the paperwork when I am in.','If the bank calls about the amount, send them to me directly and not to the Geneva office.','I am back in Lyon and will be at my desk from eight.','M. Delacroix'],
    people:['M. Delacroix','R. Hale'], orgs:['Helios'], amounts:['€240,000'], dates:['14 May','15 May'], q:'Lyon_office_wire_instructions_FINAL'},
  retainer:{kind:'pdf', title:'Meridian retainer agreement (signed).pdf', short:'Retainer agreement', date:'2 Mar 2026', by:'Meridian Logistics', from:'Legal', tags:['Signed'],
    take:'Delacroix signed the retainer for Meridian. It pays the Limassol account but lists no work to be delivered.',
    sum:'A consulting agreement between Meridian Logistics and the holder of the Limassol account ending 4471. Payments go out on written instruction from Meridian’s finance director. The services are described in one line, and nothing is listed as a deliverable.',
    quotes:['Payment is made on written instruction from the finance director of Meridian Logistics SARL.','Signed for Meridian Logistics SARL by Marcus A. Delacroix, finance director.','The services consist of market introductions in Cyprus and the Gulf.'],
    full:['Consulting retainer agreement between Meridian Logistics SARL, Lyon, and the holder of the account ending 4471, Limassol.','1. Services. The services consist of market introductions in Cyprus and the Gulf. No reports or other deliverables are required.','2. Payment. Payment is made on written instruction from the finance director of Meridian Logistics SARL. Amounts are agreed quarter by quarter.','3. Term. Twelve months from 2 March 2026.','Signed for Meridian Logistics SARL by Marcus A. Delacroix, finance director.'],
    people:['Marcus A. Delacroix'], orgs:['Meridian Logistics SARL'], amounts:[], dates:['2 March 2026'], q:'Meridian'},
  registry:{kind:'pdf', title:'Kyrenia company register extract.pdf', short:'Company register', date:'18 Apr 2026', by:'Cyprus companies registry', from:'Legal', tags:['Public record'],
    take:'Kyrenia Marine and A. Kyriakou share a registered address. The extract doesn’t list the company’s shareholders.',
    sum:'An extract from the Cyprus companies registry for Kyrenia Marine Ltd. It gives the registered address, which A. Kyriakou also uses for correspondence, and records the yacht KYRENIA STAR and a sister company that operates the aircraft 9H-VJX. Shareholders are not listed.',
    quotes:['The registered address is also the correspondence address of A. Kyriakou.','The company owns the motor yacht KYRENIA STAR.','A sister company, Kyrenia Air Charter, operates the aircraft 9H-VJX.'],
    full:['Kyrenia Marine Ltd. Registration HE 401227. Limassol.','The registered address is also the correspondence address of A. Kyriakou.','Assets. The company owns the motor yacht KYRENIA STAR. A sister company, Kyrenia Air Charter, operates the aircraft 9H-VJX.','Shareholders are not listed in this extract. A full search must be requested separately.'],
    people:['A. Kyriakou'], orgs:['Kyrenia Marine Ltd','Kyrenia Air Charter'], amounts:[], dates:[], q:'Kyrenia'},
  board:{kind:'doc', title:'Helios board minutes — May.docx', short:'Board minutes', date:'16 May 2026', by:'Helios Holdings', from:'Legal · EV-2276', tags:[],
    take:'The day after the transfer, the Helios board approved its freight budget. The minutes don’t mention Meridian or a retainer.',
    sum:'Minutes of the Helios board meeting on 16 May. The board approves the second-quarter freight budget. Neither Meridian nor a consulting retainer appears anywhere in the minutes.',
    quotes:['The board approved the Q2 freight budget as presented by R. Hale.'],
    full:['Minutes of the board meeting of Helios Holdings Ltd, 16 May 2026.','Present: the directors and R. Hale, chief financial officer.','The board approved the Q2 freight budget as presented by R. Hale. No other payments were put to the board.','The next meeting is set for June.'],
    people:['R. Hale'], orgs:['Helios Holdings Ltd'], amounts:[], dates:['16 May 2026'], q:'Helios board minutes'},
  bank:{kind:'dataset', ds:'ds-meridian-bank', short:'Bank export', by:'Banque Rhône-Alpes', take:'Every payment Meridian sent or received from January to June, with who it went to and the reference.',
    rows:()=>SD_TX.filter(t=>t.cp==='Limassol acct ••4471'), quotes:['15 May, 09:12 · €240,000 to Limassol acct ••4471 · “Consulting retainer Q2”'], orgs:['Meridian Logistics SARL'], q:'Limassol'},
  helios:{kind:'dataset', ds:'ds-helios-wires', short:'Helios wires', by:'Helios Holdings', take:'Helios’s own list of what it sent to Meridian. It was handed over voluntarily, so it may not be complete.',
    rows:()=>SD_TX.filter(t=>t.ds==='ds-helios-wires'), quotes:['60 wires from Helios to Meridian, January to June'], orgs:['Helios Holdings Ltd','Meridian Logistics SARL'], q:'Helios'},
  may:{kind:'dataset', ds:'ds-car-may', short:'Carrier, May', by:'Carrier A', take:'Who Delacroix’s number called and was called by in May, with times and lengths. It doesn’t include what was said.',
    rows:()=>SD_CALLS.filter(c=>c.ds==='ds-car-may'&&c.other===SD_CY_NUM), quotes:['14 May, 23:12 and 23:29 · Delacroix’s number and +357 96 555 018','15 May, 01:13 and 08:27 · Delacroix’s number and +357 96 555 018'], people:['Marcus A. Delacroix'], q:'+44 7700 900123'},
  jun:{kind:'dataset', ds:'ds-car-jun', short:'Carrier, June', by:'Carrier A', take:'The same call records for June.',
    rows:()=>SD_CALLS.filter(c=>c.ds==='ds-car-jun'&&c.other===SD_CY_NUM), quotes:['The late-night calls with +357 96 555 018 continue through June'], people:['Marcus A. Delacroix'], q:'+44 7700 900123'},
  ev:{kind:'dataset', ds:'ds-ev2041', short:'Handset log', by:'Device extraction', take:'The call log taken from Delacroix’s own phone. It backs up the carrier’s records.',
    rows:()=>SD_CALLS.filter(c=>c.ds==='ds-ev2041'), quotes:['+357 96 555 018 appears in the handset log with no contact name saved','14 May, 22:38 · voice call with +357 96 555 018'], people:['Marcus A. Delacroix'], q:'+44 7700 900123'},
  travel:{kind:'travel', title:'Airline and border records, May', short:'Travel records', date:'2 – 14 May 2026', by:'Airlines and border police', from:'Travel records', tags:['4 datasets'],
    take:'Delacroix was in Cyprus from 11 to 13 May and left the evening before the payment email was sent.',
    sum:'Flights, border crossings, hotels and car hire matched to Delacroix’s passport. They place him in Geneva on 2–3 May and in Limassol from 11 to 13 May. Richard Hale is on the same outbound flights and stays at the same hotels, booked separately.',
    quotes:['11 May, 13:05 · Larnaca Airport, entry · passport FR 19FV40213','13 May, 18:20 · Larnaca Airport, exit · passport FR 19FV40213','HALE/RICHARD MR · same flight, A3 611 via Athens · seat 14C'],
    full:['2 May, 07:10 · Lyon to Geneva, EZY1386 · DELACROIX/MARCUS MR · seat 3A','11 May, 06:50 · Lyon to Larnaca via Athens · DELACROIX/MARCUS MR · seat 14A','HALE/RICHARD MR · same flight, A3 611 via Athens · seat 14C','11 May, 13:05 · Larnaca Airport, entry · passport FR 19FV40213','13 May, 18:20 · Larnaca Airport, exit · passport FR 19FV40213','13 May, 19:15 · Larnaca to Lyon via Athens · DELACROIX/MARCUS MR · seat 14A'],
    people:['DELACROIX/MARCUS MR','HALE/RICHARD MR'], orgs:[], amounts:[], dates:['11 May','13 May'], q:'Delacroix'},
  car:{kind:'travel', title:'Car hire, Limassol, 11–13 May', short:'Car hire', date:'11 May 2026', by:'Europcar', from:'Travel records', tags:['Match not confirmed'],
    take:'A car hired in the name “Delacroix M” was paid for with a card in A. Kyriakou’s name.',
    sum:'A car hire record from Limassol for the dates Delacroix was in Cyprus. The driver is recorded as “DELACROIX M” with a French licence. The card used to pay is in the name A. KYRIAKOU. The licence number is cut off, so the match to Delacroix isn’t confirmed.',
    quotes:['Paid by card in the name A. KYRIAKOU'], full:['Driver: DELACROIX M. Licence FR 0712…','Vehicle: Toyota Corolla, KXM 551.','Collected 11 May, 14:00. Returned 13 May, 16:00. Limassol.','Paid by card in the name A. KYRIAKOU'],
    people:['A. KYRIAKOU','DELACROIX M'], orgs:[], amounts:[], dates:['11 May','13 May'], q:'Kyriakou'},
  ais:{kind:'track', title:'KYRENIA STAR — ship tracking, 14–15 May', short:'Ship tracking', date:'14 – 15 May 2026', by:'AIS receivers', from:'Tracks', tags:['Gap in signal'],
    take:'The yacht stopped sending its position off Limassol for 6 hours 10 minutes on the night before the transfer.',
    sum:'Position reports from the yacht KYRENIA STAR. The signal stops off Limassol on the night of 14–15 May and starts again 6 hours 10 minutes later. Coverage in the area was good that night.',
    quotes:['No position reports for 6 h 10 min, 14–15 May, in an area with good coverage'], full:['KYRENIA STAR. Motor yacht. Owner recorded as Kyrenia Marine Ltd.','No position reports for 6 h 10 min, 14–15 May, in an area with good coverage','A gap can be a fault as well as a choice. Nothing here shows which.'],
    people:[], orgs:['Kyrenia Marine Ltd'], amounts:[], dates:['14–15 May'], q:'KYRENIA STAR'},
  adsb:{kind:'track', title:'9H-VJX — flight tracking, 4 June', short:'Flight tracking', date:'4 Jun 2026', by:'ADS-B receivers', from:'Tracks', tags:[],
    take:'The jet left Geneva at 07:20 on 4 June, 39 minutes after Delacroix passed the airport’s passport gate.',
    sum:'The track of the aircraft 9H-VJX from Geneva to Larnaca on 4 June. Delacroix’s passport was read at a Geneva departure gate 39 minutes before take-off. No passenger list is held, so this doesn’t show he was on board.',
    quotes:['Departed Geneva 07:20, landed Larnaca 11:05'], full:['9H-VJX. Operator: Kyrenia Air Charter.','Departed Geneva 07:20, landed Larnaca 11:05','No passenger or crew list is held for this flight.'],
    people:[], orgs:['Kyrenia Air Charter'], amounts:[], dates:['4 June'], q:'9H-VJX'},
  form:{kind:'pdf', title:'Restricted item · FI-3', short:'Restricted item', restricted:'FI-3', cat:'Bank record', owner:'Financial intelligence', take:'A bank record that may name the holder of the Limassol account.'},
  partner:{kind:'other', title:'Restricted item · PA-7', short:'Restricted item', restricted:'PA-7', cat:'Partner agency material', owner:'Liaison office', take:'Partner agency material that may be about payments out of the Limassol account.'},
};

// search results as sources, so answers about ordinary files cite the same way: 'f5' is result 5
const AN_FILE_KIND = {documents:'pdf', emails:'email', videos:'video', images:'image', audio:'audio', code:'code'};
const AN_FILE_SHORT = {1:'Q3 report',2:'Q4 video',3:'FY2025 budget',4:'2022 Q4 report',5:'Q3 close email',6:'Strategy deck',7:'Export script',8:'Q3 infographic',9:'Investor call',10:'Lyon transfer email',11:'Helios contract'};
const AN_FIXED = new Set();   // sources that failed to read, then worked on Try again
function anDoc(id){
  if(AN_DOCS[id]){ const d = AN_DOCS[id]; if(!d.ds) return {id, ...d};
    const s = SD_DS[d.ds]; return {id, ...d, title:s.name, date:sdDsRange(s), from:s.source, tags:[s.total.toLocaleString()+' records'], issues:s.quality.issues, sum:d.take, full:null}; }
  const n = +String(id).slice(1), r = [...RESULTS, ...RX_EXTRA].find(x=>x.id===n), x = RXX_DATA[n]; if(!r) return null;
  const text = r.human||r.machine||r.snippet;
  return {id, file:n, kind:AN_FILE_KIND[r.type]||'other', title:r.title, short:AN_FILE_SHORT[n], date:r.time, by:PEOPLE[r.who].name, from:r.path.join(' › '), tags:r.lang ? [r.human?'Human translation':'Machine translation', r.lang] : [],
    take:x.take, sum:x.sum, quotes:[text.replace(/^…|…$/g,'')], at:x.src, people:x.people||[], orgs:[], amounts:x.amounts||[], dates:x.dates||[], fail:!!x.fail && !AN_FIXED.has(id), q:r.title};
}
// open a source where it lives: its records, or the file in Content Explorer
function anOpenSource(d){
  if(d.ds) sdOpenDataset(d.ds); else if(window.__runSearch) window.__runSearch(d.q||d.title);
}

Object.assign(window, { AN_DOCS, AN_ICON, AN_KIND, AN_FIXED, SD_CY_NUM, anDoc, anOpenSource });
