// Odds in thousandths, one roll for each newly staged primary search.
export const exhibits=[
  ['Antique Compass',20,410,'The needle still points to a station erased from the survey maps.'],
  ['Golden Dog Tag',10,550,'A callsign was filed off the back. The evacuation date is tomorrow.'],
  ['Classified Documents',5,780,'The convoy manifest lists a fourth sector. No road leads there.'],
  ['Prototype Weapon',2,1100,'Serial number 001. A single brass casing is taped inside the stock.'],
  ['Black Diamond',1,1600,'Found in a shielded case. Under a lamp, a tiny red light pulses inside.']
]
export function discovery(r,multiplier,random){
  let n=Math.floor(random()*1000)
  for(const [name,weight,price] of exhibits){
    if(n<weight)return {name,tier:3,base:Math.round(price*multiplier),origin:r.map.at}
    n-=weight
  }
}
export function registerFinds(s,kept){
  const notes=[]
  for(const item of kept){
    if(!exhibits.some(([name])=>name===item.name))continue
    const catalog=s.catalog??={}
    const record=catalog[item.name]??={count:0,zone:s.raid.zone,at:item.origin,raid:s.stats.raids}
    record.count++
    notes.push((record.count===1?'New exhibit · ':'Recovered again · ')+item.name)
  }
  return notes
}
export const collected=s=>exhibits.filter(([name])=>s.catalog?.[name]?.count).length
