import {roomStatus,interior} from './docs/hideout.js'
import assert from 'node:assert/strict'
import {backpack,act,fresh,risk,total,restore,choices} from './docs/game.js'

for (const zone of [0,1,2]) {
  const s=fresh()
  act(s,'deploy',zone,()=>0)
  assert.equal(risk(s),zone*10)
  for(let i=0;i<3;i++){
    act(s,'search',i===2?1:0,()=>.99)
    for(let j=0;j<3;j++) act(s,'take',0)
  }
  assert.equal(s.raid.bag.length,9)
  assert.ok(risk(s)>zone*10)
  act(s,'drop',2)
  assert.equal(s.raid.found.length,1)
  act(s,'take',0)
  assert.equal(act(s,'extract',0,()=>.99).kept.length,9)
  const amount=total(s,s.stash)
  act(s,'sell',0)
  act(s,'bulk')
  assert.equal(s.cash,amount)
  act(s,'buy',2)
  assert.equal(s.levels[2],1)
  act(s,'buy',2)
  assert.equal(s.levels[2],1)
  act(s,'deploy',zone,()=>0)
  const rolls=[.99,.9,0,0,0,.1,0]
  act(s,'search',0,()=>rolls.shift()??.99)
  act(s,'take',0)
  act(s,'take',0)
  s.raid.hp=15
  assert.equal(act(s,'search',0,()=>0).lost,1)
  assert.equal(s.stash[0].tier,3)
  assert.equal(s.raid,null)
}

const old={cash:100,stash:[],levels:[1,0,0],sound:false,
  raid:{step:1,zone:0,bag:[{name:'Medkit',base:55,tier:1}],found:[]}}
const s=restore(old,()=>0)
assert.equal(s.raid.hp,100)
act(s,'search',2,()=>0)
assert.equal(s.raid.hp,55)
assert.ok(s.raid.bleed)
assert.equal(s.raid.event,0)
assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s)
assert.equal(risk(s,choices(s.raid)[0]),0)
act(s,'search',0,()=>0)
assert.equal(s.raid.hp,50)
assert.equal(s.raid.noise,0)
assert.equal(s.raid.found.length,0)
act(s,'heal')
assert.equal(s.raid.hp,90)
assert.equal(s.raid.bag.length,0)
assert.equal(s.raid.bleed,false)
assert.equal(s.cash,100)
assert.equal(s.sound,false)

const player=fresh()
player.levels=[3,3,3]
act(player,'equip',0)
assert.deepEqual(player.owned,[])
player.cash=20000
for(const id of [0,2,5,6])act(player,'equip',id)
assert.equal(player.cash,4350)
act(player,'night')
act(player,'deploy',2,()=>0)
assert.equal(risk(player),11)
act(player,'search',2,()=>0)
assert.equal(player.raid.hp,73)
act(player,'take',0)
player.raid.hp=60
const death=act(player,'extract',0,()=>0)
assert.equal(death.survived,false)
assert.equal(death.kept.length,1)
assert.deepEqual(player.owned,[0])
assert.equal(player.night,false)
act(player,'equip',0)
assert.equal(player.cash,4350)
act(player,'deploy',0,()=>0)
act(player,'extract',2)
assert.ok(player.raid)
player.raid.bag.push({name:'Vault key',base:315,tier:3})
assert.equal(act(player,'extract',2).kept.length,0)
act(player,'deploy',0,()=>0)
act(player,'extract',3)
assert.equal(player.cash,3350)
act(player,'deploy',0,()=>0)
player.raid.bag.push({name:'Tape',base:25,tier:0})
assert.equal(act(player,'extract',1).payout,28)
assert.equal(player.cash,3378)
assert.equal(player.stash.length,1)

// Existing raid with a key between two items. Fill all twelve cells.
const ring=fresh()
act(ring,'deploy',0)
const vault={name:'Vault key',base:315,tier:3}
ring.raid.bag=[{name:'Tape',base:20,tier:0},vault,{name:'Film',base:55,tier:1}]
const saved=restore(JSON.parse(JSON.stringify(ring)))
assert.equal(backpack(saved.raid).length,2)
saved.raid.found=Array.from({length:11},()=>({name:'Wire',base:20,tier:0}))
for(let i=0;i<11;i++)act(saved,'take',0)
assert.equal(saved.raid.found.length,1)
saved.raid.found.push(vault)
act(saved,'take',1)
assert.equal(saved.raid.bag.length,14)
assert.equal(backpack(saved.raid).length,12)
const sale=structuredClone(saved)
assert.equal(act(sale,'extract',1).payout,Math.floor(905*.7))
assert.equal(act(saved,'extract',2).kept.length,13)
assert.equal(saved.stash.filter(item=>item.name==='Vault key').length,1)

import {cells,move,placement} from './docs/grid.js'
const legacy=fresh()
act(legacy,'deploy',0)
delete legacy.raid.capacity
legacy.raid.bag=Array.from({length:8},()=>({name:'Fuel',tier:1,base:40}))
restore(legacy)
assert.equal(legacy.raid.capacity,32)
assert.equal(new Set(legacy.raid.bag.flatMap(item=>cells(item))).size,32)
assert.equal(act(legacy,'extract',1).payout,224)
const grid=fresh()
grid.cash=2400
for(const [id,count] of [[7,16],[8,20]]){
  act(grid,'equip',id)
  act(grid,'deploy',1)
  const r=grid.raid
  assert.equal(r.capacity,count)
  r.found=[{name:'Tools'},{name:'Fuel'}]
  act(grid,'take',0)
  act(grid,'take',0)
  const [tools,fuel]=r.bag
  assert.equal(move(r,tools,2,false),false)
  assert.equal(move(r,tools,fuel.pos,true),false)
  assert.equal(move(r,tools,count-4,true),false)
  assert.equal(move(r,tools,3,true),true)
  assert.deepEqual(cells(tools),[3,7,11])
  assert.deepEqual(restore(structuredClone(grid)),grid)
  r.bag=[]
  r.hp=1
  act(grid,'extract',0,()=>0)
  assert.ok(!grid.owned.includes(id))
}
act(grid,'deploy',0)
assert.equal(grid.raid.capacity,12)
grid.raid.bag=[0,1,2,4,5,6,8,9,10].map(pos=>({name:'Wire',pos}))
assert.deepEqual(placement(grid.raid,{name:'Tools'}),{pos:3,turned:true})
assert.equal(placement(grid.raid,{name:'Fuel'}),undefined)

import {recipes,price,materials} from './docs/game.js'
for(const [id,row] of recipes.entries()){
  for(const [level,recipe] of row.entries()){
    const s=fresh()
    s.levels[id]=level
    s.cash=price(level)
    if(level){
      act(s,'buy',id)
      assert.equal(s.cash,price(level))
      assert.equal(s.levels[id],level)
    }
    for(const [name,n] of Object.entries(recipe)){
      for(let i=0;i<n;i++)s.stash.push({name,base:30})
    }
    s.cash--
    const before=structuredClone(s)
    act(s,'buy',id)
    assert.deepEqual(s,before)
    s.cash++
    act(s,'buy',id)
    assert.equal(s.cash,0)
    assert.equal(s.stash.length,0)
    assert.equal(s.levels[id],level+1)
    if(level===3){
      s.cash=99999
      act(s,'buy',id)
      assert.equal(s.levels[id],4)
      assert.equal(s.cash,99999)
    }
  }
}
const stock=fresh()
stock.levels=[2,0,3]
stock.stash=[100,20,40,30,10].map(base=>({name:'Battery',base}))
assert.equal(materials(stock).reserved.size,4)
act(stock,'bulk')
assert.equal(stock.cash,100)
assert.equal(stock.stash.length,4)

