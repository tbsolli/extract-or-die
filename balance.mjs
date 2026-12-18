import {stageSite} from './docs/scavenge.js'
// Fixed-seed baseline. A fresh operator takes a random available non-boss
// route, packs in discovery order, skips side searches and walks out.
import {fresh,act,choices,zones,canTake,total} from './docs/game.js'
import {available} from './docs/events.js'
import assert from 'node:assert/strict'

const trials=1000
for(const steps of [3,6]){
  const results=[],rewards=[]
  for(const [zone,[name]] of zones.entries()){
    let wins=0,value=0
    for(let trial=1;trial<=trials;trial++){
      let seed=trial
      const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      const s=fresh()
      act(s,'deploy',zone,random)
      for(let i=0;i<steps&&s.raid;i++){
        const r=s.raid
        const options=choices(r).map((site,id)=>({site,id})).filter(({site})=>!site.guarded&&available(r,site))
        assert.ok(options.length)
        act(s,'search',options[Math.floor(random()*options.length)].id,random)
        if(!s.raid)break
        assert.equal(r.step,i+1)
        stageSite(s,random)
        if(r.site)act(s,'inspectSpot',r.site.spots.findIndex(spot=>!spot.cost),random)
        for(const item of [...r.found]){
          if(canTake(r,item))act(s,'take',r.found.indexOf(item),random)
        }
      }
      if(s.raid&&act(s,'extract',0,random).survived){
        wins++
        value+=total(s,s.stash)
      }
    }
    console.log(name,steps,'moves',wins+'/'+trials,'survived, $'+Math.round(value/wins),'per escape')
    results.push(wins)
    rewards.push(value/wins)
  }
  assert.ok(results[0]>results[1]&&results[1]>results[2])
  assert.ok(rewards[0]<rewards[1]&&rewards[1]<rewards[2])
}
