// workspaces.jsx — internal workspace pages (no landing page; nav is a dropdown)

function WsHeader({name, icon, color, tint, setPage, action}){
  // workspace name is the title; the first page of every workspace is its Queue
  return <PageHeader crumbs={[{label:'Queue'}]} title={name} action={action} setPage={setPage}
    tourRoot="ws-header" tour="ws-title" tourAction="ws-action"/>;
}

function WorkspaceDetail({id, setPage, openTask, openCreate, flash, onSearch}){
  const wid = (id==='workspaces') ? 'content' : id;
  const w = (wid==='content') ? CONTENT_WS : (WORKSPACES.find(x=>x.id===wid) || WORKSPACES[0]);
  if(wid==='content') return <ContentWorkspace w={w} setPage={setPage} openCreate={openCreate} flash={flash} onSearch={onSearch}/>;

  return (
    <div className="rise">
      <WsHeader name={w.name} icon={w.icon} color={w.color} tint={w.tint} setPage={setPage}
        action={<button className="btn btn-primary" onClick={openCreate}><Icon name="plus" size={16} sw={2.2}/>New item</button>}/>
      <div className="page" style={{paddingTop:'var(--space-6)'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-4)',marginBottom:'var(--space-6)'}}>
          {[['Active items',w.active,w.color],['Due today',w.today,'var(--destructive)'],['Completed (wk)',Math.round(w.active*0.7),'var(--success)'],['Avg cycle','2.4d','var(--secondary-foreground)']].map(([l,v,c])=>(
            <div key={l} className="card card-pad">
              <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:'var(--secondary-foreground)',marginBottom:'var(--space-2)'}}>{l}</div>
              <div style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',color:c}}>{v}</div>
            </div>
          ))}
        </div>
        {wid==='requests'
          ? <div className="card card-pad"><SectionHead title="All Requests" icon="inbox"/><RequestsTableFull/></div>
          : (
          <div className="card card-pad">
            <SectionHead title="Recent items" sub={`Latest in ${w.name}`} icon={w.icon}
              action={<button className="btn btn-secondary" onClick={()=>setPage('tasks')}>Open board<Icon name="arrow_right" size={14}/></button>}/>
            <div style={{display:'flex',flexDirection:'column'}}>
              {TASKS.filter((t,i)=> i%2 === (wid==='teams'?1:0)).slice(0,6).map((t,i)=>(
                <div key={t.id} onClick={()=>openTask(t.id)} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-1-5)',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8}}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--background)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <span style={{width:8,height:8,borderRadius:'50%',background:STATUS[t.col].color}}></span>
                  <span style={{flex:1,fontSize:'var(--text-base)',fontWeight:'var(--weight-medium)',color:'var(--foreground)'}}>{t.file}</span>
                  {t.tags.slice(0,2).map(tg=><Tag key={tg} k={tg} sm/>)}
                  <StatusPill k={t.col}/>
                  <AvatarStack ids={t.assignees} size={24} max={2}/>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------- Content workspace (search + browse + folders) ----------------
function ContentWorkspace({w, setPage, openCreate, flash, onSearch, embed, openPerson, openDevice, openTopic, openEntity, onAISearch}){
  const aiModeOn = labActive('ai_search_mode');
  const [aiPick,setAi]=React.useState(false);
  const ai = aiModeOn && aiPick;
  const [browse,setBrowse]=React.useState('Searches');
  const [query,setQuery]=React.useState('');
  const [filter,setFilter]=React.useState('');
  const [gv,setGv]=React.useState('card');
  React.useEffect(()=>{ if(browse!=='Folders' && gv==='expanded') setGv('card'); },[browse]); // expanded is a Folders-only view
  const [favOnly,setFavOnly]=React.useState(false);
  const [folderF,setFolderF]=React.useState(FOLDER_FILTER_DEFAULT);
  const [favs,setFavs]=React.useState(()=>{const o={};FOLDERS.forEach(f=>{if(f.fav)o[f.id]=true;});return o;});
  const toggleFav=id=>setFavs(s=>({...s,[id]:!s[id]}));
  const tryChips=['Q3 campaign','Brand assets','Hero video'];
  const [qbOpen,setQbOpen]=React.useState(false);
  const go=()=>{ if(ai && onAISearch){ onAISearch(query); } else { onSearch&&onSearch(query); } };

  return (
    <div className={embed?'':'rise'}>
      {!embed && <WsHeader name="Content" icon={w.icon} color={w.color} tint={w.tint} setPage={setPage}/>}

      {/* search hero */}
      <div style={{position:'relative',overflow:'hidden'}}>
        <HeroPattern opacity={0.6}/>
        <div className="page" style={{position:'relative',zIndex:1,paddingTop:embed?18:30,paddingBottom:embed?26:32}}>
          <div style={{maxWidth:760,margin:'0 auto',textAlign:'center'}}>
            {!embed && <h2 style={{fontSize:'var(--text-2xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.035em',margin:0,color:'var(--foreground)'}}>
              What are you <span className="grad-text">looking for?</span>
            </h2>}
            {!embed && <div className="sec" style={{fontSize:'var(--text-base)',margin:'var(--space-2-5) 0 0',display:'flex',flexWrap:'wrap',gap:'var(--space-2)',alignItems:'center',justifyContent:'center'}}>
              <span>Type a topic, name, or keyword — or browse below.</span>
              <span style={{color:'var(--ink-4)'}}>Try:</span>
              {tryChips.map(c=>(
                <button key={c} onClick={()=>onSearch&&onSearch(c)} className="chip" style={{background:'rgba(255,255,255,.7)'}}>{c}</button>
              ))}
            </div>}

            {/* D-158: on Content Explorer the search opens with a question and a hint */}
            {embed && <div className="ex-ask">
              <h2 className="ex-ask__q">What are you looking for?</h2>
              <p className="ex-ask__sub">Search file names and contents, folders, people and devices.</p>
            </div>}
            {/* D-157: the search field is a fully rounded pill; its options sit on the page beneath it */}
            <div data-tour="explore-search" style={{marginTop:embed?0:22,textAlign:'left'}}>
              <div className="ex-search">
                <Icon name={ai?'sparkle':'search'} size={20} style={{color:ai?'var(--secondary-foreground)':'var(--muted-foreground)',flex:'none'}}/>
                <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()} placeholder={ai?'Ask anything about your content…':'Search files, folders & people…'}
                  style={{flex:1,border:0,outline:'none',fontSize:'var(--text-md)',fontFamily:'inherit',background:'transparent',color:'var(--foreground)'}}/>
                {aiModeOn &&
                <button onClick={()=>setAi(a=>!a)} title="Toggle AI search" style={{display:'flex',padding:ai?'1.5px':0,borderRadius:999,
                  border:ai?'0':'1px solid var(--border-strong)',background:ai?'var(--logo-grad)':'#fff',cursor:'pointer',transition:'.15s',flex:'none'}}>
                  <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',height:ai?25:28,padding:'0 var(--space-3)',borderRadius:999,background:'#fff',
                    fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:ai?'var(--foreground)':'var(--muted-foreground)',transition:'.15s'}}>
                    <Icon name="sparkle" size={15} style={{color:ai?'var(--secondary-foreground)':'var(--ink-4)'}}/>AI Mode
                  </span>
                </button>}
                <button aria-label="Search" title="Search" className="btn btn-primary btn-icon ex-search__go" onClick={go}><Icon name="arrow_right" size={17} sw={2.2}/></button>
              </div>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'var(--space-3) 0 0'}}>
                <label style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',cursor:'pointer',minWidth:0,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
                  <input type="checkbox" defaultChecked style={{accentColor:'var(--primary)',width:14,height:14,flex:'none'}}/>Search within file contents
                </label>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',fontSize:'var(--text-sm)',flexShrink:0,marginLeft:'var(--space-3-5)'}}>
                  <button className="linkish" aria-haspopup="dialog" onClick={()=>setQbOpen(true)} style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',whiteSpace:'nowrap',border:0,background:'transparent',padding:0,font:'inherit',cursor:'pointer'}}><Icon name="filter" size={13}/>Query builder</button>
                  {qbOpen && <QueryBuilderModal initial={query.trim()||undefined} onClose={()=>setQbOpen(false)} onSearch={(nq)=>{ setQuery(nq); onSearch&&onSearch(nq); }}/>}
                  <span style={{width:1,height:13,background:'var(--border-strong)'}}></span>
                  <span className="linkish" style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',whiteSpace:'nowrap'}}><Icon name="history" size={13}/>Search History</span>
                  {sdInvGlobal() && <React.Fragment><span style={{width:1,height:13,background:'var(--border-strong)'}}></span><SdAskEntry/></React.Fragment>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{borderTop:'1px solid var(--border)'}}>
        <div className="page" style={{paddingTop:'var(--space-6)'}}>
          {/* browse bar */}
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',flexWrap:'wrap',marginBottom:'var(--space-5)'}}>
            {/* D-147: the host takes the row's free space, so the toggle measures real room and only folds into ⋮ when it truly runs out */}
            <div data-tour="explore-browse" style={{flex:'1 1 auto',minWidth:0,maxWidth:'100%',display:'flex'}}>
              <SegControl tabs label="Browse" value={browse} onChange={setBrowse}
                options={[['Searches','search'],['Folders','folder'],['Devices','device'],['People','users'],...(sdVariant()!=='analyze'?[['Datasets','database']]:[]),...(labActive('map_search')?[['Map','globe']]:[])].map(([b,ic])=>[b,b,ic])}/>
            </div>
            {browse!=='Searches' && browse!=='Map' && <React.Fragment>
            {browse==='Folders'
              ? <FolderFilters value={folderF} onChange={setFolderF}/>
              : <button onClick={()=>setFavOnly(v=>!v)} aria-pressed={favOnly} className="btn btn-secondary"><Icon name={favOnly?'star_fill':'star'} size={15}/>Favorites</button>}
            <SegControl iconOnly label="Layout" value={gv} onChange={setGv} options={[['card','Card view','grid'],['list','List view','list'],...(browse==='Folders'?[['expanded','Expanded view','layers']]:[])]}/>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',height:34,padding:'0 var(--space-3)',width:230,border:'1px solid var(--border-strong)',background:'#fff',borderRadius:8}}>
              <Icon name="search" size={15} style={{color:'var(--muted-foreground)'}}/>
              <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder={`Filter ${browse.toLowerCase()}…`}
                style={{flex:1,border:0,outline:'none',fontSize:'var(--text-sm)',fontFamily:'inherit',background:'transparent'}}/>
            </div>
            </React.Fragment>}
          </div>

          {browse==='Searches' && <SearchesBoard onSearch={onSearch} flash={flash}/>}
          {browse==='Map' && labActive('map_search') && <div style={{margin:'0 calc(-1 * var(--space-6))'}}><MapSearch flash={flash} setPage={setPage}/></div>}
          {browse==='Folders' && <FolderGrid filter={filter} setPage={setPage} flash={flash} view={gv} ff={folderF} resetFilters={()=>setFolderF(FOLDER_FILTER_DEFAULT)} favs={favs} toggleFav={toggleFav}/>}
          {browse==='Devices' && <DeviceGrid filter={filter} flash={flash} openDevice={openDevice} view={gv} favOnly={favOnly} favs={favs} toggleFav={toggleFav}/>}
          {browse==='Datasets' && <DatasetsGrid filter={filter}/>}
          {browse==='People' && <EntitiesGrid filter={filter} flash={flash} openEntity={openEntity} view={gv} favOnly={favOnly} favs={favs} toggleFav={toggleFav}/>}
        </div>
      </div>
    </div>
  );
}

