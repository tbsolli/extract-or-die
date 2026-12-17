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

function scene(s,id){
  const {mode,label,ready}=roomStatus(s,id)
  const b=s.base
  const running=mode==='built'&&(id===1?b.job:[0,2,6].includes(id))
  return `<span class="cutaway ${mode} ${running?'running':''}" style="--col:${id%2*100}%;--row:${Math.floor(id/2)*100/3}%">
    <span class="roomBadge">${b.levels[id]?'LV '+b.levels[id]:project(s,id).required?'LOCKED':'PLAN'}${ready?' ↑':''}</span>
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
