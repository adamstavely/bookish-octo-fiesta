// labs.jsx — Labs / beta feature opt-in workspace
const LAB_STATUS = {
  alpha:        {label:'Alpha',        tint:'var(--destructive-subtle)',  color:'var(--destructive-hover)'},
  beta:         {label:'Beta',         tint:'var(--accent-subtle)',   color:'var(--accent-hover)'},
  experimental: {label:'Experimental', tint:'var(--warning-subtle)', color:'var(--warning-foreground)'},
  released:     {label:'Released',     tint:'var(--success-subtle)', color:'var(--success-foreground)'},
};

const LAB_GROUPS = [
  {
    cat:'Workspaces',
    icon:'grid',
    ws:true,
    sub:'Released workspaces are on for everyone. Turn on others to preview them.',
    features:[
      {id:'ws_knowledge', ws:'knowledge', name:'Knowledge Share', status:'released', default:true, icon:'ws_knowledge',
        desc:'Turn what your team knows into shared knowledge, including what only lives in people’s heads.'},
      {id:'ws_le2', ws:'le2', name:'Language Support', status:'released', default:true, icon:'ws_language',
        desc:'A queue of translation requests routed to the team that knows the language, for managers to assign and linguists to claim.'},
      {id:'ws_review', ws:'review', name:'File Triage', status:'released', default:true, icon:'ws_triage',
        desc:'Justify the files you marked valuable, get them approved, and build packages.'},
      {id:'ws_teams', ws:'teams', name:'Teams', status:'released', default:true, icon:'ws_teams',
        desc:'People, capacity, availability and leave across your teams.'},
      {id:'ws_clearance', ws:'clearance', name:'Clearance', status:'beta', icon:'ws_clearance',
        desc:'Screen and clear public statements before they are released.'},
      {id:'ws_memos', ws:'memos', name:'Memos', status:'beta', icon:'ws_memos',
        desc:'Review, concur and pass memos up the chain of approval.'},
      {id:'ws_briefings', ws:'briefings', name:'Briefing Books', status:'beta', icon:'ws_briefings',
        desc:'Build and collate briefing books from files, memos and notes.'},
      {id:'ws_requests', ws:'requests', name:'Requests', status:'beta', icon:'ws_requests',
        desc:'Language, review, approval and clearance requests in one queue. Also adds My requests to your avatar menu.'},
      {id:'ws_upload', ws:'upload', name:'Data Upload', status:'experimental', icon:'ws_upload',
        desc:'Intake forms that bring new datasets into the ecosystem.'},
    ],
  },
  {
    cat:'AI & Agents',
    icon:'sparkle',
    features:[
      {id:'agent_fleet', name:'AI agent fleet', status:'alpha', icon:'cpu',
        desc:'AI agents that work on your matters. Adds the Agent fleet tab under the bell, agent runs on the Tasks board and list, the agents filter.'},
      {id:'agent_delegate', name:'Delegate to agents', status:'alpha', icon:'route', requires:'agent_fleet',
        desc:'Hand a request or task to an agent instead of a teammate: \u201cDelegate to agent\u201d, \u201cRun with\u2026\u201d on task cards, and agent options in New request.'},
      {id:'live_watch', name:'Live watch', status:'beta', icon:'pulse',
        desc:'A live, streaming feed of AI-detected events on your watched subjects, shown on the Investigator dashboard.'},
      {id:'ai_search_mode', name:'AI Mode search', status:'beta', icon:'search',
        desc:'An AI Mode switch on the search bar that answers your question in plain language, with citations to the sources.'},
      {id:'ai_overview', name:'AI overview in search results', status:'beta', icon:'sparkle',
        desc:'A short AI-written summary of the result set at the top of search results.'},
      {id:'ai_file_summary', name:'AI file summaries', status:'beta', icon:'file',
        desc:'An AI-generated summary pinned above each document in the Review queue.',
        note:'Summaries can be wrong \u2014 verify before coding.'},
      {id:'autonomous_agents', name:'Autonomous agent runs', status:'alpha', icon:'autonomous', requires:'agent_delegate',
        desc:'Let agents complete multi-step missions end-to-end without pausing at approval gates. You review only the final result.',
        note:'Skips human-in-the-loop checkpoints — not recommended on active matters.'},
      {id:'semantic_search', name:'Semantic evidence search', status:'beta', icon:'search',
        desc:'Ask questions in plain language across every document, device and transcript. Ranks by meaning, not just keywords.'},
      {id:'auto_memos', name:'Auto-drafted memos', status:'alpha', icon:'pen',
        desc:'Generate a first-draft legal memo from a briefing packet, complete with citations to source exhibits.',
        note:'Drafts require attorney review before use.'},
    ],
  },
  {
    cat:'Review & Analysis',
    icon:'shield',
    features:[
      {id:'privilege_detect', name:'Smart privilege detection', status:'beta', icon:'shield_check',
        desc:'Automatically flags likely attorney-client privileged material in the review queue as documents are ingested.'},
      {id:'predictive_coding', name:'Predictive coding suggestions', status:'experimental', icon:'target',
        desc:'Learns from your relevance calls and pre-suggests coding decisions on the rest of the set.',
        note:'Accuracy improves after ~200 manual codes.'},
      {id:'timeline_recon', name:'Timeline reconstruction', status:'alpha', icon:'history',
        desc:'Builds an interactive chronology of events automatically from dates found across evidence and communications.'},
    ],
  },
  {
    cat:'Workspace & Productivity',
    icon:'sliders',
    features:[
      {id:'welcome_modal', name:'Welcome on first visit', status:'beta', icon:'sparkle',
        desc:'The five-step welcome (your setup, your role, where Explorer opens, where to start) opens the first time someone signs in. Off by default; tours stay in Help › Tutorials either way.'},
      {id:'map_search', name:'Map search', status:'experimental', icon:'globe',
        desc:'Draw an area on a map to find reports, imagery and signals located inside it. Adds a Map tab to the lists in Explorer › Data.'},
      {id:'command_palette', name:'Command palette', status:'beta', icon:'code',
        desc:'Press \u2318K anywhere to jump to any workspace, task or record and run quick actions without the mouse.'},
      {id:'voice_dictation', name:'Voice dictation', status:'beta', icon:'mic',
        desc:'Dictate memos and notes with on-device transcription and automatic term-base formatting.'},
      {id:'live_cursors', name:'Live collaboration cursors', status:'experimental', icon:'users',
        desc:'See teammates\u2019 cursors and selections in real time while co-editing a workspace.',
        note:'May affect performance on large boards.'},
    ],
  },
];

