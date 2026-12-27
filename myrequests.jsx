// myrequests.jsx — every request you've ever made; lives on your profile ("View all" on the dashboard scrolls here)

// older requests, so the history goes back further than the dashboard's recent six
const MYREQ_HISTORY = [
  {id:'R-74', name:'Helios contract — Spanish summary',      type:'Language',  submitted:'May 22', status:'Completed', reviewer:'priya', due:'May 27'},
  {id:'R-71', name:'Meridian board minutes — legal review',   type:'Review',    submitted:'May 18', status:'Completed', reviewer:'aria',  due:'May 24'},
  {id:'R-66', name:'Port Said call — clearance screen',       type:'Clearance', submitted:'May 9',  status:'Approved',  reviewer:'sam',   due:'May 14'},
  {id:'R-63', name:'Selin manifest — package sign-off',       type:'Approval',  submitted:'May 6',  status:'Rejected',  reviewer:'lena',  due:'May 8'},
  {id:'R-58', name:'Odessa customs records — review',         type:'Review',    submitted:'Apr 28', status:'Completed', reviewer:'aria',  due:'May 5'},
  {id:'R-52', name:'Banco Atlántico statements — translation',type:'Language',  submitted:'Apr 17', status:'Completed', reviewer:'priya', due:'Apr 24'},
  {id:'R-47', name:'Witness list — clearance',                type:'Clearance', submitted:'Apr 3',  status:'Approved',  reviewer:'sam',   due:'Apr 9'},
  {id:'R-41', name:'Q1 case summary — final approval',        type:'Approval',  submitted:'Mar 21', status:'Approved',  reviewer:'lena',  due:'Mar 26'},
];
const MYREQ_OPEN = ['Submitted','In Review','New','In progress'];
const MYREQ_TR = {new:'Submitted', in_progress:'In Review', delivered:'Completed'};

function MyRequestsCard({ setPage }) {
  const tr = typeof useTranslations !== 'undefined' ? useTranslations() : [];
  const local = typeof useReqLocal !== 'undefined' ? useReqLocal() : {};
  const notifs = typeof useReqNotifs !== 'undefined' ? useReqNotifs() : [];
  const [q, setQ] = React.useState('');
  const [state, setState] = React.useState('all');
  const [type, setType] = React.useState('All');
  const [creating, setCreating] = React.useState(false);
  const [more, setMore] = React.useState(false);

  // language requests you sent from IMIN, then the general request history
  const live = tr.filter((r) => r.from === 'Tyler C.').map((r) => ({
    id: r.id, name: r.title, type: 'Language', sub: (TR_TYPES[r.rtype || 'translation'] || {}).label + ' · ' + r.lang,
    submitted: r.requested || 'Recently', status: MYREQ_TR[r.status] || 'Submitted', reviewer: null, due: r.due || '—', tr: true,
  }));
  const all = [...live, ...REQUESTS, ...MYREQ_HISTORY];
  const isOpen = (r) => { const m = typeof reqModel !== 'undefined' ? reqModel(r.id, tr, local) : null; return m ? !m.cancelled && !m.delivered : MYREQ_OPEN.includes(r.status); };
  const types = ['All', ...Object.keys(REQ_TYPE)];
  const rows = all
    .filter((r) => state === 'all' || (state === 'open' ? isOpen(r) : !isOpen(r)))
    .filter((r) => type === 'All' || r.type === type)
    .filter((r) => !q.trim() || (r.name + ' ' + r.id + ' ' + r.type).toLowerCase().includes(q.trim().toLowerCase()));
  const openN = all.filter(isOpen).length;

  const LIMIT = 8;
  const shown = more ? rows : rows.slice(0, LIMIT);
  return (
    <React.Fragment>
        <div id="my-requests" className="card" style={{ overflow: 'hidden', scrollMarginTop: 'var(--anchor-top)' }}>
          <div style={{ padding: 'var(--space-5) var(--space-5) var(--space-1)' }}>
            <SectionHead icon="inbox" title="My requests" sub={'Every request you’ve made · ' + openN + ' open of ' + all.length}
              action={<button className="btn btn-primary" onClick={() => setCreating(true)}><Icon name="plus" size={14} />New request</button>} />
          </div>
          {/* toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2-5)', padding: '0 var(--space-3-5) var(--space-3)', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
              <Icon name="search" size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
              <input className="tb-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your requests" aria-label="Search your requests" style={{ height: 34, paddingLeft: 'var(--space-8)' }} />
            </div>
            <SegControl size="sm" label="Status" value={state} onChange={setState}
              options={[['all', 'All', null, all.length], ['open', 'Open', null, openN], ['closed', 'Closed', null, all.length - openN]]} />
            <div style={{ flex: 1 }}></div>
            <label className="muted" htmlFor="mr-type" style={{ fontSize: 'var(--text-sm)' }}>Type</label>
            <select id="mr-type" className="tb-in" value={type} onChange={(e) => setType(e.target.value)} style={{ height: 34, width: 150 }}>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="tbl" style={{ width: '100%' }}>
              <thead><tr><th style={{ paddingLeft: 'var(--space-4)' }}>Request</th><th>Type</th><th>Submitted</th><th>Status</th><th>Due</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {shown.map((r) => {
                  const m = typeof reqModel !== 'undefined' ? reqModel(r.id, tr, local) : null;
                  const open = () => window.__openRequest && window.__openRequest(r.id);
                  return (
                    <tr key={r.id} className="tbl-row--click" onClick={open}>
                      <td style={{ paddingLeft: 'var(--space-4)', maxWidth: 360 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)', minWidth: 0 }}>
                          <button className="tbl-link" onClick={(e) => { e.stopPropagation(); open(); }}>{r.name}</button>
                          {typeof ReqUpdated !== 'undefined' && <ReqUpdated id={r.id} notifs={notifs} />}</div>
                        <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-0-5)' }}>{r.id}{r.sub ? ' · ' + r.sub : ''}</div>
                      </td>
                      <td><span className="attr">{r.type}</span></td>
                      <td>{r.submitted}</td>
                      <td>{m ? <ReqStatus m={m} /> : r.status}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{r.due}</td>
                      <td style={{ textAlign: 'right', paddingRight: 'var(--space-3)' }} onClick={(e) => e.stopPropagation()}><ReqRowMenu m={m} /></td>
                    </tr>);
                })}
              </tbody>
            </table>
            {!rows.length && <EmptyState icon="inbox" title="No requests match">Try another search or filter.</EmptyState>}
          </div>
          {rows.length > LIMIT && <div style={{ borderTop: '1px solid var(--border)', padding: 'var(--space-2)' }}>
            <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => setMore((m) => !m)}>{more ? 'Show fewer' : 'Show all ' + rows.length + ' requests'}<Icon name="chevron_down" size={14} style={{ transform: more ? 'rotate(180deg)' : 'none' }} /></button>
          </div>}
        </div>
      {creating && <SendToTranslatorModal source={{ key: 'manual:' + Date.now(), kind: 'Document', title: '', caseId: '22-1187' }}
        onClose={() => setCreating(false)} onSent={(r) => { setCreating(false); window.__flash && window.__flash('Request sent · ' + r.id); }} />}
    </React.Fragment>);
}
// open your profile at the requests queue
function openMyRequests() {
  window.__setPage && window.__setPage('myprofile');
  setTimeout(() => { const el = document.getElementById('my-requests'); scrollToAnchor(el); }, 120);
}

Object.assign(window, { MyRequestsCard, openMyRequests });
