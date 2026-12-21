// dashboard.jsx — operational command center

const DASH_ROLES = [
  { id: 'investigator', label: 'Investigator', icon: 'target', desc: 'Find files, justify what’s valuable, build packages' },
  { id: 'ops', label: 'Operations Lead', icon: 'check_circle', desc: 'Confirm justifications, triage, approve package files' },
  { id: 'translator', label: 'Translator', icon: 'translate', desc: 'Translation requests from investigators' },
  { id: 'tmanager', label: 'Translation Manager', icon: 'users', desc: 'Assign translation requests to your linguists' },
];

function RoleSwitcher({ role, setRole, compact }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    function onEsc(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('mousedown', onDoc); document.addEventListener('keydown', onEsc);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onEsc); };
  }, []);
  const cur = DASH_ROLES.find((r) => r.id === role) || DASH_ROLES[0];
  const menu = open &&
    <div className="pop" style={{ position: 'absolute', top: 'calc(100% + 8px)', zIndex: 120, background: '#fff', border: '1px solid var(--border)', borderRadius: 12, boxShadow: 'var(--shadow-lg)', overflow: 'hidden', padding: 'var(--space-1-5)', ...(compact ? { left: '50%', transform: 'translateX(-50%)', width: 300 } : { left: 0, right: 0 }) }}>
      {DASH_ROLES.map((r) => {
        const on = r.id === role;
        return (
          <button key={r.id} onClick={() => { setRole(r.id); setOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', width: '100%', padding: 'var(--space-2-5) var(--space-3)', borderRadius: 9, border: 0, background: on ? 'var(--background)' : 'transparent', cursor: 'pointer', textAlign: 'left' }}
          onMouseEnter={(e) => { if (!on) e.currentTarget.style.background = 'var(--secondary)'; }} onMouseLeave={(e) => { if (!on) e.currentTarget.style.background = 'transparent'; }}>
            <span style={{ width: 32, height: 32, borderRadius: 9, background: on ? 'var(--primary)' : 'var(--background)', color: on ? '#fff' : 'var(--muted-foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={r.icon} size={16} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)' }}>{r.label}</span>
              <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', marginTop: 1 }}>{r.desc}</span>
            </span>
            {on && <Icon name="check" size={16} sw={2.4} style={{ color: 'var(--primary)', flex: 'none' }} />}
          </button>);
      })}
    </div>;
  if (compact) {
    return (
      <div ref={ref} style={{ position: 'relative' }}>
        <button onClick={() => setOpen((o) => !o)} title="Switch dashboard role"
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', height: 34, padding: '0 var(--space-3)', borderRadius: 999, border: '1px solid var(--border-strong)', background: open ? 'var(--background)' : '#fff', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
          <Icon name={cur.icon} size={15} style={{ color: 'var(--primary)', flex: 'none' }} />
          <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--ink-4)' }}>Role</span>
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)', whiteSpace: 'nowrap' }}>{cur.label}</span>
          <Icon name="chevron_down" size={14} sw={2} style={{ color: 'var(--muted-foreground)', flex: 'none', transform: open ? 'rotate(180deg)' : 'none', transition: '.15s' }} />
        </button>
        {menu}
      </div>);
  }
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen((o) => !o)} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)', padding: 'var(--space-2) var(--space-3)', borderRadius: 12, border: '1px solid var(--border)', background: '#fff', cursor: 'pointer', boxShadow: 'var(--shadow-sm)', width: 250 }}>
        <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--primary-tint)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={cur.icon} size={16} /></span>
        <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
          <span style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--ink-4)' }}>Viewing as</span>
          <span style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cur.label}</span>
        </span>
        <Icon name="chevron_down" size={16} style={{ color: 'var(--muted-foreground)', flex: 'none', transform: open ? 'rotate(180deg)' : 'none', transition: '.15s' }} />
      </button>
      {menu}
    </div>);
}

function Dashboard({ setPage, openTask, openCreate, role = 'investigator' }) {
  const [showTeam, setShowTeam] = React.useState(false);
  return (
    <div className="rise">
      {!(sdVariant() === 'analyze' && sdAskMode() === 'hero') && <DashHero openCreate={openCreate} setPage={setPage} openTeam={() => setShowTeam(true)} role={role} />}
      <div className="page" style={{ marginTop: sdVariant() === 'analyze' && sdAskMode() === 'hero' ? 'var(--space-5)' : 'calc(-1 * var(--space-10))', position: 'relative', zIndex: 2 }}>
        <InAppExperiments />
        {/* role-specific panel: live watch (Labs) for investigators, the queue for translators */}
        {role === 'investigator' && labActive('live_watch') && <div style={{ marginBottom: 'var(--space-5)' }}><LiveWatch /></div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <RoleWork role={role} setPage={setPage} />
          <div className="cq-2col" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'var(--space-5)', alignItems: 'start' }}>
            <DashFavorites setPage={setPage} />
            <FilesWatching setPage={setPage} />
          </div>
          <div className="cq-2col" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.65fr) minmax(0,1fr)', gap: 'var(--space-5)', alignItems: 'start' }}>
            <RequestsQueue openTask={openTask} openCreate={openCreate} />
            <ActivityFeed />
          </div>
          <DashMetrics setPage={setPage} />
        </div>
      </div>
      {showTeam && <TeamModal onClose={() => setShowTeam(false)} />}
    </div>);

}

function TeamModal({ onClose }) {
  return (
    <Dialog onClose={onClose} size="md" label="Team Workload">
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--primary-tint)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="users" size={18} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', letterSpacing: '-.02em' }}>Team Workload</div>
            <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>5 of 8 active · 68% capacity · bottlenecks this week</div>
          </div>
          <button aria-label="Close" title="Close" className="btn btn-ghost btn-icon" onClick={onClose}><Icon name="x" size={17} /></button>
        </div>
        <div style={{ padding: 'var(--space-5) var(--space-5)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3-5)' }}>
            {WORKLOAD.map((w) => {
              const p = PEOPLE[w.who];
              const over = w.load >= 90,high = w.load >= 75;
              const c = over ? 'var(--destructive)' : high ? 'var(--brand-gold)' : 'var(--success)';
              return (
                <div key={w.who} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3-5)' }}>
                  <Avatar id={w.who} size={30} />
                  <div style={{ width: 120, flex: 'none' }}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>{p.role}</div>
                  </div>
                  <div style={{ flex: 1, height: 8, background: 'var(--secondary)', borderRadius: 5, overflow: 'hidden' }}>
                    <div style={{ width: w.load + '%', height: '100%', background: c, borderRadius: 5, transition: 'width .8s cubic-bezier(.2,.8,.3,1)' }}></div>
                  </div>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', width: 40, textAlign: 'right', color: over ? 'var(--destructive)' : 'var(--secondary-foreground)' }}>{w.load}%</span>
                  {over && <span className="pill" style={{background: 'var(--destructive-subtle)', color: 'var(--destructive-hover)'}}>Bottleneck</span>}
                </div>);

            })}
          </div>
        </div>
      </Dialog>);

}

