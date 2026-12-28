// profile.jsx — Person profile as a CRM relationship record

// ---- meeting history (seeded per person) ----
function _mSeed(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return h>>>0; }
function _mRng(seed){ return function(){ let t=seed+=0x6D2B79F5; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
const MTG_TYPE = {
  kickoff:  {label:'Kickoff',         icon:'calendar',    color:'var(--accent)'},
  checkin:  {label:'Weekly check‑in', icon:'message', color:'var(--success)'},
  review:   {label:'Creative review', icon:'eye',     color:'var(--secondary-foreground)'},
  delivery: {label:'Delivery sync',   icon:'check',   color:'var(--success)'},
  renewal:  {label:'Renewal call',    icon:'phone',   color:'var(--brand-gold)'},
  qbr:      {label:'Quarterly review',icon:'chart',   color:'var(--primary)'},
};
const MTG_CH = {video:{label:'Video',icon:'video'}, call:{label:'Call',icon:'phone'}, person:{label:'In person',icon:'users'}};
const _MTG_NOTE = {
  kickoff:['Scoped the engagement and agreed first deliverables.','Aligned on goals, timeline and points of contact.'],
  checkin:['Reviewed progress, no blockers raised.','Walked through this week’s queue and priorities.','Quick status — everything on track.'],
  review:['Gave feedback on the latest cut; minor revisions.','Reviewed drafts; approved direction with notes.'],
  delivery:['Handed off final assets and confirmed receipt.','Delivered the package; signed off on quality.'],
  renewal:['Discussed renewal terms and next-year scope.','Flagged contract end; sending paperwork this week.'],
  qbr:['Reviewed quarter performance and upcoming roadmap.','Recapped deliverables and set Q3 objectives.'],
};
function genMeetings(p){
  const r=_mRng(_mSeed(p.id));
  const owner = p.owner || 'lena';
  const dates=['Jun 2','May 27','May 19','May 8','Apr 24','Apr 10','Mar 26','Mar 12','Feb 26'];
  const channels=['video','video','call','person'];
  const seq = p.rel==='renewal'
    ? ['renewal','checkin','review','checkin','delivery','kickoff']
    : ['checkin','review','checkin','delivery','qbr','checkin','kickoff'];
  const n = 5+Math.floor(r()*2);
  return seq.slice(0,n).map((t,i)=>({
    type:t, date:dates[i], channel:channels[Math.floor(r()*channels.length)],
    note:_MTG_NOTE[t][Math.floor(r()*_MTG_NOTE[t].length)], who:owner,
  }));
}

function ProfileStat({value, label, icon, color, accent}){ return <StatCard value={value} label={label} icon={icon} color={color} valueColor={accent}/>; }

function InfoRow({icon, label, value, mono, copyable, flash, last}){
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) 0',borderTop:'1px solid var(--border)'}}>
      <Icon name={icon} size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
      <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',width:74,flex:'none'}}>{label}</span>
      <span style={{flex:1,minWidth:0,fontSize:'var(--text-sm)',color:'var(--foreground)',fontWeight:'var(--weight-medium)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',fontFamily:mono?'ui-monospace,Menlo,monospace':'inherit'}}>{value}</span>
      {copyable && <button title="Copy" onClick={()=>flash&&flash('Copied '+label.toLowerCase())} style={{border:0,background:'transparent',padding:'var(--space-0-5)',cursor:'pointer',color:'var(--ink-4)',flex:'none'}}><Icon name="link" size={13}/></button>}
    </div>
  );
}

