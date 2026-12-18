// Field equipment is separate from tradable loot. One slot, one copy per type.
export const fieldGear=[
  {name:'Rescue injector',icon:'Medkit',effect:'+10 HP per Medkit',elite:'+15 HP per Medkit',title:'Lifeguard',goal:'Leave with 70+ HP',test:r=>r.hp>=70},
  {name:'Belt loader',icon:'Tools',effect:'+2 starting rounds',elite:'+3 starting rounds',title:'Steel nerves',goal:'Leave with 2+ rounds',test:r=>r.map.ammo>=2},
  {name:'Signal jammer',icon:'Sensor',effect:'−8 trail ambush risk',elite:'−12 trail ambush risk',title:'Radio silence',goal:'Leave with 0–2 noise',test:r=>r.noise<=2}
]
export const secured=(s,id)=>s.operator.recovered?.[id]??0
export const mastered=(s,id)=>!!s.operator.trials?.[id]
export const guaranteed=(s,id)=>(s.sectors[id].misses??0)>=3
export function fitFieldGear(s,id){
  if(s.raid||!fieldGear[id]||!s.operator.fieldKit?.includes(id))return
  if(s.operator.fitted===id)delete s.operator.fitted
  else s.operator.fitted=id
}
export function rollFieldGear(s,random){
  const r=s.raid
  if(!r.map.cleared||r.fieldRoll!=null)return
  r.fieldRoll=guaranteed(s,r.zone)||random()<.25
  if(r.fieldRoll)r.log.unshift(fieldGear[r.zone].name+' found · Extract alive')
}
export function settleFieldGear(s,survived){
  const r=s.raid,o=s.operator,id=r.zone,g=fieldGear[id],notes=[]
  if(!survived&&r.device!=null){
    o.fieldKit=o.fieldKit.filter(i=>i!==r.device)
    delete o.fitted
    notes.push('Lost · '+fieldGear[r.device].name)
  }
  if(r.fieldRoll==null)return notes
  const sector=s.sectors[id]
  if(!r.fieldRoll){
    sector.misses=(sector.misses??0)+1
    if(guaranteed(s,id))notes.push('Next guard here · Guaranteed '+g.name)
    return notes
  }
  sector.misses=0
  if(!survived)return [...notes,g.name+' left behind']
  o.fieldKit??=[]
  o.recovered??=[0,0,0]
  o.recovered[id]++
  if(!o.fieldKit.includes(id)){
    o.fieldKit.push(id)
    notes.push('Recovered · '+g.name+' · Operator → Field')
  }else{
    r.duplicateXP=30
    notes.push('Duplicate '+g.name+' · 30 bonus XP included')
  }
  if(!mastered(s,id)&&g.test(r)){
    o.trials??=[false,false,false]
    o.trials[id]=true
    notes.push('Trial complete · '+g.title+' · '+g.elite)
  }
  return notes
}

export const trialGoal=(s,id)=>mastered(s,id)?'Mastered · '+fieldGear[id].title:fieldGear[id].goal
export function dropStatus(s){
  const r=s.raid
  if(!r.fieldRoll)return ''
  const g=fieldGear[r.zone]
  const goal=mastered(s,r.zone)?'':g.goal+(g.test(r)?' ✓':'')
  return '<div class="directive"><small>Field gear · Extract alive</small>'+g.name+' · '+(goal||g.title)+'</div>'
}
