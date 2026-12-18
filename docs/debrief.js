import {rule} from './modes.js'
import {citation} from './patches.js'
import {gear} from './gear.js'
import {zones,total,value} from './game.js'
import {art} from './art.js'
import {career} from './report.js'

const cash=n=>'$'+n.toLocaleString('en-US')
const metric=(label,n)=>`<div><small>${label}</small><b>${n}</b></div>`

function highlight(s,r){
  if(!r.survived){
    if(r.previousStreak>=2)return r.previousStreak+' successful raids in a row. The streak ends here.'
    if(r.missing.length)return 'Left behind · '+r.missing[0].name
    return 'Radio contact lost.'
  }
  if(r.record)return r.previousBest?'New personal best · +'+cash(total(s,r.kept)-r.previousBest):'First haul on record'
  if(r.hp<=10)return 'Narrow escape · Only '+r.hp+' HP left'
  if(r.step&&s.stats.streak>1)return s.stats.streak+' successful extractions in a row'
  if(r.collected)return 'Boss trophy recovered'
  if(r.step&&s.stats.wins===1)return 'First successful extraction'
  return r.step?'Back at base':'Returned to base'
}

export function debrief(s,r,button){
  const win=r.survived
  const secured=total(s,r.kept),lost=total(s,r.missing)
  const kit=r.lostGear.reduce((sum,id)=>sum+gear[id][1],0)
  const sold=r.payout!=null
  const amount=win?r.payout??secured:lost+kit
  const label=win?sold?'Emergency sale':'Haul value':'Value lost'
  const detail=win?sold?'Haul '+cash(secured)+' · Sold at 70%':r.kept.length+' to stash · Best '+cash(s.best):
    'Loot '+cash(lost)+' · Gear '+cash(kit)
  const row=(name,price,tier='')=>`<div class="manifest t${tier}">${art(name)}<span>${name}</span><b>${cash(price)}</b></div>`
  const rows=list=>list.map(item=>row(item.name,value(s,item),item.tier)).join('')
  const honors=[r.awards,r.guard?'Guard defeated':'',r.trophy?r.trophy+' · '+(r.collected?'Recorded':'Not recorded'):''].filter(Boolean)
  return `<section class="debrief ${win?'home':'fallen'}">
    <div class="aftermath">
      <small>${zones[r.zone][0]} · ${r.mode?rule(r).name+' · ':''}${r.night?'Night':'Day'}</small>
      <h1>${win?'Extracted':'Killed in<br>action'}</h1>
      <div>${r.route==='Killed in action'?'Last contact · '+r.lastSite:r.route}</div>
    </div>
    <div class="verdict">${win?'★ ':''}${highlight(s,r)}</div>
    <div class="tally"><div><small>${label}</small><strong data-amount="${amount}">${!win&&amount?'−':''}${cash(amount)}</strong></div>
      <span>${detail}</span></div>
    <div class="readings">${metric('Moves',r.step)}${metric('HP left',r.hp)}${metric(win?'Win streak':'Safe box',win?s.stats.streak:cash(secured))}</div>
    ${citation(r)}
    ${honors.map(text=>`<div class="citation">${text}</div>`).join('')}
    ${!win&&amount?`<h2>Left behind <small>${r.lost+r.lostGear.length} lost</small></h2>${rows(r.missing)}${r.lostGear.map(i=>row(gear[i][0],gear[i][1])).join('')}`:''}
    ${r.kept.length?`<h2>${win?sold?'Sold · Before discount':'Secured':'Recovered from safe box'} <small>${cash(secured)}</small></h2>${rows(r.kept)}`:''}
    ${r.notes.length?`<h2>${win?'Raid rewards':'After the raid'}</h2><div class="ledger">${r.notes.map(note=>'<div>'+note+'</div>').join('')}</div>`:''}
    ${career(s,button)}
    ${button('Raid',win?'New raid':'Regroup at base',0,'primary')}
  </section>`
}

export function countHaul(){
  const el=document.querySelector('.home [data-amount]')
  if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const start=performance.now()
  function tick(now){
    if(!el.isConnected)return
    const t=Math.min(1,Math.max(0,(now-start)/850))
    el.textContent=cash(Math.round(Number(el.dataset.amount)*(1-(1-t)**3)))
    if(t<1)requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
