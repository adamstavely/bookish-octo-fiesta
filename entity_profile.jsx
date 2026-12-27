// entity_profile.jsx — full subject dossier + organization profile + router
// Consumes data + helpers from entities.jsx. Styled to the IMIN design system.

// ---------- full dossier data (Marcus Delacroix · SBJ-4471-K) ----------
const DOSSIERS = {
  'SBJ-4471-K': {
    priority: 'P1 · PRIORITY',
    summary: 'Dual-national operating under commercial cover (Meridian Logistics SARL); assessed as the financial conduit and coordinating broker across Operation Meridian. Travels under multiple identities and is linked to a Critical-risk logistics principal.',
    headerFacts: [
      {label:'Date of Birth', value:'19 Mar 1984 (42)'},
      {label:'Nationality', value:'FR / CA (dual)'},
      {label:'Last Known', value:'Lyon, France'},
      {label:'First Logged', value:'02 Feb 2024'},
      {label:'Handler', value:'Analyst J. Renner'},
    ],
    flags: [
      {label:'Suspected money laundering (FININT)', color:'var(--destructive-hover)', tint:'var(--destructive-subtle)'},
      {label:'Weapons-trafficking nexus', color:'var(--destructive-hover)', tint:'var(--destructive-subtle)'},
      {label:'Travels under multiple identities', color:'var(--warning-foreground)', tint:'var(--warning-subtle)'},
      {label:'Associate of Critical-risk subject (Sokolov)', color:'var(--destructive-hover)', tint:'var(--destructive-subtle)'},
    ],
    counts: [
      {label:'Known Locations', value:'4', tab:'locations'},
      {label:'Associates', value:'7', tab:'network'},
      {label:'Travel Events', value:'6', tab:'travel'},
      {label:'Comms Channels', value:'6', tab:'comms'},
    ],
    recentActivity: [
      {color:'var(--destructive)', title:'Re-entered France via Geneva (auto-flag)', dateLabel:'09 JUN 2026'},
      {color:'var(--brand-gold)', title:'Cash-purchased flight DXB → GVA', dateLabel:'04 JUN 2026'},
      {color:'var(--accent)', title:'Met facilitator Y. Demir, Istanbul (HUMINT)', dateLabel:'31 MAY 2026'},
    ],
    bioFields: [
      {label:'Full Name', value:'Marcus Antoine Delacroix', ...src('OSINT','A1')},
      {label:'Date of Birth', value:'19 March 1984 (42)', ...src('OSINT','A1')},
      {label:'Place of Birth', value:'Lyon, France', ...src('OSINT','A2')},
      {label:'Sex', value:'Male', ...src('OSINT','A1')},
      {label:'Nationality', value:'French / Canadian (dual)', ...src('OSINT','A1')},
      {label:'Cover Occupation', value:'Import/export consultant', ...src('HUMINT','B2')},
      {label:'Employer (cover)', value:'Meridian Logistics SARL', ...src('FININT','B1')},
      {label:'Languages', value:'FR (native), EN, RU, AR (basic)', ...src('HUMINT','C2')},
    ],
    physFields: [
      {label:'Height', value:'183 cm', ...src('FORENSIC','A2')},
      {label:'Weight', value:'81 kg', ...src('IMINT','C3')},
      {label:'Build', value:'Athletic', ...src('IMINT','B3')},
      {label:'Eyes', value:'Hazel', ...src('FORENSIC','A1')},
      {label:'Hair', value:'Dark brown, greying', ...src('IMINT','B2')},
      {label:'Distinguishing Marks', value:'Scar, left forearm; compass tattoo, R. shoulder', ...src('HUMINT','B2')},
    ],
    docs: [
      {label:'Passport · France', value:'19FR4471K', status:'Active', statusColor:'var(--success)', exhibit:'EVD-2270', scan:true, cover:'#1C3A5E'},
      {label:'Passport · Canada', value:'GA8842117', status:'Flagged', statusColor:'var(--brand-gold)', exhibit:'EVD-2271', scan:true, cover:'#6E1A20'},
      {label:'Passport · (suspect)', value:'EU0099★★★', status:'Fraudulent', statusColor:'var(--destructive)', exhibit:'EVD-2288', scan:true, cover:'#3A3020'},
      {label:'National ID · FR', value:'840319-69123', status:'Verified', statusColor:'var(--success)', exhibit:'—', scan:false},
    ],
    biometrics: [
      {name:'Iris Scan', status:'Enrolled', color:'var(--success)', detail:'Both eyes on file · captured 2024-02 entry', pct:100},
      {name:'DNA Profile', status:'On File', color:'var(--success)', detail:'CODIS ref DX-44719 · 20-marker STR', pct:100},
      {name:'Voiceprint', status:'Partial', color:'var(--brand-gold)', detail:'14 sec sample from intercept · low quality', pct:46},
      {name:'Gait Model', status:'Modelling', color:'var(--accent)', detail:'CCTV-derived · 3 sequences, building confidence', pct:68},
    ],
    faceMatch:98.4,
    prints:['LT','LI','LM','LR','LL','RT','RI','RM','RR','RL'],
    patternOfLife: {
      window:'30-day window · 412 geolocation events · cell · ALPR · surveillance fused',
      predictability:82,
      sources:['Cell tower','ALPR','Surveillance','App geodata'],
      anchors:[
        {label:'Bed-down Location', name:'14 Rue des Capucins', sub:'Lyon 1er · nightly 22:00–07:00', revisits:'26', dwell:'248h', conf:'High', color:'var(--accent)', icon:'pin_loc'},
        {label:'Work Pattern Hub', name:'Meridian Logistics', sub:'Quai Perrache · Mon–Fri 08:00–18:00', revisits:'21', dwell:'176h', conf:'High', color:'var(--cat-violet)', icon:'collections'},
        {label:'Top Frequented', name:'Café de la Bourse', sub:'Midday meetings · Presqu’île', revisits:'14', dwell:'31h', conf:'Med', color:'var(--brand-gold)', icon:'star_fill'},
      ],
      dayBands:[
        {hours:7,color:'var(--accent)',label:'Home'},{hours:1,color:'var(--cat-teal)',label:''},{hours:4,color:'var(--cat-violet)',label:'Work'},
        {hours:1,color:'var(--brand-gold)',label:''},{hours:5,color:'var(--cat-violet)',label:'Work'},{hours:1,color:'var(--cat-teal)',label:''},
        {hours:2,color:'var(--brand-gold)',label:'Gym'},{hours:1,color:'var(--cat-teal)',label:''},{hours:2,color:'var(--accent)',label:'Home'},
      ],
      legend:[{label:'Bed-down',color:'var(--accent)'},{label:'Work',color:'var(--cat-violet)'},{label:'Frequent',color:'var(--brand-gold)'},{label:'Transit',color:'var(--cat-teal)'},{label:'Periodic',color:'var(--neutral-400)'}],
      anomalies:[{text:'Overnight away from bed-down location', date:'04 JUN · Geneva'},{text:'Unscheduled periodic-site visit (Warehouse 7)', date:'31 MAY'}],
      locations:[
        {name:'14 Rue des Capucins', area:'Lyon 1er', type:'Bed-down', color:'var(--accent)', revisits:26, dwell:'248h', avg:'9.5h', window:'22:00–07:00', last:'17 JUN', conf:'High', confColor:'var(--success)'},
        {name:'Meridian Logistics', area:'Quai Perrache', type:'Work', color:'var(--cat-violet)', revisits:21, dwell:'176h', avg:'8.4h', window:'Mon–Fri 08:00–18:00', last:'16 JUN', conf:'High', confColor:'var(--success)'},
        {name:'Café de la Bourse', area:'Presqu’île', type:'Frequent', color:'var(--brand-gold)', revisits:14, dwell:'31h', avg:'2.2h', window:'12:00–14:00', last:'15 JUN', conf:'Med', confColor:'var(--brand-gold)'},
        {name:'Club Sportif Lyon', area:'Lyon 2', type:'Frequent', color:'var(--brand-gold)', revisits:11, dwell:'19h', avg:'1.7h', window:'19:00–21:00', last:'14 JUN', conf:'Med', confColor:'var(--brand-gold)'},
        {name:'Residence · L. Voss', area:'Croix-Rousse', type:'Frequent', color:'var(--brand-gold)', revisits:6, dwell:'14h', avg:'2.3h', window:'Evenings', last:'11 JUN', conf:'Med', confColor:'var(--brand-gold)'},
        {name:'Part-Dieu Station', area:'Lyon 3', type:'Transit', color:'var(--cat-teal)', revisits:9, dwell:'4h', avg:'0.4h', window:'Variable', last:'12 JUN', conf:'High', confColor:'var(--success)'},
        {name:'Warehouse 7', area:'Gennevilliers · Paris', type:'Periodic', color:'var(--neutral-400)', revisits:3, dwell:'22h', avg:'7.3h', window:'Overnight', last:'04 JUN', conf:'Low', confColor:'var(--neutral-400)'},
      ],
    },
    coStats:[
      {label:'Strong correlates', value:'2', sub:'co-occurrence score ≥ 70', color:'var(--destructive)'},
      {label:'Shared movements · 120d', value:'100', sub:'fused travel · cell · ALPR · CCTV', color:'var(--foreground)'},
      {label:'Top correlate', value:'82%', sub:'Dimitri Sokolov · always together', color:'var(--destructive)'},
    ],
    coTravelers:[
      {id:'SBJ-0098-S', score:92, band:'Always together', corr:82, coWith:'14 of 17 movements', events:33, last:'09 JUN', sig:{Flight:9,Cell:14,ALPR:6,CCTV:4}, note:'', timeline:[
        {date:'09 JUN', place:'Geneva GVA → Lyon LYS', type:'Flight', source:'PNR / border record', delta:'Same booking reference'},
        {date:'31 MAY', place:'Istanbul — Karaköy café', type:'CCTV', source:'Surveillance team', delta:'Arrived together'},
        {date:'22 MAY', place:'Lyon — Part-Dieu cell sector', type:'Cell', source:'Cell tower dump', delta:'Co-located ~3h'},
        {date:'14 MAY', place:'A6 motorway · Mâcon toll', type:'ALPR', source:'ALPR gantry', delta:'2 min apart'},
        {date:'02 MAY', place:'Dubai DXB → Geneva GVA', type:'Flight', source:'PNR', delta:'Adjacent seats'},
      ]},
      {id:'SBJ-2210-V', score:74, band:'Frequent', corr:59, coWith:'10 of 17 movements', events:23, last:'11 JUN', sig:{Flight:4,Cell:11,ALPR:3,CCTV:5}, note:'', timeline:[
        {date:'11 JUN', place:'Lyon — Croix-Rousse residence', type:'Cell', source:'Cell tower', delta:'Evening overlap'},
        {date:'28 MAY', place:'Paris — Gare de Lyon', type:'CCTV', source:'Station CCTV', delta:'Same train'},
        {date:'19 MAY', place:'Lyon — Presqu’île', type:'CCTV', source:'Surveillance', delta:'+8 min'},
        {date:'07 MAY', place:'Lyon LYS → Paris ORY', type:'Flight', source:'PNR', delta:'Same flight'},
      ]},
      {id:'SBJ-1144-R', score:61, band:'Frequent', corr:47, coWith:'8 of 17 movements', events:20, last:'02 JUN', sig:{Flight:3,Cell:7,ALPR:8,CCTV:2}, note:'Courier pattern — co-travel concentrated on road movements.', timeline:[
        {date:'02 JUN', place:'A7 · Vienne toll', type:'ALPR', source:'ALPR gantry', delta:'Convoy, 1 min apart'},
        {date:'27 MAY', place:'Gennevilliers · Warehouse 7', type:'ALPR', source:'ALPR', delta:'Same arrival window'},
        {date:'18 MAY', place:'Lyon — Quai Perrache', type:'Cell', source:'Cell tower', delta:'Co-located ~2h'},
        {date:'05 MAY', place:'Marseille MRS → Lyon LYS', type:'Flight', source:'PNR', delta:'Same flight'},
      ]},
      {id:'SBJ-3372-D', score:44, band:'Occasional', corr:29, coWith:'5 of 17 movements', events:11, last:'31 MAY', sig:{Flight:2,Cell:5,ALPR:1,CCTV:3}, note:'', timeline:[
        {date:'31 MAY', place:'Istanbul — Karaköy café', type:'CCTV', source:'Surveillance', delta:'Same meeting'},
        {date:'12 MAY', place:'Istanbul IST → Geneva GVA', type:'Flight', source:'PNR', delta:'Same flight'},
        {date:'29 APR', place:'Lyon — Part-Dieu', type:'Cell', source:'Cell tower', delta:'Brief overlap'},
      ]},
      {id:'SBJ-5560-B', score:38, band:'Occasional', corr:35, coWith:'6 of 17 movements', events:13, last:'08 JUN', sig:{Flight:1,Cell:9,ALPR:2,CCTV:1}, note:'Domestic partner — routine shared presence; weight discounted.', timeline:[
        {date:'08 JUN', place:'14 Rue des Capucins · Lyon 1er', type:'Cell', source:'Cell tower', delta:'Shared residence'},
        {date:'25 MAY', place:'Lyon — Bellecour', type:'CCTV', source:'Street CCTV', delta:'Together'},
        {date:'10 MAY', place:'Nice NCE → Lyon LYS', type:'Flight', source:'PNR', delta:'Same flight'},
      ]},
    ],
    crossOverlap:[
      {caseId:'21-0934', detail:'3 shared associates — Sokolov, Demir, Reyes', extra:'+ 1 shared account (Emirates NBD)'},
      {caseId:'23-4410', detail:'1 shared vehicle — AB-441-KX', extra:'+ Gennevilliers location'},
    ],
    team:[
      {name:'Jonas R.', key:'J. Renner', role:'Lead Analyst', initials:'JR'},
      {name:'Kwame O.', key:'K. Osei', role:'Financial Analyst', initials:'KO'},
      {name:'Mei T.', key:'M. Tan', role:'Supervisor', initials:'MT'},
    ],
    tasks:[
      {title:'Assess 09 JUN SMS intercept once translated', assignee:'J. Renner', status:'Open', statusColor:'var(--accent)', due:'Due 18 JUN'},
      {title:'Subpoena Emirates NBD records', assignee:'K. Osei', status:'Open', statusColor:'var(--accent)', due:'Due 24 JUN'},
      {title:'Confirm Marbella property ownership', assignee:'K. Osei', status:'Open', statusColor:'var(--accent)', due:'Due 30 JUN'},
      {title:'Forensic image of USB E-115', assignee:'Lab', status:'In progress', statusColor:'var(--brand-gold)', due:'Due 20 JUN'},
      {title:'Verify alias “Marc Devon” passport', assignee:'J. Renner', status:'Done', statusColor:'var(--success)', due:'Closed 12 JUN'},
    ],
    notes:[
      {who:'K. Osei', time:'08 JUN 16:22', text:'Helios Holdings was registered three weeks before the first wire — almost certainly purpose-built for layering.'},
      {who:'J. Renner', time:'09 JUN 09:10', text:'Re-entry via Geneva matches the February pattern. Recommend escalating intercept authorization.'},
    ],
    addresses: [
      {type:'Primary Residence', address:'14 Rue des Capucins, Apt 3B, Lyon, FR', status:'Confirmed', statusColor:'var(--success)', coords:'45.7640, 4.8357', since:'Jun 2021'},
      {type:'Suspected Safe House', address:'Warehouse 7, Port de Gennevilliers, Paris, FR', status:'Surveillance', statusColor:'var(--brand-gold)', coords:'48.9342, 2.2978', since:'Mar 2025'},
      {type:'Former Residence', address:'Flat 22, Marylebone, London, UK', status:'Vacated', statusColor:'var(--neutral-400)', coords:'51.5205, -0.1530', since:'Vacated 2020'},
      {type:'Associate Property', address:'Villa Aurelia, Marbella, ES', status:'Frequent', statusColor:'var(--accent)', coords:'36.5101, -4.8826', since:'Visits 2024–'},
    ],
    travel: [
      {dateLabel:'28 MAY 26', from:'LYS', to:'IST', mode:'Air · TK1814', doc:'FR 19FR4471K', conf:'99%', confColor:'var(--success)', flagLabel:'', ...src('OSINT','A1')},
      {dateLabel:'31 MAY 26', from:'IST', to:'DXB', mode:'Air · EK122', doc:'FR 19FR4471K', conf:'97%', confColor:'var(--success)', flagLabel:'', ...src('OSINT','A1')},
      {dateLabel:'04 JUN 26', from:'DXB', to:'GVA', mode:'Air · LX243', doc:'FR 19FR4471K', conf:'95%', confColor:'var(--success)', flagLabel:'Cash ticket', ...src('FININT','B1')},
      {dateLabel:'09 JUN 26', from:'GVA', to:'LYS', mode:'Land · A40', doc:'ID 840319', conf:'88%', confColor:'var(--brand-gold)', flagLabel:'No record', ...src('IMINT','C2')},
      {dateLabel:'12 APR 26', from:'LHR', to:'LYS', mode:'Air · BA362', doc:'FR 19FR4471K', conf:'98%', confColor:'var(--success)', flagLabel:'', ...src('OSINT','A1')},
      {dateLabel:'02 FEB 26', from:'JFK', to:'CDG', mode:'Air · AF007', doc:'CA — “Devon”', conf:'61%', confColor:'var(--destructive)', flagLabel:'Bio mismatch', ...src('SIGINT','C3')},
    ],
    finStats: [
      {label:'Flagged Volume · 90d', value:'€428K', color:'var(--destructive)'},
      {label:'Linked Accounts', value:'5', color:'var(--foreground)'},
      {label:'Shell Entities', value:'3', color:'var(--brand-gold)'},
    ],
    accounts: [
      {bank:'BNP Paribas · Lyon', type:'Personal current', number:'FR76 ████ ████ 4471', status:'Monitored', statusColor:'var(--brand-gold)'},
      {bank:'Meridian Logistics SARL', type:'Business operating', number:'FR76 ████ ████ 0092', status:'Flagged', statusColor:'var(--destructive)'},
      {bank:'Emirates NBD · Dubai', type:'Offshore-linked', number:'AE07 ████ ████ 1180', status:'Under review', statusColor:'var(--brand-gold)'},
    ],
    wires: [
      {dateLabel:'15 MAY 26', from:'Meridian SARL', to:'Helios Holdings (CY)', amount:'€240,000', flagLabel:'Layering', ...src('FININT','A2')},
      {dateLabel:'02 MAY 26', from:'M. Delacroix', to:'Meridian SARL', amount:'€58,000', flagLabel:'', ...src('FININT','B1')},
      {dateLabel:'28 APR 26', from:'Unknown (CH)', to:'Emirates NBD', amount:'$120,000', flagLabel:'Cash-in', ...src('FININT','B2')},
      {dateLabel:'11 APR 26', from:'Meridian SARL', to:'A. Reyes', amount:'€9,500', flagLabel:'Courier fee', ...src('FININT','C2')},
    ],
    shells: [
      {name:'Meridian Logistics SARL', role:'Cover employer / primary conduit', juris:'France', status:'Confirmed', statusColor:'var(--destructive)', orgId:'ORG-0092'},
      {name:'Helios Holdings Ltd', role:'Offshore beneficiary', juris:'Cyprus', status:'Suspected', statusColor:'var(--brand-gold)', orgId:'ORG-7741'},
      {name:'Aurelia Estates SL', role:'Property holding vehicle', juris:'Spain', status:'Linked', statusColor:'var(--accent)', orgId:'ORG-3310'},
    ],
    emails: [
      {addr:'m.delacroix@meridian-log.fr', type:'Primary business account', status:'Active', statusColor:'var(--success)'},
      {addr:'broker84@prot█████.me', type:'Encrypted — suspected operational', status:'Flagged', statusColor:'var(--destructive)'},
      {addr:'devon.imports@g██.de', type:'Linked to alias “Marc Devon”', status:'Monitored', statusColor:'var(--brand-gold)'},
    ],
    phones: [
      {num:'+33 6 12 ██ ██ 47', type:'Primary mobile (FR)', lastSeen:'09 Jun', status:'Intercept', statusColor:'var(--destructive)'},
      {num:'+41 79 ███ ██ 02', type:'Burner (CH)', lastSeen:'04 Jun', status:'Flagged', statusColor:'var(--brand-gold)'},
      {num:'+971 5█ ███ ████', type:'Dubai SIM', lastSeen:'04 Jun', status:'Dormant', statusColor:'var(--neutral-400)'},
    ],
    commsLog: [
      {time:'09 JUN 06:12', kind:'SMS', color:'var(--brand-gold)', summary:'Inbound from +41 burner — French, not yet translated', orig:{lang:'French', text:'Arrivé. Comme la dernière fois. Le colis attend au dépôt 7, on se voit jeudi.'}, ...src('SIGINT','B2')},
      {time:'07 JUN 23:18', kind:'Voice', color:'var(--cat-violet)', summary:'Voice note from Y. Demir (SBJ-3372-D) — Turkish, transcribed, not yet translated', orig:{lang:'Turkish', text:'Konteynerler perşembe gelecek. Gümrükteki adamımız hazır, ödeme nakit olacak.'}, ...src('SIGINT','B2')},
      {time:'08 JUN 22:40', kind:'Call', color:'var(--accent)', summary:'Outbound to L. Voss (SBJ-2210-V), 14 min, encrypted app', ...src('SIGINT','A2')},
      {time:'05 JUN 11:03', kind:'Email', color:'var(--destructive)', summary:'broker84@ → unknown: attachment (PGP), subject “invoice 7741”', ...src('SIGINT','B1')},
      {time:'31 MAY 19:55', kind:'Cell', color:'var(--accent)', summary:'Handset co-located with Y. Demir tower cluster, Istanbul', ...src('SIGINT','B2')},
    ],
    associates: [
      {id:'SBJ-0098-S', name:'Dimitri Sokolov', role:'Logistics · Critical', link:'crit'},
      {id:'SBJ-2210-V', name:'Lena Voss', role:'Financier', link:'high'},
      {id:'SBJ-3372-D', name:'Yusuf Demir', role:'Facilitator', link:'med'},
      {id:'SBJ-1144-R', name:'Anton Reyes', role:'Courier', link:'low'},
      {id:'SBJ-7781-M', name:'Helena Marsh', role:'Attorney', link:'med'},
      {id:'SBJ-5560-B', name:'Claire Beaumont', role:'Domestic partner', link:'partner'},
    ],
    timeline: [
      {dateLabel:'09 JUN 2026', title:'Re-entered France via Geneva', detail:'Land crossing flagged — no advance travel record on file.', tag:'AUTO-FLAG · B2', color:'var(--destructive)'},
      {dateLabel:'04 JUN 2026', title:'Cash-purchased flight DXB → GVA', detail:'Ticket bought in cash 90 minutes before departure. FININT note attached.', tag:'FININT · B1', color:'var(--brand-gold)'},
      {dateLabel:'31 MAY 2026', title:'Met facilitator Yusuf Demir', detail:'HUMINT places subject with SBJ-3372-D in Istanbul, Beyoğlu district.', tag:'HUMINT · B2', color:'var(--accent)'},
      {dateLabel:'15 MAY 2026', title:'Wire transfer €240,000', detail:'Meridian Logistics SARL to offshore beneficiary in Cyprus.', tag:'FININT · A2', color:'var(--brand-gold)'},
      {dateLabel:'30 APR 2026', title:'New burner phone activated', detail:'Swiss prepaid SIM joined existing handset cluster.', tag:'SIGINT · B2', color:'var(--accent)'},
      {dateLabel:'02 FEB 2026', title:'Entered US under alias', detail:'Travelled as “Marc Devon”; biometric gate logged mismatch (61%).', tag:'IDENTITY · C3', color:'var(--destructive)'},
    ],
    evidence: [
      {exhibit:'E-101', kind:'Surveillance photo', icon:'image', title:'Subject with Y. Demir, Istanbul café', date:'31 MAY', custody:'Sealed · Lab', ...src('IMINT','A2')},
      {exhibit:'E-108', kind:'Document', icon:'file', title:'Intercepted email — “invoice 7741” (PGP)', date:'05 JUN', custody:'Decryption pending', ...src('SIGINT','B1')},
      {exhibit:'E-112', kind:'Audio', icon:'audio', title:'Call intercept — L. Voss, 14 min', date:'08 JUN', custody:'Transcribed', ...src('SIGINT','A2')},
      {exhibit:'E-114', kind:'Forensic image', icon:'cpu', title:'MacBook Pro forensic disk image', date:'10 JUN', custody:'Analyst K. Osei', ...src('FORENSIC','A1')},
      {exhibit:'E-116', kind:'Financial record', icon:'chart', title:'Helios Holdings wire confirmations', date:'16 MAY', custody:'Sealed', ...src('FININT','A2')},
      {exhibit:'E-120', kind:'Surveillance photo', icon:'image', title:'Vehicle AB-441-KX, Gennevilliers', date:'02 JUN', custody:'Sealed · Lab', ...src('IMINT','B2')},
    ],
    vehicles: [
      {make:'Audi A6 Avant', detail:'Black · 2023', plate:'AB-441-KX', country:'FR', status:'Registered to subject', statusColor:'var(--destructive)'},
      {make:'Range Rover Sport', detail:'Grey · 2022', plate:'4471-MBA', country:'ES', status:'Reg. Aurelia Estates', statusColor:'var(--brand-gold)'},
      {make:'BMW R1250 (motorcycle)', detail:'CCTV-derived', plate:'— unconfirmed', country:'FR', status:'Suspected', statusColor:'var(--neutral-400)'},
    ],
    devices: [
      {type:'iPhone 15 Pro', ident:'IMEI 35████████4471', exhibit:'EVD-2291', status:'Intercept active', statusColor:'var(--destructive)'},
      {type:'Burner handset · Nokia', ident:'IMEI 35████████0092', exhibit:'EVD-2304', status:'Flagged', statusColor:'var(--brand-gold)'},
      {type:'MacBook Pro (laptop)', ident:'Serial C02████████', exhibit:'EVD-2310', status:'Seized', statusColor:'var(--cat-teal)'},
      {type:'USB drive · 256 GB', ident:'256 GB · encrypted', exhibit:'EVD-2311', status:'In analysis', statusColor:'var(--accent)'},
    ],
    linkedCases: [
      {id:'22-1187', name:'Operation Meridian', role:'Primary subject', status:'Active', statusColor:'var(--destructive)', opened:'Opened Feb 2024'},
      {id:'21-0934', name:'Operation Tideway', role:'Person of interest', status:'Active', statusColor:'var(--brand-gold)', opened:'Opened Aug 2023'},
      {id:'23-4410', name:'Customs Referral · LYS', role:'Linked / witness', status:'Closed', statusColor:'var(--neutral-400)', opened:'Closed Mar 2025'},
    ],
  },
};

