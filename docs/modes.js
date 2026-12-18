// A selection applies to one deployment. Manhunt is a separate operation.
export const modes=[
  {name:'Standard',info:'Normal sector rules'},
  {name:'Lockdown',info:'+12 risk · Guards +20 HP · Loot ×1.4'},
  {name:'Blackout',info:'Permanent darkness · +6 risk · Loot ×1.25'},
  {name:'Ironman',info:'No Safe box · Loot ×1.35'},
  {name:'Zero to Hero',info:'Free kit only · Escape after 4 moves for $850'},
  {name:'Endless',info:'+3 risk per completed move · Each move adds 15% to new loot, up to ×3'}
]
export const rule=r=>modes[r?.mode]||modes[0]
export const protection=s=>s.raid?.mode===3?0:s.levels[2]
export const extraRisk=r=>r.mode===1?12:r.mode===5?3*r.step:0
export const bonusValue=r=>r.mode===1?1.4:r.mode===3?1.35:r.mode===5?Math.min(3,1+.15*r.step):1
export function deployMode(s){
  const r=s.raid
  if(!modes[s.mode]||!s.mode)return
  r.mode=s.mode
  s.mode=0
  if(r.mode===2)r.condition=3
  if(r.mode===4){
    r.reserve={kit:s.kit,night:s.night}
    s.kit={}
    s.night=false
    s.base.forecast=null
  }
}
export function settleMode(s,survived){
  const r=s.raid
  if(!r.mode||!r.step)return []
  const stats=s.stats.modes??={}
  const row=stats[r.mode]??={attempts:0,wins:0,best:0,deepest:0}
  row.attempts++
  if(!survived)return []
  row.wins++
  const notes=[]
  if(r.step>row.deepest){
    row.deepest=r.step
    notes.push(rule(r).name+' · New depth record · '+r.step+' moves')
  }
  row.best=Math.max(row.best,s.stats.history[0].amount)
  if(r.mode===4&&r.step>=4){
    s.cash+=850
    notes.push('Zero to Hero · +$850')
  }
  return notes
}
