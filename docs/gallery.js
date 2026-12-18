import {art} from './art.js'
import {sectors} from './maps.js'
import {exhibits,collected} from './collection.js'

export function gallery(s){
  return `<section class="gallery">
    <div class="museum"><small>Permanent records · ${collected(s)}/5</small><h1>Collection Room</h1></div>
    <p>Search the free point. Pack a find and extract alive to display it here forever. Selling it later is safe. Complete all five to unlock the Archivist title.</p>
    ${exhibits.map(([name,weight,,story])=>{
      const record=s.catalog?.[name]
      return `<details class="specimen ${record?'secured':''}">
        <summary>${art(name)}<span>${name}<small>${record?'Recovered ×'+record.count:'Undiscovered'} · ${weight/10}% per search</small></span></summary>
        <p>${record?'First recovered · '+sectors[record.zone][record.at]+' · Raid #'+record.raid:'Find this item to reveal its story.'}</p>
        ${record?'<p>'+story+'</p>':''}
      </details>`
    }).join('')}
  </section>`
}