// ---------- small presentation helpers ----------
function DossierStat({value, label, color, onClick}){ return <StatCard value={value} label={label} valueColor={color} onClick={onClick}/>; }
function SrcRow({label, value, srcType, srcGrade, last}){
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) 0',borderTop:'1px solid var(--border)'}}>
      <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',width:150,flex:'none'}}>{label}</span>
      <span style={{flex:1,minWidth:0,fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{value}</span>
      {srcType && <SrcTag type={srcType} grade={srcGrade}/>}
    </div>
  );
}
function StatusChip({label, color}){ return <StatusPill m={{label, color, tint:withAlpha(color,'18')}} variant="label"/>; }
const LINK_META = {
  crit:{color:'var(--destructive)', label:'Critical link'},
  high:{color:'var(--brand-gold)', label:'Financial / high'},
  partner:{color:'var(--accent)', label:'Partner'},
  med:{color:'var(--muted-foreground)', label:'Supporting'},
  low:{color:'var(--neutral-400)', label:'Peripheral'},
};

// ===================== Subject dossier =====================
function SubjectDossier({id, setPage, openEntity, flash}){
  const s = SUBJ_BY_ID[id] || SUBJECTS[0];
  const D = DOSSIERS[s.id] || null;
  const m = riskMeta(s.risk);
  const [tab,setTab]=React.useState('overview');
  React.useEffect(()=>{ setTab('overview'); }, [s.id]);

  const cs = CASES[s.caseId];
  const orgs = subjectOrgs(s.id);
  const assocFull = D ? D.associates.map(a=>({...a, ent:SUBJ_BY_ID[a.id]})).filter(a=>a.ent) : [];
  const assocLite = !D ? subjectAssociates(s.id) : [];
  const events = subjectEvents(s.id);

  const tabDef = D ? [
    ['overview','Overview'],['identity','Identity'],['biometrics','Biometrics'],['locations','Locations'],
    ['pattern','Pattern of Life'],['network','Network'],['cotravel','Co-Travel'],['travel','Travel'],
    ['financial','Financial'],['comms','Comms'],['assets','Assets'],['evidence','Evidence'],['cases','Cases'],['tasking','Tasking'],['timeline','Timeline'],
  ] : [['overview','Overview']];

  // ---- header ----
  const header = (
    <div style={{borderBottom:'1px solid var(--border)',background:'rgba(255,255,255,.65)',backdropFilter:'blur(4px)'}}>
      <div className="page" style={{paddingTop:'var(--space-4)',paddingBottom:D?0:18}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',marginBottom:'var(--space-4)'}}>
          <span style={{cursor:'pointer'}} onClick={()=>setPage('dashboard')}>Home</span>
          <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
          <span style={{cursor:'pointer'}} onClick={()=>setPage('explore')}>Explore</span>
          <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
          <span style={{cursor:'pointer'}} onClick={()=>setPage('explore')}>Entities</span>
          <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
          <span style={{color:'var(--secondary-foreground)',fontFamily:'ui-monospace,Menlo,monospace'}}>{s.id}</span>
        </div>
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
          <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-5)',minWidth:0}}>
            <EntAvatar ent={s} size={72}/>
            <div style={{minWidth:0}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',flexWrap:'wrap'}}>
                <h1 style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',margin:0,color:'var(--foreground)'}}>{s.name}</h1>
                <RiskBadge risk={s.risk}/>
                {D && <span className="attr attr--tone" style={{color:'var(--destructive)'}}>{D.priority}</span>}
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-3)',flexWrap:'wrap'}}>
                <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}>Known aliases:</span>
                {s.aliases.map(a=>(
                  <span key={a} style={{fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',background:'var(--background)',border:'1px solid var(--border)',padding:'var(--space-1) var(--space-2)',borderRadius:5}}>{a}</span>
                ))}
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginTop:'var(--space-2-5)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',flexWrap:'wrap'}}>
                <span>{s.status}</span>
                <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                <span>{s.nat}</span>
                <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                <span>Last seen {s.lastSeen}</span>
                {cs && <><span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}><span style={{width:6,height:6,borderRadius:'50%',background:cs.dot}}></span>{cs.op}</span></>}
              </div>
            </div>
          </div>
          <div style={{display:'flex',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
            <button className="btn btn-primary" onClick={()=>flash&&flash('Flagged for review')}><Icon name="flag" size={15}/>Flag for review</button>
            <button className="btn btn-secondary" onClick={()=>flash&&flash('Generating dossier report…')}><Icon name="file" size={15}/>Report</button>
            <Menu label="Actions for this subject" width={232} trigger={({props})=><button {...props} className="btn btn-ghost" aria-label="More actions for this subject" style={{border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)'}}><Icon name="dots-vertical" size={16}/></button>}
                items={[{icon:'link',label:'Copy link to dossier',onSelect:()=>{ try{navigator.clipboard.writeText(location.href);}catch(e){} flash&&flash('Link copied'); }},{icon:'bell',label:'Watch subject',onSelect:()=>flash&&flash('You’ll be notified about new activity')},{icon:'archive',label:'Add to a package…',onSelect:()=>flash&&flash('Choose a package…')},{icon:'download',label:'Export dossier (PDF)',onSelect:()=>flash&&flash('Generating PDF…')},{icon:'history',label:'View change history',onSelect:()=>flash&&flash('Opening history…')}]}/>
          </div>
        </div>
        {D && (
          <div style={{display:'flex',gap:'var(--space-0-5)',marginTop:'var(--space-4)',overflowX:'auto'}}>
            {tabDef.map(([k,lb])=>(
              <button key={k} onClick={()=>setTab(k)} style={{border:0,background:'transparent',cursor:'pointer',padding:'var(--space-3) var(--space-3-5)',fontSize:'var(--text-sm)',fontWeight:tab===k?600:500,
                color:tab===k?'var(--accent)':'var(--muted-foreground)',borderBottom:'2px solid '+(tab===k?'var(--accent)':'transparent'),whiteSpace:'nowrap'}}>{lb}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="rise">
      {header}
      <div className="page" style={{paddingTop:'var(--space-6)'}}>
        {(!D || tab==='overview') && <DossierOverview s={s} D={D} cs={cs} orgs={orgs} assocFull={assocFull} assocLite={assocLite} events={events} setTab={setTab} openEntity={openEntity} setPage={setPage} flash={flash}/>}
        {D && tab==='identity' && <IdentitySection D={D} flash={flash}/>}
        {D && tab==='biometrics' && <BiometricsSection D={D}/>}
        {D && tab==='locations' && <LocationsSection D={D} flash={flash}/>}
        {D && tab==='travel' && <TravelSection D={D}/>}
        {D && tab==='pattern' && <PatternOfLifeSection D={D}/>}
        {D && tab==='cotravel' && <CoTravelSection D={D} openEntity={openEntity}/>}
        {D && tab==='assets' && <AssetsSection D={D} flash={flash}/>}
        {D && tab==='cases' && <CasesSection D={D}/>}
        {D && tab==='tasking' && <TaskingSection D={D} flash={flash}/>}
        {D && tab==='financial' && <FinancialSection D={D} openEntity={openEntity}/>}
        {D && tab==='comms' && <CommsSection D={D} subjectId={id} flash={flash}/>}
        {D && tab==='network' && <NetworkSection assoc={assocFull} openEntity={openEntity}/>}
        {D && tab==='timeline' && <TimelineSection D={D}/>}
        {D && tab==='evidence' && <EvidenceSection D={D} flash={flash}/>}
      </div>
    </div>
  );
}

// ---- two-column layout helper ----
function TwoCol({main, side}){
  return <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 340px',gap:'var(--space-5)',alignItems:'start'}}>{main}<div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>{side}</div></div>;
}

function DossierOverview({s, D, cs, orgs, assocFull, assocLite, events, setTab, openEntity, setPage, flash}){
  const assoc = D ? assocFull : assocLite.map(e=>({id:e.id, name:e.name, role:e.role, ent:e, link:'med'}));
  const main = (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',minWidth:0}}>
      {/* assessment */}
      <div className="card card-pad">
        <SectionHead icon="shield" title="Assessment" sub={cs?cs.op:'—'}/>
        <p style={{fontSize:'var(--text-base)',lineHeight:1.65,color:'var(--secondary-foreground)',margin:0,textWrap:'pretty'}}>
          {D ? D.summary : `${s.name} (${s.role}) is tracked under ${cs?cs.op:'an open case'} at ${riskMeta(s.risk).label.toLowerCase()} risk. Status: ${s.status}. Extended intelligence workup is held in the case system; the records ingested to date are summarised below.`}
        </p>
        {D && (
          <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-2)',marginTop:'var(--space-4)'}}>
            {D.flags.map(f=>(
              <span key={f.label} className="pill" style={{background:f.tint,color:f.color}}>{f.label}</span>
            ))}
          </div>
        )}
      </div>

      {/* counts */}
      {D && (
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-3-5)'}}>
          {D.counts.map(c=>(
            <DossierStat key={c.label} value={c.value} label={c.label} onClick={()=>setTab(c.tab)}/>
          ))}
        </div>
      )}

      {/* recent activity */}
      <div className="card card-pad">
        <SectionHead icon="history" title="Recent activity"/>
        {(D?D.recentActivity:events).length===0 ? (
          <EmptyState size="sm" title="No ingested events for this subject yet."/>
        ) : (
          <div style={{display:'flex',flexDirection:'column'}}>
            {(D?D.recentActivity:events).map((a,i,arr)=>(
              <div key={i} style={{display:'flex',gap:'var(--space-3-5)',position:'relative'}}>
                <div style={{display:'flex',flexDirection:'column',alignItems:'center',flex:'none',paddingTop:'var(--space-1)'}}>
                  <span style={{width:11,height:11,borderRadius:'50%',background:a.color,boxShadow:'0 0 0 3px '+withAlpha(a.color,'22')}}></span>
                  {i<arr.length-1 && <span style={{width:2,flex:1,background:'var(--border)',minHeight:20}}></span>}
                </div>
                <div style={{flex:1,minWidth:0,paddingBottom:i<arr.length-1?16:0}}>
                  <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.title}</div>
                  {a.detail && <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1)',lineHeight:1.45}}>{a.detail}</div>}
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{a.dateLabel||a.date}{a.tag?' · '+a.tag:''}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* associates */}
      <div className="card card-pad">
        <SectionHead icon="link" title="Known associates" sub={`${assoc.length} linked`}
          action={D && <span className="linkish" style={{fontSize:'var(--text-sm)',cursor:'pointer'}} onClick={()=>setTab('network')}>View network</span>}/>
        {assoc.length===0 ? <EmptyState size="sm" title="No linked subjects on file."/> : (
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {assoc.map((a,i)=>{
              const lm = LINK_META[a.link]||LINK_META.med;
              return (
                <div key={a.id} onClick={()=>openEntity&&openEntity(a.id)}
                  style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <EntAvatar ent={a.ent} size={34}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{a.name}</div>
                    <div className="muted" style={{fontSize:'var(--text-xs)'}}>{a.role} · {a.ent.id}</div>
                  </div>
                  <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:lm.color}}><span style={{width:7,height:7,borderRadius:'50%',background:lm.color}}></span>{lm.label}</span>
                  <Icon name="chevron_right" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const side = (
    <React.Fragment>
      {/* identity snapshot */}
      <div className="card card-pad">
        <div className="eyebrow" style={{marginBottom:'var(--space-1-5)'}}>Identity</div>
        <InfoRows rows={[
          ['Subject ID', s.id],
          ...(D ? D.headerFacts.map(f=>[f.label, f.value]) : [['Nationality', s.nat],['Assessed role', s.role],['Status', s.status],['Last seen', s.lastSeen]]),
        ]}/>
      </div>
      {/* cases */}
      <div className="card card-pad">
        <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Linked cases</div>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
          {(D?D.linkedCases:[{id:s.caseId, name:cs?cs.op:'—', role:'Subject', status:'Active', statusColor:'var(--brand-gold)', opened:''}]).map((c,i)=>(
            <div key={c.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,borderRadius:8}}>
              <span style={{width:28,height:28,borderRadius:8,background:'var(--primary-tint)',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="gavel" size={15}/></span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{c.name}</div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1}}>{c.role}{c.opened?' · '+c.opened:''}</div>
              </div>
              <StatusChip label={c.status} color={c.statusColor}/>
            </div>
          ))}
        </div>
      </div>
      {/* linked orgs */}
      {orgs.length>0 && (
        <div className="card card-pad">
          <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Linked organizations · {orgs.length}</div>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {orgs.map((o,i)=>(
              <div key={o.id} onClick={()=>openEntity&&openEntity(o.id)}
                style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <EntAvatar ent={o} size={28} square/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{o.name}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1}}>{o.type}</div>
                </div>
                <Icon name="chevron_right" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
              </div>
            ))}
          </div>
        </div>
      )}
    </React.Fragment>
  );

  return <TwoCol main={main} side={side}/>;
}

// ---- identity ----
function IdentitySection({D, flash}){
  return (
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'var(--space-5)',alignItems:'start'}}>
      <div className="card card-pad">
        <SectionHead icon="user" title="Biographic"/>
        {D.bioFields.map(f=><SrcRow key={f.label} {...f}/>)}
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
        <div className="card card-pad">
          <SectionHead icon="eye" title="Physical description"/>
          {D.physFields.map(f=><SrcRow key={f.label} {...f}/>)}
        </div>
        <div className="card card-pad">
          <SectionHead icon="file" title="Identity documents"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {D.docs.map((d,i)=>(
              <div key={i} onClick={()=>d.scan&&flash&&flash('Opening scan '+d.exhibit+' ↗')}
                style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:d.scan?'pointer':'default',borderRadius:8,transition:'.12s'}}
                onMouseEnter={e=>{if(d.scan)e.currentTarget.style.background='var(--background)';}} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <PassportThumb doc={d}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{d.label}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace'}}>{d.value} · {d.exhibit}</div>
                </div>
                <StatusChip label={d.status} color={d.statusColor}/>
                {d.scan && <button className="btn btn-secondary" onClick={(e)=>{e.stopPropagation();flash&&flash('Opening scan '+d.exhibit+' ↗');}} style={{flex:'none'}}><Icon name="zoom_in" size={13}/>View</button>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- biometrics ----
function BiometricsSection({D}){
  return (
    <div style={{display:'grid',gridTemplateColumns:'0.9fr 1fr 1fr',gap:'var(--space-5)',alignItems:'start'}}>
      {/* facial recognition */}
      <div className="card card-pad">
        <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Facial recognition</div>
        <div style={{position:'relative',background:'#10151C',borderRadius:10,aspectRatio:'1/1',overflow:'hidden'}}>
          <svg viewBox="0 0 100 100" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
            <circle cx="50" cy="42" r="24" fill="#2A3340"/>
            <path d="M14 100c0-22 16-36 36-36s36 14 36 36z" fill="#2A3340"/>
          </svg>
          <div style={{position:'absolute',inset:14,border:'1px dashed #3C4654',borderRadius:6}}></div>
          <div style={{position:'absolute',left:'30%',top:'38%',width:8,height:8,border:'1px solid var(--accent)'}}></div>
          <div style={{position:'absolute',left:'62%',top:'38%',width:8,height:8,border:'1px solid var(--accent)'}}></div>
          <div style={{position:'absolute',left:'46%',top:'54%',width:8,height:8,border:'1px solid var(--accent)'}}></div>
        </div>
        <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',marginTop:'var(--space-3-5)'}}>
          <span style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}>Gallery match</span>
          <span style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',color:'var(--success)',fontVariantNumeric:'tabular-nums'}}>{D.faceMatch}%</span>
        </div>
        <div style={{height:6,borderRadius:3,background:'var(--border)',marginTop:'var(--space-2-5)',overflow:'hidden'}}><div style={{width:D.faceMatch+'%',height:'100%',background:'var(--success)'}}></div></div>
      </div>
      {/* fingerprints */}
      <div className="card card-pad">
        <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Fingerprints · 10/10</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:'var(--space-2)'}}>
          {D.prints.map(id=>(
            <div key={id} style={{aspectRatio:'3/4',borderRadius:6,background:'#10151C',display:'flex',alignItems:'flex-end',justifyContent:'center',paddingBottom:'var(--space-1)',position:'relative',overflow:'hidden'}}>
              <svg viewBox="0 0 24 30" style={{position:'absolute',inset:3,width:'calc(100% - 6px)',height:'auto',opacity:.5}} fill="none" stroke="#5A6B7C" strokeWidth="1"><path d="M4 14c0-5 3.6-9 8-9s8 4 8 9M7 15c0-3.4 2.2-6 5-6s5 2.6 5 6M10 16c0-1.8 1-3 2-3s2 1.2 2 3"/></svg>
              <span style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace',color:'#5C6675',position:'relative'}}>{id}</span>
            </div>
          ))}
        </div>
      </div>
      {/* modalities */}
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3-5)'}}>
        {D.biometrics.map(b=>(
          <div key={b.name} className="card card-pad">
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2-5)'}}>
              <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{b.name}</span>
              <StatusChip label={b.status} color={b.color}/>
            </div>
            <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-2)',lineHeight:1.4}}>{b.detail}</div>
            <div style={{height:6,borderRadius:3,background:'var(--border)',marginTop:'var(--space-3)',overflow:'hidden'}}>
              <div style={{width:b.pct+'%',height:'100%',background:b.color,borderRadius:3}}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- locations ----
function LocationsSection({D, flash}){
  return (
    <div className="card card-pad">
      <SectionHead icon="pin_loc" title="Known locations" sub={`${D.addresses.length} sites`}/>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
        {D.addresses.map((a,i)=>(
          <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
            <span style={{width:34,height:34,borderRadius:9,background:withAlpha(a.statusColor,'18'),color:a.statusColor,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="pin_loc" size={16}/></span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.type}</span>
                <StatusChip label={a.status} color={a.statusColor}/>
              </div>
              <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',marginTop:'var(--space-1)'}}>{a.address}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',fontFamily:'ui-monospace,Menlo,monospace'}}>{a.coords} · {a.since}</div>
            </div>
            <button className="btn btn-ghost btn-icon btn-sm" title="Open in map" onClick={()=>flash&&flash('Opening location in map ↗')}><Icon name="map" size={15}/></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- travel ----
function TravelSection({D}){
  return (
    <div className="card" style={{padding:0,overflow:'hidden'}}>
      <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}><SectionHead icon="route" title="Travel history" sub={`${D.travel.length} events`}/></div>
      <div style={{display:'grid',gridTemplateColumns:'0.9fr 1fr 1.1fr 1.2fr 0.9fr 1fr',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-5)',background:'var(--background)',borderBottom:'1px solid var(--border)'}}>
        {['Date','Route','Mode','Document','Confidence','Source'].map(h=><span key={h} className="eyebrow" style={{}}>{h}</span>)}
      </div>
      {D.travel.map((t,i)=>(
        <div key={i} style={{display:'grid',gridTemplateColumns:'0.9fr 1fr 1.1fr 1.2fr 0.9fr 1fr',gap:'var(--space-3-5)',alignItems:'center',padding:'var(--space-3) var(--space-5)',borderTop:i?'1px solid var(--border)':0}}>
          <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)'}}>{t.dateLabel}</span>
          <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}>{t.from}<Icon name="arrow_right" size={12} style={{color:'var(--ink-4)'}}/>{t.to}</span>
          <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>{t.mode}</span>
          <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',fontFamily:'ui-monospace,Menlo,monospace',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.doc}{t.flagLabel && <span style={{marginLeft:'var(--space-1-5)',fontFamily:'Inter',color:'var(--destructive)',fontWeight:'var(--weight-semibold)'}}>· {t.flagLabel}</span>}</span>
          <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:t.confColor}}>{t.conf}</span>
          <span><SrcTag type={t.srcType} grade={t.srcGrade}/></span>
        </div>
      ))}
    </div>
  );
}

// ---- financial ----
function FinancialSection({D, openEntity}){
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--space-3-5)'}}>
        {D.finStats.map(f=><DossierStat key={f.label} value={f.value} label={f.label} color={f.color}/>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'var(--space-5)',alignItems:'start'}}>
        <div className="card card-pad">
          <SectionHead icon="chart" title="Linked accounts"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {D.accounts.map((a,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.bank}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)'}}>{a.type} · <span style={{fontFamily:'ui-monospace,Menlo,monospace'}}>{a.number}</span></div>
                </div>
                <StatusChip label={a.status} color={a.statusColor}/>
              </div>
            ))}
          </div>
        </div>
        <div className="card card-pad">
          <SectionHead icon="link" title="Shell / linked entities"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {D.shells.map((sh,i)=>(
              <div key={i} onClick={()=>openEntity&&openEntity(sh.orgId)}
                style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <span style={{width:30,height:30,borderRadius:8,background:'var(--background)',border:'1px solid var(--border)',color:'var(--muted-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="collections" size={15}/></span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{sh.name}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)'}}>{sh.role} · {sh.juris}</div>
                </div>
                <StatusChip label={sh.status} color={sh.statusColor}/>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}><SectionHead icon="flag" title="Flagged transactions"/></div>
        <div style={{display:'grid',gridTemplateColumns:'0.9fr 1fr 1fr 0.9fr 0.9fr 1fr',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-5)',background:'var(--background)',borderBottom:'1px solid var(--border)'}}>
          {['Date','From','To','Amount','Flag','Source'].map(h=><span key={h} className="eyebrow" style={{}}>{h}</span>)}
        </div>
        {D.wires.map((w,i)=>(
          <div key={i} style={{display:'grid',gridTemplateColumns:'0.9fr 1fr 1fr 0.9fr 0.9fr 1fr',gap:'var(--space-3-5)',alignItems:'center',padding:'var(--space-3) var(--space-5)',borderTop:i?'1px solid var(--border)':0}}>
            <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)'}}>{w.dateLabel}</span>
            <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>{w.from}</span>
            <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>{w.to}</span>
            <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{w.amount}</span>
            <span>{w.flagLabel ? <span className="pill pill--sm" style={{background:'var(--destructive-subtle)',color:'var(--destructive-hover)'}}>{w.flagLabel}</span> : <span className="muted" style={{fontSize:'var(--text-xs)'}}>—</span>}</span>
            <span><SrcTag type={w.srcType} grade={w.srcGrade}/></span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- comms ----
function CommsSection({D, subjectId, flash}){
  const reqs = useTranslations();
  const [sending,setSending] = React.useState(null);
  const caseId = (typeof SUBJ_BY_ID!=='undefined' && SUBJ_BY_ID[subjectId] && SUBJ_BY_ID[subjectId].caseId) || '22-1187';
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'var(--space-5)',alignItems:'start'}}>
        <div className="card card-pad">
          <SectionHead icon="mail" title="Email accounts"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {D.emails.map((e,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontFamily:'ui-monospace,Menlo,monospace',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{e.addr}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{e.type}</div>
                </div>
                <StatusChip label={e.status} color={e.statusColor}/>
              </div>
            ))}
          </div>
        </div>
        <div className="card card-pad">
          <SectionHead icon="phone" title="Phone numbers"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {D.phones.map((p,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontFamily:'ui-monospace,Menlo,monospace'}}>{p.num}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{p.type} · last {p.lastSeen}</div>
                </div>
                <StatusChip label={p.status} color={p.statusColor}/>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card card-pad">
        <SectionHead icon="message" title="Intercept log"/>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
          {D.commsLog.map((c,i)=>(
            <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
              <span style={{width:30,height:30,borderRadius:8,background:withAlpha(c.color,'18'),color:c.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none',fontSize:10,fontWeight:'var(--weight-semibold)'}}>{c.kind.slice(0,3).toUpperCase()}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',lineHeight:1.5}}>{c.summary}</div>
                {c.orig && (()=>{
                  const key = subjectId+':comms:'+c.time;
                  const req = reqs.find(r=>r.source===key);
                  return (
                    <div style={{marginTop:'var(--space-2)'}}>
                      <div style={{padding:'var(--space-2-5) var(--space-3)',borderRadius:8,background:'var(--background)',border:'1px solid var(--border)'}}>
                        <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)',marginBottom:'var(--space-1)'}}>Original · {c.orig.lang}</div>
                        <TrText lang={c.orig.lang} style={{fontSize:'var(--text-sm)'}}>{c.orig.text}</TrText>
                      </div>
                      {req ? <TrSourceStatus req={req}/> :
                        <button className="btn btn-secondary" style={{marginTop:'var(--space-2)'}}
                          onClick={()=>setSending({key, kind:c.kind==='Voice'?'Voice note':c.kind, title:c.kind+' · '+c.time, lang:c.orig.lang, text:c.orig.text, subj:subjectId, caseId})}>
                          <Icon name="send" size={14}/>Send to translator
                        </button>}
                    </div>
                  );
                })()}
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{c.time}</div>
              </div>
              <SrcTag type={c.srcType} grade={c.srcGrade}/>
            </div>
          ))}
        </div>
      </div>
      {sending && <SendToTranslatorModal source={sending} onClose={()=>setSending(null)}
        onSent={(r)=>{ setSending(null); flash && flash('Sent to translator · '+r.id); }}/>}
    </div>
  );
}

// ---- network ----
function NetworkSection({assoc, openEntity}){
  return (
    <div className="card card-pad">
      <SectionHead icon="link" title="Association network" sub={`${assoc.length} linked entities · centered on this subject`}/>
      <div style={{display:'flex',gap:'var(--space-4)',flexWrap:'wrap',marginBottom:'var(--space-4)'}}>
        {Object.entries(LINK_META).map(([k,v])=>(
          <span key={k} style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}><span style={{width:8,height:8,borderRadius:'50%',background:v.color}}></span>{v.label}</span>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'var(--space-3)'}}>
        {assoc.map(a=>{
          const lm=LINK_META[a.link]||LINK_META.med;
          return (
            <div key={a.id} onClick={()=>openEntity&&openEntity(a.id)}
              style={{display:'flex',alignItems:'center',gap:'var(--space-3)',border:'1px solid var(--border)',borderLeft:'3px solid '+lm.color,borderRadius:10,padding:'var(--space-3-5) var(--space-4)',cursor:'pointer',transition:'.12s'}}
              onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='#fff'}>
              <EntAvatar ent={a.ent} size={40}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
                  <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.name}</span>
                  <RiskBadge risk={a.ent.risk} sm/>
                </div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{a.role} · {a.ent.id}</div>
              </div>
              <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:lm.color,whiteSpace:'nowrap'}}>{lm.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---- timeline ----
function TimelineSection({D}){
  return (
    <div className="card card-pad">
      <SectionHead icon="history" title="Case timeline" sub={`${D.timeline.length} events`}/>
      <div style={{display:'flex',flexDirection:'column'}}>
        {D.timeline.map((t,i,arr)=>(
          <div key={i} style={{display:'flex',gap:'var(--space-3-5)',position:'relative'}}>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',flex:'none',paddingTop:'var(--space-1)'}}>
              <span style={{width:12,height:12,borderRadius:'50%',background:t.color,boxShadow:'0 0 0 3px '+withAlpha(t.color,'22')}}></span>
              {i<arr.length-1 && <span style={{width:2,flex:1,background:'var(--border)',minHeight:22}}></span>}
            </div>
            <div style={{flex:1,minWidth:0,paddingBottom:i<arr.length-1?18:0}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{t.title}</span>
                <span className="attr attr--sm">{t.tag}</span>
                <span className="muted" style={{fontSize:'var(--text-xs)',marginLeft:'auto'}}>{t.dateLabel}</span>
              </div>
              <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1)',lineHeight:1.45}}>{t.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- evidence ----
function EvidenceSection({D, flash}){
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
      <div style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-4)',background:'var(--success-subtle)',border:'1px solid #C5E2D0',borderRadius:11}}>
        <span style={{width:36,height:36,flex:'none',borderRadius:9,background:'#fff',border:'1px solid #C5E2D0',color:'var(--cat-green)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="shield_check" size={18}/></span>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'#1F5C50'}}>Exhibits are maintained in the Evidence System</div>
          <div style={{fontSize:'var(--text-xs)',color:'#4C7A6F',marginTop:'var(--space-0-5)'}}>The records below are linked references — open one to view full media, hashes and chain of custody.</div>
        </div>
        <span style={{fontSize:'var(--text-xs)',color:'#4C7A6F',fontFamily:'ui-monospace,Menlo,monospace',flex:'none'}}>{D.evidence.length} linked · sync 10 JUN</span>
      </div>
      <div className="card card-pad">
        <SectionHead icon="files" title="Linked evidence" sub={`${D.evidence.length} exhibits`}/>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--space-3-5)'}}>
          {D.evidence.map(e=>(
            <div key={e.exhibit} onClick={()=>flash&&flash('Opening exhibit '+e.exhibit+' ↗')} className="card-hover"
              style={{border:'1px solid var(--border)',borderRadius:11,padding:'var(--space-3-5)',cursor:'pointer',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <span style={{width:34,height:34,borderRadius:9,background:'var(--background)',border:'1px solid var(--border)',color:'var(--muted-foreground)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name={e.icon} size={17}/></span>
                <span style={{fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-semibold)'}}>{e.exhibit}</span>
              </div>
              <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',lineHeight:1.4}}>{e.title}</div>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
                <span className="attr attr--sm">{e.kind}</span>
                <SrcTag type={e.srcType} grade={e.srcGrade}/>
              </div>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>{e.date} · {e.custody}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- assets (vehicles + seized devices) ----
function AssetsSection({D, flash}){
  return (
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'var(--space-5)',alignItems:'start'}}>
      <div className="card card-pad">
        <SectionHead icon="route" title="Vehicles" sub={`${D.vehicles.length} associated`}/>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
          {D.vehicles.map((v,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
              <span style={{width:38,height:38,borderRadius:9,background:'var(--background)',border:'1px solid var(--border)',color:'var(--muted-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="route" size={18}/></span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{v.make}</div>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginTop:'var(--space-1-5)'}}>
                  <span style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace',color:'var(--secondary-foreground)',background:'var(--background)',border:'1px solid var(--border)',padding:'var(--space-0-5) var(--space-2)',borderRadius:4}}>{v.country} · {v.plate}</span>
                  <span className="muted" style={{fontSize:'var(--text-xs)'}}>{v.detail}</span>
                </div>
              </div>
              <StatusChip label={v.status} color={v.statusColor}/>
            </div>
          ))}
        </div>
      </div>
      <div className="card card-pad">
        <SectionHead icon="cpu" title="Seized devices" sub={`${D.devices.length} in evidence`}/>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
          {D.devices.map((d,i)=>(
            <div key={i} onClick={()=>flash&&flash('Opening device '+d.exhibit+' ↗')}
              style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
              onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              <span style={{width:36,height:36,borderRadius:9,background:'var(--background)',border:'1px solid var(--border)',color:'var(--muted-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="phone" size={17}/></span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{d.type}</span><span style={{fontFamily:'ui-monospace,Menlo,monospace',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>{d.exhibit}</span></div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',fontFamily:'ui-monospace,Menlo,monospace'}}>{d.ident}</div>
              </div>
              <StatusChip label={d.status} color={d.statusColor}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- pattern of life ----
function PatternOfLifeSection({D}){
  const P = D.patternOfLife;
  const maxWeight = Math.max(...P.locations.map(l=>l.revisits));
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
      <div className="muted" style={{fontSize:'var(--text-sm)'}}>{P.window}</div>
      {/* anchors */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--space-4)'}}>
        {P.anchors.map(a=>(
          <div key={a.name} className="card" style={{borderLeft:'3px solid '+a.color,padding:'var(--space-4) var(--space-5)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
              <span style={{width:30,height:30,flex:'none',borderRadius:8,background:withAlpha(a.color,'1a'),color:a.color,display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name={a.icon} size={16}/></span>
              <span className="eyebrow">{a.label}</span>
            </div>
            <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',marginTop:'var(--space-3-5)',letterSpacing:'-.01em'}}>{a.name}</div>
            <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>{a.sub}</div>
            <div style={{display:'flex',gap:'var(--space-6)',marginTop:'var(--space-4)',paddingTop:'var(--space-3-5)',borderTop:'1px solid var(--border)'}}>
              <div><div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontVariantNumeric:'tabular-nums'}}>{a.revisits}</div><div className="eyebrow" style={{marginTop:'var(--space-1-5)' }}>Revisits</div></div>
              <div><div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontVariantNumeric:'tabular-nums'}}>{a.dwell}</div><div className="eyebrow" style={{marginTop:'var(--space-1-5)' }}>Total dwell</div></div>
              <div><div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',color:a.color}}>{a.conf}</div><div className="eyebrow" style={{marginTop:'var(--space-1-5)' }}>Confidence</div></div>
            </div>
          </div>
        ))}
      </div>
      {/* daily rhythm + analysis */}
      <div style={{display:'grid',gridTemplateColumns:'1.4fr 1fr',gap:'var(--space-5)',alignItems:'start'}}>
        <div className="card card-pad">
          <SectionHead icon="clock" title="Daily rhythm" sub="typical 24h"/>
          <div style={{display:'flex',height:40,borderRadius:8,overflow:'hidden',border:'1px solid var(--border)'}}>
            {P.dayBands.map((b,i)=>(
              <div key={i} style={{flex:b.hours,background:b.color,display:'flex',alignItems:'center',justifyContent:'center'}}><span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'#fff',opacity:.95}}>{b.label}</span></div>
            ))}
          </div>
          <div style={{display:'flex',justifyContent:'space-between',marginTop:'var(--space-2)'}}>
            {['00','06','12','18','24'].map(h=><span key={h} style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace',color:'var(--muted-foreground)'}}>{h}</span>)}
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-3-5)',marginTop:'var(--space-4)'}}>
            {P.legend.map(l=><span key={l.label} style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}><span style={{width:8,height:8,borderRadius:'50%',background:l.color}}></span>{l.label}</span>)}
          </div>
        </div>
        <div className="card card-pad">
          <SectionHead icon="pulse" title="Pattern analysis"/>
          <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between'}}>
            <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>Predictability index</span>
            <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--success)'}}>{P.predictability}%</span>
          </div>
          <div style={{height:7,borderRadius:4,background:'var(--border)',marginTop:'var(--space-2-5)',overflow:'hidden'}}><div style={{width:P.predictability+'%',height:'100%',background:'var(--success)'}}></div></div>
          <div className="eyebrow" style={{margin:'var(--space-5) 0 var(--space-2-5)'}}>Pattern anomalies</div>
          {P.anomalies.map((a,i)=>(
            <div key={i} style={{display:'flex',gap:'var(--space-2-5)',padding:'var(--space-2-5) 0',borderTop:i?'1px solid var(--border)':0}}>
              <span style={{width:7,height:7,borderRadius:'50%',flex:'none',marginTop:'var(--space-1-5)',background:'var(--destructive)'}}></span>
              <div><div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',lineHeight:1.4}}>{a.text}</div><div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',fontFamily:'ui-monospace,Menlo,monospace'}}>{a.date}</div></div>
            </div>
          ))}
          <div className="eyebrow" style={{margin:'var(--space-4) 0 var(--space-2-5)'}}>Fused sources</div>
          <div style={{display:'flex',gap:'var(--space-2)',flexWrap:'wrap'}}>
            {P.sources.map(s=><span key={s} className="attr">{s}</span>)}
          </div>
        </div>
      </div>
      {/* location significance */}
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-3)'}}>
          <SectionHead icon="pin_loc" title="Location significance"/>
          <span className="muted" style={{fontSize:'var(--text-xs)'}}>ranked by pattern weight (revisits × dwell)</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1.9fr 0.9fr 0.7fr 0.7fr 1.2fr 0.7fr 0.7fr',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-5)',background:'var(--background)',borderBottom:'1px solid var(--border)'}}>
          {['Location','Type','Revisits','Dwell','Typical window','Last','Conf.'].map(h=><span key={h} className="eyebrow" style={{}}>{h}</span>)}
        </div>
        {P.locations.map((l,i)=>(
          <div key={i} style={{display:'grid',gridTemplateColumns:'1.9fr 0.9fr 0.7fr 0.7fr 1.2fr 0.7fr 0.7fr',gap:'var(--space-3-5)',alignItems:'center',padding:'var(--space-3) var(--space-5)',borderTop:i?'1px solid var(--border)':0}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',minWidth:0}}>
              <span style={{width:10,height:10,borderRadius:'50%',flex:'none',background:l.color}}></span>
              <div style={{minWidth:0}}><div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{l.name}</div><div className="muted" style={{fontSize:'var(--text-xs)'}}>{l.area}</div></div>
            </div>
            <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:l.color}}>{l.type}</span>
            <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontVariantNumeric:'tabular-nums'}}>{l.revisits}</span>
            <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',fontFamily:'ui-monospace,Menlo,monospace'}}>{l.dwell}</span>
            <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>{l.window}</span>
            <span style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontFamily:'ui-monospace,Menlo,monospace'}}>{l.last}</span>
            <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:l.confColor}}>{l.conf}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- co-travel ----
const CO_SIG = {Flight:'var(--accent)', Cell:'var(--cat-violet)', ALPR:'var(--cat-teal)', CCTV:'var(--secondary-foreground)'};
const CO_SIGNAME = {Flight:'Flights / PNR', Cell:'Cell co-location', ALPR:'ALPR', CCTV:'CCTV / surveillance'};
const CO_BAND = {'Always together':{color:'var(--destructive)',bg:'var(--destructive-subtle)'}, 'Frequent':{color:'var(--brand-gold)',bg:'var(--warning-subtle)'}, 'Occasional':{color:'var(--muted-foreground)',bg:'var(--secondary)'}};
function CoTravelSection({D, openEntity}){
  const list = D.coTravelers;
  const [selId,setSelId] = React.useState(list[0].id);
  const sel = list.find(c=>c.id===selId) || list[0];
  const selEnt = SUBJ_BY_ID[sel.id];
  const sigMax = Math.max(...Object.values(sel.sig));
  const legend = [['Flight','Flights / PNR'],['Cell','Cell co-location'],['ALPR','ALPR'],['CCTV','CCTV / surveillance']];
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-4)',flexWrap:'wrap'}}>
        <span className="muted" style={{fontSize:'var(--text-sm)',maxWidth:640}}>Subjects repeatedly co-located with this subject across travel, cell, ALPR and surveillance data — ranked by co-occurrence strength over a 120-day window.</span>
        <div style={{display:'flex',gap:'var(--space-3-5)',flexWrap:'wrap'}}>
          {legend.map(([k,lb])=><span key={k} style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}><span style={{width:9,height:9,borderRadius:3,background:CO_SIG[k]}}></span>{lb}</span>)}
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--space-4)'}}>
        {D.coStats.map(s=><DossierStat key={s.label} value={s.value} label={s.label+' · '+s.sub} color={s.color}/>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1.1fr 1fr',gap:'var(--space-5)',alignItems:'start'}}>
        {/* ranked list */}
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <div style={{padding:'var(--space-3-5) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span className="eyebrow">Ranked co-travelers</span>
            <span className="muted" style={{fontSize:'var(--text-xs)'}}>select to inspect shared movements</span>
          </div>
          <div style={{padding:'var(--space-3)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
            {list.map(ct=>{
              const ent = SUBJ_BY_ID[ct.id], bm = CO_BAND[ct.band]||CO_BAND.Occasional, on = selId===ct.id;
              return (
                <button key={ct.id} onClick={()=>setSelId(ct.id)} style={{textAlign:'left',border:'1px solid '+(on?'var(--accent)':'var(--border)'),background:on?'#F5F8FF':'#fff',borderRadius:10,padding:'var(--space-3-5) var(--space-4)',cursor:'pointer',boxShadow:on?'0 0 0 1px var(--accent)':'none',transition:'.12s'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
                    <EntAvatar ent={ent} size={40}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}>
                        <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{ent.name}</span>
                        <span className="attr attr--sm attr--tone" style={{color:bm.color}}>{ct.band}</span>
                      </div>
                      <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',fontFamily:'ui-monospace,Menlo,monospace'}}>{ct.id} · {ct.events} shared events · last {ct.last}</div>
                    </div>
                    <div style={{flex:'none',textAlign:'right'}}><div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',color:bm.color,fontVariantNumeric:'tabular-nums'}}>{ct.score}</div><div className="eyebrow" style={{marginTop:'var(--space-1)' }}>score</div></div>
                  </div>
                  <div style={{marginTop:'var(--space-3)'}}>
                    <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',marginBottom:'var(--space-1-5)'}}>
                      <span className="eyebrow">Co-occurrence</span>
                      <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)',fontFamily:'ui-monospace,Menlo,monospace'}}>{ct.corr}% · {ct.coWith}</span>
                    </div>
                    <div style={{height:6,borderRadius:3,background:'var(--border)',overflow:'hidden'}}><div style={{width:ct.corr+'%',height:'100%',background:bm.color}}></div></div>
                  </div>
                  <div style={{display:'flex',gap:'var(--space-2)',marginTop:'var(--space-3)',flexWrap:'wrap'}}>
                    {Object.keys(ct.sig).map(k=><span key={k} style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace',fontWeight:'var(--weight-semibold)',color:CO_SIG[k],background:withAlpha(CO_SIG[k],'1a'),padding:'var(--space-1-5) var(--space-2-5)',borderRadius:6}}><span style={{width:7,height:7,borderRadius:2,background:CO_SIG[k]}}></span>{k} {ct.sig[k]}</span>)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        {/* selected detail */}
        <div className="card" style={{padding:0,overflow:'hidden',alignSelf:'start'}}>
          <div style={{padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'var(--space-3-5)'}}>
            <EntAvatar ent={selEnt} size={42}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}><span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{selEnt.name}</span><RiskBadge risk={selEnt.risk} sm/></div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>Co-located on {sel.coWith} ({sel.corr}%)</div>
            </div>
            <button className="btn btn-secondary" onClick={()=>openEntity&&openEntity(sel.id)} style={{flex:'none'}}>Open<Icon name="chevron_right" size={14}/></button>
          </div>
          {sel.note && <Callout tone="warning" size="sm" style={{margin:'var(--space-3-5) var(--space-5) 0'}}>{sel.note}</Callout>}
          <div style={{padding:'var(--space-4) var(--space-5) var(--space-1-5)'}}>
            <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Evidence mix</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-3-5)'}}>
              {Object.keys(sel.sig).map(k=>(
                <div key={k}>
                  <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between'}}><span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>{CO_SIGNAME[k]}</span><span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:CO_SIG[k],fontFamily:'ui-monospace,Menlo,monospace'}}>{sel.sig[k]}</span></div>
                  <div style={{height:6,borderRadius:3,background:'var(--border)',marginTop:'var(--space-1-5)',overflow:'hidden'}}><div style={{width:Math.round(sel.sig[k]/sigMax*100)+'%',height:'100%',background:CO_SIG[k]}}></div></div>
                </div>
              ))}
            </div>
          </div>
          <div style={{padding:'var(--space-1-5) var(--space-5) var(--space-4)'}}>
            <div className="eyebrow" style={{margin:'var(--space-3) 0 var(--space-2)'}}>Shared movements</div>
            {sel.timeline.map((t,i)=>(
              <div key={i} style={{display:'flex',gap:'var(--space-3-5)',padding:'var(--space-3) 0',borderTop:i?'1px solid var(--border)':0}}>
                <div style={{flex:'none',width:52,fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace',color:'var(--muted-foreground)'}}>{t.date}</div>
                <div style={{flex:'none',display:'flex',flexDirection:'column',alignItems:'center',paddingTop:'var(--space-1)'}}>
                  <span style={{width:9,height:9,borderRadius:2,background:CO_SIG[t.type]||'var(--neutral-400)'}}></span>
                  {i<sel.timeline.length-1 && <span style={{flex:1,width:2,background:'var(--border)',marginTop:'var(--space-1)',minHeight:14}}></span>}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',flexWrap:'wrap'}}><span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{t.place}</span><span className="attr attr--sm">{t.type}</span></div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{t.source} · {t.delta}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- cases ----
function CasesSection({D}){
  return (
    <div style={{display:'grid',gridTemplateColumns:'1.4fr 1fr',gap:'var(--space-5)',alignItems:'start'}}>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3-5)'}}>
        {D.linkedCases.map(c=>(
          <div key={c.id} className="card card-hover" style={{padding:'var(--space-5)',display:'flex',gap:'var(--space-4)',alignItems:'center'}}>
            <span style={{width:46,height:46,flex:'none',borderRadius:10,background:'var(--background)',border:'1px solid var(--border)',color:'var(--muted-foreground)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="gavel" size={22}/></span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                <span style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace',color:'var(--muted-foreground)',fontWeight:'var(--weight-semibold)'}}>CASE {c.id}</span>
                {c.role==='Primary subject' && <span className="attr attr--sm">PRIMARY</span>}
              </div>
              <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',marginTop:'var(--space-2)',letterSpacing:'-.01em'}}>{c.name}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>{c.role} · {c.opened}</div>
            </div>
            <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:c.statusColor}}><span style={{width:7,height:7,borderRadius:'50%',background:c.statusColor}}></span>{c.status}</span>
          </div>
        ))}
      </div>
      <div className="card card-pad">
        <SectionHead icon="link" title="Cross-case overlap"/>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
          {D.crossOverlap.map((co,i)=>(
            <div key={i} style={{padding:'var(--space-3-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
              <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--accent)',fontFamily:'ui-monospace,Menlo,monospace'}}>↔ CASE {co.caseId}</div>
              <div style={{fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:'var(--weight-medium)',marginTop:'var(--space-2)'}}>{co.detail}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{co.extra}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- tasking ----
function TaskingSection({D, flash}){
  const [draft,setDraft] = React.useState('');
  const [notes,setNotes] = React.useState(D.notes);
  function post(){
    const t = draft.trim(); if(!t) return;
    setNotes(n=>[{who:'J. Renner', time:'17 JUN '+new Date().toTimeString().slice(0,5), text:t, mine:true}, ...n]);
    setDraft(''); flash&&flash('Note posted');
  }
  const ini = who => (who.match(/[A-Z]/g)||['?']).slice(0,2).join('');
  return (
    <div style={{display:'grid',gridTemplateColumns:'1.5fr 1fr',gap:'var(--space-5)',alignItems:'start'}}>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
        <div className="card card-pad">
          <SectionHead icon="check_square" title="Open leads & tasks" sub={`${D.tasks.length} items`}/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {D.tasks.map((t,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
                <span style={{width:9,height:9,borderRadius:'50%',flex:'none',background:t.statusColor}}></span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:'var(--foreground)'}}>{t.title}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{t.assignee} · {t.due}</div>
                </div>
                <StatusChip label={t.status} color={t.statusColor}/>
              </div>
            ))}
          </div>
        </div>
        <div className="card card-pad">
          <SectionHead icon="comment" title="Analyst notes"/>
          <textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Add an analyst note…"
            style={{width:'100%',minHeight:62,resize:'vertical',border:'1px solid var(--border-strong)',borderRadius:8,padding:'var(--space-3) var(--space-3-5)',fontSize:'var(--text-sm)',lineHeight:1.5,fontFamily:'inherit',color:'var(--foreground)',outline:'none',boxSizing:'border-box'}}/>
          <div style={{display:'flex',justifyContent:'flex-end',marginTop:'var(--space-2-5)'}}>
            <button className="btn btn-primary" onClick={post} disabled={!draft.trim()} style={draft.trim()?{}:{opacity:.5,pointerEvents:'none'}}><Icon name="send" size={15}/>Post note</button>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)',marginTop:'var(--space-2)'}}>
            {notes.map((n,i)=>(
              <div key={i} style={{display:'flex',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:'1px solid var(--border)'}}>
                <span style={{width:32,height:32,flex:'none',borderRadius:'50%',background:n.mine?'var(--accent)':'var(--secondary-foreground)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)'}}>{ini(n.who)}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}><span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{n.who}</span><span className="muted" style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace'}}>{n.time}</span></div>
                  <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',marginTop:'var(--space-1-5)',lineHeight:1.5}}>{n.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card card-pad">
        <SectionHead icon="users" title="Assigned team"/>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
          {D.team.map((tm,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
              <span className="av" data-person={tm.key} style={{width:38,height:38,fontSize:12,fontWeight:'var(--weight-semibold)'}}>{tm.initials}</span>
              <div><div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{tm.name}</div><div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{tm.role}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- passport thumbnail ----
function PassportThumb({doc}){
  if(!doc.scan) return (
    <span title="No scan on file" style={{width:30,height:38,flex:'none',borderRadius:4,border:'1px dashed var(--border-strong)',background:'var(--background)',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--ink-4)'}}><Icon name="file" size={14}/></span>
  );
  return (
    <span title="View scan" style={{position:'relative',width:30,height:38,flex:'none',borderRadius:4,border:'1px solid rgba(0,0,0,.22)',background:doc.cover,boxShadow:'0 1px 3px rgba(15,20,27,.18)',overflow:'hidden',display:'block'}}>
      <span style={{position:'absolute',left:'50%',top:9,transform:'translateX(-50%)',width:9,height:9,borderRadius:'50%',border:'1px solid rgba(214,188,120,.85)'}}></span>
      <span style={{position:'absolute',left:5,right:5,bottom:11,height:2,borderRadius:1,background:'rgba(214,188,120,.55)'}}></span>
      <span style={{position:'absolute',left:5,right:5,bottom:6,height:2,borderRadius:1,background:'rgba(214,188,120,.38)'}}></span>
    </span>
  );
}

// ===================== Organization profile =====================
function OrgProfile({id, setPage, openEntity, flash}){
  const o = ORG_BY_ID[id] || ORGS[0];
  const m = riskMeta(o.risk);
  const cs = CASES[o.caseId];
  const people = o.people.map(pid=>SUBJ_BY_ID[pid]).filter(Boolean);

  const main = (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',minWidth:0}}>
      <div className="card card-pad">
        <SectionHead icon="shield" title="Assessment" sub={cs?cs.op:'—'}/>
        <p style={{fontSize:'var(--text-base)',lineHeight:1.65,color:'var(--secondary-foreground)',margin:0,textWrap:'pretty'}}>{o.note}</p>
      </div>
      {o.people.length>0 && (
        <div className="card card-pad">
          <SectionHead icon="users" title="Linked people" sub={`${people.length} subjects`}/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {people.map((p,i)=>(
              <div key={p.id} onClick={()=>openEntity&&openEntity(p.id)}
                style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <EntAvatar ent={p} size={34}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{p.name}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)'}}>{p.role} · {p.id}</div>
                </div>
                <RiskBadge risk={p.risk} sm/>
                <Icon name="chevron_right" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
              </div>
            ))}
          </div>
        </div>
      )}
      {o.accounts.length>0 && (
        <div className="card card-pad">
          <SectionHead icon="chart" title="Accounts"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {o.accounts.map((a,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{a.bank}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',fontFamily:'ui-monospace,Menlo,monospace'}}>{a.num}</div>
                </div>
                <StatusChip label={a.status} color={a.statusColor}/>
              </div>
            ))}
          </div>
        </div>
      )}
      {o.flows.length>0 && (
        <div className="card card-pad">
          <SectionHead icon="chart" title="Financial flows"/>
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {o.flows.map((fl,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0}}>
                <span style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)',width:60,flex:'none',fontWeight:'var(--weight-medium)'}}>{fl.date}</span>
                <span style={{flex:1,fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}>{fl.cp}</span>
                <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{fl.amount}</span>
                {fl.flag && <span className="pill pill--sm" style={{background:'var(--destructive-subtle)',color:'var(--destructive-hover)'}}>{fl.flag}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const side = (
    <div className="card card-pad">
      <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Registration</div>
      <InfoRows rows={[
        ['Entity ID', o.id],
        ['Type', o.type],
        ['Jurisdiction', o.juris],
        ['Registration', o.reg],
        ['Incorporated', o.incorporated],
        ['Role', o.role],
        ['Status', o.status],
      ]}/>
    </div>
  );

  return (
    <div className="rise">
      <div style={{borderBottom:'1px solid var(--border)',background:'rgba(255,255,255,.65)',backdropFilter:'blur(4px)'}}>
        <div className="page" style={{paddingTop:'var(--space-4)',paddingBottom:'var(--space-5)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',marginBottom:'var(--space-4)'}}>
            <span style={{cursor:'pointer'}} onClick={()=>setPage('dashboard')}>Home</span>
            <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
            <span style={{cursor:'pointer'}} onClick={()=>setPage('explore')}>Entities</span>
            <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
            <span style={{color:'var(--secondary-foreground)',fontFamily:'ui-monospace,Menlo,monospace'}}>{o.id}</span>
          </div>
          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-5)',minWidth:0}}>
              <EntAvatar ent={o} size={64} square/>
              <div style={{minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',flexWrap:'wrap'}}>
                  <h1 style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',margin:0,color:'var(--foreground)'}}>{o.name}</h1>
                  <RiskBadge risk={o.risk}/>
                </div>
                <div style={{fontSize:'var(--text-base)',color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)',marginTop:'var(--space-1-5)'}}>{o.type} · {o.role}</div>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginTop:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',flexWrap:'wrap'}}>
                  <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><Icon name="pin_loc" size={13}/>{o.juris}</span>
                  <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                  <span>{o.status}</span>
                  {cs && <><span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}><span style={{width:6,height:6,borderRadius:'50%',background:cs.dot}}></span>{cs.op}</span></>}
                </div>
              </div>
            </div>
            <button className="btn btn-secondary" onClick={()=>flash&&flash('Generating entity report…')}><Icon name="file" size={15}/>Report</button>
          </div>
        </div>
      </div>
      <div className="page" style={{paddingTop:'var(--space-6)'}}><TwoCol main={main} side={side}/></div>
    </div>
  );
}

// ===================== router =====================
function EntityProfile({id, setPage, openEntity, flash}){
  if(isOrgId(id)) return <OrgProfile id={id} setPage={setPage} openEntity={openEntity} flash={flash}/>;
  return <SubjectDossier id={id} setPage={setPage} openEntity={openEntity} flash={flash}/>;
}

Object.assign(window, { DOSSIERS, EntityProfile, SubjectDossier, OrgProfile });