function Weather() {
  // Simulated live conditions — refreshes on an interval so the icon/temperature update.
  const CYCLE = [
    { k: 'cloud_sun', label: 'Partly cloudy', t: 63 },
    { k: 'sun', label: 'Sunny', t: 70 },
    { k: 'cloud', label: 'Overcast', t: 60 },
    { k: 'cloud_rain', label: 'Light rain', t: 56 },
  ];
  const [i, setI] = React.useState(0);
  const [t, setT] = React.useState(CYCLE[0].t);
  const [beat, setBeat] = React.useState(false);
  React.useEffect(() => {
    const id = setInterval(() => {
      setI((v) => {
        const n = (v + 1) % CYCLE.length;
        setT(CYCLE[n].t + Math.round(Math.random() * 2 - 1));
        return n;
      });
      setBeat(true); setTimeout(() => setBeat(false), 400);
    }, 6000);
    return () => clearInterval(id);
  }, []);
  const w = CYCLE[i];
  return (
    <span title={w.label + ' · San Francisco · updated just now'}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-1-5)', cursor: 'default' }}>
      <Icon name={w.k} size={14} sw={1.9}
        style={{ transition: 'transform .4s cubic-bezier(.2,.8,.3,1)', transform: beat ? 'scale(1.18)' : 'none' }} />
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{t}°F</span>
    </span>
  );
}

// ---- dashboard call-to-action cards ----
const svgUrl = (svg) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
const CTA_PATTERNS = {
  dots: (c) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'><circle cx='2' cy='2' r='1.25' fill='${resolveColor(c)}' fill-opacity='.22'/></svg>`),
  grid: (c) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><path d='M22 .5H.5V22' fill='none' stroke='${resolveColor(c)}' stroke-opacity='.12'/></svg>`),
  lines: (c) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12'><path d='M-3 15L15 -3M-3 3L3 -3M9 15L15 9' stroke='${resolveColor(c)}' stroke-opacity='.13' stroke-width='1.2'/></svg>`),
  rings: (c) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><circle cx='14' cy='14' r='9' fill='none' stroke='${resolveColor(c)}' stroke-opacity='.11'/></svg>`),
};

function CtaCard({ icon, title, text, action, actionIcon, onClick, color, tint, pattern }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 12, padding: 'var(--space-3-5) var(--space-4)', minWidth: 0,
      border: '1px solid ' + withAlpha(color,'2e'), boxShadow: 'var(--shadow-sm)',
      background: `linear-gradient(135deg, ${tint} 0%, #ffffff 78%)` }}>
      {/* faint pattern, fading out toward the bottom-left */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: CTA_PATTERNS[pattern](color),
        WebkitMaskImage: 'linear-gradient(225deg, #000 0%, transparent 62%)', maskImage: 'linear-gradient(225deg, #000 0%, transparent 62%)' }}></div>
      {/* oversized watermark icon */}
      <span aria-hidden="true" style={{ position: 'absolute', right: -10, bottom: -14, color, opacity: .07, display: 'flex' }}><Icon name={icon} size={84} sw={1.2} /></span>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 'var(--space-1-5)', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)' }}>
          <span style={{ width: 28, height: 28, borderRadius: 8, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxShadow: '0 3px 10px ' + withAlpha(color,'40') }}>
            <Icon name={icon} size={15} />
          </span>
          <span style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', letterSpacing: '-.015em', color: 'var(--foreground)' }}>{title}</span>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', lineHeight: 1.45, color: 'var(--secondary-foreground)', textWrap: 'pretty', maxWidth: 340 }}>{text}</p>
        <div style={{ flex: 1 }}></div>
        <button className="btn" onClick={onClick}
          style={{ alignSelf: 'flex-start', marginTop: 'var(--space-1)', background: '#fff', color, border: '1px solid ' + withAlpha(color,'55'), boxShadow: 'var(--shadow-sm)', fontWeight: 'var(--weight-semibold)' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = color; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = color; }}>
          <Icon name={actionIcon} size={15} />{action}
        </button>
      </div>
    </div>);
}

