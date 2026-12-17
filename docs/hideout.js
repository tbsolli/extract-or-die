import {rooms,plans,project,canConstruct,capacity,count} from './base.js'

export function roomStatus(s,id){
  const b=s.base,level=b.levels[id],p=project(s,id)
  const ready=canConstruct(s,p)
  if(!level)return {mode:'blueprint',label:p.required?'Needs '+p.required:ready?'Build now':'Build · $'+p.cost,ready}
  const paused=!b.power&&[0,2,6].includes(id)
  const labels=[
    b.power?b.power+' power':'Refuel',
    b.job?plans[b.job.id].name+' · '+b.job.left+'R':'Craft items',
    'Medkit · '+b.medical+'/3',
    s.stash.length+'/'+capacity(s)+' slots',
    b.broken==null?'Ready':count(s,'Repair Kit')?'Repair available':'Need Repair Kit',
    b.forecast==null?'Awaiting forecast':'Forecast ready',
    '$'+120*level+' / raid',
    s.trophies.length+'/3 trophies'
  ]
  return {mode:paused?'paused':'built',label:paused&&id!==0?'No power':labels[id],ready}
}

// The original bunker supplies level 4. New floors alternate with the expansion.
const rows=[0,3,6]
const workshopLevels=[1,2,3,5,7,9]
const expansionLevels=[6,8,10]
export function interior(id,level){
  const room=rows.indexOf(id)
  if(room>=0){
    const floor=workshopLevels.indexOf(level||1)
    if(floor>=0)return `--sheet:url(workshops.webp);--scale:300% 600%;--col:${room*50}%;--row:${floor*20}%`
    const stage=expansionLevels.indexOf(level)
    if(stage>=0)return `--sheet:url(expansion.webp);--scale:300% 300%;--col:${stage*50}%;--row:${room*50}%`
  }
  return '--col:'+id%2*100+'%;--row:'+Math.floor(id/2)*100/3+'%'
}

function history(id,level){
  if(!rows.includes(id)||level<2)return ''
  return `<details class="history"><summary>Build history · ${level} interiors</summary><div>${Array.from({length:level},(_,i)=>
    `<span class="cutaway" style="${interior(id,i+1)}"><b>LV ${i+1}</b></span>`).join('')}</div></details>`
}

function scene(s,id){
  const {mode,label,ready}=roomStatus(s,id)
  const b=s.base
  const running=mode==='built'&&(id===1?b.job:[0,2,6].includes(id))
  return `<span class="cutaway ${mode} ${b.levels[id]===10?'mastered':''} ${running?'running':''}" style="${interior(id,b.levels[id])}">
    ${rows.includes(id)&&b.levels[id]?`<span class="levelLights" aria-hidden="true" style="--progress:${b.levels[id]*10}%"></span>`:''}
    <span class="roomBadge">${b.levels[id]?(b.levels[id]===10?'★ MAX':'LV '+b.levels[id]):project(s,id).required?'LOCKED':'PLAN'}${ready?' ↑':''}</span>
    <span class="roomLabel">${rooms[id].name}<small>${label}</small></span>
  </span>`
}

export function bunker(s,button){
  const b=s.base, built=b.levels.filter(Boolean).length
  return `<section class="bunker">
    <div class="baseMeter"><b>${built}/8 built</b><span class="${b.power?'risk0':'risk1'}">⚡ ${b.power} power</span><span>${b.job?plans[b.job.id].name+' · '+b.job.left+'R':s.stash.length+'/'+capacity(s)+' stash'}</span></div>
    <div class="quarters">${rooms.map((_,id)=>button('room',scene(s,id),id,'roomDoor')).join('')}</div>
  </section>`
}

export function roomDetail(s,id,button,station,partsList){
  const b=s.base,room=rooms[id],p=project(s,id)
  const paused=[2,6].includes(id)&&b.levels[id]&&!b.power
  const cost=p&&s.cash<p.cost?' · Need $'+(p.cost-s.cash):''
  return `<section class="roomDetail">
    <div class="roomPhoto">${scene(s,id)}</div>
    <div id="station" class="facility">
      <h2>${room.name}<small>Level ${b.levels[id]}/${room.max??1}</small></h2>
      ${history(id,b.levels[id])}
      <p>${room.info}</p>
      ${paused?button('room','Paused · Refuel generator ›',0,'route risk1'):''}
      ${station(id)}
      ${!p?'':p.required?button('room','Build '+p.required+' first ›',room.needs,'route risk1'):
        partsList(p.parts)+button('build',(b.levels[id]?'Upgrade':'Build')+' · $'+p.cost+cost,id,'primary',!canConstruct(s,p))}
      ${id===7?button('baseTab','View trophy display ›',2,'route'):''}
      ${id===0&&b.levels[0]?`<p>Fuel ×${count(s,'Fuel')} · Power Bank ×${count(s,'Power Bank')}</p>`:''}
      <p>1R = one raid of at least two moves, even on death. One power runs all powered rooms for that raid.</p>
    </div></section>`
}

export function roomTabs(id,tabs){
  function arrow(direction){
    if(id==null)return ''
    const index=(id+direction+rooms.length)%rooms.length
    const title=(direction<0?'Previous':'Next')+' room · '+rooms[index].name
    return `<button class="roomArrow" data-action="room" data-id="${index}" aria-label="${title}" title="${title}">${direction<0?'‹':'›'}</button>`
  }
  return `<div class="baseTabs">${arrow(-1)}${tabs}${arrow(1)}</div>`
}
