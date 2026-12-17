import {hostile,sectors} from './maps.js'
import {region} from './events.js'
import {play} from './audio.js'

export function arena(s,boss=false){
  const r=s.raid,enemy=hostile(r)
  const type=boss?2:r.ops?.bounty?1:0
  const label=['Guard','Bounty','Boss'][type]
  return `<section class="arena sector${r.zone} opponent${type} ${s.night?'afterDark':''}">
    <div class="terrain" aria-hidden="true"></div>
    <div class="actor" aria-hidden="true"><i></i></div>
    <div class="terrain barrier" aria-hidden="true"></div>
    <div class="sight" aria-hidden="true"></div>
    <div class="viewmodel ${s.kit.Weapon?'carbine':'sidearm'}" aria-hidden="true"></div>
    <div class="targetInfo"><small>${label} / ${boss?region(r).trophy:sectors[r.zone][5]}</small>
      <strong>${boss?region(r).boss:enemy.name}</strong>
      ${boss?'':`<small>${r.map.enemy} / ${enemy.hp} HP</small><progress class="hostile" max="${enemy.hp}" value="${r.map.enemy}"></progress>`}
    </div>
    <div class="impact" role="status"></div>
  </section>`
}

// Snapshot only the information needed to present the committed turn.
export function combatTurn(r,action,id){
  if(action==='fight'&&r?.map.enemy)return {enemy:r.map.enemy,rounds:[1,3,2,0][id],retreat:id===3}
  if(action==='search'&&r?.event==='boss')return {boss:true,retreat:id===0,tactic:id===1,rounds:id===2?1:0}
}

export function outcome(turn,r,hpLoss){
  const down=!turn.retreat&&(turn.boss?!!r.trophy:r.map.cleared)
  const damage=turn.enemy?turn.enemy-(r.map.enemy??0):0
  const text=turn.retreat?'Withdrew':down?'Target down':turn.boss?'Assault failed':'−'+damage+' HP'
  return {down,text:text+(hpLoss?' · You −'+hpLoss+' HP':'')}
}

// Game state is already saved. The old scene stays visible for the exchange.
export async function exchange(turn,r,hpLoss,sound){
  const scene=document.querySelector('.arena')
  if(!scene)return
  const {down,text}=outcome(turn,r,hpLoss)
  scene.scrollIntoView({block:'nearest'})
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const cue=turn.retreat?'withdraw':turn.tactic?'electronic':'volley'
  play(cue,sound,turn.rounds)
  if(!reduced){
    scene.style.setProperty('--shots',turn.rounds)
    if(turn.rounds)scene.classList.add('firing')
    if(turn.retreat)scene.classList.add('withdraw')
    await wait(turn.rounds?turn.rounds*108:180)
    if(!turn.retreat)scene.classList.add(down?'defeated':'duck')
    if(hpLoss)scene.classList.add('wounded')
  }
  if(hpLoss)play('hit',sound)
  scene.querySelector('.impact').textContent=text
  await wait(reduced?270:down?560:480)
}
