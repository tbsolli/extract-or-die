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
