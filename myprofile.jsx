// myprofile.jsx — the signed-in user's own account profile
// Distinct from PersonProfile (the CRM relationship record shown for people in Explore)

function MyInfoRow({icon, label, value, mono, copyable, flash}){
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) 0',borderTop:'1px solid var(--border)'}}>
      <Icon name={icon} size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
      <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',width:84,flex:'none'}}>{label}</span>
      <span style={{flex:1,minWidth:0,fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',fontFamily:mono?'ui-monospace,Menlo,monospace':'inherit'}}>{value}</span>
      {copyable && <button title="Copy" onClick={()=>flash&&flash('Copied '+label.toLowerCase())} style={{border:0,background:'transparent',padding:'var(--space-0-5)',cursor:'pointer',color:'var(--ink-4)',flex:'none'}}><Icon name="link" size={13}/></button>}
    </div>
  );
}

function MyProfileStat({value, label, icon, color, onClick}){ return <StatCard value={value} label={label} icon={icon} color={color} onClick={onClick}/>; }

const PROFILE_SECTIONS = [
  {id:'overview', label:'Overview', icon:'grid'},
  {id:'archive', label:'Archive', icon:'archive'},
  {id:'requests', label:'Requests', icon:'inbox'},
  {id:'notifications', label:'Notifications', icon:'bell'},
];
// a profile section: a card with an h2 the left menu can jump to
// bare: the child card brings its own h2 (Requests)
function ProfileSection({s, sub, action, children, bare}){
  if(bare) return <section id={'pf-'+s.id} aria-label={s.label} style={{scrollMarginTop:'var(--anchor-top)'}}>{children}</section>;
  return (
    <section id={'pf-'+s.id} aria-labelledby={'pf-h-'+s.id} style={{scrollMarginTop:'var(--anchor-top)'}}>
      <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-3)',marginBottom:'var(--space-3)'}}>
        <div><h2 id={'pf-h-'+s.id} tabIndex={-1} className="card-title" style={{margin:0,outline:'none'}}>{s.label}</h2>
          {sub && <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-0-5)'}}>{sub}</div>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MyProfile({setPage, openTask, openDevice, flash, role='investigator'}){
  const ME = 'tyler';
  const p = PEOPLE[ME];
  const st = personStats(ME);
  const ps = PERSON_STATUS[p.status];
  const myReqs = REQUESTS.filter(r=>r.reviewer===ME || ['In Review','Submitted'].includes(r.status));
  const openReqs = myReqs.filter(r=>!['Completed','Approved','Rejected'].includes(r.status)).length;
  const pf = PORTFOLIO[role] || PORTFOLIO.investigator;
  const roleLabel = ((typeof DASH_ROLES!=='undefined' ? DASH_ROLES : []).find(r=>r.id===role) || {label:'Investigator'}).label;
  const langRole = role==='translator' || role==='tmanager';
  const [prof,setProf] = React.useState(()=>myProfLoad(p));
  const [editing,setEditing] = React.useState(false);
  const S = PROFILE_SECTIONS.reduce((o,x)=>(o[x.id]=x,o),{});
  // left menu follows the scroll (same pattern as Preferences)
  const [active,setActive] = React.useState('overview');
  const clicking = React.useRef(0);
  React.useEffect(()=>{
    const els = PROFILE_SECTIONS.map(x=>document.getElementById('pf-'+x.id)).filter(Boolean);
    const io = new IntersectionObserver(entries=>{
      if(Date.now()<clicking.current) return;
      const vis = entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
      if(vis.length) setActive(vis[0].target.id.replace('pf-',''));
    },{rootMargin:'-130px 0px -55% 0px'});
    els.forEach(el=>io.observe(el));
    const bottom = ()=>{ if(Date.now()>=clicking.current && window.innerHeight+window.scrollY>=document.body.scrollHeight-4) setActive(PROFILE_SECTIONS[PROFILE_SECTIONS.length-1].id); };
    window.addEventListener('scroll', bottom, {passive:true});
    // "View all" on the dashboard lands on Requests
    if(window.__profileSection){ const id=window.__profileSection; window.__profileSection=null; setTimeout(()=>go(id),60); }
    return ()=>{ io.disconnect(); window.removeEventListener('scroll', bottom); };
  },[]);
  function go(id){
    setActive(id); clicking.current = Date.now()+900;
    const el = document.getElementById('pf-'+id);
    scrollToAnchor(el);
    const h = el && el.querySelector('h2'); h && h.focus({preventScroll:true});
  }

  return (
    <div className="rise">
      {/* D-163: the standard page header, like every other page */}
      <PageHeader title="My profile" setPage={setPage}
        action={<div style={{display:'flex',gap:'var(--space-2-5)'}}>
          <button className="btn btn-secondary" onClick={()=>setPage('preferences')}><Icon name="settings" size={15}/>Preferences</button>
          <button className="btn btn-primary" onClick={()=>setEditing(true)}><Icon name="pen" size={15}/>Edit profile</button></div>}/>
      {/* body: left section menu + sections (D-035) */}
      <div className="page" style={{paddingTop:'var(--space-6)',display:'grid',gridTemplateColumns:'200px minmax(0,1fr)',gap:'var(--space-8)',alignItems:'start'}}>
        <nav aria-label="Profile sections" style={{position:'sticky',top:'var(--anchor-top)'}}>
          <ul style={{listStyle:'none',margin:0,padding:0,display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
            {PROFILE_SECTIONS.map(x=>{ const on = active===x.id; return (
              <li key={x.id}><a href={'#pf-'+x.id} aria-current={on?'true':undefined} className={'pref-nav'+(on?' pref-nav--on':'')} onClick={e=>{ e.preventDefault(); go(x.id); }}>
                <Icon name={x.icon} size={16}/>{x.label}</a></li>);})}
          </ul>
          <div className="muted" style={{fontSize:'var(--text-xs)',borderTop:'1px solid var(--border)',marginTop:'var(--space-3-5)',paddingTop:'var(--space-3)',lineHeight:1.5}}>
            Showing your work as <b style={{color:'var(--secondary-foreground)'}}>{roleLabel}</b>. Switch role from your avatar menu.</div>
        </nav>

        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-8)',minWidth:0,paddingBottom:'30vh'}}>
          {/* D-163: who you are: identity, contact and where you sit (was the header band + the Account section) */}
          <div className="card mp-card">
            <span style={{position:'relative',flex:'none'}}>
              <Avatar id={ME} size={72} ring={false}/>
              <span title={ps.label} className="mp-card__dot" style={{background:ps.color}}></span>
            </span>
            <div className="mp-card__who">
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                <span className="mp-card__name">{prof.name}</span><span className="attr">You</span>
              </div>
              <div className="mp-card__role">{p.role} · {p.dept}{p.mgr && PEOPLE[p.mgr] ? ' · reports to '+PEOPLE[p.mgr].name : ''}</div>
              <div className="mp-card__meta">
                <span><Icon name="pin_loc" size={13}/>{prof.location}</span>
                <span><Icon name="clock" size={13}/>{prof.tz}</span>
                <span><Icon name="calendar" size={13}/>Member since {p.joined}</span>
              </div>
              {langRole && prof.langs && prof.langs.length>0 && <div className="mp-card__meta"><span><Icon name="globe" size={13}/>{prof.langs.map(l=>l.lang+' ('+l.level.toLowerCase()+')').join(' · ')}</span></div>}
            </div>
            <div className="mp-card__contact">
              <MyInfoRow icon="mail"  label="Email" value={p.email} copyable flash={flash}/>
              <MyInfoRow icon="phone" label="Phone" value={prof.phone} copyable flash={flash}/>
            </div>
          </div>

          {/* OVERVIEW */}
          <ProfileSection s={S.overview} sub={'Your output and quality as '+roleLabel+' · last 90 days'}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:'var(--space-3)'}}>
              {pf.output.map(o=><StatCard key={o.label} value={o.value} label={o.label} icon={o.icon} color={o.color}/>)}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.4fr) minmax(0,1fr)',gap:'var(--space-3)',marginTop:'var(--space-3)'}}>
              <div className="card card-pad">
                <SectionHead title="Completed per week" sub="Last 12 weeks"/>
                <PfTrend data={pf.trend} weeks={PF_WEEKS} unit={pf.unit}/>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
                {pf.quality.map(q=><PfQuality key={q.label} q={q}/>)}
              </div>
            </div>
            <div className="card card-pad" style={{marginTop:'var(--space-3)'}}>
              <SectionHead icon="check_square" title="My work" sub={`${st.total} assigned · ${st.active} active`}
                action={<button className="btn btn-ghost" onClick={()=>setPage('tasks')}>View board<Icon name="arrow_right" size={14}/></button>}/>
              {st.tasks.length===0 ? <EmptyState size="sm" title="No active work."/> : (
                <div style={{display:'flex',flexDirection:'column'}}>
                  {st.tasks.map((t,i)=>(
                    <div key={t.id} role="button" tabIndex={0} onClick={()=>openTask&&openTask(t.id)} onKeyDown={e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openTask&&openTask(t.id); } }}
                      className="pf-row" style={{borderTop:i?'1px solid var(--border)':0}}>
                      <PriorityFlag k={t.priority}/>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.file}</div>
                        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-1)'}}>
                          {t.tags.slice(0,2).map(tg=><Tag key={tg} k={tg} sm/>)}
                          <span className="muted" style={{fontSize:'var(--text-xs)'}}>Due {t.due}</span>
                        </div>
                      </div>
                      <StatusPill k={t.col}/>
                    </div>))}
                </div>)}
            </div>
          </ProfileSection>

          {/* ARCHIVE */}
          <ProfileSection s={S.archive} sub="Everything you've finished, newest first. Items open read-only.">
            <div className="card card-pad"><PfArchive key={role} items={pf.archive} flash={flash}/></div>
          </ProfileSection>

          {/* REQUESTS */}
          <ProfileSection s={S.requests} bare>
            <MyRequestsCard setPage={setPage}/>
          </ProfileSection>

          {/* NOTIFICATIONS */}
          <ProfileSection s={S.notifications} sub="Everything you've been notified about. The bell shows only the latest."
            action={<button className="btn btn-ghost" onClick={()=>setPage('preferences')}><Icon name="settings" size={15}/>Notification settings</button>}>
            <div className="card card-pad"><PfNotifications/></div>
          </ProfileSection>

        </div>
      </div>
      {editing && <MyProfileEdit p={p} prof={prof} langRole={langRole} onClose={()=>setEditing(false)}
        onSave={v=>{ setProf(v); myProfSave(v); setEditing(false); flash && flash('Profile updated'); }}/>}
    </div>
  );
}

