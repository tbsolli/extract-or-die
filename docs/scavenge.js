import {bonusValue} from './modes.js'
import {discovery} from './collection.js'
import {fronts} from './world.js'
export const sectorBonus=[0,25,75]
export const siteMultiplier=s=>(1+(sectorBonus[s.raid.zone]??0)/100)*(s.night?2:1)*bonusValue(s.raid)*fronts[s.raid.condition][2]

// A patrol staged before V0.9.6 already carries a Radio.
export const patrolTypes=[
  {name:'Scout',item:'Radio',tier:2,base:100,sneak:0,engage:0},
  {name:'Medic',item:'Medkit',tier:1,base:55,sneak:10,engage:5},
  {name:'Courier',item:'Vault key',tier:3,base:315,sneak:-15,engage:-10}
]
export const patrolType=spot=>patrolTypes[spot?.role]??patrolTypes[0]

const supplies=['Wire','Tape','Bolts','Soap','Battery','Film','Tools','Fuel']
const valuables=['Radio','Sensor','Watch','Lens','Diamond','Gold bar']
function sideSpot(cost,random,multiplier){
  const secret=cost===2&&random()<.12
  const stripped=!secret&&random()<.18
  const empty=stripped||(!secret&&random()<(cost===1 ? .3 : .2))
  const items=[]
  if(!empty){
    const rare=secret||random()<(cost===1 ? .1 : .6)
    const index=rare?Math.floor(random()*(secret?6:4)):Math.floor(random()*8)
    const tier=(rare?2:0)+Math.floor(index/4)
    const name=(rare?valuables:supplies)[index]
    items.push({name,tier,base:Math.round(([15,40,100,300][tier]+index%4*5)*multiplier)})
  }
  return {cost,secret,stripped,items}
}

export function stageSite(s,random=Math.random){
  const r=s.raid
  if(r.site)return
  delete r.container
  delete r.site
  r.closed=false
  if(!r.found.length)return
  const multiplier=siteMultiplier(s)
  const main={cost:0,items:r.found,offers:r.offers,jackpot:r.jackpot}
  const spots=[main,sideSpot(1,random,multiplier),sideSpot(2,random,multiplier)]
  // Only one cue at a time. Keep the main search and hidden caches intact.
  if(r.event==null){
    const roll=random()
    if(roll<.24&&r.noise<=3&&!spots[1].stripped){
      const rollRole=random()
      const role=rollRole<.5?0:rollRole<.85?1:2
      const {item,tier,base}=patrolTypes[role]
      spots[1]={signal:'patrol',role,cost:3,items:[{name:item,tier,base:Math.round(base*multiplier)}]}
    }else if(roll>=.24&&roll<.48&&r.noise<=5&&!spots[2].stripped){
      Object.assign(spots[2],{signal:'cover',cost:1})
    }
  }
  for(let i=2;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[spots[i],spots[j]]=[spots[j],spots[i]]
  }
  const extra=discovery(r,multiplier,random)
  if(extra)main.items.push(extra)
  r.site={spots}
  r.found=[]
  r.offers=[]
  r.jackpot=false
}

export const searchable=(r,spot)=>spot&&!spot.open&&!spot.stripped&&r.noise+spot.cost<=6
export const activeSignal=r=>r.site?.spots.find(spot=>spot.signal&&searchable(r,spot))?.signal
export const pending=r=>r.site?.spots.some(spot=>searchable(r,spot))
export const sealed=r=>r.site?.spots.some(spot=>!spot.cost&&!spot.open)

export function inspectSpot(s,id){
  const r=s.raid,spot=r.site?.spots[id]
  if(r.map.enemy||!searchable(r,spot)||spot.signal==='patrol')return
  spot.open=true
  r.noise+=spot.cost
  if(!spot.cost){
    r.offers=spot.offers
    r.jackpot=spot.jackpot
  }else{
    const t=s.stats
    t.sideSearches=(t.sideSearches??0)+1
    if(spot.secret)t.secretsFound=(t.secretsFound??0)+1
  }
  r.site.last=id
  spot.count=spot.items.length
  r.found.unshift(...spot.items)
  delete spot.items
  delete spot.offers
}

// Optional searches stay available until the player decides to move on.
export function lootCleared(r){
  return !r.closed&&!r.found.length&&!r.offers?.length&&!pending(r)
}
