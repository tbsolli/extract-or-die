import {capacity} from './base.js'
import {effects} from './relics.js'

// Job progress is banked only on successful extractions. No hand-in required.
export const traders=[
  {name:'Doc',role:'Field medic',icon:'Medkit',asks:['Soap','Tape','Medkit','Film'],
    stock:[['Medkit',55,1],['Soap',30,0],['Tape',25,0],['Power Bank',85,1]],
    jobs:[
      ['Clean water','Extract Soap or Tape',2,250,({items})=>items('Soap','Tape')],
      ['Cold hands','Extract with 80+ HP after 4 moves',1,350,({r})=>r.hp>=80&&r.step>=4],
      ['Supply line','Extract a found Medkit',2,450,({items})=>items('Medkit')],
      ['No scars','Extract after 5 moves without using Heal',2,750,({r})=>r.step>=5&&!r.healed]
    ]},
  {name:'Forge',role:'Mechanic',icon:'Tools',asks:['Wire','Bolts','Tools','Fuel'],
    stock:[['Wire',20,0],['Bolts',15,0],['Tools',50,1],['Repair Kit',95,1]],
    jobs:[
      ['Scrap run','Extract Wire or Bolts',3,325,({items})=>items('Wire','Bolts')],
      ['Shift change','Extract from Iron Works',2,450,({r})=>r.zone===1],
      ['Heavy lifting','Extract Fuel or Tools',3,600,({items})=>items('Fuel','Tools')],
      ['Foundry raid','Extract with an Iron seal',1,1250,({items})=>items('Iron seal')]
    ]},
  {name:'Echo',role:'Intel broker',icon:'Radio',asks:['Battery','Radio','Lens','Sensor'],
    stock:[['Battery',45,1],['Film',55,1],['Radio',100,2],['Signal Scanner',175,1]],
    jobs:[
      ['Quiet route','Extract from Pine Ridge at noise 0–2',1,225,({r})=>r.zone===0&&r.noise<=2],
      ['Intercept','Extract Radio, Lens or Sensor',2,525,({items})=>items('Radio','Lens','Sensor')],
      ['Crosslink','Extract with an active combo',2,800,({r})=>effects(r).combos.length>0],
      ['Dead air','Extract from Relay Station after 6 moves',1,1100,({r})=>r.zone===2&&r.step>=6]
    ]}
]
export const newMarket=()=>({cycle:0,spent:0,rewards:0,contacts:traders.map(()=>({rep:0,job:null,progress:0,bought:[],sold:false}))})
export const discount=rep=>Math.min(20,rep*5)
export function contract(s,id){
  const c=s.market.contacts[id]
  const index=c.job??c.rep%traders[id].jobs.length
  const [title,goal,target,reward,score]=traders[id].jobs[index]
  return {title,goal,target,reward,score,active:c.job!=null,index}
}
export function missionItem(s,item){
  if(item.brought)return false
  return s.market.contacts.some((c,id)=>{
    if(c.job==null)return false
    const job=contract(s,id)
    // Only flag goals whose score changes when this item is counted.
    const r=s.raid
    return job.score({r,items:(...names)=>Number(names.includes(item.name))})>
      job.score({r,items:()=>0})
  })
}
export function offer(s,id,slot){
  const c=s.market.contacts[id]
  const specials=[['Battery',45,1],['Fuel',40,1],['Sensor',110,2]]
  const [name,base,tier]=slot===2&&s.market.cycle%2?specials[id]:traders[id].stock[slot]
  const rate=[100,85,115,95,110][(s.market.cycle*3+id+slot)%5]
  // The lowest buy price stays above normal Workshop resale value.
  const price=Math.ceil(base*3*rate/100*(1-discount(c.rep)/100))
  return {name,base,tier,rate,price,locked:slot===3&&c.rep<3,sold:c.bought.includes(slot)}
}
export function request(s,id){
  const list=traders[id].asks
  const name=list[s.market.cycle%list.length]
  const item=s.stash.filter(o=>o.name===name).sort((a,b)=>b.base-a.base)[0]
  const price=item?Math.ceil(Math.round(item.base*(1+s.levels[1]*.2))*1.5):0
  return {name,item,price,sold:s.market.contacts[id].sold}
}
export function trade(s,action,id){
  if(s.raid)return
  const dealer=action==='purchase'?Math.floor(id/4):id
  const c=s.market.contacts[dealer]
  if(!c)return
  if(action==='accept'&&c.job==null){
    c.job=contract(s,dealer).index
    return 'Contract accepted'
  }
  if(action==='purchase'){
    const slot=id%4
    const o=offer(s,dealer,slot)
    if(o.locked||o.sold||s.cash<o.price||s.stash.length>=capacity(s))return
    s.stash.push({name:o.name,base:o.base,tier:o.tier})
    s.cash-=o.price
    s.market.spent+=o.price
    c.bought.push(slot)
    return o.name+' added to stash'
  }
  if(action==='supplyDeal'){
    const q=request(s,dealer)
    if(!q.item||q.sold)return
    s.stash.splice(s.stash.indexOf(q.item),1)
    s.cash+=q.price
    s.stats.sales+=q.price
    c.sold=true
    return q.name+' sold · +$'+q.price
  }
}
export function settleMarket(s,survived){
  const r=s.raid
  if(r.step<2)return []
  const notes=[]
  const items=(...names)=>r.bag.filter(item=>!item.brought&&names.includes(item.name)).length
  s.market.cycle++
  s.market.contacts.forEach((c,id)=>{
    c.bought=[]
    c.sold=false
    if(!survived||c.job==null)return
    const job=contract(s,id)
    const points=Number(job.score({r,items}))
    if(!points)return
    c.progress+=points
    if(c.progress<job.target){
      notes.push(job.title+' · '+c.progress+'/'+job.target)
      return
    }
    s.cash+=job.reward
    s.market.rewards+=job.reward
    c.rep++
    c.progress=0
    c.job=null
    notes.push(job.title+' +$'+job.reward+' · '+traders[id].name+' rep '+c.rep)
  })
  return notes
}
