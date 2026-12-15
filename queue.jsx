// ---------- Queue: the one queue layout (D-038) ----------
// Taken from Language Support's queue so every work queue reads the same:
//   toolbar (scope SegControl + filters on the left, search on the right) → light column header → one card per row.
// Rows show just enough to choose what to open: a title cell (icon tile, name, one muted meta line) and a few short columns.
// Each row has one action button and, if needed, a ⋮ menu. Columns with `hide` drop out when the queue is narrower than that width.
//
// <QueueToolbar search={{value, onChange, placeholder, label}}>{<SegControl …/>}{filters}</QueueToolbar>
// <Queue label="Triage files" columns={[{key:'file', label:'File', w:'minmax(0,2.6fr)'},
//          {key:'added', label:'Added', w:'112px', sort:{dir:1, active:true, onToggle, label:'Sort by date added'}, hide:820}]}
//        (sort.dir 1 = ascending; active:false shows a faint chevron for a sortable column that isn't the current sort)
//        rows={rows} rowKey={r=>r.id} cells={r=>({file:<QueueTitle …/>, added:'Dec 8'})}
//        actions={r=><QueueAction onClick={…}>View</QueueAction>} actionsWidth="180px"   (label + → ; primary when it waits on you)
//        below={(r, SubRow)=> expanded && <SubRow cells={{file:'Task 1'}} actions={…}/>}
//        empty={<EmptyState …/>}/>
// Sorting (D-144): every column with value:r=>… sorts from its header. Click once for its natural order (dir0, default 1 =
// A to Z / soonest / lowest), again to reverse. defaultSort={key, dir} sets the starting order. Empty values go last.

const QueueCtx = React.createContext(null);

function useElementWidth(ref){
  const [w,setW] = React.useState(0);
  React.useLayoutEffect(()=>{
    const el = ref.current; if(!el) return;
    setW(el.getBoundingClientRect().width);
    if(typeof ResizeObserver==='undefined') return;
    const ro = new ResizeObserver(es=>{ for(const e of es) setW(e.contentRect.width); });
    ro.observe(el); return ()=>ro.disconnect();
  },[]);
  return w;
}

function QueueToolbar({children, search}){
  return (
    <div className="queue__toolbar">
      {children}
      <div style={{flex:1}}></div>
      {search && (
        <div className="queue__search">
          <Icon name="search" size={15}/>
          <input type="search" aria-label={search.label || search.placeholder} value={search.value} onChange={e=>search.onChange(e.target.value)} placeholder={search.placeholder}/>
        </div>
      )}
    </div>
  );
}

// title cell: optional icon tile, the name as the row's link, one muted meta line
function QueueTitle({lead, title, onOpen, href, after, meta, titleAttr}){
  return (
    <div className="queue__item">
      {lead}
      <div style={{minWidth:0}}>
        <div className="queue__name">
          {onOpen ? <button className="queue__title" onClick={onOpen} title={titleAttr}>{title}</button> : <span className="queue__title" title={titleAttr}>{title}</span>}
          {after}
        </div>
        {meta && <div className="queue__meta">{meta}</div>}
      </div>
    </div>
  );
}
// icon tile for the title cell (file kind, request type)
function QueueTile({icon, color='var(--secondary-foreground)', tint='var(--secondary)', label, size=34}){
  return <span role="img" aria-label={label} title={label} className="queue__tile" style={{width:size,height:size,background:tint,color}}><Icon name={icon} size={Math.round(size*.47)}/></span>;
}

