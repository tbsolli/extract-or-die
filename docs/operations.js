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
  if(!survived||!r.map.cleared||r.step<4)return ['Manhunt failed · No bonus']
  s.cash+=900
  t.hunts=(t.hunts??0)+1
  return ['Manhunt complete · +$900']
}