function DashCtas({ setPage, role = 'investigator' }) {
  const [translating, setTranslating] = React.useState(null);
  const [tool, setTool] = React.useState(null);
  const delegateOn = labActive('agent_delegate');
  const C = {
    explore: { icon: 'folder', title: 'Explore your files', pattern: 'dots', color: 'var(--accent)', tint: 'var(--cat-blue-subtle)',
      text: 'Browse and search every file, device and person across your matters — all in one place.',
      action: 'View files', actionIcon: 'eye', onClick: () => setPage('explore') },
    help: { icon: 'help', title: 'Help center', pattern: 'grid', color: 'var(--primary)', tint: '#E4EBF4',
      text: 'Short guided tours and how-tos for every workspace. Learn the app at your own pace.',
      action: 'Learn more', actionIcon: 'book', onClick: () => window.dispatchEvent(new CustomEvent('mcaap-tour:open')) },
    triage: { icon: 'ws_triage', title: 'File Triage', pattern: 'rings', color: 'var(--purple)', tint: 'var(--purple-subtle)',
      text: 'Confirm or return investigators’ justifications and code files before they go into a package.',
      action: 'Open Triage', actionIcon: 'arrow_right', onClick: () => setPage('review') },
    langq: { icon: 'ws_language', title: 'Language requests', pattern: 'rings', color: 'var(--purple)', tint: 'var(--purple-subtle)',
      text: 'Every translation, transcription, QC and interpretation request in one queue.',
      action: 'Open queue', actionIcon: 'arrow_right', onClick: () => setPage('le2') },
    transversion: { icon: 'transversion', title: 'Transversion', pattern: 'dots', color: 'var(--accent)', tint: 'var(--cat-blue-subtle)',
      text: 'Upload a document and get a machine translation side by side with the original.',
      action: 'Open Transversion', actionIcon: 'sync', onClick: () => setTool('transversion') },
    termbase: { icon: 'termbase', title: 'Term base', pattern: 'dots', color: 'var(--accent)', tint: 'var(--cat-blue-subtle)',
      text: 'Approved terms and glossaries your linguists work from, by language.',
      action: 'Open term base', actionIcon: 'book', onClick: () => setPage('termbase') },
  };
  const byRole = { ops: ['explore', 'triage', 'help'], translator: ['langq', 'transversion', 'help'], tmanager: ['langq', 'termbase', 'help'] };
  const cards = byRole[role] ? byRole[role].map((k) => C[k]) : [
    { icon: 'folder', title: 'Explore your files', pattern: 'dots', color: 'var(--accent)', tint: 'var(--cat-blue-subtle)',
      text: 'Browse and search every file, device and person across your matters — all in one place.',
      action: 'View files', actionIcon: 'eye', onClick: () => setPage('explore') },
    { icon: 'help', title: 'Help center', pattern: 'grid', color: 'var(--primary)', tint: '#E4EBF4',
      text: 'Short guided tours and how-tos for every workspace. Learn the app at your own pace.',
      action: 'Learn more', actionIcon: 'book', onClick: () => window.dispatchEvent(new CustomEvent('mcaap-tour:open')) },
    { icon: 'sparkle', title: 'AI Search', pattern: 'rings', color: 'var(--purple)', tint: 'var(--purple-subtle)',
      text: 'Ask a question across every file in plain language and get an answer with its sources. Coming soon.',
      action: 'Preview AI Search', actionIcon: 'sparkle', onClick: () => setPage('ai-search') },
  ];
  if (delegateOn && !byRole[role]) cards.push({ icon: 'route', title: 'Delegate to an agent', pattern: 'lines', color: 'var(--warning-foreground)', tint: 'var(--cat-amber-subtle)',
    text: 'Hand a request to an AI agent and follow its progress from the Agent fleet.',
    action: 'Delegate', actionIcon: 'route', onClick: () => window.__openKickoff && window.__openKickoff() });
  return (
    <React.Fragment>
      <div className="cq-3col" style={{ display: 'grid', gridTemplateColumns: `repeat(${cards.length}, minmax(0,1fr))`, gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
        {cards.map((c) => <CtaCard key={c.title} {...c} />)}
      </div>
      {translating && <SendToTranslatorModal source={translating} onClose={() => setTranslating(null)}
        onSent={(r) => { setTranslating(null); window.__flash && window.__flash('Sent to translator · ' + r.id); }} />}
      {tool === 'transversion' && typeof TransversionModal !== 'undefined' && <TransversionModal onClose={() => setTool(null)} flash={window.__flash} />}
    </React.Fragment>);
}

function TranslatorHeroLine() {
  const list = useTranslations();
  const open = list.filter((r) => r.status !== 'delivered');
  const flash = open.filter((r) => r.priority === 'flash').length;
  return <React.Fragment>You have <b style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-semibold)' }}>{open.length} translation request{open.length === 1 ? '' : 's'}</b> open{flash ? <React.Fragment>, <b style={{ color: 'var(--destructive)', fontWeight: 'var(--weight-semibold)' }}>{flash} flash priority</b></React.Fragment> : ''}.</React.Fragment>;
}

function DashHero({ openCreate, setPage, openTeam, role }) {
  const online = ['diego', 'lena', 'noah', 'maya', 'priya'];
  const investigator = role === 'investigator';
  return (
    <div style={{ position: 'relative', paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)', overflow: 'hidden' }}>
      <HeroPattern />
      <div className="page" style={{ position: 'relative', zIndex: 1, paddingBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
          <div>
            <div className="muted" style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <Icon name="calendar" size={14} /> Friday, June 5, 2026
              <span style={{ width: 1, height: 14, background: 'var(--border-strong)', display: 'inline-block', margin: '0 1px' }}></span>
              <Weather />
            </div>
            <h1 className="t-display t-hero" style={{ margin: 'var(--space-2) 0 0', color: 'var(--foreground)' }}>
              Welcome back, Tyler!
            </h1>
            <p className="sec hero-sub" style={{ fontSize: 'var(--text-base)', margin: 'var(--space-1-5) 0 0' }}>
              {investigator && labActive('live_watch') ?
              <React.Fragment>{labActive('live_watch') ? 'Live watch is active — ' : 'You have '}<b style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-semibold)' }}>{(typeof CMD_ALERTS !== 'undefined' ? CMD_ALERTS.length : 5)} priority alerts</b> in the last 24h and <b style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-semibold)' }}>{(typeof SUBJECTS !== 'undefined' ? SUBJECTS.filter((s) => s.risk === 'Critical').length : 3)} critical-risk subjects</b> on your watchlist.</React.Fragment> :
              role === 'translator' ? <TranslatorHeroLine /> :
              role === 'ops' ? <RoleHeroLine role="ops" setPage={setPage} /> :
              investigator ? <RoleHeroLine role="investigator" setPage={setPage} /> :
              <React.Fragment>You have <button className="inline-link" onClick={() => window.__openTasks && window.__openTasks({ view: 'board' })}>4 tasks</button> due today and <button className="inline-link" onClick={() => setPage('review')}>2 reviews</button> awaiting your sign-off.</React.Fragment>}
            </p>
          </div>
        </div>
        <DashCtas setPage={setPage} role={role} />
      </div>
    </div>);

}

function SnapshotRow({ setPage }) {
  return (
    <div className="card card-pad" style={{ marginTop: 'var(--space-5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)' }}>
          <Icon name="chart" size={17} style={{ color: 'var(--muted-foreground)' }} />
          <div>
            <div className="card-title">Snapshot</div>
            <div className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 1 }}>This week at a glance</div>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={() => setPage('metrics')}>View metrics report<Icon name="arrow_right" size={14} /></button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)' }}>
        {KPIS.map((k, i) => {
          const attention = !!k.bad || k.label === 'Overdue';
          const lineC = 'var(--accent)';
          return (
            <button key={k.label} onClick={() => setPage('metrics')} title="Open detailed metrics"
            style={{ textAlign: 'left', border: 0, borderLeft: i ? '1px solid var(--border)' : '0', background: 'transparent', cursor: 'pointer',
              padding: i ? 'var(--space-1) var(--space-4)' : 'var(--space-1) var(--space-4) var(--space-1) var(--space-0-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', borderRadius: i ? 0 : 6, transition: 'background .12s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--background)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-medium)', color: 'var(--secondary-foreground)' }}>{k.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                <span style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', letterSpacing: '-.03em', lineHeight: 1, color: 'var(--foreground)' }}>{k.value}</span>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: attention ? 'var(--destructive)' : 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Icon name={k.dir === 'up' ? 'arrow_up' : 'arrow_down'} size={11} sw={2.4} />{Math.abs(k.delta)}
                </span>
              </div>
              <Sparkline data={k.spark} color={lineC} w={150} h={24} fill={true} />
            </button>);

        })}
      </div>
    </div>);

}

