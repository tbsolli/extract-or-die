import {rank,ranks} from './maps.js'
import {art} from './art.js'
import {medals,earned} from './stats.js'
import {zones,tiers} from './game.js'

const money=n=>'$'+n.toLocaleString('en-US')
const rate=z=>z.raids?Math.round(z.wins/z.raids*100)+'%':'—'
const stat=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`
const line=(label,value)=>`<div class="metric">${label}<b>${value}</b></div>`
const themes=['Pine','Ember','Frost']
const clean=name=>String(name).replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18)
export function profile(s){
  s.profile??={name:'Operator',theme:0,pins:[],loot:[]}
  return s.profile
}
export function showcase(s){
  const p=profile(s)
  return `<section class="showcase z${p.theme}">
    <small>${themes[p.theme]} / ${earned(s).length} medals</small><strong>${clean(p.name)}</strong>
    <div>${p.pins.map(name=>'★ '+clean(name)).join(' · ')||'Pin achievements in Stats'}</div>
    <div class="shelf">${[0,1,2].map(i=>{
      const item=p.loot[i]
      return item?`<div class="t${item.tier}">${art(item.name)}${clean(item.name)}</div>`:'<div>+</div>'
    }).join('')}</div></section>`
}
function overview(s){
  const t=s.stats
  return `<div class="numbers">${stat('Raids',t.raids)}${stat('Survival',rate(t))}${stat('Best haul',money(s.best))}</div>
    <h2>Last 10 <small>Latest on right</small></h2>
    <div class="trend">${Array.from({length:10},(_,i)=>{
      const r=t.history[9-i]
      return r?'<b class="'+(r.survived?'win':'loss')+'">'+(r.survived?'✓':'×')+'</b>':'<b>–</b>'
    }).join('')}</div>
    ${line('Extracted / died',t.wins+' / '+(t.raids-t.wins))}
    ${line('Current / best streak',t.streak+' / '+t.longest)}
    ${line('Total moves / deepest raid',t.moves+' / '+t.deepest)}
    ${line('Night extractions',t.night)}${line('Bosses defeated',t.bosses)}
    ${line('Workbench orders',t.orders)}
    ${line('Trader contracts',s.market.contacts.reduce((n,c)=>n+c.rep,0))}${line('Contract rewards',money(s.market.rewards))}${line('Market purchases',money(s.market.spent))}
    ${line('Combo extractions',t.combos??0)}${line('Jackpots found',t.jackpots??0)}
    <h2>Economy</h2>
    ${line('Extracted value',money(t.loot))}
    ${line('Average haul per extraction',t.wins?money(Math.round(t.loot/t.wins)):'—')}
    ${line('Stash sales',money(t.sales))}${line('Base earnings',money(t.baseIncome))}
    ${line('Safe box recoveries',money(t.protected))}
    ${line('Lost loot',money(t.lootLost))}${line('Lost gear',money(t.gearLost))}
    <h2>Sectors <small>Wins / raids · Best</small></h2>
    ${t.zones.map((z,i)=>line(zones[i][0],z.wins+'/'+z.raids+' · '+rate(z)+' · '+money(z.best))).join('')}
    <h2>Sector mastery</h2>
    ${s.sectors.map((z,i)=>line(zones[i][0]+' · '+ranks[rank(z.xp)],z.xp+' XP · '+z.visited.length+'/9 sites · '+z.kills+' guards')).join('')}
    <h2>Extracted items · ${t.items}</h2>
    ${tiers.map((name,i)=>line('<span class="t'+i+'">'+name+'</span>',t.rarities[i])).join('')}
    <h2>Successful exits</h2>
    ${['Forest','Emergency','Tunnel','Helicopter'].map((name,i)=>line(name,t.routes[i])).join('')}
    <p>Tracking since V0.23.1. A raid counts after one move. Hauls use gross value before fees. Earlier personal bests are preserved.</p>`
}
function history(s){
  return '<h2>Last 30 raids</h2>'+(s.stats.history.map(r=>`<details>
    <summary class="${r.survived?'risk0':'risk2'}">#${r.number} · ${zones[r.zone][0]} · ${r.survived?money(r.amount):'KIA'}</summary>
    <p>${r.route} · ${r.night?'Night':'Day'} · ${r.moves} moves · ${r.hp} HP</p>
    ${line(r.payout!=null?'Emergency payout':r.survived?'Haul':'Safe box',money(r.payout??r.amount))}
    ${line('Lost loot / gear',money(r.lost)+' / '+money(r.equipment))}
    <p>${r.items.join(', ')||'No items'}</p></details>`).join('')||'<p>Finish a raid to start your log.</p>')
}
function achievements(s,button){
  return `<h2>Achievements · ${earned(s).length}/${medals(s).length}</h2><p>Pin up to three medals to your Hideout.</p>`+
    medals(s).map((m,i)=>{
      const pinned=s.profile.pins.includes(m.name)
      return `<article class="award ${m.earned?'earned':''}">${art(m.icon)}<div>${m.name}
        <p>${m.goal}</p><progress value="${Math.min(m.progress,m.target)}" max="${m.target}"></progress>
        <small>${Math.min(m.progress,m.target)} / ${m.target}</small></div>
        ${m.earned?button('pin',pinned?'Unpin':'Pin',i,'',!pinned&&s.profile.pins.length>=3):''}</article>`
    }).join('')
}
function profiles(s,button,list,active){
  const p=s.profile
  return `<h2>Customize Hideout</h2>
    <div class="strip">${button('nickname','Rename')}${button('theme','Scene · '+themes[p.theme])}${button('share','Share')}</div>
    <p>Tap a stash item below to display a replica. Selling or using the original keeps the display.</p>
    ${p.loot.map((item,i)=>button('unmount','Remove '+clean(item.name),i,'route')).join('')}
    <div class="collection">${s.stash.map((item,i)=>button('mount',art(item.name)+item.name,i,'t'+item.tier,p.loot.length>=3||p.loot.some(x=>x.name===item.name))).join('')}</div>
    <h2>Local leaderboard</h2><p>Ranked by best extraction on this device. Each operator has a separate save. Tap a name to switch.</p>
    ${list.sort((a,b)=>b.best-a.best).map((row,i)=>button('switch',`<span>#${i+1} ${clean(row.name)}<small>${row.wins} wins · ${row.medals} medals</small></span><span>${money(row.best)}</span>`,row.id,'route '+(active===row.id?'active':''),active===row.id)).join('')}
    ${button('create','New operator',0,'primary',list.length>=8)}`
}
export function report(s,button,tab,list,active){
  return '<h1>Stats</h1>'+showcase(s)+'<div class="strip">'+
    ['Stats','Log','Awards','Profile'].map((name,i)=>button('panel',name,i,i===tab?'active':'')).join('')+'</div>'+
    [()=>overview(s),()=>history(s),()=>achievements(s,button),()=>profiles(s,button,list,active)][tab]()
}
export function shareText(s){
  const p=s.profile
  return ['EXTRACT OR DIE · '+clean(p.name),s.stats.raids+' raids · '+rate(s.stats)+' survival · '+money(s.best)+' best haul',
    earned(s).length+' achievements',...p.pins.map(name=>'★ '+name),p.loot.map(x=>x.name).join(' · ')].filter(Boolean).join('\n')
}
export function callSign(){
  const input=prompt('Operator name (up to 18 characters)')
  return input?clean(input):''
}