import {region} from './docs/events.js'
for(const zone of [0,1,2]){
  for(const roll of [.4,.99]){
    const run=fresh()
    act(run,'deploy',zone,()=>0)
    const r=run.raid
    const z=region(r)
    const advance=(i=0)=>act(run,'search',i,()=>.99)
    advance()
    advance()
    assert.equal(r.event,2)
    advance()
    act(run,'search',0,()=>roll)
    if(!r.event)advance()
    assert.equal(r.event,'secret')
    const snapshot=structuredClone(run)
    advance(1)
    assert.deepEqual(run,snapshot)
    r.bag.push({name:'Vault key',tier:3,base:315})
    advance(1)
    assert.equal(r.bag.length,0)
    assert.equal(r.found[0].name,z.cache)
    while(r.step<7&&!r.event)advance()
    assert.equal(r.event,'boss')
    assert.equal(restore(structuredClone(run)).raid.event,'boss')
    r.found=[{name:z.item,tier:2,base:110}]
    act(run,'take',0)
    advance(1)
    assert.equal(r.bag.length,0)
    assert.equal(r.found[0].name,z.trophy)
    act(run,'take',0)
    const failure=structuredClone(run)
    failure.raid.hp=1
    act(failure,'extract',0,()=>0)
    assert.deepEqual(failure.trophies,[])
    act(run,'extract',0,()=>.99)
    act(run,'bulk')
    assert.deepEqual(run.trophies,[z.trophy])
  }
}
for(const [event,id,reward] of [['convoy',2,'Fuel'],['drop',2,'Vault key'],['stranger',1,'Vault key']]){
  const run=fresh()
  act(run,'deploy',0)
  run.raid.event=event
  if(event==='stranger')run.raid.bag.push({name:'Medkit'})
  act(run,'search',id,()=>.99)
  assert.equal(run.raid.found[0].name,reward)
  assert.equal(run.raid.bag.length,0)
}

import {plans,rooms,project,capacity,count} from './docs/base.js'
const base=fresh()
base.cash=1000000
function stockUp(recipe){
  for(const [name,n] of Object.entries(recipe)){
    for(let i=0;i<n;i++)base.stash.push({name,base:30,tier:1})
  }
}
function completeRaid(steps=2,success=true){
  act(base,'deploy',0,()=>0)
  base.raid.step=steps
  return act(base,'extract',0,()=>success ? .99 : 0)
}
assert.equal(roomStatus(base,2).label,'Needs Generator')
act(base,'build',6)
assert.equal(base.base.levels[6],0)
for(const id of rooms.keys()){
  const p=project(base,id)
  stockUp(p.parts)
  assert.equal(roomStatus(base,id).label,'Build now')
  act(base,'build',id)
  assert.equal(base.base.levels[id],1)
}
base.trophies=['Cipher']
stockUp({Fuel:1})
assert.equal(roomStatus(base,2).mode,'paused')
assert.equal(roomStatus(base,1).mode,'built')
act(base,'charge',0)
assert.equal(roomStatus(base,0).label,'3 power')
assert.equal(roomStatus(base,2).mode,'built')
const startCash=base.cash
for(const [id,plan] of plans.entries()){
  stockUp(plan.parts)
  act(base,'craft',id)
  completeRaid(0)
  assert.equal(base.base.job.left,plan.time)
  for(let i=0;i<plan.time;i++)completeRaid()
  assert.equal(base.base.job,null)
  assert.ok(count(base,plan.name))
}
assert.equal(base.cash,startCash+120*3+60*6)
assert.equal(count(base,'Medkit'),2)
act(base,'charge',1)
assert.equal(base.base.power,6)
act(base,'equip',0)
act(base,'supply',0)
act(base,'supply',1)
const weather=base.base.forecast
act(base,'deploy',1)
assert.equal(base.raid.condition,weather)
assert.ok(base.raid.scanned)
assert.equal(base.raid.bag[0].name,'Medkit')
base.raid.hp=1
base.raid.step=2
act(base,'extract',0,()=>0)
assert.equal(base.base.broken,0)
act(base,'repair')
assert.ok(base.owned.includes(0))
assert.equal(count(base,'Repair Kit'),0)
for(const id of [0,3,6]){
  for(let n=1;n<10;n++){
    stockUp(project(base,id).parts)
    act(base,'build',id)
    assert.equal(base.base.levels[id],n+1)
  }
  assert.equal(project(base,id),null)
}
assert.equal(capacity(base),210)
const overflow=fresh()
overflow.stash=Array.from({length:61},()=>({name:'Soap',base:15}))
delete overflow.base
restore(overflow)
act(overflow,'deploy',0)
assert.equal(overflow.raid,null)
assert.equal(overflow.stash.length,61)
act(overflow,'sell',0)
act(overflow,'deploy',0)
assert.ok(overflow.raid)

import {earned} from './docs/stats.js'
const legacyStats=fresh()
delete legacyStats.stats
legacyStats.best=3200
legacyStats.trophies=['Wolf pin','Iron seal','Cipher']
restore(legacyStats)
assert.equal(legacyStats.stats.raids,0)
assert.deepEqual(earned(legacyStats),['High roller','Head hunter'])
const log=fresh()
function simulateExit(id,steps=3){
  act(log,'deploy',1,()=>0)
  log.raid.step=steps
  log.raid.hp=6
  log.raid.bag=[{name:'Relic',tier:3,base:310}]
  if(id===2)log.raid.bag.push({name:'Vault key',tier:3,base:315})
  if(id===3)log.cash=1000
  act(log,'extract',id,()=>.99)
}
simulateExit(0,0)
assert.equal(log.stats.raids,0)
for(let i=0;i<4;i++)simulateExit(i)
assert.equal(log.stats.loot,1240)
assert.equal(log.stats.history[2].payout,217)
assert.equal(log.stats.streak,4)
assert.ok(earned(log).includes('All exits'))
act(log,'bulk')
assert.equal(log.stats.sales,1240)
act(log,'deploy',0)
log.raid.step=4
log.raid.bag=[{base:120,tier:2,name:'Radio'}]
act(log,'extract',0,()=>0)
assert.equal(log.stats.lootLost,120)
assert.equal(log.stats.streak,0)
assert.equal(log.stats.longest,4)
for(let i=0;i<35;i++)simulateExit(1)
assert.equal(log.stats.history.length,30)
assert.equal(log.stats.raids,40)
assert.equal(log.stats.zones[1].wins,39)
assert.equal(log.stats.history[0].number,40)
assert.equal(base.stats.orders,4)

import {effects,relics,rollCase} from './docs/relics.js'
import {haul,exits} from './docs/game.js'
for(const item of relics){
  const s=fresh()
  act(s,'deploy',0,()=>0)
  act(s,'search',0,()=>.5)
  assert.equal(new Set(s.raid.offers).size,2)
  s.raid.offers=[item.name]
  act(s,'claim',0)
  act(s,'claim',0)
  assert.equal(s.raid.bag.length,1)
  assert.equal(effects(s.raid).active.length,1)
  s.raid.found=[{name:item.partner,base:20,tier:0}]
  act(s,'take',0)
  assert.equal(effects(s.raid).combos[0].combo,item.combo)
  assert.deepEqual(restore(structuredClone(s)),s)
  act(s,'drop',0)
  assert.equal(effects(s.raid).active.length,0)
  act(s,'take',0)
  const gross=haul(s)
  const payout=exits(s).payout
  const copy=structuredClone(s)
  act(copy,'extract',1)
  assert.equal(copy.cash,payout)
  assert.equal(copy.stats.loot,gross)
  act(s,'extract',0,()=>.99)
  assert.equal(total(s,s.stash),gross)
  assert.equal(s.stats.combos,1)
  assert.ok(earned(s).includes('Chain reaction'))
}
const cursed=fresh()
act(cursed,'deploy',0,()=>0)
const cr=cursed.raid
cr.step=2
cr.hp=45
cr.bag=['Medkit','Golden Skull','Blood Diamond'].map((name,i)=>({name,tier:2,base:100,brought:i===0,pos:i}))
assert.equal(haul(cursed),600)
assert.equal(risk(cursed),30)
act(cursed,'heal')
assert.equal(cr.hp,45)
cr.bag.push({name:'Soap'},{name:'Tape'})
assert.equal(risk(cursed),15)
act(cursed,'heal')
assert.equal(cr.hp,85)
cr.found=[{name:'Film'}]
rollCase(cr,()=>0)
assert.equal(cr.jackpot,true)
assert.equal(cr.found.length,3)
const doomed=fresh()
doomed.levels[2]=1
act(doomed,'deploy',0,()=>0)
doomed.raid.bag=[{name:'Golden Skull',base:120,tier:2}]
act(doomed,'extract',0,()=>0)
assert.equal(doomed.stash[0].base,120)

