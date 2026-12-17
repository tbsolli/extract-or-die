import assert from 'node:assert/strict'
import {act,fresh,risk,total} from './docs/game.js'

for (const zone of [0,1,2]) {
  const s=fresh()
  act(s,'deploy',zone)
  assert.equal(risk(s),zone*5)
  for(let i=0;i<3;i++){
    act(s,'search',0,()=>.99)
    for(let j=0;j<3;j++) act(s,'take',0)
  }
  assert.equal(s.raid.bag.length,8)
  assert.ok(risk(s)>zone*5)
  act(s,'drop',2)
  assert.equal(s.raid.found.length,2)
  act(s,'take',0)
  assert.equal(act(s,'extract').kept.length,8)
  const amount=total(s,s.stash)
  act(s,'sell',0)
  act(s,'bulk')
  assert.equal(s.cash,amount)
  act(s,'buy',2)
  assert.equal(s.levels[2],1)
  act(s,'buy',2)
  assert.equal(s.levels[2],1)
  act(s,'deploy',zone)
  const rolls=[.99,.9,0,0,0,.1,0]
  act(s,'search',0,()=>rolls.shift())
  act(s,'take',0)
  act(s,'take',0)
  assert.equal(act(s,'search',0,()=>0).lost,1)
  assert.equal(s.stash[0].tier,3)
  assert.equal(s.raid,null)
}
