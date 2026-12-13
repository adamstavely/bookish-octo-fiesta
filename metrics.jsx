// metrics.jsx — analytics page

function MetricsPage(){
  const [range,setRange]=React.useState('30d');
  const perf=[
    {label:'Tasks Completed', value:'248', delta:+18, dir:'up', good:true, accent:'var(--success)', spark:[120,140,135,160,180,200,225,248]},
    {label:'Review Throughput', value:'92', delta:+7, dir:'up', good:true, accent:'var(--accent)', spark:[60,68,72,70,78,84,88,92], unit:'/wk'},
    {label:'Avg Approval Time', value:'1.8', delta:-0.4, dir:'down', good:true, accent:'var(--secondary-foreground)', spark:[3.2,3.0,2.7,2.5,2.2,2.0,1.9,1.8], unit:'days'},
    {label:'Completion Rate', value:'94', delta:+3, dir:'up', good:true, accent:'var(--brand-gold)', spark:[86,88,87,90,91,92,93,94], unit:'%'},
  ];
  return (
    <div className="rise">
      <div style={{position:'relative',overflow:'hidden',borderBottom:'1px solid var(--border)',background:'rgba(255,255,255,.4)'}}>
        <HeroPattern opacity={0.7}/>
        <div className="page" style={{position:'relative',zIndex:1,paddingTop:'var(--space-8)',paddingBottom:'var(--space-6)'}}>
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:'var(--space-5)',flexWrap:'wrap'}}>
            <div>
              <p className="sec" style={{fontSize:'var(--text-base)',margin:0}}>Performance & productivity across the agency</p>
            </div>
            <div style={{display:'flex',gap:'var(--space-2-5)',alignItems:'center'}}>
              <button className="btn btn-secondary"><Icon name="users" size={14}/>All Teams<Icon name="chevron_down" size={13}/></button>
              <button className="btn btn-secondary"><Icon name="layers" size={14}/>All Workspaces<Icon name="chevron_down" size={13}/></button>
              <SegControl label="Range" value={range} onChange={setRange} options={['7d','30d','90d'].map(r=>[r,r])}/>
              <button className="btn btn-secondary"><Icon name="download" size={14}/>Export</button>
            </div>
          </div>
        </div>
      </div>

      <div className="page" style={{paddingTop:'var(--space-6)'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--space-4)'}}>
          {perf.map(p=>(
            <div key={p.label} className="card card-pad" style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <span style={{fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:'var(--secondary-foreground)'}}>{p.label}</span>
                <span style={{width:8,height:8,borderRadius:3,background:p.accent}}></span>
              </div>
              <div style={{display:'flex',alignItems:'baseline',gap:'var(--space-2)'}}>
                <span style={{fontSize:'var(--text-2xl)',fontWeight:'var(--weight-semibold)',letterSpacing:'-.03em',color:'var(--foreground)'}}>{p.value}{p.unit&&<span style={{fontSize:'var(--text-base)',fontWeight:'var(--weight-semibold)',color:'var(--muted-foreground)',marginLeft:'var(--space-0-5)'}}>{p.unit}</span>}</span>
                <TrendBadge delta={p.delta} dir={p.dir} good={p.good}/>
              </div>
              <Sparkline data={p.spark} color={p.accent} w={210} h={32}/>
            </div>
          ))}
        </div>

        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.5fr) minmax(0,1fr)',gap:'var(--space-5)',marginTop:'var(--space-5)',alignItems:'start'}}>
          <div className="card card-pad">
            <SectionHead title="Completion Trends" sub="Tasks completed vs. created · last 8 weeks" icon="trend_up"
              action={<div style={{display:'flex',gap:'var(--space-3-5)'}}>
                <Legend c="var(--accent)" l="Completed"/><Legend c="var(--muted-foreground)" l="Created"/>
              </div>}/>
            <AreaChart series={[[18,22,26,24,30,34,36,38],[24,26,25,30,32,33,35,34]]} color={['var(--accent)','var(--border-strong)']}
              labels={['W16','W17','W18','W19','W20','W21','W22','W23']} h={236}/>
          </div>
          <div className="card card-pad">
            <SectionHead title="SLA Performance" sub="On-time delivery" icon="clock"/>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-6)',padding:'var(--space-2) 0'}}>
              <Donut value={94} label="94%" sub="on time" color="var(--success)" size={132}/>
              <div style={{flex:1,display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
                {[['Met SLA','var(--success)',94],['At risk','var(--brand-gold)',4],['Breached','var(--destructive)',2]].map(([l,c,v])=>(
                  <div key={l}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'var(--text-sm)',marginBottom:'var(--space-1)'}}>
                      <span style={{color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)'}}>{l}</span><span style={{fontWeight:'var(--weight-semibold)',color:'var(--foreground)'}}>{v}%</span>
                    </div>
                    <div style={{height:6,background:'var(--secondary)',borderRadius:4,overflow:'hidden'}}><div style={{width:v+'%',height:'100%',background:c,borderRadius:4}}></div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1.3fr)',gap:'var(--space-5)',marginTop:'var(--space-5)',alignItems:'start'}}>
          <div className="card card-pad">
            <SectionHead title="Request Volume" sub="By type · this month" icon="inbox"/>
            <BarChart data={[24,18,31,12]} labels={['Language','Review','Approval','Clearance']}
              color={['var(--success)','var(--accent)','var(--secondary-foreground)','var(--brand-gold)']} h={210}/>
          </div>
          <div className="card card-pad">
            <SectionHead title="Team Utilization" sub="Capacity used this week" icon="users"/>
            <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)',marginTop:'var(--space-0-5)'}}>
              {WORKLOAD.map(w=>{
                const p=PEOPLE[w.who]; const over=w.load>=90,high=w.load>=75;
                const c=over?'var(--destructive)':high?'var(--brand-gold)':'var(--success)';
                return (
                  <div key={w.who} style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
                    <Avatar id={w.who} size={26}/>
                    <span style={{width:120,fontSize:'var(--text-sm)',fontWeight:'var(--weight-medium)',color:'var(--foreground)'}}>{p.name}</span>
                    <div style={{flex:1,height:8,background:'var(--secondary)',borderRadius:5,overflow:'hidden'}}>
                      <div style={{width:w.load+'%',height:'100%',background:c,borderRadius:5,transition:'width .8s'}}></div>
                    </div>
                    <span style={{width:38,textAlign:'right',fontSize:'var(--text-sm)',fontWeight:'var(--weight-semibold)',color:over?'var(--destructive)':'var(--secondary-foreground)'}}>{w.load}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
function Legend({c,l}){
  return <span style={{display:'flex',alignItems:'center',gap:'var(--space-1-5)',fontSize:'var(--text-xs)',color:'var(--secondary-foreground)',fontWeight:'var(--weight-medium)'}}><span style={{width:9,height:9,borderRadius:3,background:c}}></span>{l}</span>;
}

Object.assign(window, { MetricsPage });
