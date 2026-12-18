// Original side elevations for the operator and inventory. Run from repo root
// with Node, Inkscape and ImageMagick. Only the baked WebPs ship with the PWA.
import {execFileSync} from 'node:child_process'
const finishes={
  blue:'10141a 79848c 414952 222933 343a41 151a1e 090b0c',
  alloy:'202529 a6aeb1 64727a 343d46 1b2023 0a1014 384147',
  flat:'13171b 424a50 323a42 2c3339 22282c 191e22 101214',
  rubber:'141719 353937 222724 1c2021 141817 0c0f10',
  wood:'4e2414 b36b32 d98a41 9c4820 a3501e 6a2f11 351906',
  cherry:'472014 97552c b65d2c 803512 963d13 60220b 381408',
  resin:'210f0c 764020 9f5223 7c3614 58230d 311411',
  pin:'a9b2b4 747f89 24282b 0c0e10'
}
const gradients=Object.entries(finishes).map(([name,colors])=>{
  const stops=colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`)
  return `<linearGradient id="${name}" x2="0" y2="1">${stops.join('')}</linearGradient>`
}).join('')
const paint=m=>m.startsWith('#')?m:'url(#'+m+')'
const rect=(x,y,w,h,m='blue',r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paint(m)}"/>`
const path=(d,m='flat')=>`<path fill-rule="evenodd" d="${d}" fill="${paint(m)}"/>`
const line=(d,c='#090c0f',w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const pin=(x,y,r=2)=>`<circle cx="${x}" cy="${y}" r="${r+.7}" fill="#101115"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pin)"/>`
const rows=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const move=(x,y,content,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${content}</g>`
const ribs=(x,y,n,step,h)=>rows(n,i=>rect(x+i*step,y,step*.68,h,'flat',1)+line('M'+(x+i*step)+' '+y+'v'+h,'#899297',.65))
const guard=(x,y)=>move(x,y,line('M0 0L3 12Q4 17 12 17H29Q35 16 38 0','#222423',3)+line('M20 0Q23 10 16 12','#0a0b0c',3)+line('M23 2Q24 9 19 12','#81827b',.8))
const muzzle=(x,y)=>move(x,y,rect(0,0,29,10)+rect(0,0,3,10,'alloy')+rows(4,i=>rect(6+4*i,1,2,6,'#080909'))+rect(23,-1,4,12))
const wood=(d,m='wood')=>path(d,m)+`<path fill-rule="evenodd" d="${d}" fill="url(#grain)"/>`
const sights=(x,y)=>move(x,y,path('M0 0V-29H6L10 -9L18 0Z','blue')+rect(-2,-30,10,8)+rect(-1,-5,13,12)+pin(5,-1))
const grip=(x,y,a,m='rubber')=>move(x,y,path('M0 0H24L21 9L25 53Q26 57 22 58H2L0 54L3 48L2 12Z',m)+line('M4 10L5 49','#858583',1)+rect(5,14,14,32,'#14151255')+rows(17,i=>line('M6 '+(15+1.8*i)+'h12','#090c0d88',.9))+pin(12,7),a)
const mp5=
  rect(6,62,70,13)+rect(12,61,7,15)+rect(31,58,10,21)+
  path('M377 44H413Q428 44 441 54L465 66L581 64Q592 64 592 74V149Q592 156 584 154L436 103L383 103Z','rubber')+
  line('M416 47L462 69L582 67','#7d8784',1.5)+rect(583,66,10,88,'flat',3)+
  path('M489 96Q489 88 501 88H535Q547 88 547 99V106Q547 116 535 116H501Q489 116 489 106Z','#111416')+
  rect(498,92,38,19,'flat',6)+rect(505,92,5,22,'#090909')+rect(528,92,5,22,'#090909')+
  path('M206 95Q197 189 154 254L185 270Q230 196 242 99Z','flat')+
  line('M211 112Q198 194 162 253M235 110Q223 200 183 264','#626969',2)+line('M217 122Q205 196 170 253','#161b1c',6)+line('M154 253L186 270','#0d1011',6)+
  move(315,110,'<g transform="scale(1.64)">'+grip(0,0,-25)+'</g>')+
  rect(48,42,360,35,'blue',8)+rect(47,43,166,19,'flat',5)+rect(66,48,124,6,'#101113')+
  rect(53,41,12,18)+rect(73,43,4,17)+rect(90,44,19,7,'alloy')+
  path('M48 51L207 54V105L45 79Q38 72 48 51Z','rubber')+pin(55,68,4)+line('M62 80L203 99','#46494a',2)+
  rect(47,23,12,30,'blue')+rect(43,17,20,22,'flat',7)+rect(49,18,8,20,'blue')+
  path('M198 55H409V103H360L352 125H248V137H199Z','flat')+rect(203,59,199,14)+
  rect(229,40,21,6)+rect(312,40,23,6)+rect(344,36,34,9)+rect(350,30,22,12,'flat')+ribs(353,30,5,4,11)+
  rect(257,83,87,38,'rubber')+rect(207,83,33,49,'#171c1e')+rect(212,87,23,39,'flat')+
  pin(204,80,3)+pin(249,98,4)+pin(333,98,5)+pin(398,90,4)+line('M333 98L313 107','#111418',8)+
  rect(284,90,9,4,'#a22e20')+rect(301,90,4,4,'#ba3826')+rect(312,90,4,4,'#dadbd1')+
  line('M264 121Q262 152 281 152H307Q315 150 315 119','#1f2322',5)+line('M293 120Q294 136 285 140','#191b1c',5)
const ak=
  rect(6,54,253,8)+rect(4,51,57,14)+rect(18,52,9,10,'#0d0f11')+rect(31,55,3,9,'#171918')+
  sights(62,58)+rect(111,35,99,10)+path('M104 57L113 34H122L119 57Z','blue')+rect(113,45,6,18)+
  wood('M157 33H243V48H157Z')+wood('M157 48H252V70H208L159 63Z')+
  rect(152,32,7,33)+rect(234,31,11,24)+rect(160,32,72,3,'alloy')+rows(3,i=>rect(167+21*i,45,12,5,'#1b1913'))+
  path('M282 68Q267 112 235 153L274 173Q311 126 323 71Z','resin')+
  line('M286 81Q272 124 247 151M317 79Q299 131 272 163','#b6753a',1.4)+line('M280 86L316 93M245 142L278 162','#37200f',2)+line('M235 153L274 173','#261912',5)+
  guard(329,75)+grip(368,73,-14,'cherry')+
  wood('M419 46L472 55L586 46L592 95L478 81L421 69ZM488 64Q481 69 488 72L558 68Q566 64 558 60Z')+
  line('M480 64L559 59','#642809',2)+rect(586,46,7,50,'rubber')+pin(569,81)+pin(442,59)+
  rect(245,41,189,36,'flat')+path('M269 48L275 25H407Q422 25 432 48Z','blue')+
  rect(245,24,33,25)+rect(244,20,47,6)+rect(274,24,6,14)+
  rect(257,48,158,4,'alloy')+rect(262,54,42,15,'#14191c')+rect(268,55,32,9,'flat')+
  line('M271 41H395L406 54','#10161a',4)+line('M314 64L404 58','#505960',4)+
  [254,263,318,373,407,426].map((x,i)=>pin(x,54+i%3*8,2.5)).join('')
const m4=
  rect(10,68,228,9)+muzzle(5,67)+rect(88,66,12,13)+
  line('M119 71L133 25H140L172 70','#2a3034',7)+rect(131,18,12,22)+rect(116,64,12,22)+rect(153,63,9,24)+
  rect(169,48,126,47,'rubber',9)+ribs(176,52,14,8,39)+rect(167,47,6,46)+rect(286,47,13,48)+
  rows(10,i=>rect(184+i*10,49,5,3,'#090c0f'))+
  path('M312 105Q308 150 292 181L334 194Q350 141 352 109Z','alloy')+
  rows(4,i=>line('M'+(316+i*10)+' 119q-4 37 -17 60','#22282d',4))+line('M291 181L334 194','#11171c',5)+
  guard(358,99)+grip(399,95,-20)+
  rect(428,60,103,23)+ribs(441,59,5,4,25)+path('M470 56H590V145H580L544 108H478L465 88Z','rubber')+
  rect(472,58,116,23,'flat')+rect(585,54,9,94,'rubber')+line('M547 87H578V121Z','#494e50',3)+
  rect(557,89,13,8,'#080a0b')+rect(492,95,38,12,'blue')+pin(510,94,4)+
  path('M301 57H436L448 71V91L412 96L400 105H356L352 119L303 114Z','flat')+
  path('M303 55L328 23H395L399 10H428V54H403V33H335L324 54Z','blue')+
  rect(303,47,131,10)+rect(397,10,27,7)+pin(410,30,8)+pin(410,30,4)+
  rect(300,56,137,21)+rect(309,61,69,13,'#101418')+rect(314,63,54,9,'alloy')+
  rect(304,82,44,28,'flat')+rect(352,80,7,27)+rect(363,84,23,7,'blue')+
  pin(310,83)+pin(392,91,3)+pin(426,86)+line('M391 91L404 94','#080c11',4)+rect(431,51,19,6)+
  line('M304 78H422M309 110L346 113','#707a81',.9)
const svd=
  rect(5,58,213,7)+muzzle(5,56)+sights(54,62)+rect(158,50,65,7)+rect(153,52,8,15)+
  wood('M203 47H343V79L278 74H204Z','cherry')+rect(199,46,6,29)+
  rows(4,i=>rect(220+i*23,54,14,4,'#1e140e')+rect(210+i*23,64,14,4,'#24150d'))+
  wood('M445 73L582 66Q594 66 594 75L590 124L543 119Q517 106 487 124H466L459 92L446 90ZM484 83Q481 78 489 78L533 77Q543 74 543 83L540 103Q540 109 532 108L492 103Q487 101 484 83Z','cherry')+
  rect(506,57,62,16,'rubber',5)+rect(589,69,6,55,'rubber')+pin(577,80)+
  guard(410,87)+move(357,80,rect(0,0,44,43,'flat')+ribs(4,4,6,6,31)+rect(0,34,44,4)+rect(-1,41,46,3),9)+
  path('M340 50H460L475 64V79L452 91H340Z','blue')+rect(342,65,102,21,'flat')+rect(348,69,20,9,'blue')+
  rect(391,54,69,6)+rect(380,38,7,48)+rect(413,37,7,48)+rect(369,72,66,11)+pin(388,77)+pin(417,78)+
  rect(312,26,196,14)+path('M303 19H345L365 27V39L343 46H303Z','blue')+rect(302,17,6,31)+
  rect(456,23,52,21,'flat')+ribs(480,22,6,5,23)+rect(391,19,12,19)+rect(388,16,18,7,'alloy')+pin(397,34,8)+pin(397,34,5)+
  line('M164 66Q244 167 414 199Q485 179 577 81','#483521',5)+line('M164 65Q244 166 414 198Q485 178 577 80','#a68957',2)+
  line('M503 148Q555 111 577 81','#745334',11)+pin(505,146,3)+pin(161,65,3)
const makarov=path('M14 47H244L267 58L258 82L242 88L271 175Q272 183 263 186L189 192L163 93L131 84H15Z','blue')+
  rect(11,30,249,47,'blue',9)+rect(10,33,4,40)+rect(19,25,10,7)+rect(236,23,12,9)+ribs(193,33,13,4,39)+
  rect(38,38,84,17,'flat')+line('M26 68H251','#899397',1.2)+pin(228,55,9)+line('M227 54L252 43','#131715',8)+
  path('M180 83H237L268 180L191 187Z','cherry')+move(185,93,rect(0,0,46,86,'#381c14',6)+rows(22,i=>line('M2 '+(3+i*3.7)+'h41','#81442c',1.3))+pin(23,42,8),-16)+
  line('M94 78Q93 125 115 125H169L179 91','#1c2427',6)+line('M140 78Q141 105 123 109','#22292e',7)
for(const [name,width,height,body] of [['mp5',600,282,mp5],['ak74',600,181,ak],['m4a1',600,203,m4],['svd',600,210,svd],['makarov',286,202,makarov]]){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width*2}" height="${height*2}" viewBox="0 0 ${width} ${height}">
  <defs>${gradients}
    <filter id="fibers"><feTurbulence baseFrequency=".022 .7" numOctaves="3" seed="47" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    <pattern id="grain" width="600" height="300" patternUnits="userSpaceOnUse"><rect width="600" height="300" opacity=".48" filter="url(#fibers)"/></pattern>
    <filter id="finish" color-interpolation-filters="sRGB">
      <feTurbulence baseFrequency=".54" numOctaves="3" seed="18"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComposite in2="SourceGraphic" operator="arithmetic" k2=".32" k3="1" k4="-.085"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
  </defs><g filter="url(#finish)">${body}</g></svg>`
  const png=execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-'],{env:{...process.env,DISPLAY:'',OMP_NUM_THREADS:'2'},input:svg,maxBuffer:4194304})
  execFileSync('convert',['png:-','-quality','94','docs/'+name+'.webp'],{input:png})
}
