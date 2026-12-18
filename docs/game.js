import {mastered,fitFieldGear,rollFieldGear,settleFieldGear} from './fieldGear.js'
import {enlist,settleFaction} from './factions.js'
import {modes,deployMode,settleMode,protection,extraRisk} from './modes.js'
import {registerFinds} from './collection.js'
import {suffer,clearWound,treat} from './medicine.js'
import {fronts,advanceWorld,forecast} from './world.js'
export {conditions} from './world.js'
import {inspectSpot,siteMultiplier,activeSignal,patrolType} from './scavenge.js'
import {deployOps,routeIntel,advance,pressure,settleOps} from './operations.js'
import {newOperator,train,selectTitle,settleOperator,healing,trained} from './operator.js'
import {newSectors,restoreMap,paths,arrive,settleMap,hostile,attacks} from './maps.js'
import {newMarket,settleMarket} from './market.js'
import {effects,rollCase,claim} from './relics.js'
import {newStats,recordRaid,recordPatrol} from './stats.js'
import {newBase,manage,baseDemand,capacity,issueSupplies,settleBase,parts} from './base.js'
import {available,nextEvent,specialChoices,specialLoot,story} from './events.js'
import {linked,backpack,isKey,placement,restoreGrid,transfer} from './grid.js'
export {backpack,isKey}
import {equip,effect,loseKit,routeBonus,fitMod,hasMod} from './gear.js'
export const zones = [
  ['Pine Ridge', 'Low', 0, 5],
  ['Iron Works', 'Medium', 10, 6],
  ['Relay Station', 'High', 20, 7]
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
// Level one is cash only. Each row corresponds to a facility in upgrades.
export const recipes=[
  [{},{Wire:2},{Battery:2,Radio:1},{Wire:4,Radio:2,Lens:1}],
  [{},{Bolts:2},{Tools:2,Fuel:1},{Bolts:5,Tools:3,Fuel:2}],
  [{},{Tape:2},{Tape:3,Sensor:1},{Tape:4,Battery:2,Sensor:2}]
]
export function requirements(s,id){
  return Object.entries(recipes[id][s.levels[id]]??{}).map(([name,count])=>{
    const items=s.stash.filter(item=>item.name===name).sort((a,b)=>a.base-b.base)
    return {name,count,items:items.slice(0,count)}
  })
}
export function canBuild(s,id){
  return s.levels[id]<recipes[id].length && s.cash>=price(s.levels[id]) &&
    requirements(s,id).every(row=>row.items.length===row.count)
}
export function materials(s){
  const demand=baseDemand(s)
  for(const [id,level] of s.levels.entries()){
    for(const [name,count] of Object.entries(recipes[id][level]??{})){
      demand.set(name,(demand.get(name)||0)+count)
    }
  }
  const reserved=new Set()
  for(const item of [...s.stash].sort((a,b)=>a.base-b.base)){
    const left=demand.get(item.name)
    if(left>0){
      reserved.add(item)
      demand.set(item.name,left-1)
    }
  }
  return {reserved,demand}
}

export const fresh = () => ({operator:newOperator(),sectors:newSectors(),market:newMarket(),stats:newStats(),base:newBase(),trophies:[],owned:[],kit:{},night:false,best:0,cash:0,stash:[],levels:[0,0,0],raid:null,sound:true})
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
    ['Hide','Search van','Attack patrol']],
  ['Tripwire','A grenade guards a supply drop.',
    ['Back away','Cut the wire','Rush the drop']],
  ['Sniper','A red dot tracks across your pack.',
    ['Take cover','Crawl to aid','Raid the nest']]
]
export function choices(r){
  if(r.event==null)return paths(r,sites).map(site=>{
    if(!r.step&&trained(r,'Quiet entry'))site.noise=Math.max(0,site.noise-2)
    if(r.injury==='leg'&&!site.guarded)site.noise++
    return routeIntel(r,site)
  })
  if(typeof r.event==='string')return specialChoices(r)
  const names=encounters[r.event][2]
  return [
    {name:names[0],reward:'No loot',noise:-3,hit:null,damage:0},
    {...sites[[1,0,2][r.event]],name:names[1],hit:7},
    {...sites[4],name:names[2],hit:28}
  ]
}
export const alertText=r=>story(r)??encounters[r.event]?.slice(0,2)
const pick=(list,random)=>list[Math.floor(random()*list.length)]
export function restore(s,random=Math.random){
  s.market??=newMarket()
  s.stats??=newStats()
  s.operator??=newOperator(s.stats)
  s.base??=newBase()
  s.trophies??=[]
  s.best??=0
  s.owned??=[]
  s.kit??={}
  s.night??=false
  if(s.raid)s.raid.condition??=0
  const r=s.raid
  if(r && r.hp==null){
    Object.assign(r,{hp:100,noise:0,bleed:false,log:[],event:null})
  }
  restoreMap(s)
  if(r)restoreGrid(r,effect(s,'Pack')||12)
  return s
}
export const damage=(s,base)=>Math.round(base*(100-effect(s,'Armor'))/100)
function danger(s){
  const {zone,step,noise,condition}=s.raid
  const [,,start,growth]=zones[zone]
  return extraRisk(s.raid)+effects(s.raid).danger+start+growth*step+noise*(condition===2?10:6)+fronts[condition][1]+pressure(s.raid)+
    (s.night?12:0)-2*s.levels[0]-effect(s,'Weapon')-(s.base.levels[4]&&s.kit.Weapon!=null?3:0)-(s.raid.scanned?10:0)
}
const intercept=r=>linked(r.bag,'Radio')?8:0
export function risk(s,site=choices(s.raid)[0]){
  if(site.hit===null||site.secured)return 0
  return Math.min(95,Math.max(0,danger(s)+site.hit-(!s.raid.step&&trained(s.raid,'Path reading')?8:0)-routeBonus(s,site)-intercept(s.raid)))
}
// Keep one saved loot list so old raids, sales and Safe box rules still work.
export const canTake=(r,item)=>isKey(item)||!!placement(r,item)