// D-163: what you can change about yourself; job title, department, manager and email come from the directory
const MP_KEY = 'imin_myprofile_v1';
function myProfLoad(p){ let v = {}; try{ v = JSON.parse(localStorage.getItem(MP_KEY)||'{}'); }catch(e){}
  return {name:p.name, phone:p.phone, location:p.location, tz:p.tz, photo:false,
    langs:[{lang:'English', level:'Native'}, {lang:'Spanish', level:'Fluent'}, {lang:'Portuguese', level:'Working'}], ...v}; }
function myProfSave(v){ try{ localStorage.setItem(MP_KEY, JSON.stringify(v)); }catch(e){} }
const MP_TZ = ['PT · UTC−7','MT · UTC−6','CT · UTC−5','ET · UTC−4','GMT · UTC+0','CET · UTC+1','EET · UTC+2','GST · UTC+4','IST · UTC+5:30','SGT · UTC+8','JST · UTC+9'];
const MP_LEVELS = ['Native','Fluent','Working'];
const MP_LANGS = ['Arabic','Chinese (Mandarin)','English','French','German','Japanese','Korean','Portuguese','Russian','Spanish','Turkish','Ukrainian'];
function MyProfileEdit({p, prof, langRole, onClose, onSave}){
  const [v,setV] = React.useState(prof);
  const [tried,setTried] = React.useState(false);
  const set = o=>setV(x=>({...x, ...o}));
  const err = !v.name.trim() ? 'Enter your name.' : null;
  const locked = (label, value)=>(
    <div><div className="field-label">{label}</div>
      <div className="mp-locked"><span>{value||'—'}</span><Icon name="lock" size={13}/></div></div>);
  const free = MP_LANGS.filter(l=>!v.langs.some(x=>x.lang===l));
  return (
    <Dialog onClose={onClose} size="md" labelledBy="mp-ed" dirty={JSON.stringify(v)!==JSON.stringify(prof)}>
      <div className="dlg-head"><div><div id="mp-ed" className="dlg-title">Edit profile</div>
        <div className="muted" style={{fontSize:'var(--text-sm)'}}>Your team sees these details on your profile and beside your work.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17}/></button></div>
      <div className="mp-form">
        <div className="mp-photo">
          <Avatar id={p.id} size={64} ring={false}/>
          <div style={{display:'flex',gap:'var(--space-2)'}}>
            <button className="btn btn-secondary" onClick={()=>set({photo:true})}><Icon name="upload" size={14}/>Upload photo</button>
            {v.photo && <button className="btn btn-ghost" onClick={()=>set({photo:false})}>Remove</button>}
          </div>
          <span className="muted" style={{fontSize:'var(--text-xs)'}}>JPG or PNG, square, at least 256px.</span>
        </div>
        <div className="mp-grid">
          <div><label htmlFor="mp-n" className="field-label">Name</label>
            <input id="mp-n" className="tr-input" value={v.name} onChange={e=>set({name:e.target.value})} aria-invalid={tried && !v.name.trim()}/>
            {tried && err && <div role="alert" className="cal-err" style={{marginTop:'var(--space-1)'}}>{err}</div>}</div>
          <div><label htmlFor="mp-ph" className="field-label">Phone</label>
            <input id="mp-ph" className="tr-input" type="tel" value={v.phone} onChange={e=>set({phone:e.target.value})}/></div>
          <div><label htmlFor="mp-loc" className="field-label">Location</label>
            <input id="mp-loc" className="tr-input" value={v.location} onChange={e=>set({location:e.target.value})} placeholder="City, region"/></div>
          <div><label htmlFor="mp-tz" className="field-label">Time zone</label>
            <ListSelect id="mp-tz" value={v.tz} label="Time zone" onChange={x=>set({tz:x})} options={MP_TZ.map(t=>({value:t, label:t}))}/></div>
        </div>
        {langRole && <div className="mp-langs">
          <div className="field-label">Languages <span className="muted" style={{fontWeight:'var(--weight-regular)'}}>(the work you’re offered uses these)</span></div>
          {v.langs.map((l,i)=>(
            <div key={l.lang} className="mp-lang">
              <span className="mp-lang__n">{l.lang}</span>
              <SegControl size="sm" label={'Level for '+l.lang} value={l.level} onChange={lv=>set({langs:v.langs.map((x,k)=>k===i?{...x, level:lv}:x)})} options={MP_LEVELS.map(x=>[x,x])}/>
              <button className="btn btn-ghost btn-icon btn-sm" aria-label={'Remove '+l.lang} onClick={()=>set({langs:v.langs.filter((_,k)=>k!==i)})}><Icon name="x" size={14}/></button>
            </div>))}
          {free.length>0 && <ListSelect value="" label="Add a language" onChange={x=>x && set({langs:[...v.langs, {lang:x, level:'Working'}]})}
            options={[{value:'', label:'Add a language…'}, ...free.map(l=>({value:l, label:l}))]} minWidth={220}/>}
        </div>}
        <div className="mp-org">
          <div className="mp-org__h"><Icon name="lock" size={13}/>Managed by your organization</div>
          <div className="mp-grid">
            {locked('Job title', p.role)}{locked('Department', p.dept)}
            {locked('Email', p.email)}{locked('Reports to', p.mgr && PEOPLE[p.mgr] ? PEOPLE[p.mgr].name : 'No one')}
          </div>
          <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-2)'}}>To change these, contact your administrator.</div>
        </div>
      </div>
      <div className="dlg-foot">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={()=>{ setTried(true); if(!err) onSave(v); }}>Save</button>
      </div>
    </Dialog>);
}

Object.assign(window, { MyProfile });
