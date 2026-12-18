// Only one injury at a time. Bleeding is independent and still costs HP.
export const wounds={
  leg:['Leg wound','Travel adds 1 noise'],
  arm:['Arm wound','−8 shot damage · −10 Engage chance'],
  head:['Concussion','Next forecast hidden for two moves']
}
export function suffer(r,random){
  if(r.injury||r.hp<=0)return
  const roll=random()
  if(roll>=.36)return
  r.injury=roll<.12?'leg':roll<.24?'arm':'head'
  if(r.injury==='head')r.recoverAt=r.step+2
}
export function clearWound(r){
  delete r.injury
  delete r.recoverAt
}
export function fieldAid(r){
  return (r.hp<100||r.bleed||r.injury)&&['Tape','Soap'].every(name=>r.bag.some(item=>item.name===name))
}
export function treat(r){
  if(!fieldAid(r))return
  for(const name of ['Tape','Soap'])r.bag.splice(r.bag.findIndex(item=>item.name===name),1)
  r.healed=true
  r.hp=Math.min(100,r.hp+15)
  r.bleed=false
  clearWound(r)
  r.log=['Field dressing · Stable',...r.log].slice(0,4)
}