function PersonProfile({id, setPage, openTask, openDevice, flash}){
  const p = PEOPLE[id] || PL[0];
  const st = personStats(p.id);
  const ps = PERSON_STATUS[p.status];
  const rs = REL_STATUS[p.rel] || REL_STATUS.active;
  const owner = p.owner ? PEOPLE[p.owner] : null;
  const days = daysUntil(p.contractEnd);
  const meetings = React.useMemo(()=>genMeetings(p),[p.id]);
  // renewal progress assuming a 12-month term
  const renewPct = days==null ? null : Math.max(4, Math.min(100, Math.round((365-days)/365*100)));

  const actions = (
    <div style={{display:'flex',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
      <button className="btn btn-primary" onClick={()=>flash&&flash('Logging a meeting…')}><Icon name="calendar" size={15}/>Log meeting</button>
      <button className="btn btn-secondary" onClick={()=>flash&&flash('Opening email…')}><Icon name="mail" size={15}/>Email</button>
      <Menu label="Actions for this person" width={232} trigger={({props})=><button {...props} className="btn btn-ghost" aria-label="More actions for this person" style={{border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)'}}><Icon name="dots-vertical" size={16}/></button>}
                items={[{icon:'link',label:'Copy link to profile',onSelect:()=>{ try{navigator.clipboard.writeText(location.href);}catch(e){} flash&&flash('Link copied'); }},{icon:'bell',label:'Watch for updates',onSelect:()=>flash&&flash('You’ll be notified about changes to this person')},{icon:'user_plus',label:'Add to a workspace…',onSelect:()=>flash&&flash('Choose a workspace…')},{icon:'download',label:'Export contact card',onSelect:()=>flash&&flash('Preparing contact card…')},{icon:'history',label:'View change history',onSelect:()=>flash&&flash('Opening history…')}]}/>
    </div>
  );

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
            <span style={{color:'var(--secondary-foreground)'}}>{p.name}</span>
          </div>
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-5)',minWidth:0}}>
              <span style={{position:'relative',flex:'none'}}>
                <Avatar id={p.id} size={72} ring={false}/>
                <span title={ps.label} style={{position:'absolute',right:1,bottom:1,width:17,height:17,borderRadius:'50%',background:ps.color,boxShadow:'0 0 0 3.5px #fff'}}></span>
              </span>
              <div style={{minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                  <h1 style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',margin:0,color:'var(--foreground)'}}>{p.name}</h1>
                  <span className="pill" style={{background:rs.tint,color:rs.color}}>{rs.label}</span>
                </div>
                <div style={{fontSize:'var(--text-base)',color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)',marginTop:'var(--space-1-5)'}}>{p.relType} · {p.company}</div>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginTop:'var(--space-1-5)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',flexWrap:'wrap'}}>
                  <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><Icon name="pin_loc" size={13}/>{p.location}</span>
                  <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                  <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><Icon name="clock" size={13}/>{p.tz}</span>
                  <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                  <span>Working together since {p.since}</span>
                </div>
              </div>
            </div>
            {actions}
          </div>
        </div>
      </div>

      {/* body */}
      <div className="page" style={{paddingTop:'var(--space-6)'}}>
        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 340px',gap:'var(--space-5)',alignItems:'start'}}>
          {/* MAIN */}
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-5)',minWidth:0}}>
            {/* CRM stat tiles */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-3-5)'}}>
              <ProfileStat value={p.value||'In‑house'} label="Contract value" icon="chart" color="var(--success)"/>
              <ProfileStat value={days==null?'—':days+'d'} label="To renewal" icon="calendar" color="var(--brand-gold)" accent={days!=null&&p.rel==='renewal'?'var(--brand-gold)':undefined}/>
              <ProfileStat value={p.meetings} label="Meetings logged" icon="message" color="var(--secondary-foreground)"/>
              <ProfileStat value={p.lastMet} label="Last contact" icon="clock" color="var(--accent)"/>
            </div>

            {/* meeting history */}
            <div className="card card-pad">
              <SectionHead icon="message" title="Meeting history" sub={`${meetings.length} recent · ${p.meetings} all‑time`}
                action={<button className="btn btn-ghost" style={{border:'1px solid var(--border-strong)'}} onClick={()=>flash&&flash('Logging a meeting…')}><Icon name="plus" size={14}/>Log</button>}/>
              <div style={{display:'flex',flexDirection:'column'}}>
                {meetings.map((m,i)=>{ const mt=MTG_TYPE[m.type], ch=MTG_CH[m.channel]; return (
                  <div key={i} style={{display:'flex',gap:'var(--space-3-5)',position:'relative'}}>
                    <div style={{display:'flex',flexDirection:'column',alignItems:'center',flex:'none'}}>
                      <span style={{width:32,height:32,borderRadius:'50%',background:withAlpha(mt.color,'1a'),color:mt.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={mt.icon} size={15}/></span>
                      {i<meetings.length-1 && <span style={{width:2,flex:1,background:'var(--border)',minHeight:18}}></span>}
                    </div>
                    <div style={{flex:1,minWidth:0,paddingBottom:i<meetings.length-1?16:0}}>
                      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                        <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{mt.label}</span>
                        <span className="attr attr--sm">{ch.label}</span>
                        <span className="muted" style={{fontSize:'var(--text-xs)',marginLeft:'auto'}}>{m.date}</span>
                      </div>
                      <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1)',lineHeight:1.45}}>{m.note}</div>
                      <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}><Avatar id={m.who} size={16}/>with {PEOPLE[m.who].name}</div>
                    </div>
                  </div>
                );})}
              </div>
            </div>

            {/* work in flight */}
            <div className="card card-pad">
              <SectionHead icon="check_square" title="Work in flight" sub={`${st.total} total · ${st.active} active`}
                action={<span className="linkish" style={{fontSize:'var(--text-sm)',cursor:'pointer'}} onClick={()=>setPage('tasks')}>View board</span>}/>
              {st.tasks.length===0 ? <EmptyState size="sm" title="No active work."/> : (
                <div style={{display:'flex',flexDirection:'column'}}>
                  {st.tasks.map((t,i)=>{
                    const s=STATUS[t.col];
                    return (
                      <div key={t.id} onClick={()=>openTask&&openTask(t.id)}
                        style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                        onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                        <PriorityFlag k={t.priority}/>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.file}</div>
                          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginTop:'var(--space-1)'}}>
                            {t.tags.slice(0,2).map(tg=><Tag key={tg} k={tg} sm/>)}
                            <span className="muted" style={{fontSize:'var(--text-xs)'}}>Due {t.due}</span>
                          </div>
                        </div>
                        <span className="pill" style={{background:s.tint,color:s.color}}>{s.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* SIDEBAR */}
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
            {/* relationship */}
            <div className="card card-pad">
              <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Relationship</div>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginBottom:'var(--space-1)'}}>
                <span style={{width:34,height:34,borderRadius:9,background:rs.tint,color:rs.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="route" size={17}/></span>
                <div style={{flex:1}}>
                  <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{p.relType}</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)'}}>{p.company}</div>
                </div>
                <span className="pill pill--sm" style={{background:rs.tint,color:rs.color}}>{rs.label}</span>
              </div>
              {owner ? (
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) 0',borderTop:'1px solid var(--border)',marginTop:'var(--space-2)'}}>
                  <Icon name="user" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
                  <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',width:74,flex:'none'}}>Owner</span>
                  <span style={{flex:1,display:'flex',alignItems:'center',gap:'var(--space-2)',cursor:'pointer'}} onClick={()=>window.__openPerson&&window.__openPerson(owner.id)}>
                    <Avatar id={owner.id} size={20}/><span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{owner.name}</span>
                  </span>
                </div>
              ) : (
                <InfoRow icon="shield" label="Owner" value={`In‑house · ${p.dept}`}/>
              )}
              <InfoRow icon="calendar" label="Since" value={p.since}/>
              {p.value && <InfoRow icon="chart" label="Value" value={p.value}/>}
              {/* renewal */}
              {days!=null ? (
                <div style={{paddingTop:'var(--space-3)',marginTop:'var(--space-1-5)',borderTop:'1px solid var(--border)'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:'var(--space-2)'}}>
                    <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)'}}>Contract term</span>
                    <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:p.rel==='renewal'?'var(--brand-gold)':'var(--foreground)'}}>{days}d to renewal</span>
                  </div>
                  <div style={{height:6,borderRadius:3,background:'var(--background)',overflow:'hidden'}}>
                    <div style={{width:renewPct+'%',height:'100%',background:p.rel==='renewal'?'var(--brand-gold)':'var(--accent)',borderRadius:3}}></div>
                  </div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1-5)'}}>Renews {new Date(p.contractEnd).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</div>
                  {p.rel==='renewal' && <button className="btn btn-secondary" style={{marginTop:'var(--space-3)',width:'100%'}} onClick={()=>flash&&flash('Renewal started')}><Icon name="route" size={14}/>Start renewal</button>}
                </div>
              ) : (
                <div style={{paddingTop:'var(--space-3)',marginTop:'var(--space-1-5)',borderTop:'1px solid var(--border)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
                  <Icon name="shield_check" size={14} style={{color:'var(--success)'}}/>Internal team member — no contract
                </div>
              )}
            </div>

            {/* contact */}
            <div className="card card-pad">
              <div className="eyebrow" style={{marginBottom:'var(--space-1-5)'}}>Contact</div>
              <InfoRow icon="mail"    label="Email"    value={p.email} copyable flash={flash}/>
              <InfoRow icon="phone"   label="Phone"    value={p.phone} copyable flash={flash}/>
              <InfoRow icon="pin_loc" label="Location" value={p.location}/>
              <InfoRow icon="clock"   label="Timezone" value={p.tz}/>
              <div style={{marginTop:'var(--space-3)',paddingTop:'var(--space-3)',borderTop:'1px solid var(--border)',fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',lineHeight:1.55}}>{p.bio}</div>
            </div>

            {/* collections */}
            {st.owned.length>0 && (
              <div className="card card-pad">
                <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Collections · {st.collections}</div>
                <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
                  {st.owned.map((f,i)=>(
                    <div key={f.id} onClick={()=>{window.__reviewFolder=f.name;setPage('review');}}
                      style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                      onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <span style={{width:28,height:28,borderRadius:8,background:withAlpha(f.color,'1a'),color:f.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="folder" size={15}/></span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{f.name}</div>
                        <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1}}>{f.files} files · {f.size}</div>
                      </div>
                      <Icon name="chevron_right" size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* devices */}
            {st.devices.length>0 && (
              <div className="card card-pad">
                <div className="eyebrow" style={{marginBottom:'var(--space-3)'}}>Devices in custody · {st.devices.length}</div>
                <div style={{display:'flex',flexDirection:'column',gap:'var(--space-0-5)'}}>
                  {st.devices.map((d,i)=>{
                    const ty=DEVICE_TYPE[d.type], stt=DEVICE_STATUS[d.status];
                    return (
                      <div key={d.id} onClick={()=>openDevice&&openDevice(d.id)}
                        style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) var(--space-2)',margin:'0 calc(-1 * var(--space-2))',borderTop:i?'1px solid var(--border)':0,cursor:'pointer',borderRadius:8,transition:'.12s'}}
                        onMouseEnter={e=>e.currentTarget.style.background='var(--background)'}
                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                        <span style={{width:28,height:28,borderRadius:8,background:withAlpha(d.color,'1a'),color:d.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={ty.icon} size={15}/></span>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{d.name}</div>
                          <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,fontFamily:'ui-monospace,Menlo,monospace'}}>{d.ev}</div>
                        </div>
                        <span className="pill pill--sm" style={{background:stt.tint,color:stt.color,flex:'none'}}>{stt.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { PersonProfile, genMeetings });
