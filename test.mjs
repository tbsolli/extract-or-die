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
