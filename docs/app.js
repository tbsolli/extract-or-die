import {fresh,zones,tiers,upgrades,price,value,total,risk,act} from './game.js'

const $=selector=>document.querySelector(selector)
const key='eod-v1'
let state=fresh(), page='Raid', result, audio
const warn=()=> $('aside').textContent='Storage unavailable. Progress may be lost.'
try {state=JSON.parse(localStorage.getItem(key))||fresh()} catch {warn()}

function feedback(low){
  try{
    navigator.vibrate?.(low?120:12)
    if(!state.sound)return
    audio??=new AudioContext()
    audio.resume()
    const tone=audio.createOscillator(), gain=audio.createGain()
    const t=audio.currentTime
    tone.frequency.value=low?155:540
    tone.frequency.exponentialRampToValueAtTime(low?38:880,t+.1)
    gain.gain.value=.08
    gain.gain.exponentialRampToValueAtTime(.001,t+(low?.5:.14))
    tone.connect(gain).connect(audio.destination)
    tone.start()
    tone.stop(t+.55)
  }catch{}
}
const button=(action,label,id=0,style='',disabled=false)=>
  `<button data-action="${action}" data-id="${id}" class="${style}" ${disabled?'disabled':''}>${label}</button>`

function lobby(){
  return `<h1>Extract <em>or</em> Die</h1><p>Loot. Survive. Repeat.</p>
    <h2>Select raid location <small>01 — 03</small></h2>`+
    zones.map(([name,label,start],i)=>button('deploy',`
    <small>SECTOR 0${i+1}</small><strong>${name}</strong>
    <b class="risk${i}">▰ ${label} risk</b> · ${['Basic','Valuable','Premium'][i]} loot
    <span>›</span>`,i,'zone z'+i)).join('')
}

function raid(r){
  const full=r.bag.length===8
  return `<section class="zone z${r.zone}"><small>SEARCHES / ${r.step}</small>
    <strong>${zones[r.zone][0]}</strong></section>
    <h2>On site <small>${full?'Pack full · Drop to swap':'Tap to pack'}</small></h2>
    <div class="grid found">${r.found.map((item,i)=>button('take',
    `<small>${tiers[item.tier]}</small>${item.name}<br>$${value(state,item)}`,i,'t'+item.tier,full)).join('')||
    `<p>${r.step?'Site cleared.':'Search for loot. Extract to keep it.'}</p>`}</div>
    <h2>Backpack ${r.bag.length}/8 <small>Tap to drop · $${total(state,r.bag)}</small></h2>
    <div class="grid">${Array.from({length:8},(_,i)=>r.bag[i]?button('drop',
    r.bag[i].name+'<br>$'+value(state,r.bag[i]),i,'t'+r.bag[i].tier):'<div>+</div>').join('')}</div>
    <p>Searching leaves site items behind. Death costs your pack except the top ${state.levels[2]} items.</p>
    <div class="actions">${button('extract',r.bag.length?'Extract':'Leave')}
    ${button('search','Search · '+risk(state)+'% death',0,'primary')}</div>`
}
function stash(){
  return `<h1>Stash</h1><p>${state.stash.length} items secured</p>`+
    (state.stash.length?button('bulk','Sell all · $'+total(state,state.stash),0,'primary'):'Extract with loot to fill your stash.')+
    state.stash.map((item,i)=>`<article class="t${item.tier}"><div><small>${tiers[item.tier]}</small>${item.name}</div>
    ${button('sell','Sell $'+value(state,item),i)}</article>`).join('')
}
function hideout(){
  return '<h1>Hideout</h1><p>Permanent upgrades</p>'+upgrades.map(([name,desc],i)=>{
    const level=state.levels[i],cost=price(level)
    return `<article><div>${name} · ${level}/3<p>${desc}</p></div>
      ${button('buy',level===3?'Max':'Buy $'+cost,i,'primary',level===3||state.cash<cost)}</article>`
  }).join('')
}
function summary(){
  return `<h1>${result.survived?'Extracted':'Raid failed'}</h1>
    <p>${result.step} searches · ${result.lost} items lost</p>
    <h2>Secured · $${total(state,result.kept)}</h2>
    ${result.kept.map(item=>`<article class="t${item.tier}">${item.name} <span>$${value(state,item)}</span></article>`).join('')}
    ${button('Raid','New raid',0,'primary')}`
}
const screens={Raid:lobby,Stash:stash,Hideout:hideout}
function render(){
  $('#cash').textContent='$'+state.cash
  $('#audio').textContent=state.sound?'Sound on':'Sound off'
  $('main').innerHTML=state.raid?raid(state.raid):result?summary():screens[page]()
  $('footer').innerHTML=state.raid?'':Object.keys(screens).map(name=>button(name,name,0,!result&&page===name?'active':'')).join('')
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button')
  if(!target)return
  const {action,id}=target.dataset
  if(target.id==='audio')state.sound=!state.sound
  else if(action in screens){
    result=null
    page=action
    scrollTo(0,0)
  }else{
    result=act(state,action,Number(id))
    if(result||action==='deploy')scrollTo(0,0)
  }
  try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}
  feedback(result&&!result.survived)
  render()
})
render()
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{
  $('aside').textContent='Offline installation failed. Reconnect and reload.'
})
