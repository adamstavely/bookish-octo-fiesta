// docs_reader.jsx — D-121: the design system, style guide and decisions log in one modal (avatar menu).
// Reads the project's own markdown files and renders them with a small reader (headings, lists, tables, code, quotes).

function dsInline(t){
  // escape, then code, bold, italic, links
  let h = String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const codes = []; h = h.replace(/`([^`]+)`/g, (_,c)=>{ codes.push(c); return '\u0000'+(codes.length-1)+'\u0000'; });
  h = h.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,'$1<em>$2</em>')
       .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  return h.replace(/\u0000(\d+)\u0000/g, (_,i)=>'<code>'+codes[+i]+'</code>');
}
const dsSlug = t=>String(t).toLowerCase().replace(/<[^>]+>/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// markdown → HTML, plus the list of headings for the contents
function dsMarkdown(src){
  const lines = String(src||'').replace(/\r/g,'').split('\n'); const out = []; const toc = [];
  let i = 0;
  const para = [];
  const flush = ()=>{ if(para.length){ out.push('<p>'+dsInline(para.join(' '))+'</p>'); para.length = 0; } };
  while(i < lines.length){
    const l = lines[i];
    if(/^```/.test(l)){ flush(); const buf=[]; i++; while(i<lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++;
      out.push('<pre><code>'+buf.join('\n').replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code></pre>'); continue; }
    const hm = l.match(/^(#{1,4})\s+(.*)$/);
    if(hm){ flush(); const n=hm[1].length, txt=hm[2].trim(), id=dsSlug(txt); if(n<=3) toc.push({n, txt:txt.replace(/[`*]/g,''), id});
      out.push('<h'+n+' id="'+id+'">'+dsInline(txt)+'</h'+n+'>'); i++; continue; }
    if(/^\s*([-*_])\1\1+\s*$/.test(l)){ flush(); out.push('<hr/>'); i++; continue; }
    if(/^\s*\|/.test(l) && i+1<lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i+1])){ flush();
      const cells = r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
      const head = cells(l); i += 2; const rows=[]; while(i<lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push('<div class="ds-tablewrap"><table><thead><tr>'+head.map(c=>'<th>'+dsInline(c)+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(r=>'<tr>'+r.map(c=>'<td>'+dsInline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'); continue; }
    if(/^\s*>/.test(l)){ flush(); const buf=[]; while(i<lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/,''));
      out.push('<blockquote>'+dsMarkdown(buf.join('\n')).html+'</blockquote>'); continue; }
    if(/^\s*([-*+]|\d+\.)\s+/.test(l)){ flush(); const ordered=/^\s*\d+\./.test(l); const items=[];
      while(i<lines.length && (/^\s*([-*+]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))){
        if(/^\s*([-*+]|\d+\.)\s+/.test(lines[i]) && !/^\s{4,}/.test(lines[i])) items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/,''));
        else items[items.length-1] += ' '+lines[i].trim();
        i++; }
      out.push('<'+(ordered?'ol':'ul')+'>'+items.map(t=>'<li>'+dsInline(t)+'</li>').join('')+'</'+(ordered?'ol':'ul')+'>'); continue; }
    if(!l.trim()){ flush(); i++; continue; }
    para.push(l.trim()); i++;
  }
  flush();
  return {html:out.join('\n'), toc};
}
function useDocFile(path){
  const [st,setSt] = React.useState({phase:'loading', text:''});
  React.useEffect(()=>{ let live=true;
    fetch(path, {cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error(r.status); return r.text(); })
      .then(t=>live && setSt({phase:'ready', text:t})).catch(()=>live && setSt({phase:'error', text:''}));
    return ()=>{ live=false; }; },[path]);
  return st;
}
// D-165: DESIGN_SYSTEM.md is an index; the reader loads every file it links (CLAUDE.md, then design-system/…) in order, as one document
function useDocBundle(indexPath){
  const [st,setSt] = React.useState({phase:'loading', text:''});
  React.useEffect(()=>{ let live=true;
    const get = p=>fetch(p, {cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error(p+' '+r.status); return r.text(); });
    get(indexPath).then(idx=>{
      const paths = [...idx.matchAll(/\]\(((?:design-system\/)?[\w./-]+\.md)\)/g)].map(m=>m[1]);
      return Promise.all(paths.map(get)); })
      .then(parts=>live && setSt({phase:'ready', text:parts.join('\n\n')}))
      .catch(()=>live && setSt({phase:'error', text:''}));
    return ()=>{ live=false; }; },[indexPath]);
  return st;
}
function DsRules(){
  const f = useDocBundle('DESIGN_SYSTEM.md');
  const [q,setQ] = React.useState('');
  const body = React.useRef(null);
  const doc = React.useMemo(()=>dsMarkdown(f.text),[f.text]);
  const toc = doc.toc.filter(h=>h.n>=2 && (!q.trim() || h.txt.toLowerCase().includes(q.trim().toLowerCase())));
  // search: jump to the first heading or paragraph containing the words
  function find(e){ e.preventDefault(); const w=q.trim().toLowerCase(); if(!w || !body.current) return;
    const el=[...body.current.querySelectorAll('h1,h2,h3,h4,p,li,td,blockquote')].find(n=>n.textContent.toLowerCase().includes(w));
    if(el){ el.scrollIntoView({block:'start', behavior:'smooth'}); el.classList.add('ds-hit'); setTimeout(()=>el.classList.remove('ds-hit'),1800); } }
  if(f.phase==='loading') return <div style={{padding:'var(--space-8)'}}><SkeletonText lines={10}/></div>;
  if(f.phase==='error') return <div style={{padding:'var(--space-8)'}}><EmptyState icon="alert" title="Couldn’t open the design system">A design system file didn’t load. Try again, or read it in the repo.</EmptyState></div>;
  return (
    <div className="ds-reader">
      <nav className="ds-toc" aria-label="Design system contents">
        <form onSubmit={find} className="queue__search" style={{margin:'0 0 var(--space-3)'}}>
          <Icon name="search" size={15}/><input type="search" aria-label="Search the design system" placeholder="Search rules" value={q} onChange={e=>setQ(e.target.value)}/>
        </form>
        <ul>{toc.map(h=><li key={h.id} className={'ds-toc__l'+h.n}><a href={'#'+h.id} onClick={e=>{ e.preventDefault(); const el=body.current && body.current.querySelector('#'+CSS.escape(h.id)); el && el.scrollIntoView({block:'start', behavior:'smooth'}); }}>{h.txt}</a></li>)}</ul>
      </nav>
      <article ref={body} className="ds-doc" dangerouslySetInnerHTML={{__html:doc.html}}/>
    </div>
  );
}
function DsDecisions(){
  const f = useDocFile('ds-audit/DECISIONS.md');
  const [q,setQ] = React.useState('');
  const entries = React.useMemo(()=>{
    const parts = String(f.text).split(/\n(?=###\s+D-\d+)/).filter(p=>/^###\s+D-\d+/.test(p.trim()));
    return parts.map(p=>{ const m=p.trim().match(/^###\s+(D-\d+)\s*[—-]?\s*(.*)/); return {id:m[1], title:m[2], body:p.trim().split('\n').slice(1).join('\n')}; })
      .sort((a,b)=>parseInt(b.id.slice(2))-parseInt(a.id.slice(2)));
  },[f.text]);
  const w = q.trim().toLowerCase();
  const shown = entries.filter(e=>!w || (e.id+' '+e.title+' '+e.body).toLowerCase().includes(w));
  if(f.phase==='loading') return <div style={{padding:'var(--space-8)'}}><SkeletonText lines={10}/></div>;
  if(f.phase==='error') return <div style={{padding:'var(--space-8)'}}><EmptyState icon="alert" title="Couldn’t open the decisions log">ds-audit/DECISIONS.md didn’t load.</EmptyState></div>;
  return (
    <div className="ds-decisions">
      <QueueToolbar search={{value:q, onChange:setQ, placeholder:'Search by number or keyword', label:'Search decisions'}}>
        <span className="muted" style={{fontSize:'var(--text-sm)'}}>{shown.length} of {entries.length} decisions, newest first</span>
      </QueueToolbar>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {shown.map(e=>(
          <details key={e.id} className="card ds-dec" open={shown.length<=3}>
            <summary><span className="ds-dec__id">{e.id}</span><span className="ds-dec__title" dangerouslySetInnerHTML={{__html:dsInline(e.title)}}/></summary>
            <div className="ds-doc ds-doc--compact" dangerouslySetInnerHTML={{__html:dsMarkdown(e.body).html}}/>
          </details>))}
        {!shown.length && <EmptyState icon="search" title="No decisions match">Try a decision number like D-118, or another word.</EmptyState>}
      </div>
    </div>
  );
}
function DesignDocsModal({onClose, initial='rules'}){
  const [tab,setTab] = React.useState(initial);
  const subs = {rules:'The written rules: tokens, components and how they behave. Source: CLAUDE.md and design-system/.',
    guide:'Live examples of the components as they ship.'};
  return (
    <Dialog onClose={onClose} size="full" label="IMIN design system and style guide">
      {/* D-122: title and close on one row, the tabs on their own full-width row beneath, so they always have room (and fold if needed) */}
      <div style={{flex:'none',borderBottom:'1px solid var(--border)'}}>
        <div style={{display:'flex',alignItems:'flex-start',gap:'var(--space-3)',padding:'var(--space-3) var(--space-4) 0'}}>
          <Icon name="book" size={18} style={{color:'var(--muted-foreground)',flex:'none',marginTop:'var(--space-0-5)'}}/>
          <span style={{display:'flex',flexDirection:'column',minWidth:0,flex:1}}>
            <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)'}}>Design system & style guide</span>
            <span className="muted" style={{fontSize:'var(--text-xs)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>The rules and the live examples, side by side</span>
          </span>
          <button onClick={onClose} className="btn btn-ghost btn-icon" title="Close" aria-label="Close" autoFocus style={{flex:'none',marginTop:'calc(-1 * var(--space-1))'}}><Icon name="x" size={20}/></button>
        </div>
        <div className="seg-host" style={{padding:'0 var(--space-4)'}}>
          <SegControl variant="underline" tabs label="Design system sections" value={tab} onChange={setTab}
            options={[['rules','Design system','book'],['guide','Style guide','grid']]}/>
        </div>
      </div>
      <div style={{flex:1,minHeight:0,overflow:'auto',background:tab==='guide'?'#fff':'var(--background)'}}>
        {tab==='rules' && <DsRules/>}
        {tab==='guide' && <iframe src="style-guide.html" title="IMIN style guide" style={{width:'1px',minWidth:'100%',height:'100%',border:0,display:'block'}}></iframe>}
      </div>
    </Dialog>
  );
}
Object.assign(window, { DesignDocsModal, dsMarkdown });