function DashFavorites({ setPage }) {
  const favs = FOLDERS.filter((f) => f.fav);
  return (
    <div className="card card-pad">
      <SectionHead title="Favorited collections" icon="star_fill" sub="Folders you starred, for quick access"
        action={<button className="btn btn-ghost" onClick={() => setPage('explore')}>Open Explore<Icon name="arrow_right" size={14} /></button>} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 'var(--space-2-5)' }}>
        {favs.map((f) =>
        <button key={f.id} onClick={() => setPage('explore')}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-3-5)', border: '1px solid var(--border)', borderRadius: 11,
            background: '#fff', cursor: 'pointer', textAlign: 'left', transition: '.15s' }}
          onMouseEnter={(e) => {e.currentTarget.style.borderColor = 'var(--border-strong)';e.currentTarget.style.background = 'var(--background)';}}
          onMouseLeave={(e) => {e.currentTarget.style.borderColor = 'var(--border)';e.currentTarget.style.background = '#fff';}}>
            <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: withAlpha(f.color,'18'), color: f.color }}><Icon name="folder" size={19} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)' }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</span>
                <Icon name="star_fill" size={13} style={{ color: '#E8B53D', flex: 'none' }} />
              </div>
              <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-0-5)' }}>{f.files} files · {f.size}</div>
            </div>
            <Avatar id={f.owner} size={22} />
          </button>
        )}
      </div>
    </div>);

}

// files the user marked as valuable that are still moving through a workflow
const WATCH_TONE = {
  amber: { bg: 'var(--warning-subtle)', fg: 'var(--warning-foreground)' }, blue: { bg: 'var(--accent-subtle)', fg: 'var(--accent-hover)' },
  red: { bg: 'var(--destructive-subtle)', fg: 'var(--destructive)' }, gray: { bg: 'var(--secondary)', fg: 'var(--secondary-foreground)' } };
const FILES_WATCHING = [
  { name: 'GVA_eGate_capture_0604.jpg', icon: 'image', wf: 'Review', caseId: '22-1187', status: 'Second-level review', tone: 'amber', updated: '2h ago', go: 'review' },
  { name: 'MSJ_press_release_v3.docx', icon: 'file', wf: 'Clearance', caseId: '22-1187', status: '2 high-risk findings', tone: 'red', updated: '5h ago', go: 'clearance' },
  { name: 'E-115_USB_image.e01', icon: 'harddrive', wf: 'Forensics', caseId: '22-1187', status: 'Imaging at lab', tone: 'blue', updated: 'Yesterday', go: 'upload' },
  { name: 'Henderson_depo_exhibits.zip', icon: 'paperclip', wf: 'File Triage', caseId: '21-0934', status: 'Coding 30%', tone: 'amber', updated: 'Yesterday', go: 'review' },
  { name: 'Helios_Holdings_wires.xlsx', icon: 'file', wf: 'Financial review', caseId: '22-1187', status: 'Awaiting subpoena', tone: 'gray', updated: '2 days ago', go: 'knowledge' },
];
function FilesWatching({ setPage }) {
  const trs = useTranslations().filter((r) => (r.from === 'Tyler C.' || r.from === 'Tyler Chen') && r.status !== 'delivered');
  const rows = [
    ...trs.map((r) => ({ name: r.title, icon: 'translate', wf: 'Translation', caseId: r.caseId, status: TR_STATUS[r.status].label + ' · due ' + r.due,
      tone: r.status === 'new' ? 'blue' : 'amber', updated: r.requested, go: null })),
    ...FILES_WATCHING.filter((f) => !isWorkspaceId(f.go) || wsEnabled(f.go))];
  return (
    <div className="card card-pad">
      <SectionHead title="Files watching" icon="eye" sub="Files you follow — you’re told when they change"
        sub="Files you marked as valuable, still in a workflow"
        action={<button className="btn btn-ghost" onClick={() => setPage('explore')}>Manage<Icon name="arrow_right" size={14} /></button>} />
      <div className="lrows" style={{ display: 'flex', flexDirection: 'column' }}>
        {rows.slice(0, 6).map((f, i) => {
          const t = WATCH_TONE[f.tone];
          return (
            <button key={f.name + i} className="lrow" onClick={() => f.go && setPage(f.go)}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)', padding: 'var(--space-2) var(--space-0-5)', border: 0, borderTop: i ? '1px solid var(--border)' : 0, background: 'transparent',
                cursor: f.go ? 'pointer' : 'default', textAlign: 'left', borderRadius: 6, fontFamily: 'inherit', width: '100%' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--background)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <span style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--secondary)', color: 'var(--secondary-foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={f.icon} size={16} /></span>
              <div className="lrow__main" style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 'var(--text-sm)', lineHeight: 1.35, fontWeight: 'var(--weight-medium)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                <div className="muted" style={{ fontSize: 'var(--text-xs)', lineHeight: 1.35, marginTop: 1 }}>{f.wf} · Case {f.caseId} · {f.updated}</div>
              </div>
              <span className="pill lrow__trail" style={{background: t.bg, color: t.fg, flex: 'none', whiteSpace: 'nowrap'}}>{f.status}</span>
            </button>);
        })}
      </div>
    </div>);
}

