import {sectors,edges} from './maps.js'
import {patrol} from './operations.js'
import {choices,risk} from './game.js'

// Building anchors in each third of the terrain atlas.
const anchors=[
  [[17,15],[52,18],[83,16],[16,45],[52,47],[84,46],[17,78],[51,76],[83,79]],
  [[16,17],[49,14],[83,18],[17,46],[48,48],[84,43],[18,79],[51,75],[83,80]],
  [[16,14],[50,18],[84,16],[16,47],[51,44],[83,48],[16,77],[52,80],[84,75]]
]
export function chart(s){
  const r=s.raid,m=r.map,sites=choices(r),points=anchors[r.zone]
  const line=(a,b,cls)=>`<line class="${cls}" x1="${points[a][0]}%" y1="${points[a][1]}%" x2="${points[b][0]}%" y2="${points[b][1]}%"/>`
  const path=edges(r).map(([a,b])=>line(a,b,[a,b].includes(m.at)?'near':'')).join('')
  const markers=sectors[r.zone].map((name,i)=>{
    const [x,y]=points[i],idx=sites.findIndex(site=>site.to===i),site=sites[idx]
    const here=i===m.at,hazard=r.ops&&patrol(r)===i,drop=r.ops?.drop===i
    const guarded=i===5&&!m.cleared
    const tag=[here?'You':m.path.includes(i)?'✓':'',drop?'Drop':'',hazard?'Patrol':'',guarded?(r.ops?.bounty?'Target':'Guard'):'',site?.shortcut?'Shortcut':''].filter(Boolean).join(' ')
    const kind=here?'here':hazard?'danger':drop?'supply':guarded?'guard':site?'near':''
    return `<button style="left:${x}%;top:${y}%" class="poi ${kind}" data-action="inspect" data-id="${idx}" data-site="${i}" ${site?'aria-pressed="false"':'disabled'}>
      <i>${here?'▲':guarded?'◆':drop?'▣':hazard?'!':'●'}</i>
      <span>${name}${tag||site?`<small>${tag||risk(s,site)+'% risk'}</small>`:''}</span></button>`
  }).join('')
  return `<div class="viewport"><div class="terrainMap ${s.night?'moon':''}" style="--sector:${r.zone*50}%">
    <svg width="100%" height="100%" aria-hidden="true">${path}
    ${sites.some(site=>site.shortcut)?line(m.at,0,'shortcut'):''}
    ${r.ops?line(patrol(r),patrol(r,1),'march'):''}</svg>${markers}</div></div>`
}

// All camera transforms are local to this view. They never mutate the raid.
export function bindChart(root,inspect){
  const view=root?.querySelector('.viewport')
  if(!view)return
  const map=view.firstElementChild,points=new Map()
  let zoom=1,x=0,y=0,moved=false,start
  function draw(){
    x=Math.max(view.clientWidth*(1-zoom),Math.min(0,x))
    y=Math.max(view.clientHeight*(1-zoom),Math.min(0,y))
    map.style.transform=`translate(${x}px,${y}px) scale(${zoom})`
    map.style.setProperty('--inverse',1/zoom)
    root.querySelector('[data-zoom="reset"]').textContent=Math.round(zoom*100)+'%'
  }
  function scale(next,cx,cy){
    next=Math.min(3,Math.max(1,next))
    x=cx-(cx-x)*next/zoom
    y=cy-(cy-y)*next/zoom
    zoom=next
  }
  function center(){
    const [a,b=a]=points.values()
    return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]
  }
  function coords(e){
    const box=view.getBoundingClientRect()
    return {x:e.clientX-box.left,y:e.clientY-box.top}
  }
  view.onpointerdown=e=>{
    if(!points.size){moved=false;start=coords(e)}
    points.set(e.pointerId,coords(e))
    if(points.size>1)moved=true
    e.target.setPointerCapture(e.pointerId)
  }
  view.onpointermove=e=>{
    if(!points.has(e.pointerId))return
    const pt=coords(e)
    if(!moved&&Math.hypot(pt.x-start.x,pt.y-start.y)<7)return
    moved=true
    const [a,b,d]=center()
    points.set(e.pointerId,pt)
    const [c,f,g]=center()
    if(d&&g)scale(zoom*g/d,a,b)
    x+=c-a
    y+=f-b
    draw()
  }
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>points.delete(e.pointerId)
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const factor=btn.dataset.zoom
    if(factor){
      e.stopPropagation()
      scale(factor==='reset'?1:zoom*Number(factor),view.clientWidth/2,view.clientHeight/2)
      draw()
    }
    if(btn.dataset.action==='inspect'){
      e.stopPropagation()
      if(moved&&e.detail)return
      root.querySelectorAll('.poi[aria-pressed]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
      inspect(Number(btn.dataset.id))
    }
  })
  const observer=new ResizeObserver(draw)
  observer.observe(view)
  return ()=>observer.disconnect()
}
