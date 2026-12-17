// Adjacent sites shared by all sectors. Patrols turn back at the ends.
const circuit=[2,1,4,3,6,3,4,1]
export const targets=['Jackal','Anvil','Specter']
export function deployOps(s,random){
  const hunt=!!s.hunt
  s.hunt=false
  const index=Math.floor(random()*circuit.length)
  return {hunt,index,bounty:hunt||random()>.8,drop:hunt||random()>.6?circuit[(index+2)%circuit.length]:null}
}
export const patrol=(r,ahead=0)=>circuit[(r.ops.index+ahead)%circuit.length]
export const threat=r=>r.ops?Math.min(3,Math.floor(r.step/3)):0
export const pressure=r=>threat(r)*3+(r.ops?.hunt?8:0)
export const patrolRisk=r=>18+4*threat(r)
export function routeIntel(r,site){
  if(!r.ops)return site
  const exposed=site.to===patrol(r),drop=site.to===r.ops.drop
  return {...site,exposed,drop,hit:site.hit+(exposed?patrolRisk(r):0)+(drop?8:0)}
}
export function advance(r,site){
  const o=r.ops
  if(!o)return
  if(site.drop){
    o.recovered=true
    o.drop=null
    r.found.unshift({name:'Diamond',tier:3,base:380},{name:'Vault key',tier:3,base:315})
  }
  if(site.guardedReward&&o.bounty)r.found.unshift({name:'Black tag',tier:3,base:600})
  if(r.step===4&&o.drop!=null){
    o.drop=null
    r.log[0]+=' · Drop lost'
  }
  o.index=(o.index+1)%circuit.length
}
export function settleOps(s,survived){
  const r=s.raid,o=r.ops,t=s.stats
  if(!o)return []
  if(o.recovered)t.drops=(t.drops??0)+1
  if(o.bounty&&r.map.cleared)t.bounties=(t.bounties??0)+1
  if(!o.hunt)return []
  const record=huntRecord(s,r.zone)
  t.zones[r.zone].hunt=record
  record.attempts++
  const {grade}=huntStatus(s)
  if(!survived||!grade)return ['Manhunt failed · No bonus']
  record.wins++
  if(grade===3)record.golds++
  o.patch={grade,improved:grade>record.best}
  record.best=Math.max(record.best,grade)
  s.cash+=900
  t.hunts=(t.hunts??0)+1
  return ['Manhunt complete · +$900']
}

// Evaluate before settlement so the extraction preview and reward cannot drift.
export const grades=['Unranked','Bronze','Silver','Gold']
export function huntStatus(s){
  const r=s.raid
  if(!r?.ops?.hunt)return null
  const tag=r.bag.some(item=>item.name==='Black tag')
  const complete=r.map.cleared&&r.step>=4
  const grade=!complete?0:!tag?1:s.night&&r.ops.recovered?3:2
  const missing=!r.map.cleared?'Target alive':r.step<4?(4-r.step)+' more moves needed':''
  return {tag,grade,missing}
}
export function huntRecord(s,zone){
  return s.stats.zones[zone].hunt??{attempts:0,wins:0,golds:0,best:0}
}
export function goldCount(s){
  return targets.filter((_,zone)=>huntRecord(s,zone).best===3).length
}