const DASH_METRICS = [
  { label: 'Files reviewed', value: '1,284', delta: '+12%', good: true, dir: 'up', spark: [820, 900, 870, 980, 1040, 1110, 1284] },
  { label: 'Avg. review time', value: '6.2 min', delta: '−0.8', good: true, dir: 'down', spark: [8.1, 7.9, 7.4, 7.0, 6.9, 6.5, 6.2] },
  { label: 'Translations delivered', value: '38', delta: '+9', good: true, dir: 'up', spark: [18, 22, 21, 27, 29, 33, 38] },
  { label: 'Requests closed', value: '64', delta: '+5', good: true, dir: 'up', spark: [41, 48, 52, 50, 57, 59, 64] },
  { label: 'Overdue items', value: '7', delta: '+3', good: false, dir: 'up', spark: [3, 2, 4, 4, 5, 4, 7] },
];
function DashMetrics({ setPage }) {
  return (
    <div className="card card-pad">
      <SectionHead title="Metrics" icon="chart" sub="Last 7 days · your teams"
        action={<button className="btn btn-ghost" onClick={() => setPage('metrics')}>View metrics report<Icon name="arrow_right" size={14} /></button>} />
      <div className="cq-metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)' }}>
        {DASH_METRICS.map((k, i) =>
        <button key={k.label} onClick={() => setPage('metrics')} title="Open detailed metrics"
          style={{ textAlign: 'left', border: 0, borderLeft: i ? '1px solid var(--border)' : '0', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
            padding: i ? 'var(--space-1) var(--space-4)' : 'var(--space-1) var(--space-4) var(--space-1) var(--space-0-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', transition: 'background .12s' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--background)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-medium)', color: 'var(--secondary-foreground)' }}>{k.label}</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', letterSpacing: '-.03em', lineHeight: 1, color: 'var(--foreground)' }}>{k.value}</span>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: k.good ? 'var(--success)' : 'var(--destructive)', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Icon name={k.dir === 'up' ? 'arrow_up' : 'arrow_down'} size={11} sw={2.4} />{k.delta}
              </span>
            </div>
            <Sparkline data={k.spark} color={k.good ? 'var(--accent)' : 'var(--destructive)'} w={150} h={24} fill={true} />
          </button>
        )}
      </div>
    </div>);
}

// ---- role work: what each role does day to day ----
// Investigator: find files, review folders, justify valuable files, build packages to release.
// Operations Lead: confirm or return justifications, help triage, approve the files in a package before release.
const WORK_KIND = {
  folder:  { icon: 'folder',       label: 'Folder to review',      action: 'Review',  page: 'explore' },
  justify: { icon: 'pen',          label: 'Justification to write', action: 'Write',   page: 'review' },
  package: { icon: 'archive',      label: 'Package',               action: 'Open',    page: 'review' },
  decide:  { icon: 'check_circle', label: 'Justification to decide', action: 'Decide', page: 'review' },
  triage:  { icon: 'ws_triage',    label: 'File Triage',           action: 'Triage',  page: 'review' },
  approve: { icon: 'shield_check', label: 'Package files to approve', action: 'Approve', page: 'review' },
  lework:  { icon: 'translate',    label: '',                      action: 'Open' },
  leqc:    { icon: 'check_circle', label: '',                      action: 'Review' },
  lefmt:   { icon: 'text',         label: '',                      action: 'Format' },
  leassign:{ icon: 'user_plus',    label: '',                      action: 'Assign' },
};
// language roles: built live from the Language Support store
function useLeRoleWork(role, setPage) {
  const cards = typeof useLeTaskCards !== 'undefined' ? useLeTaskCards() : [];
  const items = typeof useLeItems !== 'undefined' ? useLeItems() : [];
  const open = (id) => leOpenRequest(id, setPage);
  const mine = cards.filter((t) => t.mine && !t.done).map((t) => ({ id: t.id, kind: t.w === 'qc' ? 'leqc' : t.w === 'format' ? 'lefmt' : 'lework',
    title: t.title, meta: t.desc, due: t.due || '—', urgent: t.tone === 'today', onOpen: () => open(t.req) }));
  if (role !== 'tmanager') return mine;
  const assign = items.filter((i) => i.need).sort((a, b) => (a.dueAt || 9e15) - (b.dueAt || 9e15)).map((i) => {
    const d = leDue(i);
    return { id: 'a' + i.id, kind: 'leassign', title: i.title, meta: (LE_NEED[i.need] ? LE_NEED[i.need].label : 'Needs people') + ' · ' + TR_TYPES[i.rtype].label + ' · ' + i.lang,
      due: d.label.replace('Due in ', 'in '), urgent: !!(i.dueAt && i.dueAt - Date.now() < 864e5), onOpen: () => open(i.id) };
  });
  return [...assign, ...mine];
}
const ROLE_WORK = {
  investigator: [
    { id: 'w1', kind: 'folder', title: 'Chen · Projects / 2024', meta: 'Network Share · 214 files · 38 not reviewed', due: 'Today', urgent: true },
    { id: 'w2', kind: 'justify', title: 'Lyon_office_wire_instructions_FINAL.eml', meta: 'Returned by Lena B. · “Say who is being kept out of the loop”', due: 'Today', urgent: true, returned: true },
    { id: 'w3', kind: 'justify', title: 'Finance Report 2024 Q3.pdf', meta: 'Valuable · Type A · 2 reasons picked, no write-up yet', due: 'Tomorrow' },
    { id: 'w4', kind: 'package', title: 'PKG-0412 · Meridian transfers', meta: '6 files · 2 waiting for Ops approval', due: 'Dec 8' },
    { id: 'w5', kind: 'folder', title: 'Vasquez · Google Drive / Finance', meta: '96 files · 12 not reviewed', due: 'Dec 9' },
    { id: 'w6', kind: 'package', title: 'PKG-0415 · MV Selin shipping', meta: 'Draft · 3 files · not submitted', due: 'Dec 10' },
  ],
  ops: [
    { id: 'o1', kind: 'decide', title: 'Finance Report 2024 Q3.pdf', meta: 'From Diego R. · Type A · 3 reasons', who: 'diego', due: 'Today', urgent: true },
    { id: 'o2', kind: 'approve', title: 'PKG-0412 · Meridian transfers', meta: '2 of 6 files need approval · from Diego R.', who: 'diego', due: 'Today', urgent: true },
    { id: 'o3', kind: 'decide', title: 'Odessa_port_customs_declaration.pdf', meta: 'From Maya O. · Type A · 2 reasons', who: 'maya', due: 'Tomorrow' },
    { id: 'o4', kind: 'triage', title: 'Banco Atlántico statements', meta: '12 files to code · shared with Maya O.', who: 'maya', due: 'Dec 7' },
    { id: 'o5', kind: 'decide', title: 'Telegram_Geneva_contact_export.html', meta: 'From Noah K. · Type A · 1 reason', who: 'noah', due: 'Dec 8' },
    { id: 'o6', kind: 'triage', title: 'Mersin freight batch', meta: '7 files to code', due: 'Dec 9' },
  ],
};
const ROLE_WORK_TABS = {
  investigator: [['all', 'All'], ['folder', 'Folders'], ['justify', 'Justifications'], ['package', 'Packages']],
  ops: [['all', 'All'], ['decide', 'Justifications'], ['triage', 'File Triage'], ['approve', 'Packages']],
  translator: [['all', 'All'], ['lework', 'Translation'], ['leqc', 'QC'], ['lefmt', 'Formatting']],
  tmanager: [['all', 'All'], ['leassign', 'To assign'], ['mywork', 'My work']],
};
const ROLE_WORK_SUB = {
  investigator: 'Folders to review, justifications to write and packages to finish',
  ops: 'Justifications to confirm, Triage batches and package files to approve',
  translator: 'Translation, QC and formatting work assigned to you',
  tmanager: 'Requests waiting for someone to be assigned, and your own language work',
};
function RoleHeroLine({ role, setPage }) {
  const w = ROLE_WORK[role];
  const n = (k) => w.filter((x) => x.kind === k).length;
  const b = (t, page) => <button className="inline-link" onClick={() => setPage(page)}>{t}</button>;
  if (role === 'ops') return <React.Fragment>You have {b(n('decide') + ' justifications', 'review')} to confirm, {b(n('triage') + ' Triage batches', 'review')} open and {b(n('approve') + ' package', 'review')} waiting for file approval.</React.Fragment>;
  return <React.Fragment>You have {b(n('folder') + ' folders', 'explore')} to review, {b(n('justify') + ' justifications', 'review')} to write and {b(n('package') + ' packages', 'review')} in progress.</React.Fragment>;
}
function RoleWork({ role, setPage }) {
  const [tab, setTab] = React.useState('all');
  const live = useLeRoleWork(role, setPage);
  const items = ROLE_WORK[role] || live;
  const inTab = (x, id) => id === 'all' || x.kind === id || (id === 'mywork' && x.kind !== 'leassign');
  const list = items.filter((x) => inTab(x, tab)).slice(0, 8);
  const phase = usePhase(role);   // simulated first load per role (DS-021)
  return (
    <div className="card card-pad">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', marginBottom: 'var(--space-2)', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)' }}><Icon name="check_square" size={17} style={{ color: 'var(--muted-foreground)' }} />
          <div><div className="card-title">My tasks</div>
            <div className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 1 }}>{ROLE_WORK_SUB[role]}</div></div></div>
        <SegControl size="sm" label="Show" value={tab} onChange={setTab}
          options={ROLE_WORK_TABS[role].map(([id, lb]) => [id, lb, null, items.filter((x) => inTab(x, id)).length])} />
      </div>
      <Loading phase={phase} label="Loading your tasks" skeleton={<SkeletonRows rows={Math.max(3, Math.min(list.length, 6))}/>}>
      <div className="lrows" style={{ display: 'flex', flexDirection: 'column' }}>
        {!list.length && <EmptyState size="sm" title="Nothing here right now."/>}
        {list.map((t, i) => {
          const k = WORK_KIND[t.kind];
          return (
            <div key={t.id} className="lrow" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)', padding: 'var(--space-2) var(--space-0-5)', borderTop: i ? '1px solid var(--border)' : '0' }}>
              <span style={{ width: 28, height: 28, borderRadius: 7, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--background)', color: 'var(--secondary-foreground)', border: '1px solid var(--border)' }}><Icon name={k.icon} size={16} /></span>
              <div className="lrow__main" style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
                  <span style={{ fontSize: 'var(--text-sm)', lineHeight: 1.35, fontWeight: 'var(--weight-medium)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</span>
                  {t.returned && <span className="pill pill--sm" style={{background: 'var(--destructive-subtle)', color: 'var(--destructive-hover)', flex: 'none'}}>Returned</span>}
                </div>
                <div className="muted" style={{ fontSize: 'var(--text-xs)', lineHeight: 1.35, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.label ? k.label + ' · ' : ''}{t.meta}</div>
              </div>
              <span className="lrow__trail" style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-medium)', color: t.urgent ? 'var(--destructive)' : 'var(--secondary-foreground)', display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)', flex: 'none' }}><Icon name="clock" size={13} />{t.due}</span>
              <button className="btn btn-secondary lrow__trail" style={{ flex: 'none', minWidth: 76 }} onClick={() => t.onOpen ? t.onOpen() : setPage(k.page)} aria-label={k.action + ' ' + t.title}>{k.action}<Icon name="arrow_right" size={15}/></button>
            </div>);
        })}
      </div>
      </Loading>
    </div>);
}