import {trade,contract,offer,request,discount,traders} from './docs/market.js'
const client=fresh()
delete client.market
restore(client)
client.cash=2000
trade(client,'purchase',3)
assert.equal(client.stash.length,0)
trade(client,'purchase',1)
trade(client,'purchase',1)
assert.equal(client.stash.length,1)
const premium=request(client,0).price
trade(client,'supplyDeal',0)
trade(client,'supplyDeal',0)
assert.equal(client.stats.sales,premium)
assert.equal(client.stash.length,0)
trade(client,'accept',0)
act(client,'deploy',0)
trade(client,'purchase',0)
client.raid.step=1
act(client,'extract',1)
assert.equal(client.market.cycle,0)
assert.ok(offer(client,0,1).sold)
act(client,'deploy',0)
client.raid.step=3
client.raid.bag=[{name:'Soap',base:30,tier:0}]
act(client,'extract',0,()=>0)
assert.equal(client.market.cycle,1)
assert.equal(client.market.contacts[0].progress,0)
assert.equal(offer(client,0,1).sold,false)
assert.equal(request(client,0).name,'Tape')
for(const name of ['Soap','Tape']){
  act(client,'deploy',0)
  client.raid.step=2
  client.raid.bag=[{name,base:30,tier:0}]
  act(client,'extract',1)
}
assert.equal(client.market.rewards,250)
assert.equal(client.market.contacts[0].rep,1)
assert.equal(client.stats.baseIncome,0)
assert.equal(discount(99),20)
const veteran=fresh()
for(let n=0;n<4;n++){
  for(const id of traders.keys()){
    trade(veteran,'accept',id)
    assert.equal(contract(veteran,id).index,n)
    for(let repeat=0;repeat<3 && contract(veteran,id).active;repeat++){
      act(veteran,'deploy',id===2&&n===0?0:id,()=>0)
      veteran.raid.step=6
      const names=[['Soap','Wire','Tape','Medkit'],['Medkit','Bolts','Fuel'],['Lens','Field Relay','Wire']][id]
      veteran.raid.bag=[...names,'Iron seal'].map(name=>({name,tier:1,base:25}))
      act(veteran,'extract',1)
    }
    assert.equal(veteran.market.contacts[id].rep,n+1)
  }
}
assert.ok(earned(veteran).includes('Trusted supplier'))
assert.equal(offer(veteran,0,3).locked,false)

import {missionItem} from './docs/market.js'
const tasks=fresh()
trade(tasks,'accept',0)
trade(tasks,'accept',1)
act(tasks,'deploy',0)
assert.ok(missionItem(tasks,{name:'Tape'}))
assert.ok(missionItem(tasks,{name:'Wire'}))
assert.equal(missionItem(tasks,{name:'Medkit',brought:true}),false)
assert.equal(missionItem(tasks,{name:'Soap',brought:true}),false)
assert.equal(missionItem(tasks,{name:'Sensor'}),false)
assert.equal(offer(tasks,1,2).name,'Tools')
tasks.raid.step=2
act(tasks,'extract',1)
assert.equal(offer(tasks,1,2).name,'Fuel')

// Every sector is connected and can be explored without combat.
import {edges,rank} from './docs/maps.js'
for(const zone of [0,1,2]){
  const run=fresh()
  act(run,'deploy',zone,()=>0)
  const seen=new Set([7])
  for(const i of seen){
    run.raid.map.at=i
    for(const {to,guarded} of choices(run.raid)){
      assert.ok(edges(run.raid).some(([a,b])=>a===Math.min(i,to)&&b===Math.max(i,to)))
      if(!guarded)seen.add(to)
    }
  }
  assert.equal(seen.size,8)
}
function enterDen(xp=0){
  const run=fresh()
  run.sectors[0].xp=xp
  act(run,'deploy',0,()=>0)
  act(run,'search',choices(run.raid).findIndex(site=>site.guarded))
  return run
}
{
  const run=enterDen()
  const saved=structuredClone(run)
  act(run,'extract',1)
  act(run,'fight',2)
  assert.deepEqual(run,saved)
  act(run,'fight',1,()=>.99)
  assert.equal(run.raid.map.ammo,3)
  assert.deepEqual(restore(structuredClone(run)),run)
  act(run,'fight',0,()=>.99)
  assert.ok(run.raid.found[0].tier>=2)
  assert.equal(run.raid.map.at,5)
  act(run,'search',0,()=>.99)
  act(run,'extract',1,()=>.99)
  assert.equal(run.sectors[0].xp,32)
  assert.equal(run.sectors[0].kills,1)
  assert.equal(run.sectors[1].xp,0)
  act(run,'deploy',0,()=>0)
  assert.ok(choices(run.raid).some(site=>site.shortcut))
  delete run.sectors
  delete run.raid.map
  run.raid.hp=56
  run.stats.zones[0].wins=8
  restore(run)
  assert.equal(run.sectors[0].xp,20)
  assert.equal(run.raid.hp,56)
  assert.equal(run.raid.map.at,7)
}
{
  const run=enterDen(80)
  act(run,'fight',2,()=>.99)
  assert.equal(run.raid.map.ammo,4)
  act(run,'fight',2,()=>.99)
  assert.equal(run.raid.map.ammo,4)
  run.raid.map.ammo=0
  act(run,'fight',0)
  assert.ok(run.raid.map.enemy)
  act(run,'fight',3)
  assert.equal(run.raid.map.at,7)
  assert.equal(run.raid.step,1)
  assert.equal(run.raid.found.length,0)
  const fatal=enterDen()
  fatal.raid.hp=1
  assert.equal(act(fatal,'fight',0,()=>0).survived,false)
  assert.equal(fatal.sectors[0].kills,0)
}
{
  assert.deepEqual([0,24,25,79,80,179,180].map(rank),[0,0,1,1,2,2,3])
  const run=fresh()
  run.sectors[0].xp=180
  act(run,'deploy',0,()=>0)
  act(run,'search',choices(run.raid).findIndex(site=>site.shortcut),()=>.99)
  assert.equal(run.raid.found.at(-1).name,'Filter')
  assert.ok(run.raid.map.shortcut&&run.raid.map.cache)
}

import {points,level,levels,skills} from './docs/operator.js'
import {combatOptions} from './docs/game.js'
{
  const op=fresh()
  delete op.operator
  op.stats.wins=100
  restore(op)
  assert.equal(level(op),3)
  assert.equal(points(op),1)
  act(op,'train',1)
  assert.deepEqual(op.operator.skills,[])
  act(op,'train',0)
  act(op,'train',2)
  assert.deepEqual(op.operator.skills,['Trauma care'])
  assert.equal(points(op),0)
  act(op,'train',0)
  assert.equal(points(op),1)
  op.operator.xp=levels[9]
  for(let i=0;i<6;i++)act(op,'train',i)
  assert.equal(points(op),0)
  act(op,'train',0)
  assert.deepEqual(op.operator.skills,skills.slice(0,4).map(row=>row[0]))
  act(op,'title',0)
  assert.equal(op.operator.title,'')
  act(op,'title',3)
  assert.equal(op.operator.title,'Field veteran')
  assert.ok(earned(op).includes('Field veteran'))
  act(op,'deploy',0,()=>0)
  act(op,'train',1)
  assert.equal(points(op),0)
  op.raid.hp=30
  op.raid.bag.push({name:'Medkit'})
  act(op,'heal')
  assert.equal(op.raid.hp,80)
  act(op,'search',1,()=>0)
  assert.ok(op.raid.clotted&&!op.raid.bleed)
  assert.deepEqual(restore(structuredClone(op)),op)
  assert.equal(combatOptions(op)[1].noise,2)
  assert.equal(combatOptions(op)[0].power,28)
  act(op,'search',0,()=>0)
  assert.ok(op.raid.bleed)
  const other=fresh()
  assert.equal(level(other),1)
  assert.deepEqual(other.operator.skills,[])
  other.operator.xp=160
  act(other,'train',4)
  act(other,'train',5)
  act(other,'deploy',0,()=>0)
  act(other,'search',1,()=>.99)
  const routes=choices(other.raid)
  assert.equal(routes.find(site=>site.to===0).noise,1)
  assert.equal(routes.find(site=>site.to===7).hit,4)
  act(other,'extract',1)
  assert.equal(other.operator.xp,160)
}
{
  const op=enterDen()
  act(op,'fight',1,()=>.99)
  act(op,'fight',0,()=>.99)
  act(op,'search',0,()=>.99)
  act(op,'extract',1)
  assert.equal(op.operator.xp,35)
  assert.equal(points(op),1)
  act(op,'deploy',0,()=>0)
  op.raid.step=8
  op.raid.hp=1
  act(op,'extract',0,()=>0)
  assert.equal(op.operator.xp,65)
  op.night=true
  act(op,'deploy',0,()=>0)
  op.raid.step=2
  op.raid.map.cleared=true
  op.operator.nightWins=4
  act(op,'extract',1)
  assert.equal(op.operator.xp,110)
  assert.ok(earned(op).includes('Night stalker'))
}

