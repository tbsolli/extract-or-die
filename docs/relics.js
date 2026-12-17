// Each unique effect is derived from the current pack, never permanently applied.
export const relics=[
  {name:'Lucky Coin',base:60,info:'×1.5 chance of rare and legendary rolls',partner:'Watch',combo:'Perfect timing',extra:'×2 instead of ×1.5'},
  {name:'Blood Diamond',base:95,info:'+50% haul, +20 points of danger',partner:'Tape',combo:'Sealed cut',extra:'Danger penalty falls to +5'},
  {name:'Golden Skull',base:120,info:'+100% haul, blocks healing',partner:'Soap',combo:'Clean bones',extra:'Medkits work again'},
  {name:'Field Relay',base:65,info:'−5 points of danger',partner:'Wire',combo:'Silent channel',extra:'−15 instead of −5'},
  {name:'Geiger Counter',base:75,info:'+20 points to regional salvage chance',partner:'Battery',combo:'Overdrive',extra:'+60 points instead of +20'}
]
export function effects(r){
  const names=new Set(r.bag.map(item=>item.name))
  const active=relics.filter(item=>names.has(item.name))
  const combos=active.filter(item=>names.has(item.partner))
  const has=name=>names.has(name)
  return {
    active,combos,
    danger:(has('Blood Diamond')?(has('Tape')?5:20):0)-(has('Field Relay')?(has('Wire')?15:5):0),
    multiplier:1+(has('Blood Diamond') ? 0.5 : 0)+(has('Golden Skull')?1:0),
    blocked:has('Golden Skull')&&!has('Soap'),
    luck:has('Lucky Coin')?(has('Watch')?2:1.5):1,
    salvage:has('Geiger Counter')?(has('Battery') ? 0.6 : 0.2):0
  }
}
export function rollCase(r,random){
  r.offers=[]
  r.jackpot=false
  if(!r.found.length)return
  if(r.step===1||r.step===4||random()<.12){
    const pool=relics.filter(item=>!r.bag.some(other=>other.name===item.name))
    while(pool.length&&r.offers.length<2){
      const [item]=pool.splice(Math.floor(random()*pool.length),1)
      r.offers.push(item.name)
    }
  }
  if(r.step>=2&&random()<.04){
    r.jackpot=true
    r.found.push({name:'Gold bar',tier:3,base:300},{name:'Diamond',tier:3,base:305})
  }
}
export function claim(r,id){
  const item=relics.find(item=>item.name===r.offers?.[id])
  if(!item)return
  r.offers=[]
  r.found.unshift({name:item.name,base:item.base,tier:2})
}
