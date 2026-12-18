// Short, filtered noise bursts for fabric and hardware, with resonant tails.
let context, noise, output
function initialize(){
  context=new AudioContext()
  output=context.createGain()
  output.connect(context.destination)
  noise=context.createBuffer(1,context.sampleRate/2,context.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
}

export function play(action,enabled,tier=0){
  if(output)output.gain.value=enabled?1:0
  if(!enabled)return
  try{
    if(!context)initialize()
    context.resume().catch(()=>{})
    const now=context.currentTime
    function strike(delay,hz,duration,level,ring=false){
      const source=ring?context.createOscillator():context.createBufferSource()
      const gain=context.createGain()
      if(ring){
        source.type='triangle'
        source.frequency.value=hz
        source.connect(gain)
      }else{
        source.buffer=noise
        const filter=context.createBiquadFilter()
        filter.type='bandpass'
        filter.frequency.value=hz
        filter.Q.value=1.5
        source.connect(filter).connect(gain)
      }
      const start=now+delay
      gain.gain.setValueAtTime(0,start)
      gain.gain.linearRampToValueAtTime(level,start+.004)
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
      gain.connect(output)
      source.start(start)
      source.stop(start+duration)
    }
    switch(action){
      case 'forest':
        strike(.04,460,.46,.24)
        strike(.2,290,.4,.23)
        strike(.32,1900,.12,.014,true)
        break
      case 'mill':
        strike(.02,420,.27,.52)
        strike(.07,158,.46,.07,true)
        strike(.18,1080,.32,.19)
        break
      case 'relay':
        strike(.01,1150,.38,.23)
        strike(.14,920,.11,.032,true)
        strike(.32,1380,.18,.026,true)
        break
      case 'enlist':
        strike(.03,220,.24,.32)
        strike(.14,560,.18,.035,true)
        strike(.23,840,.24,.026,true)
        break
      case 'mod':
      case 'place':
        strike(0,1200,.1,.38)
        strike(.05,390,.18,.35)
        break
      case 'thunder':
        strike(.1,195,.44,.48)
        strike(.22,108,.48,.56)
        strike(.48,90,.46,.38)
        break
      case 'footsteps':
        for(const [i,delay] of [.24,.58,.94].entries()){
          strike(delay,155,.26,.45+i*.14)
          strike(delay+.035,1150,.21,.15+i*.05)
          strike(delay,79,.14,.04,true)
        }
        break
      case 'distantShots':
        for(const delay of [.32,.46,.91]){
          strike(delay,620,.17,.28)
          strike(delay+.04,185,.42,.34)
          strike(delay+.21,380,.25,.08)
        }
        break
      case 'distress':
        for(const delay of [.2,.38,.56,.94]){
          strike(delay,840,delay<.9?.12:.36,.043,true)
        }
        break
      case 'radioCall':
        strike(.22,2100,.38,.21)
        strike(.25,680,.13,.036,true)
        strike(.4,960,.19,.033,true)
        break
      case 'warning':
        strike(.22,410,.29,.045,true)
        strike(.52,295,.43,.048,true)
        break
      case 'build':
        strike(0,340,.16,.5)
        strike(.12,490,.18,.4)
        strike(.26,720,.36,.05,true)
        break
      case 'rare':
        strike(0,650,.14,.035,true)
        strike(.08,975,.24,.035,true)
        break
      case 'unseal':
        strike(0,1300,.09,.4)
        strike(.08,420,.25,.5)
        strike(.18,120,.3,.08,true)
        break
      case 'electronic':
        strike(0,810,.08,.04,true)
        strike(.08,1215,.1,.04,true)
        break
      case 'volley':
        for(let i=0;i<tier;i++){
          const t=i*.108
          strike(t,2450,.085,.45)
          strike(t,430,.22,.52)
          strike(t,93,.18,.15,true)
          strike(t+.13,760,.32,.14)
        }
        break
      case 'withdraw':
        strike(0,630,.15,.3)
        strike(.21,475,.18,.24)
        break
      case 'weapon':
        strike(0,620,.09,.6)
        strike(.12,2450,.08,.48)
        break
      case 'fabric':
      case 'rustle':
        strike(0,1450,.17,.19)
        strike(.06,3200,.12,.09)
        break
      case 'metal':
        strike(0,3100,.06,.23)
        strike(.02,1190,.24,.04,true)
        break
      case 'legendary':
        ;[440,659,880,1319].forEach((hz,i)=>strike(i*.075,hz,.44,.045,true))
        break
      case 'home':
        strike(0,140,.38,.3)
        ;[196,294,392,494,587].forEach((hz,i)=>strike(.08+i*.12,hz,1,.06,true))
        break
      case 'fallen':
        strike(0,220,.45,.42)
        strike(.1,147,1.5,.08,true)
        strike(.48,110,1.8,.08,true)
        strike(.96,98,1.7,.045,true)
        break
      case 'death':
      case 'hit':
        strike(0,430,.32,.6)
        strike(.01,104,.36,.16,true)
        if(action==='death')strike(.19,73,.46,.14,true)
        break
      case 'success':
        strike(0,1800,.08,.25)
        ;[294,440,587].forEach((hz,i)=>strike(i*.09,hz,.32,.065,true))
        break
      case 'search':
      case 'dress':
      case 'heal':
        strike(0,760,.22,.26)
        strike(.09,1340,.19,.18)
        break
      case 'equip':
      case 'deploy':
      case 'take':
      case 'drop':
        strike(0,2250,.055,.25)
        strike(.055,850,.125,.34)
        if(tier)strike(.08,[0,440,659,880][tier],.24,.055,true)
        break
      default:
        strike(0,1150,.065,.18)
        strike(0,210,.055,.045,true)
    }
  }catch{
    // Audio may be unavailable in restricted browsers.
  }
}

// Filtered ambience changes with the environment and stops outside scenes.
let rain
export function ambience(active){
  if(rain&&rain.air!==active){rain.source.stop();rain.wind.stop();rain=null}
  if(!active)return
  if(rain||!context)return
  const source=context.createBufferSource(),filter=context.createBiquadFilter()
  const gain=context.createGain(),wind=context.createOscillator(),depth=context.createGain()
  source.buffer=noise
  source.loop=true
  filter.type='lowpass'
  filter.frequency.value=({rain:2200,snow:540,ash:350,dust:720})[active]
  gain.gain.value=active==='dust' ? .027 : .065
  wind.frequency.value=.14
  depth.gain.value=.018
  wind.connect(depth).connect(gain.gain)
  source.connect(filter).connect(gain).connect(output)
  source.start()
  wind.start()
  rain={source,wind,air:active}
}
