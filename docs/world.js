// Stable IDs are shared with older saves and the Intel Center.
export const fronts=[
  ['Clear',0,1,'Normal visibility'],
  ['Crossfire',10,1.5,'+10 risk · +50% loot value'],
  ['Fog',-5,1,'−5 risk · Noise costs 10 risk per point'],
  ['Blackout',6,1.25,'+6 risk · +25% loot value'],
  ['Military surge',14,1.75,'+14 risk · +75% loot value'],
  ['Storm',0,1,'Thunder removes 1 noise on arrival']
]
export const conditions=fronts.map(([name,,,effect])=>name+' · '+effect)
const next=(current,random)=>{
  const pool=[0,1,2,3,4,5].filter(i=>i!==current)
  return pool[Math.floor(random()*pool.length)]
}
export function forecast(r,random){
  r.front={at:r.step+3,next:next(r.condition,random)}
}
export function advanceWorld(r,random){
  // A move resolves against the forecast shown before the player chose it.
  // New conditions affect loot on arrival and all subsequent choices.
  if(r.mode===2)return
  if(!r.front)forecast(r,random)
  if(r.step>=r.front.at){
    r.condition=r.front.next
    forecast(r,random)
    r.changedAt=r.step
    r.log[0]+=' · '+fronts[r.condition][0]
  }
  if(r.condition===5)r.noise=Math.max(0,r.noise-1)
}
export function outlook(r){
  if(r.injury==='head')return 'Forecast lost'
  if(!r.front)return ''
  const left=r.front.at-r.step
  return fronts[r.front.next][0]+(left===1?' on arrival':' in '+left+' moves')
}
