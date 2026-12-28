// preferences.jsx — Preferences page (avatar menu → Preferences)
// One page, four sections, a left menu that follows your scroll and jumps to a section on click.
// Saved to localStorage as you change things; some apply to the whole app straight away (density, text size, motion, links, focus, contrast).

const PREF_KEY = 'imin_prefs_v1';
const PREF_DEFAULTS = {
  // general
  theme: 'light', density: 'comfortable', startPage: 'dashboard', sort: 'newest', dateFmt: 'mdy', clock: '12',
  tz: 'auto', openFiles: 'panel', confirmDestructive: true, rememberFilters: true, autosave: true,
  // page
  dashRole: 'investigator', tasksView: 'board', tasksScope: 'mine', exploreOpens: 'start', exploreLayout: 'grid', resultsPerPage: '50',
  viewerVersion: 'original', fullWidth: false, detailsOpen: true, detailsTab: 'meta', leFilter: 'unassigned', triageNext: true, showSummaries: true,
  // notifications
  chInApp: true, chEmail: true, chDesktop: false, sound: false, digest: 'daily', quiet: false, quietFrom: '19:00', quietTo: '07:00',
  ev: { assigned: [true, true], mention: [true, true], req_assigned: [true, false], req_delivered: [true, true], req_due: [true, true], req_hold: [true, true], justification: [true, true], package: [true, true], due: [true, false], agent: [true, false] },
  // accessibility
  textSize: '100', motion: 'system', underline: false, focus: false, contrast: false, shortcuts: true, announce: true, tipDelay: 'normal',
};
function prefsLoad() { try { const s = JSON.parse(localStorage.getItem(PREF_KEY) || 'null'); if (s) return { ...PREF_DEFAULTS, ...s, ev: { ...PREF_DEFAULTS.ev, ...(s.ev || {}) } }; } catch (e) {} return { ...PREF_DEFAULTS }; }
function prefsApply(p) {
  // D-159: 'Use full width' makes the wide (overview) pages fluid; narrow pages stay narrow
  try { document.documentElement.dataset.fullwidth = (p && p.fullWidth) ? '1' : '0'; } catch (e) {}
  const b = document.documentElement;
  b.classList.toggle('pref-compact', p.density === 'compact');
  b.classList.toggle('pref-underline', !!p.underline);
  b.classList.toggle('pref-focus', !!p.focus);
  b.classList.toggle('pref-contrast', !!p.contrast);
  b.classList.toggle('pref-motion-off', p.motion === 'reduce');
  document.body && (document.body.style.zoom = p.textSize === '100' ? '' : (+p.textSize / 100));
}
// change a preference from anywhere else in the app (D-173)
function prefSave(patch) { const n = { ...prefsLoad(), ...patch }; try { localStorage.setItem(PREF_KEY, JSON.stringify(n)); } catch (e) {} window.IMIN_PREFS = n; prefsApply(n); }
window.prefSave = prefSave;
window.IMIN_PREFS = prefsLoad();
prefsApply(window.IMIN_PREFS);

const PREF_SECTIONS = [
  { id: 'general', label: 'General', icon: 'sliders', sub: 'Look, density and how IMIN behaves everywhere' },
  { id: 'pages', label: 'Page preferences', icon: 'layout', sub: 'What each page opens to by default' },
  { id: 'notifications', label: 'Notifications', icon: 'bell', sub: 'What you hear about, and where' },
  { id: 'a11y', label: 'Accessibility', icon: 'eye', sub: 'Text, motion, focus and keyboard' },
];
const PREF_EVENTS = [
  ['assigned', 'Assigned to me', 'Tasks, requests and reviews given to you'],
  ['mention', 'Mentions and comments', 'Someone @mentions you or replies to your comment'],
  // your requests (D-064): one switch per kind of update
  ['req_assigned', 'Request picked up', 'Someone on the language team starts work on a request you made'],
  ['req_delivered', 'Request delivered', 'Your translation is ready to review'],
  ['req_due', 'Due date or priority changed', 'The language team moves your due date or priority'],
  ['req_hold', 'Request on hold, cancelled or stopped', 'Includes the reason, and when it starts again'],
  ['justification', 'Justifications', 'Yours are confirmed or returned, or one waits for your decision'],
  ['package', 'Packages', 'Files in a package need approval, or a package is released'],
  ['due', 'Due soon', 'Reminders 24 hours before something is due'],
  ['agent', 'Agent runs', 'An agent you started finishes or needs input'],
];