// expanded folder card: metric tiles, AI summary, review table
function FolderExpanded({f}){
  if(!f.files) return <div style={{padding:'var(--space-5) var(--space-3)',borderRadius:9,border:'1px dashed var(--border-strong)',textAlign:'center',fontSize:'var(--text-sm)',color:'var(--muted-foreground)'}}>Empty folder — no files yet.</div>;
  const d = fdData(f);
  const topicsN = d.topics.filter(t=>t.n>=Math.max(2, f.files*.2)).length;
  const typesN = d.comp.filter(n=>n>0).length;
  const pct = n => Math.round(n/f.files*100);
  const main = FD_COMPOSITION[d.comp.indexOf(Math.max(...d.comp))].label.toLowerCase();
  const tiles = [
    {icon:'files', label:'Files', value:f.files},
    {icon:'star', label:'Topics', value:topicsN},
    {icon:'layers', label:'File types', value:typesN},
  ];
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'var(--space-2)'}}>
        {tiles.map(t=>(
          <div key={t.label} style={{padding:'var(--space-2-5) var(--space-2-5) var(--space-2-5)',borderRadius:9,background:'var(--background)',border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'var(--space-1-5)',minWidth:0}}>
            <span style={{width:32,height:32,borderRadius:9,background:'var(--primary-tint)',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name={t.icon} size={17}/></span>
            <span style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em',lineHeight:1,color:'var(--foreground)'}}>{t.value}</span>
            <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>{t.label}</span>
          </div>
        ))}
      </div>
      <div>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'#5B4DAE',marginBottom:'var(--space-1)'}}><Icon name="sparkle" size={12}/>AI summary</div>
        <p style={{margin:0,fontSize:'var(--text-sm)',lineHeight:1.55,color:'var(--secondary-foreground)'}}>
          Mostly {main}{f.bucket?' across '+f.children.length+' folders':''}, centred on {d.topics[0].t.toLowerCase()} and {d.topics[1].t.toLowerCase()}. {pct(d.review[0])}% marked valuable; {d.review[2]} still to review.
        </p>
      </div>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:'var(--text-sm)'}}>
        <caption style={{textAlign:'left',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)',paddingBottom:'var(--space-1)'}}>Review breakdown</caption>
        <tbody>
          {FD_REVIEW.map((x,i)=>(
            <tr key={x.id} style={{borderTop:'1px solid var(--border)'}}>
              <td style={{padding:'var(--space-1-5) 0'}}><span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-2)',color:'var(--secondary-foreground)'}}><span aria-hidden="true" style={{width:8,height:8,borderRadius:2,background:x.color}}></span>{x.label}</span></td>
              <td style={{padding:'var(--space-1-5) 0',textAlign:'right',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontVariantNumeric:'tabular-nums',width:48}}>{d.review[i]}</td>
              <td style={{padding:'var(--space-1-5) 0',textAlign:'right',color:'var(--muted-foreground)',fontVariantNumeric:'tabular-nums',width:44}}>{pct(d.review[i])}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Folders: filters popup ----
const FOLDER_FILTER_DEFAULT = {fav:false, hideEmpty:false, kind:'all', owners:[], updated:'any', review:'any', translation:false};
const FF_UPDATED = [['any','Any time'],['week','Past week'],['month','Past month']];
const FF_REVIEW = [['any','Any'],['todo','Mostly unreviewed'],['done','Mostly reviewed'],['valuable','Has valuable files']];
function folderFilterCount(ff){
  return (ff.fav?1:0)+(ff.hideEmpty?1:0)+(ff.kind!=='all'?1:0)+ff.owners.length+(ff.updated!=='any'?1:0)+(ff.review!=='any'?1:0)+(ff.translation?1:0);
}
function folderDaysAgo(f){ // "Jun 5" / "May 30" relative to the prototype's today (Jun 6, 2026)
  const d = new Date(f.updated+' 2026'); return isNaN(d) ? 99 : Math.round((new Date('Jun 6 2026') - d)/864e5);
}
function folderMatches(f, ff, favs){
  if(ff.fav && !favs[f.id]) return false;
  if(ff.hideEmpty && !f.files) return false;
  if(ff.kind==='bucket' && !f.bucket) return false;
  if(ff.kind==='folder' && f.bucket) return false;
  if(ff.owners.length && !ff.owners.includes(f.owner)) return false;
  if(ff.updated==='week' && folderDaysAgo(f)>7) return false;
  if(ff.updated==='month' && folderDaysAgo(f)>31) return false;
  if(ff.review!=='any' || ff.translation){
    if(!f.files) return false;
    const r = fdData(f).review, un = r[2]/f.files;
    if(ff.review==='todo' && un<=.5) return false;
    if(ff.review==='done' && un>.5) return false;
    if(ff.review==='valuable' && !r[0]) return false;
    if(ff.translation && !(hashStr(f.name)%3)) return false;
  }
  return true;
}
function FolderFilters({value:ff, onChange}){
  const [open,setOpen]=React.useState(false);
  const ref=React.useRef();
  useClickOutside(ref,()=>setOpen(false));
  const n = folderFilterCount(ff);
  const set = patch=>onChange({...ff,...patch});
  const owners = [...new Set(FOLDERS.map(f=>f.owner))].filter(Boolean);
  const head = t=><div className="eyebrow" style={{margin:'var(--space-3) 0 var(--space-1-5)'}}>{t}</div>;
  const toggleRow = (label, on, onClick, icon)=>(
    <label style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-1-5) 0',cursor:'pointer',fontSize:'var(--text-sm)',color:'var(--foreground)'}}>
      {icon}<span style={{flex:1}}>{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={onClick} style={{width:16,height:16,accentColor:'var(--accent)',margin:0}}/>
    </label>
  );
  const seg = (opts, cur, key)=><SegControl size="sm" fill label={key} value={cur} onChange={v=>set({[key]:v})} options={opts.map(([id,lb])=>[id,lb])}/>;
  return (
    <div ref={ref} style={{position:'relative'}}>
      <button className="btn btn-secondary" onClick={()=>setOpen(o=>!o)} aria-haspopup="dialog" aria-expanded={open}>
        <Icon name="filter" size={13}/>Filters
        {n>0 && <span style={{minWidth:18,height:18,borderRadius:9,background:'var(--accent)',color:'#fff',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',display:'inline-flex',alignItems:'center',justifyContent:'center',padding:'0 var(--space-1-5)'}}>{n}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label="Folder filters" className="pop card" style={{position:'absolute',top:38,right:0,width:310,padding:'var(--space-1-5) var(--space-4) var(--space-3-5)',zIndex:60,boxShadow:'var(--shadow-lg)',borderRadius:12,maxHeight:'70vh',overflowY:'auto'}}>
          <div style={{display:'flex',alignItems:'center',padding:'var(--space-2) 0 var(--space-0-5)'}}>
            <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',flex:1}}>Filter folders</span>
            {n>0 && <button className="linkish" onClick={()=>onChange(FOLDER_FILTER_DEFAULT)} style={{border:0,background:'transparent',padding:0,fontSize:'var(--text-sm)',fontFamily:'inherit'}}>Reset</button>}
          </div>
          {head('Show')}
          {toggleRow('Favorites only', ff.fav, ()=>set({fav:!ff.fav}), <Icon name={ff.fav?'star_fill':'star'} size={15} style={{color:ff.fav?'var(--brand-gold)':'var(--muted-foreground)'}}/>)}
          {toggleRow('Hide empty folders', ff.hideEmpty, ()=>set({hideEmpty:!ff.hideEmpty}), <Icon name="folder" size={15} style={{color:'var(--muted-foreground)'}}/>)}
          {toggleRow('Has files needing translation', ff.translation, ()=>set({translation:!ff.translation}), <Icon name="translate" size={15} style={{color:'var(--muted-foreground)'}}/>)}
          {head('Type')}
          {seg([['all','All'],['bucket','Buckets'],['folder','Folders']], ff.kind, 'kind')}
          {head('Last updated')}
          {seg(FF_UPDATED, ff.updated, 'updated')}
          {head('Review progress')}
          <div role="radiogroup" aria-label="Review progress">
            {FF_REVIEW.map(([id,lb])=>(
              <label key={id} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-1-5) 0',cursor:'pointer',fontSize:'var(--text-sm)',color:ff.review===id?'var(--foreground)':'var(--secondary-foreground)',fontWeight:ff.review===id?600:400}}>
                <input type="radio" name="ff-review" checked={ff.review===id} onChange={()=>set({review:id})} style={{accentColor:'var(--accent)',margin:0}}/>{lb}
              </label>
            ))}
          </div>
          {head('Owner')}
          {owners.map(o=>(
            <label key={o} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-1-5) 0',cursor:'pointer',fontSize:'var(--text-sm)',color:'var(--foreground)'}}>
              <input type="checkbox" checked={ff.owners.includes(o)} onChange={()=>set({owners:ff.owners.includes(o)?ff.owners.filter(x=>x!==o):[...ff.owners,o]})} style={{width:15,height:15,accentColor:'var(--accent)',margin:0}}/>
              <span className="av" style={{width:20,height:20,fontSize:9,background:(PEOPLE[o]||{}).color}}>{((PEOPLE[o]||{}).name||'?').split(' ').map(x=>x[0]).join('')}</span>
              {(PEOPLE[o]||{}).name||o}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function BucketBadge(){
  return <span className="attr attr--sm" title="A bucket holds several folders" style={{flex:'none'}}>Bucket</span>;
}

function FolderGrid({filter, setPage, flash, view='card', ff=FOLDER_FILTER_DEFAULT, resetFilters, favs={}, toggleFav=()=>{}}){
  const [detail,setDetail]=React.useState(null);
  const list=FOLDERS.filter(f=>f.name.toLowerCase().includes(filter.toLowerCase()) && folderMatches(f, ff, favs));
  if(!list.length) return (
    <div style={{textAlign:'center',padding:'var(--space-10) 0'}}>
      <Empty label={ff.fav && folderFilterCount(ff)===1 ? "No favorite folders yet." : "No folders match these filters."}/>
      {folderFilterCount(ff)>0 && <button className="btn btn-secondary" style={{marginTop:'var(--space-2-5)'}} onClick={resetFilters}><Icon name="x" size={15}/>Clear filters</button>}
    </div>);
  const star=(f)=><FavStar on={!!favs[f.id]} onToggle={()=>toggleFav(f.id)}/>;
  // View Files → search results with this folder as an active filter
  const open=(f)=>{ window.__searchFolder=f.name; setPage('search'); };
  return (
    <React.Fragment>
    {view==='list' ? (
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        {list.map((f,i)=>(
          <div key={f.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-4)',borderTop:i?'1px solid var(--border)':0}}>
            {star(f)}
            <div className="fold-row-name" style={{width:230,flex:'none',minWidth:0}}>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',minWidth:0}}>
                <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{f.name}</span>
                {f.bucket && <BucketBadge/>}
              </div>
              <div className="muted" style={{fontSize:'var(--text-xs)'}}>Updated {f.updated}{f.bucket?' · '+f.children.length+' folders':''}</div>
            </div>
            <div className="fold-row-meta" style={{flex:1,minWidth:0,display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
              <Icon name="files" size={13}/>{f.files} files<span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{f.size}<span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{f.types}
            </div>
            <CardActions stacked viewLabel="View Files" viewIcon="files" onView={()=>open(f)} onDetails={()=>setDetail(f)}/>
          </div>
        ))}
      </div>
    ) : (
      <div className="fold-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'var(--space-4)',paddingBottom:'var(--space-2)'}}>
        {list.map(f=>(
          <div key={f.id} className="card card-hover" style={{padding:'var(--space-4) var(--space-4) var(--space-3-5)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-2-5)'}}>
              <span style={{marginTop:1}}>{star(f)}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',minWidth:0}}>
                  <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{f.name}</span>
                  {f.bucket && <BucketBadge/>}
                </div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1}}>Updated {f.updated}</div>
              </div>
            </div>
            {view==='expanded' ? <FolderExpanded f={f}/> :
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}>
              {f.bucket && <React.Fragment><span style={{display:'flex',alignItems:'center',gap:'var(--space-1)'}}><Icon name="folder" size={13}/>{f.children.length} folders</span><span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span></React.Fragment>}
              <span style={{display:'flex',alignItems:'center',gap:'var(--space-1)'}}><Icon name="files" size={13}/>{f.files} files</span>
              <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{f.size}
              <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{f.types}
            </div>}
            <CardActions viewLabel="View Files" viewIcon="files" onView={()=>open(f)} onDetails={()=>setDetail(f)}/>
          </div>
        ))}
      </div>
    )}
    {detail && <FolderDetailsDrawer folder={detail} fav={!!favs[detail.id]} onToggleFav={()=>toggleFav(detail.id)} onClose={()=>setDetail(null)}
      onBrowse={name=>{ window.__searchFolder=name||detail.name; setDetail(null); setPage('search'); }}
      onTopic={(t,name)=>{ window.__searchFolder=name||detail.name; window.__searchInclude=t; setDetail(null); setPage('search'); }}
      onSearch={(q,name)=>{ window.__searchFolder=name||detail.name; window.__searchInclude=q.topics; window.__searchTypes=q.types; setDetail(null); setPage('search'); }}/>}
    </React.Fragment>
  );
}

// ---- file-type presentation for composition ----
const FT_META = {
  MP4:{label:'Video',color:'var(--brand-gold)',icon:'video'}, MOV:{label:'Video',color:'var(--brand-gold)',icon:'video'},
  AE:{label:'After Effects',color:'var(--cat-violet)',icon:'video'}, PR:{label:'Premiere',color:'var(--cat-violet)',icon:'video'},
  PDF:{label:'PDF',color:'var(--destructive)',icon:'file'}, AI:{label:'Illustrator',color:'var(--brand-gold)',icon:'pen'},
  PSD:{label:'Photoshop',color:'var(--accent)',icon:'image'}, PNG:{label:'Image',color:'var(--info)',icon:'image'},
  JPG:{label:'Image',color:'var(--info)',icon:'image'}, DOCX:{label:'Document',color:'var(--accent)',icon:'file'},
  SRT:{label:'Captions',color:'var(--secondary-foreground)',icon:'text'}, XLSX:{label:'Spreadsheet',color:'var(--success)',icon:'sheet'},
};
function ftMeta(t){ return FT_META[t.toUpperCase()] || {label:t.toUpperCase(),color:'var(--muted-foreground)',icon:'file'}; }

// deterministic small hash from a string
function hashStr(s){ let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; }

// topic pools keyed by name token
const TOPIC_POOL = [
  ['brand',['Brand identity','Logo system','Visual guidelines','Color & type']],
  ['rebrand',['Identity refresh','Legacy assets','Migration plan','Stakeholder review']],
  ['campaign',['Paid social','Launch creative','Channel plan','A/B variants']],
  ['hero',['Homepage hero','Messaging tests','Above-the-fold','Conversion']],
  ['localization',['FR / DE locales','Subtitles','Copy adaptation','Region QA']],
  ['localiz',['FR / DE locales','Subtitles','Copy adaptation','Region QA']],
  ['social',['Reels','Story templates','Community','Scheduling']],
  ['report',['Annual report','Infographics','Data viz','Print specs']],
  ['investor',['Narrative deck','Financials','Disclaimers','Diligence']],
  ['podcast',['Cover art','Episode assets','Audiograms','Distribution']],
];
function topicsFor(f){
  const n=f.name.toLowerCase();
  let topics=[];
  for(const [k,arr] of TOPIC_POOL){ if(n.includes(k)){ topics=arr; break; } }
  if(!topics.length) topics=['Creative assets','Working files','Deliverables','Review history'];
  return topics;
}

function CollectionDetails({folder:f, onClose, onOpen}){

  const owner = PEOPLE[f.owner] || {name:f.owner,initials:'?',color:'var(--muted-foreground)'};
  const types = f.types.split(',').map(s=>s.trim()).filter(Boolean);
  // distribute file count across types using deterministic weights
  const seed = hashStr(f.name);
  const weights = types.map((t,i)=> 3 + ((seed>>(i*3)) & 7)); // 3..10
  const wsum = weights.reduce((a,b)=>a+b,0);
  let remaining = f.files;
  const comp = types.map((t,i)=>{
    const cnt = i===types.length-1 ? remaining : Math.max(1, Math.round(f.files*weights[i]/wsum));
    remaining -= cnt;
    return {t, ...ftMeta(t), count: Math.max(0,cnt)};
  });
  const compTotal = comp.reduce((a,b)=>a+b.count,0) || 1;
  const topics = topicsFor(f);
  // contributors: owner + a couple others, deterministic
  const others = PL.filter(p=>p.id!==f.owner);
  const contribs = [owner, others[seed%others.length], others[(seed>>4)%others.length]]
    .filter((p,i,arr)=>p && arr.findIndex(x=>x.id===p.id || x.name===p.name)===i);
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const startMo = months[seed%5]; // within first 5 months
  const reviews = 6 + (seed%14);
  const pending = seed%4;

  function Stat({label,value,sub}){
    return (
      <div style={{flex:1,border:'1px solid var(--border)',borderRadius:11,padding:'var(--space-3) var(--space-3-5)',background:'var(--background)'}}>
        <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)',letterSpacing:'.02em'}}>{label}</div>
        <div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em',color:'var(--foreground)',marginTop:'var(--space-1)'}}>{value}</div>
        {sub&&<div style={{fontSize:'var(--text-xs)',color:'var(--ink-4)',marginTop:1}}>{sub}</div>}
      </div>
    );
  }
  function Section({label,sub,children}){
    return (
      <div style={{padding:'var(--space-5) var(--space-6)',borderTop:'1px solid var(--border)'}}>
        <div style={{display:'flex',alignItems:'baseline',gap:'var(--space-2)',marginBottom:'var(--space-3-5)'}}>
          <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)'}}>{label}</span>
          {sub&&<span style={{fontSize:'var(--text-xs)',color:'var(--ink-4)'}}>{sub}</span>}
        </div>
        {children}
      </div>
    );
  }

  return (
    <Dialog side="right" size={456} label={f.name} onClose={onClose}>
        {/* header */}
        <div style={{padding:'var(--space-5) var(--space-6) var(--space-4)',borderBottom:'1px solid var(--border)'}}>
          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'var(--space-3)',marginBottom:'var(--space-3-5)'}}>
            <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)'}}>Collection details</span>
            <button className="btn btn-ghost btn-icon" onClick={onClose} title="Close"><Icon name="x" size={17}/></button>
          </div>
          <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3-5)'}}>
            <span style={{width:42,height:42,borderRadius:11,background:withAlpha(f.color,'1a'),color:f.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="collections" size={21}/></span>
            <div style={{flex:1,minWidth:0}}>
              <h2 style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em',margin:0,color:'var(--foreground)',lineHeight:1.25}}>{f.name}</h2>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>
                <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)'}}><span className="av" data-person={f.owner} style={{width:18,height:18,fontSize:8}}>{owner.initials}</span>{owner.name}</span>
                <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>Updated {f.updated}
              </div>
            </div>
          </div>
        </div>

        <div style={{flex:1,overflowY:'auto'}}>
          {/* summary */}
          <Section label="Summary">
            <p style={{fontSize:'var(--text-base)',lineHeight:1.6,color:'var(--secondary-foreground)',margin:0,textWrap:'pretty'}}>
              <b style={{color:'var(--foreground)',fontWeight:'var(--weight-semibold)'}}>{f.name}</b> holds <b style={{color:'var(--foreground)',fontWeight:'var(--weight-semibold)'}}>{f.files} files</b> ({f.size}) spanning {types.map(t=>ftMeta(t).label.toLowerCase()).join(', ')}. Owned by {owner.name.split(' ')[0]}, it has been active since {startMo} with steady review activity. {pending? `${pending} item${pending>1?'s':''} still need a first-pass review.` : 'All items have had a first-pass review.'}
            </p>
          </Section>

          {/* quick stats */}
          <Section label="At a glance">
            <div style={{display:'flex',gap:'var(--space-2-5)'}}>
              <Stat label="Files" value={f.files}/>
              <Stat label="Size" value={f.size}/>
              <Stat label="Reviews" value={reviews} sub={pending?`${pending} pending`:'all done'}/>
            </div>
          </Section>

          {/* topics */}
          <Section label="Topics" sub="auto-extracted">
            <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-2)'}}>
              {topics.map(t=>(
                <span key={t} style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',height:28,padding:'0 var(--space-3)',borderRadius:999,
                  border:'1px solid var(--border-strong)',background:'#fff',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:'var(--secondary-foreground)'}}>
                  <span style={{width:6,height:6,borderRadius:'50%',background:f.color}}></span>{t}</span>
              ))}
            </div>
          </Section>

          {/* composition */}
          <Section label="Collection composition" sub={`${types.length} file types`}>
            <div style={{display:'flex',height:9,borderRadius:6,overflow:'hidden',marginBottom:'var(--space-4)'}}>
              {comp.map((c,i)=>(<span key={i} style={{width:(c.count/compTotal*100)+'%',background:c.color}}></span>))}
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
              {comp.map((c,i)=>{
                const pct=Math.round(c.count/compTotal*100);
                return (
                  <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
                    <span style={{width:28,height:28,borderRadius:8,background:withAlpha(c.color,'1a'),color:c.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={c.icon} size={15}/></span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:'flex',justifyContent:'space-between',gap:'var(--space-2)',fontSize:'var(--text-sm)'}}>
                        <span style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{c.label}</span>
                        <span style={{color:'var(--muted-foreground)'}}>{c.count} &middot; {pct}%</span>
                      </div>
                      <div style={{height:5,borderRadius:3,background:'var(--border)',marginTop:'var(--space-1-5)',overflow:'hidden'}}>
                        <div style={{width:pct+'%',height:'100%',background:c.color,borderRadius:3}}></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>

          {/* contributors */}
          <Section label="Contributors" sub={`${contribs.length} people`}>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
              {contribs.map((p,i)=>(
                <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2) var(--space-0-5)'}}>
                  <span className="av" data-person={p.id} style={{width:30,height:30,fontSize:11}}>{p.initials}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:'var(--foreground)'}}>{p.name}</div>
                    <div style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}>{p.role||'Contributor'}</div>
                  </div>
                  {i===0&&<span className="attr">Owner</span>}
                </div>
              ))}
            </div>
          </Section>

          {/* metadata */}
          <Section label="Metadata">
            <div style={{display:'flex',flexDirection:'column'}}>
              {[['Collection ID',f.id.toUpperCase()+'-'+(seed%9000+1000)],['Created',startMo+' 2024'],['Last updated',f.updated+', 2024'],['Storage',f.size],['Visibility','Team \u00B7 Operations'],['Retention','Standard \u2014 7 years']].map(([k,v])=>(
                <div key={k} style={{display:'flex',justifyContent:'space-between',gap:'var(--space-3-5)',padding:'var(--space-2-5) var(--space-0-5)',borderBottom:'1px solid var(--border)',fontSize:'var(--text-sm)'}}>
                  <span style={{color:'var(--muted-foreground)'}}>{k}</span>
                  <span style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)',textAlign:'right'}}>{v}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* footer */}
        <div style={{borderTop:'1px solid var(--border)',padding:'var(--space-3-5) var(--space-6)',display:'flex',gap:'var(--space-2-5)'}}>
          <button className="btn btn-primary" style={{flex:1}} onClick={onOpen}><Icon name="files" size={16}/>View Files</button>
          <button className="btn btn-secondary" onClick={onClose}><Icon name="x" size={15}/>Close</button>
        </div>
      </Dialog>
  );
}

function DeviceGrid({filter, flash, openDevice, view='card', favs={}, toggleFav=()=>{}, favOnly=false}){
  const f=filter.toLowerCase();
  const list=DEVICES.filter(d=>(d.name.toLowerCase().includes(f) || d.ev.toLowerCase().includes(f) || (d.imei||'').toLowerCase().includes(f) || DEVICE_TYPE[d.type].label.toLowerCase().includes(f)) && (!favOnly || favs[d.id]));
  const [detail,setDetail]=React.useState(null);
  if(!list.length) return <Empty label={favOnly?"No favorite devices yet.":"No devices match your filter."}/>;
  return (
    <React.Fragment>
    {view==='list' ? (
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        {list.map((d,i)=>{ const ty=DEVICE_TYPE[d.type], stt=DEVICE_STATUS[d.status];
          return (
          <div key={d.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-4)',borderTop:i?'1px solid var(--border)':0}}>
            <FavStar on={!!favs[d.id]} onToggle={()=>toggleFav(d.id)} size={16}/>
            <span style={{width:36,height:36,borderRadius:9,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={ty.icon} size={18}/></span>
            <div style={{width:214,flex:'none',minWidth:0}}>
              <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontFamily:'ui-monospace,Menlo,monospace',letterSpacing:'-.01em',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}} title={'IMEI '+d.imei}>{d.imei}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',display:'flex',alignItems:'center',gap:'var(--space-1-5)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}><span style={{fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)'}}>{d.name}</span><span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)',flex:'none'}}></span>{ty.label}<span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)',flex:'none'}}></span><span style={{fontFamily:'ui-monospace,Menlo,monospace'}}>{d.ev}</span></div>
            </div>
            <span className="pill" style={{background:stt.tint,color:stt.color,flex:'none'}}>{stt.label}</span>
            <div style={{flex:1,minWidth:0,fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
              {d.status==='locked'?'Not imaged':`${d.files?d.files.toLocaleString()+' files · ':''}${d.os}`}
            </div>
            <CardActions stacked viewLabel="View" onView={()=>openDevice&&openDevice(d.id)} onDetails={()=>setDetail(d)}/>
          </div>);
        })}
      </div>
    ) : (
      <div className="card-grid4" style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:'var(--space-4)',paddingBottom:'var(--space-2)'}}>
        {list.map(d=>{ const ty=DEVICE_TYPE[d.type], stt=DEVICE_STATUS[d.status];
          return (
          <div key={d.id} className="card card-hover card-pad" style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2)'}}>
              <span style={{width:38,height:38,borderRadius:10,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={ty.icon} size={19}/></span>
              <FavStar on={!!favs[d.id]} onToggle={()=>toggleFav(d.id)}/>
            </div>
            <div>
              <div style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--ink-4)'}}>IMEI</div>
              <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',fontFamily:'ui-monospace,Menlo,monospace',letterSpacing:'-.01em',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',marginTop:'var(--space-0-5)'}} title={'IMEI '+d.imei}>{d.imei}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}>
                <span style={{fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)'}}>{d.name}</span>
                <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{ty.label}
                {d.encrypted && <Icon name="lock" size={11} style={{color:'var(--ink-4)'}}/>}
              </div>
            </div>
            <div style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',display:'flex',alignItems:'center',gap:'var(--space-1-5)',flexWrap:'wrap'}}>
              <span style={{fontFamily:'ui-monospace,Menlo,monospace',color:'var(--muted-foreground)'}}>{d.ev}</span><span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
              <Icon name="files" size={13} style={{color:'var(--ink-4)'}}/>{d.files?`${d.files.toLocaleString()} files`:'Not imaged'}<span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>{d.os}
            </div>
            <CardActions viewLabel="View" onView={()=>openDevice&&openDevice(d.id)} onDetails={()=>setDetail(d)}/>
          </div>);
        })}
      </div>
    )}
    {detail && <DeviceQuickDetails d={detail} onClose={()=>setDetail(null)} onView={()=>{setDetail(null);openDevice&&openDevice(detail.id);}}/>}
    </React.Fragment>
  );
}

