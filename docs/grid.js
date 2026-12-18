// Cell addresses run left to right from the top left, starting at zero.
export const columns=4
export const isKey=item=>item.name==='Vault key'
export const backpack=r=>r.bag.filter(item=>!isKey(item))
const shapes={Fuel:[2,2],Tools:[3,1],Radio:[1,2],Battery:[2,1],Medkit:[2,1],
  'Gold bar':[2,1],Sensor:[2,1],Relic:[1,2]}
export function size(item,turned=item.turned){
  const [w,h]=shapes[item.name]||[1,1]
  return turned?[h,w]:[w,h]
}
export function cells(item,pos=item.pos,turned=item.turned){
  const [w,h]=size(item,turned)
  if(!Number.isInteger(pos)||pos<0||pos%columns+w>columns)return []
  return Array.from({length:w*h},(_,i)=>pos+i%w+columns*Math.floor(i/w))
}
export function fits(r,item,pos,turned){
  const area=cells(item,pos,turned)
  return area.length>0 && area.every(i=>i<r.capacity) &&
    !backpack(r).some(other=>other!==item&&cells(other).some(i=>area.includes(i)))
}
export function placement(r,item){
  for(const turned of [false,true]){
    for(let pos=0;pos<r.capacity;pos++){
      if(fits(r,item,pos,turned))return {pos,turned}
    }
  }
}
export function move(r,item,pos,turned){
  if(!item||isKey(item)||!r.bag.includes(item)||!fits(r,item,pos,turned))return false
  Object.assign(item,{pos,turned})
  return true
}
export function restoreGrid(r,capacity){
  r.capacity??=capacity
  // Give older raids temporary extra rows if the original haul needs them.
  for(const item of backpack(r)){
    if(fits(r,item,item.pos,item.turned))continue
    let place=placement(r,item)
    while(!place){
      r.capacity+=columns
      place=placement(r,item)
    }
    Object.assign(item,place)
  }
}

// Resolve placement before removing anything from the source.
export function transfer(r,item,pos){
  if(!item||r.map?.enemy||r.closed)return false
  const index=r.found.indexOf(item)
  if(index<0)return false
  let place={}
  if(!isKey(item)){
    if(pos==null)place=placement(r,item)
    else{
      const turned=[false,true].find(t=>fits(r,item,pos,t))
      if(turned===undefined)return false
      place={pos,turned}
    }
  }
  if(!place)return false
  r.found.splice(index,1)
  r.bag.push(Object.assign(item,place))
  return true
}

export const space=item=>isKey(item)?0:size(item).reduce((a,b)=>a*b)

// Plan without mutating the raid. Keep hand-placed items in place when possible.
export function packingPlan(r,incoming,outgoing=[]){
  if(r.closed||r.map?.enemy||!incoming.length||
     new Set(incoming).size!==incoming.length||new Set(outgoing).size!==outgoing.length||
     incoming.some(item=>!r.found.includes(item))||
     outgoing.some(item=>isKey(item)||!r.bag.includes(item)))return
  const kept=r.bag.filter(item=>!outgoing.includes(item))
  const bag=kept.concat(incoming)
  if(bag.reduce((sum,item)=>sum+space(item),0)>r.capacity)return

  const trial={capacity:r.capacity,bag:kept.slice()}
  const positions=new Map()
  for(const item of incoming.filter(item=>!isKey(item))){
    const place=placement(trial,item)
    if(!place){
      const layout=arrange(bag,r.capacity)
      if(!layout)return
      return {bag,positions:layout,repacked:true}
    }
    positions.set(item,place)
    trial.bag.push({...item,...place})
  }
  return {bag,positions,repacked:false}
}

// Try large shapes first. Identical occupied cells at the same depth have
// identical remaining choices, regardless of how we reached them.
function arrange(bag,capacity){
  const pieces=bag.filter(item=>!isKey(item)).sort((a,b)=>space(b)-space(a))
  const occupied=new Set(),failed=new Set(),positions=new Map()
  function place(index){
    if(index===pieces.length)return true
    const item=pieces[index]
    const key=index+':'+Array.from(occupied).sort().join(',')
    if(failed.has(key))return false
    const [w,h]=size(item,false)
    for(const turned of w===h?[false]:[false,true]){
      for(let pos=0;pos<capacity;pos++){
        const area=cells(item,pos,turned)
        if(!area.length||area.some(n=>n>=capacity||occupied.has(n)))continue
        for(const n of area)occupied.add(n)
        if(place(index+1)){
          positions.set(item,{pos,turned})
          return true
        }
        for(const n of area)occupied.delete(n)
      }
    }
    failed.add(key)
    return false
  }
  if(place(0))return positions
}

export function packItems(r,incoming,outgoing=[]){
  const plan=packingPlan(r,incoming,outgoing)
  if(!plan)return false
  for(const [item,place] of plan.positions)Object.assign(item,place)
  r.bag=plan.bag
  r.found=r.found.filter(item=>!incoming.includes(item)).concat(outgoing)
  return true
}

// Shared edges count, diagonal corners and row wrap do not.
export const pairs=[
  ['Radio','Battery','Intercept','−8 risk on routes and forest exit'],
  ['Medkit','Soap','Sterile kit','+15 HP from the linked Medkit'],
  ['Sensor','Battery','Sweep','Preview unopened side searches'],
  ['Tools','Bolts','Tuned action','+6 damage against guards']
]
export function touching(a,b){
  const right=cells(b)
  return cells(a).some(i=>right.some(j=>Math.abs(i-j)===columns||
    Math.abs(i-j)===1&&Math.floor(i/columns)===Math.floor(j/columns)))
}
export function partners(bag,item){
  const rules=pairs.filter(([a,b])=>a===item.name||b===item.name)
  return bag.filter(other=>other!==item&&rules.some(([a,b])=>
    (a===item.name?b:a)===other.name)&&touching(item,other))
}
export function linked(bag,name){
  return bag.find(item=>item.name===name&&partners(bag,item).length)
}
export const circuits=bag=>pairs.filter(([name])=>linked(bag,name))
