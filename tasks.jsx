// tasks.jsx — Workflow kanban board with dynamic columns, filters, calendar

// ---- generic board columns (shown for "All tasks") ----
const GEN_COLS = [
  { id: 'todo', label: 'To do', accent: 'var(--muted-foreground)' },
  { id: 'in_progress', label: 'In progress', accent: 'var(--accent)' },
  { id: 'blocked', label: 'Blocked / waiting', accent: 'var(--destructive)' },
  { id: 'done', label: 'Done', accent: 'var(--success)', tail: true }];


// ---- workflows, each with its own pipeline columns ----
const WF = {
  press: {
    label: 'Press clearance', icon: 'megaphone', color: 'var(--success-foreground)', tint: 'var(--success-subtle)',
    cols: [
    { id: 'intake', label: 'Intake' },
    { id: 'airev', label: 'AI risk review' },
    { id: 'counsel', label: 'Counsel clearance' },
    { id: 'cleared', label: 'Cleared', tail: true }] },

  relevance: {
    label: 'Relevance coding', icon: 'inbox', color: 'var(--accent-hover)', tint: 'var(--accent-subtle)',
    cols: [
    { id: 'queue', label: 'Review queue' },
    { id: 'first', label: 'First-level' },
    { id: 'qc', label: 'Conflicts / QC' },
    { id: 'coded', label: 'Coded', tail: true }] },

  brief: {
    label: 'Brief review', icon: 'pen', color: 'var(--cat-red-fg)', tint: 'var(--cat-red-subtle)',
    cols: [
    { id: 'draft', label: 'Drafting' },
    { id: 'counsel', label: 'Counsel review' },
    { id: 'revise', label: 'Revisions' },
    { id: 'filed', label: 'Filed', tail: true }] },

  privilege: {
    label: 'Privilege sign-off', icon: 'shield', color: 'var(--brand-gold)', tint: '#F8F0DA',
    cols: [
    { id: 'flagged', label: 'Flagged' },
    { id: 'review', label: 'Privilege review' },
    { id: 'log', label: 'On the log' },
    { id: 'signed', label: 'Signed off', tail: true }] },

  deposition: {
    label: 'Deposition prep', icon: 'mic', color: 'var(--secondary-foreground)', tint: 'var(--secondary)',
    cols: [
    { id: 'outline', label: 'Outline' },
    { id: 'exhibits', label: 'Exhibits' },
    { id: 'desig', label: 'Designations' },
    { id: 'ready', label: 'Depo-ready', tail: true }] },

  production: {
    label: 'Production sign-off', icon: 'shield_check', color: 'var(--cat-teal-fg)', tint: 'var(--cat-teal-subtle)',
    cols: [
    { id: 'stage', label: 'Staging' },
    { id: 'qc', label: 'Conversion / QC' },
    { id: 'priv', label: 'Privilege check' },
    { id: 'produced', label: 'Produced', tail: true }] } };



// D-065: only built workspaces get a board, one workflow at a time (no "All workflows": their steps differ)
const WF_ORDER = ['triage', 'translation'];
const WF_KEY = 'imin_tasks_wf';
// each workflow's home workspace: a card opens its item there
const WF_HOME = { press: 'clearance', relevance: 'review', brief: 'memos', privilege: 'review', deposition: 'briefings', production: 'review', translation: 'le2', triage: 'review' };

const PRI_COLOR = { urgent: 'var(--destructive)', high: 'var(--brand-gold)' };

// people for this board (name + initials + color)
const P = {
  jordan: { name: 'Jordan Cole', initials: 'JC', color: 'var(--primary)' },
  okafor: { name: 'Ade Okafor', initials: 'AO', color: 'var(--primary)' },
  park: { name: 'Lisa Park', initials: 'LP', color: 'var(--primary)' },
  team: { name: 'Review team', initials: 'RT', color: 'var(--primary)' },
  self: { name: 'Tyler Chen', initials: 'TC', color: 'var(--accent)' },
  foster: { name: 'Dana Foster', initials: 'DF', color: 'var(--primary)' },
  mine: true };
Object.entries(P).forEach(([k, p]) => { if (p && typeof p === 'object' && k !== 'team') { p.full = p.name; p.name = shortName(p.name); } });


// wf: workflow id · g: generic column · w: workflow column · pri · due · tone · done · doneDate · mine
function wt(id, wf, g, w, title, desc, who, opts = {}) {
  return { id, wf, g, w, title, desc, who, ref: opts.ref || null, pri: opts.pri || null,
    due: opts.due || '', tone: opts.tone || null, done: !!opts.done, doneDate: opts.doneDate || '', mine: !!opts.mine };
}

const WF_TASKS = [
wt('M1', 'press', 'todo', 'airev', 'Clear press release — MSJ filing',
'5 AI findings open · 2 high-risk (privilege + Rule 3.6)', 'jordan',
{ ref: 's1', pri: 'urgent', due: 'today', tone: 'today', mine: true }),
wt('M2', 'brief', 'todo', 'counsel', 'Review draft — Motion for Summary Judgment',
'Argument section needs counsel review before filing', 'okafor',
{ ref: 'M-3041', pri: 'high', due: 'in 2d' }),
wt('M3', 'privilege', 'todo', 'review', 'Privilege sign-off — 12 flagged documents',
'GC separation memo & related A/C communications for the log', 'park',
{ ref: 'd3', pri: 'high', due: 'in 5d' }),
wt('M4', 'relevance', 'todo', 'qc', 'Second-level review — VANT-PROD-002 hot docs',
'Confirm relevance calls on 8 documents flagged hot', 'team',
{ ref: 'd2', due: 'in 7d' }),
wt('M5', 'deposition', 'in_progress', 'exhibits', 'Prep outline — Henderson deposition',
'Cross-reference exhibits to the chronology before 7/9', 'self',
{ ref: 'bk1', pri: 'high', due: 'in 6d', mine: true }),
wt('M6', 'press', 'in_progress', 'counsel', 'Review media statement — depositions',
'1 minor accuracy finding; awaiting your clearance', 'jordan',
{ ref: 's2', due: 'tomorrow', tone: 'tomorrow', mine: true }),
wt('M7', 'relevance', 'blocked', 'qc', 'Resolve coding conflicts — Caldwell custodian',
'Two reviewers disagree on 4 documents; needs your call', 'team',
{ ref: 'd4', due: 'in 8d', mine: true }),
wt('M8', 'production', 'blocked', 'qc', 'Sign off — PLF-PROD-003 before service',
'Waiting on vendor TIFF conversion to complete', 'foster',
{ ref: 'd5', due: 'in 9d' }),
wt('M9', 'deposition', 'done', 'ready', 'Reviewed — Caldwell deposition designations',
'Designations & counter-designations finalized', 'okafor',
{ ref: 'bk2', pri: 'high', done: true, doneDate: 'Jun 26, 24' }),
wt('M10', 'press', 'done', 'cleared', 'Cleared — initial filing press release',
'Approved & released 4/11', 'jordan',
{ ref: 's3', done: true, doneDate: 'Apr 10, 24' }),
wt('M11', 'brief', 'done', 'filed', 'Approve — Motion in Limine (Atlas materials)',
'Cleared for filing', 'park',
{ ref: 'M-3038', done: true, doneDate: 'Jun 27, 24' })];


