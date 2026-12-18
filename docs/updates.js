// Only the lobby can request a reload. Background checks never change screens.
const workers=navigator.serviceWorker
const build='eod-0110'
let registration,checking,ready=false,status='Check for updates'

export function showUpdate(){
  const button=document.querySelector('#update')
  if(!button)return
  button.textContent=ready?'Update now':status
  button.disabled=!workers||!!checking&&!ready
  button.classList.toggle('primary',ready)
}

function identify(){
  workers.controller?.postMessage('build')
}

function installed(worker){
  return new Promise((resolve,reject)=>{
    function changed(){
      if(worker.state==='activated')resolve()
      else if(worker.state==='redundant')reject(new Error('Installation failed'))
      else return
      worker.removeEventListener('statechange',changed)
    }
    worker.addEventListener('statechange',changed)
    changed()
  })
}

export async function refresh(){
  if(!registration){
    registration=await workers.register('./sw.js',{updateViaCache:'none'})
  }
  if(!registration.installing&&navigator.onLine){
    await registration.update()
  }
  const worker=registration.installing||registration.waiting||registration.active
  await installed(worker)
  await new Promise((resolve,reject)=>{
    const channel=new MessageChannel()
    const timeout=setTimeout(()=>{channel.port1.close();reject()},5000)
    channel.port1.onmessage=e=>{
      clearTimeout(timeout)
      channel.port1.close()
      ready=e.data.build!==build
      resolve()
    }
    worker.postMessage('build',[channel.port2])
  })
}

export async function checkUpdate(background=false){
  if(ready)return location.reload()
  if(!workers||checking)return
  const button=background?null:document.querySelector('#update')
  status='Checking…'
  checking=refresh()
  showUpdate()
  try{
    await checking
    if(ready&&button?.isConnected)return location.reload()
    status=!navigator.onLine?'Offline · Retry':background?'Check for updates':'Up to date · Check again'
  }catch{
    status=navigator.onLine?'Check failed · Retry':'Offline · Retry'
  }finally{
    checking=null
    showUpdate()
  }
}

export function startUpdates(){
  if(!workers){
    status='Updates unavailable'
    showUpdate()
    return
  }
  workers.addEventListener('message',event=>{
    if(event.source!==workers.controller||!event.data?.build)return
    ready=event.data.build!==build
    showUpdate()
  })
  workers.addEventListener('controllerchange',identify)
  window.addEventListener('online',checkInBackground)
  document.addEventListener('visibilitychange',checkInBackground)
  function checkInBackground(){
    if(!document.hidden&&!ready&&!checking)checkUpdate(true)
  }
  checkInBackground()
}
