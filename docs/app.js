import {play} from './audio.js'
import {gear,kitValue} from './gear.js'
import {backpack,isKey,canTake,exits,damage,conditions,restore,choices,alertText,fresh,zones,tiers,upgrades,price,value,total,risk,act} from './game.js'

const $=selector=>document.querySelector(selector)
const key='eod-v1'
let selected=null,leaving=false
let state=fresh(), page='Raid', result
const warn=()=> $('aside').textContent='Storage unavailable. Progress may be lost.'
try {state=restore(JSON.parse(localStorage.getItem(key))||fresh())} catch {warn()}

const button=(action,label,id=0,style='',disabled=false)=>
  `<button data-action="${action}" data-id="${id}" class="${style}" ${disabled?'disabled':''}>${label}</button>`

function lobby(){
  return `<h1>Extract <em>or</em> Die</h1><p>Loot. Survive. Repeat.</p>
    <h2>Select raid location <small>V0.2.2</small></h2>`+
    zones.map(([name,label,start],i)=>button('select',`
    <small>SECTOR 0${i+1}</small><strong>${name}</strong>
    <b class="risk${i}">▰ ${label} risk</b> · ${['Basic','Valuable','Premium'][i]} loot
    <span>›</span>`,i,'zone z'+i)).join('')
}