const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";

function TasksPage({ openCreate, openTask, openRun, flash, role, glyph='diamond', framing='codename', flat=false }) {
  const [view, setView] = React.useState((window.__tasksView)||'board'); // board | fleet | calendar
  const [scope, setScope] = React.useState('teams'); // teams | mine
  const [asgPick, setAsg] = React.useState(window.__tasksAsg||'all'); // all | people | agents
  const fleetOn = labActive('agent_fleet');
  const asg = fleetOn ? asgPick : 'people'; // agent runs only exist with the AI agent fleet Lab on
  // the workflow last picked, File Triage the first time (D-065)
  const [wf, setWfState] = React.useState(()=>{ let v = window.__tasksWf; if(!v){ try{ v = localStorage.getItem(WF_KEY); }catch(e){} } return WF_ORDER.includes(v) ? v : WF_ORDER[0]; });
  const setWf = v=>{ setWfState(v); try{ localStorage.setItem(WF_KEY, v); }catch(e){} };
  React.useEffect(()=>{
    if(window.__tasksView){ setView(window.__tasksView); window.__tasksView=null; }
    if(window.__tasksAsg){ setAsg(window.__tasksAsg); window.__tasksAsg=null; }
    if(window.__tasksWf){ if(WF_ORDER.includes(window.__tasksWf)) setWf(window.__tasksWf); window.__tasksWf=null; }
  },[]);

  // scope filter (Only Mine / My Teams) is independent of the workflow chips
  // translation tasks from Language Support join the board as their own workflow
  const leCards = (typeof useLeTaskCards !== 'undefined') ? useLeTaskCards() : [];
  const tgCards = (typeof useTgTaskCards !== 'undefined') ? useTgTaskCards() : [];
  // D-065: the older sample workflows (press, brief, privilege…) have no workspace yet, so their tasks aren't shown
  const allItems = [...tgCards, ...leCards];
  const scoped = scope === 'mine' ? allItems.filter((t) => t.mine) : allItems;

  // open = not done; counts used by the workflow chips
  const wfCount = (id) => scoped.filter((t) => t.wf === id && !t.done).length;
  const allOpen = scoped.filter((t) => !t.done).length;

  // board mode: generic columns for "all", pipeline columns for a workflow
  const isWf = true;
  const cols = WF[wf].cols;
  const colKey = 'w';
  const wfTasks = scoped.filter((t) => t.wf === wf);
  // D-108: filters (the shared FilterPopover). Language Support: language, person, request type, due; File Triage: person, kind
  const [filt, setFilt] = React.useState({});
  React.useEffect(() => { setFilt({}); }, [wf]);
  const dueBand = (t) => !t.dueAt ? null : t.dueAt < Date.now() ? 'overdue' : t.dueAt - Date.now() < 48 * 3600e3 ? 'soon' : 'later';
  const peopleOf = (t) => t.people || (t.who ? [t.who] : []);
  const kindOf = (t) => String(t.key || '').startsWith('pkg:') ? 'package' : 'file';
  const tally = (fn) => { const m = {}; wfTasks.forEach((t) => [].concat(fn(t)).forEach((v) => { if (v != null) m[v] = (m[v] || 0) + 1; })); return m; };
  const opts = (m, label) => Object.keys(m).sort((a, b) => label(a).localeCompare(label(b))).map((v) => [v, label(v), m[v]]);
  const nameOf = (id) => ((typeof LE_TEAM_BY_ID !== 'undefined' && LE_TEAM_BY_ID[id]) || P[id] || { name: id }).name;
  const dueM = tally(dueBand);
  const filtGroups = wf === 'translation' ? [
    { key: 'langs', title: 'Language', options: opts(tally((t) => t.lang), (v) => v) },
    { key: 'people', title: 'Person', options: opts(tally(peopleOf), nameOf) },
    { key: 'types', title: 'Request type', options: opts(tally((t) => t.rtype), (v) => (TR_TYPES[v] || { label: v }).label) },
    { key: 'due', title: 'Due', options: [['overdue', 'Overdue'], ['soon', 'Due within 48 hours'], ['later', 'Due in 2 days or more']].filter(([v]) => dueM[v]).map(([v, l]) => [v, l, dueM[v]]) }]
  : [
    { key: 'people', title: 'Person', options: opts(tally(peopleOf), nameOf) },
    { key: 'kinds', title: 'Kind', options: opts(tally(kindOf), (v) => v === 'package' ? 'Packages' : 'Files') }];
  const has = (k) => (filt[k] || []).length;
  const match = (t, skipDue) => (!has('langs') || filt.langs.includes(t.lang)) && (!has('people') || peopleOf(t).some((x) => filt.people.includes(x)))
    && (!has('types') || filt.types.includes(t.rtype)) && (skipDue || !has('due') || filt.due.includes(dueBand(t))) && (!has('kinds') || filt.kinds.includes(kindOf(t)));
  const boardTasks = wfTasks.filter(match);
  const filtering = filtGroups.some((g) => has(g.key));
  // applied filters as removable chips
  const applied = filtGroups.flatMap((g) => (filt[g.key] || []).map((v) => ({ g, v, label: ((g.options.find((o) => o[0] === v) || [v, v])[1]) })));

  // tasks move through their workflow inside each workspace, so the board is read-only: a card opens its item
  function moveTask() {}

  // D-110: header counts use the cards' rule (red overdue, orange under 48 hours), follow the scope and other filters,
  // and each one toggles that Due filter
  const forDue = wfTasks.filter((t) => !t.done && match(t, true));
  const nOver = forDue.filter((t) => dueBand(t) === 'overdue').length, nSoon = forDue.filter((t) => dueBand(t) === 'soon').length;
  const toggleDue = (b) => { const cur = filt.due || []; setFilt({ ...filt, due: cur.includes(b) ? cur.filter((x) => x !== b) : [...cur, b] }); };
  const who = scope === 'mine' ? 'for you' : 'for your teams';
  const summary = `${boardTasks.filter((t) => !t.done).length} open ${who} in ${WF[wf].label}` + (filtering ? ` (of ${wfTasks.filter((t) => !t.done).length})` : '');
  const dueBtn = (b, n, label, color) => n > 0 && <React.Fragment key={b}><span aria-hidden="true"> · </span>
    <button type="button" className="tasks-duebtn" aria-pressed={(filt.due || []).includes(b)} style={{ color }}
      title={(filt.due || []).includes(b) ? 'Remove the ' + label + ' filter' : 'Show only ' + label + ' tasks'} onClick={() => toggleDue(b)}>{n} {label}</button></React.Fragment>;
  const wfList = [...WF_ORDER].filter((id) => WF[id]);

  return (
    <div className="rise">
      <PageHeader title="Tasks" tour="tasks-title"
        extra={<span className="muted" style={{ fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }}>{summary}
          {view !== 'calendar' && dueBtn('overdue', nOver, 'overdue', 'var(--destructive-hover)')}
          {view !== 'calendar' && dueBtn('soon', nSoon, 'due soon', 'var(--cat-orange)')}</span>}
        action={<button className="btn btn-primary" data-tour="tasks-new" onClick={openCreate}><Icon name="plus" size={16} sw={2.2} />New request</button>} />

      <div className="page" style={{ paddingTop: 'var(--space-5)' }}>
        {/* toolbar: workflow and scope on the left; assignee type and view on the right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
          {view !== 'calendar' && <TasksWfMenu wf={wf} setWf={setWf} list={wfList} count={wfCount} allOpen={allOpen} />}
          {view !== 'calendar' && <SegControl label="Scope" value={scope} onChange={setScope} options={[['mine', 'Only mine'], ['teams', 'My teams']]} />}
          {view !== 'calendar' && <FilterPopover title={'Filter ' + WF[wf].label + ' tasks'} groups={filtGroups} value={filt} onChange={setFilt} />}
          <div style={{ flex: 1 }}></div>
          {fleetOn &&
          <SegControl label="Assigned to" tour="tasks-assignee" value={asg} onChange={setAsg}
            options={[['all', 'All', 'list'], ['people', 'People', 'users'], ['agents', 'Agents', 'cpu', null, { agent: true }]]} />}
          <SegControl label="View" tour="tasks-views" value={view} onChange={setView}
            options={[['board', 'Board', 'columns'], ['fleet', 'List', 'list'], ['calendar', 'Calendar', 'calendar']]} />
        </div>

        {view !== 'calendar' && applied.length > 0 &&
        <div role="group" aria-label="Applied filters" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-1-5)', margin: 'calc(-1 * var(--space-2)) 0 var(--space-4)' }}>
          {applied.map(({ g, v, label }) =>
          <span key={g.key + v} className="chip"><span className="muted">{g.title}:</span>&nbsp;{label}
              <button type="button" className="chip__x" aria-label={'Remove filter ' + g.title + ': ' + label}
              onClick={() => setFilt({ ...filt, [g.key]: filt[g.key].filter((x) => x !== v) })}><Icon name="x" size={12} /></button></span>)}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilt({})}>Clear all</button>
        </div>}
        {view === 'board' ?
        <Kanban cols={cols} colKey={colKey} tasks={asg === 'agents' ? [] : boardTasks} moveTask={moveTask} openCreate={openCreate} accentColor={isWf ? WF[wf].color : null}
          agentRuns={asg === 'people' ? [] : boardRunsFor(wf)} isWf={isWf} glyph={glyph} flat={flat} framing={framing} /> :
        view === 'fleet' ?
        <UnifiedFeed wf={wf} scoped={filtering ? scoped.filter((t) => t.wf !== wf || match(t)) : scoped} asg={asg} openRun={openRun || window.__openRun} glyph={glyph} flat={flat} framing={framing} flash={flash} P={P} WF={WF} /> :
        <CalendarView role={role} flash={flash} />}
      </div>
    </div>);

}

// workflow picker: one board per workflow, each with its workspace's own steps (D-065)
function TasksWfMenu({ wf, setWf, list, count }) {
  // D-094: the design-system ListSelect, like other pickers; no search for two options
  return (
    <div data-tour="tasks-workflows" style={{ width: 260 }}>
      <ListSelect id="tasks-wf" value={wf} onChange={setWf} label="Workflow" search={false} minWidth={260}
        options={list.map((id) => ({ value: id, label: WF[id].label, sub: count(id) + ' open' }))} />
    </div>);
}

function Kanban({ cols, colKey, tasks, moveTask, openCreate, accentColor, agentRuns=[], isWf=false, glyph='diamond', flat=false, framing='codename' }) {
  const [dragId, setDragId] = React.useState(null);
  const [overCol, setOverCol] = React.useState(null);

  // accent for a pipeline column: gray start → workflow color middle → green tail
  const colAccent = (col, i) => {
    if (col.accent) return col.accent;
    if (col.tail) return 'var(--success)';
    if (i === 0) return 'var(--muted-foreground)';
    return accentColor || 'var(--accent)';
  };

  return (
    <div className="kboard-scroll" tabIndex={0} role="group" aria-label="Board columns">
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols.length},minmax(240px,1fr))`, gap: 'var(--space-2-5)', alignItems: 'start', minWidth: 'min-content' }} data-tour="tasks-board">
      {cols.map((col, ci) => {
        const accent = colAccent(col, ci);
        const list = tasks.filter((t) => t[colKey] === col.id);
        const runs = agentRuns.filter((r) => runCol(r, isWf) === col.id);
        const total = list.length + runs.length;
        return (
          <div key={col.id} className="kcol" role="region" aria-label={col.label + ', ' + total + ' tasks'}
          style={{ background: '#F1F4F8', border: '1px solid transparent', borderRadius: 12, padding: 'var(--space-2)', minHeight: 220 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-1-5) var(--space-2) var(--space-3)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: accent }}></span>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)' }}>{col.label}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)' }}>{total}</span>
              {runs.length>0 && <span title={runs.length+' agent'+(runs.length===1?'':'s')} style={{display:'inline-flex'}}><FleetToken size={15}/></span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', minHeight: 40 }}>
              {runs.map((r) => <AgentRunCard key={r.id} run={r} glyph={glyph} flat={flat} framing={framing} />)}
              {leGroups(list).map((g) => g.le ? (g.items.length > 1 ? <LEStack key={g.key} items={g.items} /> : <LECard key={g.key} t={g.items[0]} />)
                : <WFCard key={g.key} t={g.items[0]} dragId={dragId} setDragId={setDragId} setOverCol={setOverCol} />)}
              {total === 0 &&
              <div style={{ padding: 'var(--space-6) var(--space-2-5)', textAlign: 'center', border: '1.5px dashed var(--border-strong)', borderRadius: 10, color: 'var(--ink-4)', fontSize: 'var(--text-sm)' }}>
                  No tasks
                </div>
              }
            </div>
          </div>);

      })}
    </div>
    </div>);   /* D-113: columns stay at least 240px wide; past that the board scrolls sideways */

}

function WFCard({ t, dragId, setDragId, setOverCol }) {
  const w = WF[t.wf];
  const who = P[t.who] || { name: '—', initials: '?', color: 'var(--neutral-400)' };
  const stage = ((w.cols || []).find((c) => c.id === t.w) || {}).label;
  const late = !t.done && (t.tone === 'today' || t.tone === 'tomorrow');
  const home = WF_HOME[t.wf];
  const homeName = ((typeof WORKSPACES !== 'undefined' && WORKSPACES.find((x) => x.id === home)) || {}).name || 'its workspace';
  // opens the workspace with this item already open
  const open = () => t.le ? leOpenRequest(t.req) : t.tg ? openTriage(t.key) : openInWorkspace(home, t.ref);
  return (
    <div className="kcard" role="link" tabIndex={0} aria-label={t.title + ' — open in ' + homeName}
    onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}>
      <div style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', lineHeight: 1.35, color: t.done ? 'var(--secondary-foreground)' : 'var(--foreground)' }}>{t.title}</div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', marginTop: 'var(--space-1)', marginBottom: 'var(--space-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.desc}>
        {w.label}{stage ? ' · ' + stage : ''}
        {t.pri && !t.done && <span style={{ color: PRI_COLOR[t.pri], fontWeight: 'var(--weight-semibold)' }}> · {t.pri === 'urgent' ? 'Urgent' : 'High'}</span>}
      </div>
      {/* agent affordance: live run strip, or "run with agent" */}
      {(() => {
        const run = (typeof runForTask !== 'undefined') && runForTask(t.id);
        const agId = (typeof WF_AGENT !== 'undefined') && WF_AGENT[t.wf];
        const gl = window.__agentTweaks || {};
        if (run && labActive('agent_fleet')) {
          const ag = AGENTS[run.agent], s = RUN_STATUS[run.status];
          return (
            <div onClick={(e) => { e.stopPropagation(); window.__openRun && window.__openRun(run.id); }}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2) var(--space-2-5)', margin: '0 0 var(--space-3)', borderRadius: 9,
                background: withAlpha(s.tint,'aa'), border: '1px solid ' + withAlpha(s.color,'33'), cursor: 'pointer' }}>
              <AgentToken id={run.agent} size={22} glyph={gl.glyph} flat={gl.flat} live={run.status === 'running'} />
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: ag.color, letterSpacing: '.02em' }}>{ag.code}</span>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: s.color }}>{s.label}</span>
              <div style={{ flex: 1 }}></div>
              <span style={{ fontSize: 'var(--text-xs)', fontFamily: MONO, fontWeight: 'var(--weight-semibold)', color: ag.color }}>{run.status === 'running' ? run.progress + '%' : '→'}</span>
            </div>
          );
        }
        if (agId && !t.done && labActive('agent_delegate')) {
          const ag = AGENTS[agId];
          return (
            <button onClick={(e) => { e.stopPropagation(); window.__openKickoff && window.__openKickoff(agId, { label: t.title }); }}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', width: '100%', padding: 'var(--space-1-5) var(--space-2-5)', margin: '0 0 var(--space-3)', borderRadius: 9,
                border: '1px dashed var(--border-strong)', background: 'transparent', cursor: 'pointer', color: 'var(--muted-foreground)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', transition: '.13s' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = ag.color; e.currentTarget.style.color = ag.color; e.currentTarget.style.background = withAlpha(ag.tint,'66'); }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--muted-foreground)'; e.currentTarget.style.background = 'transparent'; }}>
              <Icon name="sparkle" size={12} />Run with {ag.code}
            </button>
          );
        }
        return null;
      })()}
      {/* footer: who, and when */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
          <span className="av" data-person={t.who} style={{ width: 20, height: 20, fontSize: 8.5 }}>{who.initials}</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--secondary-foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{who.name}</span>
        </span>
        {t.done ?
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', whiteSpace: 'nowrap' }}>{t.doneDate}</span> :
        t.due ? <span style={{ fontSize: 'var(--text-xs)', fontWeight: late ? 500 : 400, color: late ? 'var(--destructive)' : 'var(--secondary-foreground)', whiteSpace: 'nowrap' }}>{late ? 'Due ' + t.due : 'Due ' + t.due}</span> : null}
      </div>
    </div>);

}

