import {gear,kitValue} from './gear.js'
import {rooms} from './base.js'
import {price,total} from './game.js'
import {level} from './operator.js'
import {rank,thresholds} from './maps.js'

export const milestones=[
  [10000,'Scavenger'],[50000,'Survivor'],[100000,'Contractor'],[250000,'Mercenary'],
  [500000,'Warlord'],[1000000,'Millionaire'],[5000000,'Kingpin'],[10000000,'Shadow Elite']
]
export const money=n=>'$'+n.toLocaleString('en-US')
export const signed=n=>(n<0?'−':n>0?'+':'')+money(Math.abs(n))

// Count each owned item once. Room prices rise linearly, facilities geometrically.
export function assets(s){
  const equipped=kitValue(s)
  const stored=s.owned.filter(id=>!Object.values(s.kit).includes(id)).reduce((n,id)=>n+gear[id][1],0)
  const stash=total(s,s.stash)
  const hideout=s.base.levels.reduce((n,l,i)=>n+rooms[i].cost*l*(l+1)/2,0)
    +s.levels.reduce((n,l)=>n+(price(l)-price(0))/2,0)
  return {cash:s.cash,stash,equipped,stored,hideout,worth:s.cash+stash+equipped+stored+hideout}
}

export function ledger(s){
  const {worth}=assets(s)
  const peak=Math.max(s.wealth?.peak??0,worth)
  const tier=milestones.filter(([value])=>peak>=value).length
  return {peak,title:milestones[tier-1]?.[1]??'Rookie',next:milestones[tier]}
}

// Snapshot before supplies leave the stash. Never value loose raid loot.
export function recordWealth(s,result){
  if(s.raid)return
  const {worth}=assets(s)
  const w=s.wealth??={peak:0,history:[]}
  const previous=w.peak
  w.peak=Math.max(previous,worth)
  if(result){
    if(w.departure!=null){
      result.change=worth-w.departure
      w.last=result.change
      if(!w.history.length)w.history.push(w.departure)
    }else delete w.last
    w.history.push(worth)
    w.history=w.history.slice(-21)
    const earned=milestones.filter(([value])=>previous<value&&value<=worth)
    if(earned.length)result.notes.unshift('New wealth rank · '+earned.at(-1)[1])
  }
  w.departure=worth
}

export const uniforms=s=>[
  ['Field','Standard issue',true],
  ['Woodland',Math.min(10,s.stats.wins)+'/10 escapes',s.stats.wins>=10],
  ['Desert',Math.min(25,s.stats.wins)+'/25 escapes',s.stats.wins>=25],
  ['Black Ops',Math.min(20,s.stats.night)+'/20 night escapes',s.stats.night>=20],
  ['Winter','Relay Station · '+Math.min(thresholds[3],s.sectors[2].xp)+'/'+thresholds[3]+' XP',rank(s.sectors[2].xp)>=3],
  ['Elite','Operator level '+level(s)+'/50',level(s)>=50]
]
export const accents=s=>[
  ['Ghost mask',s.trophies.length+'/3 boss trophies',s.trophies.length>=3],
  ['Gold watch',money(Math.min(1000000,ledger(s).peak))+' / $1M',ledger(s).peak>=1000000]
]
export function dress(s,action,id){
  if(s.raid)return
  if(action==='uniform'&&uniforms(s)[id]?.[2])s.uniform=id
  if(action==='accent'&&accents(s)[id]?.[2])s.accents=(s.accents??0)^(1<<id)
}

// Preserve tracked accessory IDs 5 and 6 from V1.2.
export const styleId=(action,i)=>action==='accent'?i+5:i===5?7:i
export function styleGoal(s){
  const id=s.styleGoal
  const item=id===5||id===6?accents(s)[id-5]:uniforms(s)[id===7?5:id]
  return item?item[0]+' · '+(item[2]?'Ready to wear':item[1]):''
}