// Freeze the extraction bonus only on success. Preview the same rounded prices.
const scaled=(item,factor)=>item.brought?item.base:Math.round(item.base*factor)
export function haul(s,list=s.raid.bag){
  const factor=effects(s.raid).multiplier
  return total(s,list.map(item=>({...item,base:scaled(item,factor)})))
}
export function exits(s){
  const r=s.raid
  return {
    ambush:Math.max(10,Math.min(95,20+danger(s)-intercept(r)-(trained(r,'Exfil scout')?6:0)-(r.device===2?(r.upgraded?12:8):0))),
    injury:damage(s,100)+ (r.bleed?5:0),
    key:r.bag.findIndex(isKey),
    payout:Math.floor(haul(s)*.7)
  }
}
function extract(s,id,random){
  const r=s.raid
  const {ambush,injury,key,payout}=exits(s)
  if(id===0){
    if(random()*100<ambush){
      r.hp=Math.max(0,r.hp-injury)
      return finish(s,r.hp>0,'Attacked on the forest trail',0)
    }
    return finish(s,true,'Forest trail',0)
  }
  if(id===1){
    s.cash+=payout
    return finish(s,true,'Emergency sale',1,payout)
  }
  if(id===2&&key>=0){
    r.bag.splice(key,1)
    return finish(s,true,'Tunnel · Key used',2)
  }
  if(id===3&&s.cash>=1000){
    s.cash-=1000
    return finish(s,true,'Helicopter · −$1,000',3)
  }
}
function loot({zone,step},site,random,luck){
  const roll=random()*100/(1+.55*zone+.12*step+.6*site.bonus)
  const tier=roll<luck?3:roll<6*luck?2:roll<24?1:0
  const name=pick(goods[tier],random)
  return {tier,name,base:[15,40,100,300][tier]+5*goods[tier].indexOf(name)}
}
function finds(r,site,random){
  const {luck}=effects(r)
  const items=Array.from({length:3},()=>loot(r,site,random,luck))
  if(site.reward==='Medkit'||(site.reward==='Supplies'&&random()<.35))
    items[0]={name:'Medkit',tier:1,base:55}
  if(site.reward==='Tools')items[0]={name:'Tools',tier:1,base:50}
  if(site.reward==='Rare+'&&items[0].tier<2)
    items[0]={name:pick(goods[2],random),tier:2,base:110}
  return items
}
function finish(s,survived,route="Killed in action",exit,payout){
  const r=s.raid
  const {combos,multiplier}=effects(r)
  if(survived){
    for(const item of r.bag)item.base=scaled(item,multiplier)
  }
  const kept=r.bag.sort((a,b)=>b.base-a.base).slice(0,survived?r.bag.length:protection(s))
  if(payout==null)s.stash.unshift(...kept)
  const collected=survived&&r.trophy&&kept.some(item=>item.name===r.trophy)
  if(collected&&!s.trophies.includes(r.trophy))s.trophies.push(r.trophy)
  const cash=s.cash
  const previousStreak=s.stats.streak,previousBest=s.best,night=s.night
  const crafted=s.base.job?.left===1&&r.step>=2
  const notes=settleBase(s,survived)
  if(survived&&multiplier>1)notes.push('Haul ×'+multiplier)
  if(survived&&combos.length){
    s.stats.combos=(s.stats.combos??0)+1
    notes.push(combos.map(item=>item.combo).join(' + '))
  }
  const amount=total(s,kept)
  recordRaid(s,{survived,kept,amount,lost:total(s,r.bag)-amount,route,exit,payout,income:s.cash-cash,crafted})
  if(survived)notes.push(...registerFinds(s,kept))
  notes.push(...settleMode(s,survived))
  notes.push(...settleOps(s,survived))
  notes.push(...settleFieldGear(s,survived))
  notes.push(...settleOperator(s,survived))
  notes.push(...settleMap(s,survived))
  notes.push(...settleMarket(s,survived))
  notes.push(...settleFaction(s,survived))
  const lostGear=survived?[]:loseKit(s)
  if(r.mode===4&&r.reserve){s.kit=r.reserve.kit;s.night=r.reserve.night}
  s.raid=null
  const record=survived&&total(s,kept)>s.best
  if(record)s.best=total(s,kept)
  return {patch:r.ops?.patch,zone:r.zone,previousStreak,previousBest,night,guard:r.map.cleared,
    lastSite:r.log[0]?.split(' · ')[0]||zones[r.zone][0],missing:r.bag.slice(kept.length),
    notes,route,payout,collected,trophy:r.trophy,mode:r.mode,lostGear,survived,kept,record,lost:r.bag.length-kept.length,step:r.step,hp:r.hp}
}
function explore(s,site,random){
  const r=s.raid
  if(!site||!available(r,site))return
  delete r.site
  if(site.guarded){
    delete r.map.report
    r.map.enemy=hostile(r).hp
    r.found=[]
    r.offers=[]
    r.jackpot=false
    return
  }
  arrive(r,site)
  if(site.cost)r.bag.splice(r.bag.findIndex(item=>item.name===site.cost),1)
  const hit=random()*100<risk(s,site)
  const loss=(hit?damage(s,site.damage+10):0)+(r.bleed?5:0)
  r.hp=Math.max(0,r.hp-loss)
  const newBleed=hit&&random()<.4&&!r.bleed
  if(newBleed){
    if(trained(r,'Clotting agent')&&!r.clotted)r.clotted=true
    else r.bleed=true
  }
  r.noise=Math.max(0,Math.min(6,r.noise+site.noise))
  r.step++
  r.log=[site.name+(loss?' · −'+loss+' HP':' · Clear')+(newBleed&&!r.bleed?' · Bleed blocked':''),...r.log].slice(0,4)
  if(!r.hp)return finish(s,false)
  r.found=site.hit===null&&!site.cost?[]:finds(r,site,random)
  specialLoot(r,site,r.found)
  if(site.trade)s.stats.fieldTrades=(s.stats.fieldTrades??0)+1
  if(site.cargo)s.stats.goldCases=(s.stats.goldCases??0)+1
  if(site.trophy){
    r.trophy=r.found[0].name
    r.log[0]='Boss down · '+r.log[0]
  }
  if(r.found.length && random()<.06)r.found[2]={name:'Vault key',tier:3,base:315}
  if(r.found.length&&(r.event==='secret'||random()<.09+effects(r).salvage)){
    r.found.push({name:parts[r.zone],tier:2,base:125})
  }
  if(site.to===0&&r.map.level>=3&&!r.map.cache){
    r.found.push({name:parts[r.zone],tier:2,base:125})
    r.map.cache=true
  }
  advance(r,site)
  rollCase(r,random)
  if(r.jackpot)s.stats.jackpots=(s.stats.jackpots??0)+1
  advanceWorld(r,random)
  const multiplier=siteMultiplier(s)
  for(const item of r.found)item.base=Math.round(item.base*multiplier)
  if(r.event!=null)r.lastEvent=r.event
  r.event=nextEvent(r,random)
  if(r.injury==='head'&&r.step>=r.recoverAt)clearWound(r)
  if(hit)suffer(r,random)
  if(site.guardedReward)rollFieldGear(s,random)
}
export const combatOptions=s=>attacks(s,danger(s))
function fight(s,id,random){
  const r=s.raid,m=r.map,enemy=hostile(r)
  const shot=combatOptions(s)[id]
  if(!shot||shot.locked||shot.cost>m.ammo)return
  m.ammo-=shot.cost
  if(id===2)m.flanked=true
  m.enemy=Math.max(0,m.enemy-shot.power)
  r.noise=Math.min(6,Math.max(0,r.noise+shot.noise))
  const loss=random()*100<shot.hit?damage(s,enemy.power):0
  r.hp=Math.max(0,r.hp-loss)
  m.report=shot.name+' · '+shot.power+' damage · −'+loss+' HP'
  if(!r.hp){
    r.step++
    return finish(s,false,'Killed by '+enemy.name)
  }
  if(loss)suffer(r,random)
  if(m.enemy&&shot.power)return
  delete m.enemy
  if(!shot.power)return explore(s,{name:'Retreated',hit:null,noise:0,damage:0},random)
  m.cleared=true
  return explore(s,{...sites[4],name:enemy.name+' defeated',to:5,guardedReward:true,secured:true,noise:0,damage:0,rare:true},random)
}
// Preview and resolution share the same odds, ammo cost and armor calculation.
export function patrolOptions(s){
  const r=s.raid
  const type=patrolType(r.site?.spots.find(x=>x.signal==='patrol'))
  const odds=n=>Math.max(10,Math.min(95,n-8*r.zone-7*r.noise))
  const sneak=odds(78+type.sneak+(trained(r,'Low profile')?6:0)+(trained(r,'Backtrack')?12:0)+(s.night&&s.kit.Optics!=null?10:0))
  const engage=odds(84+type.engage+(trained(r,'Steady hands')?6:0)-(r.injury==='arm'?10:0)+effect(s,'Weapon')+(trained(r,'Deadeye')?8:0))
  return [
    {name:'Hide',chance:100,noise:-Math.min(2,r.noise),ammo:0},
    {name:'Sneak',type,chance:sneak,noise:0,ammo:0},
    {name:'Engage',chance:engage,noise:Math.max(0,3-Number(trained(r,'Controlled burst'))-Number(s.kit.Weapon===3)-Number(hasMod(s,0))),ammo:2,loss:damage(s,25+10*r.zone)}
  ]
}

