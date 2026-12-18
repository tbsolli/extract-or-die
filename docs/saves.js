import {restore} from './game.js'

const key=id=>id?'eod-v1-'+id:'eod-v1'

function decode(raw){
  const s=JSON.parse(raw)
  if(!Number.isFinite(s?.cash)||!Array.isArray(s.stash)||!Array.isArray(s.levels))
    throw new Error('Invalid operator save')
  if(s.raid&&(!Array.isArray(s.raid.bag)||!Array.isArray(s.raid.found)||![0,1,2].includes(s.raid.zone)))
    throw new Error('Invalid raid save')
  return restore(s)
}

export function loadSlot(storage,id,recovered){
  const name=key(id)
  const raw=storage.getItem(name)
  if(raw!==null){
    try{return decode(raw)}catch{/* Try this operator's mirror only. */}
  }
  const copy=storage.getItem(name+'-copy')
  if(copy!==null){
    const saved=decode(copy)
    recovered()
    return saved
  }
  if(raw!==null)throw new Error('Unreadable operator')
  return null
}

// Mirror the latest turn, including deaths and resets. Never roll back a raid
// deliberately. A full store must prioritize the primary save.
export function writeSlot(storage,id,state){
  const name=key(id),raw=JSON.stringify(state)
  if(storage.getItem(name)!==raw){
    try{storage.setItem(name,raw)}
    catch(error){
      if(error.name!=='QuotaExceededError')throw error
      storage.removeItem(name+'-copy')
      storage.setItem(name,raw)
    }
  }
  if(storage.getItem(name+'-copy')!==raw){
    try{storage.setItem(name+'-copy',raw)}
    catch{storage.removeItem(name+'-copy');return false}
  }
  return true
}