function DeviceQuickDetails({d, onClose, onView}){
  const ty=DEVICE_TYPE[d.type], stt=DEVICE_STATUS[d.status], cust=PEOPLE[d.custodian];
  return (
    <InfoModal title={d.name} sub={ty.label+' · '+d.model} icon={ty.icon} onClose={onClose} onView={onView} viewLabel="Open device" viewIcon="arrow_right">
      <InfoSection title="Status"><span className="pill" style={{background:stt.tint,color:stt.color}}>{stt.label}</span></InfoSection>
      <InfoSection title="Details">
        <InfoRows rows={[
          ['Evidence #', d.ev],
          ['IMEI', d.imei],
          ['Files extracted', d.files?d.files.toLocaleString():'—'],
          ['Storage', d.status==='locked'?'—':`${d.size} of ${d.cap} (${d.used}%)`],
          ['Operating system', d.os],
          d.apps ? ['Apps', d.apps] : null,
          ['Encryption', d.encrypted?'Encrypted':'Not encrypted'],
          ['Serial', d.serial],
          ['Custodian', cust?cust.name:'—'],
          ['Location', d.loc],
          ['Acquired', d.acquired],
          ['Last activity', d.last],
        ]}/>
      </InfoSection>
    </InfoModal>
  );
}

function PeopleGrid({filter, flash, openPerson, view='card', favs={}, toggleFav=()=>{}, favOnly=false}){
  const f=filter.toLowerCase();
  const list=PL.filter(p=>(p.name.toLowerCase().includes(f) || p.role.toLowerCase().includes(f) || (p.company||'').toLowerCase().includes(f) || (p.relType||'').toLowerCase().includes(f)) && (!favOnly || favs[p.id]));
  const [detail,setDetail]=React.useState(null);
  if(!list.length) return <Empty label={favOnly?"No favorite people yet.":"No people match your filter."}/>;
  // content people (not app users) → flat disabled-gray avatar, no presence indicator
  const gAv=(p,size)=>(
    <span className="av" style={{width:size,height:size,background:'var(--border)',color:'var(--secondary-foreground)',fontSize:Math.round(size*0.38),boxShadow:'none',flex:'none'}}>{p.initials}</span>
  );
  return (
    <React.Fragment>
    {view==='list' ? (
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        {list.map((p,i)=>{ const rs=REL_STATUS[p.rel]||REL_STATUS.active;
          return (
          <div key={p.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3) var(--space-4)',borderTop:i?'1px solid var(--border)':0}}>
            <FavStar on={!!favs[p.id]} onToggle={()=>toggleFav(p.id)} size={16}/>
            {gAv(p,36)}
            <div style={{width:200,flex:'none',minWidth:0}}>
              <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{p.name}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{p.relType} · {p.company}</div>
            </div>
            <span className="pill pill--sm" style={{background:rs.tint,color:rs.color,flex:'none'}}>{rs.label}</span>
            <div style={{flex:1,minWidth:0,fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
              {p.value||'—'} · {p.meetings} meetings · next {p.next}
            </div>
            <CardActions stacked viewLabel="View" onView={()=>openPerson&&openPerson(p.id)} onDetails={()=>setDetail(p)}/>
          </div>);
        })}
      </div>
    ) : (
      <div className="card-grid4" style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:'var(--space-4)',paddingBottom:'var(--space-2)'}}>
        {list.map(p=>{
          const rs=REL_STATUS[p.rel]||REL_STATUS.active;
          const days=daysUntil(p.contractEnd);
          return (
          <div key={p.id} className="card card-hover card-pad" style={{display:'flex',flexDirection:'column',gap:'var(--space-3-5)'}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3)'}}>
              {gAv(p,44)}
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{p.name}</div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{p.relType} · {p.company}</div>
              </div>
              <span className="pill pill--sm" style={{background:rs.tint,color:rs.color,flex:'none'}}>{rs.label}</span>
              <FavStar on={!!favs[p.id]} onToggle={()=>toggleFav(p.id)}/>
            </div>
            <div style={{display:'flex',gap:0,paddingTop:'var(--space-3)',borderTop:'1px solid var(--border)'}}>
              <div style={{flex:1,textAlign:'center',minWidth:0}}>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',letterSpacing:'-.01em',whiteSpace:'nowrap'}}>{p.value||'—'}</div>
                <div style={{fontSize:'var(--text-xs)',color:'var(--ink-4)',fontWeight:'var(--weight-medium)',marginTop:1}}>Contract</div>
              </div>
              <div style={{width:1,background:'var(--border)'}}></div>
              <div style={{flex:1,textAlign:'center',minWidth:0}}>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',whiteSpace:'nowrap',color:days==null?'var(--ink-4)':(p.rel==='renewal'?'var(--brand-gold)':'var(--foreground)')}}>{days==null?'—':days+'d'}</div>
                <div style={{fontSize:'var(--text-xs)',color:'var(--ink-4)',fontWeight:'var(--weight-medium)',marginTop:1}}>To renewal</div>
              </div>
              <div style={{width:1,background:'var(--border)'}}></div>
              <div style={{flex:1,textAlign:'center',minWidth:0}}>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',letterSpacing:'-.01em'}}>{p.meetings}</div>
                <div style={{fontSize:'var(--text-xs)',color:'var(--ink-4)',fontWeight:'var(--weight-medium)',marginTop:1}}>Meetings</div>
              </div>
            </div>
            <CardActions viewLabel="View" onView={()=>openPerson&&openPerson(p.id)} onDetails={()=>setDetail(p)}/>
          </div>);
        })}
      </div>
    )}
    {detail && <PersonQuickDetails p={detail} onClose={()=>setDetail(null)} onView={()=>{setDetail(null);openPerson&&openPerson(detail.id);}}/>}
    </React.Fragment>
  );
}

