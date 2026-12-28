// device.jsx — Device detail page

// content categories present on a device, scaled to its file count
const DEV_CATS = [
  {key:'photos',   label:'Photos & Video', icon:'image', color:'var(--info)', w:0.34},
  {key:'messages', label:'Messages',       icon:'message', color:'var(--accent)', w:0.22},
  {key:'docs',     label:'Documents',      icon:'file', color:'var(--success)', w:0.14},
  {key:'apps',     label:'App Data',       icon:'apps', color:'var(--secondary-foreground)', w:0.12},
  {key:'browser',  label:'Browser & Web',  icon:'globe', color:'var(--brand-gold)', w:0.09},
  {key:'calls',    label:'Call Logs',      icon:'phone', color:'var(--primary)', w:0.05},
  {key:'mail',     label:'Email',          icon:'mail', color:'var(--info)', w:0.04},
];

function DevStat({value, label, icon, color}){ return <StatCard value={value} label={label} icon={icon} color={color}/>; }

function DevInfoRow({icon, label, value, mono, last, accent}){
  return (
    <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-2-5) 0',borderBottom:last?0:'1px solid var(--border)'}}>
      <Icon name={icon} size={15} style={{color:'var(--ink-4)',flex:'none'}}/>
      <span style={{fontSize:'var(--text-sm)',color:'var(--muted-foreground)',width:84,flex:'none'}}>{label}</span>
      <span style={{flex:1,minWidth:0,fontSize:'var(--text-sm)',color:accent||'var(--foreground)',fontWeight:'var(--weight-medium)',textAlign:'right',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',fontFamily:mono?'ui-monospace,Menlo,monospace':'inherit'}}>{value}</span>
    </div>
  );
}

function DeviceDetail({id, setPage, openPerson, flash}){
  const d = DEVICES.find(x=>x.id===id) || DEVICES[0];
  const ty = DEVICE_TYPE[d.type], stt = DEVICE_STATUS[d.status];
  const cust = PEOPLE[d.custodian];
  const locked = d.status==='locked';
  const [cocOpen,setCocOpen]=React.useState(false);

  const cats = DEV_CATS.map(c=>({...c, n: Math.round(d.files*c.w)}));

  // extraction / chain-of-custody timeline
  const steps = [
    {label:'Acquired', who:cust, when:d.acquired, icon:'inbox', done:true, note:d.loc},
    {label:'Imaged', who:cust, when:d.acquired, icon:'harddrive', done:!locked, note:locked?'Awaiting passcode unlock':'Bit-for-bit forensic image'},
    {label:'Processing', who:PEOPLE.tyler, when:d.last, icon:'cpu', done:d.status==='extracted'||d.status==='review', note:'Indexing & content analysis'},
    {label:'Extracted', who:PEOPLE.aria, when:d.last, icon:'shield_check', done:d.status==='extracted', note:d.status==='extracted'?`${d.files.toLocaleString()} items ready`:'Pending'},
  ];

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
            <span style={{color:'var(--secondary-foreground)'}}>{d.name}</span>
          </div>
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-5)',minWidth:0}}>
              <span style={{width:64,height:64,borderRadius:15,background:withAlpha(d.color,'1a'),color:d.color,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={ty.icon} size={30}/></span>
              <div style={{minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                  <h1 style={{fontSize:'var(--text-xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',margin:0,color:'var(--foreground)'}}>{d.name}</h1>
                  <span className="pill" style={{background:stt.tint,color:stt.color}}>{stt.label}</span>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginTop:'var(--space-2)',fontSize:'var(--text-sm)',color:'var(--muted-foreground)',flexWrap:'wrap'}}>
                  <span style={{fontFamily:'ui-monospace,Menlo,monospace',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)'}}>{d.ev}</span>
                  <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                  <span>{ty.label}</span>
                  <span style={{width:3,height:3,borderRadius:'50%',background:'var(--ink-4)'}}></span>
                  <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)'}}><Icon name={d.encrypted?'lock':'unlock'} size={13}/>{d.encrypted?'Encrypted':'Unencrypted'}</span>
                </div>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:'var(--space-3-5)'}}>
              <div style={{display:'flex',gap:'var(--space-2-5)',flexWrap:'wrap',justifyContent:'flex-end'}}>
                <button className="btn btn-primary" disabled={locked} style={locked?{opacity:.5,pointerEvents:'none'}:{}} onClick={()=>{window.__reviewFolder=d.name;setPage('review');}}><Icon name="files" size={15}/>Browse files</button>
                <button className="btn btn-secondary" onClick={()=>flash&&flash('Preparing export…')}><Icon name="download" size={15}/>Export</button>
                <Menu label="Device actions" width={228}
                  trigger={({props})=><button {...props} className="btn btn-ghost" aria-label="More device actions" style={{border:'1px solid var(--border-strong)',padding:'0 var(--space-2-5)'}}><Icon name="dots-vertical" size={16}/></button>}
                  items={[
                    {icon:'route', label:'Chain of custody', onSelect:()=>setCocOpen(true)},
                    {icon:'shield_check', label:'Verify integrity', onSelect:()=>flash&&flash('Re‑verifying hash…')},
                    {icon:'download', label:'Export report (PDF)', onSelect:()=>flash&&flash('Generating report…')},
                    {icon:'harddrive', label:'Re‑acquire image', onSelect:()=>flash&&flash('Re‑acquisition queued')},
                    'sep',
                    {icon:'trash', label:'Remove device', danger:true, onSelect:()=>flash&&flash('Removed from workspace')},
                  ]}/>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                <span style={{width:30,height:30,borderRadius:8,background:'var(--success-subtle)',color:'var(--success)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="shield_check" size={16}/></span>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>Integrity verified</div>
                  <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1,whiteSpace:'nowrap'}}>SHA‑256 hash verified ✓</div>
                </div>
              </div>
            </div>
          </div>
          {/* specs strip */}
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-3-5) var(--space-5)',marginTop:'var(--space-5)',paddingTop:'var(--space-4)',borderTop:'1px solid var(--border)',flexWrap:'wrap'}}>
            {[
              ['Model', d.model, false],
              ['OS', d.os, false],
              ['Capacity', `${d.size} / ${d.cap}`, false],
              ['Encryption', d.encrypted?'Enabled':'None', false],
              ['Serial', d.serial, true],
              ['Acquired', d.acquired, false],
              ['Intake', d.loc, false],
            ].map(([l,v,m],i)=>(
              <React.Fragment key={l}>
                {i>0 && <span style={{width:1,height:28,background:'var(--border)',flex:'none'}}></span>}
                <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1)',minWidth:0}}>
                  <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--ink-4)'}}>{l}</span>
                  <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap',fontFamily:m?'ui-monospace,Menlo,monospace':'inherit'}}>{v}</span>
                </div>
              </React.Fragment>
            ))}
            {/* custodian */}
            <span style={{width:1,height:28,background:'var(--border)',flex:'none'}}></span>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1)',minWidth:0}}>
              <span style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)',color:'var(--ink-4)'}}>Custodian</span>
              <span onClick={()=>openPerson&&openPerson(cust.id)} style={{display:'flex',alignItems:'center',gap:'var(--space-2)',cursor:'pointer'}}>
                <Avatar id={cust.id} size={18}/>
                <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',whiteSpace:'nowrap'}}>{cust.name}</span>
                <Icon name="chevron_right" size={13} style={{color:'var(--ink-4)'}}/>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* body */}
      <div className="page" style={{paddingTop:'var(--space-6)',display:'flex',flexDirection:'column',gap:'var(--space-5)'}}>
        {/* stat tiles */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-3-5)'}}>
          <DevStat value={locked?'—':d.files.toLocaleString()} label="Items extracted" icon="files" color="var(--accent)"/>
          <DevStat value={d.size} label={`of ${d.cap} used`} icon="harddrive" color="var(--success)"/>
          <DevStat value={locked?'—':d.apps} label="Applications" icon="apps" color="var(--secondary-foreground)"/>
          <DevStat value={d.last} label="Last activity" icon="clock" color="var(--brand-gold)"/>
        </div>

        {/* artifacts — centerpiece, full width */}
        {locked ? (
          <div className="card card-pad" style={{textAlign:'center',padding:'var(--space-16) var(--space-5)'}}>
            <span style={{width:52,height:52,borderRadius:14,background:'var(--destructive-subtle)',color:'var(--destructive)',display:'inline-flex',alignItems:'center',justifyContent:'center'}}><Icon name="lock" size={26}/></span>
            <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',marginTop:'var(--space-3-5)'}}>Device is locked</div>
            <div className="muted" style={{fontSize:'var(--text-sm)',marginTop:'var(--space-1-5)',maxWidth:380,margin:'var(--space-1-5) auto 0',lineHeight:1.55}}>This device is encrypted and awaiting passcode unlock before a forensic image can be taken. No content has been extracted yet.</div>
            <button className="btn btn-secondary" style={{marginTop:'var(--space-4)'}} onClick={()=>flash&&flash('Unlock request submitted')}><Icon name="fingerprint" size={15}/>Request unlock</button>
          </div>
        ) : (
          <DeviceArtifacts device={d} flash={flash}/>
        )}
      </div>

      {/* chain of custody modal */}
      {cocOpen && (
        <Dialog onClose={()=>setCocOpen(false)} size="sm" align="center" label="Chain of custody" panelStyle={{maxHeight:'86vh',overflowY:'auto'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-4) var(--space-5)',borderBottom:'1px solid var(--border)'}}>
              <span style={{width:34,height:34,borderRadius:9,background:'var(--accent-subtle)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name="link" size={17}/></span>
              <div style={{flex:1}}>
                <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>Chain of custody</div>
                <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:1}}>{d.name} · {d.ev}</div>
              </div>
              <button aria-label="Close" title="Close" className="btn btn-ghost btn-icon" onClick={()=>setCocOpen(false)}><Icon name="x" size={17}/></button>
            </div>
            <div style={{padding:'var(--space-5) var(--space-5)'}}>
              {steps.map((s,i)=>(
                <div key={i} style={{display:'flex',gap:'var(--space-3-5)',position:'relative'}}>
                  <div style={{display:'flex',flexDirection:'column',alignItems:'center',flex:'none'}}>
                    <span style={{width:32,height:32,borderRadius:'50%',background:s.done?'var(--accent-subtle)':'var(--background)',color:s.done?'var(--accent)':'var(--ink-4)',display:'flex',alignItems:'center',justifyContent:'center',border:'1px solid '+(s.done?'transparent':'var(--border-strong)'),flex:'none'}}><Icon name={s.done?'check':s.icon} size={15} sw={s.done?2.4:1.75}/></span>
                    {i<steps.length-1 && <span style={{width:2,flex:1,background:s.done?'var(--accent)':'var(--border)',opacity:s.done?.35:1,minHeight:22}}></span>}
                  </div>
                  <div style={{flex:1,paddingBottom:i<steps.length-1?16:0}}>
                    <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',flexWrap:'wrap'}}>
                      <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{s.label}</span>
                      {!s.done && <span className="pill pill--sm" style={{background:'var(--secondary)',color:'var(--secondary-foreground)',border:'1px solid var(--border-strong)'}}>Pending</span>}
                      <span className="muted" style={{fontSize:'var(--text-xs)',marginLeft:'auto'}}>{s.when}</span>
                    </div>
                    <div className="muted" style={{fontSize:'var(--text-xs)',marginTop:'var(--space-1)'}}>{s.note}</div>
                    <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)'}}><Avatar id={s.who.id} size={17}/>{s.who.name}</div>
                  </div>
                </div>
              ))}
              <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginTop:'var(--space-1-5)',padding:'var(--space-3) var(--space-3-5)',background:'var(--success-subtle)',borderRadius:10}}>
                <Icon name="shield_check" size={16} style={{color:'var(--success)',flex:'none'}}/>
                <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>Integrity verified — <span style={{fontFamily:'ui-monospace,Menlo,monospace'}}>SHA‑256</span> matches the original acquisition image.</span>
              </div>
            </div>
          </Dialog>
      )}
    </div>
  );
}

Object.assign(window, { DeviceDetail });
