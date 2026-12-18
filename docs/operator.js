import {factions,chapter} from './factions.js'
import {collected} from './collection.js'
// Operator XP spans sectors. Skill IDs are saved by name, independent of UI order.
export const levels=[0,30,85,160,260,390,550,750,1000,1300]
export const level=s=>levels.filter(x=>x<=s.operator.xp).length
export const points=s=>[2,4,7,10].filter(n=>n<=level(s)).length-s.operator.skills.length
export const branches=['Medicine','Combat','Exploration']
export const skills=[
  ['Trauma care','Medkits restore 50 HP instead of 40.'],
  ['Clotting agent','Prevent the first bleed each raid.'],
  ['Controlled burst','Burst and Engage add 2 noise instead of 3.'],
  ['Deadeye','Single shots deal 6 extra damage. Engage gains 8 percentage points.'],
  ['Backtrack','Revisits add 4 risk points instead of 10. Sneak gains 12 percentage points.'],
  ['Safecracker','Vault routes generate 2 less noise.']
]
export const trained=(r,name)=>r.skills?.includes(name)
export const healing=r=>trained(r,'Trauma care')?50:40
export const newOperator=stats=>({xp:Math.min(85,(stats?.wins??0)*5),skills:[],title:''})
export function train(s,id){
  if(s.raid||!skills[id])return
  const list=s.operator.skills,name=skills[id][0]
  if(list.includes(name)){
    if(id%2===0&&list.includes(skills[id+1][0]))return
    list.splice(list.indexOf(name),1)
  }else if(points(s)>0&&(id%2===0||list.includes(skills[id-1][0])))list.push(name)
}
export function challenges(s){
  return [
    ['Cartographer','Visit all 27 map sites',s.sectors.reduce((n,z)=>n+z.visited.length,0),27,'Lens'],
    ['Bounty hunter','Defeat a guard in every sector',s.sectors.filter(z=>z.kills).length,3,'Wolf pin'],
    ['Night stalker','Extract after 5 night guard victories',s.operator.nightWins??0,5,'Night vision'],
    ['Field veteran','Reach operator level 10',level(s),10,'Iron seal'],
    ['Archivist','Recover all five Collection Room finds',collected(s),5,'Antique Compass'],
    ...factions.map((f,id)=>[f.title,'Complete '+f.name,chapter(s,id),f.missions.length,['Medkit','Tools','Radio'][id]])
  ]
}
export function selectTitle(s,id){
  const row=challenges(s)[id]
  if(!s.raid&&row&&row[2]>=row[3])s.operator.title=s.operator.title===row[0]?'':row[0]
}
export function settleOperator(s,survived){
  const r=s.raid,o=s.operator
  if(r.step<2)return []
  const previous=level(s),free=points(s)
  const gain=5*Math.min(6,r.step)+(r.map.cleared?10:0)+(r.trophy?20:0)+(survived?(s.night?25:15):0)
  if(survived&&s.night&&r.map.cleared)o.nightWins=(o.nightWins??0)+1
  o.xp+=gain
  const notes=['Operator +'+gain+' XP · '+o.xp+' total']
  if(previous!==level(s))notes.push('Level '+level(s)+(points(s)>free?' · New skill point':''))
  return notes
}