function PersonQuickDetails({p, onClose, onView}){
  const rs=REL_STATUS[p.rel]||REL_STATUS.active, owner=p.owner?PEOPLE[p.owner]:null;
  const days=daysUntil(p.contractEnd);
  return (
    <InfoModal title={p.name} sub={p.role+' · '+p.company} icon="user" onClose={onClose} onView={onView} viewLabel="Open profile" viewIcon="user">
      <InfoSection title="Relationship">
        <div style={{display:'flex',gap:'var(--space-2)',flexWrap:'wrap'}}>
          <span className="pill" style={{background:rs.tint,color:rs.color}}>{rs.label}</span>
          <span className="attr">{p.relType}</span>
        </div>
      </InfoSection>
      <InfoSection title="Details">
        <InfoRows rows={[
          ['Role', p.role],
          ['Department', p.dept],
          ['Company', p.company],
          ['Contract value', p.value||'—'],
          p.contractEnd ? ['Renewal', `${p.contractEnd}${days!=null?` · in ${days}d`:''}`] : null,
          ['Managed by', owner?owner.name:'In‑house'],
          ['Meetings logged', p.meetings],
          ['Next meeting', p.next],
          ['Location', p.location],
          ['Email', p.email],
        ]}/>
      </InfoSection>
    </InfoModal>
  );
}