function resolvePatrol(s,id,random){
  const r=s.raid
  if(activeSignal(r)!=='patrol')return
  const option=patrolOptions(s)[id]
  if(!option||r.map.ammo<option.ammo)return
  const spot=r.site.spots.find(x=>x.signal==='patrol')
  const success=id===0||random()*100<option.chance
  const noise=id===1&&!success?3:option.noise
  const loss=success?0:option.loss||0
  r.map.ammo-=option.ammo
  r.noise+=noise
  r.hp=Math.max(0,r.hp-loss)
  const loot=success&&id!==0?spot.items:[]
  if(success&&id===2)loot.push({name:'Sensor',tier:2,base:Math.round(110*siteMultiplier(s))})
  r.found.unshift(...loot)
  spot.open=true
  spot.count=loot.length
  delete spot.items
  r.site.last=r.site.spots.indexOf(spot)
  if(id!==0)s.stats.sideSearches=(s.stats.sideSearches??0)+1
  const {name,item}=patrolType(spot)
  recordPatrol(s,name,option.name,success)
  const outcome=id===0?name+' passed':id===1?(success?item+' stolen':'Spotted · No loot'):
    success?name+' down · '+item+' + Sensor':name+' escaped · −'+loss+' HP'
  spot.report=outcome+(noise?' · '+(noise>0?'+':'')+noise+' noise':'')
  r.log=[spot.report,...r.log].slice(0,4)
  if(!r.hp)return finish(s,false,'Killed by patrol')
  if(loss)suffer(r,random)
}

