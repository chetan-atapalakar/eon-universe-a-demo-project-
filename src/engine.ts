export type ResourceKey = 'food' | 'water' | 'energy' | 'materials';
export type AgentRole = 'grower' | 'builder' | 'trader' | 'keeper';
export type Agent = { id:string; name:string; home:string; role:AgentRole; x:number; y:number; energy:number; hunger:number; trust:number; task:string; alive:boolean };
export type Settlement = { id:string; name:string; x:number; y:number; population:number; food:number; water:number; energy:number; materials:number; stability:number; knowledge:number; color:string };
export type Event = { id:number; tick:number; kind:'system'|'agent'|'trade'|'ecology'|'warning'; title:string; detail:string };
export type World = { tick:number; season:number; settlements:Settlement[]; agents:Agent[]; events:Event[]; forest:number; temperature:number; tradeVolume:number; nextEvent:number };
export type Intervention = 'plant'|'trade'|'ration'|'relay';
const clamp=(n:number,min=0,max=100)=>Math.max(min,Math.min(max,n));
const clone=<T,>(v:T):T=>JSON.parse(JSON.stringify(v));
const initialSettlements:Settlement[]=[
 {id:'ast',name:'Aster',x:24,y:29,population:42,food:76,water:64,energy:48,materials:34,stability:83,knowledge:12,color:'#c68c55'},
 {id:'vey',name:'Veyra',x:72,y:23,population:36,food:52,water:79,energy:61,materials:48,stability:76,knowledge:18,color:'#729b91'},
 {id:'nor',name:'Norvale',x:52,y:72,population:29,food:63,water:48,energy:37,materials:66,stability:71,knowledge:9,color:'#8b83ad'}
];
const names=['Iria','Tovan','Mira','Senn','Oren','Lio','Nera','Aven','Kess','Yara','Daro','Eli'];
const roles:AgentRole[]=['grower','builder','trader','keeper'];
export function createWorld():World {
 const agents=names.map((name,i)=>({id:'ag-'+(i+1),name,home:initialSettlements[i%3].id,role:roles[i%4],x:initialSettlements[i%3].x+(i%3-1)*3,y:initialSettlements[i%3].y+((i%2)*2-1)*3,energy:68+(i*7)%25,hunger:18+(i*11)%28,trust:55+(i*9)%35,task:'Observing local conditions',alive:true}));
 return {tick:0,season:0,settlements:clone(initialSettlements),agents,events:[{id:0,tick:0,kind:'system',title:'The first settlements',detail:'Three communities begin with distinct resource endowments and a shared trade network.'}],forest:72,temperature:18.4,tradeVolume:0,nextEvent:1};
}
function event(w:World,kind:Event['kind'],title:string,detail:string){w.events.unshift({id:w.nextEvent++,tick:w.tick,kind,title,detail});w.events=w.events.slice(0,60)}
function home(w:World,a:Agent){return w.settlements.find(s=>s.id===a.home)!}
function chooseTask(w:World,a:Agent,s:Settlement){
 if(a.hunger>72){a.task='Searching for food';return}
 if(a.energy<24){a.task='Resting';return}
 if(a.role==='grower'){a.task='Cultivating food';return}
 if(a.role==='builder'){a.task=s.materials>8?'Maintaining structures':'Gathering materials';return}
 if(a.role==='trader'){a.task='Moving between settlements';return}
 a.task=s.stability<60?'Mediating a dispute':'Maintaining shared stores';
}
export function advanceWorld(source:World,steps=1):World {
 const w=clone(source);
 for(let n=0;n<steps;n++){
  w.tick++;w.season=Math.floor(w.tick/24)%4;
  const seasonal=[1.18,1,.72,.88][w.season];
  w.temperature=Number((17.5+Math.sin(w.tick/13)*5.2+(w.season===2?3:0)).toFixed(1));
  w.forest=clamp(w.forest+(w.temperature<21?0.22:-0.12)-(w.settlements.length*0.025),8,100);
  w.settlements.forEach((s,idx)=>{
   const localAgents=w.agents.filter(a=>a.alive&&a.home===s.id);
   const growers=localAgents.filter(a=>a.role==='grower').length;
   const builders=localAgents.filter(a=>a.role==='builder').length;
   const keepers=localAgents.filter(a=>a.role==='keeper').length;
   const traders=localAgents.filter(a=>a.role==='trader').length;
   const foodMade=growers*(1.05*seasonal)*(w.forest/75);
   s.food=clamp(s.food+foodMade-s.population*0.105,0,160);
   s.water=clamp(s.water+(idx===1?1.15:.62)*seasonal-s.population*.055,0,160);
   s.energy=clamp(s.energy+(idx===1?1.1:.72)-s.population*.025,0,160);
   s.materials=clamp(s.materials+builders*.19-(builders?0.12:0),0,160);
   s.knowledge=clamp(s.knowledge+traders*.018+keepers*.012,0,100);
   const shortage=(s.food<24?1:0)+(s.water<20?1:0)+(s.energy<12?1:0);
   s.stability=clamp(s.stability+(keepers*.035)-shortage*.82+(s.food>48&&s.water>35?.12:0),12,100);
   s.population=Math.max(8,Math.round(s.population+(s.food>65&&s.water>45&&s.stability>70&&w.tick%8===0?1:0)-(s.food<7&&w.tick%6===0?1:0)));
  });
  w.agents.forEach(a=>{
   if(!a.alive)return;
   const s=home(w,a);a.hunger=clamp(a.hunger+2.4);a.energy=clamp(a.energy-(a.task==='Resting'?-5:1.8));
   chooseTask(w,a,s);
   if(a.task==='Cultivating food'){s.food=clamp(s.food+1.25,0,160);a.hunger=clamp(a.hunger-8);a.energy=clamp(a.energy-1.5)}
   if(a.task==='Gathering materials'){s.materials=clamp(s.materials+1.1,0,160)}
   if(a.task==='Maintaining structures'){s.stability=clamp(s.stability+.18);s.energy=clamp(s.energy-.12,0,160)}
   if(a.task==='Mediating a dispute'){s.stability=clamp(s.stability+.34);a.trust=clamp(a.trust+.3)}
   if(a.task==='Resting'){a.energy=clamp(a.energy+4)}
   if(a.task==='Moving between settlements'&&w.tick%3===0){
    const target=w.settlements.filter(x=>x.id!==s.id).sort((x,y)=>(y.food+y.water)-(x.food+x.water))[0];
    if(target&&s.food>target.food+8){s.food=clamp(s.food-2);target.food=clamp(target.food+1.7);w.tradeVolume++;a.trust=clamp(a.trust+.5);event(w,'trade',a.name+' completed an exchange',s.name+' transferred food reserves to '+target.name+'.')}
   }
   if(a.hunger>96){a.trust=clamp(a.trust-.6);s.stability=clamp(s.stability-.15)}
  });
  if(w.tick%12===0)event(w,'ecology','Seasonal conditions shifted',['A mild growing period improves food production.','Water tables are under pressure across the southern basin.','Cooler air is allowing the forest edge to recover.','A dry season is reducing agricultural yield.'][w.season],'Environmental conditions altered the resource balance across the region.');
  if(w.tick%18===0){const poorest=[...w.settlements].sort((a,b)=>(a.food+a.water)-(b.food+b.water))[0];event(w,poorest.food<20||poorest.water<16?'warning':'system',poorest.name+(poorest.food<20?' is approaching a food shortage':' is reviewing its reserves'), 'Local agents are responding to changing resource conditions.')}
  if(w.tick%30===0)event(w,'agent','A new regional pattern is emerging','Knowledge exchange has increased across the settlement network.');
 }
 return w;
}
export function intervene(source:World,action:Intervention):World {
 const w=clone(source);const s=w.settlements[0];
 if(action==='plant'){w.forest=clamp(w.forest+9);s.energy=clamp(s.energy-5,0,160);event(w,'ecology','Restoration initiative started','Aster committed energy to restoring the northern forest.')}
 if(action==='trade'){const donor=[...w.settlements].sort((a,b)=>b.food-a.food)[0];const receiver=[...w.settlements].sort((a,b)=>a.food-b.food)[0];if(donor.id!==receiver.id&&donor.food>=8){donor.food-=8;receiver.food+=8;w.tradeVolume++;event(w,'trade','A regional food exchange was initiated',donor.name+' sent 8 food units to '+receiver.name+'.')}else event(w,'warning','Trade could not be completed','There are not enough transferable food reserves.')}
 if(action==='ration'){s.food=clamp(s.food+7,0,160);s.stability=clamp(s.stability+2);event(w,'system','Emergency stores released','Aster opened its reserve stores, improving immediate food security.')}
 if(action==='relay'){s.energy=clamp(s.energy-8,0,160);w.settlements.forEach(x=>x.knowledge=clamp(x.knowledge+1.5));event(w,'agent','Knowledge relay established','A new communication relay improves knowledge exchange across all settlements.')}
 return w;
}
export function worldMetrics(w:World){
 const total=w.settlements.reduce((n,s)=>n+s.population,0);
 const food=w.settlements.reduce((n,s)=>n+s.food,0);
 const water=w.settlements.reduce((n,s)=>n+s.water,0);
 const stability=w.settlements.reduce((n,s)=>n+s.stability,0)/w.settlements.length;
 return {population:total,food:Math.round(food),water:Math.round(water),stability:Math.round(stability),agents:w.agents.filter(a=>a.alive).length,season:['Spring','Summer','Autumn','Winter'][w.season]};
}