function Empty({label}){
  return (
    <div className="card" style={{padding:'var(--space-12) var(--space-5)',textAlign:'center',border:'1.5px dashed var(--border-strong)',background:'var(--background)'}}>
      <Icon name="search" size={26} style={{color:'var(--ink-4)'}}/>
      <div style={{fontSize:'var(--text-base)',color:'var(--muted-foreground)',marginTop:'var(--space-2)',fontWeight:'var(--weight-medium)'}}>{label}</div>
    </div>
  );
}

function RequestsTableFull(){
  return (
    <table className="tbl">
      <thead><tr><th>Request</th><th>Type</th><th>Submitted</th><th>Status</th><th>Reviewer</th><th>Due</th></tr></thead>
      <tbody>
        {REQUESTS.map(r=>{const s=REQ_STATUS[r.status];return(
          <tr key={r.id}>
            <td style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{r.name}<span className="muted" style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-regular)',marginLeft:'var(--space-1-5)'}}>{r.id}</span></td>
            <td><span className="attr">{r.type}</span></td>
            <td>{r.submitted}</td>
            <td><span className="pill" style={{background:s.tint,color:s.color}}>{r.status}</span></td>
            <td><div style={{display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Avatar id={r.reviewer} size={22}/><span style={{fontSize:'var(--text-sm)'}}>{PEOPLE[r.reviewer].name.split(' ')[0]}</span></div></td>
            <td style={{fontWeight:'var(--weight-medium)'}}>{r.due}</td>
          </tr>);})}
      </tbody>
    </table>
  );
}

function CreateModal({onClose, onCreate}){
  const [file,setFile]=React.useState('');
  const [col,setCol]=React.useState('backlog');
  const [pri,setPri]=React.useState('med');
  const [tags,setTags]=React.useState(['campaign']);
  const [assignees,setAssignees]=React.useState(['tyler']);
  function toggle(arr,set,v){set(arr.includes(v)?arr.filter(x=>x!==v):[...arr,v]);}
  function submit(){
    onCreate({id:'T-'+Math.floor(Math.random()*900+100),file:file||'Untitled task',col,due:'Jun 12',tags:tags.length?tags:['campaign'],assignees:assignees.length?assignees:['tyler'],priority:pri,comments:0,attachments:0,workspace:'Content',desc:''});
    onClose();
  }
  return (
    <Dialog onClose={onClose} size="md" label="Create task">
        <div style={{padding:'var(--space-5) var(--space-6)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
            <span style={{width:32,height:32,borderRadius:9,background:'var(--primary-tint)',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon name="check_square" size={17}/></span>
            <span style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em'}}>Create task</span>
          </div>
          <button aria-label="Close" title="Close" className="btn btn-ghost btn-icon" onClick={onClose}><Icon name="x" size={17}/></button>
        </div>
        <div style={{padding:'var(--space-5) var(--space-6)',display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
          <div>
            <label className="field-label">File / task name</label>
            <input autoFocus value={file} onChange={e=>setFile(e.target.value)} placeholder="e.g. Q4 Launch — Hero Video.mp4"
              style={{width:'100%',height:40,border:'1px solid var(--border-strong)',borderRadius:9,padding:'0 var(--space-3-5)',fontSize:'var(--text-base)',fontFamily:'inherit',outline:'none'}}
              onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border-strong)'}/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-4)'}}>
            <div>
              <label className="field-label">Stage</label>
              <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>{COLUMNS.map(c=><button key={c.id} className={'chip'+(col===c.id?' on':'')} onClick={()=>setCol(c.id)}>{c.label}</button>)}</div>
            </div>
            <div>
              <label className="field-label">Priority</label>
              <div style={{display:'flex',gap:'var(--space-1-5)'}}>{Object.entries(PRIORITY).map(([k,p])=><button key={k} className={'chip'+(pri===k?' on':'')} onClick={()=>setPri(k)}>{p.label}</button>)}</div>
            </div>
          </div>
          <div>
            <label className="field-label">Tags</label>
            <div style={{display:'flex',gap:'var(--space-1-5)',flexWrap:'wrap'}}>{Object.keys(TAGS).map(k=>(
              <button key={k} onClick={()=>toggle(tags,setTags,k)} aria-pressed={tags.includes(k)} className={'chip'+(tags.includes(k)?' on':'')}>{TAGS[k].label}</button>
            ))}</div>
          </div>
          <div>
            <label className="field-label">Assignees</label>
            <div style={{display:'flex',gap:'var(--space-2)',flexWrap:'wrap'}}>{PL.map(p=>(
              <button key={p.id} onClick={()=>toggle(assignees,setAssignees,p.id)} title={p.name}
                style={{border:0,background:'transparent',padding:0,cursor:'pointer',borderRadius:'50%',opacity:assignees.includes(p.id)?1:0.4,
                  outline:assignees.includes(p.id)?'2px solid '+p.color:'none',outlineOffset:2,transition:'.12s'}}><Avatar id={p.id} size={30} ring={false}/></button>
            ))}</div>
          </div>
        </div>
        <div style={{padding:'var(--space-3-5) var(--space-6)',borderTop:'1px solid var(--border)',display:'flex',justifyContent:'flex-end',gap:'var(--space-2-5)',background:'var(--background)'}}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}><Icon name="plus" size={16} sw={2.2}/>Create task</button>
        </div>
      </Dialog>
  );
}

Object.assign(window, { BucketBadge });
Object.assign(window, { WorkspaceDetail, CreateModal, ContentWorkspace, WsHeader });