import {patrol,pressure,threat} from './docs/operations.js'
import {hostile} from './docs/maps.js'
for(const zone of [0,1,2]){
  const op=fresh()
  act(op,'hunt')
  act(op,'deploy',zone,()=>0)
  const r=op.raid
  assert.ok(r.ops.bounty&&r.ops.hunt&&!op.hunt)
  assert.equal(pressure(r),8)
  for(let i=0;i<8;i++){
    r.ops.index=i
    const pair=[patrol(r),patrol(r,1)].sort()
    assert.ok(edges(r).some(([a,b])=>a===pair[0]&&b===pair[1]))
  }
  r.ops.index=0
  assert.equal(patrol(r,2),r.ops.drop)
  assert.equal(threat(r),0)
  r.step=9
  assert.equal(pressure(r),17)
  r.step=3
  act(op,'search',0,()=>.99)
  assert.equal(r.ops.drop,null)
  assert.equal(patrol(r),1)
  assert.deepEqual(restore(structuredClone(op)),op)
  assert.ok(act(op,'extract',1).notes.includes('Manhunt failed · No bonus'))
  assert.equal(op.cash,0)
}
{
  const run=fresh()
  act(run,'hunt')
  act(run,'deploy',0,()=>0)
  const r=run.raid
  assert.equal(risk(run,choices(r)[1]),28)
  act(run,'search',3)
  assert.equal(r.map.enemy,hostile(r).hp)
  for(let i=0;i<2;i++)act(run,'fight',1,()=>.99)
  assert.equal(r.found[0].name,'Black tag')
  const early=structuredClone(run)
  act(early,'extract',1)
  assert.equal(early.cash,0)
  act(run,'search',1,()=>.99)
  assert.deepEqual(r.found.slice(0,2).map(x=>x.name),['Diamond','Vault key'])
  assert.equal(r.ops.drop,null)
  for(let i=0;i<2;i++)act(run,'search',0,()=>.99)
  const dead=structuredClone(run)
  dead.raid.hp=1
  act(dead,'extract',0,()=>0)
  assert.equal(dead.cash,0)
  act(run,'extract',1)
  assert.equal(run.cash,900)
  assert.deepEqual([run.stats.hunts,run.stats.bounties,run.stats.drops],[1,1,1])
  act(run,'deploy',0,()=>.95)
  assert.ok(run.raid.ops.bounty&&!run.raid.ops.hunt)
  delete run.raid.ops
  restore(run)
  assert.equal(pressure(run.raid),0)
  act(run,'search',0,()=>.99)
  act(run,'extract',1)
  assert.equal(run.cash,900)
}

// Pine Ridge uses normal route indices and keeps the same finds on reload.
import {ridgeView} from './docs/ridge.js'
for(const destination of [4,8]){
  const run=fresh()
  act(run,'deploy',0,()=>0)
  run.raid.ridge=true
  const label=(_,text)=>text
  const scene=ridgeView(run,0,'',label)
  for(const name of ['Med crate','Truck','Lookout'])assert.match(scene,new RegExp(name))
  const id=choices(run.raid).findIndex(site=>site.to===destination)
  act(run,'search',id,()=>.99)
  run.raid.drawer=4
  assert.equal(run.raid.map.at,destination)
  assert.equal(run.raid.step,1)
  assert.doesNotMatch(ridgeView(run,0,'',label),/Med crate/)
  assert.deepEqual(restore(structuredClone(run)),run)
}

import {transfer,packingPlan,packItems,space} from './docs/grid.js'
import {soundFor} from './docs/loot.js'
{
  const run=fresh()
  act(run,'deploy',0,()=>0)
  act(run,'search',1,()=>.99)
  run.raid.container='Locker'
  run.raid.closed=true
  const saved=restore(structuredClone(run))
  const r=saved.raid
  act(saved,'take',0)
  assert.deepEqual(saved,run)
  act(saved,'unseal')
  assert.equal(r.step,1)
  assert.deepEqual(r.found,run.raid.found)
  const kit=r.found[0]
  assert.equal(soundFor(kit),'fabric')
  assert.equal(transfer(r,kit,11),false)
  assert.equal(transfer(r,kit,3),true)
  assert.equal(kit.turned,true)
  assert.equal(transfer(r,kit,1),false)
  assert.equal(transfer(r,r.found[0],7),false)
  const key={name:'Vault key',base:315,tier:3}
  r.found.push(key)
  assert.ok(transfer(r,key))
  assert.equal(backpack(r).length,1)
  assert.deepEqual(restore(structuredClone(saved)),saved)
  act(saved,'drop',0)
  assert.ok(r.found.includes(kit))
  assert.equal(r.bag.length,1)
}

// Debrief values distinguish sale proceeds, lost kit and protected items.
import {debrief} from './docs/debrief.js'
{
  const run=fresh()
  run.owned=[1]
  run.kit.Weapon=1
  run.levels[2]=1
  run.stats.streak=4
  run.best=200
  act(run,'deploy',0,()=>0)
  run.raid.step=5
  run.raid.hp=1
  run.raid.bag=[{name:'Watch',tier:2,base:105},{name:'Diamond',tier:3,base:305}]
  const sale=structuredClone(run)
  const won=act(sale,'extract',1)
  assert.equal(won.previousBest,200)
  assert.equal(won.record,true)
  assert.equal(won.missing.length,0)
  const view=debrief(sale,won,()=> '')
  assert.ok(view.includes('$287')&&view.includes('+$210'))
  const lost=act(run,'extract',0,()=>0)
  assert.equal(lost.previousStreak,4)
  assert.equal(run.stats.streak,0)
  assert.equal(lost.missing[0].name,'Watch')
  assert.equal(lost.kept[0].name,'Diamond')
  const report=debrief(run,lost,()=> '')
  assert.ok(report.includes('−$1,305')&&report.includes('$305')&&report.includes('MP5'))
}

// Presentation reads the original turn and the resolved raid, even on death.
import {arena,combatTurn,outcome} from './docs/combat.js'
{
  const run=enterDen()
  const r=run.raid
  assert.match(arena(run),/opponent0/)
  assert.match(arena(run),/sidearm/)
  const shot=combatTurn(r,'fight',1)
  assert.equal(shot.rounds,3)
  act(run,'fight',1,()=>.99)
  assert.deepEqual(outcome(shot,r,0),{down:false,text:'−52 HP'})
  const final=combatTurn(r,'fight',0)
  act(run,'fight',0,()=>.99)
  assert.equal(outcome(final,r,0).down,true)
  assert.equal(combatTurn(r,'search',1),undefined)
  r.ops.bounty=true
  run.kit.Weapon=3
  assert.match(arena(run),/opponent1/)
  assert.match(arena(run),/carbine/)
  r.event='boss'
  assert.match(arena(run,true),/The Ranger/)
  assert.equal(combatTurn(r,'search',1).rounds,0)
  assert.equal(combatTurn(r,'search',0).retreat,true)
  assert.equal(combatTurn(r,'search',2).rounds,1)
}

// Every enabled marker addresses exactly one current route, including shortcuts.
import {chart} from './docs/tactical.js'
for(const zone of [0,1,2]){
  const run=fresh()
  run.sectors[zone].xp=25
  act(run,'hunt')
  act(run,'deploy',zone,()=>0)
  run.night=true
  for(let at=0;at<9;at++){
    run.raid.map.at=at
    const html=chart(run)
    const markers=[...html.matchAll(/data-action="inspect" data-id="(-?\d+)" data-site="(\d+)" (disabled|aria-pressed)/g)]
    assert.equal(markers.length,9)
    assert.match(html,/terrainMap moon/)
    assert.match(html,/class="march"/)
    const routes=choices(run.raid)
    assert.equal(markers.filter(m=>m[3]!=='disabled').length,routes.length)
    for(const [,id,site,type] of markers){
      if(type==='disabled')assert.equal(id,'-1')
      else assert.equal(routes[id].to,Number(site))
    }
  }
}

// Every upgrade changes the room, including on restored saves.
for(const id of [0,3,6]){
  const views=Array.from({length:10},(_,i)=>interior(id,i+1))
  assert.equal(new Set(views).size,10)
  assert.ok(views.every(view=>!view.includes("undefined")))
}
assert.equal(new Set([0,3,6].map(id=>interior(id,10))).size,3)
assert.doesNotMatch(interior(2,1),/expansion/)

