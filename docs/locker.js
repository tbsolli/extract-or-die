import {fieldGear,secured,mastered,guaranteed} from './fieldGear.js'
import {gear,kitValue} from './gear.js'
import {art} from './art.js'
import {level} from './operator.js'
import {assets,ledger,money,signed,styleId,styleGoal,milestones,uniforms,accents} from './wealth.js'

export const slots=['Weapon','Armor','Optics','Pack']
function figure(s){
  const {Weapon:w,Armor:a,Optics:o,Pack:p}=s.kit
  const name=gear[w]?.[0]
  return `<div aria-hidden="true" class="doll">
    ${p==null?'':'<i class="layer bag'+p+'"></i>'}
    <div class="body"></div>${s.uniform?'<div class="body cloth suit'+s.uniform+'"></div>':''}
    ${p==null?'':'<i class="straps"></i>'}
    ${a==null?'':'<i class="layer vest'+a+'"></i>'}
    ${s.accents&1?'<svg class="ghost" viewBox="0 0 100 60"><path fill="#e2dfc3" d="M3 0L40 11H60L97 0L86 25L74 28L69 49L60 56L59 37L55 57H46L43 37L41 56L31 49L26 28L14 25ZM48 14L40 28L49 25L58 28L52 14Z"/></svg>':''}
    ${o==null?'':'<i class="layer goggles"></i>'}
    ${s.accents&2?'<i class="watch"></i>':''}
    ${name?'<div class="sling gun'+w+'">'+art(name)+'</div>':''}
  </div>`
}

export function badge(s){
  const {worth}=assets(s),{title,next}=ledger(s)
  return `<button class="badge" data-action="Locker">
    <span class="bust">${figure(s)}</span>
    <span>Net worth · ${title}<strong>${money(worth)}</strong>
    <small>${styleGoal(s)||(next?money(next[0]-worth)+' to '+next[1]:'Top wealth rank')}</small></span>
    <span>Operator ›<small>Gear ${money(kitValue(s))}</small></span></button>`
}

function accounts(s){
  const {cash,stash,equipped,stored,hideout,worth}=assets(s)
  const history=s.wealth?.history??[]
  const low=Math.min(...history),high=Math.max(...history)
  const points=history.map((v,i)=>[i*300/(history.length-1),60-54*(v-low)/(high-low||1)].join(',')).join(' ')
  return `<h2>Net worth <b>${money(worth)}</b></h2>
    ${[['Cash',cash],['Stash',stash],['Equipped gear',equipped],['Stored gear',stored],['Hideout',hideout]].map(([label,n])=>'<div class="metric">'+label+'<b>'+money(n)+'</b></div>').join('')}
    <p>Stash at sale value. Gear and completed upgrades at cash cost. Materials and loose raid loot excluded.</p>
    ${history.length>1?`<h2>Last ${history.length-1} raids <small>${s.wealth.last==null?'':signed(s.wealth.last)+' last raid'}</small></h2>
    <svg viewBox="0 0 300 66" class="trend" role="img" aria-label="Net worth history, oldest first. ${history.map(money).join(', ')}">
    <polyline points="${points}" fill="none" stroke="#c2df77" stroke-width="2"/></svg>
    <p>Low ${money(low)} · High ${money(high)}</p>`:'<p>Finish a raid to start your wealth chart.</p>'}
    <h2>Wealth ranks <small>Peak ${money(ledger(s).peak)}</small></h2>
    ${milestones.map(([n,name])=>'<div class="metric">'+(ledger(s).peak>=n?'✓ ':'')+name+'<b>'+money(n)+'</b></div>').join('')}`
}

function styles(s,button){
  const row=(action,active)=>([name,hint,open],i)=>{
    const id=styleId(action,i)
    const tracking=s.styleGoal===id
    const label=open?(active(i)?'On':'Wear'):tracking?'Untrack':'Track'
    return button(open?action:'trackStyle','<span>'+name+'<small>'+hint+'</small></span>'+label,
      open?i:id,'route '+(active(i)||tracking?'active':''))
  }
  return '<h2>Uniform</h2>'+uniforms(s).map(row('uniform',i=>i===(s.uniform||0))).join('')+
    '<h2>Accessories</h2>'+accents(s).map(row('accent',i=>s.accents&(1<<i))).join('')
}

export function fieldPanel(s,button){
  return '<h2>Field gear <small>One slot</small></h2><p>Defeat a guard and extract alive. After three misses in a sector the next drop is guaranteed. Duplicates grant 30 XP. Equipped gear is lost on death.</p>'+
    fieldGear.map((g,i)=>{
      const owned=s.operator.fieldKit?.includes(i),active=s.operator.fitted===i
      const status=owned?(active?'Remove':'Equip'):(guaranteed(s,i)?'Guaranteed':'25% drop')
      return button('fieldEquip',`${art(g.icon)}<span>${g.name}<small>${mastered(s,i)?'★ '+g.elite:g.effect}<br>${['Pine Ridge','Iron Works','Relay Station'][i]} · ${secured(s,i)} recovered</small></span><span>${status}</span>`,i,'route talent fieldItem'+(active?' active':''),!owned)
    }).join('')+button('Skills','Guard trials & skills ›',0,'route')
}

export function locker(s,button,slot,tab,gearRow){
  const {title,next}=ledger(s),{worth}=assets(s)
  return `<section class="locker">
    <div class="lockerHead">${button('Raid','‹ Raid')}<b>Operator · Lv ${level(s)}</b><small>${title}</small></div>
    <div class="lockerGrid"><div class="stage">${figure(s)}
    ${slots.map((category,i)=>{
      const name=gear[s.kit[category]]?.[0]
      return button('slot','<small>'+category+'</small>'+(name?art(name):'<strong>＋</strong>')+(name||'Free kit'),i,'mount slot'+i+(tab===0&&slot===i?' active':''))
    }).join('')}
    <div class="kitCost">${fieldGear[s.operator.fitted]?.name||'Equipped'} · ${money(kitValue(s))}</div></div>
    <div class="lockerPanel">
    <button data-action="lockerTab" data-id="2" class="target"><span>Net worth · ${money(worth)}</span><span>${next?next[1]+' · '+money(next[0]):'Top rank'}</span>
      <progress value="${worth}" max="${next?.[0]??worth}" aria-label="Next wealth rank"></progress></button>
    <div class="lockerTabs">${['Gear','Style','Wealth','Field'].map((name,i)=>button('lockerTab',name,i,tab===i?'active':'')).join('')}</div>
    ${tab===3?fieldPanel(s,button):tab===2?accounts(s):tab===1?styles(s,button):'<h2>'+slots[slot]+'<small>Lost on death</small></h2>'+gear.map((item,id)=>item[2]===slots[slot]?gearRow(item,id):'').join('')}
    </div></div></section>`
}