function MyWork({ openTask, setPage }) {
  const leMine = (typeof useLeTaskCards !== 'undefined' ? useLeTaskCards() : []).filter((t) => t.mine && !t.done)
    .map((t) => ({ id: t.id, file: t.title, col: t.w === 'qc' ? 'review' : 'in_progress', tags: [], priority: t.pri, due: t.due, assignees: ['tyler'], le: t.req, step: t.desc.split(' · ')[0] }));
  const mine = [...leMine, ...TASKS.filter((t) => t.assignees.includes('tyler') || ['T-187', 'T-198', 'T-211', 'T-201'].includes(t.id))].slice(0, 5);
  const tabs = ['Assigned', 'Due Soon', 'Needs Attention'];
  const [tab, setTab] = React.useState('Assigned');
  let list = mine;
  if (tab === 'Due Soon') list = [...mine].sort((a, b) => new Date(a.due) - new Date(b.due));
  if (tab === 'Needs Attention') list = mine.filter((t) => t.priority === 'urgent' || t.priority === 'high' || t.col === 'review');
  return (
    <div className="card card-pad">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)' }}><Icon name="check_square" size={17} style={{ color: 'var(--muted-foreground)' }} /><div><div className="card-title">My tasks</div><div className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 1 }}>Work assigned to you, across workspaces</div></div></div>
        <div style={{ display: 'flex', gap: 'var(--space-1)', background: '#F2F5F9', padding: 'var(--space-1)', borderRadius: 8 }}>
          {tabs.map((t) =>
          <button key={t} onClick={() => setTab(t)} style={{ border: 0, background: tab === t ? '#fff' : 'transparent', color: tab === t ? 'var(--foreground)' : 'var(--muted-foreground)',
            fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', padding: 'var(--space-1-5) var(--space-2-5)', borderRadius: 6, cursor: 'pointer', boxShadow: tab === t ? 'var(--shadow-sm)' : 'none', transition: '.12s' }}>{t}</button>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {list.map((t, i) =>
        <div key={t.id} onClick={() => t.le ? leOpenRequest(t.le, setPage) : openTask(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3-5)', padding: 'var(--space-3) var(--space-1-5)',
          borderTop: i ? '1px solid var(--border)' : '0', cursor: 'pointer', borderRadius: 8, transition: '.12s' }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--background)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS[t.col].color, flex: 'none' }}></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.file}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
                {t.le && <span className="pill pill--sm" style={{background: 'var(--primary-tint)', color: 'var(--primary)'}}>{t.step}</span>}
                {t.tags.slice(0, 2).map((tg) => <Tag key={tg} k={tg} sm />)}
                <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>{t.id}</span>
              </div>
            </div>
            {t.priority && (t.priority === 'urgent' || t.priority === 'high') && <PriorityFlag k={t.priority} />}
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-medium)', color: t.due === 'Jun 4' || t.due === 'Jun 5' ? 'var(--destructive)' : 'var(--secondary-foreground)', display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)' }}>
              <Icon name="clock" size={13} />{t.due}
            </span>
            <AvatarStack ids={t.assignees} size={24} max={2} />
          </div>
        )}
      </div>
      <button className="btn btn-ghost" style={{ marginTop: 'var(--space-2)', width: '100%' }} onClick={() => setPage('tasks')}>Open Tasks board<Icon name="arrow_right" size={14} /></button>
    </div>);

}

