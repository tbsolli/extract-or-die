export const zones = [
  ['Pine Ridge', 'Low', 0, 2],
  ['Iron Works', 'Medium', 5, 3],
  ['Relay Station', 'High', 10, 4]
]
export const tiers = ['Common','Uncommon','Rare','Legendary']
const goods = [
  ['Bolts','Wire','Tape','Soap'],
  ['Fuel','Battery','Tools','Film'],
  ['Radio','Watch','Sensor','Lens'],
  ['Gold bar','Diamond','Relic','Vault key']
]
export const upgrades = [
  ['Lookout','−2% hit risk per level'],
  ['Workshop','+20% sale value per level'],
  ['Safe box','Keep one more top item on death']
]
export const fresh = () => ({cash:0,stash:[],levels:[0,0,0],raid:null,sound:true})
export const price = level => 200 * 3 ** level
export const value = (s,item) => Math.round(item.base*(1+s.levels[1]*.2))
export const total = (s,list) => list.reduce((sum,item)=>sum+value(s,item),0)

// Routes and encounters share one action model. Negative noise means cover.
const sites = [
  {name:'Field pack',reward:'Supplies',noise:-1,hit:0,damage:20,bonus:0},
  {name:'Car wreck',reward:'Tools',noise:1,hit:8,damage:25,bonus:1},
  {name:'Medic tent',reward:'Medkit',noise:1,hit:12,damage:25,bonus:0},
  {name:'Arms crate',reward:'Military',noise:2,hit:23,damage:35,bonus:3},
  {name:'Vault',reward:'Rare+',noise:3,hit:34,damage:45,bonus:4}
]
const encounters = [
  ['Footsteps nearby','A patrol crosses the trail.',
    ['Hide','Search van','Ambush']],
  ['Tripwire','A grenade guards a supply drop.',
    ['Back away','Cut the wire','Rush the drop']],
  ['Sniper','A red dot tracks across your pack.',
    ['Take cover','Crawl to aid','Raid the nest']]
]
export function choices(r){
  if(r.event==null) return r.routes.map(i=>sites[i])
  const names=encounters[r.event][2]
  return [
    {name:names[0],reward:'No loot',noise:-3,hit:null,damage:0},
    {...sites[[1,0,2][r.event]],name:names[1],hit:7},
    {...sites[4],name:names[2],hit:28}
  ]
}
export const alertText=r=>encounters[r.event]?.slice(0,2)
const pick=(list,random)=>list[Math.floor(random()*list.length)]
function routes(r,random){
  const first=r.step?pick([0,1],random):0
  r.routes=[first,pick([2,1,0].filter(i=>i!==first),random)]
  r.routes.push(pick([3,4],random))
}
export function restore(s,random=Math.random){
  s.best??=0
  const r=s.raid
  if(r && !r.routes){
    Object.assign(r,{hp:100,noise:0,bleed:false,log:[],event:null})
    routes(r,random)
  }
  return s
}
export function risk(s,site=choices(s.raid)[0]){
  if(site.hit===null)return 0
  const {zone,step,noise}=s.raid
  const [,,start,growth]=zones[zone]
  return Math.min(95,Math.max(0,start+growth*step+noise*5+site.hit-2*s.levels[0]))
}
function loot({zone,step},site,random){
  const roll=random()*100/(1+.55*zone+.12*step+.6*site.bonus)
  const tier=roll<1?3:roll<6?2:roll<24?1:0
  const name=pick(goods[tier],random)
  return {tier,name,base:[15,40,100,300][tier]+5*goods[tier].indexOf(name)}
}
function finds(r,site,random){
  const items=Array.from({length:3},()=>loot(r,site,random))
  if(site.reward==='Medkit'||(site.reward==='Supplies'&&random()<.35))
    items[0]={name:'Medkit',tier:1,base:55}
  if(site.reward==='Tools')items[0]={name:'Tools',tier:1,base:50}
  if(site.reward==='Rare+'&&items[0].tier<2)
    items[0]={name:pick(goods[2],random),tier:2,base:110}
  return items
}
function finish(s,survived){
  const r=s.raid
  const kept=r.bag.sort((a,b)=>b.base-a.base).slice(0,survived?8:s.levels[2])
  s.stash.unshift(...kept)
  s.raid=null
  const record=survived&&total(s,kept)>s.best
  if(record)s.best=total(s,kept)
  return {survived,kept,record,lost:r.bag.length-kept.length,step:r.step,hp:r.hp}
}
function explore(s,site,random){
  const r=s.raid
  const hit=random()*100<risk(s,site)
  const damage=(hit?site.damage:0)+(r.bleed?5:0)
  r.hp=Math.max(0,r.hp-damage)
  if(hit&&random()<.4)r.bleed=true
  r.noise=Math.max(0,Math.min(6,r.noise+site.noise))
  r.step++
  r.log=[site.name+(damage?' · −'+damage+' HP':' · Clear'),...r.log].slice(0,4)
  if(!r.hp)return finish(s,false)
  r.found=site.hit===null?[]:finds(r,site,random)
  r.event=r.event==null && r.step>=2 && (r.step===2||random()<.18+.06*r.noise)
    ?pick([0,1,2],random):null
  routes(r,random)
}
export function act(s,action,id,random=Math.random) {
  const r=s.raid
  if(!r){
    if(action==='deploy'){s.raid={zone:id,step:0,bag:[],found:[]};restore(s,random)}
    if(action==='sell') s.cash+=total(s,s.stash.splice(id,1))
    if(action==='bulk') s.cash+=total(s,s.stash.splice(0))
    if(action==='buy'){
      const cost=price(s.levels[id])
      if(s.cash>=cost && s.levels[id]<3){
        s.cash-=cost
        s.levels[id]++
      }
    }
    return
  }
  if(action==='take' && r.bag.length<8 && r.found[id]) r.bag.push(...r.found.splice(id,1))
  if(action==='drop' && r.bag[id]) r.found.push(...r.bag.splice(id,1))
  if(action==='heal'&&(r.hp<100||r.bleed)){
    const index=r.bag.findIndex(item=>item.name==='Medkit')
    if(index>=0){
      r.bag.splice(index,1)
      r.hp=Math.min(100,r.hp+40)
      r.bleed=false
      r.log=['Medkit used · Stable',...r.log].slice(0,4)
    }
  }
  if(action==='search')return explore(s,choices(r)[id??0],random)
  if(action==='extract')return finish(s,true)
}