function PrefRow({ label, desc, htmlFor, children, soon }) {
  return (
    <div className="pref-row">
      <div style={{ minWidth: 0 }}>
        {htmlFor ? <label htmlFor={htmlFor} className="pref-row__label">{label}</label> : <div className="pref-row__label">{label}</div>}
        {soon && <span className="pill pill--sm" style={{marginLeft: 'var(--space-2)', background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--muted-foreground)'}}>Coming soon</span>}
        {desc && <div className="pref-row__desc">{desc}</div>}
      </div>
      <div className="pref-row__ctl">{children}</div>
    </div>);
}
function PrefSection({ s, children }) {
  return (
    <section id={'pref-' + s.id} aria-labelledby={'pref-h-' + s.id} className="card" style={{ scrollMarginTop: 'var(--anchor-top)', overflow: 'hidden' }}>
      <div style={{ padding: 'var(--space-5) var(--space-6) var(--space-3-5)', borderBottom: '1px solid var(--border)' }}>
        <h2 id={'pref-h-' + s.id} tabIndex={-1} style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', letterSpacing: '-.01em', margin: 0, outline: 'none' }}>{s.label}</h2>
        <div className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-0-5)' }}>{s.sub}</div>
      </div>
      <div style={{ padding: '0 var(--space-6) var(--space-2)' }}>{children}</div>
    </section>);
}
function Sub({ t }) { return <div className="eyebrow" style={{ padding: 'var(--space-5) 0 var(--space-0-5)' }}>{t}</div>; }
function PrefSelect({ id, value, onChange, options }) {
  return <select id={id} className="tb-in" value={value} onChange={(e) => onChange(e.target.value)} style={{ height: 34, minWidth: 190 }}>
    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
}
function PrefSwitch({ on, onChange, label }) {
  return <LabToggle on={!!on} onChange={onChange} aria-label={label} />;
}

function PreferencesPage({ setPage }) {
  const [p, setP] = React.useState(prefsLoad);
  const [active, setActive] = React.useState('general');
  const [saved, setSaved] = React.useState(false);
  const clicking = React.useRef(0);
  const savedT = React.useRef(null);

  function set(patch) {
    setP((cur) => {
      const n = { ...cur, ...patch };
      try { localStorage.setItem(PREF_KEY, JSON.stringify(n)); } catch (e) {}
      window.IMIN_PREFS = n; prefsApply(n);
      return n;
    });
    setSaved(true); clearTimeout(savedT.current); savedT.current = setTimeout(() => setSaved(false), 1600);
  }
  const setEv = (k, i, v) => set({ ev: { ...p.ev, [k]: p.ev[k].map((x, j) => j === i ? v : x) } });
  function reset() {
    try { localStorage.removeItem(PREF_KEY); } catch (e) {}
    const d = { ...PREF_DEFAULTS }; setP(d); window.IMIN_PREFS = d; prefsApply(d);
    window.__flash && window.__flash('Preferences reset to defaults');
  }

  // the menu follows your scroll
  React.useEffect(() => {
    const els = PREF_SECTIONS.map((s) => document.getElementById('pref-' + s.id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      if (Date.now() < clicking.current) return;
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis.length) setActive(vis[0].target.id.replace('pref-', ''));
    }, { rootMargin: '-130px 0px -55% 0px' });
    els.forEach((el) => io.observe(el));
    const bottom = () => { if (Date.now() >= clicking.current && window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) setActive(PREF_SECTIONS[PREF_SECTIONS.length - 1].id); };
    window.addEventListener('scroll', bottom, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', bottom); };
  }, []);
  function go(id) {
    setActive(id); clicking.current = Date.now() + 900;
    const el = document.getElementById('pref-' + id);
    scrollToAnchor(el, p.motion !== 'reduce');
    const h = el && el.querySelector('h2'); h && h.focus({ preventScroll: true });
  }

  const S = PREF_SECTIONS.reduce((o, s) => (o[s.id] = s, o), {});

  return (
    <div className="rise">
      <div className="page" style={{ paddingTop: 'var(--space-6)', display: 'grid', gridTemplateColumns: '220px minmax(0,1fr)', gap: 'var(--space-8)', alignItems: 'start' }}>
        {/* left menu */}
        <nav aria-label="Preference sections" style={{ position: 'sticky', top: 'var(--anchor-top)' }}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-0-5)' }}>
            {PREF_SECTIONS.map((s) => {
              const on = active === s.id;
              return (
                <li key={s.id}>
                  <a href={'#pref-' + s.id} aria-current={on ? 'true' : undefined} onClick={(e) => { e.preventDefault(); go(s.id); }} className={'pref-nav' + (on ? ' pref-nav--on' : '')}>
                    <Icon name={s.icon} size={16} />{s.label}
                  </a>
                </li>);
            })}
          </ul>
          <div style={{ borderTop: '1px solid var(--border)', marginTop: 'var(--space-3-5)', paddingTop: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div aria-live="polite" className="muted" style={{ fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)', minHeight: 18 }}>
              {saved ? <React.Fragment><Icon name="check_circle" size={14} style={{ color: 'var(--success-foreground)' }} />Saved</React.Fragment> : 'Changes save automatically'}
            </div>
            <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', paddingLeft: 'var(--space-1-5)' }} onClick={reset}><Icon name="undo" size={14} />Reset to defaults</button>
          </div>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', minWidth: 0, paddingBottom: '30vh' }}>
          {/* ---------- GENERAL ---------- */}
          <PrefSection s={S.general}>
            <Sub t="Appearance" />
            <PrefRow label="Theme" desc="Light is the only theme for now.">
              <SegControl overflow={false} size="sm" label="Theme" value={p.theme} onChange={(v) => v === 'light' ? set({ theme: v }) : window.__flash && window.__flash('Dark and system themes are coming soon')}
                options={[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'Match system', 'desktop']]} />
            </PrefRow>
            <PrefRow label="Density" desc="Compact fits more rows on screen in tables and lists.">
              <SegControl overflow={false} size="sm" label="Density" value={p.density} onChange={(v) => set({ density: v })} options={[['comfortable', 'Comfortable'], ['compact', 'Compact']]} />
            </PrefRow>
            <Sub t="Behavior" />
            <PrefRow label="Start page" desc="Where IMIN opens when you sign in." htmlFor="pf-start">
              <PrefSelect id="pf-start" value={p.startPage} onChange={(v) => set({ startPage: v })}
                options={[['dashboard', 'Dashboard'], ['tasks', 'Tasks'], ['explore', 'Explorer'], ['review', 'File Triage'], ['le2', 'Language Support']]} />
            </PrefRow>
            <PrefRow label="Default sort order" desc="How lists and queues are sorted until you change it." htmlFor="pf-sort">
              <PrefSelect id="pf-sort" value={p.sort} onChange={(v) => set({ sort: v })}
                options={[['newest', 'Newest first'], ['oldest', 'Oldest first'], ['due', 'Due date (soonest first)'], ['priority', 'Priority (highest first)'], ['name', 'Name (A to Z)']]} />
            </PrefRow>
            <PrefRow label="Open files in" desc="A side panel keeps your list in view.">
              <SegControl overflow={false} size="sm" label="Open files in" value={p.openFiles} onChange={(v) => set({ openFiles: v })} options={[['panel', 'Side panel'], ['page', 'Full page']]} />
            </PrefRow>
            <PrefRow label="Use full width" desc="Dashboards and lists use the whole screen. Forms stay readable.">
              <PrefSwitch on={!!p.fullWidth} onChange={(v) => set({ fullWidth: v })} label="Use full width" />
            </PrefRow>
            <PrefRow label="Remember filters" desc="Keep the filters you set on each page between visits.">
              <PrefSwitch on={p.rememberFilters} onChange={(v) => set({ rememberFilters: v })} label="Remember filters" />
            </PrefRow>
            <PrefRow label="Ask before destructive actions" desc="Confirm before removing Valuable, cancelling requests or deleting items.">
              <PrefSwitch on={p.confirmDestructive} onChange={(v) => set({ confirmDestructive: v })} label="Ask before destructive actions" />
            </PrefRow>
            <PrefRow label="Save drafts automatically" desc="Justifications, notes and comments save as you type.">
              <PrefSwitch on={p.autosave} onChange={(v) => set({ autosave: v })} label="Save drafts automatically" />
            </PrefRow>
            <Sub t="Date and time" />
            <PrefRow label="Date format" htmlFor="pf-date">
              <PrefSelect id="pf-date" value={p.dateFmt} onChange={(v) => set({ dateFmt: v })} options={[['mdy', 'Dec 4, 2026'], ['dmy', '4 Dec 2026'], ['iso', '2026-12-04']]} />
            </PrefRow>
            <PrefRow label="Time format">
              <SegControl overflow={false} size="sm" label="Time format" value={p.clock} onChange={(v) => set({ clock: v })} options={[['12', '2:30 PM'], ['24', '14:30']]} />
            </PrefRow>
            <PrefRow label="Time zone" desc="Due dates and times are shown in this zone." htmlFor="pf-tz">
              <PrefSelect id="pf-tz" value={p.tz} onChange={(v) => set({ tz: v })}
                options={[['auto', 'Automatic (Eastern Time)'], ['UTC', 'UTC'], ['ET', 'Eastern Time'], ['CT', 'Central Time'], ['PT', 'Pacific Time'], ['CET', 'Central European Time']]} />
            </PrefRow>
          </PrefSection>

          {/* ---------- PAGES ---------- */}
          <PrefSection s={S.pages}>
            <Sub t="Dashboard" />
            <PrefRow label="Default dashboard" desc="Which role’s dashboard you see first." htmlFor="pf-dash">
              <PrefSelect id="pf-dash" value={p.dashRole} onChange={(v) => set({ dashRole: v })} options={(typeof DASH_ROLES !== 'undefined' ? DASH_ROLES : []).map((r) => [r.id, r.label])} />
            </PrefRow>
            <Sub t="Tasks" />
            <PrefRow label="Default view">
              <SegControl overflow={false} size="sm" label="Tasks default view" value={p.tasksView} onChange={(v) => set({ tasksView: v })} options={[['board', 'Board', 'columns'], ['list', 'List', 'list'], ['calendar', 'Calendar', 'calendar']]} />
            </PrefRow>
            <PrefRow label="Show">
              <SegControl overflow={false} size="sm" label="Tasks scope" value={p.tasksScope} onChange={(v) => set({ tasksScope: v })} options={[['mine', 'Only mine'], ['teams', 'My teams']]} />
            </PrefRow>
            <Sub t="Explorer and search" />
            <PrefRow label="Explorer opens on" desc="When you choose Explore in the top bar. A search, a name or an alert still goes straight to it.">
              <SegControl overflow={false} size="sm" label="Explorer opens on" value={p.exploreOpens} onChange={(v) => set({ exploreOpens: v })} options={[['start', 'Start page', 'home'], ['data', 'Data', 'database'], ['graph', 'Graph', 'graph-outline'], ['map', 'Map', 'map']]} />
            </PrefRow>
            <PrefRow label="Folder layout">
              <SegControl overflow={false} size="sm" label="Folder layout" value={p.exploreLayout} onChange={(v) => set({ exploreLayout: v })} options={[['grid', 'Grid', 'grid'], ['list', 'List', 'list']]} />
            </PrefRow>
            <PrefRow label="Results per page" htmlFor="pf-rpp">
              <PrefSelect id="pf-rpp" value={p.resultsPerPage} onChange={(v) => set({ resultsPerPage: v })} options={[['25', '25'], ['50', '50'], ['100', '100']]} />
            </PrefRow>
            <PrefRow label="Show AI file summaries" desc="Pin VESTA’s summary above a document when you open it.">
              <PrefSwitch on={p.showSummaries} onChange={(v) => set({ showSummaries: v })} label="Show AI file summaries" />
            </PrefRow>
            <Sub t="File viewer" />
            <PrefRow label="Open documents on" desc="For foreign-language files with translations.">
              <SegControl overflow={false} size="sm" label="Default version" value={p.viewerVersion} onChange={(v) => set({ viewerVersion: v })} options={[['original', 'Original'], ['machine', 'Machine'], ['human', 'Human']]} />
            </PrefRow>
            <PrefRow label="Details panel open" desc="Show the metadata panel beside the file when it opens.">
              <PrefSwitch on={p.detailsOpen} onChange={(v) => set({ detailsOpen: v })} label="Details panel open" />
            </PrefRow>
            <PrefRow label="Details panel starts on" htmlFor="pf-tab">
              <PrefSelect id="pf-tab" value={p.detailsTab} onChange={(v) => set({ detailsTab: v })} options={[['meta', 'Metadata'], ['comments', 'Comments'], ['history', 'History']]} />
            </PrefRow>
            <Sub t="Triage and Language Support" />
            <PrefRow label="After coding a file" desc="Go straight to the next file that hasn’t been reviewed.">
              <PrefSwitch on={p.triageNext} onChange={(v) => set({ triageNext: v })} label="Go to next unreviewed file" />
            </PrefRow>
            <PrefRow label="Language queue opens on">
              <SegControl overflow={false} size="sm" label="Language queue filter" value={p.leFilter} onChange={(v) => set({ leFilter: v })} options={[['unassigned', 'Unassigned'], ['progress', 'In progress'], ['all', 'All']]} />
            </PrefRow>
          </PrefSection>

          {/* ---------- NOTIFICATIONS ---------- */}
          <PrefSection s={S.notifications}>
            <Sub t="Where" />
            <PrefRow label="In the app" desc="The bell in the top bar.">
              <PrefSwitch on={p.chInApp} onChange={(v) => set({ chInApp: v })} label="In-app notifications" />
            </PrefRow>
            <PrefRow label="Email" desc="tyler.chen@imin.team">
              <PrefSwitch on={p.chEmail} onChange={(v) => set({ chEmail: v })} label="Email notifications" />
            </PrefRow>
            <PrefRow label="Desktop alerts" desc="Your browser asks for permission the first time.">
              <PrefSwitch on={p.chDesktop} onChange={(v) => set({ chDesktop: v })} label="Desktop alerts" />
            </PrefRow>
            <PrefRow label="Play a sound">
              <PrefSwitch on={p.sound} onChange={(v) => set({ sound: v })} label="Play a sound" />
            </PrefRow>
            <Sub t="What" />
            <div style={{ overflowX: 'auto', margin: 'var(--space-1) 0 var(--space-1-5)' }}>
              <table className="tbl" style={{ width: '100%' }}>
                <thead><tr><th style={{ paddingLeft: 0 }}>Event</th><th style={{ width: 90, textAlign: 'center' }}>In the app</th><th style={{ width: 90, textAlign: 'center' }}>Email</th></tr></thead>
                <tbody>
                  {PREF_EVENTS.map(([k, l, d]) => (
                    <tr key={k}>
                      <td style={{ paddingLeft: 0 }}><div style={{ color: 'var(--foreground)', fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-base)' }}>{l}</div><div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 1 }}>{d}</div></td>
                      {[0, 1].map((i) => {
                        const ch = i === 0 ? p.chInApp : p.chEmail;
                        return (
                          <td key={i} style={{ textAlign: 'center' }}>
                            <input type="checkbox" checked={!!p.ev[k][i] && ch} disabled={!ch} onChange={(e) => setEv(k, i, e.target.checked)}
                              aria-label={l + ' — ' + (i ? 'email' : 'in the app')} style={{ width: 17, height: 17, accentColor: 'var(--accent)', cursor: ch ? 'pointer' : 'not-allowed' }} />
                          </td>);
                      })}
                    </tr>))}
                </tbody>
              </table>
            </div>
            <Sub t="When" />
            <PrefRow label="Email summary" desc="A roundup of what you missed, instead of one email each time.">
              <SegControl overflow={false} size="sm" label="Email summary" value={p.digest} onChange={(v) => set({ digest: v })} options={[['off', 'Off'], ['daily', 'Daily'], ['weekly', 'Weekly']]} />
            </PrefRow>
            <PrefRow label="Quiet hours" desc="Pause desktop alerts and sounds. Flash-priority items still come through.">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                {p.quiet && <React.Fragment>
                  <input type="time" className="tb-in" value={p.quietFrom} onChange={(e) => set({ quietFrom: e.target.value })} aria-label="Quiet hours start" style={{ height: 34, width: 116 }} />
                  <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>to</span>
                  <input type="time" className="tb-in" value={p.quietTo} onChange={(e) => set({ quietTo: e.target.value })} aria-label="Quiet hours end" style={{ height: 34, width: 116 }} />
                </React.Fragment>}
                <PrefSwitch on={p.quiet} onChange={(v) => set({ quiet: v })} label="Quiet hours" />
              </div>
            </PrefRow>
          </PrefSection>

          {/* ---------- ACCESSIBILITY ---------- */}
          <PrefSection s={S.a11y}>
            <Sub t="Reading" />
            <PrefRow label="Text size" desc="Scales text and controls across the whole app.">
              <SegControl overflow={false} size="sm" label="Text size" value={p.textSize} onChange={(v) => set({ textSize: v })} options={[['100', 'Default'], ['112', 'Large'], ['125', 'Larger']]} />
            </PrefRow>
            <PrefRow label="Increase contrast" desc="Darker secondary text and stronger borders.">
              <PrefSwitch on={p.contrast} onChange={(v) => set({ contrast: v })} label="Increase contrast" />
            </PrefRow>
            <PrefRow label="Underline links" desc="Make links stand out without relying on colour.">
              <PrefSwitch on={p.underline} onChange={(v) => set({ underline: v })} label="Underline links" />
            </PrefRow>
            <Sub t="Motion" />
            <PrefRow label="Reduce motion" desc="Turn off animations and smooth scrolling.">
              <SegControl overflow={false} size="sm" label="Reduce motion" value={p.motion} onChange={(v) => set({ motion: v })} options={[['system', 'Match system'], ['reduce', 'On'], ['full', 'Off']]} />
            </PrefRow>
            <Sub t="Keyboard and focus" />
            <PrefRow label="Always show focus" desc="A thick, high-visibility outline on whatever has keyboard focus.">
              <PrefSwitch on={p.focus} onChange={(v) => set({ focus: v })} label="Always show focus" />
            </PrefRow>
            <PrefRow label="Single-key shortcuts" desc="Shortcuts like J / K to move through a queue. Turn off if you use speech input.">
              <PrefSwitch on={p.shortcuts} onChange={(v) => set({ shortcuts: v })} label="Single-key shortcuts" />
            </PrefRow>
            <PrefRow label="Tooltip delay" desc="How long to wait before a tooltip appears on hover.">
              <SegControl overflow={false} size="sm" label="Tooltip delay" value={p.tipDelay} onChange={(v) => set({ tipDelay: v })} options={[['short', 'Short'], ['normal', 'Normal'], ['long', 'Long']]} />
            </PrefRow>
            <Sub t="Screen readers" />
            <PrefRow label="Announce live updates" desc="Read out new assignments, saves and status changes as they happen.">
              <PrefSwitch on={p.announce} onChange={(v) => set({ announce: v })} label="Announce live updates" />
            </PrefRow>
          </PrefSection>
        </div>
      </div>
    </div>);
}

Object.assign(window, { PreferencesPage, prefsLoad, prefsApply });
