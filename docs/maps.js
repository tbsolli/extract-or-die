import {linked} from './grid.js'
import {targets} from './operations.js'
import {trained} from './operator.js'
import {effect,hasMod} from './gear.js'

export const sectors=[
  ['Ranger vault','North camp','Fire tower','Logging road','Infirmary','Wolf den','Trailhead','South ridge','Gun shed'],
  ['Strongroom','Mill yard','Furnace','Scrapyard','Clinic','Gantry','Rail siding','South gate','Armory'],
  ['Data vault','East camp','Radar dome','Motor pool','Aid station','Uplink','Cable pit','Landing pad','Barracks']
]
// Row-major map, entry at 7. The guarded outpost is always optional.
const links=[
  [[1,3,4],[0,2,4],[1,5,4],[0,6,4],[1,3,5,7,0,2,6,8],[2,4,8,7],[7,3,4],[6,4,8,5],[7,4,5]],
  [[1,3],[0,2,4],[1,5],[6,0,4],[1,3,8],[2,7,8],[7,3],[6,8,5],[7,4,5]],
  [[1,4],[0,2,4],[1,5],[6,4],[1,3,5,7,0],[2,4,8],[7,3],[6,4,8],[7,5]]
]
const types=[4,0,3,1,2,4,0,0,3]
export const ranks=['Rookie','Scout','Tracker','Pathfinder']
export const thresholds=[0,25,80,180]
export const perks=['','Vault shortcut','Flank attack','Regional cache']
export const rank=xp=>thresholds.filter(n=>n<=xp).length-1
export const newSectors=stats=>sectors.map((_,i)=>({xp:Math.min(20,(stats?.zones[i].wins??0)*5),kills:0,visited:[]}))
export function restoreMap(s){
  s.sectors??=newSectors(s.stats)
  const r=s.raid
  if(!r||r.map)return
  r.map={at:7,path:[7],ammo:6,cleared:false,shortcut:false,cache:false,level:rank(s.sectors[r.zone].xp)}
}
export function edges(r){
  return links[r.zone].flatMap((list,i)=>list.filter(j=>j>i).map(j=>[i,j]))
}
export function paths(r,sites){
  const m=r.map
  const targets=[...links[r.zone][m.at]]
  const shortcut=m.level>=1&&!m.shortcut&&m.at!==0&&!targets.includes(0)
  if(shortcut)targets.push(0)
  return targets.map(to=>{
    const guarded=to===5&&!m.cleared
    const revisiting=m.path.includes(to)
    const site=sites[types[to]]
    return {...site,name:sectors[r.zone][to],to,guarded,shortcut:shortcut&&to===0,
      noise:site.noise-(to===0&&trained(r,'Safecracker')?2:0),
      hit:site.hit+(revisiting?(trained(r,'Backtrack')?4:10):0),revisiting}
  })
}
export function arrive(r,site){
  if(site.to==null)return
  const m=r.map
  if(site.shortcut)m.shortcut=true
  m.at=site.to
  if(!m.path.includes(site.to))m.path.push(site.to)
}
export function settleMap(s,survived){
  const r=s.raid,m=r.map,z=s.sectors[r.zone]
  if(!r.step)return []
  const visited=m.path.slice(1)
  const gain=visited.length*4+(m.cleared?12:0)+(survived&&r.step>=2?12:0)+(r.trophy?15:0)
  z.visited=[...new Set([...z.visited,...m.path])]
  z.kills+=Number(m.cleared)
  const old=rank(z.xp)
  z.xp+=gain
  const notes=['Sector +'+gain+' XP · '+z.xp+' total']
  for(let i=old+1;i<=rank(z.xp);i++)notes.push(ranks[i]+' unlocked · '+perks[i])
  return notes
}

export const guards=[
  {name:'Poacher',hp:55,power:23,accuracy:30},
  {name:'Enforcer',hp:75,power:29,accuracy:40},
  {name:'Sentinel',hp:90,power:36,accuracy:48}
]
export function hostile(r){
  const guard={...guards[r.zone]}
  if(r.mode===1)guard.hp+=20
  return r.ops?.bounty?{name:targets[r.zone],hp:guard.hp+24,power:guard.power+5,accuracy:guard.accuracy+8}:guard
}
export function attacks(s,threat){
  const r=s.raid,m=r.map
  const power=effect(s,'Weapon')+(linked(r.bag,'Tools')?6:0)-(r.injury==='arm'?8:0)
  const weapon=s.kit.Weapon
  const quiet=Number(hasMod(s,0))
  const enemy=hostile(r)
  const retaliation=Math.min(95,Math.max(5,enemy.accuracy+Math.round(threat/2)))
  return [
    {name:'Single shot',cost:1,power:22+power+(trained(r,'Deadeye')?6:0)+(weapon===9?10:0)+(hasMod(s,1)?8:0),noise:weapon===0?0:1-quiet,hit:retaliation},
    {name:'Burst',cost:3,power:52+power+(weapon===2?14:0),noise:Math.max(0,3-Number(trained(r,'Controlled burst'))-Number(weapon===3)-quiet),hit:Math.min(95,retaliation+12)},
    {name:'Flank',cost:2,power:42+power,noise:0,hit:Math.max(0,retaliation-30),locked:m.level<2||m.flanked},
    {name:'Retreat',cost:0,power:0,noise:-1,hit:0}
  ].map(a=>({...a,hit:a.power>=m.enemy?0:a.hit}))
}