const ALL_LAB_FEATURES = LAB_GROUPS.flatMap(g=>g.features);
const isOnIn = (feats, f)=> (f.id in feats) ? !!feats[f.id] : !!f.default;
const LAB_FEATURE_BY_ID = Object.fromEntries(ALL_LAB_FEATURES.map(f=>[f.id, f]));
function broadcastLabs(){ try{ window.dispatchEvent(new CustomEvent('labs:change')); }catch(e){} }

function LabToggle({on, onChange, disabled, size='md', 'aria-label':ariaLabel}){
  const w = size==='lg'?52:42, h = size==='lg'?30:24, k = h-4, tx = on?(w-h+2):2;
  return (
    <button role="switch" aria-checked={on} aria-label={ariaLabel} disabled={disabled} onClick={()=>!disabled&&onChange(!on)}
      style={{position:'relative',width:w,height:h,borderRadius:999,border:0,padding:0,flex:'none',
        background:on?'var(--accent)':'var(--border-strong)',opacity:disabled?.4:1,
        cursor:disabled?'not-allowed':'pointer',transition:'background .22s cubic-bezier(.2,.8,.3,1)'}}>
      <span style={{position:'absolute',top:2,left:tx,width:k,height:k,borderRadius:'50%',background:'#fff',
        boxShadow:'0 1px 3px rgba(15,23,42,.3)',transition:'left .22s cubic-bezier(.2,.8,.3,1)'}}></span>
    </button>
  );
}

function LabStatusPill({status}){ return <StatusPill k={status} map={LAB_STATUS} variant="label"/>; }

