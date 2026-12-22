// header.jsx — sticky top navigation
const { useState, useRef, useEffect } = React;

function useClickOutside(ref, onClose){
  useEffect(()=>{
    function h(e){ if(ref.current && !ref.current.contains(e.target)) onClose(); }
    document.addEventListener('mousedown', h);
    return ()=>document.removeEventListener('mousedown', h);
  },[]);
}

// Slide-out navigation for narrow screens (< 1280px: utilities; < 1024px: main nav too): main pages, workspaces, and the secondary header actions.
const NAV_ICONS = {explore:'folder', tasks:'check_square', workspaces:'layers', metrics:'chart', tools:'tools'};
function NavDrawerItem({go, id, icon, label, active, onClick, children, expanded}){
  return (
    <button className={'nav-drawer__item'+(active?' nav-drawer__item--on':'')} aria-current={active?'page':undefined}
      aria-expanded={expanded} onClick={onClick || (()=>go(id))}>
      <Icon name={icon} size={19}/><span style={{flex:1,textAlign:'left'}}>{label}</span>{children}
    </button>);
}
function NavDrawer({nav, page, setPage, wsItems, isWsActive, onClose, onHelp, onFeedback}){
  const [wsExpanded, setWsExpanded] = React.useState(isWsActive);
  const panel = React.useRef(null);
  React.useEffect(()=>{
    const first = panel.current && panel.current.querySelector('button');
    first && first.focus();
    const key = e=>{
      if(e.key==='Escape'){ e.preventDefault(); onClose(); return; }
      if(e.key!=='Tab' || !panel.current) return;
      const f = [...panel.current.querySelectorAll('button:not([disabled]),[href],[tabindex]:not([tabindex="-1"])')];
      if(!f.length) return;
      if(e.shiftKey && document.activeElement===f[0]){ e.preventDefault(); f[f.length-1].focus(); }
      else if(!e.shiftKey && document.activeElement===f[f.length-1]){ e.preventDefault(); f[0].focus(); }
    };
    const wide = window.matchMedia('(min-width: 1280px)');
    const onWide = ()=>{ if(wide.matches) onClose(); };
    document.addEventListener('keydown', key);
    wide.addEventListener ? wide.addEventListener('change', onWide) : wide.addListener(onWide);
    const prev = document.body.style.overflow; document.body.style.overflow='hidden';
    return ()=>{ document.removeEventListener('keydown', key); wide.removeEventListener ? wide.removeEventListener('change', onWide) : wide.removeListener(onWide); document.body.style.overflow=prev; };
  },[]);
  const go = id=>{ setPage(id); onClose(); };
  return ReactDOM.createPortal(
    <div className="nav-drawer-root">
      <div className="nav-drawer__scrim" onClick={onClose} aria-hidden="true"></div>
      <div ref={panel} id="hdr-drawer" role="dialog" aria-modal="true" aria-label="Main menu" className="nav-drawer">
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',height:'var(--header-h)',padding:'0 var(--space-4)',borderBottom:'1px solid var(--border)',flex:'none'}}>
          <button className="btn btn-ghost btn-icon" aria-label="Close menu" onClick={onClose}><Icon name="x" size={20}/></button>
          <Brand size={26} onClick={()=>go('dashboard')}/>
        </div>
        <nav aria-label="Main" style={{flex:1,overflowY:'auto',padding:'var(--space-2-5) var(--space-2-5) var(--space-4)'}}>
          <NavDrawerItem go={go} id="dashboard" icon="home" label="Home" active={page==='dashboard'}/>
          {nav.map(n=> n.dropdown ? (
            <React.Fragment key={n.id}>
              <NavDrawerItem go={go} icon={NAV_ICONS[n.id]} label={n.label} active={isWsActive && !wsExpanded} expanded={wsExpanded} onClick={()=>setWsExpanded(x=>!x)}>
                <Icon name="chevron_down" size={16} sw={2} style={{opacity:.6,transition:'transform .15s',transform:wsExpanded?'rotate(180deg)':'none'}}/>
              </NavDrawerItem>
              {wsExpanded && <div className="nav-drawer__sub" role="group" aria-label="Workspaces">
                {wsItems.map(w=>(
                  <button key={w.id} className={'nav-drawer__subitem'+(page===w.id?' nav-drawer__item--on':'')} aria-current={page===w.id?'page':undefined} onClick={()=>go(w.id)}>
                    <Icon name={w.icon} size={16}/><span>{w.name}</span>
                  </button>))}
                <button className="nav-drawer__subitem" style={{color:'var(--link)'}} onClick={()=>go('labs')}><Icon name="beaker" size={16}/><span>Preview more in Labs</span></button>
              </div>}
            </React.Fragment>
          ) : <NavDrawerItem go={go} key={n.id} id={n.id} icon={NAV_ICONS[n.id]||'layers'} label={n.label} active={page===n.id}/>)}
          <div style={{height:1,background:'var(--border)',margin:'var(--space-2-5) var(--space-2)'}}></div>
          <NavDrawerItem go={go} id="termbase" icon="termbase" label="Term base" active={page==='termbase'}/>
          <NavDrawerItem go={go} icon="layers" label="What’s on this page" onClick={()=>{ onClose(); setTimeout(()=>window.dispatchEvent(new CustomEvent('imin-overview:open')), 250); }}/>
          <NavDrawerItem go={go} icon="help" label="Tutorials" onClick={()=>{ onClose(); onHelp(); }}/>
          <NavDrawerItem go={go} icon="external" label="Help center" onClick={()=>{ onClose(); window.__flash && window.__flash('The Help center is coming soon. For now, use Tutorials or What’s on this page.'); }}/>
          <NavDrawerItem go={go} icon="message" label="Submit feedback" onClick={()=>{ onClose(); onFeedback(); }}/>
          <NavDrawerItem go={go} icon="dots-grid" label="Apps" onClick={()=>{ onClose(); window.__flash && window.__flash('Apps launcher'); }}/>
        </nav>
      </div>
    </div>, document.body);
}

