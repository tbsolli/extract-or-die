import {fieldGear,trialGoal,mastered,guaranteed,dropStatus} from './fieldGear.js'
import {badge,locker,slots} from './locker.js'
import {recordWealth,dress,signed,styleId,styleGoal} from './wealth.js'
import {journey,chapterCard,collectChapters} from './chapters.js'
import {loadSlot,writeSlot} from './saves.js'
import {wordmark,tabIcon} from './identity.js'
import {assignment,factions,readyForExit} from './factions.js'
import {modes,rule,protection} from './modes.js'
import {gallery} from './gallery.js'
import {wounds,fieldAid} from './medicine.js'
import {fronts,outlook} from './world.js'
import {startUpdates,showUpdate,checkUpdate} from './updates.js'
import {bunker,roomDetail,roomTabs} from './hideout.js'
import {chart,bindChart} from './tactical.js'
import {arena,combatTurn,exchange} from './combat.js'
import {debrief,countHaul} from './debrief.js'
import {sectorBonus,activeSignal,stageSite,pending,sealed,lootCleared} from './scavenge.js'
import {searchView} from './searchView.js'
import {container,enableDrag,reveal,soundFor} from './loot.js'
import {fieldView,particles} from './field.js'
import {ridgeView,weather} from './ridge.js'
import {ambience} from './audio.js'
import {trained,healing} from './operator.js'
import {career,training} from './report.js'
import {orders,collection,objectives} from './patches.js'
import {huntStatus,grades,patrol,patrolRisk,threat,pressure,targets} from './operations.js'
import {sectors,hostile,ranks,thresholds,perks,rank} from './maps.js'
import {combatOptions,patrolOptions} from './game.js'
import {missionItem,traders,contract,offer,request,discount,trade} from './market.js'
import {effects,relics} from './relics.js'
import {haul} from './game.js'
import {earned,medals} from './stats.js'
import {report,profile,showcase,shareText,callSign} from './report.js'
import {rooms,plans,project,count,capacity,enough,supplyNames,parts} from './base.js'
import {encounterArt,encounterCue} from './encounters.js'
import {available,region} from './events.js'
import {packBar,chooseSwap} from './packing.js'
import {pairs,partners,linked,circuits,cells,size,move,fits,packingPlan,packItems} from './grid.js'
import {installArt,art} from './art.js'
import {play} from './audio.js'
import {gear,kitValue,mods,weaponNotes,routeBonus} from './gear.js'
import {recipes,materials,requirements,canBuild,backpack,isKey,canTake,exits,damage,conditions,choices,alertText,fresh,zones,tiers,upgrades,price,value,total,risk,act} from './game.js'

installArt()
const $=selector=>document.querySelector(selector)
const damaged=new Set()
const activeKey='eod-active'
let active=0,panel=0,notification=''
let slot=0,lockerTab=0
let selected=null,leaving=false
let state=fresh(),page='Raid',result
const warn=()=> $('aside').textContent='Storage unavailable. Progress may be lost.'
function readSlot(id){
  try{
    return loadSlot(localStorage,id,()=> $('aside').textContent='Recovered a local operator save from backup.')
  }catch{
    damaged.add(id)
    $('aside').textContent='Cannot read operator '+(id+1)+'. Saving disabled for this slot.'
    return null
  }
}
function storeSlot(id,s){
  if(damaged.has(id))return
  if(!writeSlot(localStorage,id,s))$('aside').textContent='Saved without backup. Device storage is low.'
}
function save(){storeSlot(active,state)}
try{
  const id=Number(localStorage.getItem(activeKey))
  if(Number.isInteger(id)&&id>=0&&id<8)active=id
  state=readSlot(active)||fresh()
}catch{warn()}
profile(state)
function roster(){
  const rows=[]
  try{
    for(let id=0;id<8;id++){
      const s=id===active?state:readSlot(id)
      if(s)rows.push({id,name:profile(s).name,best:s.best,wins:s.stats.wins,medals:earned(s).length})
    }
  }catch{warn()}
  return rows
}
function operatorAction(action,id){
  const p=profile(state)
  if(action==='panel'){panel=id;scrollTo(0,0)}
  else if(action==='nickname'||action==='create'){
    const name=callSign()
    if(!name)return
    const list=roster()
    if(list.some(row=>row.name.toLowerCase()===name.toLowerCase())){
      alert('That name is already in use.')
      return
    }
    if(action==='nickname')p.name=name
    else{
      const free=Array.from({length:8},(_,i)=>i).find(i=>!damaged.has(i)&&!list.some(row=>row.id===i))
      if(free==null)return
      const next=fresh()
      profile(next).name=name
      changeSlot(free,next)
    }
  }else if(action==='switch'){
    const next=readSlot(id)
    if(next)changeSlot(id,next)
  }else if(action==='theme')p.theme=(p.theme+1)%3
  else if(action==='mount'){
    const item=state.stash[id]
    if(item&&p.loot.length<3&&!p.loot.some(x=>x.name===item.name))p.loot.push({name:item.name,tier:item.tier})
  }else if(action==='unmount')p.loot.splice(id,1)
  else if(action==='pin'){
    const m=medals(state)[id]
    if(!m?.earned)return
    if(p.pins.includes(m.name))p.pins=p.pins.filter(name=>name!==m.name)
    else if(p.pins.length<3)p.pins.push(m.name)
  }
}
function changeSlot(id,next){
  save()
  profile(next)
  storeSlot(id,next)
  localStorage.setItem(activeKey,String(id))
  active=id
  state=next
  result=null
  roomId=null
  baseTab=0
  scrollTo(0,0)
}
const button=(action,label,id=0,style='',disabled=false)=>
  `<button data-action="${action}" data-id="${id}" class="${style}" ${disabled?'disabled':''}>${label}</button>`

