// Keep numeric event IDs 0–2 for saved patrol, tripwire and sniper encounters.
const regions=[
  {boss:'The Ranger',text:'A rifle flashes in the watchtower. A Lens reveals his blind side.',
    item:'Lens',trophy:'Wolf pin',base:650,secret:'Root cellar',cache:'Radio',attack:'Climb the tower'},
  {boss:'The Foreman',text:'An armored truck blocks the gate. Tools can jam the loading crane.',
    item:'Tools',trophy:'Iron seal',base:900,secret:'Furnace locker',cache:'Fuel',attack:'Breach the gate'},
  {boss:'The Operator',text:'Drones circle the antenna. A Radio can spoof their orders.',
    item:'Radio',trophy:'Cipher',base:1200,secret:'Signal vault',cache:'Sensor',attack:'Storm the relay'}
]
export const region=r=>regions[r.zone]
export const stories={
  courier:['Lost courier','Her bag is torn. Trade Tape for a Vault key or follow her trail to medical supplies.'],
  mechanic:['Field mechanic','Trade Wire for three rounds and a Battery, or search his noisy workshop.'],
  wreck:['Downed helicopter','A patrol is closing in. Grab medical supplies or risk the gold case for two legendary items.'],
  drop:['Airdrop','Red smoke over the clearing. The main crate holds a Vault key.'],
  convoy:['Supply convoy','An engine stalls. The rear truck carries tools and the tanker carries fuel.'],
  stranger:['Wounded scout','He offers his Vault key for a Medkit. His radio still works.']
}
export function story(r){
  const z=region(r)
  if(r.event==='secret')return [z.secret,'The door seals behind you. Save your key for extraction or spend it here for a quiet entry.']
  if(r.event==='boss')return [z.boss,z.text+' Survive the fight to find the '+z.trophy+' ($'+z.base+' base).']
  return stories[r.event]
}
export function nextEvent(r,random){
  if(r.event!=null)return null
  // Resolving an encounter takes a move. The guard above prevents the
  // second move in each two-move window from triggering it twice.
  if(r.step===4 && random()<.65)return 'secret'
  if(r.step===5)return 'secret'
  if(r.step===6){
    if(r.noise>=3||random()<.5)return 'boss'
    return null
  }
  if(r.step===7)return 'boss'
  if(r.step!==2&&(r.step<7||random()>=.18+.06*r.noise))return null
  // Reserve a five-percent slice without adding an extra random roll.
  const pool=[0,1,'drop','convoy','stranger','courier','mechanic',2].filter(id=>id!==r.lastEvent)
  let roll=random()
  if(r.lastEvent!=='wreck'){
    if(roll>=.5&&roll<.55)return 'wreck'
    roll=(roll>=.55?roll-.05:roll)/.95
  }
  return pool[Math.floor(roll*pool.length)]
}
const retreat={name:'Slip away',reward:'No loot',noise:-3,hit:null,damage:0}
const route=(name,reward,noise,hit,damage,extra={})=>
  ({name,reward,noise,hit,damage,bonus:2,...extra})
export function specialChoices(r){
  const z=region(r)
  switch(r.event){
    case 'courier':return [retreat,
      route('Patch her bag','Vault key',-2,null,0,{cost:'Tape',key:true,trade:true}),
      route('Follow the trail','Medkit',1,6,20)]
    case 'mechanic':return [retreat,
      route('Trade Wire','Battery + 3 rounds',-1,null,0,{cost:'Wire',ammo:3,trade:true}),
      route('Search workshop','Tools + rare',2,12,30,{rare:true,tools:true})]
    case 'wreck':return [retreat,
      route('Search cabin','Medkit',1,5,25),
      route('Open gold case','Gold + diamond',3,26,55,{cargo:true})]
    case 'drop':return [retreat,
      route('Search the perimeter','Medkit',0,5,25),
      route('Seize the crate','Key + rare',3,30,50,{key:true,rare:true})]
    case 'convoy':return [retreat,
      route('Loot the truck','Tools',1,4,25),
      route('Raid the tanker','Fuel + rare',3,24,45,{cache:'Fuel',rare:true})]
    case 'stranger':return [retreat,
      route('Treat the scout','Key',-2,null,0,{cost:'Medkit',key:true,trade:true}),
      route('Take the radio','Radio',2,20,35,{cache:'Radio'})]
    case 'secret':return [retreat,
      route('Unlock quietly',z.cache+' + rare',-2,null,0,{cost:'Vault key',cache:z.cache,rare:true}),
      route('Force the lock',z.cache,3,22,45,{cache:z.cache})]
    case 'boss':return [retreat,
      route(['Flank the rifle','Jam the crane','Spoof drones'][r.zone],'Trophy',1,-20,55,{cost:z.item,trophy:true}),
      route(z.attack,'Trophy',3,15,95+r.zone*10,{trophy:true})]
  }
}
export const available=(r,site)=>!site.cost||r.bag.some(item=>item.name===site.cost)
export function specialLoot(r,site,items){
  if(site.tools)items[0]={name:'Tools',tier:1,base:50}
  if(site.ammo){
    r.map.ammo+=site.ammo
    r.log[0]+=' · +'+site.ammo+' rounds'
    items[0]={name:'Battery',tier:1,base:45}
  }
  if(site.cargo){
    items[0]={name:'Gold bar',tier:3,base:300}
    items[1]={name:'Diamond',tier:3,base:305}
  }
  if(site.key)items[0]={name:'Vault key',tier:3,base:315}
  if(site.cache)items[0]={name:site.cache,tier:site.cache==='Fuel'?1:2,base:site.cache==='Fuel'?40:110}
  if(site.rare&&items[1].tier<2)items[1]={name:['Lens','Watch','Radio'][r.zone],tier:2,base:115}
  if(site.trophy){
    const {trophy,base}=region(r)
    items[0]={name:trophy,base,tier:3}
  }
}