function kitNames(){
  return Object.values(state.kit).map(id=>gear[id][0]).join(' · ')||'Free kit'
}
function loadout(){
  return `<h1>${zones[selected][0]}</h1>
    <p>Buy once and reuse until lost. Death destroys equipped gear. Stored gear stays safe.</p>
    <h2>Loadout <small>$${kitValue(state)} at risk</small></h2>
    ${gear.map(([name,cost,slot,power],id)=>{
      const owned=state.owned.includes(id)
      const active=state.kit[slot]===id
      const effect=slot==='Weapon'?'−'+power+'% hit chance':slot==='Armor'?'−'+power+'% damage':'Unlock night raids'
      return button('equip',`<span>${name}<small>${effect}</small></span>
        <span>${active?'Remove':owned?'Equip':'Buy $'+cost}</span>`,id,'route '+(active?'active':''),!owned&&state.cash<cost)
    }).join('')}
    ${state.kit.Optics!=null?button('night',state.night?'Night · 2× loot value, +12% hit':'Day · Switch to night',0,'route active'):''}
    <p>One weapon, one armor and one optic. Buying equips immediately. Remove all to run free.</p>
    <div class="actions">${button('Raid','Back')}${button('deploy',state.night?'Deploy · Night':'Deploy · Day',selected,'primary')}</div>`
}
function extraction(r){
  const {ambush,injury,key,payout}=exits(state)
  const route=(id,name,info,disabled=false)=>button('review',`<span>${name}<small>${info}</small></span>›`,id,'route',disabled)
  return `<h1>Extraction</h1>
    <p>${r.hp} HP · $${total(state,r.bag)} loot · $${kitValue(state)} gear</p>
    <h2>Choose your exit</h2>
    ${route(0,'Forest trail',ambush+'% ambush · −'+injury+' HP'+(injury>=r.hp?' · Lethal':''))}
    ${route(1,'Emergency evacuation','Safe · Sell all loot now for $'+payout+' (70%)')}
    ${route(2,'Underground tunnel','Safe · Uses one Vault key from the key slot',key<0)}
    ${route(3,'Helicopter','Safe · Pay $1,000 cash',state.cash<1000)}
    <p>Select a route to review and confirm. On death you lose equipped gear and all but your ${state.levels[2]} most valuable packed items.</p>
    ${button('back','Return to raid',0,'primary')}`
}
function raid(r){
  const pack=backpack(r)
  const keys=r.bag.filter(isKey)
  const full=pack.length===8
  const event=alertText(r)
  const kits=r.bag.filter(item=>item.name==='Medkit').length
  const status=r.bleed?'Bleeding · −5 HP per move':'Stable'
  return `<section class="zone z${r.zone}"><small>MOVE ${r.step} / ${zones[r.zone][0]}</small>
    <div class="vitals ${r.hp<=35?'critical':''}">+ ${r.hp} HP <span class="signal">Noise ${r.noise}/6</span></div>
    <div class="meter"><div style="width:${r.hp}%"></div></div>
    <small class="${r.bleed?'risk2':''}">${status}</small></section>
    <small class="weather">${state.night?'Night ×2':'Day'} / ${conditions[r.condition]}</small>
    <div class="report"  role="status">${r.log[0]||'Choose a site below. Pack loot before moving.'}</div>
    <h2>On site <small>${full&&r.found.some(isKey)?'Tap to collect keys':full?'Pack full · Drop to swap':'Tap to collect'}</small></h2>
    <div class="grid found">${r.found.map((item,i)=>button('take',
    `<small>${tiers[item.tier]}</small>${item.name}<br>$${value(state,item)}`,i,'t'+item.tier,!canTake(r,item))).join('')||
    '<p>No loose items</p>'}</div>
    <h2>Backpack ${pack.length}/8 <small>Tap to drop · $${total(state,pack)}</small></h2>
    <div class="grid">${Array.from({length:8},(_,i)=>pack[i]?button('drop',
    pack[i].name+'<br>$'+value(state,pack[i]),r.bag.indexOf(pack[i]),'t'+pack[i].tier):'<div>+</div>').join('')}</div>
    ${button('drop',`
      <span>Key slot · ${keys.length?'Vault key ×'+keys.length:'Empty'}</span>
      <small>${keys.length?'Drop one · $'+total(state,keys):'Vault keys'}</small>`,
      r.bag.findIndex(isKey),'keyslot',!keys.length)}
    <div class="decision ${event?'alert':''}">
    ${event?`<h2>⚠ ${event[0]}</h2><p>${event[1]}</p>`:'<h2>Explore <small>Choose a site</small></h2>'}
    ${choices(r).map((site,i)=>button('search',`
      <span>${site.name}<small>${site.reward} · Noise ${site.noise>0?'+':''}${site.noise}</small></span>
      <span class="risk${i}">${risk(state,site)}% hit<small>${site.damage?'−'+damage(state,site.damage+10)+' HP':'No hit'}</small></span>`,i,'route')).join('')}</div>
    <p>Moving leaves site items behind. Noise raises hit and encounter chances. Check exit risks before leaving. Medkits restore 40 HP and stop bleeding.</p>
    ${r.log.length?'<h2>Raid log</h2>'+r.log.map(line=>'<p>'+line+'</p>').join(''):''}
    <p>${kitNames()} · $${kitValue(state)} at risk</p>
    <div class="actions">${button('heal','Heal ×'+kits,0,'',!kits||r.hp===100&&!r.bleed)}
    ${button('leave',r.bag.length?'Extract $'+total(state,r.bag):'Leave',0,'primary')}</div>`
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
  }).join('')+button('wipe','Reset local progress',0,'reset')
}
function summary(){
  return `<h1>${result.survived?'Extracted':'Raid failed'}</h1>
    <p>${result.route}</p>
    ${result.lostGear.length?'<p class="risk2">Lost: '+result.lostGear.map(i=>gear[i][0]).join(', ')+'</p>':''}
    <p>${result.step} moves · ${result.hp} HP · ${result.lost} items lost</p>
    <p>${result.record?"New record! ":""}Best extraction · $${state.best}</p><h2>${result.payout==null?'Secured':'Sold for $'+result.payout+' · Value'} · $${total(state,result.kept)}</h2>
    ${result.kept.map(item=>`<article class="t${item.tier}">${item.name} <span>$${value(state,item)}</span></article>`).join('')}
    ${button('Raid','New raid',0,'primary')}`
}
const screens={Raid:lobby,Stash:stash,Hideout:hideout}
function render(){
  $('#cash').textContent='$'+state.cash
  $('#audio').textContent=state.sound?'Sound on':'Sound off'
  $('main').innerHTML=state.raid?(leaving?extraction(state.raid):raid(state.raid)):selected!=null?loadout():result?summary():screens[page]()
  $('footer').innerHTML=state.raid||selected!=null?'':Object.keys(screens).map(name=>button(name,name,0,!result&&page===name?'active':'')).join('')
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button')
  if(!target)return
  const {action,id}=target.dataset
  const dialog=$('dialog')
  if(action==='review'){
    const r=state.raid
    const title=target.querySelector('span').firstChild.textContent
    const terms=target.querySelector('small').textContent
    const warning=r.found.length?'\nLeave '+r.found.length+(r.found.length===1?' loose item behind.':' loose items behind.'):''
    $('#question').textContent='Extract via '+title+'?'
    $('#terms').textContent=terms+'\nLoot $'+total(state,r.bag)+' · Gear $'+kitValue(state)+warning
    const confirm=dialog.querySelector('.primary')
    confirm.dataset.id=id
    confirm.disabled=true
    dialog.showModal()
    // Keep a second tap on the route from accepting the dialog.
    setTimeout(()=>{confirm.disabled=false},350)
    play('review',state.sound)
    return
  }
  if(action==='cancel'){
    dialog.close()
    play('cancel',state.sound)
    return
  }
  if(action==='extract'){
    if(!dialog.open||target.disabled)return
    dialog.close()
  }
  const hp=state.raid?.hp
  const tier=action==='take'?state.raid.found[id].tier:0
  if(target.id==='audio')state.sound=!state.sound
  else if(action==='wipe'){
    if(prompt('Delete cash, gear, stash, upgrades and records on this device? Type RESET to confirm.')!=='RESET')return
    state=fresh()
    page='Raid'
    scrollTo(0,0)
  }else if(action==='select'){
    selected=Number(id)
    scrollTo(0,0)
  }else if(action==='leave'||action==='back'){
    leaving=action==='leave'
    scrollTo(0,0)
  }else if(action in screens){
    selected=null
    result=null
    page=action
    scrollTo(0,0)
  }else{
    if(action==='deploy')selected=null
    if(action==='extract')leaving=false
    result=act(state,action,Number(id))
    if(result||action==='deploy')scrollTo(0,0)
  }
  try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}
  const hit=state.raid?.hp<hp || result&&!result.survived
  navigator.vibrate?.(hit?120:12)
  const cue=action==='extract'||action==='search'
    ? result ? (result.survived?'success':'death') : hit?'hit':action
    : action
  play(cue,state.sound,tier)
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
