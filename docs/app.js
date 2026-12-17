import {available,region} from './events.js'
import {cells,size,move,fits} from './grid.js'
import {installArt,art} from './art.js'
import {play} from './audio.js'
import {gear,kitValue} from './gear.js'
import {recipes,materials,requirements,canBuild,backpack,isKey,canTake,exits,damage,conditions,restore,choices,alertText,fresh,zones,tiers,upgrades,price,value,total,risk,act} from './game.js'

installArt()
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
    <h2>Select raid location <small>V0.22</small></h2>`+
    zones.map(([name,label,start],i)=>button('select',`
    <small>SECTOR 0${i+1}</small><strong>${name}</strong>
    <b class="risk${i}">▰ ${label} risk</b> · ${['Basic','Valuable','Premium'][i]} loot
    <span>›</span>`,i,'zone z'+i)).join('')
}

function kitNames(){
  return Object.values(state.kit).map(id=>gear[id][0]).join(' · ')||'Free kit'
}
function loadout(){
  const z=region({zone:selected})
  return `<h1>${zones[selected][0]}</h1>
    <p>Buy once and reuse until lost. Death destroys equipped gear. Stored gear stays safe.</p>
    <div class="intel">${art(z.trophy)}<div><small>Boss · ${z.boss}</small>Boss tactic · Save ${z.item}</div></div>
    <h2>Loadout <small>$${kitValue(state)} at risk</small></h2>
    ${gear.map(([name,cost,slot,power],id)=>{
      const owned=state.owned.includes(id)
      const active=state.kit[slot]===id
      const effect=slot==='Pack'?'4 × '+power/4+' · '+power+' cells':slot==='Weapon'?'−'+power+'% hit chance':slot==='Armor'?'−'+power+'% damage':'Unlock night raids'
      return button('equip',`${art(name)}<span>${name}<small>${effect}</small></span>
        <span>${active?'Remove':owned?'Equip':'Buy $'+cost}</span>`,id,'route '+(active?'active':''),!owned&&state.cash<cost)
    }).join('')}
    ${state.kit.Optics!=null?button('night',state.night?'Night · 2× loot value, +12% hit':'Day · Switch to night',0,'route active'):''}
    <p>Free pack · 4 × 3. Equip one item per category. Buying equips immediately. Remove all to run free.</p>
    <div class="actions">${button('Raid','Back')}${button('deploy',state.night?'Deploy · Night':'Deploy · Day',selected,'primary')}</div>`
}
function extraction(r){
  const {ambush,injury,key,payout}=exits(state)
  const route=(id,name,info,disabled=false)=>button('review',`<span>${name}<small>${info}</small></span>›`,id,'route',disabled)
  return `<h1>Extraction</h1>
    <p>${r.hp} HP · $${total(state,r.bag)} loot · $${kitValue(state)} gear</p>
    <h2>Choose your exit</h2>
    ${route(0,'Forest trail',ambush+'% ambush · −'+injury+' HP'+(injury>=r.hp?' · Lethal':''))}
    ${route(1,'Emergency evacuation','Safe · Sell all loot including materials for $'+payout+' (70%)')}
    ${route(2,'Underground tunnel','Safe · Uses one Vault key from the key slot',key<0)}
    ${route(3,'Helicopter','Safe · Pay $1,000 cash',state.cash<1000)}
    <p>Select a route to review and confirm. On death you lose equipped gear and all but your ${state.levels[2]} most valuable packed items.</p>
    ${button('back','Return to raid',0,'primary')}`
}
let editing=null
function inventory(r,pack){
  const item=editing?.item
  const occupied=new Set(pack.filter(other=>other!==item).flatMap(other=>cells(other)))
  const used=pack.reduce((sum,other)=>sum+cells(other).length,0)
  const tile=(other)=>{
    const [w,h]=size(other)
    const style=`grid-area:${1+Math.floor(other.pos/4)}/${1+other.pos%4}/span ${h}/span ${w}`
    return `<button style="${style}" class="tile t${other.tier} ${other.turned?'turned':''}" data-action="edit" data-id="${r.bag.indexOf(other)}">
      ${art(other.name)}<span>${other.name} <b>$${value(state,other)}</b></span></button>`
  }
  const targets=item?Array.from({length:r.capacity},(_,pos)=>pos)
    .filter(pos=>fits(r,item,pos,editing.turned)):[]
  const preview=item&&targets.length?cells(item,targets.includes(item.pos)?item.pos:targets[0],editing.turned):[]
  const board=Array.from({length:r.capacity},(_,pos)=>{
    if(occupied.has(pos))return ''
    const valid=targets.includes(pos)
    const origin=preview.includes(pos)
    return button('place',valid?'＋':'',pos,'cell '+(valid?'valid ':'')+(origin?'origin':''),!valid)
  }).join('')
  let controls=''
  if(item){
    const [w,h]=size(item,editing.turned)
    controls=`<div class="edit">${art(item.name)}<div>${item.name} · ${w}×${h}
      <small>${targets.length?'Tap + for top left':'No fit · Rotate'}</small></div>
      ${w===h?'':button('rotate','Rotate')}${button('discard','Drop')}${button('done','Cancel')}</div>`
  }
  return `<h2>Pack ${used}/${r.capacity} <small>${item?'Choose position':'Tap to move'} · $${total(state,pack)}</small></h2>
    <div class="board">${pack.filter(other=>other!==item).map(tile).join('')}${board}</div>${controls}`
}
function raid(r){
  const {demand}=materials(state)
  const counter=region(r).item
  const pack=backpack(r)
  for(const item of pack)demand.set(item.name,(demand.get(item.name)||0)-1)
  const keys=r.bag.filter(isKey)
  const blocked=r.found.some(item=>!canTake(r,item))
  const event=alertText(r)
  const kits=r.bag.filter(item=>item.name==='Medkit').length
  const status=r.bleed?'Bleeding · −5 HP per move':'Stable'
  return `<section class="zone z${r.zone}"><small>MOVE ${r.step} / ${zones[r.zone][0]}</small>
    <div class="vitals ${r.hp<=35?'critical':''}">+ ${r.hp} HP <span class="signal">Noise ${r.noise}/6</span></div>
    <div class="meter"><div style="width:${r.hp}%"></div></div>
    <small class="${r.bleed?'risk2':''}">${status}</small></section>
    <small class="weather">${state.night?'Night ×2':'Day'} / ${conditions[r.condition]}</small>
    <div class="report"  role="status">${r.log[0]||'Choose a site below. Pack loot before moving.'}</div>
    ${event?`<button class="intel" data-action="jump">${r.event==='boss'?art(region(r).trophy):'⚠'} ${event[0]} <small>Choices ↓</small></button>`:''}
    <h2>On site <small>${blocked?'Dimmed · No space':'Tap to collect'}</small></h2>
    <div class="grid found">${r.found.map((item,i)=>button('take',
    `<small>${tiers[item.tier]} · ${isKey(item)?'Key':size(item,false).join('×')}</small>
    ${art(item.name)}${item.name} $${value(state,item)}${item.name===counter&&r.step<=7&&!r.trophy?'<small class=needed>Boss tactic</small>':demand.get(item.name)>0?'<small class=needed>Hideout</small>':''}`,i,'t'+item.tier,!canTake(r,item))).join('')||
    '<p>No loose items</p>'}</div>
    ${inventory(r,pack)}
    ${button('drop',`
      <span>Key slot · ${keys.length?'Vault key ×'+keys.length:'Empty'}</span>
      <small>${keys.length?'Drop one · $'+total(state,keys):'Vault keys'}</small>`,
      r.bag.findIndex(isKey),'keyslot',!keys.length)}
    <div id="decision" class="decision ${event?'alert':''} ${r.event==='boss'?'boss':''}">
    ${event?`<h2>⚠ ${event[0]}</h2><p>${event[1]}</p>`:'<h2>Explore <small>Choose a site</small></h2>'}
    ${r.bleed?'<p class="risk2">Bleeding costs 5 HP even if you avoid a hit.</p>':''}
    ${choices(r).map((site,i)=>{
      const ready=available(r,site)
      const loss=site.damage?damage(state,site.damage+10):0
      const chance=risk(state,site)
      const warning=r.bleed&&r.hp<=5?'Fatal bleed':chance&&loss+(r.bleed?5:0)>=r.hp?'Fatal if hit':''
      return button('search',`
        <span>${site.name}<small>${site.reward} · Noise ${site.noise>0?'+':''}${site.noise}</small>
        ${site.cost?`<small class="risk1">${ready?'Uses':'Needs'} 1 ${site.cost}</small>`:''}</span>
        <span class="risk${i}">${chance}% hit<small>${loss?'−'+loss+' HP':'No hit'}</small>
        ${warning?'<small class="risk2">'+warning+'</small>':''}</span>`,i,'route',!ready)
    }).join('')}</div>
    <p>Moving leaves site items behind. Noise raises hit and encounter chances. Check exit risks before leaving. Medkits restore 40 HP and stop bleeding.</p>
    ${r.log.length?'<h2>Raid log</h2>'+r.log.map(line=>'<p>'+line+'</p>').join(''):''}
    <p>${kitNames()} · $${kitValue(state)} at risk</p>
    <div class="actions">${button('heal','Heal ×'+kits,0,'',!kits||r.hp===100&&!r.bleed)}
    ${button('leave',r.bag.length?'Extract $'+total(state,r.bag):'Leave',0,'primary')}</div>`
}
function stash(){
  const {reserved}=materials(state)
  const extra=state.stash.filter(item=>!reserved.has(item))
  return `<h1>Stash</h1><p>${state.stash.length} secured · ${reserved.size} saved for next upgrades</p>`+
    (state.stash.length?button('bulk','Sell surplus · $'+total(state,extra),0,'primary',!extra.length):'Extract with loot to fill your stash.')+
    state.stash.map((item,i)=>`<article class="t${item.tier}">${art(item.name)}<div><small>${reserved.has(item)?'Hideout':tiers[item.tier]}</small>${item.name}</div>
    ${button('sell','Sell $'+value(state,item),i)}</article>`).join('')
}
function hideout(){
  const cabinet=zones.map(([name],zone)=>{
    const z=region({zone})
    const earned=state.trophies.includes(z.trophy)
    return `<div class="part ${earned?'earned':''}">${art(z.trophy)}<div>${z.trophy}<small>${name}</small></div><b>${earned?'Secured':z.boss}</b></div>`
  }).join('')
  return `<h1>Hideout</h1><h2>Boss trophies · ${state.trophies.length}/3</h2>${cabinet}
    <p>Extract alive with a trophy to record it permanently. You can sell it afterwards.</p><h2>Facilities</h2>`+'<p>Upgrades consume the listed items from your stash, cheapest first. Sell surplus keeps materials for each next upgrade.</p>'+upgrades.map(([name,desc],i)=>{
    const level=state.levels[i],max=recipes[i].length
    return `<article class="facility"><div>${name} · ${level}/${max}<p>${desc}</p>
      ${requirements(state,i).map(({name,count,items})=>`<div class="part">${art(name)}${name}<b class="${items.length===count?'risk0':'risk1'}">${items.length}/${count}</b></div>`).join('')}
      ${button('buy',level===max?'Max level':'Upgrade · $'+price(level),i,'primary',!canBuild(state,i))}</div></article>`
  }).join('')+button('wipe','Reset local progress',0,'reset')
}
function summary(){
  return `<h1>${result.survived?'Extracted':'Raid failed'}</h1>
    <p>${result.route}</p>
    ${result.trophy?`<div class="intel">${art(result.trophy)}${result.trophy} · ${result.collected?'Recorded':'Not recorded'}</div>`:''}
    ${result.lostGear.length?'<p class="risk2">Lost: '+result.lostGear.map(i=>gear[i][0]).join(', ')+'</p>':''}
    <p>${result.step} moves · ${result.hp} HP · ${result.lost} items lost</p>
    <p>${result.record?"New record! ":""}Best extraction · $${state.best}</p><h2>${result.payout==null?'Secured':'Sold for $'+result.payout+' · Value'} · $${total(state,result.kept)}</h2>
    ${result.kept.map(item=>`<article class="t${item.tier}">${art(item.name)}${item.name} <span>$${value(state,item)}</span></article>`).join('')}
    ${button('Raid','New raid',0,'primary')}`
}
const screens={Raid:lobby,Stash:stash,Hideout:hideout}
function render(){
  $('#cash').textContent='$'+state.cash
  $('#audio').textContent=state.sound?'Sound on':'Sound off'
  $('main').innerHTML=state.raid?(leaving?extraction(state.raid):raid(state.raid)):selected!=null?loadout():result?summary():screens[page]()
  $('footer').innerHTML=state.raid||selected!=null?'':Object.keys(screens).map(name=>button(name,name,0,!result&&page===name?'active':'')).join('')
}
// Preview the footprint while a finger or pointer rests on a valid cell.
document.addEventListener('pointerdown',event=>{
  const target=event.target.closest('.cell.valid')
  if(!editing||!target)return
  const area=cells(editing.item,Number(target.dataset.id),editing.turned)
  document.querySelectorAll('.cell').forEach(cell=>cell.classList.toggle('origin',area.includes(Number(cell.dataset.id))))
})
document.addEventListener('click',event=>{
  const target=event.target.closest('button')
  if(!target)return
  const {action,id}=target.dataset
  if(action==='jump'){
    $('#decision').scrollIntoView({block:'center'})
    return
  }
  if(action==='search'){
    const site=choices(state.raid)[id]
    if(site.cost&&!confirm('Use one '+site.cost+' for '+site.name+'? This consumes the item.'))return
  }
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
  if(!['rotate','place','discard'].includes(action))editing=null
  if(action==='sell' && materials(state).reserved.has(state.stash[id]) &&
    !confirm('This item is needed for a hideout upgrade. Sell it anyway?'))return
  const hp=state.raid?.hp
  const tier=action==='take'?state.raid.found[id].tier:0
  if(action==='edit'){
    const item=state.raid.bag[id]
    editing={item,turned:item.turned}
  }else if(action==='rotate'){
    editing.turned=!editing.turned
  }else if(action==='place'){
    move(state.raid,editing.item,Number(id),editing.turned)
    editing=null
  }else if(action==='discard'){
    act(state,'drop',state.raid.bag.indexOf(editing.item))
    editing=null
  }else if(action==='done'){
    editing=null
  }else if(target.id==='audio')state.sound=!state.sound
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
  if(editing)$('.edit').scrollIntoView({block:'nearest'})
  if(action==='search'&&state.raid){
    $('main').className=hit?'reveal hit':'reveal'
    scrollTo(0,0)
  }else $('main').className=''
})
render()
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{
  $('aside').textContent='Offline installation failed. Reconnect and reload.'
})
