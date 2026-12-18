// Each dealer represents one faction. A chapter is judged on extraction once.
export const factions=[
  {name:'Lifeline',title:'First responder',missions:[
    ['Supply run','The clinic is out of dressings. Bring what you can.','Bring out Soap or Tape',({has})=>has('Soap','Tape'),['Soap','Tape']],
    ['Cold chain','The field hospital still has usable supplies.','Visit Infirmary, Clinic or Aid station and bring out a found Medkit',({r,has})=>r.map.path.includes(4)&&has('Medkit'),['Medkit']],
    ['Last ambulance','We need someone who can walk back out of the woods.','Escape Pine Ridge after 5 moves with 70+ HP and no bleeding',({r})=>r.zone===0&&r.step>=5&&r.hp>=70&&!r.bleed]
  ]},
  {name:'Foundry',title:'Iron hand',missions:[
    ['Scrap metal','The first generator only needs a new coil.','Bring out Wire and Bolts',({has})=>has('Wire')&&has('Bolts'),['Wire','Bolts']],
    ['Restart','The assembly line has been silent for years.','Bring out Tools or Fuel from Iron Works',({r,has})=>r.zone===1&&has('Tools','Fuel'),['Tools','Fuel']],
    ['Take the gantry','The crew refuses to return while the guard is alive.','Defeat the Iron Works guard and escape after 4 moves',({r})=>r.zone===1&&r.map.cleared&&r.step>=4]
  ]},
  {name:'Nightwatch',title:'Ghost signal',missions:[
    ['Open channel','Someone keeps broadcasting from an abandoned tower.','Bring out a Radio or Sensor',({has})=>has('Radio','Sensor'),['Radio','Sensor']],
    ['Blind spot','Get close enough to read a patrol frequency.','Use Sneak successfully and escape',({r})=>r.contacts?.some(c=>c.action==='Sneak'&&c.success)],
    ['Final transmission','Reach the dome. Send our coordinates before the convoy leaves.','Visit Radar dome in Relay Station and escape at noise 0–2',({r})=>r.zone===2&&r.map.path.includes(2)&&r.noise<=2]
  ]}
]
export const chapter=(s,id)=>s.campaign?.progress[id]??0
export function assignment(s,id=s.campaign?.active){
  const group=factions[id],step=chapter(s,id)
  if(!group||step>=group.missions.length)return
  const [title,story,goal,test,items=[]]=group.missions[step]
  return {title,story,goal,test,items,step,group,reward:[350,700,1400][step]}
}
export function enlist(s,id){
  if(s.raid||!assignment(s,id))return
  s.campaign??={progress:factions.map(()=>0)}
  s.campaign.active=id
}
export function readyForExit(s){
  const job=assignment(s),r=s.raid
  if(!job||!r||r.step<2)return false
  return !!job.test({r,has:(...names)=>r.bag.some(item=>!item.brought&&names.includes(item.name))})
}
export function settleFaction(s,survived){
  if(!survived||!readyForExit(s))return []
  const job=assignment(s)
  const campaign=s.campaign
  s.cash+=job.reward
  campaign.progress[campaign.active]++
  const notes=[job.group.name+' · '+job.title+' +$'+job.reward]
  const next=assignment(s)
  if(next)notes.push('Next · '+next.goal)
  else{
    delete campaign.active
    notes.push('Service title · '+job.group.title)
  }
  return notes
}