function Header({page, setPage, onCreate, onSearch, openRun, dashRole, setDashRole, donovanOpen, toggleDonovan, glyph='diamond', framing='codename', flat=false}){
  const [wsOpen, setWsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const burgerRef = React.useRef(null);
  const [notifUnread, setNotifUnread] = useState(true);
  const reqNotifs = typeof useReqNotifs!=='undefined' ? useReqNotifs() : [];   // requester notifications (D-064)
  const reqUnread = reqNotifs.filter(n=>!n.read).length;
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState('notifications');
  const fleetOn = useLab('agent_fleet');
  const [fbOpen, setFbOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const wsRef = useRef(), notifRef = useRef();
  useClickOutside(wsRef, ()=>setWsOpen(false));
  useClickOutside(notifRef, ()=>setNotifOpen(false));

  const nav = [
    {id:'explore', label:'Explore'},
    ...(sdVariant()==='analyze'?[{id:'analyze', label:'Analyze'}]:[]),
    ...(['requirements','monitoring'].includes(sdVariant())?[{id:'requirements', label:'Requirements'}]:[]),
    {id:'tasks', label:'Tasks'},
    {id:'workspaces', label:'Workspaces', dropdown:true},
    {id:'metrics', label:'Metrics'},
    {id:'tools', label:'Tools'},
  ];
  const runningCount = (typeof RUNS!=='undefined') ? RUNS.filter(r=>r.status==='running').length : 0;
  const needCount = (fleetOn && typeof needsYou!=='undefined') ? needsYou().length : 0;
  useLabsTick();
  const isWsActive = page==='workspaces' || isWorkspaceId(page);
  const wsItems = WORKSPACES.filter(w=>wsEnabled(w.id) && sdWsVisible(w.id));

  return (
    <>
    <header style={{position:'sticky',top:0,zIndex:100}}>
      <div style={{height:22,background:'var(--primary)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',
        fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',whiteSpace:'nowrap',overflow:'hidden'}}>
        This system contains attorney client privileged information
      </div>
      <div style={{height:'var(--header-h)',
        background:'#fff',
        borderBottom:'1px solid var(--border)'}}>
      <div className="hdr-row" style={{width:'100%',height:'100%',padding:'0 var(--space-8)',position:'relative',
        display:'flex',alignItems:'center',gap:'var(--space-5)'}}>
        <button ref={burgerRef} className="btn btn-ghost btn-icon hdr-burger" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={navOpen}
          aria-controls="hdr-drawer" onClick={()=>setNavOpen(true)}><Icon name="menu" size={22}/></button>
        <Brand size={28} onClick={()=>setPage('dashboard')}/>
        <div className="hdr-wide" style={{width:1,height:26,background:'var(--border-strong)',margin:'0 var(--space-0-5)'}}></div>

        <nav aria-label="Main" className="hdr-wide" style={{display:'flex',alignItems:'center',gap:'var(--space-1)',position:'relative'}}>
          {nav.map(n=> n.dropdown ? (
            <div key={n.id} ref={wsRef} style={{position:'relative'}}>
              <button className={'navlink'+(isWsActive?' active':'')} data-tour="nav-workspaces" onClick={()=>{setWsOpen(o=>!o);}}>
                {n.label}<Icon name="chevron_down" size={14} sw={2} style={{transition:'transform .15s',transform:wsOpen?'rotate(180deg)':'none',opacity:.6}}/>
              </button>
              {wsOpen && (
                <div className="pop card" style={{position:'absolute',top:42,left:0,width:'min(800px, calc(100vw - 16px))',padding:'var(--space-2)',
                  display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'var(--space-0-5)',
                  boxShadow:'var(--shadow-lg)',borderRadius:12}}>
                  {wsItems.map(w=>(
                    <button key={w.id} onClick={()=>{setPage(w.id);setWsOpen(false);}}
                      style={{display:'flex',gap:'var(--space-3)',alignItems:'center',width:'100%',padding:'var(--space-2-5) var(--space-2-5)',border:0,
                        background:'transparent',borderRadius:8,textAlign:'left',cursor:'pointer'}}
                      onMouseEnter={e=>e.currentTarget.style.background='var(--secondary)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <span style={{width:34,height:34,borderRadius:9,background:'var(--secondary)',color:'var(--secondary-foreground)',
                        display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}>
                        <Icon name={w.icon} size={17}/></span>
                      <span style={{flex:1,minWidth:0}}>
                        <span style={{display:'block',fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{w.name}</span>
                        <span style={{display:'block',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{w.desc}</span>
                      </span>
                    </button>
                  ))}
                  <button onClick={()=>{setPage('labs');setWsOpen(false);}} className="linkish"
                    style={{gridColumn:'1 / -1',display:'flex',alignItems:'center',gap:'var(--space-2)',margin:'var(--space-1) 0 0',padding:'var(--space-2-5) var(--space-3) var(--space-1-5)',border:0,borderTop:'1px solid var(--border)',background:'transparent',cursor:'pointer',fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',textAlign:'left'}}>
                    <Icon name="beaker" size={14}/>Preview more workspaces in Labs</button>
                </div>
              )}
            </div>
          ) : (
            <button key={n.id} className={'navlink'+(page===n.id||(n.id==='analyze'&&['analyzesearch','dataset','comms','finance'].includes(page))||(n.id==='requirements'&&['requirement','sdentity'].includes(page))?' active':'')} data-tour={'nav-'+n.id} onClick={()=>setPage(n.id)}>{n.label}</button>
          ))}
        </nav>

        <div style={{flex:1}}></div>

        <CommandPaletteEntry/>
        <SdInvIcon page={page} setPage={setPage}/>
        <button className={'btn btn-ghost btn-icon hdr-more'+(page==='termbase'?' active':'')} title="Term base" data-tour="termbase" onClick={()=>setPage('termbase')} style={page==='termbase'?{background:'var(--accent-subtle)',color:'var(--accent)'}:undefined}><Icon name="termbase" size={21}/></button>
        <div className="hdr-more" style={{width:1,height:26,background:'var(--border-strong)',margin:'0 var(--space-1)'}}></div>
        <Menu label="Help" width={260} align="end"
          items={[{icon:'layers', label:'What’s on this page', description:'Shortcut: ?', onSelect:()=>window.dispatchEvent(new CustomEvent('imin-overview:open'))},
                  {icon:'book', label:'Tutorials', description:'Step-by-step tours', onSelect:()=>window.dispatchEvent(new CustomEvent('mcaap-tour:open'))},
                  {icon:'external', label:'Help center', description:'Coming soon', onSelect:()=>window.__flash && window.__flash('The Help center is coming soon. For now, use Tutorials or What’s on this page.')}]}
          trigger={({props})=><button {...props} className="btn btn-ghost btn-icon hdr-more" title="Help" aria-label="Help" data-tour="help"><Icon name="help" size={21}/></button>}/>
        <button className="btn btn-ghost btn-icon hdr-more" title="Submit feedback" aria-haspopup="dialog" onClick={()=>setFbOpen(true)}><Icon name="message" size={21}/></button>
        {fbOpen && <FeedbackModal onClose={()=>setFbOpen(false)}/>}
        {navOpen && <NavDrawer nav={nav} page={page} setPage={setPage} wsItems={wsItems} isWsActive={isWsActive}
          onClose={()=>{ setNavOpen(false); setTimeout(()=>burgerRef.current&&burgerRef.current.focus(),0); }}
          onHelp={()=>window.dispatchEvent(new CustomEvent('mcaap-tour:open'))} onFeedback={()=>setFbOpen(true)}/>}
        <div ref={notifRef} data-tour="agents" style={{position:'relative'}}>
          <button className="btn btn-ghost btn-icon" title={fleetOn?'Notifications & agent fleet':'Notifications'} aria-label={(fleetOn?'Notifications and agent fleet':'Notifications')+((notifUnread||reqUnread>0||needCount>0)?' — new activity':'')} aria-expanded={notifOpen}
            onClick={()=>setNotifOpen(o=>!o)} style={{position:'relative'}}>
            <Icon name="bell" size={21}/>
            {(notifUnread||reqUnread>0||needCount>0) && <span aria-hidden="true" style={{position:'absolute',top:6,right:7,width:7,height:7,borderRadius:'50%',background:'var(--destructive)',boxShadow:'0 0 0 2px rgba(255,255,255,.9)'}}></span>}
          </button>
          {notifOpen && <NotifPopover fleetOn={fleetOn} tab={notifTab} setTab={setNotifTab} unread={notifUnread} markRead={()=>{ setNotifUnread(false); typeof reqNotifRead!=='undefined' && reqNotifRead(); }} reqNotifs={reqNotifs}
            runningCount={runningCount} needCount={needCount}
            setPage={setPage} openRun={openRun} close={()=>setNotifOpen(false)} glyph={glyph} flat={flat} framing={framing}/>}
        </div>
        <button className="btn btn-ghost btn-icon hdr-more" title="Apps" aria-label="Apps" onClick={()=>window.__flash&&window.__flash('Apps launcher')}><Icon name="dots-grid" size={21}/></button>

        <AskDonovanButton responsive open={donovanOpen} onClick={toggleDonovan}/>
        <AvatarMenu setPage={setPage} openGuide={()=>setGuideOpen(true)} dashRole={dashRole} setDashRole={setDashRole}
          trigger={({props})=><button {...props} title="Tyler C." aria-label="Account menu" data-tour="avatar" style={{border:0,background:'transparent',padding:0,cursor:'pointer',marginLeft:'var(--space-0-5)',display:'flex',borderRadius:'50%'}}>
            <span className="av av-me" aria-hidden="true" style={{width:32,height:32,fontSize:12,boxShadow:'0 0 0 2px #fff, 0 1px 3px rgba(29,53,87,.2)'}}>TC</span>
          </button>}/>
      </div>
      </div>
    </header>
    {guideOpen && (
      <DesignDocsModal onClose={()=>setGuideOpen(false)}/>
    )}
    </>
  );
}

function NotifList({unread, markRead, reqNotifs=[], close}){
  const items = ACTIVITY.slice(0,5);
  const reqs = reqNotifs.slice(0,8), reqNew = reqs.filter(n=>!n.read).length;
  const newCount = (unread?items.length:0) + reqNew;
  const rowSt = {display:'flex',gap:'var(--space-3)',width:'100%',textAlign:'left',padding:'var(--space-3) var(--space-3-5)',border:0,borderTop:'1px solid var(--border)',background:'transparent',cursor:'pointer',fontFamily:'inherit'};
  const hover = {onMouseEnter:e=>e.currentTarget.style.background='var(--background)', onMouseLeave:e=>e.currentTarget.style.background='transparent'};
  const tile = (icon, dot)=>(
    <span style={{width:30,height:30,borderRadius:8,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none',position:'relative'}}>
      <Icon name={icon} size={15}/>
      {dot && <span aria-hidden="true" style={{position:'absolute',top:-2,right:-2,width:8,height:8,borderRadius:'50%',background:'var(--accent)',boxShadow:'0 0 0 2px #fff'}}></span>}
    </span>);
  return (
    <div>
      <div style={{padding:'var(--space-2-5) var(--space-3-5) var(--space-2)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)'}}>{newCount?newCount+' new':'All caught up'}</span>
        {newCount>0 && <button className="linkish" onClick={markRead} style={{fontSize:'var(--text-sm)',border:0,background:'transparent',padding:0,cursor:'pointer'}}>Mark all read</button>}
      </div>
      <div style={{maxHeight:420,overflowY:'auto'}}>
        {/* your requests first (D-064): each opens the request drawer */}
        {reqs.length>0 && <div className="eyebrow" style={{padding:'var(--space-2) var(--space-3-5) var(--space-1-5)',borderTop:'1px solid var(--border)'}}>Your requests</div>}
        {reqs.map(n=>(
          <button key={n.id} style={rowSt} {...hover} onClick={()=>{ close&&close(); window.__openRequest && window.__openRequest(n.reqId); }}>
            {tile((REQ_NOTIF_KIND[n.kind]||{}).icon||'bell', !n.read)}
            <span style={{flex:1,fontSize:'var(--text-sm)',lineHeight:1.45,color:'var(--secondary-foreground)'}}>
              <ReqNotifText n={n}/>
              <span className="muted" style={{display:'block',fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{n.reqId} · {reqNotifAgo(n.t)}</span>
            </span>
          </button>))}
        {reqs.length>0 && <div className="eyebrow" style={{padding:'var(--space-3) var(--space-3-5) var(--space-1-5)',borderTop:'1px solid var(--border)'}}>Activity</div>}
        {items.map((a,i)=>{
          const k=ACT_KIND[a.kind];
          return (
            <button key={i} style={{display:'flex',gap:'var(--space-3)',width:'100%',textAlign:'left',padding:'var(--space-3) var(--space-3-5)',border:0,borderTop:'1px solid var(--border)',background:'transparent',cursor:'pointer',fontFamily:'inherit'}}
              onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              <span style={{width:30,height:30,borderRadius:8,background:'var(--secondary)',color:'var(--secondary-foreground)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none',position:'relative'}}>
                <Icon name={k.icon} size={15}/>
                {unread && <span aria-hidden="true" style={{position:'absolute',top:-2,right:-2,width:8,height:8,borderRadius:'50%',background:'var(--accent)',boxShadow:'0 0 0 2px #fff'}}></span>}
              </span>
              <span style={{flex:1,fontSize:'var(--text-sm)',lineHeight:1.45,color:'var(--secondary-foreground)'}}>
                <b style={{color:'var(--foreground)',fontWeight:unread?600:550}}>{PEOPLE[a.who].name}</b> {a.verb} <b style={{color:'var(--foreground)',fontWeight:'var(--weight-medium)'}}>{a.what}</b>
                <span className="muted" style={{display:'block',fontSize:'var(--text-xs)',marginTop:'var(--space-0-5)'}}>{a.t} ago</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PopTab({id, tab, setTab, label, count, tone}){
  const on = tab===id;
  return (
    <button role="tab" aria-selected={on} onClick={()=>setTab(id)}
      style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:'var(--space-1-5)',height:32,border:0,borderRadius:7,cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',
        background:on?'var(--card)':'transparent',color:on?'var(--foreground)':'var(--muted-foreground)',boxShadow:on?'var(--shadow-sm)':'none'}}>
      {label}
      {count>0 && <span style={{minWidth:18,height:18,padding:'0 var(--space-1-5)',borderRadius:9,background:tone||'var(--destructive)',color:'#fff',fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{count}</span>}
    </button>
  );
}

function NotifPopover({fleetOn, tab, setTab, unread, markRead, reqNotifs=[], runningCount, needCount, setPage, openRun, close, glyph, flat, framing}){
  return (
    <div className="pop card" style={{position:'absolute',top:44,right:0,width:360,padding:0,boxShadow:'var(--shadow-lg)',borderRadius:12,overflow:'hidden'}}>
      {fleetOn ? (
      <div role="tablist" aria-label="Notifications and agent fleet" style={{display:'flex',gap:'var(--space-1)',margin:'var(--space-2)',padding:'var(--space-1)',borderRadius:9,background:'var(--secondary)'}}>
        <PopTab id="notifications" tab={tab} setTab={setTab} label="Notifications" count={(unread?5:0)+reqNotifs.filter(n=>!n.read).length}/>
        <PopTab id="fleet" tab={tab} setTab={setTab} label="Agent fleet" count={needCount} tone="var(--accent)"/>
      </div>) : (
      <div style={{padding:'var(--space-3) var(--space-3-5) var(--space-0-5)',fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>Notifications</div>)}
      {fleetOn && tab==='fleet'
        ? <div role="tabpanel" aria-label="Agent fleet"><FleetPanel setPage={setPage} openRun={openRun} close={close} glyph={glyph} flat={flat} framing={framing} runningCount={runningCount} needCount={needCount}/></div>
        : <div role="tabpanel" aria-label="Notifications"><NotifList unread={unread} markRead={markRead} reqNotifs={reqNotifs} close={close}/></div>}
    </div>
  );
}

// account menu under the avatar — shared Menu (D-029); identity block in the header slot
function AvatarMenu({trigger, setPage, openGuide, dashRole, setDashRole}){
  const me = PEOPLE.tyler;
  const roles = (typeof DASH_ROLES!=='undefined' && DASH_ROLES) || [];
  const badge = (t)=><span className="attr attr--sm">{t}</span>;
  return (
    <Menu label="Account" width={290} trigger={trigger}
      header={
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
          <span className="av av-me" aria-hidden="true" style={{width:38,height:38,fontSize:14,flex:'none'}}>TC</span>
          <div style={{minWidth:0}}>
            <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{me.name}</div>
            <div className="muted" style={{fontSize:'var(--text-xs)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{me.email||me.role}</div>
          </div>
        </div>}
      items={[
        ...(setDashRole && roles.length ? [{group:'Viewing as'}, ...roles.map(r=>({type:'radio', icon:r.icon, label:r.label, description:r.desc, checked:r.id===dashRole, onSelect:()=>setDashRole(r.id)})), 'sep'] : []),
        {icon:'user', label:'My profile', onSelect:()=>setPage('myprofile')},
        wsEnabled('requests') && {icon:'inbox', label:'My requests', meta:badge(12), onSelect:()=>setPage('requests')},
        {icon:'beaker', label:'Labs', meta:badge('Beta'), onSelect:()=>setPage('labs')},
        {icon:'settings', label:'Preferences', onSelect:()=>setPage('preferences')},
        {icon:'book', label:'Design system & style guide', onSelect:()=>openGuide && openGuide()},
        'sep',
        {icon:'external', label:'Sign out', danger:true, onSelect:()=>{}},
      ]}/>
  );
}

function FleetPanel({ setPage, openRun, close, glyph, flat, framing, runningCount, needCount }){
  const live = RUNS.filter(r=>r.status==='running');
  const attn = needsYou();
  const Row = ({r})=>{
    const a=AGENTS[r.agent], s=RUN_STATUS[r.status];
    return (
      <button onClick={()=>{close();openRun(r.id);}} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',width:'100%',padding:'var(--space-2-5) var(--space-2-5)',border:0,background:'transparent',borderRadius:9,textAlign:'left',cursor:'pointer'}}
        onMouseEnter={e=>e.currentTarget.style.background='var(--secondary)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
        <AgentToken id={r.agent} size={30} glyph={glyph} flat={flat} live={r.status==='running'}/>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.title}</div>
          <div style={{fontSize:'var(--text-xs)',color:s.color,fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{agentName(r.agent,framing)} · {r.metric}</div>
        </div>
        {r.status==='running'
          ? <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:a.color,fontFamily:"ui-monospace,Menlo,monospace"}}>{r.progress}%</span>
          : <span className="pill" style={{background:s.tint,color:s.color}}>{r.status==='ready'?'Ready':'Approve'}</span>}
      </button>
    );
  };
  return (
    <div>
      <div style={{padding:'var(--space-1) var(--space-3-5) var(--space-2)',display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
        <FleetToken size={20}/>
        <span style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)'}}><b style={{color:'var(--foreground)'}}>{live.length}</b> working · <b style={{color:'var(--foreground)'}}>{attn.length}</b> waiting on you</span>
      </div>
      <div style={{maxHeight:380,overflowY:'auto',padding:'var(--space-1-5)',borderTop:'1px solid var(--border)'}}>
        {attn.length>0 && <div className="eyebrow" style={{padding:'var(--space-2) var(--space-2) var(--space-1-5)',color:'var(--brand-gold)'}}>Waiting on you · {attn.length}</div>}
        {attn.map(r=><Row key={r.id} r={r}/>)}
        {live.length>0 && <div className="eyebrow" style={{padding:'var(--space-2-5) var(--space-2) var(--space-1-5)'}}>Working now · {live.length}</div>}
        {live.map(r=><Row key={r.id} r={r}/>)}
      </div>
      <button className="btn btn-ghost" style={{width:'100%',borderRadius:0,borderTop:'1px solid var(--border)',height:40}} onClick={()=>{close();(window.__goAgents?window.__goAgents():setPage('agents'));}}>
        Open in Tasks · List<Icon name="arrow_right" size={14}/>
      </button>
    </div>
  );
}

Object.assign(window, { Header, NotifList, NotifPopover, AvatarMenu, useClickOutside, FleetPanel });