export function act(s,action,id,random=Math.random) {
  const r=s.raid
  if(!r){
    if(action==='enlist')return enlist(s,id)
    if(action==='mod')return fitMod(s,id)
    if(action==='mode'&&modes[id]){s.mode=id;s.hunt=false;return}
    if(action==='hunt'){s.mode=0;s.hunt=!s.hunt;return}
    if(action==='fieldEquip')return fitFieldGear(s,id)
    if(action==='train')return train(s,id)
    if(action==='title')return selectTitle(s,id)
    manage(s,action,id)
    if(action==='equip'){
      equip(s,id)
      if(s.owned.includes(s.base.broken))s.base.broken=null
    }
    if(s.base.levels[5]&&s.base.forecast==null)s.base.forecast=pick([0,0,0,1,3,4,2],random)
    if(action==='night'&&s.kit.Optics!=null)s.night=!s.night
    if(action==='deploy'&&s.stash.length<=capacity(s)){
      s.raid={skills:[...s.operator.skills],condition:s.base.forecast??pick([0,0,0,1,3,4,2],random),zone:id,step:0,bag:[],found:[]}
      s.raid.ops=deployOps(s,random)
      deployMode(s)
      if(s.raid.mode!==2)forecast(s.raid,random)
      if(s.raid.mode!==4)issueSupplies(s)
      restore(s,random)
      const r=s.raid
      if(r.mode!==4&&s.operator.fieldKit?.includes(s.operator.fitted))r.device=s.operator.fitted
      if(r.device!=null)r.upgraded=mastered(s,r.device)
      if(r.device===1)r.map.ammo+=r.upgraded?3:2
      if(trained(r,'Bandolier'))r.map.ammo++
      if(hasMod(s,2))s.raid.map.ammo+=3
    }
    const beforeSale=s.cash
    if(action==='sell') s.cash+=total(s,s.stash.splice(id,1))
    if(action==='bulk'){
      const {reserved}=materials(s)
      s.cash+=total(s,s.stash.filter(item=>!reserved.has(item)))
      s.stash=s.stash.filter(item=>reserved.has(item))
    }
    s.stats.sales+=s.cash-beforeSale
    if(action==='buy'&&canBuild(s,id)){
      const used=new Set(requirements(s,id).flatMap(row=>row.items))
      s.stash=s.stash.filter(item=>!used.has(item))
      s.cash-=price(s.levels[id])
      s.levels[id]++
    }
    return
  }
  if(r.map.enemy)return action==='fight'?fight(s,id,random):undefined
  if(action==='patrol')return resolvePatrol(s,id,random)
  if(action==='inspectSpot')return inspectSpot(s,id)
  if(action==='unseal')r.closed=false
  if(r.closed&&action==='claim')return
  if(action==='claim'){
    const name=r.offers?.[id]
    if(!name||!canTake(r,{name}))return
    claim(r,id)
    action='take'
    id=0
  }
  if(action==='take')transfer(r,r.found[id])
  if(action==='drop' && r.bag[id]){
    if(r.closed)r.closed=false
    r.found.push(...r.bag.splice(id,1))
  }
  if(action==='dress'&&!effects(r).blocked)return treat(r)
  if(action==='heal'&&!effects(r).blocked&&(r.hp<100||r.bleed||r.injury)){
    const sterile=linked(r.bag,'Medkit')
    const index=sterile?r.bag.indexOf(sterile):r.bag.findIndex(item=>item.name==='Medkit')
    if(index>=0){
      r.bag.splice(index,1)
      r.hp=Math.min(100,r.hp+healing(r)+(sterile?15:0))
      r.healed=true
      r.bleed=false
      clearWound(r)
      r.log=['Medkit used · Stable',...r.log].slice(0,4)
    }
  }
  if(action==='search')return explore(s,choices(r)[id??0],random)
  if(action==='extract')return extract(s,id,random)
}