import {huntRecord,huntStatus,goldCount} from './docs/operations.js'
{
  const s=fresh()
  const mission=(zone,night=true)=>{
    s.night=night
    act(s,'hunt')
    act(s,'deploy',zone,()=>0)
    s.raid.step=4
    s.raid.map.cleared=true
    s.raid.ops.recovered=true
    s.raid.bag.push({name:'Black tag',tier:3,base:600,pos:0})
  }
  for(const zone of [0,1,2]){
    mission(zone)
    assert.equal(huntStatus(s).grade,3)
    assert.deepEqual(act(s,'extract',1).patch,{grade:3,improved:true})
  }
  assert.equal(goldCount(restore(structuredClone(s))),3)
  assert.ok(earned(s).includes('Night hunter'))
  mission(0,false)
  assert.equal(act(s,'extract',1).patch.grade,2)
  mission(0)
  s.raid.ops.recovered=false
  assert.equal(huntStatus(s).grade,2)
  act(s,'drop',0)
  assert.deepEqual(act(s,'extract',1).patch,{grade:1,improved:false})
  mission(0)
  s.raid.step=3
  assert.equal(act(s,'extract',1).patch,undefined)
  mission(0)
  s.raid.hp=1
  assert.equal(act(s,'extract',0,()=>0).patch,undefined)
  assert.deepEqual(huntRecord(s,0),{attempts:5,wins:3,golds:1,best:3})
  act(s,'deploy',0,()=>0)
  assert.equal(huntStatus(s),null)
}

import {stageSite,pending,sealed,lootCleared} from './docs/scavenge.js'
import {landmarks,searchView} from './docs/searchView.js'
for(const zone of [0,1,2]){
  for(let at=0;at<9;at++){
    const s=fresh()
    act(s,'deploy',zone,()=>0)
    act(s,'search',0,()=>.99)
    const r=s.raid
    r.map.at=at
    r.noise=0
    const items=structuredClone(r.found),offers=structuredClone(r.offers)
    stageSite(s,()=>0)
    assert.ok(pending(r)&&sealed(r))
    assert.equal(landmarks[zone][at].length,9)
    assert.equal((searchView(r,(_,html)=>html).match(/<i style/g)||[]).length,3)
    assert.deepEqual(r.found,[])
    assert.deepEqual(r.offers,[])
    const secret=r.site.spots.findIndex(x=>x.secret)
    const free=r.site.spots.findIndex(x=>!x.cost)
    const stripped=r.site.spots.findIndex(x=>x.stripped)
    act(s,'inspectSpot',stripped)
    assert.equal(r.noise,0)
    act(s,'inspectSpot',secret)
    assert.equal(r.noise,2)
    assert.ok(r.found[0].tier>=2)
    const saved=restore(JSON.parse(JSON.stringify(s)))
    act(s,'inspectSpot',secret)
    stageSite(s,()=>.99)
    assert.deepEqual(JSON.parse(JSON.stringify(s)),saved)
    act(saved,'inspectSpot',free)
    assert.deepEqual(saved.raid.found.slice(0,items.length),items)
    assert.deepEqual(saved.raid.offers,offers)
    assert.equal(saved.raid.step,1)
    assert.equal(saved.stats.secretsFound,1)
    assert.equal(pending(saved.raid),false)
    act(saved,'search',0,()=>.99)
    assert.equal(saved.raid.site,undefined)
  }
}
{
  const s=fresh()
  act(s,'deploy',0,()=>0)
  act(s,'search',1,()=>.99)
  const r=s.raid
  stageSite(s,()=>.99)
  r.noise=5
  act(s,'inspectSpot',2)
  assert.equal(r.found.length,0)
  act(s,'inspectSpot',1)
  assert.equal(r.noise,6)
  assert.equal(s.stats.sideSearches,1)
  assert.equal(r.found.length,1)
  act(s,'inspectSpot',0)
  assert.equal(r.found[0].name,'Medkit')
  assert.equal(r.noise,6)
}

// Returning to the map must not hide an item, case or affordable search.
{
  const r={noise:5,found:[],offers:[],site:{spots:[{cost:0,open:true},{cost:1,stripped:true},{cost:2}]}}
  assert.equal(lootCleared(r),true)
  r.noise=4
  assert.equal(lootCleared(r),false)
  r.site.spots[2].open=true
  assert.equal(lootCleared(r),true)
  r.offers=['Lucky Coin']
  assert.equal(lootCleared(r),false)
  r.offers=[]
  r.found=[{name:'Vault key'}]
  assert.equal(lootCleared(r),false)
  r.found=[]
  r.closed=true
  assert.equal(lootCleared(r),false)
}

import {nextEvent} from './docs/events.js'
import {encounterArt,encounterCue} from './docs/encounters.js'
{
  const rolls=Array.from({length:1000},(_,i)=>nextEvent({step:2},()=>i/1000))
  assert.equal(rolls.filter(id=>id==='wreck').length,50)
  assert.equal(new Set(rolls).size,9)
  for(const event of new Set(rolls)){
    assert.ok(!encounterArt(event,'Test').includes('undefined'))
    for(let i=0;i<100;i++)assert.notEqual(nextEvent({step:2,lastEvent:event},()=>i/100),event)
  }
  assert.equal(encounterCue(0),'footsteps')
  assert.equal(encounterCue('wreck'),'distress')
}
for(const [event,cost,reward] of [['courier','Tape','Vault key'],['mechanic','Wire','Battery']]){
  const s=fresh()
  act(s,'deploy',0,()=>0)
  const r=s.raid
  r.event=event
  const before=structuredClone(s)
  act(s,'search',1)
  assert.deepEqual(s,before)
  r.bag.push({name:cost,tier:0,base:15,pos:0})
  act(s,'search',1,()=>.99)
  assert.equal(r.step,1)
  assert.equal(r.bag.length,0)
  assert.equal(r.found[0].name,reward)
  assert.equal(s.stats.fieldTrades,1)
  assert.equal(r.map.ammo,event==='mechanic'?9:6)
  assert.equal(restore(structuredClone(s)).raid.map.ammo,r.map.ammo)
}
for(const choice of [0,1,2]){
  const s=fresh()
  act(s,'deploy',1,()=>0)
  s.raid.event='wreck'
  act(s,'search',choice,()=>.99)
  assert.equal(s.raid.event,null)
  if(choice===0)assert.equal(s.raid.found.length,0)
  if(choice===1)assert.equal(s.raid.found[0].name,'Medkit')
  if(choice===2){
    assert.deepEqual(s.raid.found.slice(0,2).map(i=>i.name),['Gold bar','Diamond'])
    assert.equal(s.stats.goldCases,1)
    assert.equal(s.raid.bag.length,0)
  }
}

import {fieldView} from './docs/field.js'
for(let zone=0;zone<3;zone++){
  const run=fresh()
  act(run,'deploy',zone,()=>0)
  const pin=(action,body,id)=>`<button data-action="${action}" data-id="${id}">${body}</button>`
  if(zone){
    const entry=fieldView(run,pin)
    assert.equal((entry.match(/previewPath/g)||[]).length,3)
    assert.equal(run.raid.step,0)
  }
  act(run,'search',0,()=>.99)
  stageSite(run,()=>0)
  for(let at=0;at<9;at++){
    run.raid.map.at=at
    const before=structuredClone(run)
    const scene=fieldView(run,pin)
    assert.equal((scene.match(/inspectSpot/g)||[]).length,3)
    assert.ok(scene.includes('field'+zone+'.webp'))
    assert.doesNotMatch(scene,/undefined|NaN/)
    assert.deepEqual(run,before)
  }
}

// Quick packing is atomic, including when r.found itself is the input.
{
  const key={name:'Vault key'},fuel={name:'Fuel'}
  const wire=pos=>({name:'Wire',pos})
  const r={capacity:12,bag:[0,2,4,6,8,9,10,11].map(wire),found:[key,fuel]}
  const before=structuredClone(r)
  assert.equal(space(key),0)
  assert.equal(packingPlan(r,r.found).repacked,true)
  assert.deepEqual(r,before)
  assert.ok(packItems(r,r.found))
  assert.equal(r.found.length,0)
  assert.equal(new Set(r.bag.filter(x=>x!==key).flatMap(x=>cells(x))).size,12)
  assert.equal(key.pos,undefined)
  const spare={name:'Vault key'},tools={name:'Tools'}
  r.found=[tools,spare]
  const full=structuredClone(r)
  assert.equal(packItems(r,r.found),false)
  assert.equal(packItems(r,[tools],[key,fuel]),false)
  assert.equal(packItems(r,[spare,spare]),false)
  assert.equal(packItems(r,[tools],[fuel,fuel]),false)
  assert.deepEqual(r,full)
  assert.ok(packItems(r,[spare]))
  assert.ok(packItems(r,[tools],[fuel]))
  assert.deepEqual(r.found,[fuel])
  assert.ok([tools,spare,key].every(item=>r.bag.includes(item)))
  const radio={name:'Radio'}
  const fixed={capacity:4,bag:[wire(3)],found:[radio]}
  assert.equal(packItems({...fixed,closed:true},[radio]),false)
  assert.equal(packItems({...fixed,map:{enemy:{}}},[radio]),false)
  assert.equal(packingPlan(fixed,[radio]).repacked,false)
  assert.ok(packItems(fixed,[radio]))
  assert.equal(radio.turned,true)
  assert.equal(fixed.bag[0].pos,3)
}

