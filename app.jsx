// app.jsx — root, routing, shared task state + AI agent integration
function App(){
  // #transversion opens the tool straight away (used by "Open Transversion in a new tab")
  const [tvDeep, setTvDeep] = React.useState(() => location.hash === '#transversion');
  // D-056: request drawer (from any request row) and the full request page
  const [reqDrawer, setReqDrawer] = React.useState(null);      // {id, focus}
  const [reqPageId, setReqPageId] = React.useState(() => location.hash.startsWith('#req-') ? location.hash.slice(5) : null);
  window.__openRequest = (id, o) => setReqDrawer({ id, focus: o && o.focus });
  const [page, setPageRaw] = React.useState(() => location.hash === '#transversion' ? 'tools' : location.hash.startsWith('#req-') ? 'request' : ((window.IMIN_PREFS||{}).startPage) || 'dashboard');
  // D-173: Explorer has three views, so 'explore' also says which one to land on
  const setPage = (p) => { exLanding(p); setPageRaw(p); };
  useExTick();
  window.__openRequestPage = (id) => { window.__reqBack = page === 'request' ? (window.__reqBack || 'dashboard') : page; setReqPageId(id); setPage('request'); };
  const [tasks, setTasks] = React.useState(TASKS);
  const [selectedTask, setSelectedTask] = React.useState(null);
  const [creating, setCreating] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const [searchQuery, setSearchQuery] = React.useState('finance');
  const [profileId, setProfileId] = React.useState(null);
  const [deviceId, setDeviceId] = React.useState(null);
  const [topicId, setTopicId] = React.useState(null);
  const [entityId, setEntityId] = React.useState(null);
  const [dashRole, setDashRole] = React.useState(() => { try { return localStorage.getItem('imin_dash_role') || (window.IMIN_PREFS||{}).dashRole || 'investigator'; } catch(e) { return 'investigator'; } });
  const [aiQuery, setAiQuery] = React.useState('');
  function changeDashRole(r){ setDashRole(r); try { localStorage.setItem('imin_dash_role', r); } catch(e) {} }

  // ---- AI agents ----
  const [t, setTweak] = useTweaks(AGENT_TWEAK_DEFAULTS);
  const [runId, setRunId] = React.useState(null);            // open run detail
  const [newReq, setNewReq] = React.useState(false);         // "New request" chooser
  const [kickoff, setKickoff] = React.useState(null);        // {agentId, prefill}
  // Ask Donovan: docked right panel, stays open across pages, resizable (width remembered)
  // D-078: closed when the app opens (the package viewer opens it for itself); only its width is remembered
  const [donovan, setDonovan] = React.useState(false);
  const [donovanW, setDonovanW] = React.useState(()=>{ try{ return Math.max(320,Math.min(640,+localStorage.getItem('imin_donovan_w')||400)); }catch(e){ return 400; } });
  const [vw, setVw] = React.useState(window.innerWidth);
  React.useEffect(()=>{ const r=()=>setVw(window.innerWidth); window.addEventListener('resize',r); return ()=>window.removeEventListener('resize',r); },[]);
  React.useEffect(()=>{ try{ localStorage.setItem('imin_donovan_w', String(donovanW)); }catch(e){} },[donovan, donovanW]);
  function toggleDonovan(v){ setDonovan(o=> typeof v==='boolean' ? v : !o); }
  React.useEffect(()=>{ window.__donovanOpen = donovan; try{ window.dispatchEvent(new CustomEvent('donovan:open')); }catch(e){} },[donovan]);
  const agentProps = { glyph:t.glyph, framing:t.framing, flat:t.flat, convergence:t.convergence };

  function openRun(id){ if(!labActive('agent_fleet')) return; setRunId(id); setPage('agentrun'); }
  function openNewRequest(){ setNewReq(true); }
  function goAgents(){ window.__tasksView='fleet'; setPage('tasks'); }
  window.__goAgents = goAgents;
  function openKickoff(agentId, prefill){ if(!labActive('agent_delegate')) return; setNewReq(false); setKickoff({agentId:agentId||null, prefill:prefill||null}); }
  function launchAgent(agentId, mode){
    setKickoff(null);
    const code = AGENTS[agentId].code;
    flash(code+' launched — running now');
    const existing = RUNS.find(r=>r.agent===agentId && (r.status==='running'||r.status==='needs_you'||r.status==='ready'));
    if(existing){ openRun(existing.id); } else { goAgents(); }
  }
  function teamRequest(type){ setNewReq(false); flash((type?type.label:'Request')+' submitted to your team'); }

  function runSearch(q){ setSearchQuery((q||'').trim()||'finance'); setPage('search'); window.scrollTo({top:0}); }
  window.__runSearch = runSearch;
  // structured data prototype: the "Analyze in workspace" handoff
  useSdTick();
  const [sdCtx, setSdCtx] = React.useState(null);
  window.__sdAnalyze = setSdCtx;
  // Variant 4: the investigations panel
  const [invPanel, setInvPanel] = React.useState(false);
  React.useEffect(()=>{ const t=()=>setInvPanel(o=>!o), o=()=>setInvPanel(true);
    window.addEventListener('sdinv:toggle',t); window.addEventListener('sdinv:open',o);
    return ()=>{ window.removeEventListener('sdinv:toggle',t); window.removeEventListener('sdinv:open',o); }; },[]);
  React.useEffect(()=>{ window.dispatchEvent(new CustomEvent('sdinv:state',{detail:{open:invPanel}})); },[invPanel]);
  const invOn = false; // Investigations is its own space now: the header icon goes to a page
  function runAISearch(q){ setAiQuery((q||'').trim()); if((q||'').trim()) anAsk(q,{fresh:true}); setPage('aisearch'); window.scrollTo({top:0}); }
  function openPerson(id){ setProfileId(id); setPage('profile'); }
  function openDevice(id){ setDeviceId(id); setPage('device'); }
  function openTopic(id){ setTopicId(id); setPage('topic'); }
  function openEntity(id){ setEntityId(id); setPage('entity'); window.scrollTo({top:0}); }
  window.__openPerson = openPerson;
  window.__openEntity = openEntity;
  window.__runAISearch = runAISearch;
  window.__openKickoff = (agentId, prefill)=>openKickoff(agentId, prefill);
  window.__openRun = openRun;
  window.__agentTweaks = agentProps;
  window.__setPage = setPage; window.__setRole = (r)=>changeDashRole(r);
  // remember where you came from, for back arrows (D-140)
  const lastPageRef = React.useRef(page);
  React.useEffect(()=>{ if(lastPageRef.current!==page){ window.__prevPage = lastPageRef.current; lastPageRef.current = page; } },[page]);
  window.__flash = (m, tone)=>flash(m, tone);
  window.__openAskAI = ()=>setDonovan(true);
  window.__toggleDonovan = toggleDonovan;
  const [focus, setFocus] = React.useState(null); // e.g. the file open in the results viewer
  window.__setFocus = setFocus;
  window.__openTasks = (o={})=>{ window.__tasksView=o.view||'board'; window.__tasksAsg=o.asg||null; window.__tasksWf=o.wf||null; setPage('tasks'); };

  // the app handles scroll itself: every page opens at the top (the browser must not restore an old position)
  React.useEffect(()=>{ try{ history.scrollRestoration='manual'; }catch(e){} },[]);
  React.useEffect(()=>{ window.scrollTo(0,0); const r=requestAnimationFrame(()=>window.scrollTo(0,0)); return ()=>cancelAnimationFrame(r); }, [page, runId]);

  function moveTask(id, col){ setTasks(ts=>ts.map(t=>t.id===id?{...t,col}:t)); }
  function openTask(id){ setSelectedTask(id); }
  function addTask(t){ setTasks(ts=>[t,...ts]); flash('Task created'); }
  // toast tone: pass one, or it's inferred from the wording (errors and limits aren't shown as success)
  function flash(msg, tone){
    const t = tone || (/\b(must|can.?t|couldn.?t|cannot|failed|error|invalid|too large)\b/i.test(msg) ? 'error'
      : /\b(coming soon|not available|preview|nothing to)\b/i.test(msg) ? 'info' : 'success');
    setToast({msg, tone:t}); clearTimeout(window.__t); window.__t=setTimeout(()=>setToast(null), t==='error'?4000:2400);
  }

  const task = tasks.find(t=>t.id===selectedTask);

  // page header (breadcrumbs + name) for every page except the dashboard; workspace pages draw their own via WsHeader
  const CEX = 'Explorer', ROOT = {label:'Search', page:'explore'};
  const nameOf = (list,id)=>((list||[]).find(x=>x.id===id)||{}).name;
  const META = {
    // Explorer: title stays, crumbs show the subpage
    explore:  {title:CEX, crumbs:[{label:{start:'Start page',data:'Search',graph:'Graph',map:'Map'}[exView()]}]},
    aisearch: {title:CEX, crumbs:[ROOT,{label:'AI answer'}]},
    entity:   {title:CEX, crumbs:[ROOT,{label:((typeof SUBJ_BY_ID!=='undefined'&&SUBJ_BY_ID[entityId])||{}).name||'Entity profile'}]},
    device:   {title:CEX, crumbs:[ROOT,{label:nameOf(typeof DEVICES!=='undefined'&&DEVICES, deviceId)||'Device'}]},
    topic:    {title:CEX, crumbs:[ROOT,{label:nameOf(typeof TOPICS!=='undefined'&&TOPICS, topicId)||'Topic'}]},
    // Tasks has one subpage (an agent run)
    tasks:    {title:'Tasks', tour:'tasks-title'},
    agentrun: {title:'Tasks', crumbs:[{label:'Board',page:'tasks'},{label:'Agent run'}]},
    // single pages: title only
    profile:  {title:(PEOPLE[profileId]||{}).name||'Profile'},
    metrics:  {title:'Metrics'},
    tools:    {title:'Tools'},
    termbase: {title:'Term base'},
    labs:     {title:'Labs'},
    myprofile:{title:'My profile'},
    preferences:{title:'Preferences', crumbs:[{label:'My profile', page:'myprofile'},{label:'Preferences'}], back:{page:'myprofile', label:'Back to My profile'}},
    'ai-search':{title:'AI Search'},
  };
  const ownHead = page==='explore';   // the views draw their own header, with the search box and the switch
  const meta = page==='aisearch' && window.__canAsk() ? null : META[page];   // the answers page draws its own header
  // what Donovan is looking at
  const wsName = (typeof WORKSPACES!=='undefined' && (WORKSPACES.find(w=>w.id===page)||{}).name);
  const ctxLabel = page==='dashboard' ? (dashRole==='translator' ? 'Dashboard › Translation queue' : 'Dashboard')
    : meta ? meta.title + (meta.crumbs && meta.crumbs.length ? ' › ' + meta.crumbs[meta.crumbs.length-1].label : '')
    : (wsName ? wsName + ' › Queue' : 'This page');
  const donovanCtx = {page, role:dashRole, focus, label: page==='search' ? 'Explorer › '+(focus||'Results for “'+searchQuery+'”') : ctxLabel};
  // available width for page content → stack layouts when the panel squeezes it
  const mainW = vw - (donovan ? donovanW : 0) - (invOn ? 400 : 0);
  // D-159: each page has a layout width. fluid = work surfaces; wide (≤1600) = overviews; narrow (≤960) = settings and forms
  const PAGE_WIDTH = {review:'fluid', le2:'fluid', tasks:'fluid', search:'fluid', aisearch:'fluid', clearance:'fluid', memos:'fluid', briefings:'fluid', upload:'fluid',
    preferences:'narrow'};
  const pw = page==='explore' && ['graph','map'].includes(exView()) ? 'fluid' : PAGE_WIDTH[page] || 'wide';
  const mainCls = 'main-col pw-'+pw + (mainW < 1100 ? ' lt1100' : '') + (mainW < 860 ? ' lt860' : '') + (mainW < 640 ? ' lt640' : '') + (mainW >= 1480 ? ' gt1440' : '');

  useLabsTick();
  let body;
  if(page==='prep' || (isWorkspaceId(page) && !wsEnabled(page))) body=<WorkspaceOff id={page} setPage={setPage}/>;
  else if(page==='agentrun' && labActive('agent_fleet')) body=<AgentRunDetail runId={runId} setPage={setPage} flash={flash} {...agentProps}/>;
  else if(page==='dashboard') body=<Dashboard setPage={setPage} openTask={openTask} openCreate={openNewRequest} role={dashRole}/>;
  else if(page==='tasks') body=<TasksPage tasks={tasks} moveTask={moveTask} openTask={openTask} openCreate={openNewRequest} openKickoff={openKickoff} openRun={openRun} flash={flash} role={dashRole} {...agentProps}/>;
  else if(page==='metrics') body=<MetricsPage/>;
  else if(page==='tools') body=<ToolsPage setPage={setPage} flash={flash}/>;
  else if(page==='explore') body=<ExplorerPage setPage={setPage} openCreate={openNewRequest} flash={flash} onSearch={runSearch} openPerson={openPerson} openDevice={openDevice} openTopic={openTopic} openEntity={openEntity} onAISearch={runAISearch}/>;
  else if(page==='profile') body=<PersonProfile id={profileId} setPage={setPage} openTask={openTask} openDevice={openDevice} flash={flash}/>;
  else if(page==='entity') body=<EntityProfile id={entityId} setPage={setPage} openEntity={openEntity} flash={flash}/>;
  else if(page==='preferences') body=<PreferencesPage setPage={setPage}/>;
  else if(page==='request') body=<RequestPage id={reqPageId} setPage={setPage}/>;
  else if(page==='myprofile') body=<MyProfile setPage={setPage} openTask={openTask} openDevice={openDevice} flash={flash} role={dashRole}/>;
  else if(page==='labs') body=<LabsPage setPage={setPage} flash={flash}/>;
  else if(page==='termbase') body=<TermbaseWorkspace setPage={setPage} flash={flash} role={dashRole}/>;
  else if(page==='device') body=<DeviceDetail id={deviceId} setPage={setPage} openPerson={openPerson} flash={flash}/>;
  else if(page==='topic') body=<TopicDetail id={topicId} setPage={setPage} openDevice={openDevice} openPerson={openPerson} flash={flash}/>;
  else if(page==='clearance') body=<ClearanceWorkspace setPage={setPage} flash={flash} openKickoff={openKickoff} {...agentProps}/>;
  else if(page==='memos') body=<MemosWorkspace setPage={setPage} flash={flash}/>;
  else if(page==='briefings') body=<BriefingsWorkspace setPage={setPage} flash={flash}/>;
  else if(page==='le2') body=<LE2Workspace setPage={setPage} flash={flash} role={dashRole}/>;
  else if(page==='knowledge') body=<KnowledgeWorkspace setPage={setPage} flash={flash}/>;
  else if(page==='upload') body=<DataUploadWorkspace setPage={setPage} flash={flash}/>;
  else if(page==='requirements') body=<RequirementsPage setPage={setPage}/>;
  else if(page==='requirement') body=<RequirementPage key={window.__sdReq} setPage={setPage}/>;
  else if(page==='sdentity') body=<ProfilePage key={window.__sdProfile} setPage={setPage}/>;
  else if(page==='methods') body=<MethodsWorkbench setPage={setPage}/>;
  else if(page==='travel') body=<TravelWorkspace key={window.__sdWsOpen} setPage={setPage}/>;
  else if(page==='finmon') body=<FinanceMonitor key={window.__sdWsOpen} setPage={setPage}/>;
  else if(page==='telemetry') body=<TelemetryWorkspace key={window.__sdWsOpen} setPage={setPage}/>;
  else if(page==='investigations-list') body=<InvestigationsListPage setPage={setPage}/>;
  else if(page==='lens') body=<SdLensPage key={(window.__sdLens||{}).id} setPage={setPage}/>;
  else if(page==='ai-search' && sdInvGlobal()) body = sdAskWhere()==='hero' ? <Dashboard setPage={setPage} openTask={openTask} openCreate={openNewRequest} role={dashRole}/> : <AnswersPage setPage={setPage}/>;
  else if(page==='analyze') body=<AnalyzeHome setPage={setPage}/>;
  else if(page==='analyzesearch') body=<AnalyzeResults key={window.__sdAnalyzeQ} setPage={setPage}/>;
  else if(page==='investigation') body=<InvestigationPage setPage={setPage}/>;
  else if(page==='stewardship') body=<StewardshipPage setPage={setPage}/>;
  else if(page==='dataset') body=<DatasetPage key={(window.__sdDataset||{}).id} setPage={setPage}/>;
  else if(['dataanalysis','comms','finance','investigations'].includes(page)) body=<SdWorkspace key={page} ws={page} setPage={setPage}/>;
  else if(page==='search') body=<ResultsPage key={searchQuery} query={searchQuery} setPage={setPage} onSearch={runSearch}/>;
  else if(page==='aisearch' && window.__canAsk()) body=<AnswersPage setPage={setPage}/>;
  else if(page==='review') body=<TriageWorkspace setPage={setPage} flash={flash} role={dashRole}/>;
  else if(page==='agentrun') body=<Dashboard setPage={setPage} openTask={openTask} openCreate={openNewRequest} role={dashRole}/>;
  else if(page==='ai-search') body=<AiSearchSoon setPage={setPage}/>;
  else if(page==='aisearch') body=<SearchResults query={aiQuery||searchQuery} setPage={setPage} onSearch={runSearch}/>;
  else body=<WorkspaceDetail id={page} setPage={setPage} openTask={openTask} openCreate={openNewRequest} flash={flash} onSearch={runSearch}/>;

  return (
    <React.Fragment>
      <div className="mesh-bg"></div>
      <div className="shell">
        <Header page={page} setPage={setPage} onCreate={openNewRequest} onSearch={runSearch} openRun={openRun} dashRole={dashRole} setDashRole={changeDashRole}
          donovanOpen={donovan} toggleDonovan={()=>toggleDonovan()} {...agentProps}/>
        <div style={{display:'flex',alignItems:'flex-start'}}>
          <div className={mainCls} style={{flex:1,minWidth:0}}>
            {meta && !ownHead && page!=='tasks' && page!=='termbase' && page!=='myprofile' && <PageHeader crumbs={meta.crumbs} title={meta.title} tour={meta.tour} setPage={setPage}
              lead={meta.back ? <button className="btn btn-secondary btn-icon" aria-label={meta.back.label} title={meta.back.label} onClick={()=>setPage(meta.back.page)}><Icon name="arrow_left" size={17}/></button> : null}/>}
            {(page==='dashboard'||page==='ai-search') && sdInvGlobal() && sdAskWhere()==='hero' && <SdAskHero/>}
            {page==='dashboard' && sdVariant()==='monitoring' && <SdAlertHome setPage={setPage}/>}
            {page==='dashboard' && ['requirements','monitoring'].includes(sdVariant()) && <SdReqHomeStrip setPage={setPage}/>}
            {body}
          </div>
          <PageOverview page={page==='explore' && exView()!=='data' ? 'explore_'+exView() : page}/>
          {invOn && <SdInvPanel page={page} onClose={()=>setInvPanel(false)}/>}
          {donovan && <DonovanPanel ctx={donovanCtx} width={donovanW} setWidth={setDonovanW} onClose={()=>setDonovan(false)}/>}
        </div>
      </div>
      {task && <TaskDrawer task={task} onClose={()=>setSelectedTask(null)} moveTask={moveTask}/>}
      {creating && <CreateModal onClose={()=>setCreating(false)} onCreate={addTask}/>}
      {newReq && <NewRequestModal onClose={()=>setNewReq(false)} onDelegate={openKickoff} onTeamRequest={teamRequest} {...agentProps}/>}
      {kickoff && <KickoffModal onClose={()=>setKickoff(null)} agentId={kickoff.agentId} prefill={kickoff.prefill} launch={launchAgent} {...agentProps}/>}
      <AgentTweaks t={t} setTweak={setTweak}/>
      {sdCtx && <SdAnalyzeDialog ctx={sdCtx} onClose={()=>setSdCtx(null)} setPage={setPage}/>}
      <SdVariantSwitch/>
      <ExperimentalGlobal/>
      {/* toast — persistent live region so screen readers announce every message */}
      <div role="status" aria-live="polite" aria-atomic="true" style={{position:'fixed',bottom:26,left:'50%',transform:'translateX(-50%)',zIndex:'var(--z-toast)'}}>
        {reqDrawer && typeof RequestDrawer!=='undefined' && <RequestDrawer key={reqDrawer.id+(reqDrawer.focus||'')} id={reqDrawer.id} focus={reqDrawer.focus} onClose={()=>setReqDrawer(null)}/>}
        {tvDeep && typeof TransversionModal!=='undefined' && <TransversionModal flash={flash}
          onClose={()=>{ setTvDeep(false); try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} }}/>}
        {toast && (() => {
          const T = {success:{bg:'var(--success)',icon:'check'}, info:{bg:'var(--accent)',icon:'info'},
                     warning:{bg:'var(--warning)',icon:'alert'}, error:{bg:'var(--destructive)',icon:'alert'}}[toast.tone] || {bg:'var(--success)',icon:'check'};
          return (
            <div className="pop" style={{background:'var(--foreground)',color:'#fff',padding:'var(--space-3) var(--space-5)',borderRadius:11,fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',
              display:'flex',alignItems:'center',gap:'var(--space-2-5)',boxShadow:'var(--shadow-lg)',whiteSpace:'nowrap'}}>
              <span aria-hidden="true" style={{width:18,height:18,borderRadius:'50%',background:T.bg,display:'flex',alignItems:'center',justifyContent:'center',flex:'none'}}><Icon name={T.icon} size={12} sw={2.6} style={{color:'#fff'}}/></span>
              <span className="sr-only">{toast.tone==='error'?'Error: ':toast.tone==='warning'?'Warning: ':''}</span>{toast.msg}
            </div>);
        })()}
      </div>
    </React.Fragment>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
