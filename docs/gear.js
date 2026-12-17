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
  ['Expedition pack',1800,'Pack',20]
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
