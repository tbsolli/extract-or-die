import {collected} from './collection.js'
import {gear} from './gear.js'

// Use permanent records so upgrades, sales and old saves all count immediately.
export function journey(s){
  const t=s.stats,z=t.zones
  const roomCount=s.base.levels.filter(Boolean).length
  const weapon=s.owned.some(id=>gear[id]?.[2]==='Weapon')||s.base.broken!=null
  const sites=s.sectors.reduce((n,a)=>n+a.visited.length,0)
  const goal=(label,value,target=1,action='select',id=0)=>({
    label,value:Math.min(value,target),target,done:value>=target,action,id
  })
  const stages=[
    ['First Steps',350,10,[
      goal('Make a move on the map',t.moves),
      goal('Extract alive',t.wins),
      goal('Bring out one item',t.items)
    ]],
    ['Establishing Base',500,15,[
      goal('Sell loot in Stash ($)',t.sales,100,'Stash'),
      goal('Build your first room',roomCount,1,'Hideout'),
      goal('Extract twice',t.wins,2)
    ]],
    ['Armed & Ready',750,20,[
      goal('Buy your first weapon',Number(weapon)),
      goal('Bring out rare or legendary items',t.rarities[2]+t.rarities[3],3),
      goal('Escape Iron Works',z[1].wins,1,'select',1)
    ]],
    ['Making Contact',1000,25,[
      goal('Complete a trader job',s.market.contacts.reduce((n,c)=>n+c.rep,0),1,'Market'),
      goal('Complete a faction mission',s.campaign?.progress.reduce((n,c)=>n+c,0)??0,1,'Market'),
      goal('Build three rooms',roomCount,3,'Hideout')
    ]],
    ['Into the Dark',1500,30,[
      goal('Extract $1,000 in one raid',s.best,1000,'select',1),
      goal('Equip Night vision and escape at night',t.night),
      goal('Escape Relay Station',z[2].wins,1,'select',2)
    ]],
    ['Hunter',2000,35,[
      goal('Defeat a guard',s.sectors.filter(a=>a.kills).length),
      goal('Defeat a sector boss',Math.max(t.bosses,s.trophies.length)),
      goal('Bring out a boss trophy',s.trophies.length)
    ]],
    ['The Collector',2500,40,[
      goal('Secure a Collection Room find',collected(s)),
      goal('Bring out legendary items',t.rarities[3],10,'select',2),
      goal('Record two different trophies',s.trophies.length,2,'select',s.trophies.includes('Wolf pin')?1:0)
    ]],
    ['Veteran',5000,50,[
      goal('Map all 27 sites',sites,27,'select',s.sectors.findIndex(a=>a.visited.length<9)),
      goal('Defeat guards in all sectors',s.sectors.filter(a=>a.kills).length,3,'select',s.sectors.findIndex(a=>!a.kills)),
      goal('Escape five times per sector · lowest count',Math.min(...z.map(a=>a.wins)),5,'select',z.findIndex(a=>a.wins<5))
    ]]
  ].map(([name,cash,xp,goals])=>({name,cash,xp,goals,done:goals.filter(g=>g.done).length}))
  const first=stages.findIndex(a=>a.done<a.goals.length)
  const cleared=first<0?stages.length:first
  const pending=stages.slice(s.chaptersPaid??0,cleared)
  return {stages,cleared,current:stages[cleared],pending}
}

export function collectChapters(s){
  if(s.raid)return ''
  const {cleared,pending}=journey(s)
  if(!pending.length)return ''
  const cash=pending.reduce((sum,c)=>sum+c.cash,0)
  const xp=pending.reduce((sum,c)=>sum+c.xp,0)
  s.cash+=cash
  s.operator.xp+=xp
  s.chaptersPaid=cleared
  return 'Chapters claimed · +$'+cash+' · +'+xp+' XP'
}

export function chapterCard(s,button){
  const {current:c,cleared,pending,stages}=journey(s)
  const next=c?.goals.find(g=>!g.done)
  const heading=c?'Chapter '+(cleared+1)+' · '+c.name:'Veteran · All chapters complete'
  const count=g=>g.target===1?'':g.value+'/'+g.target
  return `<details class="chapters"><summary>
    <span>${heading}<small>${next?next.label+' '+count(next):'8/8 · Career complete'}</small></span>
    <b>${pending.length?'Claim ×'+pending.length:c?c.done+'/'+c.goals.length:'✓'} ›</b></summary>
    ${pending.length?button('collectChapters','Claim +$'+pending.reduce((n,a)=>n+a.cash,0)+' · +'+pending.reduce((n,a)=>n+a.xp,0)+' XP',0,'primary'):''}
    ${c?c.goals.map(g=>g.done?'<p>✓ '+g.label+'</p>':button(g.action,'<span>'+g.label+'</span><b>'+count(g)+' ›</b>',g.id,'route')).join('')+
      '<p>Reward · $'+c.cash+' + '+c.xp+' operator XP</p>':''}
    <details><summary>All chapters · ${cleared}/8</summary>${stages.map((a,i)=>'<p>'+(i<cleared?'✓ ':i+1+'. ')+a.name+' · '+a.done+'/'+a.goals.length+'</p>').join('')}<p>Play in any order. Rewards unlock in sequence. Existing records count.</p></details>
  </details>`
}
