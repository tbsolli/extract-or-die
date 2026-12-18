// Ground anchors and figure height as percentages of the scene, by sector.
// Each site has separate portrait and panorama compositions.
const routes=[
  [
    [49,68,22, 47,83,47],[45,56,13, 38,66,28],[66,55,16, 72,62,36],
    [70,55,14, 37,76,32],[71,59,19, 64,74,43],[58,52,13, 36,71,35],
    [51,62,17, 35,78,32],[33,56,14, 29,76,29],[39,66,20, 65,78,42]
  ],[
    [61,77,22, 65,85,43],[59,65,16, 66,74,32],[36,72,19, 34,81,40],
    [69,62,16, 69,77,31],[58,58,18, 32,73,39],[68,59,14, 39,70,27],
    [72,53,13, 37,65,25],[52,70,18, 66,79,37],[35,78,20, 67,79,42]
  ],[
    [59,61,18, 59,77,38],[64,67,17, 65,75,33],[36,62,20, 65,69,38],
    [74,63,14, 72,77,29],[60,61,18, 67,75,38],[51,64,15, 67,72,29],
    [68,67,15, 34,66,25],[49,52,13, 32,73,28],[49,64,18, 65,78,41]
  ]
]

export function patrolRoute(zone,at,wide){
  return routes[zone][at].slice(wide?3:0,wide?6:3)
}

// Keep the pause visible when a label crosses the route on a small screen.
// Measure only on layout changes, never during the walk cycle.
export function visibleRoute(canvas,zone,at){
  const wide=matchMedia('(orientation: landscape)').matches
  const [x,y,height]=patrolRoute(zone,at,wide)
  const box=canvas.getBoundingClientRect()
  const size=Math.min(box.height*height/100,box.width*.2)
  const feet=box.top+box.height*y/100
  const pins=Array.from(canvas.parentElement.querySelectorAll('.fieldPin'),pin=>pin.getBoundingClientRect())
    .filter(pin=>pin.top<feet-size*.25&&pin.bottom>feet-size)
  for(let offset=0;offset<=18;offset+=2){
    for(const cx of [x-offset,x+offset]){
      const center=box.left+box.width*cx/100
      if(cx<15||cx>85)continue
      if(pins.every(pin=>center+size*.24<pin.left||center-size*.24>pin.right))return [cx,y,height]
    }
  }
  return [x,y,height]
}

// Use local units of one hundred per soldier. A planted boot moves backwards
// relative to the hip at walking speed. Solve the knee from the ankle and hip.
function leg(ctx,phase,hip,color){
  const swing=phase>.5
  const u=(phase-.5)*2
  const x=swing?-16+32*u-24*Math.sin(u*2*Math.PI)/Math.PI:16-64*phase
  const y=-4-(swing?10*Math.sin(Math.PI*u)**2:0)
  const dy=y-hip,d=Math.hypot(x,dy)
  const bend=Math.sqrt(Math.max(0,25**2-d*d/4))/d
  const kneeX=x/2+dy*bend,kneeY=hip+dy/2-x*bend
  ctx.strokeStyle=color
  ctx.lineWidth=13
  ctx.beginPath()
  ctx.moveTo(0,hip)
  ctx.lineTo(kneeX,kneeY)
  ctx.stroke()
  ctx.lineWidth=10
  ctx.lineTo(x,y)
  ctx.stroke()
  ctx.fillStyle=color
  ctx.fillRect(x-5,y-5,11,8)
  ctx.fillRect(x-5,y,17,4)
}

const bodyPath='M-11 -5L-16 -16L-14 -31L-7 -35L0 -32L2 -37Q-1 -52 13 -52Q24 -52 25 -40L28 -39L27 -37L24 -37L25 -31L21 -27L15 -27L14 -22L19 -18L15 -1L9 5L-11 4Z'
const packPath='M-10 -33L-20 -32L-24 -23L-22 -7L-13 -6L-9 -26Z'
const riflePath='M-5 -26L14 -22L18 -25L25 -24L26 -21L42 -18L42 -16L55 -14L55 -11L39 -13L25 -15L25 -6L18 -8L18 -16L-6 -20Z'

export function drawPatrol(ctx,w,h,route,time){
  const [cx,cy,height]=route
  const scale=Math.min(h*height/100,w*.2)/100
  // Two strides, pause to scan, then two more. Re-enter after a short gap.
  const t=Math.max(0,time)%7
  if(t>5.4)return
  const walk=Math.min(t,2)+Math.max(0,t-3.4)
  const scan=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-2)/1.4)))**2
  const hip=-50-2*Math.sin(walk*Math.PI*2)**2
  const dir=cx>50?-1:1
  ctx.save()
  ctx.globalAlpha=Math.min(1,.45+t*3,(5.4-t)*2)
  ctx.translate(w*cx/100+dir*(walk-2)*64*scale,h*cy/100)
  ctx.scale(dir*scale,scale)
  ctx.fillStyle='#08080580'
  ctx.beginPath()
  ctx.ellipse(0,0,30,4,0,0,Math.PI*2)
  ctx.fill()
  ctx.lineCap='round'
  leg(ctx,(walk+.5)%1,hip,'#202321')
  leg(ctx,walk%1,hip,'#101412')
  ctx.translate(0,hip)
  ctx.fillStyle='#0c100f'
  ctx.fill(new Path2D(bodyPath))
  ctx.fill(new Path2D(packPath))
  ctx.strokeStyle='#a6a38b'
  ctx.lineWidth=1.4
  ctx.stroke(new Path2D('M1 -42Q5 -58 21 -49M-20 -31L-12 -33L-5 -32'))
  ctx.rotate(.16-.31*scan)
  ctx.fill(new Path2D(riflePath))
  ctx.strokeStyle='#191d19'
  ctx.lineWidth=9
  ctx.beginPath()
  ctx.moveTo(-4,-25)
  ctx.lineTo(2,-10)
  ctx.lineTo(31,-16)
  ctx.stroke()
  ctx.translate(44,-14)
  ctx.rotate(.16)
  const light=ctx.createLinearGradient(0,0,155,0)
  light.addColorStop(0,'#fffbdab0')
  light.addColorStop(1,'#ffe8a800')
  ctx.fillStyle=light
  ctx.beginPath()
  ctx.moveTo(0,-2)
  ctx.lineTo(155,-26)
  ctx.lineTo(155,26)
  ctx.lineTo(0,2)
  ctx.fill()
  ctx.fillStyle='#fffbd7'
  ctx.fillRect(-2,-2,5,5)
  ctx.restore()
}
