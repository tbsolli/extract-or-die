// Original inventory miniatures. All materials share one set of SVG paint servers.
const materials={
  steel:['#e2e6de','#748185','#303c40'],
  olive:['#abb389','#626e45','#2a3223'],
  brass:['#ffdf8b','#bc8738','#563411'],
  black:['#849094','#354046','#12171b'],
  red:['#fa9575','#ba4430','#571d17'],
  tan:['#d7bd90','#947447','#45311d'],
  glass:['#bafaf9','#427786','#122536']
}
const paint=m=>materials[m]?'url(#'+m+')':m
const box=(x,y,w,h,m,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paint(m)}"/>`
const disc=(x,y,r,m)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${paint(m)}"/>`
const line=(d,m='#232824',w=2)=>`<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}"/>`
const shape=(d,m)=>`<path d="${d}" fill="${paint(m)}"/>`
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const cross=line('M50 30v32M34 46h32','#fff1d9',10)
const strap=x=>box(x,14,8,63,'black')+box(x-1,36,10,9,'steel')+box(x+1,38,6,4,'#202726')
const bag=(m,tall)=>box(37,3,26,14,'black',6)+box(19,10,62,69,m,12)+
  box(11,34,78,36,m,7)+box(24,29,52,47,m,7)+box(21,12,58,21,m,6)+
  repeat(tall?4:2,i=>line('M26 '+(47+i*7)+'h48','#37392d',4))+strap(28)+strap(64)
const armor=m=>shape('M18 9h17q15 24 30 0h17l-4 20 10 15-6 32H18l-6-32 10-15Z',m)+
  box(26,26,48,43,m,5)+repeat(4,i=>box(19+i*16,46,14,24,m))+box(38,30,24,9,'black')
const gun=(wood,stock)=>shape('M5 39l24-6v12L6 56Z',stock)+box(24,31,40,14,'black')+
  shape('M32 44l-5 15h9l4-15M48 44q1 15 8 21l9-4-9-17Z','black')+
  box(56,33,21,10,wood)+box(77,35,19,5,'black')+box(86,30,3,7,'steel')+
  line('M30 34h22','#aab2a7')+repeat(4,i=>line('M'+(59+i*4)+' 35v5'))
// Small highlights and seams keep silhouettes distinct in the loadout list.
const ribbing=(x,y,n,h)=>repeat(n,i=>line('M'+(x+3*i)+' '+y+'v'+h,'#111614',1.5))
const webbing=repeat(3,i=>box(29,28+i*5,42,3,'olive',1)+ribbing(34,28+i*5,12,3))
const scope=box(32,21,20,8,'black')+box(30,19,5,12,'steel')+box(48,19,7,12,'black')+
  box(38,28,9,4,'black')+line('M35 22h12','#c8d0be',1)
const lens=disc(50,44,32,'black')+disc(50,44,26,'steel')+disc(50,44,22,'black')+
  disc(50,44,17,'glass')+disc(45,39,5,'#cbf5ec')
