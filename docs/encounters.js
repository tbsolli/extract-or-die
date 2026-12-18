// Keep this order aligned with the two-column panorama sheet.
const scenes=[0,1,2,'drop','convoy','stranger','secret','courier','mechanic','wreck']

export function encounterCue(id){
  if(id===0)return 'footsteps'
  if(id==='wreck')return 'distress'
  if(['stranger','courier','mechanic','drop'].includes(id))return 'radioCall'
  return 'warning'
}

export function encounterArt(id,title){
  const i=scenes.indexOf(id)
  return `<div class="encounterArt" style="--x:${i%2*100}%;--y:${Math.floor(i/2)*25}%">
    <small>${id==='wreck'?'Rare encounter':'Encounter'} · 1 move</small>
    <h2>${title}</h2>
  </div>`
}