// D-094/D-095: Language Support card. ID · request type + Details · file name (opens the task at its step) · part, if split ·
// when it reached this step · Language · Scope · dotted rule · people (one: avatar + name; more: stacked) and the due line
// (red overdue, orange < 48h, gray 2d+). Parts of a split request at the same step stack (LEStack); a part elsewhere still says "Part 2 of 3".
function leGroups(list) {
  const out = [], byReq = {};
  list.forEach((t) => {
    if (!t.le) { out.push({ key: t.id, items: [t] }); return; }
    if (!byReq[t.req]) { byReq[t.req] = { key: 'req:' + t.req, le: true, items: [] }; out.push(byReq[t.req]); }
    byReq[t.req].items.push(t);
  });
  return out;
}
const leNameOf = (id) => ((typeof LE_TEAM_BY_ID !== 'undefined' && LE_TEAM_BY_ID[id]) || P[id] || { name: id }).name;
const leInitials = (id) => ((typeof LE_TEAM_BY_ID !== 'undefined' && LE_TEAM_BY_ID[id]) || {}).initials || '?';
function LEPeople({ ids }) {
  if (ids.length === 1) return (
    <span className="kcard__who"><span className="av" data-person={ids[0]} style={{ width: 20, height: 20, fontSize: 8.5 }}>{leInitials(ids[0])}</span>
      <span className="kcard__name" title={((LE_TEAM_BY_ID[ids[0]] || {}).full) || leNameOf(ids[0])}>{leNameOf(ids[0])}</span></span>);
  return (
    <span className="av-stack" role="img" aria-label={ids.map(leNameOf).join(', ')} title={ids.map(leNameOf).join(', ')}>
      {ids.map((id) => <span key={id} className="av" data-person={id} style={{ width: 22, height: 22, fontSize: 8.5, boxShadow: '0 0 0 2px #fff' }}>{leInitials(id)}</span>)}
    </span>);
}
function LEDue({ t }) {
  if (t.done) return <span className="kcard__due" style={{ color: 'var(--muted-foreground)' }}>Complete</span>;
  const due = leBoardDue(t.dueAt);
  return due ? <span className="kcard__due" style={{ color: due.color, fontWeight: due.weight }}>{due.label}</span> : null;
}
function LETop({ t, onDetails }) {
  return (
    <div className="kcard__top">
      {/* D-107: request type as its icon only (name on hover and for screen readers), then the request ID */}
      <span className="kcard__type"><LeTypeIcon rt={t.rtype} size={22} /><span className="kcard__id">{t.req}</span></span>
      <button type="button" className="btn btn-secondary btn-sm kcard__details" aria-haspopup="dialog" aria-label={'Details for ' + t.req}
        onClick={onDetails} title="Details"><Icon name="panel_right" size={13} /><span className="kcard__details-lbl">Details</span></button>
    </div>);
}
function LECard({ t }) {
  const [details, setDetails] = React.useState(false);
  const open = () => t.rtype === 'interpretation' ? leOpenRequest(t.req) : leOpenTask(t.req, t.n);
  return (
    <div className="kcard kcard--le">
      <LETop t={t} onDetails={() => setDetails(true)} />
      <button type="button" className="kcard__title" onClick={open}
        title={t.mine ? 'Open your task' : 'Open task (read-only)'}>{t.file}</button>
      <div className="kcard__meta"><FileUid name={t.file} /></div>
      {t.part && <div className="kcard__meta">Part {t.part.n} of {t.part.of} · {t.part.range}</div>}
      <div className="kcard__meta">{t.done ? 'Completed ' : 'Since '}{leSinceLabel(t.stageAt)}</div>
      <div className="kcard__meta">{t.lang}<span aria-hidden="true"> · </span>{t.scope}</div>
      <div className="kcard__foot"><LEPeople ids={t.people || [t.who]} /><LEDue t={t} /></div>
      {details && <LeCardDetails card={t} onClose={() => setDetails(false)} />}
    </div>);
}
// D-096: a part inside an open stack leads with who has it; clicking the name opens that part's task
function LEPart({ t }) {
  const open = () => t.rtype === 'interpretation' ? leOpenRequest(t.req) : leOpenTask(t.req, t.n);
  const m = LE_TEAM_BY_ID[t.who] || {};
  const others = (t.people || []).filter((x) => x !== t.who);
  return (
    <div className="kcard kcard--le kcard--part">
      <div className="kcard__person">
        <span className="av" data-person={t.who} style={{ width: 24, height: 24, fontSize: 9.5 }}>{leInitials(t.who)}</span>
        <button type="button" className="kcard__title" onClick={open}
          title={t.mine ? 'Open your part' : 'Open ' + (m.name || 'their') + '’s part (read-only)'}>{leNameOf(t.who)}</button>
        {others.length > 0 && <span className="kcard__also" title={'Also on this part: ' + others.map(leNameOf).join(', ')}>+{others.length}</span>}
      </div>
      <div className="kcard__meta">Part {t.part.n} of {t.part.of} · {t.part.range}</div>
      <div className="kcard__meta">{t.done ? 'Completed ' : 'Since '}{leSinceLabel(t.stageAt)}</div>
    </div>);
}
// D-095/D-096: parts of one request at the same step. The top card is the request; open, the parts fan out by who has them
function LEStack({ items }) {
  const [open, setOpen] = React.useState(false);
  const [details, setDetails] = React.useState(false);
  const t = items[0];
  const urgent = items.filter((x) => !x.done && x.dueAt).sort((a, b) => a.dueAt - b.dueAt)[0] || t;
  const toggle = () => setOpen((v) => !v);
  return (
    <div className={'kstack' + (open ? ' is-open' : '')}>
      <div className="kcard kcard--le">
        <LETop t={t} onDetails={() => setDetails(true)} />
        <button type="button" className="kcard__title" aria-expanded={open} onClick={toggle}
          title={open ? 'Hide the parts' : 'Show who has each part'}>{t.file}</button>
        <div className="kcard__meta"><FileUid name={t.file} /></div>
        <div className="kcard__meta">{t.lang}<span aria-hidden="true"> · </span>{t.scope}</div>
        <div className="kcard__foot">
          <span className="kcard__parts"><Icon name="layers" size={13} />{items.length} of {t.part.of} parts
            <Icon name={open ? 'chevron_up' : 'chevron_down'} size={13} /></span>
          <LEDue t={urgent} />
        </div>
      </div>
      {open && <div className="kstack__parts" role="group" aria-label={t.req + ' parts'}>
        {items.map((x) => <LEPart key={x.id} t={x} />)}
      </div>}
      {details && <LeCardDetails card={t} onClose={() => setDetails(false)} />}
    </div>);
}