const icons={
  'Antique Compass':disc(50,10,9,'brass')+disc(50,10,5,'black')+disc(50,47,35,'brass')+disc(50,47,30,'black')+disc(50,47,26,'tan')+
    repeat(16,i=>`<g transform="rotate(${22.5*i} 50 47)">`+box(49,22,2,i%4?3:6,'black')+'</g>')+shape('M50 45L70 47L50 50L30 47Z','olive')+shape('M50 24L57 47L43 47Z','red')+shape('M50 70L57 47L43 47Z','steel')+disc(50,47,4,'brass'),
  'Golden Dog Tag':line('M16 14Q44 0 69 21T80 61','brass',4)+box(19,18,51,63,'brass',11)+box(23,22,43,55,'#d1a75c',9)+disc(44,28,4,'black')+shape('M44 33L48 42L59 42L50 49L54 59L44 53L35 59L38 49L30 42L40 42Z','brass')+line('M29 64h30M32 69h23','#69532e'),
  'Classified Documents':box(13,10,64,66,'tan')+box(26,5,56,71,'#d8d3bb')+repeat(6,i=>line('M34 '+(14+i*6)+'h37','#625f52'))+shape('M9 28H41L48 35H91L83 80H16Z','tan')+box(27,46,42,18,'red')+line('M32 52h32M32 57h24','#eee1bc'),
  'Prototype Weapon':gun('steel','black')+scope+box(26,46,14,21,'black')+box(71,30,27,12,'black')+ribbing(73,31,8,10)+line('M37 37h26','#85eaf5',3),
  'Black Diamond':shape('M7 34L23 12H77L93 34L50 79Z','black')+shape('M28 34L50 12L72 34L50 79Z','#111724')+line('M7 34H93M23 12L28 34L50 79L72 34L77 12M28 34L50 12L72 34','#93a9c6',1.6)+disc(50,40,4,'red'),

  'Lucky Coin':disc(50,43,35,'brass')+disc(50,43,28,'tan')+shape('M50 18L56 35 75 35 60 47 66 66 50 55 34 66 40 47 25 35 44 35Z','brass'),
  'Blood Diamond':shape('M8 31L26 13H74L92 31 50 76Z','red')+line('M8 31H92M26 13L38 31 50 76 64 31 74 13M38 31L50 13 64 31','#ffc398'),
  'Golden Skull':disc(50,36,32,'brass')+box(31,48,38,28,'brass',8)+disc(37,37,10,'black')+disc(63,37,10,'black')+shape('M50 46L45 56H55Z','black')+repeat(4,i=>line('M'+(38+i*8)+' 64v11')),
  'Field Relay':box(19,24,62,54,'black',7)+box(25,30,50,18,'olive')+line('M33 38h8l5-5 7 10 5-5h10','#cfee9d')+box(65,3,6,22,'steel')+disc(36,62,8,'steel')+disc(63,62,7,'red'),
  'Geiger Counter':box(17,9,66,68,'tan',9)+disc(50,38,24,'black')+disc(50,38,20,'brass')+repeat(3,i=>`<g transform="rotate(${i*120} 50 38)">`+shape('M50 38L41 24H59Z','black')+'</g>')+disc(50,38,4,'black'),

  Filter:box(25,9,50,68,'steel',9)+repeat(8,i=>line('M'+(29+i*6)+' 20v45','#483c29',3))+box(22,9,56,12,'olive')+box(22,63,56,12,'olive'),
  Rotor:disc(50,43,38,'black')+repeat(6,i=>`<g transform="rotate(${i*60} 50 43)">`+shape('M49 43L35 13 52 10Z','steel')+'</g>')+disc(50,43,10,'brass'),
  Chip:box(18,12,64,62,'olive')+repeat(8,i=>line('M'+(23+i*8)+' 68v10','#e9bd6b',4))+box(26,19,48,44,'black')+box(32,25,36,32,'steel'),
  'Repair Kit':box(9,20,82,48,'tan',6)+box(9,32,82,12,'black')+strap(22)+strap(69),
  'Signal Scanner':box(20,18,60,56,'black')+disc(50,46,22,'olive')+disc(50,46,13,'black')+line('M50 46L63 31','#bcdc74',3),
  'Power Bank':box(21,12,58,61,'black',7)+box(29,19,42,9,'steel')+shape('M52 31L37 50H49L46 66 64 42H52Z','brass'),

  'Wolf pin':disc(50,43,34,'brass')+disc(50,43,29,'black')+shape('M26 20L43 30H57L74 20 69 51 50 68 31 51Z','steel')+line('M34 40l10 6M66 40L56 46M45 55h10','#171916',4),
  'Iron seal':shape('M11 25L50 5 89 25V61L50 81 11 61Z','steel')+disc(50,43,27,'red')+line('M33 26h34M50 26v34M33 60h34','#f8cf99',7),
  Cipher:box(11,14,78,58,'black',7)+box(18,20,64,45,'olive')+repeat(8,i=>line('M'+(26+i*7)+' 61v12','#f5cf68',4))+box(33,26,34,29,'brass')+line('M57 34H43v13h14','#493111',4),

  Bolts:repeat(3,i=>`<g transform="translate(${i*22} ${i%2*9})">`+
    box(23,22,10,43,'steel')+repeat(8,j=>line('M23 '+(34+j*4)+'l10 -2','#465153'))+
    box(17,15,22,13,'steel')+'</g>'),
  Wire:repeat(6,i=>`<ellipse cx="${41+i*3}" cy="42" rx="26" ry="29" fill="none" stroke="url(#brass)" stroke-width="5"/>`)+box(42,10,13,14,'black')+box(42,60,13,14,'black'),
  Tape:disc(54,48,32,'black')+disc(47,40,32,'olive')+disc(47,40,18,'tan')+disc(47,40,14,'#171e1c'),
  Soap:box(13,25,74,42,'tan',10)+box(13,19,74,41,'#d9cdaa',10)+box(26,27,48,23,'tan',8)+line('M36 38h28','#efe1c3',4),
  Fuel:box(32,5,39,17,'olive',6)+box(39,9,25,9,'#161c19')+box(18,12,16,11,'black')+box(16,19,68,61,'olive',8)+line('M26 29l48 42M26 71l48-42','#38452a',6)+box(40,40,20,18,'olive'),
  Battery:box(20,16,14,11,'steel')+box(66,16,14,11,'red')+box(11,25,78,46,'black')+box(8,24,84,9,'steel')+box(23,40,54,21,'tan')+shape('M54 41H44l-4 11h9l-3 8 14-13H51Z','#292a21'),
  Tools:box(32,16,36,15,'black')+box(8,27,84,43,'red',5)+box(6,25,88,16,'red')+box(20,35,10,15,'steel')+box(70,35,10,15,'steel')+box(35,52,30,8,'#e8cf9c'),
  Film:box(30,10,40,62,'black',6)+box(29,21,42,40,'brass')+box(29,43,42,10,'red')+box(35,27,24,8,'black')+box(27,9,46,7,'steel'),
  Radio:box(59,1,5,32,'black')+box(31,15,12,14,'steel')+box(26,24,48,58,'olive',5)+box(32,31,36,14,'black')+box(35,34,30,8,'#adcb83')+repeat(5,i=>line('M35 '+(52+i*5)+'h30','#20281b',3)),
  Watch:box(36,2,28,82,'tan')+disc(50,42,26,'steel')+disc(50,42,21,'#252d2e')+line('M38 32l12 10 14-6','#f3eacf',3)+line('M50 42v16','#f37850'),
  Sensor:box(11,17,78,51,'olive')+repeat(7,i=>line('M'+(20+i*10)+' 63v9','#e6b864',5))+box(26,26,34,31,'black')+box(31,31,24,21,'steel')+disc(73,32,7,'red')+disc(73,52,7,'steel'),
  Lens:lens,
  'Gold bar':shape('M8 52L23 22H82L94 52 77 65H12Z','brass')+shape('M8 52L23 22H82L69 52Z','#f4c664')+line('M28 37h30','#a37827',5),
  Diamond:shape('M8 31L26 13H74L92 31 50 76Z','glass')+line('M8 31H92M26 13L38 31 50 76 64 31 74 13M38 31L50 13 64 31','#bdf9ff'),
  Relic:box(33,8,34,68,'brass',12)+disc(50,31,22,'brass')+disc(50,31,13,'glass')+line('M41 61h18M43 68h14','#f3d395',3),
  'Vault key':box(30,38,56,10,'brass')+box(68,45,8,13,'brass')+box(80,45,7,9,'brass')+disc(27,43,18,'brass')+disc(25,43,9,'#151b17'),
  Medkit:box(10,18,80,55,'red',10)+box(10,13,80,55,'red',10)+strap(17)+strap(75)+cross,
  Makarov:shape('M13 25H85V40H47L36 65H17L24 39H13Z','black')+box(13,25,73,11,'steel')+shape('M26 40H43L34 62H19Z','tan')+line('M40 52h16V40')+
    ribbing(17,27,5,7)+disc(31,49,2,'brass')+box(76,22,5,3,'black')+line('M38 27h44','#f3eedb',1),
  MP5:gun('black','black')+box(58,30,21,16,'black')+ribbing(61,32,6,12)+disc(78,30,4,'steel')+box(5,36,5,22,'black'),
  'AK-74':gun('tan','tan')+line('M8 44l12-4m-10 9 9-5','#664122',1)+box(33,28,19,4,'steel')+line('M52 46l7 16','#81897f',1),
  SVD:shape('M2 38L30 30V44L3 56Z','tan')+shape('M7 41L24 36L21 43L7 49Z','black')+box(26,30,43,12,'black')+box(54,31,20,9,'tan')+box(72,33,27,4,'steel')+box(93,27,3,8,'black')+scope+shape('M41 42H54L59 57H47Z','olive')+line('M32 41l-4 15','tan',5),
  M4A1:gun('olive','black')+scope+ribbing(59,33,6,9)+box(63,41,7,15,'black')+box(91,33,7,9,'steel'),
  'Tactical vest':armor('olive')+webbing+box(41,30,17,7,'tan'),
  'Heavy armor':armor('black')+box(6,18,14,28,'black',5)+box(80,18,14,28,'black',5)+
    box(27,25,46,21,'steel',4)+box(31,28,38,15,'black')+line('M35 32h30','#979f94',1),
  'Night vision':box(42,10,16,25,'black')+box(37,9,26,10,'steel')+box(16,25,68,34,'olive')+repeat(2,i=>disc(29+i*42,48,21,'black')+disc(29+i*42,48,14,'glass')+disc(24+i*42,44,4,'#c7ede4')),
  'Black tag':box(24,9,52,68,'black')+disc(50,21,6,'tan')+repeat(3,i=>box(33,38+9*i,34,4,'tan')),
  'Patrol pack':bag('olive',false),'Expedition pack':bag('tan',true)
}
export function installArt(){
  const gradients=Object.entries(materials).map(([id,[a,b,c]])=>
    `<linearGradient id="${id}" x2=".25" y2="1"><stop stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')
  const symbols=Object.values(icons).map((body,i)=>`<symbol id="art${i}" viewBox="0 0 100 86"><g transform="rotate(-9 50 43)" stroke="#121713" stroke-width="1.2">${body}</g></symbol>`).join('')
  document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${gradients}${symbols}</defs></svg>`)
}
const vector=name=>`<svg class="art" aria-hidden="true" viewBox="0 0 100 86"><use href="#art${Object.keys(icons).indexOf(name)}"/></svg>`

// Rows follow the physical order of each offline sprite sheet.
const sprites=new Map()
function atlas(file,width,names){
  names.forEach((name,i)=>sprites.set(name,{file,width,x:i%width,y:Math.floor(i/width)}))
}
atlas('goods',4,['Bolts','Wire','Tape','Soap','Fuel','Battery','Tools','Film','Radio','Watch','Sensor','Lens','Gold bar','Diamond','Relic','Vault key'])
atlas('rare',4,['Medkit','Filter','Rotor','Chip','Repair Kit','Signal Scanner','Power Bank','Wolf pin','Iron seal','Cipher','Lucky Coin','Blood Diamond','Golden Skull','Field Relay','Geiger Counter','Black tag'])
atlas('cases',3,['Crate','Crate open','Patrol pack','Locker','Locker open','Expedition pack','Duffel','Duffel open','Box'])
export function art(name){
  if(!sprites.has(name))return vector(name)
  const {file,width,x,y}=sprites.get(name)
  return `<svg class="art sprite" aria-hidden="true" viewBox="0 0 100 100"><svg width="100" height="100" overflow="hidden"><image href="${file}.webp" x="${-100*x}" y="${-100*y}" width="${100*width}" height="${100*width}"/></svg></svg>`
}