function campaignStatus(){
  const job=assignment(state)
  if(!job)return ''
  const complete=readyForExit(state)
  return `<div class="directive"><small>${job.group.name} · ${job.step+1}/3 · +$${job.reward}</small>
    ${complete?'Ready · Extract alive':job.goal}
    ${!complete&&state.raid&&state.raid.step<2?'<small>Minimum 2 moves</small>':''}</div>`
}
function campaignView(){
  const group=factions[dealer]
  const job=assignment(state,dealer)
  if(!job)return '<div class="directive">★ '+group.name+' complete · '+group.title+' unlocked</div>'
  const active=state.campaign?.active===dealer
  return `<div class="directive">
    <small>${group.name} · Chapter ${job.step+1}/3 · +$${job.reward}</small>
    <strong>${job.title}</strong><p>“${job.story}”</p>
    ${job.goal}. Extract after 2+ moves.
    ${active?'<small>Active · Next chapter starts automatically</small>':button('enlist',assignment(state)?'Switch faction · Keep progress':'Start campaign',dealer,'primary')}
  </div>`
}
let dealer=0
function jobList(){
  const active=traders.map((t,i)=>{
    const job=contract(state,i)
    if(!job.active)return ''
    return `<div class="metric"><span>${t.name} · ${job.goal}</span><b>${state.market.contacts[i].progress}/${job.target}</b></div>`
  }).join('')
  return active?`<details class="missions"><summary>Active contracts</summary>${active}<p>Extract after 2+ moves. Progress updates on return.</p></details>`:''
}
function marketView(){
  const t=traders[dealer],c=state.market.contacts[dealer]
  const job=contract(state,dealer)
  const q=request(state,dealer)
  const full=state.stash.length>=capacity(state)
  const reserved=q.item&&materials(state).reserved.has(q.item)
  return `<h1>Market</h1>
    <div class="strip">${traders.map((tr,i)=>button('dealer',tr.name+(state.market.contacts[i].job!=null?' •':''),i,i===dealer?'active':'')).join('')}</div>
    <div class="handler" style="--row:${dealer*50}%"><small>${t.role}</small><strong>${t.name}</strong><small>Rep ${c.rep} · ${discount(c.rep)}% discount</small></div>
    ${campaignView()}
    <article class="facility"><div><h2>${job.title}<small>+$${job.reward} · +1 rep</small></h2>
      <p>${job.goal} · ${c.progress}/${job.target}</p>
      ${job.active?'<small class="risk0">Active · Keep your loot</small>':button('accept','Accept contract',dealer,'primary')}
    </div></article>
    <p>Extract after 2+ moves to progress. Brought supplies do not count. Each contract gives 5% off up to 20%.</p>
    <h2>Wanted <small>50% above stash price</small></h2>
    <article>${art(q.name)}<div>${q.name}<small>${q.sold?'Filled':reserved?'Reserved':q.item?'In stash':'Find in raid'}</small></div>
      ${button('supplyDeal',q.sold?'Sold':q.item?'Sell $'+q.price:'Missing',dealer,'',q.sold||!q.item)}</article>
    <h2>Stock · Cycle ${state.market.cycle+1}<small>${state.stash.length}/${capacity(state)} slots</small></h2>
    ${full?'<p class="risk1">Free up stash space to buy.</p>':''}
    ${t.stock.map((_,slot)=>{
      const o=offer(state,dealer,slot)
      const label=o.sold?'Sold out':o.locked?'Rep 3':'Buy $'+o.price
      return `<article>${art(o.name)}<div>${o.name}<small class="${o.rate<100?'risk0':'risk1'}">${o.rate===100?'Standard':(o.rate>100?'+':'')+(o.rate-100)+'% market'}</small></div>
        ${button('purchase',label,dealer*4+slot,'',o.sold||o.locked||full||o.price>state.cash)}</article>`
    }).join('')}
    <p>One of each per cycle. Prices, stock and requests refresh after any raid of 2+ moves. Discounts included.</p>`
}
function lobby(){
  return `<section class="launch"><div><div class="command">${wordmark()}<p>Loot. Survive. Repeat.</p></div><div class="release"><small>V1.3.0</small><button id="update" data-action="update" aria-live="polite">Check for updates</button></div>
    ${badge(state)}${career(state,button)}${chapterCard(state,button)}
    ${state.stash.length>capacity(state)?button('Stash','Stash overflow · Free up space',0,'route risk1'):''}
    ${campaignStatus()}${jobList()}</div>
    <div class="sortie"><h2>Select raid location</h2>`+
    zones.map(([name,label,start],i)=>button('select',`
    <small>SECTOR 0${i+1} · ${ranks[rank(state.sectors[i].xp)]} · ${state.sectors[i].xp} XP</small><strong>${name}</strong>
    <b class="risk${i}">▰ ${label} risk</b> · ${i?'+'+sectorBonus[i]+'%':'Basic'} loot
    ${state.operator.trial===i?'<small class="risk0">★ '+fieldGear[i].name+' · '+(mastered(state,i)?'Mastered':guaranteed(state,i)?'Guaranteed':'Guard')+'</small>':''}
    <span>›</span>`,i,'zone z'+i)).join('')+'</div></section>'
}