// Requests Queue status — toned to 3 states (not-started / in-process / done) + a red exception for rejections
const REQ_STATE = {
  'Submitted': { bg: 'var(--secondary)', fg: 'var(--secondary-foreground)' }, // gray — not started
  'In Review': { bg: 'var(--warning-subtle)', fg: 'var(--warning-foreground)' }, // amber — in process
  'Approved': { bg: 'var(--success-subtle)', fg: 'var(--success)' }, // green — complete
  'Completed': { bg: 'var(--success-subtle)', fg: 'var(--success)' }, // green — complete
  'Rejected': { bg: 'var(--destructive-subtle)', fg: 'var(--destructive)' }, // red — needs attention
  _default: { bg: 'var(--secondary)', fg: 'var(--secondary-foreground)' }
};
function RequestsQueue({ openTask, openCreate }) {
  const [creating, setCreating] = React.useState(false);
  // language requests you created (New request, search results, Transversion) come first, newest on top
  const tr = typeof useTranslations !== 'undefined' ? useTranslations() : [];
  const local = typeof useReqLocal !== 'undefined' ? useReqLocal() : {};
  const notifs = typeof useReqNotifs !== 'undefined' ? useReqNotifs() : [];
  const live = tr.filter((r) => r.from === 'Tyler C.').slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map((r) => ({
    fresh: r.createdAt && Date.now() - r.createdAt < 10 * 60e3, via: String(r.source || '').startsWith('tv:') ? 'Transversion' : null,
    id: r.id, name: r.title, type: (TR_TYPES[r.rtype || 'translation'] || {}).label || 'Language', submitted: r.requested || 'Recently',
    status: (typeof MYREQ_TR !== 'undefined' && MYREQ_TR[r.status]) || 'Submitted', reviewer: null, due: r.due || '—', lang: r.lang }));
  const rows = [...live, ...REQUESTS].slice(0, 6);
  return (
    <div className="card card-pad">
      <SectionHead title="Requests Queue" icon="inbox" sub="Requests you’ve made and where each one stands"
      action={<div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)' }}>
        <button className="btn btn-primary" onClick={() => setCreating(true)}><Icon name="plus" size={14} />New request</button>
        <button className="btn btn-ghost" onClick={() => openMyRequests()}>View all<Icon name="arrow_right" size={14} /></button>
      </div>} />
      <div style={{ overflowX: 'auto', margin: '0 calc(-1 * var(--space-2))' }}>
        <table className="tbl">
          <thead><tr>
            <th>Request</th><th>Type</th><th className="tbl-opt">Submitted</th><th>Status</th><th>Due</th><th><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>
            {rows.map((r) => {
              // D-056: the row opens the request drawer; status comes from the same model as the drawer
              const m = typeof reqModel !== 'undefined' ? reqModel(r.id, tr, local) : null;
              const open = () => window.__openRequest && window.__openRequest(r.id);
              return (
                <tr key={r.id} className="tbl-row--click" onClick={open}>
                  <td style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-semibold)', maxWidth: 240 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)', minWidth: 0 }}>
                      <button className="tbl-link" onClick={(e) => { e.stopPropagation(); open(); }}>{r.name}</button>
                      {r.fresh ? <StatusPill sm m={{ label: 'Just sent', color: 'var(--success-foreground)', tint: 'var(--success-subtle)' }} /> : typeof ReqUpdated !== 'undefined' && <ReqUpdated id={r.id} notifs={notifs} />}</div>
                    <span className="muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-regular)' }}>{r.id}{r.via ? ' · from ' + r.via : ''}</span>
                  </td>
                  <td><span className="attr">{r.type}</span></td>
                  <td className="tbl-opt">{r.submitted}</td>
                  <td>{m ? <ReqStatus m={m} /> : r.status}</td>
                  <td style={{ color: r.due === 'Jun 5' || r.due === 'Jun 6' ? 'var(--destructive-hover)' : 'var(--secondary-foreground)', fontWeight: 'var(--weight-medium)', whiteSpace: 'nowrap' }}>{r.due}</td>
                  <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}><ReqRowMenu m={m} /></td>
                </tr>);

            })}
          </tbody>
        </table>
      </div>
      {creating && <SendToTranslatorModal source={{ key: 'manual:' + Date.now(), kind: 'Document', title: '', caseId: '22-1187' }}
        onClose={() => setCreating(false)} onSent={(r) => { setCreating(false); window.__flash && window.__flash('Request sent · ' + r.id); }} />}
    </div>);

}

function Workload() {
  return (
    <div className="card card-pad">
      <SectionHead title="Team Workload" sub="Current utilization & bottlenecks this week" icon="users" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3-5)' }}>
        {WORKLOAD.map((w) => {
          const p = PEOPLE[w.who];
          const over = w.load >= 90,high = w.load >= 75;
          const c = over ? 'var(--destructive)' : high ? 'var(--brand-gold)' : 'var(--success)';
          return (
            <div key={w.who} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3-5)' }}>
              <Avatar id={w.who} size={28} />
              <div style={{ width: 96, flex: 'none' }}>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name.split(' ')[0]} {p.name.split(' ')[1][0]}.</div>
                <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>{p.role}</div>
              </div>
              <div style={{ flex: 1, height: 8, background: 'var(--secondary)', borderRadius: 5, overflow: 'hidden' }}>
                <div style={{ width: w.load + '%', height: '100%', background: c, borderRadius: 5, transition: 'width .8s cubic-bezier(.2,.8,.3,1)' }}></div>
              </div>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', width: 38, textAlign: 'right', color: over ? 'var(--destructive)' : 'var(--secondary-foreground)' }}>{w.load}%</span>
              {over && <span className="pill" style={{background: 'var(--destructive-subtle)', color: 'var(--destructive-hover)'}}>Bottleneck</span>}
            </div>);

        })}
      </div>
    </div>);

}