function Queue({label, columns, rows, rowKey, cells, actions, actionsWidth='200px', below, empty, rowClass, defaultSort}){
  const ref = React.useRef(null);
  const [sortSt,setSortSt] = React.useState(defaultSort||null);
  const sc = sortSt && columns.find(c=>c && c.key===sortSt.key && c.value);
  const view = !sc ? rows : rows.map((r,i)=>[r,i]).sort(([a,ia],[b,ib])=>{
    const x = sc.value(a), y = sc.value(b), nx = x==null||x==='', ny = y==null||y==='';
    if(nx||ny) return nx&&ny ? ia-ib : nx ? 1 : -1;
    const c = typeof x==='string' || typeof y==='string' ? String(x).localeCompare(String(y), undefined, {sensitivity:'base', numeric:true}) : x-y;
    return c*sortSt.dir || ia-ib; }).map(p=>p[0]);
  const w = useElementWidth(ref);
  const cols = columns.filter(c=>!c.hide || !w || w>c.hide);
  const tpl = cols.map(c=>c.w||'minmax(0,1fr)').join(' ')+(actions?' '+actionsWidth:'');
  const SubRow = React.useCallback(function QueueSubRow({cells:sc={}, actions:sa, indent=true}){
    return (
      <div className="queue__grid queue__sub" role="row" style={{gridTemplateColumns:tpl}}>
        {cols.map((c,i)=><div key={c.key} role="cell" className={c.className} style={i===0&&indent?{paddingLeft:'var(--space-12)'}:null}>{sc[c.key]}</div>)}
        {actions && <div role="cell" className="queue__actions">{sa}</div>}
      </div>
    );
  },[tpl]);
  return (
    <QueueCtx.Provider value={{tpl, cols}}>
      <div ref={ref} className="queue" role="table" aria-label={label}>
        <div className="queue__grid queue__head" role="row" style={{gridTemplateColumns:tpl}}>
          {cols.map(c=>(
            <div key={c.key} role="columnheader" className={c.className} aria-sort={c.value ? (sortSt && sortSt.key===c.key ? (sortSt.dir>0?'ascending':'descending') : 'none') : c.sort ? (c.sort.active===false?'none':c.sort.dir>0?'ascending':'descending') : undefined}>
              {c.value ? (()=>{ const on = sortSt && sortSt.key===c.key, dir = on ? sortSt.dir : (c.dir0||1);
                  return <button className={'queue__sort'+(on?' is-on':'')} onClick={()=>setSortSt(on ? {key:c.key, dir:-sortSt.dir} : {key:c.key, dir:c.dir0||1})}
                    aria-label={'Sort by '+(typeof c.label==='string'?c.label.toLowerCase():c.key)+(on?', reverse the order':'')}>{c.label}
                    <Icon name="chevron_down" size={13} style={{transform:dir>0?'rotate(180deg)':'none',opacity:on?1:.35}}/></button>; })()
                : c.sort ? <button className="queue__sort" onClick={c.sort.onToggle} aria-label={c.sort.label}>{c.label}<Icon name="chevron_down" size={13} style={{transform:c.sort.dir>0&&c.sort.active!==false?'rotate(180deg)':'none',opacity:c.sort.active===false?.35:1}}/></button> : c.label}
            </div>
          ))}
          {actions && <div role="columnheader"><span className="sr-only">Actions</span></div>}
        </div>
        {rows.length===0 ? empty : (
          <div className="queue__rows" role="rowgroup">
            {view.map(r=>{
              const cs = cells(r);
              return (
                <div key={rowKey(r)} className={'queue__row'+(rowClass?' '+(rowClass(r)||''):'')}>
                  <div className="queue__grid" role="row" style={{gridTemplateColumns:tpl}}>
                    {cols.map(c=><div key={c.key} role="cell" className={c.className} style={c.align?{textAlign:c.align}:null}>{cs[c.key]}</div>)}
                    {actions && <div role="cell" className="queue__actions">{actions(r)}</div>}
                  </div>
                  {below && below(r, SubRow)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </QueueCtx.Provider>
  );
}

// the row's action button: label, then a right arrow (D-041). primary when the row is waiting on you.
// icon: a leading icon in place of the arrow, for actions that aren't navigation (Assign, Claim → icon="user")
function QueueAction({primary, onClick, children, label, icon}){
  return <button className={'btn '+(primary?'btn-primary':'btn-secondary')} onClick={onClick} aria-label={label}>
    {icon && <Icon name={icon} size={15}/>}{children}{!icon && <Icon name="arrow_right" size={15}/>}</button>;
}

// a date with a muted relative line under it (Added, Due)
function QueueDate({at, sub, tone}){
  return (
    <div style={{lineHeight:1.3}}>
      <div style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:tone||'var(--foreground)'}}>{at}</div>
      {sub && <div style={{fontSize:'var(--text-xs)',color:tone||'var(--muted-foreground)'}}>{sub}</div>}
    </div>
  );
}

Object.assign(window,{Queue, QueueAction, QueueToolbar, QueueTitle, QueueTile, QueueDate});