function kitNames(){
  return Object.values(state.kit).map(id=>gear[id][0]).join(' · ')||'Free kit'
}
function attachments(){
  const armed=state.kit.Weapon!=null
  const active=mods[state.mod]
  return `<details ${modOpen?'open':''}><summary>Attachments · ${active?active.name:'None'}</summary>
    <p>Build once at the Armory. Fit one to any equipped weapon. Attachments survive death.</p>
    ${mods.map(({name,info,parts},id)=>{
      const owned=state.mods?.includes(id)
      const cost=Object.entries(parts).map(([part,n])=>part+' '+count(state,part)+'/'+n).join(' · ')
      const locked=!owned&&(!state.base.levels[4]||!enough(state,parts))
      const label=state.mod===id?'Remove':owned?'Fit':!state.base.levels[4]?'Armory required':'Build'
      return button('mod',`<span>${name}<small>${info}</small>${owned?'':'<small>'+cost+'</small>'}</span><span>${label}</span>`,id,'route '+(state.mod===id?'active':''),locked)
    }).join('')}
    ${!armed?'<small>Equip a weapon to use attachments</small>':''}</details>`
}
let modOpen=false
// Inspection never changes ownership, equipment or the current sector.
const weapons=gear.flatMap((item,id)=>item[2]==='Weapon'?[id]:[])
function inspectWeapon(id){
  const dialog=$('#weaponView')
  const index=weapons.indexOf(id)
  if(index<0)return
  const [name,cost,,power]=gear[id]
  const step=delta=>weapons[(index+delta+weapons.length)%weapons.length]
  const status=state.kit.Weapon===id?'Equipped':state.owned.includes(id)?'Stored':'$'+cost
  dialog.innerHTML=`<div><small>Armory · 0${index+1} / 0${weapons.length}</small>
    ${button('closeWeapon','Close')}</div>
    <h2 id="weaponTitle" aria-live="polite">${name}</h2>
    ${art(name)}
    <p>${status} · −${power} risk · ${weaponNotes[id]}</p>
    <div>${button('inspectWeapon','‹ '+gear[step(-1)][0],step(-1))}
    ${button('inspectWeapon',gear[step(1)][0]+' ›',step(1))}</div>`
  if(!dialog.open)dialog.showModal()
}
const gearRow=([name,cost,slot,power],id)=>{
  const owned=state.owned.includes(id)
  const active=state.kit[slot]===id
  const effect=slot==='Pack'?'4 × '+power/4+' · '+power+' cells':slot==='Weapon'?'−'+power+' risk · '+weaponNotes[id]:slot==='Armor'?'−'+power+'% damage':'Unlock night raids'
  const equipButton=button('equip',`${slot==='Weapon'?'':art(name)}<span>${name}<small>${effect}</small></span>
    <span>${active?'Remove':owned?'Equip':'Buy $'+cost}</span>`,id,'route '+(active?'active':''),!owned&&state.cash<cost)
  if(slot!=='Weapon')return equipButton
  return '<div class="weaponRow">'+button('inspectWeapon',art(name)+'<small>Inspect</small>',id,'inspectGun')
    +equipButton+'</div>'
}
function loadout(){
  const z=region({zone:selected})
  const b=state.base
  const over=state.stash.length>capacity(state)
  const mode=rule(state)
  const start=button('deploy',state.mode?'Deploy · '+mode.name:state.hunt?'Deploy · Hunt':state.night?'Deploy · Night':'Deploy · Day',selected,'primary')
  const actions='<div class="actions">'+button('Raid','Back')+(over?button('Stash','Clear overflow',0,'primary'):start)+'</div>'
  return `<div class="deployment z${selected}"><small>Sector 0${selected+1} · ${zones[selected][1]} risk</small><h1>${zones[selected][0]}</h1><small>${state.mode===4?'Free kit':kitNames()}</small></div>
    <details class="trial" ${state.operator.trial===selected?'open':''}><summary>${fieldGear[selected].name} · ${guaranteed(state,selected)?'Guaranteed':'25% guard drop'}</summary>
      <p>Defeat the guard at ${sectors[selected][5]}. The item travels separately. Extract alive to keep it, including by emergency sale.</p>
      <p>Trial · ${trialGoal(state,selected)} → ${fieldGear[selected].elite}</p>
      ${state.operator.trial===selected?button('untrackTrial','Stop tracking',0,'route'):''}
      ${button('fieldLocker','Field gear · '+(fieldGear[state.operator.fitted]?.name||'None')+' ›',0,'route')}</details>
    ${state.operator.fitted!=null?'<small class="risk1">'+fieldGear[state.operator.fitted].name+(state.mode===4?' · Stays at base':' · At risk')+'</small>':''}
    <details class="operations"><summary>Operation · ${state.hunt?'Manhunt':mode.name}</summary>
      ${modes.map((op,i)=>button('mode','<span>'+op.name+'<small>'+op.info+'</small></span>',i,'route '+(!state.hunt&&op===mode?'active':''))).join('')}
    </details>
    ${state.mode?'<div class="intel">'+mode.info+'</div>':''}
    ${button('hunt',`<span>Special operation · Manhunt<small>Hunt ${targets[selected]} · +8 risk · Guaranteed drop</small></span><span>${state.hunt?'ON':'OFF'}</span>`,0,'route '+(state.hunt?'active':''))}
    ${state.hunt?orders(state,selected):''}
    ${progression(state,selected)}
    <details><summary>Sector progression</summary><p>Earn 4 XP per distinct destination each raid, 12 for defeating a guard, 15 for a boss and 12 for extracting after two moves. Exploration and combat XP survive death.</p>
    <p>25 XP · Take a shortcut to the vault once per raid.<br>80 XP · Flank once in combat.<br>180 XP · Get an extra local part on your first vault visit.</p></details>
    ${state.mode===4?'<p>Day raid. Equipped gear and selected supplies stay at base and return after the raid.</p>'+actions:`
    <p>Buy once and reuse until lost. Death destroys equipped gear. Stored gear stays safe.</p>
    <div class="intel">${art(z.trophy)}<div><small>Boss · ${z.boss}</small>Boss tactic · Save ${z.item}</div></div>
    <p>Local salvage · ${parts[selected]}${state.mode===2||b.forecast==null?'':'<br>Forecast · '+conditions[b.forecast]}</p>
    ${supplyNames.map((name,i)=>{
      if(i&&!b.levels[5])return ''
      const n=count(state,name)
      const active=n>0&&(i?b.scan:b.med)
      return button('supply',`<span>${name} ×${n}<small>${i?'Used on deployment':'Uses two pack cells'}</small></span><span>${active?'Remove':'Bring one'}</span>`,i,'route '+(active?'active':''),!n)
    }).join('')}
    <h2>Loadout <small>$${kitValue(state)} at risk</small></h2>
    ${attachments()}
    ${gear.map(gearRow).join('')}
    ${state.kit.Optics!=null?button('night',state.night?'Night · 2× loot value, +12% risk':'Day · Switch to night',0,'route active'):''}
    <p>Free pack · 4 × 3. Equip one item per category. Buying equips immediately. Remove all to run free.</p>
    ${actions}`}`
}
function extraction(r){
  const {ambush,injury,key,payout}=exits(state)
  const outcome=injury>=r.hp?'You die if hit':(r.hp-injury)+' HP left if hit'
  const route=(id,name,info,disabled=false)=>button('review',`<span>${name}<small>${info}</small></span>›`,id,'route',disabled)
  return `<h1>Extraction</h1>
    <p>${r.hp} HP · $${haul(state)} loot · $${kitValue(state)} gear</p>
    ${effects(r).active.length?'<p>Haul ×'+effects(r).multiplier+' included on success. No bonus on death or on supplies brought in.</p>':''}
    ${r.mode?'<div class="intel">'+rule(r).name+' · '+(r.mode===4&&r.step>=4?'$850 on extraction':rule(r).info)+'</div>':''}
    ${campaignStatus()}
    ${dropStatus(state)}
    ${r.device!=null?'<p>'+fieldGear[r.device].name+' · Lost on death</p>':''}
    <h2>Choose your exit</h2>
    ${route(0,'Forest trail',ambush+'% chance of enemy attack · −'+injury+' HP · '+outcome)}
    ${route(1,'Emergency evacuation','Safe · Sell all loot including materials for $'+payout+' (70%)')}
    ${route(2,'Underground tunnel','Safe · Uses one Vault key from the key slot',key<0)}
    ${route(3,'Helicopter','Safe · Pay $1,000 cash',state.cash<1000)}
    <p>Select a route to review and confirm. On death you lose equipped gear and ${protection(state)?'all but your '+protection(state)+' most valuable packed items':'everything in your pack'}.</p>
    ${button('back','Return to raid',0,'primary')}`
}
let editing=null
function inventory(r,pack){
  const item=editing?.item
  const active=circuits(pack)
  const occupied=new Set(pack.filter(other=>other!==item).flatMap(other=>cells(other)))
  const used=pack.reduce((sum,other)=>sum+cells(other).length,0)
  const tile=(other)=>{
    const [w,h]=size(other)
    const style=`grid-area:${1+Math.floor(other.pos/4)}/${1+other.pos%4}/span ${h}/span ${w}`
    return `<button style="${style}" class="tile ${partners(pack,other).length?'connected':''} t${other.tier} ${other.turned?'turned':''}" data-action="edit" data-id="${r.bag.indexOf(other)}">
      ${art(other.name)}<span>${other.name} <b>$${haul(state,[other])}</b></span></button>`
  }
  const targets=item?Array.from({length:r.capacity},(_,pos)=>pos)
    .filter(pos=>fits(r,item,pos,editing.turned)):[]
  const preview=item&&targets.length?cells(item,targets.includes(item.pos)?item.pos:targets[0],editing.turned):[]
  const board=Array.from({length:r.capacity},(_,pos)=>{
    if(occupied.has(pos))return ''
    const valid=targets.includes(pos)
    const origin=preview.includes(pos)
    const link=valid&&partners(pack,{...item,pos,turned:editing.turned}).length
    return button('place',valid?(link?'★':'＋'):'',pos,'cell '+(link?'linkTarget ':'')+(valid?'valid ':'')+(origin?'origin':''),!valid)
  }).join('')
  let controls=''
  if(item){
    const [w,h]=size(item,editing.turned)
    controls=`<div class="edit">${art(item.name)}<div>${item.name} · ${w}×${h}
      <small>${targets.length?'Tap + for top left':'No fit · Rotate'}</small></div>
      ${w===h?'':button('rotate','Rotate')}${button('discard','Drop')}${button('done','Cancel')}</div>`
  }
  return `<h2>Pack ${used}/${r.capacity} <span class="packMeter" aria-hidden="true" style="--slots:${r.capacity};--filled:${100*used/r.capacity}%"></span><small>${item?'Choose position':'Tap to move'} · $${haul(state,pack)}</small></h2>
    <div class="board">${pack.filter(other=>other!==item).map(tile).join('')}${board}</div>${controls}
    ${active.map(([,,name,bonus])=>'<div class="packLink">★ '+name+' · '+bonus+'</div>').join('')}
    <details><summary>Pack combos · ${active.length}/${pairs.length}</summary>
      <p>Place items side by side or above each other. Stars show positions that connect. Each bonus applies once. Auto-fit can change links.</p>
      ${pairs.map(pair=>'<p class="'+(active.includes(pair)?'risk0':'')+'">'+pair[0]+' + '+pair[1]+' · '+pair[3]+'</p>').join('')}
    </details>`
}
function cachePanel(r){
  const offers=(r.closed?[]:r.offers??[]).map((name,id)=>{
    const item=relics.find(entry=>entry.name===name)
    const ready=r.bag.some(other=>other.name===item.partner)
    return button('claim',`${art(name)}<b>${name}</b><span>${item.info}</span>
      <small class="${ready?'risk0':'risk1'}">+ ${item.partner} · ${item.extra}</small>`,id,'offer',!canTake(r,item))
  }).join('')
  return `${!r.closed&&r.jackpot?'<div class="intel">★ Jackpot · Gold bar and Diamond on site</div>':''}
    ${offers?`<h2>Sealed case <small>Pick one</small></h2><div class="offers">${offers}</div>
      <p>${canTake(r,{name:r.offers[0]})?'Tap to pack one. Moving leaves the case behind.':'Free a cell to claim an item.'}</p>`:''}
  `
}
function activeRelics(fx){
  const active=fx.active.map(item=>{
    const paired=fx.combos.includes(item)
    return `<div class="bond">${art(item.name)}<div>${item.name} · ${item.info}
      <small class="${paired?'risk0':'risk1'}">${paired?'★ '+item.combo:'Find '+item.partner} · ${item.extra}</small></div></div>`
  }).join('')
  return `${active?`<h2>Active while packed <small>Haul ×${fx.multiplier}</small></h2>${active}`:''}`
}
function progression(s,id){
  const z=s.sectors[id],level=rank(z.xp)
  return `<div class="sectorLevel"><h2>${ranks[level]} · ${z.xp} XP <small>${z.visited.length}/9 mapped</small></h2>
    <progress value="${z.xp}" max="${thresholds[level+1]||z.xp}"></progress>
    <small>${thresholds[level+1]?perks[level+1]+' at '+thresholds[level+1]+' XP':'Sector mastered'} · ${z.kills} guards down</small></div>`
}
function briefing(r){
  const o=r.ops,names=sectors[r.zone]
  if(!o)return ''
  return `<section class="dispatch">
    <b>Threat ${threat(r)}/3 · +${pressure(r)} risk ${o.hunt?'incl. hunt':''}</b>
    <div>Patrol · +${patrolRisk(r)} risk · ${names[patrol(r)]} → ${names[patrol(r,1)]}</div>
    ${o.drop!=null?`<div class="supply">Drop · ${names[o.drop]} · ${4-r.step} moves left<br>Diamond + key · +8 risk</div>`:''}
    ${o.bounty?`<div class="risk1">${o.hunt?'Manhunt':'Bounty'} · ${hostile(r).name} ${r.map.cleared?'down':'at '+names[5]}${o.hunt?'<br>Kill and extract · '+Math.min(r.step,4)+'/4 moves · $900':''}</div>`:''}
    ${objectives(state)}
  </section>`
}
function battle(r){
  const m=r.map,enemy=hostile(r)
  const wound=damage(state,enemy.power)
  return `<section class="engagement">${arena(state)}<div>
    <div class="intel">${art(state.kit.Weapon==null?'Makarov':gear[state.kit.Weapon][0])}
      <div>${r.hp} HP · ${m.ammo} rounds · Noise ${r.noise}/6<small>${m.report||'You fire first'}${r.injury?' · '+wounds[r.injury][0]:''}</small></div></div>
    <p>A killing shot prevents return fire. Win for ${r.ops?.bounty?'a legendary Black tag':'rare loot'}. Each hit costs ${wound} HP. Retreat ends the fight without loot.</p>
    ${r.bleed?'<p class="risk2">Bleeding · −5 HP when combat ends, including retreat.</p>':''}
    ${combatOptions(state).map((shot,i)=>button('fight',`<span>${shot.name}<small>${shot.locked?(m.flanked?'Already used':'Requires Tracker'):shot.cost?shot.cost+' ammo · +'+shot.noise+' noise':'No ammo · −1 noise'}</small></span>
      <span>${shot.power?shot.power+' damage':'Withdraw'}<small class="${shot.hit?'risk1':'risk0'}">${shot.hit?shot.hit+'% they hit you':'No risk'}</small></span>`,i,'route',shot.locked||shot.cost>m.ammo)).join('')}
    <p>Combat uses one move in total. You can heal or extract once it ends.</p></div></section>`
}
function lootPanel(r,fx){
  const {demand}=materials(state)
  const counter=region(r).item
  const pack=backpack(r)
  for(const item of pack)demand.set(item.name,(demand.get(item.name)||0)-1)
  const keys=r.bag.filter(isKey)
  const finds=r.closed||(r.site&&!r.found.length)?'':`${packBar(state,button)}
    <div class="grid found">${r.found.map((item,i)=>{
      const action=canTake(r,item)?'take':packingPlan(r,[item])?'autoFit':'swapItem'
      const label=action==='take'?'':action==='autoFit'?'Auto-fit':'Swap'
      return button(action,
    `<small>${tiers[item.tier]} · ${isKey(item)?'Key':size(item,false).join('×')}</small>
    ${art(item.name)}${item.name} $${value(state,item)}${item.origin!=null?'<small class="needed">Collection</small>':''}${r.ops?.hunt&&item.name==="Black tag"?'<small class="needed">Patch objective</small>':""}${assignment(state)?.items.includes(item.name)?'<small class=needed>Campaign</small>':''}${missionItem(state,item)?'<small class=needed>Contract</small>':''}${fx.active.some(effect=>effect.partner===item.name)?'<small class=needed>★ Combo</small>':item.name===counter&&r.step<=7&&!r.trophy?'<small class=needed>Boss tactic</small>':demand.get(item.name)>0?'<small class=needed>Hideout</small>':''}${label?'<small class="needed">'+label+'</small>':''}`,i,'t'+item.tier+(label?' swapChoice':''))
    }).join('')||
    '<p>No loose items</p>'}</div>
`
  const showCaseFirst=!r.found.length&&r.offers?.length
  return `${r.site?searchView(r,button):container(r,button)}${finds}
    ${showCaseFirst?cachePanel(r):''}
    ${inventory(r,pack)}
    ${button('drop',`
      <span>Key slot · ${keys.length?'Vault key ×'+keys.length:'Empty'}</span>
      <small>${keys.length?'Drop one · $'+haul(state,keys):'Vault keys'}</small>`,
      r.bag.findIndex(isKey),'keyslot',!keys.length)}
    ${showCaseFirst?'':cachePanel(r)}${activeRelics(fx)}
`
}