// ---------- Calendar (D-066, D-160): a team calendar with a people panel ----------
// Managers: left panel = My calendar (default) · Whole team · each member. Click shows that calendar; hovering a name keeps
// their entries in full colour and dims the rest. Managers add leave or out of office for anyone, and holidays for the team.
// Translators: left panel = their agenda (overdue, today, tomorrow, this week, later). They add their own leave / out of office.
const CAL_DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const calIso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const calIsoLabel = (iso) => new Date(iso + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const calRange = (a, b) => a === b ? calIsoLabel(a) : calIsoLabel(a) + ' – ' + calIsoLabel(b);
function calUseHolidays() { const [v, setV] = React.useState(leHolLoad);
  React.useEffect(() => { const h = () => setV(leHolLoad()); window.addEventListener('leleave:change', h); return () => window.removeEventListener('leleave:change', h); }, []); return v; }
function CalAv({ id, size = 28 }) { const m = LE_TEAM_BY_ID[id] || { initials: '?' };
  return <span className="cal-av" style={{ width: size, height: size, fontSize: size < 26 ? 10 : 11 }} aria-hidden="true">{m.initials}</span>; }
function calStatus(id) {
  const t = calIso(new Date());
  const h = leHolLoad().find((x) => leHolFor(x, id) && x.from <= t && x.to >= t);
  if (h) return { away: true, text: h.name };
  const l = leLeaveLoad().find((x) => x.who === id && x.from <= t && x.to >= t);
  if (l && l.type === 'ooo' && l.allDay === false) return { away: false, text: 'Out ' + leTime(l.start) + '–' + leTime(l.end) };
  if (l) return { away: true, text: leEvLabel(l) + ' · back ' + calIsoLabel(leIso(leIsoTime(l.to) + 864e5)) };
  return { away: false, text: 'Available' };
}

function CalendarView({ role, flash }) {
  const manager = role !== 'translator';
  const [mode, setMode] = React.useState('month');
  const [anchor, setAnchor] = React.useState(() => new Date());
  const [dlg, setDlg] = React.useState(null);       // {entry} | {hol} | {from, who}
  const [view, setView] = React.useState(LE_ME);    // a person id, or 'team'
  const [hover, setHover] = React.useState(null);
  const leave = useLeLeave(), hols = calUseHolidays(), items = useLeItems();
  const today = calIso(new Date());
  const people = !manager ? [LE_ME] : view === 'team' ? null : [view];
  const inView = (id) => !people || people.includes(id);
  const name = (id) => (LE_TEAM_BY_ID[id] || {}).name || id;
  const first = (id) => name(id).split(' ')[0];
  const due = [];
  items.forEach((i) => { if (i.hold || !i.dueAt || i.stage === 'complete') return;
    const owners = [...new Set(i.tasks.filter((t) => t.stage !== 'complete').map(leTaskOwner).filter(Boolean))];
    if (!owners.some(inView)) return;
    due.push({ i, day: calIso(new Date(i.dueAt)), owners }); });
  const shownLeave = leave.filter((l) => inView(l.who));
  const shownHols = hols.filter((h) => !people || people.some((p) => leHolFor(h, p)));
  const solo = people && people.length === 1;
  function eventsOn(iso) {
    const hh = shownHols.filter((h) => h.from <= iso && h.to >= iso).map((h) => ({ key: h.id, kind: 'hol', h, who: h.who === 'all' ? null : h.who, label: h.name }));
    const lv = shownLeave.filter((l) => l.from <= iso && l.to >= iso).map((l) => ({ key: l.id, kind: 'leave', l, who: [l.who],
      label: (solo ? '' : first(l.who) + ' · ') + leEvLabel(l) }));
    const dd = due.filter((d) => d.day === iso).map((d) => ({ key: d.i.id, kind: 'due', d, who: d.owners, label: (solo ? '' : d.owners.map(first).join(', ') + ' · ') + d.i.title }));
    return [...hh, ...lv, ...dd];
  }
  const canEdit = (l) => manager || l.who === LE_ME;
  // month grid or the week around the anchor
  const y = anchor.getFullYear(), mo = anchor.getMonth();
  let days = [];
  if (mode === 'month') {
    const f = new Date(y, mo, 1), n = new Date(y, mo + 1, 0).getDate();
    for (let k = 0; k < f.getDay(); k++) days.push(null);
    for (let d = 1; d <= n; d++) days.push(new Date(y, mo, d));
    while (days.length % 7) days.push(null);
  } else {
    const start = new Date(y, mo, anchor.getDate() - anchor.getDay());
    for (let k = 0; k < 7; k++) days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + k));
  }
  const step = (dir) => setAnchor((a) => mode === 'month' ? new Date(a.getFullYear(), a.getMonth() + dir, 1) : new Date(a.getFullYear(), a.getMonth(), a.getDate() + 7 * dir));
  const title = mode === 'month' ? anchor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' – ' + days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const dimmed = (e) => hover && !(e.who === null || (e.who || []).includes(hover));
  const chip = (e) => {
    const away = e.kind !== 'due';
    const act = e.kind === 'leave' ? (canEdit(e.l) ? () => setDlg({ entry: e.l }) : null) : e.kind === 'hol' ? (manager ? () => setDlg({ hol: e.h }) : null) : () => leOpenRequest(e.d.i.id);
    const tip = e.kind === 'leave' ? name(e.l.who) + ' · ' + leEvLabel(e.l) + ' · ' + leLeaveRange(e.l) + (e.l.note && canEdit(e.l) ? ' — ' + e.l.note : '')
      : e.kind === 'hol' ? e.h.name + ' · holiday · ' + (e.h.who === 'all' ? 'whole team' : e.h.who.map(first).join(', ')) : e.d.i.title + ' · ' + e.d.owners.map(name).join(', ');
    const icon = e.kind === 'hol' ? 'flag' : e.kind === 'leave' ? (e.l.type === 'ooo' ? 'clock' : 'calendar') : 'file';
    const cls = 'cal-chip cal-chip--' + (away ? 'away' : 'due') + (dimmed(e) ? ' is-dim' : '');
    const inner = <><Icon name={icon} size={11} style={{ flex: 'none' }} /><span className="cal-chip__t">{e.label}</span></>;
    return act ? <button key={e.key} title={tip} className={cls} onClick={(ev) => { ev.stopPropagation(); act(); }} aria-label={tip + (e.kind === 'due' ? ' — open request' : ' — change')}>{inner}</button>
      : <div key={e.key} title={tip} className={cls}>{inner}</div>;
  };
  const max = mode === 'month' ? 3 : 12;
  const addFor = manager ? (view === 'team' ? LE_ME : view) : LE_ME;

  // ----- left panel -----
  const others = LE_TEAM.filter((m) => m.id !== LE_ME);
  const row = (id, label, sub, icon) => {
    const on = view === id;
    return <button key={id} className={'cal-person' + (on ? ' is-on' : '')} aria-pressed={on} onClick={() => setView(id)}
      onMouseEnter={() => id !== 'team' && setHover(id)} onMouseLeave={() => setHover(null)} onFocus={() => id !== 'team' && setHover(id)} onBlur={() => setHover(null)}>
      {icon ? <span className="cal-av cal-av--icon" aria-hidden="true"><Icon name={icon} size={15} /></span> : <CalAv id={id} />}
      <span className="cal-person__txt"><span className="cal-person__n">{label}</span>{sub && <span className={'cal-person__s' + (sub.away ? ' is-away' : '')}>{sub.text}</span>}</span>
    </button>;
  };
  // translator agenda: overdue, today, tomorrow, this week, later (next 60 days)
  const agenda = () => {
    const DD = 864e5, now = Date.now(), tIso = calIso(new Date()), tmIso = calIso(new Date(now + DD)), wkIso = calIso(new Date(now + 7 * DD)), endIso = calIso(new Date(now + 60 * DD));
    const list = [];
    due.forEach((d) => list.push({ k: 'd' + d.i.id, day: d.day, kind: 'due', d, t: d.i.title, s: 'Due' + (d.i.dueAt ? ' · ' + new Date(d.i.dueAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '') }));
    shownLeave.forEach((l) => { if (l.to >= tIso) list.push({ k: l.id, day: l.from < tIso ? tIso : l.from, kind: 'leave', l, t: leEvLabel(l), s: leLeaveRange(l) }); });
    shownHols.forEach((h) => { if (h.to >= tIso) list.push({ k: h.id, day: h.from < tIso ? tIso : h.from, kind: 'hol', h, t: h.name, s: 'Holiday · ' + calRange(h.from, h.to) }); });
    const grp = (x) => x.day < tIso ? 'Overdue' : x.day === tIso ? 'Today' : x.day === tmIso ? 'Tomorrow' : x.day <= wkIso ? 'This week' : x.day <= endIso ? 'Later' : null;
    const G = ['Overdue', 'Today', 'Tomorrow', 'This week', 'Later'];
    const by = {}; list.filter((x) => grp(x)).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0).forEach((x) => { (by[grp(x)] = by[grp(x)] || []).push(x); });
    if (!Object.keys(by).length) return <EmptyState size="sm" icon="calendar" title="Nothing coming up">Work due, leave and holidays will show here.</EmptyState>;
    return G.filter((g) => by[g]).map((g) => (
      <div key={g} className="cal-ag">
        <div className={'cal-ag__h' + (g === 'Overdue' ? ' is-late' : '')}>{g}</div>
        {by[g].map((x) => {
          const open = x.kind === 'due' ? () => leOpenRequest(x.d.i.id) : x.kind === 'leave' ? () => setDlg({ entry: x.l }) : null;
          const icon = x.kind === 'due' ? 'file' : x.kind === 'hol' ? 'flag' : x.l.type === 'ooo' ? 'clock' : 'calendar';
          const inner = <><span className={'cal-ag__ic' + (x.kind === 'due' ? ' is-due' : '')}><Icon name={icon} size={13} /></span>
            <span className="cal-ag__txt"><span className="cal-ag__t">{x.t}</span><span className="cal-ag__s">{g === 'Today' || g === 'Tomorrow' ? x.s : calIsoLabel(x.day) + ' · ' + x.s}</span></span></>;
          return open ? <button key={x.k} className="cal-ag__row" onClick={open}>{inner}</button> : <div key={x.k} className="cal-ag__row">{inner}</div>;
        })}
      </div>));
  };

  return (
    <div className="cal-wrap">
      <aside className="card cal-panel" aria-label={manager ? 'Whose calendar' : 'Coming up'}>
        {manager ? <>
          <div className="cal-panel__h">Calendars</div>
          {row(LE_ME, 'My calendar', calStatus(LE_ME))}
          {row('team', 'Whole team', { text: others.filter((m) => calStatus(m.id).away).length + ' away today' }, 'users')}
          <div className="cal-panel__sub">Your team</div>
          <div className="cal-panel__list">{others.map((m) => row(m.id, m.name, calStatus(m.id)))}</div>
          <div className="cal-panel__hint muted">Hover a name to pick them out on the calendar.</div>
        </> : <>
          <div className="cal-panel__h">Coming up</div>
          <div className="cal-panel__list">{agenda()}</div>
        </>}
      </aside>
      <div className="card cal-main" style={{ overflow: 'hidden' }}>
        <div className="cal-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span aria-live="polite" className="cal-bar__t">{title}</span>
            <div style={{ display: 'flex', gap: 'var(--space-0-5)' }}>
              <button aria-label={'Previous ' + mode} title={'Previous ' + mode} className="btn btn-ghost btn-icon" onClick={() => step(-1)}><Icon name="chevron_left" size={16} /></button>
              <button aria-label={'Next ' + mode} title={'Next ' + mode} className="btn btn-ghost btn-icon" onClick={() => step(1)}><Icon name="chevron_right" size={16} /></button>
            </div>
            <button className="btn btn-secondary" onClick={() => setAnchor(new Date())}>Today</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)' }}>
            <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>{!manager ? 'Your calendar' : view === 'team' ? 'Whole team' : view === LE_ME ? 'My calendar' : name(view)}</span>
            <SegControl size="sm" overflow={false} label="Calendar view" value={mode} onChange={setMode} options={[['month', 'Month'], ['week', 'Week']]} />
            <Menu label="Add to the calendar" width={250} align="end"
              items={[{ icon: 'calendar', label: 'Leave', description: manager && addFor !== LE_ME ? 'For ' + first(addFor) : 'Annual, sick or training', onSelect: () => setDlg({ who: addFor, type: 'leave' }) },
                { icon: 'clock', label: 'Out of office', description: 'All day or part of a day', onSelect: () => setDlg({ who: addFor, type: 'ooo' }) },
                ...(manager ? [{ icon: 'flag', label: 'Holiday', description: 'For the whole team or chosen people', onSelect: () => setDlg({ hol: {} }) }] : [])]}
              trigger={({ props }) => <button {...props} className="btn btn-primary"><Icon name="plus" size={15} />Add<Icon name="chevron_down" size={13} /></button>} />
          </div>
        </div>
        <div className="cal-dows">{CAL_DOWS.map((d, k) => <div key={d}>{mode === 'week' ? d + ' ' + days[k].getDate() : d}</div>)}</div>
        <div className="cal-grid">
          {days.map((d, k) => {
            const iso = d && calIso(d), isToday = iso === today, past = iso && iso < today;
            const evs = d ? eventsOn(iso) : [];
            return (
              <div key={k} className={'cal-day' + (!d ? ' is-blank' : '') + (isToday ? ' is-today' : '')} style={{ minHeight: mode === 'month' ? 112 : 320 }}>
                {d && <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  {past ? <span className="cal-day__n is-past">{d.getDate()}</span>
                    : <button className={'btn btn-ghost cal-day__n' + (isToday ? ' is-today' : '')} onClick={() => setDlg({ from: iso, who: addFor, type: 'leave' })}
                      aria-label={'Add to ' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} title="Add leave or out of office from this day">{d.getDate()}</button>}
                </div>}
                {evs.slice(0, max).map(chip)}
                {evs.length > max && <span className="muted" style={{ fontSize: 'var(--text-xs)', paddingLeft: 'var(--space-1-5)' }} title={evs.slice(max).map((e) => e.label).join('\n')}>+{evs.length - max} more</span>}
              </div>);
          })}
        </div>
      </div>
      {dlg && (dlg.hol ? <CalHolidayDialog hol={dlg.hol.id ? dlg.hol : null} onClose={() => setDlg(null)} flash={flash} />
        : <CalAwayDialog entry={dlg.entry} who={dlg.entry ? dlg.entry.who : dlg.who || LE_ME} type={dlg.entry ? (dlg.entry.type === 'ooo' ? 'ooo' : 'leave') : dlg.type || 'leave'}
          from={dlg.from} manager={manager} onClose={() => setDlg(null)} flash={flash} />)}
    </div>);
}

