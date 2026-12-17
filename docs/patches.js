import {targets,grades,huntRecord,goldCount,huntStatus} from './operations.js'

// Stitched sector emblems. The border and chevrons show the highest grade.
const emblems=[
  '<path d="M44 13L27 35H35L22 49H39V55H49V49H66L53 35H61Z"/>',
  '<path d="M12 23H38V19H69V33H60L51 42V46L63 52H25L37 46V41L31 35Q19 34 12 23Z"/>',
  '<path d="M40 31H48L58 54H51L44 38L37 54H30Z"/><circle cx="44" cy="26" r="5"/><path fill="none" stroke="currentColor" stroke-width="4" d="M34 17Q26 26 34 35M54 17Q62 26 54 35M26 12Q13 26 26 40M62 12Q75 26 62 40"/>'
]
function patch(zone,grade){
  const outline='M44 4L82 13V45Q82 69 44 86Q6 69 6 45V13Z'
  return `<svg class="patch grade${grade}" viewBox="0 0 88 90" aria-hidden="true">
    <path d="${outline}" fill="#111812" stroke="currentColor" stroke-width="5"/>
    <path d="${outline}" fill="none" stroke="#161b17" stroke-width="3" stroke-dasharray="1 2"/>
    <g fill="currentColor">${emblems[zone]}</g>
    ${Array.from({length:grade},(_,i)=>`<path d="M29 ${57+6*i}l15 6 15-6" fill="none" stroke="currentColor" stroke-width="3"/>`).join('')}
  </svg>`
}
const goals='Bronze · Defeat the target and extract after 4+ moves for $900. Silver · Also pack the Black tag. Gold · Do both at night and reach the drop by move 4.'
export function orders(s,zone){
  return `<div class="huntCard">${patch(zone,huntRecord(s,zone).best)}<div><b>Best · ${grades[huntRecord(s,zone).best]}</b><p>${goals}</p></div></div>`
}
export function collection(s){
  return `<h2>Manhunt patches <small>${goldCount(s)}/3 gold</small></h2><div class="patches">${targets.map((name,i)=>{
    const {best}=huntRecord(s,i)
    return `<div>${patch(i,best)}${name}<small>${grades[best]}</small></div>`
  }).join('')}</div><details><summary>How to earn patches</summary><p>${goals} All exits count. Your highest grade stays on display.</p></details>`
}
export function citation(r){
  if(!r.patch)return ''
  const {grade,improved}=r.patch
  return `<div class="huntCard">${patch(r.zone,grade)}<div><small>${improved?'New sector best':'Manhunt complete'}</small><b>${targets[r.zone]} · ${grades[grade]}</b><small>+$900 · Hideout / Display</small></div></div>`
}
export function objectives(s){
  const status=huntStatus(s)
  if(!status)return ''
  const o=s.raid.ops
  return `<div>Tag ${status.tag?'✓':'missing'} · Drop ${o.recovered?'✓':o.drop==null?'expired':'pending'} · ${s.night?'Night ✓':'Day'}<br>${status.grade?grades[status.grade]+' on extraction':status.missing}</div>`
}
