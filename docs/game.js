export const zones = [
  ['Pine Ridge', 'Low', 0, 2],
  ['Iron Works', 'Medium', 5, 3],
  ['Relay Station', 'High', 10, 4]
]
export const tiers = ['Common','Uncommon','Rare','Legendary']
const goods = [
  ['Bolts','Wire','Tape','Soap'],
  ['Fuel','Battery','Tools','Film'],
  ['Radio','Watch','Sensor','Lens'],
  ['Gold bar','Diamond','Relic','Vault key']
]
export const upgrades = [
  ['Lookout','−2% search risk per level'],
  ['Workshop','+20% sale value per level'],
  ['Safe box','Keep one more top item on death']
]
export const fresh = () => ({cash:0,stash:[],levels:[0,0,0],raid:null,sound:true})
export const price = level => 200 * 3 ** level
export const value = (s,item) => Math.round(item.base*(1+s.levels[1]*.2))
export const total = (s,list) => list.reduce((sum,item)=>sum+value(s,item),0)

export function risk(s) {
  const {zone,step}=s.raid
  const [,,start,growth]=zones[zone]
  return Math.min(95,Math.max(0,start+growth*step-2*s.levels[0]))
}

function loot({zone,step},random) {
  const roll=random()*100/(1+.55*zone+.12*step)
  const tier=roll<1?3:roll<6?2:roll<24?1:0
  const index=Math.floor(random()*4)
  return {tier,name:goods[tier][index],base:[15,40,100,300][tier]+5*index}
}

export function act(s,action,id,random=Math.random) {
  const r=s.raid
  if(!r){
    if(action==='deploy') s.raid={zone:id,step:0,bag:[],found:[]}
    if(action==='sell') s.cash+=total(s,s.stash.splice(id,1))
    if(action==='bulk') s.cash+=total(s,s.stash.splice(0))
    if(action==='buy'){
      const cost=price(s.levels[id])
      if(s.cash>=cost && s.levels[id]<3){
        s.cash-=cost
        s.levels[id]++
      }
    }
    return
  }
  if(action==='take' && r.bag.length<8 && r.found[id]) r.bag.push(...r.found.splice(id,1))
  if(action==='drop' && r.bag[id]) r.found.push(...r.bag.splice(id,1))
  if(action==='search' && random()*100>=risk(s)){
    r.step++
    r.found=Array.from({length:3},()=>loot(r,random))
  } else if(action==='extract'||action==='search'){
    const survived=action==='extract'
    const kept=r.bag.sort((a,b)=>b.base-a.base).slice(0,survived?8:s.levels[2])
    s.stash.unshift(...kept)
    s.raid=null
    return {survived,kept,lost:r.bag.length-kept.length,step:r.step}
  }
}
