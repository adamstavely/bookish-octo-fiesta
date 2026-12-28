// topics.jsx — Topics lens: browse data by theme

// ===== shared browse-grid helpers (used by Topics / Devices / People) =====

// quick-details modal shell
function InfoModal({title, sub, icon='layers', color='var(--secondary-foreground)', onClose, onView, viewLabel='Open', viewIcon='arrow_right', children}){
  return (
    <Dialog onClose={onClose} size="md" label={title}>
        <div style={{padding:'var(--space-5) var(--space-6)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'var(--space-3-5)'}}>
          <span style={{width:40,height:40,borderRadius:11,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={icon} size={20}/></span>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{title}</div>
            {sub && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,lineHeight:1.4,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{sub}</div>}
          </div>
          <button aria-label="Close" title="Close" className="btn btn-ghost btn-icon" onClick={onClose}><Icon name="x" size={17}/></button>
        </div>
        <div style={{padding:'var(--space-5) var(--space-6)',display:'flex',flexDirection:'column',gap:'var(--space-5)',maxHeight:'54vh',overflowY:'auto'}}>{children}</div>
        <div style={{padding:'var(--space-3-5) var(--space-6)',borderTop:'1px solid var(--border)',display:'flex',gap:'var(--space-2-5)',background:'var(--background)'}}>
          {onView && <button className="btn btn-primary" style={{flex:1}} onClick={onView}><Icon name={viewIcon} size={16}/>{viewLabel}</button>}
          <button className="btn btn-secondary" onClick={onClose}><Icon name="x" size={15}/>Close</button>
        </div>
      </Dialog>
  );
}
function InfoSection({title, count, children}){
  return (
    <div>
      <div className="eyebrow" style={{marginBottom:'var(--space-2-5)'}}>{title}{count!=null && <span style={{color:'var(--ink-4)'}}> · {count}</span>}</div>
      {children}
    </div>
  );
}
function InfoItem({icon, title, sub, badge, onClick}){
  return (
    <div onClick={onClick} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderRadius:8,cursor:onClick?'pointer':'default',transition:'.12s'}}
      onMouseEnter={e=>{if(onClick)e.currentTarget.style.background='var(--background)';}}
      onMouseLeave={e=>{if(onClick)e.currentTarget.style.background='transparent';}}>
      <span style={{width:30,height:30,borderRadius:8,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={icon} size={15}/></span>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{title}</div>
        {sub && <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{sub}</div>}
      </div>
      {badge}
    </div>
  );
}
function InfoRows({rows}){
  const r=rows.filter(Boolean);
  return (
    <div style={{display:'flex',flexDirection:'column'}}>
      {r.map(([k,v],i)=>(
        <div key={i} style={{display:'flex',justifyContent:'space-between',gap:'var(--space-4)',padding:'var(--space-2) 0',borderTop:i?'1px solid var(--border)':0,fontSize:'var(--text-sm)'}}>
          <span style={{color:'var(--muted-foreground)',flex:'none'}}>{k}</span>
          <span style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)',textAlign:'right',minWidth:0,wordBreak:'break-word'}}>{v}</span>
        </div>
      ))}
    </div>
  );
}
function TypeChips({types}){
  return (
    <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-1-5)'}}>
      {types.length?types.map(ty=><span key={ty} className="attr" style={{fontFamily:'ui-monospace,Menlo,monospace'}}>{ty}</span>)
        :<span className="muted" style={{fontSize:'var(--text-sm)'}}>—</span>}
    </div>
  );
}
// labeled inline meta line on a card (label + clamped value)
function MetaLine({label, value}){
  return (
    <div style={{display:'flex',gap:'var(--space-2)',fontSize:'var(--text-xs)',lineHeight:1.45}}>
      <span style={{flex:'none',width:70,color:'var(--ink-4)',fontWeight:'var(--weight-semibold)',fontSize:'var(--text-xs)',paddingTop:'var(--space-0-5)'}}>{label}</span>
      <span style={{flex:1,minWidth:0,color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{value}</span>
    </div>
  );
}
// union of file types across a set of collections
function collectionTypes(cols){ const s=new Set(); cols.forEach(c=>(c.types||'').split(',').forEach(t=>{const v=t.trim(); if(v)s.add(v.toUpperCase());})); return [...s]; }

// row of View + Details buttons reused across browse cards/lists
function CardActions({onView, onDetails, viewLabel='View', viewIcon='arrow_right', stacked}){
  return (
    <div style={{display:'flex',gap:'var(--space-2)', ...(stacked?{}:{marginTop:'auto'})}}>
      <button className="btn btn-primary" style={{flex:stacked?'none':1}} onClick={e=>{e.stopPropagation();onView();}}><Icon name={viewIcon} size={14}/>{viewLabel}</button>
      <button className="btn btn-ghost" style={{border:'1px solid var(--border-strong)'}} onClick={e=>{e.stopPropagation();onDetails();}}>Details</button>
    </div>
  );
}

function FavStar({on, onToggle, size=18, style}){
  return (
    <button onClick={e=>{e.stopPropagation();onToggle&&onToggle();}} title={on?'Remove from favorites':'Add to favorites'}
      style={{border:0,background:'transparent',padding:'var(--space-0-5)',margin:'calc(-1 * var(--space-0-5))',cursor:'pointer',display:'flex',color:on?'var(--brand-gold)':'var(--ink-4)',flex:'none',transition:'color .12s',...(style||{})}}>
      <Icon name={on?'star_fill':'star'} size={size}/>
    </button>
  );
}
function TopicsGrid({filter, openTopic, view='card', favs={}, toggleFav=()=>{}, favOnly=false}){
  const f=(filter||'').toLowerCase();
  const list=TOPICS.filter(t=>(t.name.toLowerCase().includes(f) || t.desc.toLowerCase().includes(f)) && (!favOnly || favs[t.id]));
  const [detail,setDetail]=React.useState(null);
  if(!list.length) return <Empty label={favOnly?"No favorite topics yet.":"No topics match your filter."}/>;
  const resolve=t=>({
    cols: t.collections.map(fid=>FOLDERS.find(x=>x.id===fid)).filter(Boolean),
    devs: t.devices.map(did=>DEVICES.find(x=>x.id===did)).filter(Boolean),
  });
  return (
    <React.Fragment>
    {view==='list' ? (
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        {list.map((t,i)=>{ const {cols,devs}=resolve(t); const types=collectionTypes(cols);
          return (
          <div key={t.id} style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)',padding:'var(--space-3-5) var(--space-4)',borderTop:i?'1px solid var(--border)':0}}>
            <FavStar on={!!favs[t.id]} onToggle={()=>toggleFav(t.id)} size={16}/>
            <span style={{width:36,height:36,borderRadius:9,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={t.icon} size={18}/></span>
            <div style={{width:190,flex:'none',minWidth:0}}>
              <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.name}</div>
              <div className="muted" style={{fontSize:'var(--text-xs)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.items.toLocaleString()} items · updated {t.updated}</div>
            </div>
            <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:'var(--space-1-5)'}}>
              <div style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',lineHeight:1.45,display:'-webkit-box',WebkitLineClamp:1,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{t.desc}</div>
              <div style={{display:'flex',gap:'var(--space-4)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}>
                <span><b style={{color:'var(--secondary-foreground)',fontWeight:'var(--weight-semibold)'}}>{cols.length}</b> collections</span>
                <span><b style={{color:'var(--secondary-foreground)',fontWeight:'var(--weight-semibold)'}}>{devs.length}</b> devices</span>
                <span><b style={{color:'var(--secondary-foreground)',fontWeight:'var(--weight-semibold)'}}>{types.length}</b> file types</span>
              </div>
            </div>
            <CardActions stacked viewLabel="View" onView={()=>openTopic&&openTopic(t.id)} onDetails={()=>setDetail(t)}/>
          </div>);
        })}
      </div>
    ) : (
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-4)',paddingBottom:'var(--space-2)'}}>
        {list.map(t=>{ const {cols,devs}=resolve(t); const types=collectionTypes(cols);
          return (
          <div key={t.id} className="card card-hover" style={{padding:'var(--space-4) var(--space-4) var(--space-3-5)',display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3)'}}>
              <span style={{width:40,height:40,borderRadius:11,background:withAlpha(t.color,'1a'),color:t.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={t.icon} size={20}/></span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',letterSpacing:'-.01em'}}>{t.name}</div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)',display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
                  <span>{t.items.toLocaleString()} items</span>
                  {t.trend==='up' && <span style={{display:'inline-flex',alignItems:'center',gap:'var(--space-0-5)',color:'var(--success)',fontWeight:'var(--weight-semibold)'}}><Icon name="trend_up" size={12} sw={2.2}/>rising</span>}
                </div>
              </div>
              <FavStar on={!!favs[t.id]} onToggle={()=>toggleFav(t.id)}/>
            </div>
            <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',lineHeight:1.5,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',minHeight:'2.95em'}}>{t.desc}</div>
            <div style={{display:'flex',paddingTop:'var(--space-3)',borderTop:'1px solid var(--border)'}}>
              {[['Collections',cols.length],['Devices',devs.length],['File types',types.length]].map(([lb,v],i)=>(
                <React.Fragment key={lb}>
                  {i>0 && <div style={{width:1,background:'var(--border)'}}></div>}
                  <div style={{flex:1,textAlign:'center',minWidth:0}}>
                    <div style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',letterSpacing:'-.01em',fontVariantNumeric:'tabular-nums'}}>{v}</div>
                    <div style={{fontSize:'var(--text-xs)',color:'var(--ink-4)',fontWeight:'var(--weight-medium)',marginTop:'var(--space-0-5)'}}>{lb}</div>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <CardActions viewLabel="View" onView={()=>openTopic&&openTopic(t.id)} onDetails={()=>setDetail(t)}/>
          </div>);
        })}
      </div>
    )}
    {detail && <TopicQuickDetails t={detail} onClose={()=>setDetail(null)} onView={()=>{setDetail(null);openTopic&&openTopic(detail.id);}}/>}
    </React.Fragment>
  );
}

function TopicQuickDetails({t, onClose, onView}){
  const cols=t.collections.map(fid=>FOLDERS.find(x=>x.id===fid)).filter(Boolean);
  const devs=t.devices.map(did=>DEVICES.find(x=>x.id===did)).filter(Boolean);
  const ppl=t.people.map(pid=>PEOPLE[pid]).filter(Boolean);
  const types=collectionTypes(cols);
  return (
    <InfoModal title={t.name} sub={t.desc} icon={t.icon} onClose={onClose} onView={onView} viewLabel="Open topic" viewIcon="layers">
      <InfoSection title="File types"><TypeChips types={types}/></InfoSection>
      <InfoSection title="Collections" count={cols.length}>
        {cols.length?cols.map(c=><InfoItem key={c.id} icon="folder" title={c.name} sub={`${c.files} files · ${c.size} · ${c.types}`}/>):<span className="muted" style={{fontSize:'var(--text-sm)'}}>No collections in this topic.</span>}
      </InfoSection>
      <InfoSection title="Devices" count={devs.length}>
        {devs.length?devs.map(d=>{const stt=DEVICE_STATUS[d.status];return <InfoItem key={d.id} icon={DEVICE_TYPE[d.type].icon} title={d.name} sub={d.ev+' · '+d.os} badge={<span className="pill pill--sm" style={{background:stt.tint,color:stt.color,flex:'none'}}>{stt.label}</span>}/>;}):<span className="muted" style={{fontSize:'var(--text-sm)'}}>No devices in this topic.</span>}
      </InfoSection>
      <InfoSection title="Contributors" count={ppl.length}>
        <div style={{display:'flex',flexWrap:'wrap',gap:'var(--space-2)'}}>
          {ppl.map(p=><span key={p.id} style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',background:'var(--background)',border:'1px solid var(--border)',borderRadius:999,padding:'var(--space-1) var(--space-3) var(--space-1) var(--space-1)'}}><Avatar id={p.id} size={20} ring={false}/>{p.name}</span>)}
        </div>
      </InfoSection>
    </InfoModal>
  );
}

// ---------- Topic detail page ----------
function TopicMiniRow({icon, color, title, sub, badge, onClick}){
  return (
    <div onClick={onClick}
      style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',cursor:'pointer',borderRadius:8,transition:'.12s'}}
      onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
      <span style={{width:30,height:30,borderRadius:8,background:withAlpha(color,'1a'),color:color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={icon} size={15}/></span>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{title}</div>
        <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{sub}</div>
      </div>
      {badge}
      <Icon name="chevron_right" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
    </div>
  );
}

function TopicDetail({id, setPage, openDevice, openPerson, flash}){
  const t = TOPICS.find(x=>x.id===id) || TOPICS[0];
  const cols = t.collections.map(fid=>FOLDERS.find(f=>f.id===fid)).filter(Boolean);
  const devs = t.devices.map(did=>DEVICES.find(d=>d.id===did)).filter(Boolean);
  const ppl = t.people.map(pid=>PEOPLE[pid]).filter(Boolean);

  return (
    <div className="rise">
      {/* header band */}
      <div style={{borderBottom:'1px solid var(--border)',background:'rgba(255,255,255,.65)',backdropFilter:'blur(4px)'}}>
        <div className="page" style={{paddingTop:'var(--space-4)',paddingBottom:'var(--space-5)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)',marginBottom:'var(--space-4)'}}>
            <span style={{cursor:'pointer'}} onClick={()=>setPage('dashboard')}>Home</span>
            <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
            <span style={{cursor:'pointer'}} onClick={exHome}>Explorer</span>
            <Icon name="chevron_right" size={13} style={{opacity:.6}}/>
            <span style={{color:'var(--secondary-foreground)'}}>{t.name}</span>
          </div>
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-5)',minWidth:0}}>
              <span style={{width:64,height:64,borderRadius:15,background:withAlpha(t.color,'1a'),color:t.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={t.icon} size={30}/></span>
              <div style={{minWidth:0}}>
                <h1 style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',margin:0,color:'var(--foreground)'}}>{t.name}</h1>
                <p className="muted" style={{fontSize:'var(--text-base)',margin:'var(--space-1-5) 0 0',maxWidth:520,lineHeight:1.5}}>{t.desc}</p>
              </div>
            </div>
            <div style={{display:'flex',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
              <button className="btn btn-primary" onClick={()=>flash&&flash(`Opening ${t.items} items in ${t.name}…`)}><Icon name="layers" size={15}/>Open all items</button>
              <button className="btn btn-secondary" onClick={()=>flash&&flash('Lens saved')}><Icon name="save" size={15}/>Save lens</button>
              <Menu label="Actions for this topic" width={232} trigger={({props})=><button {...props} className="btn btn-ghost" aria-label="More actions for this topic" style={{border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)'}}><Icon name="dots-vertical" size={16}/></button>}
                items={[{icon:'link',label:'Copy link to topic',onSelect:()=>{ try{navigator.clipboard.writeText(location.href);}catch(e){} flash&&flash('Link copied'); }},{icon:'bell',label:'Watch topic',onSelect:()=>flash&&flash('You’ll be notified when new items match')},{icon:'send',label:'Share with…',onSelect:()=>flash&&flash('Choose people to share with…')},{icon:'download',label:'Export item list',onSelect:()=>flash&&flash('Preparing export…')},{icon:'sliders',label:'Edit lens criteria',onSelect:()=>flash&&flash('Opening lens criteria…')}]}/>
            </div>
          </div>
        </div>
      </div>

      {/* body */}
      <div className="page" style={{paddingTop:'var(--space-6)'}}>
        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 340px',gap:'var(--space-5)',alignItems:'start'}}>
          {/* MAIN */}
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',minWidth:0}}>
            {/* stat tiles */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-3-5)'}}>
              {[['Items',t.items,'layers','var(--accent)'],['Collections',cols.length,'collections','var(--secondary-foreground)'],['Devices',devs.length,'phone','var(--success)'],['Contributors',ppl.length,'users','var(--brand-gold)']].map(([l,v,ic,c])=>(
                <div key={l} className="card card-pad" style={{display:'flex',alignItems:'center',gap:'var(--space-3-5)'}}>
                  <span style={{width:38,height:38,borderRadius:10,background:withAlpha(c,'1a'),color:c,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={ic} size={19}/></span>
                  <div>
                    <div style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',letterSpacing:'-.02em',lineHeight:1}}>{v}</div>
                    <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',fontWeight:'var(--weight-medium)'}}>{l}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* collections */}
            <div className="card card-pad">
              <SectionHead icon="collections" title="Collections" sub={`${cols.length} in this topic`}/>
              {cols.length===0 ? <EmptyState size="sm" title="No collections tagged to this topic yet."/> : (
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-0-5) var(--space-6)'}}>
                  {cols.map(f=>(
                    <TopicMiniRow key={f.id} icon="folder" color={f.color} title={f.name} sub={`${f.files} files · ${f.size}`}
                      onClick={()=>{window.__reviewFolder=f.name;setPage('review');}}/>
                  ))}
                </div>
              )}
            </div>

            {/* devices */}
            <div className="card card-pad">
              <SectionHead icon="phone" title="Devices" sub={`${devs.length} in this topic`}/>
              {devs.length===0 ? <EmptyState size="sm" title="No devices tagged to this topic."/> : (
                <div style={{display:'flex',flexDirection:'column'}}>
                  {devs.map((d,i)=>{ const ty=DEVICE_TYPE[d.type], stt=DEVICE_STATUS[d.status]; return (
                    <div key={d.id} style={{borderTop:i?'1px solid var(--border)':0}}>
                      <TopicMiniRow icon={ty.icon} color={d.color} title={d.name}
                        sub={<span style={{fontFamily:'ui-monospace,Menlo,monospace'}}>{d.ev}</span>}
                        badge={<span className="pill pill--sm" style={{background:stt.tint,color:stt.color,flex:'none'}}>{stt.label}</span>}
                        onClick={()=>openDevice&&openDevice(d.id)}/>
                    </div>
                  );})}
                </div>
              )}
            </div>
          </div>

          {/* SIDEBAR */}
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
            <div className="card card-pad">
              <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Contributors · {ppl.length}</div>
              <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
                {ppl.map((p,i)=>(
                  <div key={p.id} onClick={()=>openPerson&&openPerson(p.id)}
                    style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <Avatar id={p.id} size={32} ring={false}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{p.name}</div>
                      <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{p.role}</div>
                    </div>
                    <Icon name="chevron_right" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
                  </div>
                ))}
              </div>
            </div>

            <div className="card card-pad" style={{display:'flex',gap:'var(--space-3)',alignItems:'flex-start'}}>
              <span style={{width:34,height:34,borderRadius:9,background:withAlpha(t.color,'1a'),color:t.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="bulb" size={18}/></span>
              <div>
                <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>About this lens</div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)',lineHeight:1.5}}>Topics cluster related content, devices and people so you can browse everything connected to a theme in one place. Last updated {t.updated}.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TopicsGrid, TopicDetail, InfoModal, InfoSection, InfoItem, InfoRows, TypeChips, MetaLine, collectionTypes, CardActions, FavStar, TopicQuickDetails });
