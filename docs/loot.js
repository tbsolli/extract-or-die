import {sectors} from './maps.js'
import {art} from './art.js'
import {fits,isKey,transfer,move,cells} from './grid.js'

export function container(r,button){
  if(!r.container)return ''
  const name=r.container
  const image=art(name+(r.closed?'':' open'))
  const site=sectors[r.zone][r.map.at]
  const backdrop=`<span class="siteView" aria-hidden="true" style="background-position:${50*r.zone}% ${12.5*r.map.at}%"></span>`
  const heading=backdrop+image+`<span>${site}<small>${name} · ${r.closed?r.found.length+' items':'Tap or drag loot'}</small></span>`
  if(r.closed)return button('unseal',heading+'<span>Open<small>Free</small></span>',0,'route unseal')
  return `<div class="opened">${heading}</div>`
}
export function soundFor(item){
  if(item.tier===3)return 'legendary'
  if(['Radio','Sensor','Battery','Field Relay','Geiger Counter','Chip','Cipher','Power Bank','Signal Scanner'].includes(item.name))return 'electronic'
  if(['Medkit','Soap','Tape','Filter'].includes(item.name))return 'fabric'
  if(['Makarov','MP5','AK-74','M4A1','SVD'].includes(item.name))return 'weapon'
  return 'metal'
}
export function reveal(play,sound,count){
  const items=[...document.querySelectorAll('.found button')].slice(0,count)
  if(!items.length)return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  items.forEach((el,i)=>{
    el.style.setProperty('--delay',140+230*i+'ms')
    el.classList.add('discover')
    el.addEventListener('animationstart',()=>{
      if(el.isConnected&&!document.hidden)play(el.classList.contains('t3')?'legendary':el.classList.contains('t2')?'rare':'rustle',sound)
    },{once:true})
  })
}

// Keep taps native. Only capture a drag once the pointer has moved.
export function enableDrag(current,commit){
  let drag,frame
  function clear(){
    document.querySelectorAll('.landing').forEach(el=>el.classList.remove('landing'))
  }
  function cancel(){
    cancelAnimationFrame(frame)
    drag?.ghost?.remove()
    clear()
    drag=null
  }
  function aim(){
    const {x,y,r,item,source,ghost}=drag
    clear()
    ghost.style.left=x+'px'
    ghost.style.top=y+'px'
    const target=document.elementFromPoint(x,y)
    if(source==='edit'&&target?.closest('.found,.opened,.siteSearch')){
      target.closest('.found,.opened,.siteSearch').classList.add('landing')
      return 'drop'
    }
    if(isKey(item)&&target?.closest('.board,.keyslot')){
      document.querySelector('.keyslot').classList.add('landing')
      return 'key'
    }
    const cell=target?.closest('.cell')
    if(!cell)return
    const pos=Number(cell.dataset.id)
    const turned=(source==='edit'?[!!item.turned]:[false,true]).find(t=>fits(r,item,pos,t))
    if(turned===undefined)return
    for(const i of cells(item,pos,turned))document.querySelector('.cell[data-id="'+i+'"]')?.classList.add('landing')
    return pos
  }
  function scroll(){
    const pane=document.querySelector('.drawer,.packing')||document.scrollingElement
    const rect=pane===document.scrollingElement?{top:0,bottom:innerHeight-56}:pane.getBoundingClientRect()
    const speed=drag.y<rect.top+48?-7:drag.y>rect.bottom-48?7:0
    if(speed){pane.scrollTop+=speed;aim()}
    frame=requestAnimationFrame(scroll)
  }
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.found [data-action="take"],.tile')
    const r=current()
    if(!r||!el||el.disabled||!e.isPrimary||e.button!==0||r.closed)return
    const source=el.dataset.action
    const item=(source==='take'?r.found:r.bag)[Number(el.dataset.id)]
    drag={el,r,source,item,id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  document.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.el.isConnected)return cancel()
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return
      drag.el.setPointerCapture(e.pointerId)
      drag.ghost=document.createElement('div')
      drag.ghost.className='cargo'
      drag.ghost.innerHTML=art(drag.item.name)
      document.body.append(drag.ghost)
      frame=requestAnimationFrame(scroll)
    }
    drag.x=e.clientX
    drag.y=e.clientY
    aim()
  })
  document.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const {r,source,item,el,ghost}=drag
    if(!ghost||!el.isConnected||r!==current())return cancel()
    drag.x=e.clientX
    drag.y=e.clientY
    const dest=aim()
    cancel()
    // Cancel the synthetic click after a rejected or cancelled placement.
    const block=e=>{e.stopImmediatePropagation();e.preventDefault()}
    el.addEventListener('click',block,{once:true,capture:true})
    setTimeout(()=>el.removeEventListener('click',block,true),350)
    if(dest===undefined)return
    if(dest==='drop')commit(item,true)
    else if(source==='take'?transfer(r,item,dest==='key'?undefined:dest):move(r,item,dest,item.turned))commit(item,false,source==='take')
  })
  window.addEventListener('blur',cancel)
  window.addEventListener('pointercancel',cancel)
}