function depot(r,fx){
  const panel=r.drawer||0
  let content=''
  if(panel===4)content=r.log.length?`<p>${r.log[0]}</p>`:''
  if(panel===4)content+=lootPanel(r,fx)+button('tactical','Continue raid',0,'primary')
  if(panel===3)content=briefing(r)+`<p>${conditions[r.condition]} · Check the map for all routes and targets.</p>`+button('tactical','Open map',0,'primary')
  if(panel===1||panel===2){
    const paths=choices(r)
    const id=paths.findIndex(site=>site.to===(panel===1?4:8))
    const site=paths[id]
    content=`<h2>${site.name}<small>${site.reward}</small></h2>
      <p>${conditions[r.condition]} · Noise +${site.noise}</p>
      <p class="risk1">${site.exposed?'Patrol · ':''}${site.drop?'Supply drop · ':''}${risk(state,site)}% chance you get hit · −${damage(state,site.damage+10)} HP</p>
      <p>Travel and search · 1 move</p>`+button('travel','Search '+site.name,id,'primary')
  }
  return ridgeView(state,panel,content,button)
}
const FIELD=3
function initialTab(r){
  if(!r||r.ridge)return 0
  if(!r.step&&r.zone!==0)return FIELD
  if(r.site&&pending(r)&&!r.found.length&&!r.offers?.length)return FIELD
  return 0
}
let tab=initialTab(state.raid)
let unbind,protectChoiceUntil=0,pathPreview=null
function afterLoot(r){
  if(r.found.length)return
  // The last item may have been dragged to a cell far below the search area.
  const pane=$('.packing,.drawer')
  if(pane)pane.scrollTop=0
  if(!r.offers?.length&&pending(r)&&!r.ridge)tab=FIELD
  if(lootCleared(r)){
    tab=0
    r.ridge=false
    r.drawer=0
  }
  // A second tap on the last item must not choose a relic or an encounter.
  protectChoiceUntil=performance.now()+350
}
function routeButton(r,site,i){
      if(site.guarded)return button('search',`<span>${site.name}<small>${hostile(r).name} · ${hostile(r).hp} HP</small></span><span class="risk1">Engage<small>${r.ops?.bounty?'Black tag':'Rare+'}</small></span>`,i,'route')
      const ready=available(r,site)
      const loss=site.damage?damage(state,site.damage+10):0
      const chance=risk(state,site)
      const warning=r.bleed&&r.hp<=5?'Fatal bleed':chance&&loss+(r.bleed?5:0)>=r.hp?'Fatal if hit':''
      return button('search',`
        <span>${site.to!=null?'Move · ':''}${site.name}<small>${site.exposed?'Patrol · ':''}${site.drop?'Drop · ':''}${site.shortcut?'Shortcut · ':''}${site.reward}${routeBonus(state,site)?' · Weapon −'+routeBonus(state,site):''} · Noise ${site.noise>0?'+':''}${site.noise}</small>
        ${site.cost?`<small class="risk1">${ready?'Uses':'Needs'} 1 ${site.cost}</small>`:''}</span>
        <span class="risk${chance>=60?2:chance>=30?1:0}">${chance}% risk<small>${chance?'−'+loss+' HP if hit':'No attack'}</small>
        ${warning?'<small class="risk2">'+warning+'</small>':''}</span>`,i,'route',!ready)
}
function raid(r){
  if(r.map.enemy)return battle(r)
  const fx=effects(r)
  if(r.ridge)return depot(r,fx)
  const event=alertText(r)
  const kits=r.bag.filter(item=>item.name==='Medkit').length
  const canDress=fieldAid(r)&&!fx.blocked
  const loose=r.found.length+(r.offers?.length?1:0)
  const canPack=tab===1&&(r.found.some(item=>packingPlan(r,[item]))||r.offers?.some(name=>canTake(r,{name})))
  const next=(tab===1||tab===FIELD)&&r.step&&!sealed(r)&&!r.closed&&!canPack&&!editing
  const cleared=r.step&&lootCleared(r)
  const emptySearch=cleared&&r.site?.spots[r.site.last]?.count===0
  const log=r.log[0]||'Tap a linked site to preview a route.'
  const weather=(state.night?'Night':'Day')+' · '+conditions[r.condition]+(r.scanned?' · Scanner':'')
  const site=sectors[r.zone][r.map.at]
  const nav=(i,title,sub)=>button('raidTab',title+'<small>'+sub+'</small>',i,tab===i?'active':'')
  let body
  const inField=tab===FIELD&&(r.site||(!r.step&&r.zone!==0))
  if(inField){
    const preview=!r.step&&pathPreview!=null?routeButton(r,choices(r)[pathPreview],pathPreview):''
    const alert=event?button('raidTab','⚠ '+event[0]+' ›',0,'fieldEvent'):''
    body=fieldView(state,button,preview||alert)
  }else if(tab===1){
    body=`<div class="mapSheet packing">${event?button('raidTab','⚠ '+event[0]+' ›<small>'+log+'</small>',0,'eventHint'):'<div class="report">'+log+'</div>'}
      ${r.site||(!r.step&&r.zone!==0)?button('raidTab','View '+site+' ›',FIELD,'sceneLink'):''}
      ${lootPanel(r,fx)}</div>`
  }else if(tab===2){
    body=`<div class="mapSheet"><h2>${zones[r.zone][0]} <small>${ranks[r.map.level]} · ${r.map.ammo} rounds</small></h2>
      ${r.mode?'<div class="intel">'+rule(r).name+' · '+rule(r).info+'</div>':''}
      ${campaignStatus()}
      ${dropStatus(state)}
      <p>${weather}</p>
      ${r.injury?`<div class="intel">${art('Medkit')}<span>${wounds[r.injury][0]}<small>${wounds[r.injury][1]}</small></span></div>`:''}
      ${button('dress','Field dressing · Tape + Soap<small>+15 HP · Clear injuries and bleeding</small>',0,'route',!canDress)}
      ${r.front&&r.injury!=='head'?`<div class="intel"><span><small>Forecast · ${outlook(r)}</small>${fronts[r.front.next][3]}<br>Changes after the route roll, before loot.</span></div>`:''}
      ${briefing(r)}${jobList()}
      ${r.zone===0&&!r.step?button('returnRidge','South Ridge · Scene',0,'route'):r.site||!r.step?button('raidTab','View '+site,FIELD,'route'):''}
      <details><summary>What does risk mean?</summary>
        <p>30% risk means a 30% chance you get hit. If the route says −40 HP, a hit costs you 40 health. At 0 HP you die.</p>
        <p>Bleeding costs another 5 HP per move, even when you avoid an attack. Use a Medkit to stop it.</p>
        <p>On the forest trail, enemies may attack as you leave. If you survive the hit, you still escape. Safe exits avoid the attack.</p></details>
      <p>Tap a linked site, then tap its route to move. Moving leaves loose items behind. Pinch to zoom and drag to pan.</p>
      <p>Search the green point for normal loot. Extra searches cost noise, never moves. The +2 spot has better odds of rare loot. Distant shots cut its cost to +1. Scouts carry a Radio, medics carry a Medkit and couriers carry a Vault key for the tunnel. Medics are easier targets and couriers are harder. Patrol choices close above 3 noise. Noise and harder sectors lower your odds. Backtrack and night vision at night help Sneak. Weapons and Deadeye help Engage. Armor reduces damage. You can skip either search. Blue hidden caches always contain rare or legendary loot. Each noise point adds 6 risk points, or 10 in fog.</p>
      <p>Patrols advance each move. Threat rises every 3 moves. Revisits add ${trained(r,'Backtrack')?4:10} risk points. Noise increases danger. Route odds include all risks.</p>
      <p>Medkits restore ${healing(r)+(linked(r.bag,'Medkit')?15:0)} HP and treat all wounds. Tape + Soap can be used in Intel. Both treatments consume supplies.</p>
      <p>${kitNames()} · $${kitValue(state)} at risk</p>
      ${button('rainSound',state.sound?'Sound on':'Muted')}
      <h2>Raid log</h2>${r.log.map(line=>'<p>'+line+'</p>').join('')}</div>`
  }else if(event){
    body=`<div class="mapSheet"><div id="decision" class="decision alert ${r.event==='boss'?'boss':''}">
      ${r.event==='boss'?arena(state,true)+'<h2>⚠ '+event[0]+'</h2>':encounterArt(r.event,event[0])}
      <div class="eventChoices"><p>${emptySearch?'Nothing found. ':''}${event[1]}</p>
      ${sealed(r)?'<small class="risk1">Moving skips the free search</small>':loose?'<small class="risk1">Moving leaves loose loot behind</small>':''}
      ${choices(r).map((option,i)=>routeButton(r,option,i)).join('')}
      </div></div><p>${log}</p>${briefing(r)}</div>`
  }else{
    body=`<div class="mapBody${cleared?' chooseNext':''}">${chart(state)}
      <div class="mapSide">
      <div class="mapExtra"><h2>Field report <small>${ranks[r.map.level]}</small></h2>
        <p>${weather}</p>${briefing(r)}${jobList()}
        ${r.log.length?'<h2>Last contact</h2><p>'+r.log.slice(0,2).join('<br>')+'</p>':''}</div>
      <div class="mapRail"><div>${r.ops?'Patrol · '+sectors[r.zone][patrol(r)]+' → '+sectors[r.zone][patrol(r,1)]:site}
      <small>${r.ops?.drop!=null?'Drop · '+(4-r.step)+' moves left · ':''}Threat ${threat(r)}/3 · ${r.map.ammo} rounds</small></div>
      <div class="scaleBar"><button data-zoom="0.8" aria-label="Zoom out">−</button><button data-zoom="reset" aria-label="Reset map">100%</button><button data-zoom="1.25" aria-label="Zoom in">+</button></div></div>
      <div id="routeCard" aria-live="polite">${cleared?`<p class="nextPrompt">Choose your next stop</p><small>${r.site?.spots[r.site.last]?.report|| (emptySearch?'Nothing found':'Tap a highlighted site to preview')}</small>`:
        `<p>${log}</p><small>${loose?'Open Loot to pack finds before moving':weather}</small>`}</div></div></div>`
  }
  const sceneShortcut=tab!==FIELD&&tab!==1&&r.site&&pending(r)&&!loose
  const packTitle=loose?'Loot · '+loose:pending(r)&&!inField?'Loot':'Pack'
  const packHint=pending(r)&&!inField?'Search':r.closed?'Open':r.offers?.length?'Case':r.found.length?'Collect':
    backpack(r).reduce((n,item)=>n+cells(item).length,0)+'/'+r.capacity
  return `<section class="tactical"><div class="mapStatus">
    <div><strong>${r.mode?rule(r).name:zones[r.zone][0]}</strong><small>${state.night?'Night':'Day'} · Move ${r.step} · ${r.injury?'<span class="risk2">'+wounds[r.injury][0]+'</span>':site}</small></div>
    ${button('raidTab',fronts[r.condition][0]+'<small>'+(outlook(r)||'Intel')+'</small>',2,'forecast'+(r.changedAt===r.step?' changed':''))}
    <div><b class="${r.hp<=35?'risk2':'risk0'}">${r.hp} HP</b><small class="${r.bleed?'risk2':''}">${r.bleed?'−5 HP/move · ':''}Noise ${r.noise}/6</small></div></div>
    ${body}
    <div class="mapNav">${next?button('raidTab','Next ›<small>'+(event?'Event':'Map')+'</small>',0,'nextStop'):nav(0,event?'Event':'Map',event?'Pending':'Routes')}${sceneShortcut?nav(FIELD,'Loot','Search'):nav(1,packTitle,packHint)}
    ${nav(2,'Intel',r.injury?'Wound':r.ops?.hunt?'Hunt':'Log')}
    ${!kits&&canDress?button('dress','Treat<small>+15 HP</small>'):button('heal','Heal<small>'+(fx.blocked?'Locked':'×'+kits)+'</small>',0,'',fx.blocked||!kits||r.hp===100&&!r.bleed&&!r.injury)}
    ${button('leave','Leave<small>$'+haul(state)+'</small>',0,'leave')}</div></section>`
}
function stash(){
  const {reserved}=materials(state)
  const extra=state.stash.filter(item=>!reserved.has(item))
  return `<h1>Stash</h1><p>${state.stash.length}/${capacity(state)} slots · ${reserved.size} reserved for base use</p>
    ${state.stash.length>capacity(state)?'<p class="risk1">Overflow secured. Sell or use '+(state.stash.length-capacity(state))+' items before deploying.</p>':''}`+
    (state.stash.length?button('bulk','Sell surplus · $'+total(state,extra),0,'primary',!extra.length):'Extract with loot to fill your stash.')+
    state.stash.map((item,i)=>`<article class="t${item.tier}">${art(item.name)}<div><small>${reserved.has(item)?'Hideout':tiers[item.tier]}</small>${item.name}</div>
    ${button('sell','Sell $'+value(state,item),i)}</article>`).join('')
}
let roomId=null,baseTab=0
function partsList(recipe){
  return Object.entries(recipe).map(([name,n])=>{
    const have=count(state,name)
    const source=zones[parts.indexOf(name)]?.[0]
    return `<div class="part">${art(name)}<div>${name}${source?'<small>'+source+'</small>':''}</div>
      <b class="${have>=n?'risk0':'risk1'}">${have}/${n}</b></div>`
  }).join('')
}
function station(id){
  const b=state.base
  if(!b.levels[id])return ''
  if(id===0)return ['Fuel','Power Bank'].map((name,i)=>button('charge',
    'Use '+name+' · +'+(i?6:b.levels[0]+2)+' power',i,'route',!count(state,name))).join('')
  if(id===1){
    if(b.job)return `<div class="intel">${art(plans[b.job.id].name)}${plans[b.job.id].name} · ${b.job.left} raid${b.job.left===1?'':'s'} left</div>`
    return plans.map((plan,i)=>`<div class="order"><h2>${art(plan.name)}${plan.name}
      ${button('craft','Craft · '+plan.time+'R',i,'',!enough(state,plan.parts))}</h2>${partsList(plan.parts)}</div>`).join('')
  }
  if(id===2)return `<b>Next Medkit · ${b.medical}/3 powered raids</b>`
  if(id===3)return `<b>${state.stash.length}/${capacity(state)} stash slots used</b>`
  if(id===4)return b.broken==null?'No gun awaiting repair':button('repair','Restore '+gear[b.broken][0]+' · 1 Repair Kit',0,'route',!count(state,'Repair Kit'))
  if(id===5)return 'Next raid · '+(conditions[b.forecast]??'Awaiting forecast')
  if(id===6)return '$'+120*b.levels[6]+' per powered raid'
  return '$'+60*state.trophies.length+' per successful raid'
}
function hideout(){
  const nav=['Rooms','Upgrades','Display','Finds'].map((name,i)=>
    button('baseTab',name,i,i===baseTab?'active':'')).join('')
  const tabs=roomTabs(roomId,nav)
  if(!baseTab)return tabs+(roomId==null?bunker(state,button):roomDetail(state,roomId,button,station,partsList))
  if(baseTab===1)return tabs+facilities()
  if(baseTab===3)return tabs+gallery(state)
  const cabinet=zones.map(([name],zone)=>{
    const z=region({zone})
    const earned=state.trophies.includes(z.trophy)
    return `<div class="part ${earned?'earned':''}">${art(z.trophy)}<div>${z.trophy}<small>${name}</small></div><b>${earned?'Secured':z.boss}</b></div>`
  }).join('')
  return tabs+`${showcase(state)}${collection(state)}<h2>Boss trophies · ${state.trophies.length}/3</h2>${cabinet}
    <p>Extract alive with a trophy to record it permanently. You can sell it afterwards.</p>`+button('customize','Customize display',0,'primary')+button('wipe','Reset this operator',0,'reset')
}
function facilities(){
  return '<h2>Facilities</h2>'+'<p>Upgrades consume the listed items from your stash, cheapest first. Sell surplus keeps materials for each next upgrade.</p>'+upgrades.map(([name,desc],i)=>{
    const level=state.levels[i],max=recipes[i].length
    return `<article class="facility"><div>${name} · ${level}/${max}<p>${desc}</p>
      ${requirements(state,i).map(({name,count,items})=>`<div class="part">${art(name)}${name}<b class="${items.length===count?'risk0':'risk1'}">${items.length}/${count}</b></div>`).join('')}
      ${button('buy',level===max?'Max level':'Upgrade · $'+price(level),i,'primary',!canBuild(state,i))}</div></article>`
  }).join('')
}
const screens={Raid:lobby,Stash:stash,Market:marketView,Hideout:hideout,Stats:()=>report(state,button,panel,panel===3?roster():[],active)}
function syncAmbience(){
  ambience(!document.hidden&&state.sound&&($('.field')?.dataset.air||($('.ridge')&&'rain')))
}
document.addEventListener('visibilitychange',syncAmbience)
window.addEventListener('pagehide',()=>ambience(false))
window.addEventListener('pageshow',syncAmbience)
function render(){
  $('#cash').textContent='$'+state.cash
  $('#audio').textContent=state.sound?'Sound on':'Sound off'
  unbind?.()
  const packScroll=$('.packing')?.scrollTop
  const offset=$('.drawer')?.scrollTop
  $('main').innerHTML=state.raid?(leaving?extraction(state.raid):raid(state.raid)):selected!=null?loadout():result?debrief(state,result,button):page==='Locker'?locker(state,button,slot,lockerTab,gearRow):page==='Skills'?training(state,button):screens[page]()
  showUpdate()
  if(offset&&$('.drawer')&&state.raid.drawer===4)$('.drawer').scrollTop=offset
  document.body.classList.toggle('atBase',!!$('.launch'))
  document.body.classList.toggle('inRidge',!!$('.ridge'))
  document.body.classList.toggle('onMap',!!$('.tactical'))
  if(packScroll&&$('.packing'))$('.packing').scrollTop=packScroll
  unbind=bindChart($('main').querySelector('.tactical'),id=>{
    const r=state.raid
    $('#routeCard').innerHTML=routeButton(r,choices(r)[id],id)+(sealed(r)?'<small class="risk1">Moving skips the free search</small>':r.found.length||r.offers?.length?'<small class="risk1">Moving leaves loose loot behind</small>':'')
    play('inspect',state.sound)
  })
  weather()
  particles()
  syncAmbience()
  if($('#operator'))$('#operator').textContent=[state.profile.name,state.operator.title].filter(Boolean).join(' · ')
  const currentRaid=state.raid
  const summary=currentRaid?[zones[currentRaid.zone][0],currentRaid.hp+' health',currentRaid.noise+' noise',currentRaid.log[0]].filter(Boolean).join('. '):''
  if($('#announcement').textContent!==summary)$('#announcement').textContent=summary
  if(notification)$('main').insertAdjacentHTML('afterbegin','<div class="intel" role="status">★ '+notification+'</div>')
  $('footer').innerHTML=state.raid||selected!=null?'':Object.keys(screens).map(name=>button(name,tabIcon(name)+name,0,!result&&page===name?'active':'')).join('')
}
enableDrag(()=>editing||leaving?null:state.raid,(item,drop,collected)=>{
  if(collected)afterLoot(state.raid)
  if(drop)act(state,'drop',state.raid.bag.indexOf(item))
  try{save()}catch{warn()}
  play(drop?'drop':soundFor(item),state.sound)
  navigator.vibrate?.(12)
  render()
})
// Preview the footprint while a finger or pointer rests on a valid cell.
document.addEventListener('pointerdown',event=>{
  const target=event.target.closest('.cell.valid')
  if(!editing||!target)return
  const area=cells(editing.item,Number(target.dataset.id),editing.turned)
  document.querySelectorAll('.cell').forEach(cell=>cell.classList.toggle('origin',area.includes(Number(cell.dataset.id))))
})
function showPatrol(){
  const r=state.raid,dialog=$('#patrolChoice')
  const [hide,sneak,engage]=patrolOptions(state)
  const {name,item}=sneak.type
  const injury=engage.loss>=r.hp?'Fatal (−'+engage.loss+' HP)':'−'+engage.loss+' HP'
  dialog.innerHTML=`
    <div class="encounterArt" style="--x:0%;--y:0%">
      <small>No move cost · Noise ${r.noise}/6</small><h2 id="patrolTitle">${name} patrol</h2>
      <span class="patrolCargo">${art(item)}</span>
    </div>
    <section>
      ${button('patrol','Hide <b>Safe</b><span>Let them pass · '+(hide.noise?hide.noise+' noise':'No loot')+'</span>',0)}
      ${button('patrol','Sneak <b>'+sneak.chance+'% success</b><span>Steal '+item+' · Failure +3 noise</span>',1)}
      ${button('patrol','Engage <b>'+engage.chance+'% success</b><span>'+item+' + Sensor · +'+engage.noise+' noise</span><span>2 rounds · '+(r.map.ammo<2?'Not enough ammo':'Failure '+injury)+'</span>',2,'assault',r.map.ammo<2)}
      ${button('cancelPatrol','Back · '+r.hp+' HP · '+r.map.ammo+' rounds')}
    </section>`
  dialog.showModal()
  protectChoiceUntil=performance.now()+300
}

