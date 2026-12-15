// donovan.jsx — Ask Donovan: a page-aware assistant docked on the right, under the nav (like Chrome's Copilot panel).
// It stays open across pages; when the page changes it notes the new context, swaps its suggestions,
// and answers with what is on the current page.

// What Donovan "sees" on each page: suggested prompts + answers keyed by keywords.
const DONOVAN_KB = {
  dashboard: {
    sugg: ['What needs my attention today?', 'Summarize my overdue items', 'What changed in the files I’m watching?'],
    qa: [
      [/attention|today|focus|priorit/, 'From your dashboard: 4 tasks are due today and 2 reviews are waiting for your sign-off. In Files watching, the MSJ press release has 2 high-risk findings in Clearance — I’d start there.'],
      [/overdue|late|behind/, 'Metrics shows 7 overdue items, up 3 this week. Most are in the Requests queue — two document productions and a deposition-prep request past their due dates.'],
      [/watch|changed|files/, 'Of the files you’re watching: the GVA eGate capture moved to second-level review (2h ago), the MSJ press release picked up 2 high-risk findings (5h ago), and the E-115 USB image is still being imaged at the lab.'],
    ],
    summary: 'your dashboard — tasks, files you’re watching, the requests queue and team activity',
  },
  le2: {
    sugg: ['Who should take the Arabic call?', 'What’s new in the queue?', 'Who has capacity this week?'],
    qa: [
      [/arabic|port said|who should|best|assign/, 'Amira H. is the best match for the Port Said call: native Arabic and she still has room this week. Yusuf R. also knows Arabic but is on leave until Monday.'],
      [/new|since|changed/, 'Two requests landed in the last few hours: the Arabic Port Said call (flash, due in about 2 hours) and the French Lyon wire email (priority). Both still need a linguist.'],
      [/capacity|available|free|team/, 'Lucía F. and Hannah W. have the most room. Dmitri S. is near capacity, and Yusuf R. is on leave. Open View team for the full picture.'],
    ],
    summary: 'the Language Support queue',
  },
  translatorDash: {
    sugg: ['Which request is due first?', 'What does flash priority mean?', 'Summarize what’s in my queue'],
    qa: [
      [/due|first|next|urgent/, 'The Arabic voice note (TR-1042) is flash priority and due today at 14:00 — do that first. The Russian ledger page (TR-1039) is in progress and due tomorrow 09:00.'],
      [/flash|priority/, 'Flash means the investigator needs it within 4 hours. Priority is 24 hours, Routine is 72 hours.'],
      [/summar|queue|what/, 'Your queue has 1 new request (Arabic voice note, flash), 1 in progress (Russian ledger page) and 1 delivered (Spanish SMS). Requests sent by investigators appear here as they come in.'],
    ],
    summary: 'your translation queue',
  },
  explore: {
    sugg: ['What did my subscriptions find today?', 'Which recent search had the most files?', 'Turn my “finance” search into a subscription'],
    qa: [
      [/subscri|new|found/, 'Your 3 subscribed searches have new files: John’s Emails 2024, Finance PDFs Q4 and Unreviewed Contracts. Open one from the Subscribed column to see what’s new.'],
      [/recent|most|largest/, '“finance” has the most results of your recent searches — 312 files, run 12 minutes ago. The contracts question returned 89.'],
    ],
    summary: 'Content Explorer — your recent, saved and subscribed searches',
  },
  search: {
    sugg: ['Summarize these results', 'Which of these are emails?', 'What’s new since I last ran this?'],
    qa: [
      [/summar|overview/, 'These results cluster into three groups: finance reports and budget PDFs, email threads with the finance team, and a handful of spreadsheets. Filter by type on the left to narrow it down.'],
      [/email/, 'Filter Type → Email on the left. About a third of these results are emails, mostly from Q3 and Q4.'],
    ],
    summary: 'search results',
  },
  entity: {
    sugg: ['Summarize this subject’s recent activity', 'Which intercepts still need translating?', 'Who is this subject connected to?'],
    qa: [
      [/translat|language|foreign/, 'Two intercepts on this subject are in another language: a French SMS from the +41 burner (09 JUN 06:12) and a Turkish voice note from Y. Demir (07 JUN 23:18). Open the Comms tab and use “Send to translator” on each.'],
      [/activit|recent|summar/, 'Recent activity: an inbound SMS from a Swiss burner on 09 JUN, a voice note from Y. Demir on 07 JUN, and travel through Geneva earlier in the month. Two intercepts are still untranslated.'],
      [/connect|network|associate|who/, 'The Network tab shows the strongest links: Y. Demir (SBJ-3372-D) through the voice notes, and the Swiss burner number through repeated SMS contact.'],
    ],
    summary: 'this subject’s profile',
  },
  searchFile: {
    sugg: ['Summarize this file', 'Is this file valuable to the case?', 'What else is related to this file?'],
    qa: [
      [/summar/, 'This file is part of the Q3–Q4 finance set. It references the $142,500 invoice (INV-2024-0891) and an arbitration clause in Section 4.2.'],
      [/valuable|relevan|keep/, 'Likely valuable: it ties the $142,500 payment to the vendor contract. Use the thumbs-up to mark it Valuable, or flag it to come back to.'],
      [/related|similar|else/, 'Related: the “RE: Q3 Close — final numbers” email and the Helios services contract both reference the same payment. Try the “Invoices over $100k” pattern on the Overview tab.'],
      [/translat/, 'If it’s in another language, switch to Machine for a quick translation, or send it to a translator from the Human tab for a reviewed version.'],
    ],
    summary: 'this file',
  },
  device: { sugg: ['What’s been extracted from this device?', 'Any foreign-language messages here?'], qa: [], summary: 'this device' },
  topic:  { sugg: ['Summarize this topic', 'What’s the newest file in this topic?'], qa: [], summary: 'this topic' },
  tasks: {
    sugg: ['What’s due this week?', 'Which tasks are blocked?', 'Who has the most open tasks?'],
    qa: [
      [/due|week|today/, '4 tasks are due today and 9 more this week. The privilege-log approval and the MSJ press release clearance are the most urgent.'],
      [/block|stuck/, 'Two tasks are blocked: the Helios Holdings wire review is waiting on a subpoena, and the USB image analysis is waiting on the lab.'],
    ],
    summary: 'the Tasks board',
  },
  clearance: {
    sugg: ['Summarize the open findings', 'Which statements are ready to clear?', 'What does Rule 3.6 flag here?'],
    qa: [
      [/finding|summar|open|risk/, 'The MSJ press release has 5 open findings, 2 high-risk: a privilege reference in ¶3 and a Rule 3.6 trial-publicity line. The other 3 are wording suggestions.'],
      [/ready|clear/, 'None of the statements in the queue are ready yet — each has at least one unresolved finding.'],
      [/3\.6|publicity/, 'Rule 3.6 limits statements a lawyer knows are likely to prejudice a proceeding. Here it flags a line characterising the other side’s evidence.'],
    ],
    summary: 'the Clearance queue',
  },
  review: {
    sugg: ['Summarize this document', 'How many hot documents are left?', 'What should I code this as?'],
    qa: [
      [/hot|left|remain|progress/, 'VANT-PROD-002 is 62% coded — 2,981 of 4,820 documents. 41 hot documents are queued for your second-level review.'],
      [/code|relevan|type/, 'Based on what’s on screen, this reads as relevant (Type A): it discusses the separation terms directly. Check the privilege call before you code it.'],
    ],
    summary: 'the Review queue',
  },
  labs: {
    sugg: ['What’s in Labs?', 'Which features are turned on?'],
    qa: [[/what|in labs|features/, 'Labs lets you opt in to features before release. The AI & Agents group holds the agent fleet, delegation, live watch, AI Mode search, AI overviews and AI file summaries — all off by default.']],
    summary: 'Labs',
  },
  'ai-search': { sugg: ['What will AI Search do?'], qa: [[/what|ai search/, 'AI Search will let you ask questions across every file in plain language and get an answer with sources. Until it ships, ask me about whatever page you’re on.']], summary: 'the AI Search preview' },
};
const DONOVAN_GENERIC = { sugg: ['What’s on this page?', 'What should I do next here?'], qa: [], summary: 'this page' };

