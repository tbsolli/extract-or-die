// Map coordinates refer to the original panorama, including its cropped edges.
export function ridgeView(s,panel,drawer,button){
  const r=s.raid
  const marker=(id,label,cls)=>button('ridge',`<i>⌄</i><span>${label}</span>`,id,'pin '+cls)
  return `<div class="ridge ${s.night?'dark':''}">
    <div class="panorama">
      <div class="mist"></div><canvas aria-hidden="true"></canvas><div class="lamp"></div>
      ${panel===0&&!r.step?marker(1,'Med crate','crate')+marker(2,'Truck','truck')+marker(3,'Lookout','tower'):''}
    </div>
    <div class="ridgeHud"><div><b>Pine Ridge</b><small>${s.night?'Night':'Day'} · ${r.hp} HP · Noise ${r.noise}/6</small></div>
    ${button('rainSound',s.sound?'Sound on':'Muted')}</div>
    ${drawer?`<div class="drawer"><div class="drawerTop"><b>${panel===4?'Backpack':panel===3?'Lookout':'Route intel'}</b>${button('ridge','Close',0)}</div>${drawer}</div>`:''}
    ${r.step&&!panel?button('ridge','Collect loot',4,'collect'):''}
    <div class="ridgeNav">${panel===4&&r.step?button('tactical','Next ›',0,'nextStop'):button('tactical','Map')}${button('ridge','Backpack',4)}${button('leave','Leave')}</div>
  </div>`
}

let frame
export function weather(){
  cancelAnimationFrame(frame)
  const canvas=document.querySelector('.panorama canvas')
  if(!canvas||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  canvas.width=1280
  canvas.height=720
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  let last=0
  function draw(now){
    frame=requestAnimationFrame(draw)
    if(now-last<33)return
    last=now
    ctx.clearRect(0,0,1280,720)
    ctx.strokeStyle='rgba(207,230,250,.36)'
    ctx.beginPath()
    for(let i=0;i<290;i++){
      const y=(i*217+now*(.33+i%5*.08))%720
      const x=430+(i*179)%835-y*.06
      ctx.moveTo(x,y)
      ctx.lineTo(x-1,y+5+i%10)
    }
    ctx.stroke()
    for(let i=0;i<18;i++){
      const t=(now/1250+i*.371)%1
      ctx.strokeStyle='rgba(200,230,245,'+(.48*(1-t))+')'
      ctx.beginPath()
      ctx.ellipse(665+(i*113)%368,440+(i*59)%171,25*t,4*t,0,0,Math.PI*2)
      ctx.stroke()
    }
  }
  frame=requestAnimationFrame(draw)
}
