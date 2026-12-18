import {art} from './art.js'
import {circuits,space,packingPlan,packItems,backpack} from './grid.js'
import {haul} from './game.js'
import {effects} from './relics.js'

const slots=list=>list.reduce((n,item)=>n+space(item),0)
const cellCount=(n,label='')=>n+label+(n===1?' cell':' cells')
const projected=(state,bag)=>haul({...state,raid:{...state.raid,bag}})

export function packBar(state,button){
  const r=state.raid
  if(!r.found.length||r.closed)return ''
  const free=r.capacity-slots(r.bag)
  const plan=r.found.length>1&&packingPlan(r,r.found)
  const action=plan?button('packAll','Pack all · '+r.found.length,0,'fastPack'):''
  return `<div class="packBar"><b>On site <small>${cellCount(free,' free')}${plan?.repacked?' · Auto-fit':''}</small></b>${action}</div>`
}

// The dialog only holds a draft. Revalidate the selection on confirmation.
export function chooseSwap(state,item,onPacked){
  const r=state.raid
  const dialog=document.querySelector('#swap')
  const selected=new Set()
  const items=backpack(r)
  const before=haul(state),fx=effects(r)
  dialog.innerHTML=`<small>Make room · ${cellCount(space(item))}</small><h2 id="swapTitle">Pack ${item.name}</h2>
    <p>Select items to leave on site. You can pick them up again before moving.</p>
    <section class="swapItems">${items.map((old,i)=>
      `<button type="button" data-index="${i}" aria-pressed="false">${art(old.name)}<span>${old.name}<small>${cellCount(space(old))} · $${haul(state,[old])}</small></span></button>`).join('')}</section>
    <section class="swapReview"><p aria-live="polite"></p>
      <div><button type="button" id="keepPack" autofocus>Cancel</button><button type="button" id="applySwap" class="primary">Swap</button></div>
    </section>`
  const confirm=dialog.querySelector('#applySwap')
  const review=dialog.querySelector('.swapReview p')
  function update(){
    const plan=packingPlan(r,[item],[...selected])
    confirm.disabled=!plan
    if(!plan){
      const short=slots(r.bag)+space(item)-slots([...selected])-r.capacity
      review.textContent=short>0?'Free '+short+' more cell'+(short===1?'':'s'):'Shape won’t fit · Select another item'
      return
    }
    const after=projected(state,plan.bag)
    const next=effects({bag:plan.bag})
    const draft=plan.bag.map(old=>({...old,...plan.positions.get(old)}))
    const remaining=circuits(draft)
    const warnings=circuits(r.bag).filter(pair=>!remaining.includes(pair)).map(pair=>'Lose '+pair[2])
    if(next.blocked&&!fx.blocked)warnings.push('Healing blocked')
    if(next.danger>fx.danger)warnings.push('Risk +'+(next.danger-fx.danger))
    if(r.ops?.hunt&&[...selected].some(old=>old.name==='Black tag'))warnings.push('Leaving Black tag')
    review.textContent=['Haul $'+before+' → $'+after,...warnings].join(' · ')
  }
  dialog.onclick=e=>{
    e.stopPropagation()
    const target=e.target.closest('button')
    if(!target)return
    if(target.id==='keepPack')return dialog.close()
    if(target===confirm){
      if(packItems(r,[item],[...selected])){
        dialog.close()
        onPacked()
      }
      return
    }
    const old=items[Number(target.dataset.index)]
    if(selected.has(old))selected.delete(old)
    else selected.add(old)
    target.setAttribute('aria-pressed',String(selected.has(old)))
    update()
  }
  dialog.onclose=()=>{dialog.onclick=null;dialog.innerHTML=''}
  update()
  dialog.showModal()
}