// Leave or out of office for one person. Managers choose who; translators add for themselves.
function CalAwayDialog({ entry, who: who0, type: type0, from: from0, manager, onClose, flash }) {
  const today = leIso(Date.now());
  const [who, setWho] = React.useState(who0);
  const [kind, setKind] = React.useState(type0);                      // leave | ooo
  const [ltype, setLtype] = React.useState(entry && entry.type !== 'ooo' ? entry.type : 'annual');
  const [from, setFrom] = React.useState(entry ? entry.from : from0 || '');
  const [to, setTo] = React.useState(entry ? entry.to : from0 || '');
  const [allDay, setAllDay] = React.useState(entry ? entry.allDay !== false : true);
  const [start, setStart] = React.useState(entry && entry.start || '13:00');
  const [end, setEnd] = React.useState(entry && entry.end || '17:00');
  const [note, setNote] = React.useState(entry ? entry.note || '' : '');
  const [tried, setTried] = React.useState(false);
  const part = kind === 'ooo' && !allDay;
  const err = !from ? 'Choose the first day.' : (!part && !to) ? 'Choose the last day.' : (!part && to < from) ? 'The last day can’t be before the first.' : (part && end <= start) ? 'The end time must be after the start.' : null;
  const lastDay = part ? from : to;
  const clash = !err && leLeaveLoad().find((l) => l.who === who && (!entry || l.id !== entry.id) && l.from <= lastDay && l.to >= from && !(l.type === 'ooo' && l.allDay === false) && !part);
  const nm = (id) => (LE_TEAM_BY_ID[id] || {}).name || id;
  function save() {
    setTried(true); if (err || clash) return;
    const rec = { id: entry ? entry.id : 'lv-' + Date.now().toString(36), who, from, to: lastDay, type: kind === 'ooo' ? 'ooo' : ltype, note: note.trim(),
      ...(kind === 'ooo' ? { allDay: !part, start: part ? start : undefined, end: part ? end : undefined } : {}) };
    leLeaveSave(entry ? leLeaveLoad().map((l) => l.id === entry.id ? rec : l) : [...leLeaveLoad(), rec]);
    flash && flash((entry ? 'Updated' : 'Added') + ' · ' + (who === LE_ME ? '' : nm(who) + ' · ') + leEvLabel(rec) + ' · ' + leLeaveRange(rec)); onClose();
  }
  function remove() { leLeaveSave(leLeaveLoad().filter((l) => l.id !== entry.id)); flash && flash('Removed · ' + leEvLabel(entry) + ' · ' + leLeaveRange(entry)); onClose(); }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="cal-aw">
      <div className="dlg-head"><div><div id="cal-aw" className="dlg-title">{entry ? 'Change ' + (kind === 'ooo' ? 'out of office' : 'leave') : kind === 'ooo' ? 'Add out of office' : 'Add leave'}</div>
        <div className="muted" style={{ fontSize: 'var(--text-sm)' }}>{who === LE_ME ? 'Your team sees it on the calendar straight away.' : 'For ' + nm(who) + '. They and the team see it straight away.'}</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17} /></button></div>
      <div style={{ padding: 'var(--space-4) var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {manager && !entry && <div><label className="field-label" htmlFor="cal-who">For</label>
          <ListSelect id="cal-who" value={who} label="For" onChange={setWho} options={LE_TEAM.map((m) => ({ value: m.id, label: m.id === LE_ME ? m.name + ' (you)' : m.name }))} /></div>}
        {!entry && <SegControl label="What" value={kind} onChange={setKind} options={[['leave', 'Leave', 'calendar'], ['ooo', 'Out of office', 'clock']]} />}
        {kind === 'leave' && <div><div id="cal-lt" className="field-label">Type</div>
          <RadioCards labelledBy="cal-lt" value={ltype} onChange={setLtype} columns={3} options={Object.entries(LE_LEAVE_TYPES).map(([k, v]) => ({ value: k, label: v.label }))} /></div>}
        {kind === 'ooo' && <label className="tb-check"><input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />All day</label>}
        <div style={{ display: 'grid', gridTemplateColumns: part ? '1fr' : '1fr 1fr', gap: 'var(--space-3)' }}>
          <div><label htmlFor="cal-from" className="field-label">{part ? 'Day' : 'First day'}</label>
            <DatePicker id="cal-from" value={from} min={entry ? undefined : today} invalid={tried && !from} onChange={(v) => { setFrom(v); if (!to || to < v) setTo(v); }} /></div>
          {!part ? <div><label htmlFor="cal-to" className="field-label">Last day</label>
            <DatePicker id="cal-to" value={to} min={from || today} invalid={tried && (!to || to < from)} onChange={setTo} /></div>
            : <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
              <div><label htmlFor="cal-s" className="field-label">From</label><input id="cal-s" type="time" className="tr-input" value={start} onChange={(e) => setStart(e.target.value)} /></div>
              <div><label htmlFor="cal-e" className="field-label">To</label><input id="cal-e" type="time" className="tr-input" value={end} onChange={(e) => setEnd(e.target.value)} /></div></div>}
        </div>
        {tried && err && <div role="alert" className="cal-err">{err}</div>}
        {clash && <div role="alert" className="cal-err">{who === LE_ME ? 'You' : nm(who)} already {who === LE_ME ? 'have' : 'has'} time off on {leLeaveRange(clash)}. Change that one instead.</div>}
        <div><label htmlFor="cal-note" className="field-label">Note <span className="muted" style={{ fontWeight: 'var(--weight-regular)' }}>(optional · only {who === LE_ME ? 'you' : 'they'} and managers see it)</span></label>
          <input id="cal-note" className="tr-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={kind === 'ooo' ? 'e.g. Dentist' : 'e.g. Back on email in the afternoons'} /></div>
      </div>
      <div className="dlg-foot">
        {entry && <button className="btn btn-ghost" style={{ marginRight: 'auto', color: 'var(--destructive-hover)' }} onClick={remove}>Remove</button>}
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>{entry ? 'Save' : 'Add'}</button>
      </div>
    </Dialog>);
}

