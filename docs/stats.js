import {patrolTypes} from './scavenge.js'
import {goldCount} from './operations.js'
import {challenges} from './operator.js'
import {kitValue} from './gear.js'

const sector=()=>({raids:0,wins:0,loot:0,best:0,bosses:0})
export function newStats(){
  return {...sector(),zones:[sector(),sector(),sector()],moves:0,deepest:0,streak:0,longest:0,
    night:0,closeCalls:0,gearLost:0,lootLost:0,protected:0,sales:0,baseIncome:0,orders:0,
    items:0,rarities:[0,0,0,0],routes:[0,0,0,0],history:[]}
}

export function recordPatrol(s,role,action,success){
  const totals=s.stats.patrols??={}
  const row=totals[role]??={hides:0,sneaks:0,stolen:0,fights:0,wins:0}
  if(action==='Hide')row.hides++
  if(action==='Sneak'){
    row.sneaks++
    if(success)row.stolen++
  }
  if(action==='Engage'){
    row.fights++
    if(success)row.wins++
  }
  const log=s.raid.contacts??=[]
  log.push({role,action,success})
}

// All goals use permanent progress, so earned medals survive sales and gear loss.
export function medals(s){
  const t=s.stats
  return [
    ['First light','Extract alive',t.wins,1,'Watch'],
    ['On a roll','Extract in consecutive raids',t.longest,3,'Film'],
    ['Pathfinder','Extract from all three sectors',t.zones.filter(z=>z.wins).length,3,'Radio'],
    ['Last breath','Extract with 10 HP or less',t.closeCalls,1,'Medkit'],
    ['Night shift','Survive night raids',t.night,5,'Night vision'],
    ['High roller','Extract $2,500 in one raid',s.best,2500,'Gold bar'],
    ['All exits','Survive via four different exits',t.routes.filter(Boolean).length,4,'Vault key'],
    ['Deep cover','Reach move 12 in one raid',t.deepest,12,'Lens'],
    ['Legend hunter','Extract legendary items',t.rarities[3],10,'Diamond'],
    ['Head hunter','Record all three boss trophies',s.trophies.length,3,'Wolf pin'],
    ['Engineer','Build all eight rooms',s.base.levels.filter(Boolean).length,8,'Tools'],
    ['Assembly line','Finish workbench orders',t.orders,10,'Repair Kit'],
    ['Quartermaster','Earn $50,000 from stash sales',t.sales,50000,'Power Bank'],
    ['Chain reaction','Extract with an active combo',t.combos??0,1,'Lucky Coin'],
    ['Gold rush','Discover a jackpot',t.jackpots??0,1,'Gold bar'],
    ['Trusted supplier','Reach reputation 3 with every trader',Math.min(...s.market.contacts.map(c=>c.rep)),3,'Radio'],
    ['Veteran','Complete 100 raids',t.raids,100,'Iron seal'],
    ['Night hunter','Earn gold Manhunt patches in all sectors',goldCount(s),3,'Black tag'],
    ['Light fingers','Sneak successfully against a Scout, Medic and Courier',
      patrolTypes.filter(type=>t.patrols?.[type.name]?.stolen).length,3,'Vault key'],
    ...challenges(s)
  ].map(([name,goal,progress,target,icon])=>({name,goal,progress,target,icon,earned:progress>=target}))
}
export const earned=s=>medals(s).filter(m=>m.earned).map(m=>m.name)

export function recordRaid(s,{survived,kept,amount,lost,route,exit,payout,income,crafted}){
  const r=s.raid,t=s.stats
  if(!r.step)return
  const equipment=survived?0:kitValue(s)
  for(const row of [t,t.zones[r.zone]]){
    row.raids++
    if(r.trophy)row.bosses++
    if(survived){
      row.wins++
      row.loot+=amount
      row.best=Math.max(row.best,amount)
    }
  }
  t.moves+=r.step
  t.deepest=Math.max(t.deepest,r.step)
  t.streak=survived?t.streak+1:0
  t.longest=Math.max(t.longest,t.streak)
  t.gearLost+=equipment
  t.lootLost+=lost
  t.baseIncome+=income
  if(crafted)t.orders++
  if(survived){
    t.routes[exit]++
    if(s.night)t.night++
    if(r.hp<=10)t.closeCalls++
    t.items+=kept.length
    for(const item of kept)t.rarities[item.tier]++
  }else t.protected+=amount
  t.history.unshift({mode:r.mode,contacts:r.contacts,number:t.raids,zone:r.zone,night:s.night,route,survived,moves:r.step,
    hp:r.hp,amount,lost,equipment,payout,boss:r.trophy,items:kept.map(item=>item.name)})
  if(t.history.length>30)t.history.pop()
}
