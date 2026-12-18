import {level,stashLevels} from './operator.js'
export const parts=['Filter','Rotor','Chip']
export const rooms=[
  {name:'Generator',icon:'Fuel',cost:300,parts:{Wire:1},max:10,
    info:'Burn Fuel for 3 powered raids, plus one per extra level. Power Banks add 6.'},
  {name:'Workbench',icon:'Tools',cost:350,parts:{Bolts:1},info:'Craft one order at a time. Tools run on hand power.'},
  {name:'Medical Station',icon:'Medkit',cost:700,parts:{Soap:2,Tape:1},needs:0,info:'Produce a free Medkit every 3 powered raids.'},
  {name:'Storage',icon:'Patrol pack',cost:400,parts:{Tape:1},max:10,info:'Add 15 stash slots per level. Overflow stays safe. Clear it before deploying.'},
  {name:'Armory',icon:'AK-74',cost:1200,parts:{Tools:2,Bolts:2},needs:1,info:'Build attachments in Loadout. Equipped guns reduce hit chance by 3 more points. Repair the last lost gun for one Repair Kit.'},
  {name:'Intel Center',icon:'Radio',cost:1500,parts:{Radio:1,Wire:2},needs:0,info:'See conditions before deploying. Bring a Signal Scanner for −10 points of hit risk throughout one raid.'},
  {name:'Bitcoin Farm',icon:'Chip',cost:2200,parts:{Chip:1,Battery:2},needs:5,max:10,info:'Earn $120 per level per powered raid. In-game cash only.'},
  {name:'Trophy Room',icon:'Wolf pin',cost:900,parts:{Lens:1},needs:3,info:'Earn $60 per recorded trophy on a successful raid.'}
]
export const plans=[
  {name:'Medkit',parts:{Soap:2,Tape:1},time:1},
  {name:'Power Bank',parts:{Battery:2,Wire:1},time:1},
  {name:'Repair Kit',parts:{Bolts:3,Tools:1},time:2},
  {name:'Signal Scanner',parts:{Radio:1,Sensor:1},time:2}
]
export function newBase(){
  return {levels:rooms.map(()=>0),power:0,medical:0,job:null,broken:null,med:false,scan:false,forecast:null}
}
export const capacity=s=>60+15*s.base.levels[3]+5*stashLevels.filter(n=>level(s)>=n).length
export const count=(s,name)=>s.stash.filter(item=>item.name===name).length
export function project(s,id){
  const room=rooms[id], level=s.base.levels[id]
  if(level>=(room.max??1))return null
  const required=room.needs!=null&&!s.base.levels[room.needs]?rooms[room.needs].name:null
  const partsNeeded={...room.parts}
  if(level){
    const material=Object.keys(room.parts)[0]
    partsNeeded[material]+=level
    if(level>=2)partsNeeded[parts[id===0?0:id===3?1:2]]=Math.ceil(level/3)
  }
  return {parts:partsNeeded,cost:room.cost*(level+1),required}
}
export const enough=(s,recipe)=>Object.entries(recipe).every(([name,n])=>count(s,name)>=n)
export function canConstruct(s,p){
  return p&&!p.required&&s.cash>=p.cost&&enough(s,p.parts)
}
export function spend(s,recipe){
  if(!enough(s,recipe))return false
  for(const [name,n] of Object.entries(recipe)){
    const used=s.stash.filter(item=>item.name===name).sort((a,b)=>a.base-b.base).slice(0,n)
    s.stash=s.stash.filter(item=>!used.includes(item))
  }
  return true
}
export const supplyNames=['Medkit','Signal Scanner']
export function manage(s,action,id){
  const b=s.base
  if(action==='build'){
    const p=project(s,id)
    if(!canConstruct(s,p))return
    spend(s,p.parts)
    s.cash-=p.cost
    b.levels[id]++
  }
  if(action==='craft'&&b.levels[1]&&!b.job&&spend(s,plans[id].parts)){
    b.job={id,left:plans[id].time}
  }
  if(action==='charge'&&b.levels[0]&&spend(s,{[id?'Power Bank':'Fuel']:1})){
    b.power+=id?6:2+b.levels[0]
  }
  if(action==='repair'&&b.levels[4]&&b.broken!=null&&!s.owned.includes(b.broken)&&spend(s,{'Repair Kit':1})){
    s.owned.push(b.broken)
    b.broken=null
  }
  if(action==='supply'&&(!id||b.levels[5])&&count(s,supplyNames[id])){
    const field=id?'scan':'med'
    b[field]=!b[field]
  }
}
export function baseDemand(s){
  const demand=new Map()
  for(const id of rooms.keys()){
    const p=project(s,id)
    if(!p||p.required)continue
    for(const [name,n] of Object.entries(p.parts))demand.set(name,(demand.get(name)||0)+n)
  }
  for(const name of ['Fuel',...supplyNames,'Power Bank','Repair Kit'])demand.set(name,(demand.get(name)||0)+1)
  if(s.base.levels[1]){
    for(const plan of plans)for(const [name,n] of Object.entries(plan.parts)){
      demand.set(name,(demand.get(name)||0)+n)
    }
  }
  return demand
}
export function issueSupplies(s){
  const b=s.base
  if(b.med){
    const kit=s.stash.filter(item=>item.name==='Medkit').sort((a,b)=>a.base-b.base)[0]
    if(kit){
      s.stash.splice(s.stash.indexOf(kit),1)
      s.raid.bag.push({name:kit.name,tier:kit.tier,base:kit.base,brought:true})
    }
  }
  if(b.scan&&b.levels[5]&&spend(s,{'Signal Scanner':1}))s.raid.scanned=true
  b.med=b.scan=false
  b.forecast=null
}
export function settleBase(s,survived){
  const b=s.base,notes=[]
  if(!survived&&s.kit.Weapon!=null)b.broken=s.kit.Weapon
  if(s.raid.step<2)return notes
  if(b.job&&--b.job.left===0){
    const {name}=plans[b.job.id]
    s.stash.push({name,tier:1,base:[55,85,95,175][b.job.id]})
    b.job=null
    notes.push(name+' crafted')
  }
  let income=survived&&b.levels[7]?s.trophies.length*60:0
  if(b.power&&(b.levels[2]||b.levels[6])){
    b.power--
    income+=120*b.levels[6]
    if(b.levels[2]&&++b.medical===3){
      b.medical=0
      s.stash.push({name:'Medkit',tier:1,base:55})
      notes.push('Station delivered Medkit')
    }
    notes.push(b.power+' power left')
  }
  s.cash+=income
  if(income)notes.push('Base income +$'+income)
  return notes
}