import {activeSignal} from './docs/scavenge.js'
for(const [signal,roll,cost] of [['patrol',.2,3],['cover',.4,1]]){
  const s=fresh()
  act(s,'deploy',1,()=>0)
  act(s,'search',0,()=>.99)
  const r=s.raid
  const original=structuredClone(r.found)
  for(const [noise,event] of [[7-cost,null],[0,0],[0,'boss']]){
    const copy=structuredClone(s)
    Object.assign(copy.raid,{noise,event})
    stageSite(copy,()=>roll)
    assert.equal(activeSignal(copy.raid),undefined)
  }
  r.noise=6-cost
  stageSite(s,()=>roll)
  assert.deepEqual(r.site.spots.find(x=>!x.cost).items,original)
  const loaded=restore(JSON.parse(JSON.stringify(s)))
  assert.equal(activeSignal(loaded.raid),signal)
  const id=r.site.spots.findIndex(x=>x.signal)
  for(let i=0;i<2;i++){
    if(signal==='patrol')act(loaded,'patrol',2,()=>0)
    else act(loaded,'inspectSpot',id)
  }
  assert.equal(loaded.raid.noise,6)
  assert.equal(loaded.raid.step,1)
  assert.equal(loaded.stats.sideSearches,1)
  assert.equal(activeSignal(loaded.raid),undefined)
  if(signal==='patrol'){
    assert.equal(loaded.raid.found[0].name,'Radio')
    assert.equal(loaded.raid.found[0].tier,2)
  }
}

import {patrolRoute} from './docs/patrol.js'
for(let zone=0;zone<3;zone++){
  const s=fresh()
  act(s,'deploy',zone,()=>0)
  act(s,'search',0,()=>.99)
  stageSite(s,()=>.2)
  const r=s.raid
  for(let at=0;at<9;at++){
    r.map.at=at
    for(const wide of [false,true]){
      const [x,y,height]=patrolRoute(zone,at,wide)
      assert.ok(x>0&&x<100&&y>height&&height>0&&y<100)
    }
    const before=structuredClone(r)
    assert.ok(fieldView(s,()=>'',null).includes('data-patrol="'+zone+','+at+'"'))
    assert.deepEqual(r,before)
  }
  act(s,'patrol',0)
  assert.doesNotMatch(fieldView(s,()=>'',null),/data-patrol/)
}

import {readFileSync,readdirSync} from 'node:fs'
{
  const source=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8')
  const version=source('app.js').match(/class="release"><small>V([\d.]+)</)[1]
  const build='eod-'+version.replaceAll('.','')
  assert.ok(source('sw.js').includes("const version='"+build+"'"))
  assert.ok(source('updates.js').includes("const build='"+build+"'"))
  const cached=source('sw.js').match(/const files=\[(.*?)\]/)[1].split(',').map(x=>x.slice(1,-1))
  const runtime=readdirSync(new URL('./docs/',import.meta.url)).filter(x=>!['.nojekyll','sw.js','update.html'].includes(x))
  assert.deepEqual(cached.sort(),['./',...runtime].sort())
}

import {patrolOptions} from './docs/game.js'
{
  const base=fresh()
  act(base,'deploy',1,()=>0)
  act(base,'search',0,()=>.99)
  base.raid.noise=3
  stageSite(base,()=>.2)
  const id=base.raid.site.spots.findIndex(x=>x.signal==='patrol')
  const s=structuredClone(base)
  act(s,'inspectSpot',id)
  assert.deepEqual(s,base)
  s.raid.map.ammo=1
  const low=structuredClone(s)
  act(s,'patrol',2)
  assert.deepEqual(s,low)
  act(s,'patrol',0)
  assert.equal(s.raid.noise,1)
  assert.equal(s.raid.found.length,0)
  const hidden=structuredClone(s)
  act(s,'patrol',1,()=>0)
  assert.deepEqual(s,hidden)
  const [,sneak,engage]=patrolOptions(base)
  const geared=structuredClone(base)
  geared.raid.skills=['Backtrack','Deadeye','Controlled burst']
  geared.kit={Armor:5,Weapon:2,Optics:6}
  geared.night=true
  const [,quiet,armed]=patrolOptions(geared)
  assert.equal(quiet.chance,sneak.chance+22)
  assert.equal(armed.chance,engage.chance+23)
  assert.equal(armed.loss,21)
  assert.equal(armed.noise,2)
  act(geared,'patrol',2,()=>.99)
  assert.equal(geared.raid.hp,base.raid.hp-21)
  assert.equal(geared.raid.noise,5)
  assert.equal(geared.raid.map.ammo,4)
  assert.equal(geared.raid.found.length,0)
  for(const success of [true,false]){
    const saved=restore(JSON.parse(JSON.stringify(base)))
    act(saved,'patrol',1,()=>(sneak.chance-(success?1:0))/100)
    assert.equal(saved.raid.noise,success?3:6)
    assert.equal(saved.raid.found.length,success?1:0)
    assert.equal(saved.raid.step,1)
    assert.equal(saved.raid.map.ammo,6)
    assert.ok(sealed(saved.raid))
    assert.equal(activeSignal(saved.raid),undefined)
  }
  const victory=structuredClone(base)
  act(victory,'patrol',2,()=>0)
  assert.deepEqual(victory.raid.found.map(i=>i.name),['Radio','Sensor'])
  base.raid.hp=engage.loss
  assert.equal(act(base,'patrol',2,()=>.99).survived,false)
  assert.equal(base.raid,null)
}

// Generate patrols through the real site roll, then resume each one offline.
{
  const s=fresh()
  const roles=[
    [.49,'Scout','Radio',70,76],
    [.5,'Medic','Medkit',80,81],
    [.85,'Courier','Vault key',55,66]
  ]
  for(const [roleRoll,role,item,quiet,attack] of roles){
    act(s,'deploy',1,()=>0)
    act(s,'search',0,()=>.99)
    s.raid.noise=0
    const rolls=[.2,.2,.2,.2,.2,.2,.2,.2,roleRoll]
    stageSite(s,()=>rolls.shift()??.5)
    const spot=s.raid.site.spots.find(x=>x.signal==='patrol')
    assert.equal(spot.items[0].name,item)
    if(role==='Scout')delete spot.role
    const resumed=restore(JSON.parse(JSON.stringify(s)))
    const [,sneak,engage]=patrolOptions(resumed)
    assert.equal(sneak.type.name,role)
    assert.equal(sneak.chance,quiet)
    assert.equal(engage.chance,attack)
    const assault=structuredClone(resumed)
    act(assault,'patrol',2,()=>0)
    assert.deepEqual(assault.raid.found.map(x=>x.name),[item,'Sensor'])
    assert.equal(assault.stats.patrols[role].wins,1)
    const fatal=structuredClone(resumed)
    fatal.raid.hp=1
    act(fatal,'patrol',2,()=>.99)
    assert.equal(fatal.stats.patrols[role].fights,1)
    assert.equal(fatal.stats.history[0].contacts[0].success,false)
    act(resumed,'patrol',0)
    assert.equal(resumed.stats.patrols[role].hides,1)
    act(s,'patrol',1,()=>0)
    act(s,'patrol',1,()=>0)
    assert.equal(s.stats.patrols[role].stolen,1)
    assert.equal(s.stats.patrols[role].sneaks,1)
    assert.equal(earned(s).includes('Light fingers'),role==='Courier')
    act(s,'extract',1)
    assert.deepEqual(s.stats.history[0].contacts,[{role,action:'Sneak',success:true}])
  }
}

