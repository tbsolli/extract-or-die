import {linked} from './grid.js'
import {searchable,patrolType} from './scavenge.js'
import {sectors} from './maps.js'

// Left, center and right points on each panorama, in sector and map order.
// Coordinates are percentages of the original frame.
export const landmarks=[
  [
    ['Shelves',14,39,'Desk',39,78,'Safe',72,49],
    ['Tent',17,48,'Fire pit',58,69,'Tent',85,53],
    ['Desk',22,81,'Charts',54,81,'Radio',73,69],
    ['Logs',17,69,'Trailer',58,37,'Cab',83,54],
    ['Med box',13,78,'Cot',44,66,'Supplies',86,61],
    ['Bones',29,76,'Cave',51,47,'Gear',83,57],
    ['Brush',16,67,'Trail',51,67,'Sign',77,46],
    ['Ridge',14,79,'Valley',47,51,'Lookout',86,67],
    ['Rack',18,50,'Cabinet',50,70,'Desk',81,74]
  ],[
    ['Crates',17,72,'Shelf',43,45,'Vault',79,55],
    ['Gears',19,60,'Drums',48,74,'Dock',82,51],
    ['Pipes',14,52,'Furnace',54,55,'Hoist',83,35],
    ['Wreck',18,55,'Scrap',51,65,'Claw',79,33],
    ['Cabinet',14,59,'Table',55,69,'Curtain',85,53],
    ['Rail',17,61,'Bridge',46,64,'Pipes',84,47],
    ['Tracks',25,70,'Siding',52,55,'Wagon',80,54],
    ['Booth',13,52,'Gate',49,63,'Barrier',85,56],
    ['Locker',16,56,'Rack',41,57,'Bench',82,72]
  ],[
    ['Server',14,42,'Equipment',43,57,'Door',71,57],
    ['Cases',16,74,'Tent',42,56,'Outpost',83,64],
    ['Panel',15,73,'Radar',41,41,'Desk',81,77],
    ['Cab',24,51,'Truck',56,71,'Cases',92,76],
    ['Cot',17,64,'Supplies',42,49,'Cart',87,65],
    ['Tower',22,45,'Dish',53,47,'Hut',83,76],
    ['Box',19,51,'Cables',45,73,'Tunnel',66,53],
    ['Beacon',17,35,'Pad',47,68,'Tower',84,48],
    ['Bunk',13,51,'Storage',48,63,'Bunk',79,48]
  ]
]

export function searchView(r,button){
  const {spots,last}=r.site
  const points=landmarks[r.zone][r.map.at]
  const title=sectors[r.zone][r.map.at]
  const sweep=linked(r.bag,'Sensor')
  const targets=spots.map((spot,i)=>{
    const [label,x,y]=points.slice(i*3,i*3+3)
    const blocked=!searchable(r,spot)
    const status=spot.signal==='patrol'?(spot.open?'Gone':blocked?'Too loud':'Choose'):
      spot.stripped?'Looted':spot.open?spot.count?'✓ Searched':'Empty':
      blocked?'Too loud':sweep&&spot.cost?(spot.items?.[0]?.name||'Empty')+' · +'+spot.cost:spot.signal==='cover'?'Cover +1 noise':spot.cost?'+'+spot.cost+' noise':'Free'
    const marker=`<i style="left:${x}%;top:calc((100% - 51px) * ${y/100})"></i>`
    const type=spot.signal==='patrol'?patrolType(spot).name:spot.secret?'Hidden':label
    return button('inspectSpot',marker+`<span>${type}<small>${status}</small></span>`,i,
      'hotspot '+(spot.signal==='patrol'?'patrol':spot.secret?'secret':spot.cost?'side':'mainFind')+(i===last?' recent':''),blocked)
  }).join('')
  const spot=spots[last]
  const message=spot?.report?spot.report:spot?(spot.secret?'Hidden cache':points[last*3])+' · '+(spot.count?spot.count+' found':'Picked clean'):
    'Tap a spot · No move cost'
  return `<section class="siteSearch">
    <div class="searchScene" style="--x:${50*r.zone}%;--y:${12.5*r.map.at}%">
      <div class="landmarks">${targets}</div>
    </div>
    <div class="searchLine"><span role="status">${message}</span><b>Noise ${r.noise}/6</b></div>
    <small class="siteName">${title}</small>
  </section>`
}