function ActionCenter({ setPage }) {
  const agNeed = typeof needsYou !== 'undefined' ? needsYou().length : 0;
  const items = [
  { label: 'Agents need you', count: agNeed, icon: 'cpu', color: 'var(--accent-hover)', tint: 'var(--accent-subtle)', sub: 'Agents paused for your sign-off', tasks: { view: 'board', asg: 'agents' }, agent: true },
  { label: 'File Triage', count: 9, icon: 'ws_triage', color: 'var(--accent-hover)', tint: 'var(--accent-subtle)', sub: 'New items awaiting sorting', tasks: { view: 'board', wf: 'relevance' } },
  { label: 'Clearance', count: 2, icon: 'ws_clearance', color: 'var(--success-foreground)', tint: 'var(--success-subtle)', sub: 'Statements pending your screen', tasks: { view: 'board', wf: 'press' } },
  { label: 'Memos', count: 4, icon: 'ws_memos', color: 'var(--secondary-foreground)', tint: 'var(--secondary)', sub: 'Awaiting your concurrence', go: 'memos', lab: 'auto_memos' }];

  function goItem(it) {if (it.tasks && window.__openTasks) window.__openTasks(it.tasks);else setPage(it.go);}
  const agent = labActive('agent_fleet') ? items.find((i) => i.agent) : null;
  const rest = items.filter((i) => !i.agent);
  return (
    <div className="card card-pad">
      <SectionHead title="Action Center" icon="flame" sub="Items that need a decision from you" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2-5)' }}>
        {agent &&
        <button onClick={() => goItem(agent)} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-3)',
          border: '1px solid #CBDDF5', borderRadius: 10, background: 'linear-gradient(180deg,#F7FAFE,#fff)', cursor: 'pointer', textAlign: 'left', transition: '.15s' }}
        onMouseEnter={(e) => {e.currentTarget.style.borderColor = agent.color;e.currentTarget.style.background = withAlpha(agent.tint,'55');}}
        onMouseLeave={(e) => {e.currentTarget.style.borderColor = '#CBDDF5';e.currentTarget.style.background = 'linear-gradient(180deg,#F7FAFE,#fff)';}}>
            <span style={{ flex: 'none' }}><FleetToken size={36} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)' }}>{agent.label}</div>
            </div>
            <span style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)', letterSpacing: '-.02em' }}>{agent.count}</span>
            <Icon name="chevron_right" size={16} style={{ color: 'var(--ink-4)' }} />
          </button>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2-5)' }}>
          {rest.map((it) =>
          <button key={it.label} onClick={() => goItem(it)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--space-3)', padding: 'var(--space-3-5) var(--space-3-5)',
            border: '1px solid var(--border)', borderRadius: 10, background: '#fff', cursor: 'pointer', textAlign: 'left', transition: '.15s' }}
          onMouseEnter={(e) => {e.currentTarget.style.borderColor = 'var(--border-strong)';e.currentTarget.style.background = 'var(--background)';}}
          onMouseLeave={(e) => {e.currentTarget.style.borderColor = 'var(--border)';e.currentTarget.style.background = '#fff';}}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--background)', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={it.icon} size={18} /></span>
                <span style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)', letterSpacing: '-.02em', lineHeight: 1 }}>{it.count}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)' }}>{it.label}</span>
                {it.lab && <ExpTagIf id={it.lab} />}
              </div>
            </button>
          )}
        </div>
      </div>
    </div>);

}

function ActivityFeed() {
  return (
    <div className="card card-pad">
      <SectionHead title="Team Activity" icon="history" sub="What your team has done recently" />
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', left: 14, top: 6, bottom: 6, width: 2, background: 'var(--border)' }}></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-0-5)' }}>
          {ACTIVITY.map((a, i) => {
            const k = ACT_KIND[a.kind];
            return (
              <div key={i} style={{ display: 'flex', gap: 'var(--space-2-5)', padding: 'var(--space-1-5) 0', position: 'relative' }}>
                <span style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--secondary)', color: 'var(--secondary-foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', zIndex: 1, boxShadow: '0 0 0 3px #fff' }}><Icon name={k.icon} size={15} /></span>
                <div style={{ flex: 1, fontSize: 'var(--text-sm)', lineHeight: 1.5, color: 'var(--secondary-foreground)', paddingTop: 'var(--space-0-5)' }}>
                  <b style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-semibold)' }}>{PEOPLE[a.who].name.split(' ')[0]}</b> {a.verb} <span style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-medium)' }}>{a.what}</span>
                  <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 1 }}>{a.t} ago</div>
                </div>
              </div>);

          })}
        </div>
      </div>
    </div>);

}

function RecentWorkspaces({ setPage }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)' }}>
      {WORKSPACES.filter((w) => wsEnabled(w.id)).map((w) =>
      <div key={w.id} className="card card-hover card-pad" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 'var(--space-3-5)' }} onClick={() => setPage(w.id)}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ width: 40, height: 40, borderRadius: 11, background: w.tint, color: w.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={w.icon} size={20} /></span>
            <Icon name="arrow_right" size={17} style={{ color: 'var(--ink-4)' }} />
          </div>
          <div>
            <div style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)' }}>{w.name}</div>
            <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-0-5)', lineHeight: 1.4 }}>{w.desc}</div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-4)', paddingTop: 'var(--space-0-5)', borderTop: '1px solid var(--border)', marginTop: 'var(--space-0-5)', paddingTop: 'var(--space-3)' }}>
            <div><span style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', color: 'var(--foreground)' }}>{w.active}</span><span className="muted" style={{ fontSize: 'var(--text-xs)', marginLeft: 'var(--space-1-5)' }}>active</span></div>
            <div><span style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', color: w.color }}>{w.today}</span><span className="muted" style={{ fontSize: 'var(--text-xs)', marginLeft: 'var(--space-1-5)' }}>today</span></div>
          </div>
        </div>
      )}
    </div>);

}

Object.assign(window, { Dashboard });