function donovanKB(ctx){
  if(ctx.page==='dashboard' && ctx.role==='translator') return DONOVAN_KB.translatorDash;
  if(ctx.page==='search' && ctx.focus) return {...DONOVAN_KB.searchFile, summary:'“'+ctx.focus+'”'};
  return DONOVAN_KB[ctx.page] || DONOVAN_GENERIC;
}
function donovanAnswer(ctx, text){
  const q = text.toLowerCase(), kb = donovanKB(ctx);
  for(const [re, a] of kb.qa){ if(re.test(q)) return a; }
  if(/this page|what.?s (on|here)|next/.test(q)) return 'You’re on '+kb.summary+'. '+(kb.sugg.length?'You could ask me: “'+kb.sugg[0]+'”':'');
  const plain = (typeof aiReplyPlain==='function') ? aiReplyPlain(text).txt : '';
  return plain || 'I can help with what’s on '+kb.summary+'.';
}

// D-067: on the package viewer, Donovan reads the package's files and shows Chat · Drafting · History
function useDonovanPkg(){
  const [p,setP] = React.useState(()=>window.__donovanPkg||null);
  React.useEffect(()=>{ const h=()=>setP(window.__donovanPkg||null); window.addEventListener('donovan:pkg',h); return ()=>window.removeEventListener('donovan:pkg',h); },[]);
  return p;
}
function DonovanPanel({ctx, width, setWidth, onClose}){
  const pkg = useDonovanPkg();
  const [msgs,setMsgs] = React.useState(()=>[
    {who:'ai', txt:'Hi Tyler — I’m Donovan. I can see the page you’re on, so ask me about anything here.'},
    {who:'ctx', label:ctx.label},
  ]);
  const [draft,setDraft] = React.useState('');
  const [typing,setTyping] = React.useState(false);
  const listRef = React.useRef(null);
  const kb = donovanKB(ctx);

  // page changed → note the new context in the conversation
  React.useEffect(()=>{
    setMsgs(m=>{ const last=[...m].reverse().find(x=>x.who==='ctx'); return last && last.label===ctx.label ? m : [...m, {who:'ctx', label:ctx.label}]; });
  },[ctx.label]);
  React.useEffect(()=>{ const el=listRef.current; if(el) el.scrollTop=el.scrollHeight; },[msgs, typing]);

  function ask(text){
    const t=(text||'').trim(); if(!t) return;
    setMsgs(m=>[...m,{who:'me',txt:t}]); setDraft(''); setTyping(true);
    setTimeout(()=>{ setTyping(false); setMsgs(m=>[...m,{who:'ai',txt:donovanAnswer(ctx,t)}]); }, 650);
  }
  // suggestions show until the user asks something in the current context
  const lastCtx = msgs.map(m=>m.who).lastIndexOf('ctx');
  const askedHere = msgs.slice(lastCtx+1).some(m=>m.who==='me');

  // drag / keyboard resize on the left edge
  function startDrag(e){
    e.preventDefault();
    const x0=e.clientX, w0=width;
    const move=ev=>setWidth(Math.max(320,Math.min(640,w0+(x0-ev.clientX))));
    const up=()=>{ window.removeEventListener('mousemove',move); window.removeEventListener('mouseup',up); document.body.style.cursor=''; document.body.style.userSelect=''; };
    window.addEventListener('mousemove',move); window.addEventListener('mouseup',up);
    document.body.style.cursor='col-resize'; document.body.style.userSelect='none';
  }
  function keyResize(e){
    if(e.key==='ArrowLeft'){ e.preventDefault(); setWidth(w=>Math.min(640,w+16)); }
    if(e.key==='ArrowRight'){ e.preventDefault(); setWidth(w=>Math.max(320,w-16)); }
  }

  return (
    <aside aria-label="Ask Donovan" style={{position:'sticky',top:'var(--app-top)',height:'calc(100vh - var(--app-top))',width,flex:'none',
      background:'#fff',borderLeft:'1px solid var(--border)',display:'flex',flexDirection:'column',zIndex:50}}>
      <div role="separator" aria-orientation="vertical" aria-label="Resize Ask Donovan panel (Enter resets)" aria-valuenow={width} aria-valuemin={320} aria-valuemax={640}
        tabIndex={0} onMouseDown={startDrag} onKeyDown={e=>{ if(e.key==='Enter'){ e.preventDefault(); setWidth(400); } else keyResize(e); }} onDoubleClick={()=>setWidth(400)}
        className="pane-rz pane-rz--left" title="Drag to resize · double-click to reset"><span className="pane-rz__line" aria-hidden="true"></span><span className="pane-rz__grip" aria-hidden="true"></span></div>

      <div style={{display:'flex',alignItems:'center',gap:'var(--space-2-5)',padding:'var(--space-3) var(--space-3-5)',borderBottom:'1px solid var(--border)'}}>
        <FleetToken size={24}/>
        <span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.01em',flex:1}}>Ask Donovan</span>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close Ask Donovan" title="Close"><Icon name="x" size={17}/></button>
      </div>

      {pkg && typeof PkDonovan!=='undefined' ? <PkDonovan pkgId={pkg.id}/> : <React.Fragment>
      <div style={{padding:'var(--space-2-5) var(--space-3-5) 0'}}>
        <div title="Donovan can see this page" style={{display:'inline-flex',alignItems:'center',gap:'var(--space-1-5)',maxWidth:'100%',height:26,padding:'0 var(--space-2-5)',borderRadius:13,
          background:'var(--secondary)',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)'}}>
          <Icon name="eye" size={13} style={{flex:'none'}}/>
          <span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>Looking at: <b style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{ctx.label}</b></span>
        </div>
      </div>

      <div ref={listRef} role="log" aria-live="polite" style={{flex:1,overflowY:'auto',padding:'var(--space-3) var(--space-3-5)',display:'flex',flexDirection:'column',gap:'var(--space-2-5)'}}>
        {msgs.map((m,i)=> m.who==='ctx' ? (
          <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-2)',fontSize:'var(--text-xs)',color:'var(--muted-foreground)',margin:'var(--space-1) 0'}}>
            <span style={{flex:1,height:1,background:'var(--border)'}}></span>
            <span style={{whiteSpace:'nowrap'}}>Now looking at {m.label}</span>
            <span style={{flex:1,height:1,background:'var(--border)'}}></span>
          </div>
        ) : (
          <div key={i} style={{alignSelf:m.who==='me'?'flex-end':'flex-start',maxWidth:'88%',padding:'var(--space-2-5) var(--space-3)',borderRadius:12,fontSize:'var(--text-sm)',lineHeight:1.5,whiteSpace:'pre-wrap',
            background:m.who==='me'?'var(--primary)':'var(--background)',color:m.who==='me'?'#fff':'var(--foreground)',
            border:m.who==='me'?0:'1px solid var(--border)',borderBottomRightRadius:m.who==='me'?4:12,borderBottomLeftRadius:m.who==='me'?12:4}}>{m.txt}</div>
        ))}
        {typing && <div role="status" className="muted" style={{fontSize:'var(--text-xs)',padding:'var(--space-0-5) var(--space-1)',display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Spinner size={12}/>Donovan is thinking…</div>}
        {!askedHere && !typing && (
          <div style={{display:'flex',flexDirection:'column',gap:'var(--space-1-5)',marginTop:'var(--space-0-5)'}}>
            <span className="muted" style={{fontSize:'var(--text-xs)',fontWeight:'var(--weight-semibold)'}}>Suggested for this page</span>
            {kb.sugg.map(s=>(
              <button key={s} onClick={()=>ask(s)}
                style={{textAlign:'left',padding:'var(--space-2) var(--space-3)',borderRadius:9,border:'1px solid var(--border)',background:'#fff',cursor:'pointer',fontFamily:'inherit',fontSize:'var(--text-sm)',color:'var(--link)',fontWeight:'var(--weight-medium)'}}
                onMouseEnter={e=>e.currentTarget.style.borderColor='var(--border-strong)'} onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={e=>{e.preventDefault(); ask(draft);}} style={{padding:'var(--space-3)',borderTop:'1px solid var(--border)',display:'flex',gap:'var(--space-2)',alignItems:'flex-end'}}>
        <label htmlFor="donovan-input" className="sr-only" style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)'}}>Message Donovan</label>
        <textarea id="donovan-input" value={draft} onChange={e=>setDraft(e.target.value)} rows={1} placeholder="Ask about this page…"
          onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); ask(draft); } }}
          style={{flex:1,resize:'none',minHeight:38,maxHeight:120,borderRadius:10,border:'1px solid var(--border-strong)',padding:'var(--space-2-5) var(--space-3)',fontSize:'var(--text-base)',fontFamily:'inherit',lineHeight:1.4}}/>
        <button type="submit" className="btn btn-primary btn-icon" aria-label="Send" disabled={!draft.trim()} style={{height:38,width:38}}><Icon name="send" size={16}/></button>
      </form>
      </React.Fragment>}
    </aside>
  );
}

// nav-bar button (left of the avatar)
// responsive: in the top bar the label hides below 1280px and it becomes an icon button (D-027)
function AskDonovanButton({open, onClick, responsive}){
  return (
    <button onClick={onClick} aria-pressed={open} aria-label="Ask Donovan" title="Ask Donovan about this page" className={'ask-donovan'+(open?' ask-donovan--open':'')+(responsive?' ask-donovan--resp':'')}
>
      <FleetToken size={22}/><span className="ask-donovan__label">Ask Donovan</span>
    </button>
  );
}

// placeholder until the Google-style AI Search page is designed
function AiSearchSoon({setPage}){
  return (
    <div className="page rise" style={{paddingTop:'var(--space-16)',display:'flex',justifyContent:'center'}}>
      <div style={{maxWidth:620,width:'100%',textAlign:'center'}}>
        <span className="pill" style={{background:'var(--accent-subtle)',color:'var(--accent-hover)'}}>Coming soon</span>
        <h2 style={{fontSize:'var(--text-2xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',margin:'var(--space-3-5) 0 var(--space-2)'}}>AI Search</h2>
        <p className="sec" style={{fontSize:'var(--text-md)',lineHeight:1.6,margin:'0 auto',maxWidth:520}}>Ask a question across every file in plain language and get a written answer with its sources — in the style of Google’s AI search.</p>
        <div aria-hidden="true" style={{margin:'var(--space-8) auto 0',display:'flex',alignItems:'center',gap:'var(--space-2-5)',height:52,padding:'0 var(--space-5)',borderRadius:26,maxWidth:560,
          border:'1.5px solid transparent',background:'linear-gradient(#fff,#fff) padding-box, linear-gradient(135deg,var(--accent),var(--purple),#E0648F,var(--brand-gold)) border-box',boxShadow:'var(--shadow)',color:'var(--muted-foreground)',fontSize:'var(--text-base)'}}>
          <Icon name="sparkle" size={18} style={{color:'var(--purple)'}}/>Which contracts changed after the last compliance audit?
        </div>
        <div style={{display:'flex',gap:'var(--space-2-5)',justifyContent:'center',marginTop:'var(--space-8)'}}>
          <button className="btn btn-primary" onClick={()=>window.__toggleDonovan&&window.__toggleDonovan(true)}><Icon name="sparkle" size={15}/><FleetToken size={18}/>Ask Donovan about a page</button>
          <button className="btn btn-secondary" onClick={()=>setPage('dashboard')}><Icon name="chevron_left" size={15}/>Back to dashboard</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { DonovanPanel, AskDonovanButton, AiSearchSoon, donovanAnswer });