let animating=false
document.addEventListener('click',async event=>{
  if(animating)return
  const target=event.target.closest('button')
  if(!target)return
  const {action,id}=target.dataset
  if(action==='inspectWeapon')return inspectWeapon(Number(id))
  if(action==='closeWeapon')return $('#weaponView').close()
  if(action==='update')return checkUpdate()
  if(action==='dress'&&!confirm('Use 1 Tape and 1 Soap for 15 HP and clear all wounds? This can break item combos.'))return
  if(action==='equip'&&page==='Locker'&&!state.owned.includes(Number(id))&&!confirm('Buy and equip '+gear[id][0]+' for $'+gear[id][1]+'?'))return
  if(action==='mod'&&!state.mods?.includes(Number(id))){
    const m=mods[id]
    const cost=Object.entries(m.parts).map(([part,n])=>n+' '+part).join(' + ')
    if(!confirm('Use '+cost+' to build and fit '+m.name+'?'))return
  }
  modOpen=action==='mod'||(action==='equip'&&!!target.parentElement.querySelector('details[open]'))
  if(action==='inspectSpot'&&state.raid.site.spots[id].signal==='patrol')return showPatrol()
  if(action==='cancelPatrol')return $('#patrolChoice').close()
  if(action==='patrol'){
    const dialog=$('#patrolChoice')
    if(!dialog.open||performance.now()<protectChoiceUntil)return
    dialog.close()
  }
  if((action==='search'||action==='claim')&&performance.now()<protectChoiceUntil)return
  if(action==='search'){
    const site=choices(state.raid)[id]
    if(site.guarded&&!confirm('Engage '+hostile(state.raid).name+'? Loose loot will be left behind. You must fight or retreat before extracting.'))return
    if(site.cost&&!confirm('Use one '+site.cost+' for '+site.name+'? This consumes the item.'))return
  }
  const dialog=$('dialog')
  if(action==='swapItem'){
    const item=state.raid.found[id]
    chooseSwap(state,item,()=>{
      editing=null
      try{save()}catch{warn()}
      play(soundFor(item),state.sound)
      navigator.vibrate?.(12)
      render()
    })
    return
  }
  if(action==='review'){
    const r=state.raid
    const title=target.querySelector('span').firstChild.textContent
    const terms=target.querySelector('small').textContent
    const warning=(sealed(r)?'\nFree search still available.':'')+(r.found.length?'\nLeave '+r.found.length+(r.found.length===1?' loose item behind.':' loose items behind.'):'')
    $('#question').textContent='Extract via '+title+'?'
    const hunt=huntStatus(state)
    const outcome=hunt?'\nManhunt · '+(hunt.grade?grades[hunt.grade]+' +$900 if successful':hunt.missing+' · No bonus'):''
    $('#terms').textContent=terms+outcome+'\nLoot $'+haul(state)+' · Gear $'+kitValue(state)+warning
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
  if(action==='build'&&state.base.levels[id]>0&&!confirm('Spend $'+project(state,Number(id)).cost+' and the listed materials to upgrade '+rooms[id].name+'?'))return
  if(action==='craft'&&!confirm('Consume the listed materials to craft '+plans[id].name+'?'))return
  if(action==='sell' && materials(state).reserved.has(state.stash[id]) &&
    !confirm('This item is reserved for base use. Sell it anyway?'))return
  notification=''
  const before=earned(state)
  const previousChapter=state.raid&&['travel','fight','patrol','extract','search'].includes(action)?journey(state).cleared:null
  if(action==='share'){
    const text=shareText(state)
    if(navigator.share)navigator.share({text}).catch(error=>{if(error.name!=='AbortError')prompt('Copy your profile',text)})
    else prompt('Copy your profile',text)
    return
  }
  const hp=state.raid?.hp
  const prior=state.raid
  const previousFinds=prior?.found.length??0
  const turn=combatTurn(prior,action,Number(id))
  const step=prior?.step
  let picked=null
  if(action==='packAll')picked=prior.found.reduce((a,b)=>a.tier>b.tier?a:b)
  if(action==='take'||action==='autoFit')picked=prior.found[id]
  if(action==='equip')picked={name:gear[id][0]}
  const tier=picked?.tier||0
  if(action==='packAll'||action==='autoFit'){
    if(!packItems(prior,action==='packAll'?prior.found:[picked]))return
  }else if(action==='previewPath'){
    pathPreview=Number(id)
  }else if(action==='raidTab'){
    pathPreview=null
    tab=Number(id)
  }else if(action==='ridge'){
    state.raid.drawer=Number(id)
  }else if(action==='tactical'||action==='returnRidge'){
    tab=0
    state.raid.ridge=action==='returnRidge'
    state.raid.drawer=0
    scrollTo(0,0)
  }else if(action==='travel'){
    result=act(state,'search',Number(id))
    if(state.raid){state.raid.ridge=false;state.raid.drawer=0}
  }else if(action==='dealer'){
    dealer=Number(id)
    scrollTo(0,0)
  }else if(['accept','purchase','supplyDeal'].includes(action)){
    if(action==='supplyDeal'){
      const q=request(state,Number(id))
      const warning=materials(state).reserved.has(q.item)?' This item is reserved for your base.':''
      if(!confirm('Sell one '+q.name+' for $'+q.price+'?'+warning))return
    }
    notification=trade(state,action,Number(id))||''
  }else if(['panel','nickname','create','switch','theme','mount','unmount','pin'].includes(action)){
    try{operatorAction(action,Number(id))}catch{warn();return}
  }else if(action==='customize'){
    panel=3
    page='Stats'
    scrollTo(0,0)
  }else if(action==='room'||action==='baseTab'){
    roomId=action==='room'?Number(id):null
    baseTab=action==='baseTab'?Number(id):0
    // Keep the sticky arrows under the thumb when switching from a scrolled room.
    const offset=target.classList.contains('roomArrow')?Math.min(scrollY,$('header').offsetHeight):0
    scrollTo(0,offset)
  }else if(action==='edit'){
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
  }else if(target.id==='audio'||action==='rainSound')state.sound=!state.sound
  else if(action==='collectChapters')notification=collectChapters(state)
  else if(action==='wipe'){
    if(prompt('Reset only this operator, including stats, loot, medals and progress? Type RESET to confirm.')!=='RESET')return
    roomId=null
    baseTab=0
    const name=state.profile.name
    state=fresh()
    profile(state).name=name
    page='Raid'
    scrollTo(0,0)
  }else if(action==='Locker'||action==='fieldLocker'){
    selected=null
    page='Locker'
    slot=0
    lockerTab=action==='fieldLocker'?3:0
    scrollTo(0,0)
  }else if(action==='slot'&&slots[id]){
    slot=Number(id)
    lockerTab=0
  }else if(action==='lockerTab')lockerTab=Number(id)
  else if(action==='untrackTrial')delete state.operator.trial
  else if(action==='trial'){
    state.operator.trial=Number(id)
    page='Raid'
    selected=Number(id)
    scrollTo(0,0)
  }else if(action==='trackStyle')state.styleGoal=state.styleGoal===Number(id)?null:Number(id)
  else if(action==='uniform'||action==='accent'){
    dress(state,action,Number(id))
    if(state.styleGoal===styleId(action,Number(id)))delete state.styleGoal
  }
  else if(action==='select'){
    page='Raid'
    selected=Number(id)
    scrollTo(0,0)
  }else if(action==='leave'||action==='back'){
    leaving=action==='leave'
    scrollTo(0,0)
  }else if(action==='Skills'||action in screens){
    selected=null
    result=null
    if(action==='Hideout'){roomId=null;baseTab=0}
    page=action
    scrollTo(0,0)
  }else{
    if(action==='deploy')selected=null
    if(action==='extract')leaving=false
    result=act(state,action,Number(id))
    if(action==='deploy'&&state.raid?.zone===0)state.raid.ridge=true
    if(result||action==='deploy')scrollTo(0,0)
  }
  const r=state.raid
  if(!r||action==='deploy'){
    tab=initialTab(r)
    pathPreview=null
  }
  if(r&&step!=null&&step!==r.step){
    stageSite(state)
    pathPreview=null
    tab=r.site?FIELD:r.offers?.length?1:0
  }
  if((action==='inspectSpot'||action==='patrol')&&r?.found.length)tab=1
  if(r&&['take','claim','inspectSpot','patrol','packAll','autoFit'].includes(action))afterLoot(r)
  if(!['switch','create'].includes(action)){
    const unlocked=earned(state).filter(name=>!before.includes(name))
    if(r&&unlocked.length)r.unlocks=[...(r.unlocks||[]),...unlocked]
    if(unlocked.length)notification=[notification,'Unlocked · '+unlocked.join(' · ')].filter(Boolean).join(' · ')
  }
  const ended=step!=null&&!!result
  recordWealth(state,ended?result:null)
  if(ended){
    if(result.change!=null)result.notes.unshift("Net worth "+signed(result.change))
    if(styleGoal(state))result.notes.push(styleGoal(state))
    if(state.operator.trial===result.zone&&!mastered(state,result.zone)){
      result.notes.push(fieldGear[result.zone].title+' · '+(guaranteed(state,result.zone)?'Guaranteed next guard':trialGoal(state,result.zone)))
    }
    const path=journey(state)
    if(previousChapter!=null&&path.cleared>previousChapter)result.notes.unshift("Chapter complete · Claim rewards in Raid")
    else if(path.current)result.notes.push("Next · "+path.current.goals.find(g=>!g.done).label)
    const earlier=prior.unlocks?.filter(name=>earned(state).includes(name))
    result.awards=[earlier?.length?'Unlocked · '+earlier.join(' · '):'',notification].filter(Boolean).join(' · ')
    notification=''
    scrollTo(0,0)
  }
  try{save()}catch{warn()}
  const hit=state.raid?.hp<hp || result&&!result.survived
  navigator.vibrate?.(hit?120:12)
  if(turn){
    animating=true
    $('main').inert=true
    try{await exchange(turn,prior,hp-prior.hp,state.sound)}
    finally{animating=false;$('main').inert=false}
  }
  const cue=action==='inspectSpot'?r.found.length>previousFinds?'unseal':'rustle':action==='travel'?'search':action==='claim'?'success':action==='extract'||action==='search'||action==='fight'
    ? result ? (result.survived?'success':'death') : hit?'hit':action
    : action
  if(r&&step!=null&&step!==r.step){
    const signal=activeSignal(r)
    if(signal)play(signal==='patrol'?'footsteps':'distantShots',state.sound)
    else if(r.event!=null)play(encounterCue(r.event),state.sound)
    else if(r.changedAt===r.step)play(r.condition===5?'thunder':'radioCall',state.sound)
  }
  if(ended||(!turn&&action!=='patrol'))play(ended?(result.survived?'home':'fallen'):picked?soundFor(picked):cue,state.sound,tier)
  render()
  if(action==='build')$('.roomPhoto')?.classList.add('constructed')
  if(ended)countHaul()
  if(action==='select')play(['forest','mill','relay'][Number(id)],state.sound)
  if(action==='patrol'&&r)play(Number(id)===2?'volley':r.found.length>previousFinds?'success':Number(id)===1?'warning':'rustle',state.sound,2)
  if(action==='inspectSpot'||(action==='patrol'&&r&&r.found.length>previousFinds))reveal(play,state.sound,r.found.length-previousFinds)
  if(action==='unseal'){
    $('.opened')?.classList.add('opening')
    reveal(play,state.sound)
  }

  if(notification||['mount','unmount','theme','nickname'].includes(action))scrollTo(0,0)
  else if(['build','craft','repair','charge'].includes(action))scrollTo(0,0)
  if(editing)$('.edit').scrollIntoView({block:'nearest'})
  if((action==='search'||action==='fight')&&state.raid){
    $('main').className=hit?'reveal hit':'reveal'
    scrollTo(0,0)
  }else $('main').className=''
})
recordWealth(state)
render()
startUpdates()
