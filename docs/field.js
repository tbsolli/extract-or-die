import {linked} from './grid.js'
import {visibleRoute,drawPatrol} from './patrol.js'
import {landmarks} from './searchView.js'
import {activeSignal,searchable,patrolType} from './scavenge.js'
import {choices,risk} from './game.js'
import {sectors} from './maps.js'

// Per-frame anchors in the portrait sheets. Keep the same spot IDs on rotation.
const portrait=[
  [
    [16,32,39,74,67,45],
    [25,41,55,66,81,32],
    [22,64,54,77,83,54],
    [18,56,29,29,62,41],
    [77,67,25,58,30,36],
    [73,71,49,31,20,55],
    [19,70,70,60,25,32],
    [26,67,51,32,81,61],
    [20,40,73,32,56,67]
  ],[
    [24,72,22,43,69,39],
    [25,40,19,65,74,54],
    [19,33,50,63,73,39],
    [20,56,63,68,71,33],
    [19,39,45,65,82,35],
    [20,63,51,45,80,23],
    [28,62,72,77,20,36],
    [81,52,47,40,27,69],
    [18,46,61,31,66,69]
  ],[
    [17,38,33,71,60,44],
    [23,72,62,42,77,19],
    [21,65,52,44,78,74],
    [33,43,75,49,20,69],
    [25,47,81,45,26,72],
    [17,45,53,30,45,66],
    [29,51,19,75,74,43],
    [20,71,56,51,78,23],
    [19,39,83,45,30,70]
  ]
]

export function fieldView(s,button,preview){
  const r=s.raid,z=r.zone,at=r.map.at
  const tall=portrait[z][at],wide=landmarks[z][at]
  const entry=!r.step
  const outside=[1,6,7].includes(at)||at===3&&z!==2||at===5&&z===2
  const air=outside&&r.condition===5?'rain':outside?['rain','ash','snow'][z]:'dust'
  const style=`--art:url(field${z}.webp);--x:${at%3*50}%;--y:${Math.floor(at/3)*50}%;--wideX:${z*50}%;--wideY:${at*12.5}%`
  const signal=activeSignal(r)
  const stops=entry?choices(r):r.site.spots
  const sweep=linked(r.bag,'Sensor')
  const pins=stops.slice(0,3).map((spot,i)=>{
    const [x,y]=tall.slice(i*2,i*2+2)
    const [label,a,b]=wide.slice(i*3,i*3+3)
    const pos=entry?[[20,55],[52,29],[80,58]][i]:[x,y]
    const coord=`--px:${pos[0]}%;--py:${pos[1]}%;--wx:${entry?pos[0]:a}%;--wy:${entry?pos[1]:b}%`
    const off=!entry&&!searchable(r,spot)
    const text=entry?spot.name:spot.signal==='patrol'?patrolType(spot).name:spot.secret?'Hidden cache':label
    const note=entry?spot.guarded?'Guard':risk(s,spot)+'% risk':
      spot.signal==='patrol'?(spot.open?'Gone':off?'Too loud':'Choose'):
      spot.stripped?'Looted':spot.open?spot.count?'Searched':'Empty':off?'Too loud':sweep&&spot.cost?(spot.items?.[0]?.name||'Empty')+' · +'+spot.cost:spot.signal==='cover'?'Cover +1 noise':spot.cost?'+'+spot.cost+' noise':'Free'
    const kind=entry?'pathPin':spot.secret?'secret':spot.cost?'side':'mainFind'
    return `<div class="anchor" style="${coord}">${button(entry?'previewPath':'inspectSpot',
      `<i aria-hidden="true">${off?'–':entry?'›':'+'}</i><span>${text}<small>${note}</small></span>`,i,'fieldPin '+kind+(spot.signal?' '+spot.signal:''),off)}</div>`
  }).join('')
  const last=r.site?.spots[r.site.last]
  const target=signal==='patrol'&&patrolType(stops.find(x=>x.signal==='patrol'))
  const hint=r.fieldRoll&&at===5&&!last?r.log[0]:target?'Tap '+target.name+' · Carrying '+target.item:
    signal==='cover'?'Gunfire cuts search noise from +2 to +1':
    entry?'Tap a destination to preview':last?.report?last.report:last?.count===0?'Picked clean · Try another spot':'Tap a spot to search · No move cost'
  return `<section class="field ${s.night?'nightField':''}" style="${style}" data-air="${air}">
    <div class="sky sky${r.condition}" aria-hidden="true"></div>
    <canvas aria-hidden="true" ${signal==='patrol'?'data-patrol="'+z+','+at+'"':''}></canvas>
    ${signal?'<div aria-hidden="true" class="fieldLight '+signal+'"></div>':''}
    <h2>${sectors[z][at]}</h2>
    <div class="fieldPins">${pins}</div>
    <div class="fieldHint ${signal||''}" aria-live="polite">${preview||hint}</div>
  </section>`
}

let frame,observer
export function particles(){
  cancelAnimationFrame(frame)
  observer?.disconnect()
  const canvas=document.querySelector('.field canvas')
  if(!canvas)return
  const patrol=canvas.dataset.patrol?.split(',').map(Number)
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(still&&!patrol)return
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const air=canvas.parentElement.dataset.air
  const storm=!!canvas.parentElement.querySelector('.sky5')
  const rain=air==='rain',snow=air==='snow',ash=air==='ash'
  const start=performance.now()
  let last=0,route
  function draw(t){
    if(!still)frame=requestAnimationFrame(draw)
    if(!still&&t-last<40)return
    last=t
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h)
    if(route)drawPatrol(ctx,w,h,route,still?2.7:(t-start)/1000)
    if(still)return
    ctx.fillStyle=ash?'#ffc17f99':snow?'#fff9':'#fff2bc46'
    ctx.strokeStyle='#cee9ff4d'
    ctx.beginPath()
    for(let i=0;i<(rain?(storm?225:125):snow?76:32);i++){
      const speed=(1+i%6/5)*(rain ? .42 : snow ? .038 : .012)
      const y=(i*211+t*speed)%h
      const x=(w+i*97+Math.sin(i+t*.001)*14-y*(storm ? .36 : .06))%w
      if(rain){ctx.moveTo(x,y);ctx.lineTo(x-(storm?6:1),y+(storm?16:9))}
      else ctx.fillRect(x,snow?y:h-y,1+i%3,1+i%3)
    }
    if(rain)ctx.stroke()
  }
  if(patrol){
    observer=new ResizeObserver(()=>{
      route=visibleRoute(canvas,...patrol)
      if(still)draw(0)
    })
    observer.observe(canvas)
  }
  if(!still)frame=requestAnimationFrame(draw)
}