// Holidays (managers only): a name, the days, and who it applies to.
function CalHolidayDialog({ hol, onClose, flash }) {
  const today = leIso(Date.now());
  const [nm, setNm] = React.useState(hol ? hol.name : '');
  const [from, setFrom] = React.useState(hol ? hol.from : '');
  const [to, setTo] = React.useState(hol ? hol.to : '');
  const [all, setAll] = React.useState(hol ? hol.who === 'all' : true);
  const [who, setWho] = React.useState(hol && hol.who !== 'all' ? hol.who : []);
  const [tried, setTried] = React.useState(false);
  const err = !nm.trim() ? 'Name the holiday.' : !from ? 'Choose the first day.' : !to || to < from ? 'Choose a last day on or after the first.' : (!all && !who.length) ? 'Choose who it applies to.' : null;
  function save() { setTried(true); if (err) return;
    const rec = { id: hol ? hol.id : 'hol-' + Date.now().toString(36), name: nm.trim(), from, to, who: all ? 'all' : who };
    leHolSave(hol ? leHolLoad().map((h) => h.id === hol.id ? rec : h) : [...leHolLoad(), rec]);
    flash && flash((hol ? 'Holiday updated' : 'Holiday added') + ' · ' + rec.name + ' · ' + calRange(from, to)); onClose(); }
  function remove() { leHolSave(leHolLoad().filter((h) => h.id !== hol.id)); flash && flash('Holiday removed · ' + hol.name); onClose(); }
  return (
    <Dialog onClose={onClose} size="sm" labelledBy="cal-hol">
      <div className="dlg-head"><div><div id="cal-hol" className="dlg-title">{hol ? 'Change holiday' : 'Add a holiday'}</div>
        <div className="muted" style={{ fontSize: 'var(--text-sm)' }}>People it applies to show as away and aren’t offered work those days.</div></div>
        <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}><Icon name="x" size={17} /></button></div>
      <div style={{ padding: 'var(--space-4) var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div><label htmlFor="cal-hn" className="field-label">Name</label><input id="cal-hn" className="tr-input" autoFocus value={nm} onChange={(e) => setNm(e.target.value)} placeholder="e.g. Eid al-Fitr" /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <div><label htmlFor="cal-hf" className="field-label">First day</label><DatePicker id="cal-hf" value={from} min={hol ? undefined : today} invalid={tried && !from} onChange={(v) => { setFrom(v); if (!to || to < v) setTo(v); }} /></div>
          <div><label htmlFor="cal-ht" className="field-label">Last day</label><DatePicker id="cal-ht" value={to} min={from || today} invalid={tried && (!to || to < from)} onChange={setTo} /></div>
        </div>
        <div><div className="field-label" id="cal-hw">Applies to</div>
          <SegControl labelledBy="cal-hw" label="Applies to" value={all ? 'all' : 'some'} onChange={(v) => setAll(v === 'all')} options={[['all', 'Whole team'], ['some', 'Chosen people']]} />
          {!all && <div className="cal-hpick">{LE_TEAM.map((m) => <label key={m.id} className="tb-check"><input type="checkbox" checked={who.includes(m.id)}
            onChange={(e) => setWho((w) => e.target.checked ? [...w, m.id] : w.filter((x) => x !== m.id))} /><CalAv id={m.id} size={22} />{m.name}</label>)}</div>}
        </div>
        {tried && err && <div role="alert" className="cal-err">{err}</div>}
      </div>
      <div className="dlg-foot">
        {hol && <button className="btn btn-ghost" style={{ marginRight: 'auto', color: 'var(--destructive-hover)' }} onClick={remove}>Remove</button>}
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>{hol ? 'Save' : 'Add holiday'}</button>
      </div>
    </Dialog>);
}

Object.assign(window, { TasksPage, Kanban, WFCard, CalendarView, WF, WF_TASKS });