function FeatureCard({f, on, enrolled, onToggle, blockedBy}){
  const usable = enrolled && !blockedBy;
  return (
    <div className="card card-pad" style={{display:'flex',gap:'var(--space-3-5)',alignItems:'flex-start',
      borderColor:on&&enrolled?'var(--accent)':'var(--border)',
      boxShadow:on&&enrolled?'0 0 0 1px var(--accent), var(--shadow-sm)':'var(--shadow-sm)',
      opacity:usable?1:.62,transition:'border-color .18s, box-shadow .18s, opacity .18s'}}>
      <span style={{width:38,height:38,borderRadius:10,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',
        background:on&&enrolled?'var(--accent-subtle)':'var(--secondary)',color:on&&enrolled?'var(--accent)':'var(--secondary-foreground)',transition:'.18s'}}>
        <Icon name={f.icon} size={19}/>
      </span>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',marginBottom:'var(--space-1)'}}>
          <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{f.name}</span>
          <LabStatusPill status={f.status}/>
        </div>
        <p style={{margin:0,fontSize:'var(--text-sm)',lineHeight:1.5,color:'var(--secondary-foreground)',textWrap:'pretty'}}>{f.desc}</p>
        {blockedBy && (
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',fontWeight:'var(--weight-medium)'}}>
            <Icon name="link" size={13} style={{flex:'none'}}/>
            <span>Requires {blockedBy.name}</span>
          </div>
        )}
        {f.note && (
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',marginTop:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--warning-foreground)',fontWeight:'var(--weight-medium)'}}>
            <Icon name="alert" size={13} style={{flex:'none'}}/>
            <span>{f.note}</span>
          </div>
        )}
      </div>
      <div style={{paddingTop:'var(--space-0-5)'}}>
        <LabToggle on={on} disabled={!usable} onChange={v=>onToggle(f, v)}/>
      </div>
    </div>
  );
}

