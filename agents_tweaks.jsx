// agents_tweaks.jsx — Tweaks panel for the agent-integration prototype

const AGENT_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "framing": "codename",
  "glyph": "diamond",
  "flat": false,
  "convergence": "separate",
  "titleFont": "inter",
  "latency": "0.8s"
}/*EDITMODE-END*/;

const TITLE_FONTS = [
  {id:'inter',     label:'Inter (default)',               stack:"var(--font-sans)"},
  {id:'bricolage', label:'Bricolage Grotesque',           stack:"'Bricolage Grotesque','Inter',system-ui,sans-serif"},
  {id:'jakarta',   label:'Plus Jakarta Sans',             stack:"'Plus Jakarta Sans','Inter',system-ui,sans-serif"},
  {id:'serif',     label:'Source Serif 4',                stack:"'Source Serif 4',Georgia,serif"},
];
function applyTitleFont(id){
  const f = TITLE_FONTS.find(x=>x.id===id) || TITLE_FONTS[0];
  document.documentElement.style.setProperty('--font-display', f.stack);
}

const LATENCY_MS = {'off':0, '0.8s':800, '2.5s':2500};
function AgentTweaks({ t, setTweak }){
  React.useEffect(()=>{ applyTitleFont(t.titleFont); }, [t.titleFont]);
  React.useEffect(()=>{ window.__simLatency = LATENCY_MS[t.latency || '0.8s']; }, [t.latency]);
  return (
    <TweaksPanel>
      <TweakSection label="Agent model — how agents are framed"/>
      <TweakSelect label="Framing" value={t.framing}
        options={[
          {value:'codename', label:'Codename + role  (CASSIUS · Privilege)'},
          {value:'role',     label:'Role only  (Privilege Sentinel)'},
          {value:'named',    label:'Named teammate  (CASSIUS)'},
          {value:'task',     label:'Task-attached  (an agent = a way to do work)'},
        ]}
        onChange={(v)=>setTweak('framing', v)}/>

      <TweakSection label="Typography — title font"/>
      <TweakSelect label="Title font (preview only — Inter is the standard)" value={t.titleFont || 'inter'}
        options={TITLE_FONTS.map(f=>({value:f.id, label:f.label}))}
        onChange={(v)=>setTweak('titleFont', v)}/>

      <TweakSection label="Loading — simulated network delay"/>
      <TweakRadio label="Load time (skeletons show after 300ms)" value={t.latency || '0.8s'}
        options={['off','0.8s','2.5s']}
        onChange={(v)=>setTweak('latency', v)}/>

      <TweakSection label="AI answers — show the error state"/>
      <TweakButton label="Make the next map fail" onClick={()=>{ window.__failNextMap=true; window.__flash&&window.__flash('The next Explorer map will fail once'); }}/>
      <TweakButton label="Make the next answer fail" onClick={()=>{ window.__failNextAnswer=true; window.__flash&&window.__flash('The next AI answer will fail once'); }}/>

      <TweakSection label="Agent glyph"/>
      <TweakRadio label="Token shape" value={t.glyph}
        options={['diamond','square','mono']}
        onChange={(v)=>setTweak('glyph', v)}/>
      <TweakToggle label="Filled tokens" value={t.flat}
        onChange={(v)=>setTweak('flat', v)}/>
    </TweaksPanel>
  );
}

Object.assign(window, { AGENT_TWEAK_DEFAULTS, AgentTweaks, TITLE_FONTS, applyTitleFont });
