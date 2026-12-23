import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowRight, Check, Circle, Command, Menu, Network, Play, Sparkles, X } from 'lucide-react';

type View = 'World' | 'Network' | 'History';
const jobs = [
 ['World initialization','Executed successfully','00:00:04','done'],
 ['Civilization update','Executed successfully','00:00:11','done'],
 ['Economic simulation','Processing current cycle','NOW','active'],
 ['Network validation','Awaiting previous task','—','queued'],
 ['Historical event processing','Awaiting previous task','—','queued']
] as const;
const programs = [
`class WorldEngine:
    def advance(self, world: World, ticks: int = 1):
        for _ in range(ticks):
            agents = world.active_agents()
            signals = self.network.collect(agents)
            decisions = self.cognition.evaluate(signals)

            for agent, decision in decisions:
                agent.apply(decision)

            world.economy.clear()
            world.ecology.rebalance()
            world.history.record(world.snapshot())

        return world.state`,
`def resolve_civilization(civilization, world):
    needs = civilization.population.needs()
    resources = world.economy.available()
    policy = civilization.governance.policy

    allocation = policy.distribute(
        needs=needs,
        resources=resources,
    )
    civilization.population.apply(allocation)
    civilization.reputation.recalculate()

    return civilization.metrics()`,
`def validate_network(network, world):
    graph = network.topology.snapshot()
    isolated = graph.find_isolated_nodes()
    unstable = graph.find_unstable_routes()

    for node in isolated:
        network.repair_connection(node)

    for route in unstable:
        network.recalculate_route(route)

    world.network_status = network.health()
    return world.network_status`
];
const features = [
 {n:'01',tag:'DETERMINISTIC FOUNDATIONS',title:'A world governed by rules.',body:'Define the conditions of existence. EON keeps them consistent as every system, agent and environment changes over time.',kind:'rules'},
 {n:'02',tag:'AUTONOMOUS SYSTEMS',title:'Intelligence that acts independently.',body:'Agents observe their surroundings, form objectives and act independently. Their choices become part of the world they inhabit.',kind:'agents'},
 {n:'03',tag:'CONNECTED INFRASTRUCTURE',title:'Infrastructure, within the world.',body:'Networks, markets and institutions are not props. They are connected systems with dependencies, constraints and consequences.',kind:'network'},
 {n:'04',tag:'CONTINUOUS HISTORY',title:'A history that persists.',body:'Every meaningful event leaves a trace. The past remains available to shape decisions in the present.',kind:'history'},
 {n:'05',tag:'TEMPORAL SIMULATION',title:'Time is a variable.',body:'Advance a world one tick at a time or let it run. Observe how small decisions compound into unexpected outcomes.',kind:'time'}
];
function token(line:string){return line.split(/(\b(?:class|def|for|in|return|if|else|range|True|False|None|self|and|or)\b|\b(?:World|Agent|Civilization)\b|\b\d+\b)/g).map((w,i)=>{const c=/^(class|def|for|in|return|if|else|range|True|False|None|self|and|or)$/.test(w)?'kw':/^(World|Agent|Civilization)$/.test(w)?'type':/^\d+$/.test(w)?'num':'';return <span className={c} key={i}>{w}</span>})}
function WorldView({view,tick}:{view:View;tick:number}){
 if(view==='Network')return <div className="network-view"><svg viewBox="0 0 520 290" role="img" aria-label="Illustrative network topology"><g>{Array.from({length:13},(_,i)=><line key={i} x1={260+Math.cos(i*.48)*180} y1={145+Math.sin(i*.48)*105} x2={260+Math.cos((i+4)*.48)*180} y2={145+Math.sin((i+4)*.48)*105}/>)}</g>{Array.from({length:13},(_,i)=><circle key={i} cx={260+Math.cos(i*.48)*180} cy={145+Math.sin(i*.48)*105} r={i%3===0?7:4} className={i%4===0?'node active':'node'}/>)}<circle cx="260" cy="145" r="22" className="core"/></svg><small>NETWORK TOPOLOGY <span>13 NODES · 21 EDGES</span></small></div>;
 if(view==='History')return <div className="history-view">{[['00:00:04','First settlement established'],['00:00:11','Trade route connected'],['00:00:18','Resource policy revised'],['00:00:25','Regional alliance formed']].map((e,i)=><div key={e[0]}><i className={i===3?'current':''}/><time>{e[0]}</time><b>{e[1]}</b></div>)}</div>;
 return <div className="planet-view"><div className="planet-glow"/><div className="planet"><i/><b/><em/></div><div className="orbit o1"/><div className="orbit o2"/><label className="pin p1"><b>A</b> Arden</label><label className="pin p2"><b>V</b> Veyra</label><label className="pin p3"><b>N</b> Norvale</label><small className="coords">41° 08′ N / 18° 42′ E</small><small className="tick">WORLD TICK <b>{String(2480+tick).padStart(5,'0')}</b></small></div>;
}
function FeatureArt({kind}:{kind:string}){
 if(kind==='rules')return <div className="art-rules"><div/><span>RULESET 01</span><b>CONSISTENT</b><small>GRAVITY · ENERGY · MATTER</small></div>;
 if(kind==='agents')return <div className="art-agents">{['01','02','03','04','05'].map((v,i)=><i key={v} className={'a'+i}>{v}</i>)}<b>DECISION<br/>ENGINE</b></div>;
 if(kind==='network')return <div className="art-network"><div>EON<br/>NET</div>{Array.from({length:8},(_,i)=><i key={i} className={'n'+i}/>)}</div>;
 if(kind==='history')return <div className="art-history">{['FOUNDATION','FIRST TRADE','MIGRATION','ALLIANCE'].map((v,i)=><div key={v}><i/><small>0{i+1}</small><b>{v}</b></div>)}</div>;
 return <div className="art-time"><i/><b>T<span>+</span></b><em/><small>CONTINUOUS WORLD TIME</small></div>;
}
export default function App(){
 const [view,setView]=useState<View>('World'),[tick,setTick]=useState(0),[tab,setTab]=useState(0),[running,setRunning]=useState(true),[mobile,setMobile]=useState(false),[shown,setShown]=useState(0),[reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const lines=useMemo(()=>programs[tab].split('\n'),[tab]);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
 useEffect(()=>{if(reduced){setShown(lines.length);return}setShown(0);let i=0;const t=window.setInterval(()=>{i++;setShown(Math.min(i,lines.length));if(i>=lines.length)window.clearInterval(t)},48);return()=>window.clearInterval(t)},[tab,lines.length,reduced]);
 useEffect(()=>{if(!running||reduced)return;const t=window.setInterval(()=>setTick(v=>v+1),4200);return()=>window.clearInterval(t)},[running,reduced]);
 useEffect(()=>{const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.14});document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));return()=>obs.disconnect()},[]);
 const nav=[['Overview','#top'],['Simulation','#simulation'],['Architecture','#architecture'],['Research','#research'],['Documentation','#documentation']];
 return <div className="app" id="top">
  <header className="header"><a className="logo" href="#top"><i>E</i><b>EON</b></a><nav>{nav.map(([n,h])=><a key={n} href={h}>{n}</a>)}</nav><a className="nav-cta" href="#simulation">Explore prototype <ArrowDownRight size={14}/></a><button className="mobile-toggle" onClick={()=>setMobile(!mobile)} aria-label="Toggle navigation" aria-expanded={mobile}>{mobile?<X/>:<Menu/>}</button>{mobile&&<div className="mobile-nav">{nav.map(([n,h])=><a key={n} href={h} onClick={()=>setMobile(false)}>{n}<ArrowRight size={14}/></a>)}</div>}</header>
  <main>
   <section className="hero">
    <div className="eyebrow"><i/> AN EXPERIMENT IN PERSISTENT WORLDS</div>
    <h1>A universe<br/>of its own<span>.</span></h1><h2>Built to evolve beyond its creators.</h2>
    <p className="hero-desc">EON is an experimental synthetic world engine. Simulate civilizations, intelligent agents, virtual infrastructure and interconnected digital systems inside one persistent universe.</p>
    <div className="actions"><a className="btn dark" href="#simulation">Explore EON <ArrowRight size={15}/></a><a className="btn light" href="#architecture"><Play size={13}/> See how it works</a></div>
    <div className="hero-meta"><span>01 / A PERSISTENT SYNTHETIC WORLD</span><span>INDEPENDENT RESEARCH PROJECT</span></div>
    <div className="hero-visual"><div className="visual-top"><span>WORLD / 0001</span><span>SIMULATED ENVIRONMENT <i/></span></div><div className="landscape"><div className="stars"/><div className="moon"/><div className="mountain back"/><div className="mountain mid"/><div className="mountain front"/><div className="terrain"/><small>NORTHERN HEMISPHERE · SECTOR 04</small><div className="land-caption"><span>FIG. 001</span><b>A world, in progress.</b><i>Generated environment · illustrative</i></div></div><div className="visual-bottom"><span>ATMOSPHERE STABLE</span><span>LAT 41.08 / LON 18.42</span><span>01:24:08 WORLD TIME</span></div></div>
   </section>
   <div className="premise"><small>THE PREMISE</small><p>Not a world to look at. <em>A world that keeps happening.</em></p><small>EST. AS AN EXPERIMENT / 2026</small></div>
   <section className="simulation section" id="simulation"><div className="section-head reveal"><div><small>THE EON ENGINE / LIVE MODEL</small><h2>Systems in motion.</h2></div><p>A small window into a larger universe. Every panel reflects the same illustrative simulation state.</p></div>
    <div className="console"><div className="console-bar"><div><i>E</i><b>EON</b><span>/ WORLD ENGINE</span></div><small><i/> {running?'SIMULATION RUNNING':'SIMULATION PAUSED'} <em/> CYCLE {String(2480+tick).padStart(5,'0')}</small><button onClick={()=>setRunning(!running)}>{running?'Pause Ⅱ':'Resume ▶'}</button></div>
     <div className="console-grid">
      <aside className="activity"><div className="panel-heading"><span>EXECUTION LOG</span><span>05 TASKS</span></div><div className="tasks">{jobs.map(([name,desc,time,state])=><div className="task" key={name}><i className={state}>{state==='done'?<Check size={12}/>:state==='active'?<Activity size={13}/>:<Circle size={10}/>}</i><div><b>{name}</b><small>{desc}</small><time>{time}</time></div></div>)}</div><div className="activity-stats"><div><small>AGENTS ACTIVE</small><b>1,284</b></div><div><small>WORLD UPTIME</small><b>99.98%</b></div><div><small>LAST CHECKPOINT</small><b>00:00:18</b></div></div></aside>
      <section className="editor"><div className="editor-tabs">{['world.py','civilization.py','network.py'].map((n,i)=><button key={n} className={tab===i?'selected':''} onClick={()=>setTab(i)}>{n}</button>)}<span>PYTHON 3.12</span></div><div className="code">{lines.slice(0,shown).map((line,i)=><div key={i}><small>{String(i+1).padStart(2,'0')}</small><code>{token(line)}</code></div>)}</div><div className="editor-foot"><span><i/> {['world.advance()','resolve_civilization()','validate_network()'][tab]}</span><span>UTF-8 · LF</span></div></section>
      <aside className="observatory"><div className="panel-heading"><span>WORLD OBSERVATORY</span><span><i/> LIVE</span></div><div className="view-tabs">{(['World','Network','History'] as View[]).map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v}</button>)}</div><WorldView view={view} tick={tick}/><div className="world-stats"><div><small>POPULATION</small><b>{(2.84+tick*.001).toFixed(3)}M</b></div><div><small>CIVILIZATIONS</small><b>03</b></div><div><small>NETWORK HEALTH</small><b>98.4%</b></div></div><div className="world-event"><small>RECENT WORLD EVENT</small><p>{tick%2===0?'Arden trade corridor expanded.':'Veyra revised its resource charter.'}</p></div></aside>
     </div><div className="console-note">Illustrative simulation data · Values and events are generated for this product demonstration.</div></div><div className="figure-caption"><span>FIG. 002 — THE WORLD ENGINE INTERFACE</span><span>SELECT A VIEW · INSPECT A SYSTEM · FOLLOW THE STATE</span></div>
   </section>
   <section className="architecture section" id="architecture"><div className="section-head reveal"><div><small>A UNIVERSE IS A SYSTEM</small><h2>Designed to keep<br/>its own logic.</h2></div><p>Five principles shape how EON represents a world, its inhabitants and the passage of time.</p></div><div className="feature-list">{features.map(f=><article className="feature reveal" key={f.n}><small className="number">{f.n}</small><div className="feature-copy"><small>{f.tag}</small><h3>{f.title}</h3><p>{f.body}</p></div><div className={'feature-art '+f.kind}><FeatureArt kind={f.kind}/></div></article>)}</div></section>
   <section className="research" id="research"><div className="research-copy reveal"><small>RESEARCH DIRECTION</small><h2>What emerges<br/>when a world<br/><em>doesn't reset?</em></h2><p>EON explores persistent state, autonomous decision-making and the interactions between complex digital systems. It is an evolving experiment, not a claim of solved artificial life.</p><a href="#documentation">Read the research notes <ArrowRight size={15}/></a></div><div className="research-card reveal"><div className="note-top"><span>FIELD NOTE / 0007</span><span>OPEN RESEARCH</span></div><div className="diagram"><i className="orbit one"/><i className="orbit two"/><b>EON</b><span className="node n1">AGENT</span><span className="node n2">WORLD</span><span className="node n3">TIME</span><span className="node n4">EVENT</span></div><div className="note-bottom"><b>Persistence as a design constraint.</b><small>STATE → INTERACTION → CONSEQUENCE</small></div></div></section>
   <section className="documentation section" id="documentation"><div className="doc-heading"><small>BUILDING BLOCKS</small><h2>Understand the engine.</h2></div><div className="doc-grid"><a href="#simulation"><i><Command size={17}/></i><small>01 / INTERFACE</small><b>Explore the observatory</b><p>See the simulation from the inside.</p><ArrowDownRight size={17}/></a><a href="#architecture"><i><Network size={17}/></i><small>02 / ARCHITECTURE</small><b>Explore the system model</b><p>Understand the relationships between systems.</p><ArrowDownRight size={17}/></a><a href="#research"><i><Sparkles size={17}/></i><small>03 / RESEARCH</small><b>Read the open questions</b><p>Follow the ideas guiding the experiment.</p><ArrowDownRight size={17}/></a></div></section>
   <section className="closing"><small>THE EXPERIMENT BEGINS</small><h2>Every world has<br/>a beginning<span>.</span></h2><p>Start with a set of rules. Discover what happens next.</p><a className="btn cream" href="#simulation">Explore the EON experiment <ArrowRight size={15}/></a></section>
  </main>
  <footer className="footer"><div className="footer-main"><div><a className="logo" href="#top"><i>E</i><b>EON</b></a><p>A persistent synthetic universe.<br/>An experiment in what comes next.</p></div><div className="footer-links"><div><small>EXPLORE</small><a href="#simulation">Product</a><a href="#architecture">Architecture</a><a href="#research">Research</a></div><div><small>RESOURCES</small><a href="#documentation">Documentation</a><a href="#simulation">Prototype</a><a href="mailto:hello@eon.world">Contact</a></div><div><small>INFORMATION</small><a href="mailto:privacy@eon.world?subject=Privacy%20enquiry">Privacy enquiries</a><a href="https://github.com/chetan-atapalakar/eon-universe-a-demo-project-" target="_blank" rel="noreferrer">GitHub <ArrowDownRight size={12}/></a></div></div></div><div className="footer-bottom"><span>© 2026 EON EXPERIMENT</span><span>INDEPENDENTLY BUILT · OPEN TO THE UNKNOWN</span><a href="#top">BACK TO TOP ↑</a></div></footer>
 </div>
}
