import {restore,choices,alertText,fresh,zones,tiers,upgrades,price,value,total,risk,act} from './game.js'

const $=selector=>document.querySelector(selector)
const key='eod-v1'
let state=fresh(), page='Raid', result, audio
const warn=()=> $('aside').textContent='Storage unavailable. Progress may be lost.'
try {state=restore(JSON.parse(localStorage.getItem(key))||fresh())} catch {warn()}

function feedback(low,tier){
  try{
    navigator.vibrate?.(low?120:12)
    if(!state.sound)return
    audio??=new AudioContext()
    audio.resume()
    const tone=audio.createOscillator(), gain=audio.createGain()
    const t=audio.currentTime
    tone.frequency.value=low?155:440+110*(tier??0)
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
    <h2>Select raid location <small>V0.15</small></h2>`+
    zones.map(([name,label,start],i)=>button('deploy',`
    <small>SECTOR 0${i+1}</small><strong>${name}</strong>
    <b class="risk${i}">▰ ${label} risk</b> · ${['Basic','Valuable','Premium'][i]} loot
    <span>›</span>`,i,'zone z'+i)).join('')
}

function raid(r){
  const full=r.bag.length===8
  const event=alertText(r)
  const kits=r.bag.filter(item=>item.name==='Medkit').length
  const status=r.bleed?'Bleeding · −5 HP per move':'Stable'
  return `<section class="zone z${r.zone}"><small>MOVE ${r.step} / ${zones[r.zone][0]}</small>
    <div class="vitals ${r.hp<=35?'critical':''}">+ ${r.hp} HP <span class="signal">Noise ${r.noise}/6</span></div>
    <div class="meter"><div style="width:${r.hp}%"></div></div>
    <small class="${r.bleed?'risk2':''}">${status}</small></section>
    <div class="report" role="status">${r.log[0]||'Choose a site below. Pack loot before moving.'}</div>
    <h2>On site <small>${full?'Pack full · Drop to swap':'Tap to pack'}</small></h2>
    <div class="grid found">${r.found.map((item,i)=>button('take',
    `<small>${tiers[item.tier]}</small>${item.name}<br>$${value(state,item)}`,i,'t'+item.tier,full)).join('')||
    '<p>No loose items</p>'}</div>
    <h2>Backpack ${r.bag.length}/8 <small>Tap to drop · $${total(state,r.bag)}</small></h2>
    <div class="grid">${Array.from({length:8},(_,i)=>r.bag[i]?button('drop',
    r.bag[i].name+'<br>$'+value(state,r.bag[i]),i,'t'+r.bag[i].tier):'<div>+</div>').join('')}</div>
    <div class="decision ${event?'alert':''}">
    ${event?`<h2>⚠ ${event[0]}</h2><p>${event[1]}</p>`:'<h2>Explore <small>Choose a site</small></h2>'}
    ${choices(r).map((site,i)=>button('search',`
      <span>${site.name}<small>${site.reward} · Noise ${site.noise>0?'+':''}${site.noise}</small></span>
      <span class="risk${i}">${risk(state,site)}% hit<small>${site.damage?'−'+site.damage+' HP':'No hit'}</small></span>`,i,'route')).join('')}</div>
    <p>Moving leaves site items behind. Noise raises hit and encounter chances. Extract safely at any time. Medkits restore 40 HP and stop bleeding.</p>
    ${r.log.length?'<h2>Raid log</h2>'+r.log.map(line=>'<p>'+line+'</p>').join(''):''}
    <div class="actions">${button('heal','Heal ×'+kits,0,'',!kits||r.hp===100&&!r.bleed)}
    ${button('extract',r.bag.length?'Extract $'+total(state,r.bag):'Leave',0,'primary')}</div>`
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
    <p>${result.step} moves · ${result.hp} HP · ${result.lost} items lost</p>
    <p>${result.record?"New record! ":""}Best extraction · $${state.best}</p><h2>Secured · $${total(state,result.kept)}</h2>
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
  const hp=state.raid?.hp
  const tier=action==='take'?state.raid.found[id].tier:0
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
  const hit=state.raid?.hp<hp || result&&!result.survived
  feedback(hit,tier)
  render()
  if(action==='search'&&state.raid){
    $('main').className=hit?'reveal hit':'reveal'
    scrollTo(0,0)
  }else $('main').className=''
})
render()
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{
  $('aside').textContent='Offline installation failed. Reconnect and reload.'
})