import {advanceWorld,fronts,outlook} from './docs/world.js'
import {siteMultiplier} from './docs/scavenge.js'
{
  for(let current=0;current<fronts.length;current++){
    const r={step:3,condition:current,front:{at:3,next:(current+1)%6},log:['Arrived'],noise:2}
    assert.equal(outlook({...r,step:2}),fronts[r.front.next][0]+' on arrival')
    advanceWorld(r,()=>.99)
    assert.equal(r.condition,(current+1)%6)
    assert.notEqual(r.front.next,r.condition)
    assert.equal(r.front.at,6)
    assert.equal(r.noise,r.condition===5?1:2)
    assert.equal(siteMultiplier({raid:r}),fronts[r.condition][2])
  }
  const s=fresh()
  act(s,'deploy',0,()=>0)
  const r=s.raid
  r.front={at:3,next:4}
  act(s,'search',0,()=>.99)
  stageSite(s,()=>.99)
  act(s,'inspectSpot',0)
  assert.equal(r.front.at,3)
  act(s,'search',0,()=>.99)
  const loaded=restore(JSON.parse(JSON.stringify(s)))
  act(loaded,'search',1,()=>.99)
  assert.equal(loaded.raid.condition,4)
  assert.equal(loaded.raid.front.at,6)
  assert.equal(r.condition,0)
}

import {routeBonus} from './docs/gear.js'
{
  const s=fresh()
  s.cash=20000
  act(s,'mod',2)
  assert.equal(s.mod,undefined)
  s.base.levels[4]=1
  s.stash=['Tape','Tools','Tape'].map(name=>({name,base:20}))
  act(s,'mod',2)
  assert.equal(s.stash.length,0)
  assert.deepEqual(s.mods,[2])
  act(s,'equip',9)
  act(s,'deploy',0,()=>0)
  assert.equal(s.raid.map.ammo,9)
  assert.equal(routeBonus(s,{to:1}),14)
  assert.equal(routeBonus(s,{to:4}),0)
  assert.equal(combatOptions(s)[0].power,44)
  s.raid.map.ammo=4
  restore(s)
  assert.equal(s.raid.map.ammo,4)
  s.kit.Weapon=0
  assert.equal(combatOptions(s)[0].noise,0)
  s.kit.Weapon=1
  assert.equal(routeBonus(s,{to:4}),12)
  s.kit.Weapon=2
  assert.equal(combatOptions(s)[1].power,81)
  s.kit.Weapon=3
  s.mods.push(0,1)
  s.mod=0
  assert.equal(patrolOptions(s)[2].noise,1)
  s.mod=1
  assert.equal(combatOptions(s)[0].power,50)
}

import {suffer} from './docs/medicine.js'
{
  const s=fresh()
  act(s,'deploy',1,()=>0)
  const r=s.raid
  const normal=choices(r)[0].noise
  suffer(r,()=>0)
  assert.equal(choices(r)[0].noise,normal+1)
  r.bag=['Soap','Tape','Golden Skull'].map((name,pos)=>({name,pos}))
  r.hp=45
  r.bleed=true
  act(s,'dress')
  assert.equal(r.hp,60)
  assert.equal(r.bleed,false)
  assert.equal(r.injury,undefined)
  assert.equal(r.bag.length,1)
  const shot=combatOptions(s)[0].power
  suffer(r,()=>.15)
  assert.equal(combatOptions(s)[0].power,shot-8)
  r.bag.push({name:'Medkit'})
  act(s,'heal')
  assert.equal(r.injury,'arm')
  r.bag.shift()
  act(s,'heal')
  assert.equal(r.injury,undefined)
  suffer(r,()=>.31)
  assert.equal(outlook(r),'Forecast lost')
  act(s,'search',0,()=>.99)
  act(s,'search',0,()=>.99)
  assert.equal(r.injury,undefined)
}

import {touching,circuits} from './docs/grid.js'
{
  const item=(name,pos,turned=false)=>({name,pos,turned,base:50,tier:1})
  assert.equal(touching(item('Soap',3),item('Tape',4)),false)
  assert.equal(touching(item('Soap',3),item('Tape',6)),false)
  assert.ok(touching(item('Battery',1,true),item('Radio',6)))
  const s=fresh()
  act(s,'deploy',2,()=>0)
  const r=s.raid
  const chance=risk(s),exit=exits(s).ambush,shot=combatOptions(s)[0].power
  r.bag=[item('Battery',1),item('Radio',0),item('Sensor',5),item('Medkit',8),item('Soap',10),item('Tools',12),item('Bolts',15)]
  r.capacity=16
  assert.equal(circuits(r.bag).length,4)
  assert.equal(risk(s),chance-8)
  assert.equal(exits(s).ambush,exit-8)
  assert.equal(combatOptions(s)[0].power,shot+6)
  r.hp=20
  act(s,'heal')
  assert.equal(r.hp,75)
  assert.equal(circuits(r.bag).length,3)
  act(s,'drop',0)
  assert.equal(circuits(r.bag).length,1)
}

import {discovery,exhibits,collected} from './docs/collection.js'
{
  const s=fresh()
  const rolls=[0,.02,.03,.035,.037]
  for(const [i,[name]] of exhibits.entries()){
    act(s,'deploy',0,()=>0)
    act(s,'search',0,()=>.99)
    const r=s.raid
    const item=discovery(r,1,()=>rolls[i])
    assert.equal(item.name,name)
    assert.equal(discovery(r,1,()=>.038),undefined)
    r.bag.push(item)
    act(s,'extract',1)
    assert.equal(collected(s),i+1)
    assert.equal(s.catalog[name].raid,i+1)
  }
  assert.ok(earned(s).includes('Archivist'))
  act(s,'deploy',0,()=>0)
  act(s,'search',0,()=>.99)
  stageSite(s,()=>0)
  const r=s.raid
  act(s,'inspectSpot',r.site.spots.findIndex(x=>!x.cost))
  assert.equal(r.found.at(-1).name,'Antique Compass')
  act(s,'take',r.found.length-1)
  s.levels[2]=1
  act(s,'extract',0,()=>0)
  assert.equal(s.catalog['Antique Compass'].count,1)
}

import {modes,bonusValue,extraRisk} from './docs/modes.js'
{
  for(let mode=1;mode<modes.length;mode++){
    const s=fresh()
    s.cash=20000
    s.levels[2]=3
    act(s,'equip',6)
    act(s,'night')
    act(s,'hunt')
    act(s,'mode',mode)
    act(s,'deploy',0,()=>0)
    const r=s.raid
    assert.equal(r.mode,mode)
    assert.equal(s.mode,0)
    assert.ok(!r.ops.hunt)
    if(mode===1){
      assert.equal(extraRisk(r),12)
      assert.equal(hostile(r).hp,75)
    }
    if(mode===4){
      assert.deepEqual(s.kit,{})
      assert.equal(s.night,false)
    }
    r.step=4
    if(mode===2){
      advanceWorld(r,()=>.5)
      assert.equal(r.condition,3)
      assert.equal(r.front,undefined)
    }
    if(mode===5)assert.equal(bonusValue(r),1.6)
    r.bag=[{name:'Wire',base:10,tier:0,pos:0}]
    const copy=restore(JSON.parse(JSON.stringify(s)))
    const loss=act(copy,'extract',0,()=>0)
    assert.equal(loss.survived,false)
    assert.equal(loss.kept.length,mode===3?0:1)
    if(mode===4){
      assert.equal(copy.kit.Optics,6)
      assert.equal(copy.night,true)
    }
    const cash=s.cash
    act(s,'extract',1)
    assert.equal(s.stats.modes[mode].deepest,4)
    assert.equal(s.stats.modes[mode].wins,1)
    assert.equal(s.cash,cash+7+(mode===4?850:0))
  }
}

import {assignment,readyForExit,factions,chapter} from './docs/factions.js'
{
  const s=fresh()
  for(let id=0;id<3;id++){
    act(s,'enlist',id)
    for(let task=0;task<3;task++){
      const current=assignment(s)
      assert.equal(current.step,task)
      act(s,'deploy',id,()=>0)
      const r=s.raid
      r.step=5
      r.map.cleared=true
      r.map.path.push(4,2)
      r.contacts=[{action:'Sneak',success:true}]
      r.bag=current.items.map(name=>({name,tier:1,base:50,brought:true}))
      if(current.items.length)assert.equal(readyForExit(s),false)
      r.bag.forEach(i=>delete i.brought)
      assert.ok(readyForExit(s))
      const death=structuredClone(s)
      act(death,'extract',0,()=>0)
      assert.equal(chapter(death,id),task)
      const cash=s.cash
      act(s,'extract',1)
      assert.equal(s.cash,cash+current.reward+Math.floor(r.bag.length*50*.7))
      assert.equal(chapter(s,id),task+1)
      if(task<2){
        act(s,'enlist',(id+1)%3)
        act(s,'enlist',id)
      }
    }
    assert.equal(assignment(s),undefined)
    assert.ok(earned(s).includes(factions[id].title))
  }
}

