import {spend} from './base.js'

// Effect is hit chance reduction in points, or damage reduction in percent.
export const gear = [
  ['Makarov',350,'Weapon',5],
  ['MP5',1200,'Weapon',10],
  ['AK-74',2800,'Weapon',15],
  ['M4A1',5500,'Weapon',20],
  ['Tactical vest',1500,'Armor',20],
  ['Heavy armor',4000,'Armor',40],
  ['Night vision',8500,'Optics',0],
  ['Patrol pack',600,'Pack',16],
  ['Expedition pack',1800,'Pack',20],
  ['SVD',4200,'Weapon',12]
]
export function equip(s,id){
  const item=gear[id]
  if(!item)return
  if(!s.owned.includes(id)){
    if(s.cash<item[1])return
    s.cash-=item[1]
    s.owned.push(id)
  }
  const slot=item[2]
  if(s.kit[slot]===id)delete s.kit[slot]
  else s.kit[slot]=id
  if(s.kit.Optics==null)s.night=false
}
export const effect=(s,slot)=>gear[s.kit[slot]]?.[3]??0
export const kitValue=s=>Object.values(s.kit).reduce((v,id)=>v+gear[id][1],0)
export function loseKit(s){
  const lost=Object.values(s.kit)
  s.owned=s.owned.filter(id=>!lost.includes(id))
  s.kit={}
  s.night=false
  return lost
}

export const weaponNotes={
  0:'Silent single shots',1:'Indoor routes −12 risk',2:'Burst +14 damage',
  3:'Burst and Engage −1 noise',9:'Outdoors −14 risk · Single +10 damage'
}
export const mods=[
  {name:'Suppressor',parts:{Tools:1,Wire:2},info:'Shots and Engage −1 noise'},
  {name:'Scope',parts:{Lens:1,Bolts:2},info:'Single shots +8 damage'},
  {name:'Extended magazine',parts:{Tools:1,Tape:2},info:'Start with 3 extra rounds'}
]
export function fitMod(s,id){
  if(s.raid||!mods[id])return
  if(!s.mods?.includes(id)){
    if(!s.base.levels[4]||!spend(s,mods[id].parts))return
    s.mods??=[]
    s.mods.push(id)
  }
  s.mod=s.mod===id?null:id
}
export const hasMod=(s,id)=>s.kit.Weapon!=null&&s.mod===id&&!!s.mods?.includes(id)
export function routeBonus(s,site){
  if(site.to==null)return 0
  const outside=[1,6,7].includes(site.to)||site.to===3&&s.raid.zone!==2||site.to===5&&s.raid.zone===2
  return outside?(s.kit.Weapon===9?14:0):(s.kit.Weapon===1?12:0)
}