function LabsPage({setPage, flash}){
  const [enrolled, setEnrolled] = React.useState(()=>{ try{ return localStorage.getItem('imin_labs_enrolled')==='1'; }catch(e){ return false; } });
  const [feats, setFeats] = React.useState(()=>{ try{ return JSON.parse(localStorage.getItem('imin_labs_features')||'{}'); }catch(e){ return {}; } });

  React.useEffect(()=>{ try{ localStorage.setItem('imin_labs_enrolled', enrolled?'1':'0'); }catch(e){} }, [enrolled]);
  React.useEffect(()=>{ try{ localStorage.setItem('imin_labs_features', JSON.stringify(feats)); }catch(e){} }, [feats]);

  // the hero count and "Turn all off" cover experiments only, not workspaces
  const enabledCount = ALL_LAB_FEATURES.filter(f=>!f.ws && feats[f.id]).length;

  function toggleEnroll(v){
    setEnrolled(v);
    try{ localStorage.setItem('imin_labs_enrolled', v?'1':'0'); }catch(e){}
    broadcastLabs();
    flash && flash(v?'You\u2019re in \u2014 experimental features unlocked':'Left the Labs program');
  }
  function toggleFeature(f, v){
    const next = {...feats, [f.id]:v};
    // turning a feature off also turns off anything that requires it
    if(!v){ let changed=true; while(changed){ changed=false;
      ALL_LAB_FEATURES.forEach(x=>{ if(x.requires && next[x.id] && !next[x.requires]){ next[x.id]=false; changed=true; } }); } }
    setFeats(next);
    try{ localStorage.setItem('imin_labs_features', JSON.stringify(next)); }catch(e){}
    broadcastLabs();
    flash && flash((f.ws?(v?'Workspace on':'Workspace off'):(v?'Enabled':'Disabled'))+' \u00B7 '+f.name);
  }
  function disableAll(){
    const keep = Object.fromEntries(Object.entries(feats).filter(([k])=>(LAB_FEATURE_BY_ID[k]||{}).ws));
    setFeats(keep);
    try{ localStorage.setItem('imin_labs_features', JSON.stringify(keep)); }catch(e){}
    broadcastLabs();
    flash && flash('All experimental features turned off');
  }

  return (
    <div className="rise">
      {/* hero */}
      <div style={{position:'relative',overflow:'hidden',borderBottom:'1px solid var(--border)',background:'rgba(255,255,255,.4)'}}>
        <HeroPattern opacity={0.7}/>
        <div className="page" style={{position:'relative',zIndex:1,paddingTop:'var(--space-8)',paddingBottom:'var(--space-8)'}}>
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
            <div style={{display:'flex',gap:'var(--space-5)',alignItems:'center'}}>
              <span style={{width:56,height:56,borderRadius:16,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',
                background:'linear-gradient(150deg,var(--primary),var(--accent))',color:'#fff',boxShadow:'0 8px 22px rgba(0,115,230,.28)'}}>
                <Icon name="beaker" size={28} sw={1.6}/>
              </span>
              <div>
                <div className="eyebrow" style={{marginBottom:'var(--space-1-5)'}}>Beta Program</div>
                <p className="sec" style={{fontSize:'var(--text-base)',margin:0}}>Try experimental features before they ship — and help decide what does.</p>
              </div>
            </div>
            <div style={{display:'flex',gap:'var(--space-2-5)',alignItems:'center'}}>
              {enrolled && enabledCount>0 && (
                <button className="btn btn-secondary" onClick={disableAll}><Icon name="x" size={14}/>Turn all off</button>
              )}
              <span className="pill" style={{background:enrolled?'var(--success-subtle)':'var(--secondary)',color:enrolled?'var(--success)':'var(--muted-foreground)'}}>
                
                {enrolled? (enabledCount+' active') : 'Not enrolled'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="page" style={{paddingTop:'var(--space-6)',display:'grid',gridTemplateColumns:'minmax(0,1fr) 316px',gap:'var(--space-6)',alignItems:'start'}}>
        {/* main column */}
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-6)'}}>
          {/* enrollment / disclaimer card */}
          <div className="card" style={{overflow:'hidden',borderColor:enrolled?'var(--accent)':'var(--border-strong)',
            boxShadow:enrolled?'0 0 0 1px var(--accent), var(--shadow)':'var(--shadow)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-4)',padding:'var(--space-5) var(--space-5)',
              background:enrolled?'var(--accent-subtle)':'var(--background)',borderBottom:'1px solid var(--border)'}}>
              <span style={{width:40,height:40,borderRadius:11,flex:'none',display:'flex',alignItems:'center',justifyContent:'center',
                background:enrolled?'var(--accent)':'#fff',color:enrolled?'#fff':'var(--secondary-foreground)',border:enrolled?'0':'1px solid var(--border-strong)'}}>
                <Icon name={enrolled?'check':'flask'} size={20} sw={enrolled?3:1.7}/>
              </span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'var(--text-md)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{enrolled?'You\u2019re in the Labs program':'Join the Labs program'}</div>
                <div style={{fontSize:'var(--text-sm)',color:'var(--secondary-foreground)',marginTop:1}}>{enrolled?'Toggle individual features on or off below.':'Opt in to unlock the experimental features on this page.'}</div>
              </div>
              <LabToggle on={enrolled} size="lg" onChange={toggleEnroll}/>
            </div>
            <div style={{padding:'var(--space-4) var(--space-5) var(--space-5)'}}>
              <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--secondary-foreground)',marginBottom:'var(--space-3)',display:'flex',alignItems:'center',gap:'var(--space-2)'}}>
                <Icon name="alert" size={15} style={{color:'var(--warning-foreground)'}}/>Before you opt in
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--space-2-5) var(--space-6)'}}>
                {[
                  ['sync','Rough around the edges','Features here are under active development. They can change, misbehave, or be removed without notice.'],
                  ['route','May never ship','Experiments are how we learn what works. Some graduate to the product; many don\u2019t.'],
                  ['database','Runs on live data','You\u2019re working with real matters. Use judgment before enabling anything on active, sensitive work.'],
                  ['sliders','Reversible anytime','Flip any switch off and the feature disappears immediately. Nothing here is permanent.'],
                ].map(([ic,t,d])=>(
                  <div key={t} style={{display:'flex',gap:'var(--space-2-5)',alignItems:'flex-start'}}>
                    <span style={{color:'var(--muted-foreground)',marginTop:1,flex:'none'}}><Icon name={ic} size={15}/></span>
                    <div>
                      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{t}</div>
                      <div style={{fontSize:'var(--text-xs)',lineHeight:1.5,color:'var(--muted-foreground)',marginTop:1,textWrap:'pretty'}}>{d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* feature groups */}
          {LAB_GROUPS.map(g=>(
            <div key={g.cat}>
              <SectionHead title={g.cat} icon={g.icon}
                sub={g.features.filter(f=>isOnIn(feats,f)).length+' of '+g.features.length+' on'+(g.sub?' \u00B7 '+g.sub:'')}/>
              <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
                {g.features.map(f=>(
                  <FeatureCard key={f.id} f={f} on={isOnIn(feats,f)} enrolled={enrolled} onToggle={toggleFeature}
                    blockedBy={f.requires && !feats[f.requires] ? LAB_FEATURE_BY_ID[f.requires] : null}/>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* sidebar */}
        <aside style={{position:'sticky',top:'calc(var(--header-h) + 40px)',display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          <div className="card card-pad">
            <div style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)',marginBottom:'var(--space-1-5)'}}>What is Labs?</div>
            <p style={{margin:0,fontSize:'var(--text-sm)',lineHeight:1.55,color:'var(--secondary-foreground)',textWrap:'pretty'}}>
              A preview shelf for capabilities the team is still building. Opting in lets you test them on your real work and shape where they go next.
            </p>
            <div className="divider" style={{margin:'var(--space-3-5) 0'}}></div>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
              {[
                [LAB_STATUS.alpha,'Early, unstable, may break'],
                [LAB_STATUS.beta,'Working, still being refined'],
                [LAB_STATUS.experimental,'A concept we\u2019re testing'],
              ].map(([s,d])=>(
                <div key={s.label} style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)'}}>
                  <span className="pill pill--sm" style={{background:s.tint,color:s.color,minWidth:82,justifyContent:'center'}}>{s.label}</span>
                  <span style={{fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>{d}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad" style={{background:'var(--background)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',marginBottom:'var(--space-2)'}}>
              <span style={{color:'var(--accent)'}}><Icon name="megaphone" size={17}/></span>
              <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>Tell us what you think</span>
            </div>
            <p style={{margin:'0 0 var(--space-3)',fontSize:'var(--text-sm)',lineHeight:1.55,color:'var(--secondary-foreground)',textWrap:'pretty'}}>
              Your feedback on these experiments directly decides what graduates to the platform.
            </p>
            <button className="btn btn-secondary" style={{width:'100%'}} onClick={()=>flash&&flash('Feedback form coming soon')}>
              <Icon name="share-variant" size={14}/>Share feedback
            </button>
          </div>

          <div style={{fontSize:'var(--text-xs)',color:'var(--muted-foreground)',lineHeight:1.55,padding:'0 var(--space-1)',textWrap:'pretty'}}>
            Questions about a feature? Reach the platform team in <span className="linkish">#mcaap-labs</span>.
          </div>
        </aside>
      </div>
    </div>
  );
}

// shown when someone lands on a workspace that's switched off (or was retired)
function WorkspaceOff({id, setPage}){
  const merged = id==='prep';
  const w = (typeof WORKSPACES!=='undefined' && WORKSPACES.find(x=>x.id===id)) || {name: merged?'Prep':'This workspace', icon:'grid'};
  return (
    <div className="rise page" style={{paddingTop:'var(--space-16)',paddingBottom:'var(--space-16)',display:'flex',justifyContent:'center'}}>
      <div className="card card-pad" style={{maxWidth:460,width:'100%',textAlign:'center',padding:'var(--space-8) var(--space-8)'}}>
        <span style={{width:52,height:52,borderRadius:14,margin:'0 auto var(--space-4)',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--secondary)',color:'var(--muted-foreground)'}}>
          <Icon name={w.icon} size={24}/></span>
        <h1 style={{fontSize:'var(--text-lg)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.02em',margin:'0 0 var(--space-1-5)',color:'var(--foreground)'}}>
          {merged ? 'Prep is no longer a workspace' : w.name+' is turned off'}</h1>
        <p style={{fontSize:'var(--text-base)',lineHeight:1.55,color:'var(--secondary-foreground)',margin:'0 0 var(--space-5)'}}>
          {merged ? 'Drafting from templates has been retired. First-pass work now lives in File Triage.'
                  : 'This workspace is still in preview. Turn it on in Labs to try it.'}</p>
        <div style={{display:'flex',gap:'var(--space-2)',justifyContent:'center'}}>
          <button className="btn btn-secondary" onClick={()=>setPage('dashboard')}><Icon name="chevron_left" size={15}/>Back to dashboard</button>
          {merged
            ? <button className="btn btn-primary" onClick={()=>setPage('review')}>Go to File Triage<Icon name="arrow_right" size={15}/></button>
            : <button className="btn btn-primary" onClick={()=>setPage('labs')}><Icon name="beaker" size={15}/>Open Labs</button>}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { WorkspaceOff, LabsPage, LabToggle, LAB_GROUPS, LAB_STATUS, LAB_FEATURE_BY_ID, ALL_LAB_FEATURES, broadcastLabs });