import {loadSlot,writeSlot} from './docs/saves.js'
{
  const data=new Map()
  const store={getItem:key=>data.get(key)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
  let count=0
  const load=id=>loadSlot(store,id,()=>count++)
  const s=fresh()
  act(s,'deploy',2,()=>.5)
  assert.equal(writeSlot(store,0,s),true)
  writeSlot(store,3,fresh())
  data.set('eod-v1','{')
  assert.deepEqual(load(0),s)
  assert.equal(count,1)
  assert.equal(load(3).raid,null)
  assert.equal(load(2),null)
  writeSlot(store,0,fresh())
  data.delete('eod-v1')
  assert.equal(load(0).raid,null)
  data.set('eod-v1-copy','{}')
  assert.throws(()=>load(0))
  const full={...store,setItem(k,v){
    if(k.endsWith('-copy'))throw new Error('Full')
    data.set(k,v)
  }}
  assert.equal(writeSlot(full,0,s),false)
  assert.deepEqual(load(0),s)
  assert.ok(!data.has('eod-v1-copy'))
  for(const [zone,expected] of [1,1.25,1.75].entries()){
    assert.equal(siteMultiplier({raid:{zone,condition:0}}),expected)
  }
}

import {journey,collectChapters} from './docs/chapters.js'
{
  const s=fresh()
  assert.equal(journey(s).cleared,0)
  assert.equal(collectChapters(s),'')
  Object.assign(s.stats,{moves:30,wins:15,items:60,sales:500,night:1,bosses:3})
  s.stats.zones.forEach(z=>z.wins=5)
  s.stats.rarities[3]=10
  s.best=1500
  s.owned=[0]
  s.market.contacts[0].rep=1
  s.campaign={progress:[1,0,0]}
  s.catalog={'Antique Compass':{count:1}}
  s.trophies=['Wolf pin','Iron seal']
  s.sectors.forEach(z=>{z.kills=1;z.visited=Array.from({length:9},(_,i)=>i)})
  assert.equal(journey(s).cleared,1)
  act(s,'deploy',0,()=>0)
  assert.equal(collectChapters(s),'')
  act(s,'extract',1,()=>0)
  assert.ok(collectChapters(s))
  assert.equal(s.cash,350)
  assert.equal(s.operator.xp,10)
  s.base.levels.fill(1)
  s.owned=[]
  s.base.broken=0
  const old=restore(JSON.parse(JSON.stringify(s)))
  assert.equal(journey(old).pending.length,7)
  assert.ok(collectChapters(old))
  assert.equal(old.cash,13600)
  assert.equal(old.operator.xp,225)
  assert.equal(journey(old).current,undefined)
  assert.equal(collectChapters(restore(JSON.parse(JSON.stringify(old)))),'')
  assert.equal(journey(fresh()).pending.length,0)
}

import {assets,recordWealth,ledger,dress,styleGoal} from './docs/wealth.js'
{
  const s=fresh()
  s.cash=1000000
  s.stash=[{name:'Wire',base:25,tier:0}]
  s.levels=[2,0,0]
  s.base.levels[0]=2
  recordWealth(s)
  const start=assets(s).worth
  assert.equal(start,1001725)
  for(const id of [0,2,4,7,6])act(s,'equip',id)
  assert.equal(assets(s).worth,start)
  assert.equal(assets(s).stored,350)
  assert.equal(ledger(s).title,'Millionaire')
  dress(s,'uniform',1)
  assert.equal(s.uniform,undefined)
  s.styleGoal=1
  assert.match(styleGoal(s),/0\/10/)
  s.stats.wins=10
  dress(s,'uniform',1)
  dress(s,'accent',1)
  assert.equal(s.uniform,1)
  assert.equal(s.accents,2)
  assert.match(styleGoal(s),/Ready/)
  recordWealth(s)
  const loss=assets(s).equipped
  act(s,'deploy',0,()=>0)
  s.raid.hp=1
  s.raid.bleed=true
  const loaded=restore(JSON.parse(JSON.stringify(s)))
  const result=act(loaded,'search',0,()=>0)
  recordWealth(loaded,result)
  assert.equal(result.change,-loss)
  assert.equal(ledger(loaded).title,'Millionaire')
  assert.equal(loaded.accents,2)
  assert.equal(assets(loaded).stored,350)
  assert.deepEqual(loaded.wealth.history,[start,start-loss])
  for(let i=0;i<35;i++)recordWealth(loaded,{notes:[]})
  assert.equal(loaded.wealth.history.length,21)
  assert.equal(fresh().wealth,undefined)
}

import {fieldGear,mastered,guaranteed} from './docs/fieldGear.js'
import {healing} from './docs/operator.js'
{
  const s=fresh()
  assert.equal(levels.length,50)
  for(const [i,xp] of levels.entries()){
    s.operator.xp=xp
    assert.equal(level(s),i+1)
    assert.equal(capacity(s),60+5*[20,30,40,50].filter(n=>i+1>=n).length)
  }
  assert.equal(points(s),8)
  s.operator.xp+=10000
  assert.equal(level(s),50)
  s.styleGoal=5
  assert.match(styleGoal(s),/Ghost mask/)
  s.styleGoal=6
  assert.match(styleGoal(s),/Gold watch/)
  dress(s,'uniform',5)
  assert.equal(s.uniform,5)
  for(let i=6;i<12;i++)act(s,'train',i)
  assert.equal(points(s),2)
  act(s,'deploy',1,()=>0)
  const plain=fresh()
  act(plain,'deploy',1,()=>0)
  assert.equal(s.raid.map.ammo,7)
  assert.equal(risk(s),risk(plain)-8)
  assert.equal(exits(s).ambush,exits(plain).ambush-6)
  assert.ok(choices(s.raid).every((a,i)=>a.noise===Math.max(0,choices(plain.raid)[i].noise-2)))
  assert.equal(patrolOptions(s)[1].chance,patrolOptions(plain)[1].chance+6)
  assert.equal(patrolOptions(s)[2].chance,patrolOptions(plain)[2].chance+6)
}
{
  function defeat(s,id,roll){
    act(s,'deploy',id,()=>.99)
    const r=s.raid
    // Jump to the last guard exchange in each sector.
    r.map.enemy=1
    act(s,'fight',0,()=>roll)
    assert.ok(r.map.cleared)
    return r
  }
  for(const [id,g] of fieldGear.entries()){
    const s=fresh()
    s.cash=1000000
    act(s,'fieldEquip',id)
    assert.equal(s.operator.fitted,undefined)
    for(let i=0;i<3;i++){
      assert.equal(defeat(s,id,.99).fieldRoll,false)
      act(s,'extract',1)
    }
    assert.ok(guaranteed(s,id))
    const r=defeat(s,id,.99)
    assert.equal(r.fieldRoll,true)
    r.noise=0
    const loaded=restore(JSON.parse(JSON.stringify(s)))
    assert.equal(loaded.raid.fieldRoll,true)
    act(loaded,'extract',1)
    assert.ok(mastered(loaded,id))
    assert.ok(earned(loaded).includes(g.title))
    assert.deepEqual(loaded.operator.fieldKit,[id])
    assert.equal(guaranteed(loaded,id),false)
    act(loaded,'fieldEquip',id)
    act(loaded,'mode',4)
    act(loaded,'deploy',0,()=>0)
    assert.equal(loaded.raid.device,undefined)
    act(loaded,'extract',1)
    const xp=loaded.operator.xp
    defeat(loaded,id,.2)
    act(loaded,'extract',1)
    assert.equal(loaded.operator.xp,xp+30)
    act(loaded,'deploy',2,()=>0)
    assert.equal(loaded.raid.device,id)
    if(id===0)assert.equal(healing(loaded.raid),55)
    if(id===1)assert.equal(loaded.raid.map.ammo,9)
    if(id===2)assert.equal(exits(loaded).ambush,28)
    loaded.raid.hp=1
    act(loaded,'extract',0,()=>0)
    assert.deepEqual(loaded.operator.fieldKit,[])
    assert.equal(loaded.operator.fitted,undefined)
    assert.ok(mastered(loaded,id))
  }
  const dead=fresh()
  defeat(dead,0,.2).hp=1
  act(dead,'extract',0,()=>0)
  assert.equal(dead.operator.fieldKit,undefined)
  const hurt=fresh()
  defeat(hurt,0,.2).hp=40
  act(hurt,'extract',1)
  assert.deepEqual(hurt.operator.fieldKit,[0])
  assert.equal(mastered(hurt,0),false)
}
