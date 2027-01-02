import { pause, turno } from './ceder.js'
import { abrirMatrices, cerrarMatrices } from './math.js'
import { adelantar } from './adelanto.js'
import { addressEntry } from './map-fronts.js'
import { activityEntry,beginActivity,starterPlans } from './actividades.js'
import { Tutorial } from './tutorial.js'
import { Album } from './album.js'
import { Agenda,claveAgenda,diaAlmeria } from './agenda.js'
import { Cronica,claveCronica } from './cronica.js'
import { Diaria } from './diaria.js'
import { Hoy } from './hoy.js'
import { laminas } from './misiones.js'
import { colocarSombrilla } from './playas.js'
import { albumKey,leerAlbum } from './gente.js'
import { takeBike } from './bicicleta.js'
import { galleryEntry } from './arrivals.js'
import { districtEntry } from './rincones.js'
import { playPiano, silencePiano } from './teclado.js'
import { conduct } from './batuta.js'
import { playGuitar } from './cuerdas.js'
import { weigh } from './balanza.js'
import { accionPesca } from './pesca.js'
import { accionReyes } from './cabalgata.js'
import { dibujarCarrozas, publicoReyes } from './carrozas.js'
import { accionUvas } from './uvas.js'
import { accionDamas } from './damas.js'
import { soltarCometa } from './cometa.js'
import { playBars } from './eco.js'
import { walkAshore } from './paseo-litoral.js'
import { followPark } from './paseo-vega.js'
import { followMusic } from './paseo-pajaros.js'
import { fallbackMap, places } from './almeria.js'
import { City } from './city.js'
import { Simulation, asDistance, deckAt } from './simulation.js'
import { Traffic, TrafficView } from './traffic.js'
import { setSail } from './travesia.js'
import { People, playerAppearance } from './people.js'
import { PlayerCar, finishes } from './car.js'
import { HuellasView } from './huellas.js'
import { World } from './world.js'
import { loadSurfaces, startShaders, discardShaders, Renderer, MemoryError, MeshError, TargetError, presets } from './render.js'
import { ContextRecovery } from './contexto.js'
import { Diagnostics } from './diagnostico.js'
import { SoftwareRenderer } from './software.js'
import { Atlas, BigMap } from './map.js'
import { Hud, byId, formatTime, write } from './hud.js'
import { stopChoices, choiceTitle } from './choices.js'
import { CheckpointClock, cleanRoute, courseKey, gameKey, gameKeyFor, penaltyKey, rayuelaKey, readGame, skateKey, restorable, storeGame, syncBest, syncPenalties, syncRayuela, syncSkate, writeGame } from './partida.js'
import { startRayuela } from './rayuela.js'
import { cancelPenalty, penaltyPress, startPenalties } from './penaltis.js'
import { tours } from './tours.js'
import { FramePacer, inMotion } from './ritmo.js'
import { AdaptiveQuality, resizeCanvas, surfacePlan } from './calidad.js'
import { startSkate } from './monopatin.js'
import { startCourse } from './circuito-canino.js'
import { Input } from './input.js'
import { catalogue } from './body-spec.js'
import { focusNav, searchOnOpen } from './pad-menu.js'
import { Garage } from './garage.js'
import { AirPanel } from './vuelo.js'
import { Sound } from './audio.js'
import { settingsKey, prefKey, readSetting, saveSetting, readingError, mergeSettings, addSetting, savedCity, storeCity, downloadCity, embedded, embeddedLength, webAerial, saveDownload } from './data.js'
import { parseCity } from './parse.js'
import { savedTerrain,storeTerrain } from './data.js'
import { DownloadError } from './red.js'
import { decodeHeights,fetchHeights } from './elevation.js'
import { fetchAerial,decodeAerial } from './aerial.js'
import { portableGame } from './pack.js'
import { tip } from './search.js'

const options=new URLSearchParams(location.search)
const entry=galleryEntry(options)||districtEntry(options.get('barrio'),options.get('vista'))
// A link to a place or an address starts there and leaves the
// saved game alone. «?inicio» starts again at Carrefour.
const visiting=!!entry || ['plan','buscar','garaje','vuelo'].some(key=>options.has(key))
let missing=options.has('lugar') && !entry?'Lugar no disponible':''
let notFound=options.get('barrio')?.trim() && !entry?options.get('barrio').trim():''
let resumed='',resumedAt=-1e9,savedGame='',firstGame=false
// The system setting «reduce motion» steadies the camera.
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)')
// The pause option overrides it once the player has chosen.
const steady=()=>typeof prefs.calm==='boolean'?prefs.calm:calmMotion.matches
calmMotion.addEventListener?.('change',()=>{if(sim)sim.calm=steady()})
let unsaved=false
function keepGame(){
  // El reloj de guardado reintenta en la siguiente llamada un salto que
  // no se haya podido registrar.
  if(!sim || busy || visiting || panel==='tutorial' && !tutorial.replay)return false
  // With the day and night cycle on, the clock goes on from where it stopped.
  if(prefs.cycle && Number.isFinite(sim.hour) && Math.abs(sim.hour-prefs.hour)>1/60){prefs.hour=sim.hour;save()}
  const text=storeGame(sim,savedGame)
  if(text===null){
    if(!unsaved){
      unsaved=true
      diagnostics.save('fallo de guardado')
      hud.note('Este navegador no permite guardar la partida. Al cerrar se perderán la posición y los ajustes.',7000)
    }
  }else if(text!==savedGame){
    savedGame=text
    unsaved=false
  }
  return !unsaved
}
let renderer,canvas,car,huellas,people,trafficView,sim,world,big,atlas,garage,air
const prefs={quality:'auto',pacing:'auto',hour:17+10/60,cycle:false,traffic:true,sound:true,busVoice:true,gpsVoice:true,parkTones:true,stickDrive:false,vibration:true,color:0,found:[],...readSetting(settingsKey,{})}
if(!Number.isInteger(prefs.color) || !finishes[prefs.color])prefs.color=0
if(!catalogue.some(v=>v.id===prefs.garage))prefs.garage=-1
if(!['auto','stable','0','1','2','3'].includes(prefs.quality))prefs.quality='auto'
if(!['auto','eco','60','free'].includes(prefs.pacing))prefs.pacing='auto'
if(!Number.isFinite(prefs.hour) || prefs.hour<0 || prefs.hour>=24)prefs.hour=17+10/60
if(!Array.isArray(prefs.found))prefs.found=[]
// Lo último que esta pestaña ha leído o escrito.
let knownPrefs=readSetting(settingsKey,{})
function addProgress(from){
  for(const [key,list,set] of [['found',places,'found'],['tours',tours,'toursDone']]){
    if(!Array.isArray(from?.[key]))continue
    const all=new Set([...(Array.isArray(prefs[key])?prefs[key]:[]),...from[key]].filter(i=>Number.isInteger(i) && list[i]))
    if(all.size)prefs[key]=[...all]
    if(sim)for(const i of all)sim[set].add(i)
  }
}
const save=()=>{
  const merged=mergeSettings(readSetting(settingsKey,{}),knownPrefs,prefs)
  saveSetting(settingsKey,merged)
  addProgress(merged)
  knownPrefs=JSON.parse(JSON.stringify(prefs))
}
const appearance=playerAppearance(prefs.appearance)
if(prefs.appearance!==appearance || Object.hasOwn(prefs,'met')){
  prefs.appearance=appearance
  delete prefs.met
  save()
}
const autoLevel=()=>matchMedia('(pointer:coarse)').matches?0:(navigator.hardwareConcurrency||4)<6?1:2
const sound=new Sound(prefs.sound,prefs),hud=new Hud(action)
const diaria=new Diaria(new Agenda(),motivo=>{
  if(diaria.activa && cronica.activa)cronica.dejar()
  if(diaria.activa && cronica.fin)cronica.cerrar()
  hoy.aviso(motivo)
  if(motivo==='fin'){
    colocarSombrilla(world,diaria.sombrilla)
    sound.effect('discover')
    input.rumble('discover')
    keepGame()
  }
})
const cronica=new Cronica(diaria,motivo=>{
  hoy.aviso()
  if(motivo!=='sincro')keepGame()
})
const album=new Album({
  cronica,
  play:()=>{closeMap();keepGame()},
  close:from=>show(from),
  visit:spot=>{
    if(sim.visit(spot,false))closeMap()
  },
  route:spot=>{
    const item=activityEntry(sim,spot.person.key)
    if(!item || !sim.routeTo(item))return show('map',item)
    sim.target(item)
    closeMap()
  }
})
const hoy=new Hoy(diaria,{
  objetivo:()=>cronica.objetivo,
  abrir:()=>show('today'),cerrar:desde=>show(desde),jugar:()=>{closeMap();keepGame()},
  actuar:()=>{show('');action('enter')},
  interaccion:texto=>{hud.accionDiaria=texto;hud.slow=0}
})
function revisarDia(otraPestana=false){
  if(!sim || busy)return
  const dia=diaAlmeria()
  if(dia===diaria.hoy.dia && !otraPestana)return
  diaria.sincronizar(dia)
  colocarSombrilla(world,diaria.sombrilla)
  if(panel==='today')hoy.ficha()
  if(panel==='tutorial')byId('introMission').textContent=hoy.resumen
  if(panel==='map' && big.tab==='activities')big.results()
}
const tutorial=new Tutorial(byId('tutorial'),{
  plans:()=>starterPlans(sim),
  today:()=>hoy.resumen,
  openMap:item=>show('map',item),
  play:item=>{
    if(beginActivity(sim,item))closeMap()
    else show('map',item)
  }
})
const pace=new FramePacer()
// Registered before the game keys, so the press that opens the list of
// choices is not also read as its first answer.
document.addEventListener('keydown',e=>{
  if(busy || panel!=='choices' || e.ctrlKey || e.metaKey || e.altKey || e.repeat)return
  const items=[...byId('choiceList').children],at=items.indexOf(document.activeElement)
  const step={KeyW:-1,ArrowUp:-1,KeyS:1,ArrowDown:1}[e.code]
  const shortcut=e.code==='KeyF' || e.code==='KeyE'?items[Math.max(0,at)]:items.find(b=>'Key'+b.dataset.key===e.code)
  if(step)items[(Math.max(0,at)+step+items.length)%items.length].focus()
  else if(shortcut)shortcut.click()
  else return
  // The entry has handled its own key: the game must not read it again.
  e.preventDefault();e.stopImmediatePropagation()
})
byId('choices').onclick=e=>{if(e.target===e.currentTarget)action('resume')}
let lastScroll=0
const input=new Input({act:action,look:(x,y)=>{pace.wake();sim?.look(x,y)},unlock:()=>sound.unlock(),
  apuntar:(x,y,w,h)=>{
    pace.wake()
    sim.room.juego.apuntar(sim.roomState.practica,x,y,w,h)
  },
  playing:()=>!panel && (sim?.cabalgata?'cabalgata':sim?.pesca?'pesca':sim?.uvas?'uvas':sim?.roomState?.practica?sim.room.juego.modo:sim?.penalties?'penaltis':sim?.damas?'damas':sim?.cometa?'cometa':sim?.weighing?'balanza':sim?.agility?'agility':sim?.music?'bars':sim?.rayuela?'rayuela':sim?.skate?'monopatin':
    sim?.roomState?.playing && (sim.roomState.conductor?'batuta':sim.roomState.piano?'piano':'guitar')),
  active:()=>!!sim && !busy && !panel,drive:()=>!panel && (sim?.drive||!!sim?.rider),
  menu:()=>recovery.paused || protecting?byId('loading'):!busy && panel && panel!=='air'?byId(panel):null,device:kind=>hud.device(kind),scroll:(x,y,zoom)=>{
    if(busy)return
    const now=performance.now(),dt=Math.min(.05,(now-lastScroll)/1000)
    lastScroll=now
    if(['credits','pause','dataPage','tutorial','album','today'].includes(panel))byId(panel).querySelector('.panel').scrollTop+=y*580*dt
    if(panel!=='map' || !big)return
    big.focus=[big.focus[0]+x*820*dt/big.scale,big.focus[1]+y*820*dt/big.scale]
    big.zoom(Math.exp(zoom*1.7*dt))
  }})
function showHour(){
  write(byId('hourText'),formatTime(sim.hour))
  byId('hour').setAttribute('aria-valuetext',formatTime(sim.hour))
}
const step=()=>new Promise(resolve=>requestAnimationFrame(resolve))
let opener=null
let panel='',previousPanel='',busy=true,dirty=true,takingPhoto=false,software=false
let temporaryStable=options.has('estable'),protecting=false
const quality=()=>temporaryStable?'stable':prefs.quality
// En táctil, Automático puede ampliar solo la resolución hasta el tope de
// Equilibrado. Tras una pérdida del contexto gráfico ya no lo intenta.
let sharpen=true
const newQuality=()=>{
  const stable=quality()==='stable',level=stable?-1:software?1:autoLevel()
  return new AdaptiveQuality(level,software,sharpen && !stable && !software && level===0?1:0)
}
let lastTime=0,frameWork=0,autoQuality=newQuality()
let pending=null,controller=null,mapNotice='',changed=false,resetAsked=0
let originalMap=null,activeKey=prefKey
function rememberMap(map){
  const key=activeKey
  saveSetting(key,'real')
  if(map===originalMap)return
  storeCity(map).then(ok=>{
    if(sim.city.map!==map)return
    if(ok)saveSetting(key,'custom')
    else{
      mapNotice='Mapa activo en esta sesión. Usa «Guardar mapa» si quieres conservarlo.'
      hud.note('No hay espacio para conservar este mapa. Usa «Guardar mapa» en Cartografía.',7000)
      if(panel==='dataPage')dataPanel()
    }
  })
}
let heights=null
let aerialTiles=null,aerialImages=null,tilesRequest=null
// `aerialImages` queda vacío mientras las fotos no hacen falta: se
// decodifican desde `aerialTiles` al abrir el mapa o al pasar el mosaico
// al terreno. Con el atlas ligero o en Estable la ortofoto no se abre al
// arrancar. Espera a que el jugador abra el mapa o la vista aérea.
let decoding=null,orthoOpened=false
const orthoDue=()=>orthoOpened || renderer.layerSize>512
let dashboardTime=-1
let broken=false
function loading(percent,message){
  if(broken)return
  byId('loading').hidden=false
  // Mantener el ancho de la barra evita recalcular el diseño al avanzar.
  const progress=byId('progress'),bar=progress.parentElement
  progress.style.transform='scaleX('+percent/100+')'
  bar.classList.remove('waiting')
  bar.setAttribute('aria-valuenow',Math.round(percent))
  if(message)write(byId('loadingNote'),message)
}

function selectedQuality(){
  return quality()==='auto' || quality()==='stable'?autoQuality.level:Number(prefs.quality)
}
function chooseStable(){
  temporaryStable=true
  autoQuality=newQuality()
  byId('quality').value='stable'
  qualityNote()
  diagnostics.save('calidad reducida')
}
function qualityNote(note=''){
  const field=byId('qualityNote')
  if(!note && quality()==='stable'){
    note='Estable reduce la resolución y la memoria de texturas.'
    if(temporaryStable && prefs.quality!=='stable')note+=' Solo durante esta sesión.'
  }
  // Sin WebGL la imagen es más pequeña y sin sombras en cualquier perfil.
  if(software && !options.has('cpu'))note=('Este navegador dibuja sin aceleración gráfica: imagen reducida y sin sombras. Actívala en sus ajustes para ver la calidad completa. '+note).trim()
  if(software && renderer && (renderer.layerSize===256)!==(quality()==='stable'))
    note+=' El tamaño de las texturas por software cambiará al volver a abrir el juego.'
  field.hidden=!note
  write(field,note)
}
function applyQuality(previous){
  if(!renderer || broken || recovery.paused)return false
  try{
    const q=selectedQuality()
    if(renderer.quality!==q)renderer.setQuality(q)
    if(sim)sim.traffic.quality=software?0:q
    resize()
    return true
  }catch(error){
    const gl=renderer.gl
    if(gl?.isContextLost())return false
    if(!(error instanceof TargetError))throw error
    // Se han sustituido los destinos, pero el contexto sigue disponible.
    // Un único reintento con menos píxeles, sin repetir la carga de mallas.
    const stable=quality()==='stable'
    // Guardar también el reloj sin persistir un ajuste fallido.
    if(previous!==undefined)prefs.quality=previous
    try{keepGame()}catch{}
    diagnostics.save('reserva de imagen fallida',null,error)
    chooseStable()
    if(stable)autoQuality.change(-3-autoQuality.step)
    try{
      renderer.setQuality(0)
      if(sim)sim.traffic.quality=0
      resize()
      renderer.checkMemory()
      updateAtlas()
      hud.note('No se pudo preparar la imagen. Se ha reducido la calidad durante esta partida.',5500)
    }catch(cause){
      if(!gl.isContextLost())fail(cause,'No se ha podido ajustar la imagen. Puedes abrir el juego por software.')
    }
    return false
  }
}
function resize(restoring=false){
  if(!renderer || broken || recovery.paused && restoring!==true)return
  const w=Math.max(2,canvas.clientWidth),h=Math.max(2,canvas.clientHeight)
  const sharper=quality()==='auto'?autoQuality.sharper:0
  const pixels=sharper?presets[Math.min(presets.length-1,renderer.quality+sharper)].pixels:renderer.profile.pixels
  const dpr=Math.min(devicePixelRatio || 1,Math.sqrt(pixels/(w*h)))*autoQuality.scale
  const width=Math.max(2,Math.round(w*dpr)), height=Math.max(2,Math.round(h*dpr))
  resizeCanvas(canvas,width,height)
  renderer.resize(width,height)
  dirty=true
  hud.nextMini=0
  if (panel==='map')big.redraw()
}
function adaptive(dt){
  if(quality()!=='auto' && quality()!=='stable')return false
  if(!lastTime || pace.idle || takingPhoto){
    autoQuality.reset()
    return false
  }
  // Al avanzar por el Paseo se incorporan calles durante casi todo el
  // trayecto. Medir también esos fotogramas si el coche está en movimiento.
  const driving=sim.drive && !sim.transfer && Math.abs(sim.car.speed)>.05
  if(autoQuality.sample(dt,frameWork,pace.limit,world.pending,driving))applyQuality()
  return autoQuality.reduced
}

// Share the deterministic construction sequence with the CLI and tests.
// Yield at natural boundaries so painting and input can run during load.
async function prepare(stages,start=performance.now()){
  for(const progress of stages){
    if(broken)throw new Error('Carga interrumpida')
    if(progress)loading(...progress)
    if(performance.now()-start<14)continue
    await pause()
    start=performance.now()
  }
}
// El mapa sobrevive a los cambios de ciudad. Sus acciones se crean aquí
// para no conservar el ámbito de la primera llamada a chooseCity.
const closeMap=()=>{changed=true;show('')}
const openAlbum=()=>show('album')
function withHeights(data){
  if(data.heights)heights=data.heights
  return heights && !data.heights?{...data,heights}:data
}
// En el arranque, `early` trae la ciudad que empezó a montarse durante la
// descarga de las texturas. El resto de llamadas la preparan aquí.
function newWorld(){
  const next=new World()
  // El entoldado temporal del centro se retira al terminar el verano.
  const mes=new Date().getMonth()
  next.entoldado=options.has('toldos')?options.get('toldos')!=='0':mes>=5 && mes<=8
  return next
}
async function chooseCity(data,early) {
  data=withHeights(data)
  const city=early?.city||new City()
  world?.clearViews()
  try{await (early?early.ready():prepare(city.prepare(data)))}
  catch(err){
    // El adelanto pudo fallar con el mundo a medio montar.
    early?.world?.()?.dispose()
    throw err
  }
  // Con WebGL el adelanto puede traer también el mundo ya montado.
  let next=early?.world?.()
  if(!next){
    next=newWorld()
    try{await prepare(next.prepare(city,renderer))}
    catch(err){
      next.dispose()
      world?.connect()
      throw err
    }
  }
  await pause()
  const traffic=new Traffic(city)
  await pause()
  const streetKey='almeria.vias.'+data.source
  traffic.enabled=prefs.traffic;traffic.quality=software?0:renderer.quality
  const game=new Simulation(city,{traffic,announce:(message,duration)=>hud.note(message,duration),event:(name,value)=>{
    sound.effect(name,value)
    input.rumble(name,value)
    if((name==='pluck' || name==='door' || name==='whistle' || name==='click' && game.room?.id===1004) &&
      game===sim)diaria.actualizar(name)
    if(name==='finishSkate')syncSkate(game)
    if(name==='finishRayuela')syncRayuela(game)
    if(name==='finishPenalties')syncPenalties(game)
    if(name==='finishRun' && game.agility)syncBest(game,game.agility.course)
    // Subir, bajar, entrar en un interior y salir a la calle se guardan
    // en el momento, sin esperar al reloj.
    if((name==='door' || name==='inside') && game===sim){
      keepGame()
      if(name==='door')diagnostics.save(game.drive?'subir':'bajar')
    }
    if(name==='inside' && game===sim)diagnostics.save(game.room?'entrada al interior':'salida a la calle')
    if(name==='street')addSetting(streetKey,game.visited)
    if(name==='tour'){
      prefs.tours=[...game.toursDone];save()
    }
    if(name==='discover'){
      prefs.found=[...game.found];save()
      // A place found on the spot must not hide the notice of a resumed game.
      if(!game.goal && !game.room && !game.passenger && !game.boarding && !game.training && performance.now()-resumedAt>3600) {
        const info=game.drive || (value.id===9 && game.location.name===value.name)?value.name:tip(value,game.player)
        if(info!==value.name)hud.note(info,3800)
        else hud.note(value.name+' · '+game.found.size+' de '+places.length,1900)
      }
    }
  }})
  if(city.nueva?.rink)syncSkate(game)
  if(city.rayuelas?.length)syncRayuela(game)
  if(city.penaltySpots)syncPenalties(game)
  for(const course of city.courses||[])syncBest(game,course)
  // El dibujo por software prescinde del humo: duplicaba el tiempo por imagen.
  if(software)game.humo=null
  game.parkTones=prefs.parkTones
  game.skipBudget=11
  game.hour=sim?.hour??prefs.hour
  game.cycle=prefs.cycle
  game.found=new Set(prefs.found.filter(i=>Number.isInteger(i) && places[i]))
  game.calm=steady()
  game.toursDone=new Set((Array.isArray(prefs.tours)?prefs.tours:[]).filter(i=>Number.isInteger(i) && tours[i]))
  const visited=readSetting(streetKey,[])
  if(Array.isArray(visited))game.visited=new Set(visited.filter(name=>city.net.names.has(name)))
  game.car.color=prefs.color
  game.car.garage=prefs.garage
  game.fitCar()
  const savedGames=[gameKeyFor(data),gameKey].map(key=>{
    const previous=readGame(key)
    const current=cleanRoute(previous,game)
    if(current!==previous)writeGame(key,JSON.stringify(current))
    return current
  })
  if(sim && (changed || sim.goal || sim.distanceWalked || sim.distanceDriven || sim.distanceScooted || sim.distanceCycled))game.resumeFrom(sim)
  else if(entry){
    game.visit(entry,options.has('coche'))
    if(game.drive && options.get('vista')==='Conductor'){
      game.view=2
      game.resetCamera()
      game.hour=20.33
    }else if(game.drive && options.get('vista')==='Calzada')game.resetCamera()
  }
  else if(options.has('plan')){
    const item=activityEntry(game,options.get('plan'))
    if(item)beginActivity(game,item,options.has('coche'))
    else {
      const nombre=options.get('plan').toLowerCase()
      missing=nombre==='uvas'?'Las uvas se toman el 31 de diciembre, en hora de Almería':
        nombre==='cabalgata'?'La Cabalgata solo se puede visitar el 5 de enero, en hora de Almería':'Plan no disponible en este mapa'
    }
  }
  else if(options.has('buscar')){
    const query=options.get('buscar')
    const dest=addressEntry(city,query,[game.player.x,game.player.z])
    if(dest)game.visit(dest,options.has('coche'))
    else notFound=query.trim()
  }
  else if(!sim && !visiting && !options.has('inicio')){
    // Continue where the last visit ended, on the same map.
    let saved=null
    try{saved=restorable(savedGames[0],data,prefs.color)||restorable(savedGames[1],data,prefs.color)}
    catch(err){console.warn(err)}
    firstGame=!saved && !prefs.tutorial && !notFound && !missing
    if(saved){
      if(saved.deck){
        // Back on the Cable Inglés deck only if the point is still on it.
        const spot=deckAt(saved.walker.x,saved.walker.z,city.cable)
        saved.walker.onDeck=!!spot && spot.d<spot.width && !spot.outside
      }
      const anunciar=game.announce
      game.announce=()=>{}
      const relocated=game.resumeFrom(saved)
      if(saved.tour)game.startTour(saved.tour.id,saved.tour.index)
      game.announce=anunciar
      const {x,z}=saved.player
      if(relocated)resumed='Partida recuperada · Coche en '+game.location.name
      else if(Math.hypot(game.player.x-x,game.player.z-z)<60)resumed='Sigues donde lo dejaste · '+game.location.name
    }
  }
  await pause()
  const plan=new Atlas(city)
  await pause()
  if(aerialImages && (!data.aerial || data.aerial===aerialTiles)) {
    data.aerial=aerialTiles
    plan.aerial=aerialImages
    plan.showAerial=atlas?.showAerial
  }
  // El plano aproximado mantiene las fotos del callejero, pero su
  // terreno no usa la ortofoto. Actuar solo tras preparar el nuevo plano.
  if(world?.horizon.images){
    if(city.survey && plan.aerial===world.horizon.images)next.horizon.images=plan.aerial
    else renderer.setOrtho(null)
  }
  world?.dispose()
  atlas?.releaseMini()
  sim=game;world=next;atlas=plan
  if(!big)big=new BigMap(byId('atlas'),atlas,sim,{close:closeMap,hoy,album,openAlbum})
  else big.update(atlas,sim)
  hud.bind(sim,atlas)
  await pause()
  diaria.vincular(sim,!visiting || !!diaria.seguir)
  cronica.vincular(sim,!visiting || cronica.activa)
  colocarSombrilla(world,diaria.sombrilla)
  hoy.aviso()
  if(!plan.aerial && !data.aerial && prefs.aerial && webView(plan) && orthoDue())openWebView(plan,false)
  if(!plan.aerial && data.aerial) {
    aerialTiles=data.aerial;aerialImages=plan.aerial=[]
    plan.showAerial=!!prefs.aerial
  }
  aerialUI()
  dirty=true
}

addEventListener('storage',e=>{
  if(!e.newValue)return
  if(e.key===settingsKey)addProgress(readSetting(settingsKey,{}))
  if(e.key===albumKey)leerAlbum(album.seen)
  if(sim && e.key===claveCronica && cronica.sincronizar() && panel==='album')album.actualizar()
  if(e.key===claveAgenda)revisarDia(true)
  if(sim && e.key==='almeria.vias.'+sim.city.map.source){
    const streets=readSetting(e.key,[])
    if(Array.isArray(streets))for(const name of streets)if(sim.city.net.names.has(name))sim.visited.add(name)
  }
  const course=sim?.city.courses?.find(c=>e.key===courseKey(c.name))
  if(sim && e.key===skateKey)syncSkate(sim)
  if(sim && e.key===rayuelaKey)syncRayuela(sim)
  if(sim && e.key===penaltyKey)syncPenalties(sim)
  if(course)syncBest(sim,course)
})

// Con un panel de texto abierto se puede ampliar con los dedos: hay letra
// de 10 a 12 px. Al volver a la partida, al garaje o a la vista aérea se
// recupera la escala normal, para que el lienzo y los mandos no queden
// desplazados. Safari de iOS ignora `user-scalable` y siempre deja ampliar.
const viewportMeta=document.querySelector('meta[name=viewport]')
const viewportBase=viewportMeta?.content.replace(/,\s*user-scalable=no/,'')
function panelZoom(name){
  if(!viewportMeta)return
  const text=name && name!=='air' && name!=='garage'
  const content=viewportBase+(text?'':', user-scalable=no')
  if(viewportMeta.content!==content)viewportMeta.content=content
}
// El botón Atrás del móvil cierra el panel abierto en lugar de salir del
// juego. Al abrir el primero se añade una entrada al historial con la
// misma dirección; si el panel se cierra de otro modo, se consume.
let backEntry=false,consuming=0
const pushPanel=()=>{
  try{history.pushState({panel:true},'')}catch{return false}
  return true
}
function panelHistory(open){
  if(open && !backEntry){
    // Si aún no se ha consumido la entrada del panel anterior, la nueva
    // se añade al llegar su `popstate`.
    backEntry=consuming>0 || pushPanel()
  }else if(!open && backEntry){
    backEntry=false
    consuming++
    history.back()
  }
}
addEventListener('popstate',()=>{
  if(consuming){
    consuming--
    if(backEntry && !consuming)backEntry=pushPanel()
    return
  }
  if(!backEntry)return
  backEntry=false
  if(panel)show('')
  // Cerrar una ficha puede abrir el álbum: sigue habiendo panel.
  if(panel)panelHistory(true)
})
function show(name,place=null) {
  if(!sim || busy) return
  const from=panel
  // Tanto «Ir» y los enlaces directos como la interacción a pie abren
  // una sola ficha. Al cerrarla se vuelve al mundo en el mismo sitio.
  if(!name && sim.reading){
    name='album'
    diaria.actualizar('ficha')
    cronica.leerFicha()
    place=sim.reading
    sim.reading=null
    dirty=true
  }
  // El botón de la partida que abre el panel recupera el foco al cerrarlo.
  if(!from && name)opener=focusNav() && document.activeElement?.closest?.('#hud button')
  if(name==='dataPage' && name!==panel)previousPanel=panel
  document.activeElement?.blur()
  if(panel==='air')air.close()
  if(from==='garage' && name!=='garage')garage.stage?.close(sim.car.garage)
  if(from==='map' && name!=='map')big.release()
  const desdeTutorial=from==='today' && hoy.origen==='tutorial'
  if((from==='tutorial' && name!=='today' || desdeTutorial) && name!=='tutorial'){
    if(from==='tutorial' && !name && !tutorial.replay && !diaria.agenda.completa)hoy.aviso('bienvenida')
    tutorial.close()
    if(!prefs.tutorial){prefs.tutorial=true;save()}
  }
  // «hidden» cambia al momento y el estilo anima la entrada y la salida. El
  // panel que se va queda inerte: ni clics ni foco mientras se desvanece.
  // Al pasar a un menú desde otro panel se releva el contenido y el velo sigue.
  const relay=!!from && !!name && byId(name).classList.contains('overlay')
  for(const key of ['pause','tutorial','map','dataPage','credits','garage','air','choices','album','today']){
    const el=byId(key),closed=name!==key
    if(el.hidden!==closed)el.classList.toggle('relay',relay)
    el.hidden=el.inert=closed
  }
  if(name){
    silencePiano(sim)
    cancelPenalty(sim.penalties)
  }
  panel=name
  panelZoom(name)
  panelHistory(!!name)
  wakeFrame()
  if(from==='map')dropAerial()
  document.body.classList.toggle('panelOpen',!!panel)
  input.clear()
  sound.togglePause(!!panel)
  keepAwake()
  if(name) byId('toast').hidden=true
  if(name==='credits'){
    const credits=byId('credits')
    if(from==='dataPage')credits.querySelector('[data-action="data"]').focus()
    else {
      credits.querySelector('details').open=false
      credits.querySelector('.panel').scrollTop=0
      credits.querySelector('.close').focus({preventScroll:true})
    }
  }
  if(name==='album')album.open(sim,place,from)
  if(name==='today')hoy.abrir(from)
  if(name==='tutorial'){
    if(desdeTutorial)tutorial.resume()
    else tutorial.open(from==='pause')
  }
  if(name==='pause') {
    if(byId('diagnostic').open)previewReport()
    byId('chronicleButton').hidden=!cronica.disponible
    byId('chronicleProgress').textContent=cronica.resumen
    byId('albumButton').hidden=!sim.city.encuentros?.length
    byId('albumProgress').textContent=album.progress(sim.city.encuentros||[])
    if(from==='album')byId(album.directa?'chronicleButton':'albumButton').focus()
    if(from==='today')byId('todayButton').focus()
    hud.pauseHelp()
    if(from==='credits')byId('creditsButton').focus()
    if(from==='tutorial')byId('tutorialButton').focus()
    byId('hour').value=sim.hour
    showHour()
    // Each row opens the map on the list that shows what is left to do.
    const rows=[['Lugares',sim.found.size,places.length,'places','pending'],['Vías con nombre',sim.visited.size,sim.city.net.streets.length,'new'],
      ['Rutas completadas',sim.toursDone.size,tours.length,'tours']].filter(row=>row[2]>0)
    byId('progressBars').replaceChildren(...rows.map(([name,done,total,tab,order])=>{
      const row=document.createElement('button'),label=document.createElement('span'),count=document.createElement('b'),bar=document.createElement('i')
      row.title='Ver en el mapa'
      row.onclick=()=>{
        show('map')
        document.querySelector('#mapTabs [data-tab="'+tab+'"]')?.click()
        const list=byId('placeOrder')
        if(order && [...list.options].some(option=>option.value===order) && list.value!==order){
          list.value=order
          list.dispatchEvent(new Event('change',{bubbles:true}))
        }
      }
      label.textContent=name;count.textContent=done+' de '+total
      bar.style.setProperty('--done',Math.min(1,done/total))
      row.append(label,count,bar)
      return row
    }))
    if(!from && document.body.classList.contains('padInput'))byId('pause').querySelector('.primary').focus({preventScroll:true})
    write(byId('stats'),asDistance(sim.distanceDriven)+' en coche · '+(sim.distanceCycled?asDistance(sim.distanceCycled)+' en bici · ':'')+asDistance(sim.distanceScooted)+' en patinete · '+asDistance(sim.distanceWalked)+' a pie'+(software?' · 3D por software':''))
  }
  if(name==='air'){
    air.open(sim,place)
    orthoOpened=true
    if(!atlas.aerial && webView(atlas))openWebView(atlas,false)
    else aerialTerrain()
    dirty=true
  }
  if(name==='garage'){
    garage.open(sim)
    renderer.setNavigation(atlas.dashboard(sim,software))
  }
  if(name==='map'){
    if(from==='today' && hoy.origen==='map' && !place){
      const boton=byId('matches').querySelector('.openToday')
      if(boton){
        const nuevo=hoy.enMapa()
        boton.replaceWith(nuevo)
        nuevo.focus({preventScroll:true})
      }
      big.redrawSoon()
    }else if(from==='album' && album.parent==='map' && !place){
      // Conservar la búsqueda, la posición y la escala al volver del álbum.
      byId('matches').querySelector('.openAlbum')?.focus({preventScroll:true})
      big.redrawSoon()
    }else big.open(place==='activities' || !!place?.activity,place?.activity)
    // La preferencia guardada se atiende aquí si el arranque la aplazó.
    orthoOpened=true
    if(!atlas.aerial && prefs.aerial && webView(atlas))openWebView(atlas,false)
    else aerialTerrain()
  }
  else if(name!=='dataPage')sim.taxiRank=null
  if(name==='dataPage')dataPanel()
  if(!name){
    hud.update(0,true);dirty=true
    if(focusNav() && opener?.isConnected)opener.focus({preventScroll:true})
    opener=null
  }else{
    // Empezar a leer por el título, salvo que el panel ya haya elegido.
    const root=byId(name)
    if(name==='map' && !root.contains(document.activeElement) && searchOnOpen())big.focusSearch()
    if(!root.contains(document.activeElement))(root.querySelector('h1,header h2')||root).focus({preventScroll:true})
  }
  lastTime=0
  pace.reset()
}

// Keep the screen on while the game runs: a bus ride or a gamepad give the
// browser no touches or keys to count as activity. Paused, it may sleep.
let screenLock=null,lockAsked=false
async function keepAwake(){
  const wanted=!!sim && !busy && !panel && !document.hidden
  if(!wanted){
    const lock=screenLock
    screenLock=null
    lock?.release().catch(()=>{})
    return
  }
  if(screenLock || lockAsked || !navigator.wakeLock)return
  lockAsked=true
  try{
    const lock=await navigator.wakeLock.request('screen')
    lock.addEventListener('release',()=>{if(screenLock===lock)screenLock=null})
    screenLock=lock
  }catch{}
  lockAsked=false
  // The situation may have changed while the browser answered.
  if(screenLock && (busy || panel || document.hidden))keepAwake()
}
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{
    // Safari on the iPhone has no full screen for pages, only for home-screen apps.
    const phone=/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone
    hud.note(phone?'En iPhone: Compartir → Añadir a pantalla de inicio para jugar a pantalla completa':'Pantalla completa no disponible en este navegador',phone?5200:undefined)
  }
}
function setSound(enable){
  prefs.sound=enable;save()
  sound.mute(!enable)
  hud.audio(enable)
  byId('sound').checked=enable
}
// Several things to do at a stop: list them. Returns false when the
// interaction key should act at once.
function offerChoices(keep,direct=false){
  const list=stopChoices(sim)
  // An on-screen button at a stop already names what it does.
  if(!list.length || direct && list[0].id==='board')return false
  write(byId('choicesTitle'),choiceTitle(sim))
  byId('choiceList').replaceChildren(...list.map(({id,key,label})=>{
    const button=document.createElement('button'),mark=document.createElement('kbd'),text=document.createElement('span')
    mark.textContent=key;text.textContent=label
    button.append(mark,text)
    button.dataset.key=key
    button.onclick=()=>{
      if(id==='line'){
        sim.switchLine();changed=true
        if(!offerChoices('B'))show('')
        return
      }
      show('')
      if(id==='drive')sim.serviceAction()
      else if(id==='recover')sim.recover()
      else if(id==='assist')sim.switchAssist()
      else if(id==='scooter')sim.toggleScooter()
      else if(id==='bike')takeBike(sim)
      else if(id==='map')show('map')
      else if(sim.interact()==='taxi')show('map')
      changed=true;hud.update(0,true)
    }
    return button
  }))
  hud.labels()
  if(panel!=='choices')show('choices')
  const items=[...byId('choiceList').children]
  ;(items.find(b=>b.dataset.key===keep)||items[0]).focus()
  return true
}
function action(name,direct=false){
  if(!sim || busy) return
  pace.wake()
  if(name?.penalty){
    if(name.cancel)cancelPenalty(sim.penalties,name.penalty==='all'?null:name.penalty)
    else if(!panel)penaltyPress(sim,name.penalty,name.pressed)
    hud.update(0)
    return
  }
  if(!panel && sim.penalties?.phase==='finished' && name==='view' && input.padMode)name='photo'
  if(!panel && sim.pesca && accionPesca(sim,name)){hud.update(0,true);return}
  if(!panel && sim.cabalgata && accionReyes(sim,name)){hud.update(0,true);return}
  if(!panel && sim.uvas && accionUvas(sim,name)){hud.update(0,true);return}
  if(!panel && sim.damas && accionDamas(sim,name)){hud.update(0);return}
  if(!panel && (weigh(sim.weighing,name)||conduct(sim,name)||playPiano(sim,name)||playGuitar(sim,name)||playBars(sim,name))){hud.update(0);return}
  if(!panel && (name==='scooter' && walkAshore(sim) || (sim.agility || sim.weighing) && name==='parkWalk' && followPark(sim))){
    changed=true
    hud.update(0,true)
    return
  }
  if(!panel && name==='birdWalk' && followMusic(sim)){changed=true;hud.update(0,true);return}
  if(panel==='air'){
    // La cruceta baja al punto que se mira: a pie a la izquierda y en coche a la derecha.
    const button={enter:'Shot',jump:'Exit',reset:'Reset',view:'Top',horn:'Hour',scooter:'Orbit',service:'Foot',assist:'Car'}[name]
    if(button){byId('air'+button).click();return}
  }
  switch(name){
    case 'resume':show('');break
    case 'back':show(previousPanel);break
    case 'pause':
      if(panel==='dataPage')show(previousPanel)
      else if(panel==='album')album.back()
      else if(panel==='today')hoy.volver()
      else if(panel==='tutorial')show(tutorial.replay?'pause':'')
      else show(!panel || panel==='credits'?'pause':'')
      break
    case 'today':show('today');break
    case 'cronica':if(cronica.disponible)show('album','cronica');break
    case 'album':if(sim.city.encuentros?.length)show('album');break
    case 'tutorial':show('tutorial');break
    case 'map':show(panel==='map'?'':'map');break
    case 'activities':show('map','activities');break
    case 'info':show('pause');break
    case 'data':show('dataPage');break
    case 'credits':show('credits');break
    case 'garage':show('garage');break
    case 'air':
      if(panel==='air')show('')
      else if(panel!=='dataPage')show('air',panel==='map'&&!sim.taxiRank?big.selected:null)
      break
    case 'sound':setSound(!sound.enabled);break
    case 'fullscreen':fullscreen();break
    case 'reset':
      if(!panel && sim.cometa){
        soltarCometa(sim)
        hud.update(0,true)
        break
      }
      if(!panel && sim.penalties){
        startPenalties(sim)
        hud.update(0,true)
        break
      }
      if(!panel && sim.rayuela){
        startRayuela(sim,sim.rayuela.board)
        hud.update(0,true)
        break
      }
      if(!panel && sim.skate){
        startSkate(sim,sim.skate.rink)
        hud.update(0,true)
        break
      }
      if(!panel && sim.voyage){
        setSail(sim,sim.voyage.from)
        hud.update(0,true)
        break
      }
      if(!panel && sim.agility){
        startCourse(sim,sim.agility.course)
        hud.update(0,true)
        break
      }
      // At speed a single press could be a slip: ask for a second one.
      if(!panel && sim.drive && Math.abs(sim.car.speed)>4 && performance.now()-resetAsked>2600){
        resetAsked=performance.now()
        hud.note(sim.car.bus?'Pulsa de nuevo para volver a la última parada':'Pulsa de nuevo para recolocar el vehículo',2600)
        break
      }
      resetAsked=0
      show('');sim.recover();changed=true;break
    case 'photo':
      if(!panel && sim.penalties?.phase==='finished')savePenaltyPhoto()
      else takingPhoto=dirty=true
      break
    default:
      if(panel)return
      if(sim.roomState?.practica){
        if(sim.room.juego.elegir?.(sim.roomState.practica,name,sim))return
        if(!['jump','enter','view','time','hud'].includes(name))return
      }
      if((sim.penalties || sim.damas || sim.cometa) && !['enter','view','time','hud'].includes(name))return
      if(name==='enter'){
        if(diaria.activa && diaria.accion){
          if(diaria.paso.tipo==='elegir')show('today')
          else if(diaria.paso.tipo==='foto')action('photo')
          else diaria.resolver(diaria.paso.tipo)
          break
        }
        if(offerChoices('',direct))break
        const llegada=cronica.fin && sim.voyage?.cronica
        if(sim.interact()==='taxi')show('map')
        else if(sim.reading)show('')
        else if(llegada && !sim.voyage)show('album','cronica')
        changed=true;hud.update(0,true)
      }
      // In the player's own car the pad's left and right arrows have no
      // service to call, so they work the indicators.
      if(input.padMode && sim.drive && !sim.car.bus && !sim.car.work && !sim.training && (name==='assist' || name==='service'))
        name=name==='service'?'leftSignal':'rightSignal'
      if(name==='assist'){sim.switchAssist();changed=true;hud.update(0,true)}
      if(name==='service'){sim.serviceAction();changed=true;hud.update(0,true)}
      if(name==='scooter'){sim.toggleScooter();changed=true;hud.update(0,true)}
      if(name==='bike'){takeBike(sim);changed=true;hud.update(0,true)}
      if(name==='leftSignal')sim.indicate(-1)
      if(name==='rightSignal')sim.indicate(1)
      if(name==='hazards')sim.indicate(0)
      if(name==='jump')sim.jump()
      if(name==='view')sim.changeCamera()
      if((name==='talk' || name==='horn') && cronica.invitacion){
        cronica.vista=sim.neighbours.message
        show('album','cronica')
        break
      }
      if(name==='talk')sim.neighbours.greet(sim,true)
      if(name==='horn' && !sim.weighing && !sim.voyage && !sim.skate && !sim.rayuela){
        if(!sim.drive && !sim.rider && sim.neighbours.greet(sim,true))break
        if(sim.rider)sim.traffic?.riders.bell(sim.player,sim.car)
        if(sim.drive||sim.rider)sound.effect(sim.rider && !sim.kart?'bell':'horn')
        else if(sim.switchLine()){changed=true;hud.update(0,true)}
      }
      if(name==='lights' && !sim.voyage && !sim.skate && !sim.rayuela){
        const vehicle=sim.rider||sim.car
        vehicle.lights=!vehicle.lights
        hud.note(sim.rider && !sim.kart?((sim.bike?'Luz de la bici':'Luz del patinete')+(vehicle.lights?' encendida':' apagada')):(vehicle.lights?'Faros encendidos':'Faros apagados'))
        hud.update(0,true)
      }
      if(name==='hud')hud.toggle()
      if(name==='time') {
        sim.hour=[7.55,13.4,17+10/60,19.65,22.25].find(h=>h>sim.hour+.05)??7.55
        prefs.hour=sim.hour;save()
        hud.note(formatTime(sim.hour),1200)
      }
  }
}

function showFinish(color){
  for(const [i,button] of [...byId('finishes').children].entries()){
    button.classList.toggle('active',i===color)
    button.setAttribute('aria-pressed',String(i===color))
  }
}
function settings(){
  byId('toPrefs').onclick=()=>{
    byId('prefsHeading').scrollIntoView({block:'start'})
    byId('quality').focus({preventScroll:true})
  }
  input.stickDrive=prefs.stickDrive
  input.vibration=prefs.vibration
  byId('calm').checked=steady()
  byId('calm').onchange=e=>{prefs.calm=sim.calm=e.target.checked;save()}
  hud.audio(prefs.sound)
  for(const key of ['cycle','traffic','sound','busVoice','gpsVoice','parkTones','stickDrive','vibration']){
    const el=byId(key)
    el.checked=prefs[key]
    el.onchange=()=>{
      prefs[key]=el.checked
      if(key==='sound')setSound(el.checked)
      else if(key==='cycle')sim.cycle=el.checked
      else if(key==='busVoice'||key==='gpsVoice')sound.voice[key]=el.checked
      else if(key==='parkTones')sim.parkTones=el.checked
      else if(key==='stickDrive')input.stickDrive=el.checked
      else if(key==='vibration')input.vibration=el.checked
      else {
        if(sim.passenger && !sim.passenger.train)sim.recover()
        sim.traffic.enabled=el.checked;sim.traffic.reset(sim.player,sim.car,sim.rider)
      }
      save();dirty=true
    }
  }
  byId('hour').oninput=e=>{
    prefs.hour=sim.hour=Number(e.target.value)
    showHour()
    save();dirty=true
  }
  byId('quality').value=quality()
  qualityNote()
  byId('quality').onchange=e=>{
    const old=prefs.quality,temporary=temporaryStable
    temporaryStable=false
    prefs.quality=e.target.value
    autoQuality=newQuality()
    if(applyQuality(old)){
      save()
      updateAtlas()
    }else{
      prefs.quality=old
      if(!temporaryStable){
        temporaryStable=temporary
        autoQuality=newQuality()
        e.target.value=quality()
      }
    }
    qualityNote()
  }
  byId('pacing').value=prefs.pacing
  byId('pacing').onchange=e=>{
    prefs.pacing=e.target.value
    pace.reset()
    autoQuality.reset()
    save()
  }
  const swatches=byId('finishes')
  for(const [i,[name,rgb]] of finishes.entries()){
    const btn=document.createElement('button')
    btn.title=name;btn.setAttribute('aria-label',name)
    btn.style.backgroundColor='#'+rgb.toString(16).padStart(6,'0')
    btn.onclick=()=>{
      prefs.color=sim.car.color=i
      showFinish(i)
      save();dirty=true
    }
    swatches.append(btn)
  }
  showFinish(prefs.color)
  window.addEventListener('resize',()=>{if(playable && !busy)applyQuality();else resize()})
  byId('diagnostic').ontoggle=()=>{
    if(byId('diagnostic').open)previewReport()
    else byId('reportText').value=''
  }
  byId('copyReport').onclick=copyReport
  byId('downloadReport').onclick=()=>downloadReport(byId('reportText').value)
  // A pad that runs out of battery mid-drive must not leave the car rolling.
  window.addEventListener('gamepaddisconnected',()=>{
    if(input.padMode && sim && !busy && !panel){show('pause');hud.device('keys');input.padMode=false}
  })
  // Un proceso puede desaparecer sin pagehide. Aprovechar el reloj de
  // un segundo ya existente. El diagnóstico mantiene su cadencia anterior.
  // Los traslados marcan los viajes y el cambio de plano, que se guardan
  // en la siguiente llamada aunque el coche esté parado.
  const checkpoint=new CheckpointClock(()=>keepGame())
  setInterval(()=>{
    revisarDia()
    const active=!busy && !document.hidden && !leaving
    const moving=active && !panel && sim?.drive && Math.abs(sim.car.speed)>.5
    checkpoint.tick(moving,pace.limit,sim?.distanceDriven,sim?.traslados)
    if(!active)return
    // getError puede esperar a que termine todo el dibujo pendiente.
    // Consultar errores diferidos solo con la vista en pausa y ya preparada.
    const resting=panel==='pause' && !takingPhoto && !dirty && !world?.pending && !replacing
    const issue=resting && renderer?.checkUploads?.()
    if(issue==='memoria')return fail(new MemoryError('Memoria gráfica insuficiente.'))
    if(issue==='error' || checkpoint.seconds%(moving?4:12)===0)
      diagnostics.save(issue==='error'?'error WebGL':undefined)
  },1000)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      keepGame()
      // El fondo del minimapa se rehace en el primer repintado al volver.
      atlas?.releaseMini()
      // Si sigue viva la pestaña, la última vista estará lista al volver.
      if(!busy && !broken && !recovery.paused && world && !renderer.gl?.isContextLost())
        world.releaseInactive(sim.room)
      if(recovery.paused)pauseOnReturn=true
    }else{
      revisarDia()
      recovery.continue()
    }
    if(document.hidden && !panel)show('pause')
    keepAwake()
    pace.reset();lastTime=0
  })
  window.addEventListener('blur',()=>{
    if(recovery.paused)pauseOnReturn=true
    // Un panel del sistema puede quitar el foco antes de ocultar la web.
    // Al volver a guardar sin cambios, keepGame evita otra escritura.
    if(!busy && !panel && !document.hidden && !leaving){
      keepGame()
      diagnostics.save('pérdida de foco')
    }
    if(!panel && sim && (sim.penalties || sim.roomState?.practica || Math.abs(sim.player.speed)>.5 || sim.voyage && !sim.voyage.finish ||
      sim.roomState?.piano && sim.roomState.mode==='listen' || sim.roomState?.conductor && sim.roomState.mode==='play'))show('pause')
  })
}

// La fecha del mapa llega como AAAA-MM-DD. Leerla como día, sin zona horaria.
const dateText=date=>{
  const day=new Date(date+'T12:00:00')
  return isNaN(day)?date:day.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})
}
const countText=n=>n.toLocaleString('es-ES')
function dataPanel() {
  const {map,net}=sim.city, local=map.source==='local'
  write(byId('dataTitle'),local?'Plano aproximado de Almería':'OpenStreetMap'+(map.date?' · '+dateText(map.date):''))
  write(byId('dataStatus'),mapNotice || countText(net.streets.length)+' nombres de vía · '+
    countText(net.edges.length)+' tramos · '+countText(sim.city.buildings.length)+' edificios'+
    (local?' generados. Descarga la cartografía para consultar más calles.':'.'))
  const get=byId('getData')
  write(get,controller?(controller.file?'Cancelar lectura':'Cancelar descarga'):pending?'Activar calles guardadas':local?'Descargar calles reales':'Actualizar mapa')
  byId('importData').disabled=!!controller?.file
  byId('localData').disabled=!!controller
  byId('restoreData').disabled=!!controller
  byId('restoreData').hidden=!originalMap || map===originalMap || local && pending===originalMap
  byId('getHeights').hidden=!!map.heights
  byId('getHeights').disabled=!!controller
  byId('getAerial').disabled=!!controller
  write(byId('getAerial'),atlas.aerial?(atlas.showAerial?'Ver callejero':'Ver vista aérea'):webView(atlas)?'Ver vista aérea':'Descargar vista aérea')
  byId('mdtCredit').hidden=!map.heights?.mdt
  byId('terrainCredit').hidden=!map.heights
  byId('localData').hidden=byId('exportData').hidden=local
  byId('exportGame').hidden=byId('packNote').hidden=local || !globalThis.CompressionStream
  byId('available').hidden=!pending || pending===originalMap && !local
  write(byId('available'),local?'Calles reales listas · Activar':'Mapa nuevo listo · Activar')
  if(local){
    const loading=controller?.streets
    const message=pending?'Callejero listo':loading?'Descargando calles…':'Plano aproximado'
    write(byId('source'),message)
    write(byId('credit').querySelector('button'),pending?'Plano aproximado · Cartografía':loading?
      'Plano aproximado · Descargando calles…':'Plano aproximado · Cartografía')
  }
}
function reading(value,file){
  let brief
  if(file){
    const mb=(file.bytes/1048576).toFixed(1).replace('.',',')+' MB'
    brief=file.done?'Leyendo calles…':mb
    mapNotice=file.done?'Leyendo el archivo de '+file.source+' · '+mb:
      'Descargando calles de '+file.source+' · '+mb+'. Puedes volver al juego mientras termina.'
  }else if(value<0){
    brief='OSM France…'
    mapNotice='Intentando la descarga alternativa de OpenStreetMap France (unos 28 MB)…'
  }else{
    brief=Math.round(100*value)+' %'
    mapNotice='Extrayendo la zona urbana de Almería… '+brief
  }
  write(byId('dataStatus'),mapNotice)
  if(controller?.streets && sim.city.map.source==='local'){
    write(byId('credit').querySelector('button'),'Plano aproximado · '+brief)
    write(byId('source'),'Calles · '+brief)
  }
}
async function activate(data){
  if(!data || busy)return false
  // Dejar al día la partida del plano que se abandona.
  try{keepGame()}catch{}
  busy=true
  input.clear();sound.togglePause(true)
  loading(41,'Trazando las calles de Almería…')
  await step();await step()
  try {
    const prior=sim.city.map
    await chooseCity(data)
    pending=data.source==='local'?(prior.source!=='local'?prior:pending):null
    if(data.source==='local')saveSetting(activeKey,prior===originalMap?'local':'local-custom')
    else rememberMap(sim.city.map)
    mapNotice=''
    busy=false;show('');dataPanel()
    draw(.016,180)
    hud.note(data.source==='local'?'Plano aproximado':'OpenStreetMap · '+countText(sim.city.net.streets.length)+' nombres de vía')
    return true
  }catch(error){
    console.error(error)
    mapNotice='No se ha podido abrir este mapa. Prueba otro archivo de la ciudad.'
    busy=false;show('dataPage')
    return false
  }finally{
    if(broken)busy=true
    else byId('loading').hidden=true
    lastTime=0
  }
}
async function requestCity(automatic=false){
  if(controller){controller.abort();return}
  if(pending)return activate(pending)
  const ctl=controller=new AbortController()
  ctl.streets=true
  const timer=setTimeout(()=>ctl.abort('timeout'),210000)
  mapNotice='Descargando la zona urbana de OpenStreetMap… Puedes volver al juego mientras termina.'
  dataPanel()
  try{
    const data=await downloadCity({signal:ctl.signal,progress:reading,parser:parseCity})
    if(ctl.signal.aborted || ctl!==controller)return
    if(panel==='dataPage' || (!changed && !panel))await activate(data)
    else {
      pending=data
      mapNotice='La cartografía ya está disponible. Actívala para cambiar de plano.'
      storeCity(data)
    }
  }catch(err){
    if(ctl!==controller)return
    mapNotice=ctl.signal.aborted && ctl.signal.reason!=='timeout'?'Descarga cancelada.':
      'No se ha podido completar la descarga. Prueba el enlace al archivo PBF de abajo y pulsa «Importar archivo».'
    if(automatic && !panel && !sim.room && sim.city.map.source==='local' && !changed)
      hud.note('Plano aproximado · M para ver la cartografía',3200)
  }finally{
    clearTimeout(timer)
    if(ctl===controller){controller=null;dataPanel()}
  }
}
async function requestHeights(file){
  if(controller)return
  const ctl=controller=new AbortController()
  ctl.file=!!file
  const timer=setTimeout(()=>ctl.abort(),60000)
  mapNotice='Preparando las alturas de la sierra y la vega…'
  dataPanel()
  try{
    const terrain=file?await decodeHeights(await file.arrayBuffer()):await fetchHeights(ctl.signal)
    if(ctl.signal.aborted || ctl!==controller)return
    await storeTerrain(terrain)
    if(ctl.signal.aborted || ctl!==controller)return
    if(await activate({...sim.city.map,heights:terrain}))hud.note('Relieve de Mapzen activado')
  }catch(e){
    if(ctl===controller)mapNotice=file
      ?'No se ha podido importar el relieve. '+(/N36W003/.test(e?.message)?e.message:'El archivo está dañado o incompleto.')+' Se mantiene el actual.'
      :'No se ha podido descargar el relieve. Se mantiene el actual. También se puede importar N36W003.hgt.gz.'
  }finally{
    clearTimeout(timer)
    if(ctl===controller){controller=null;dataPanel()}
  }
}
// The four IGN images are not needed for walking and driving. Fetch
// them once on demand. A saved copy always includes the original tiles.
function webView(plan){
  return !!globalThis.ALMERIA_AERIAL_URL && plan.city.map===originalMap
}
async function withAerial(map){
  if(map===originalMap && globalThis.ALMERIA_AERIAL_URL && !map.aerial){
    tilesRequest??=webAerial().catch(error=>{tilesRequest=null;throw error})
    map.aerial=await tilesRequest
  }
  return map
}
async function openWebView(plan,toggle){
  byId('aerialToggle').disabled=byId('getAerial').disabled=true
  try{
    plan.loadingOrtho??=withAerial(plan.city.map).then(map=>decodeAerial(map.aerial))
    const images=await plan.loadingOrtho
    if(plan!==atlas)return
    if(!plan.aerial){
      aerialTiles=plan.city.map.aerial
      plan.aerial=aerialImages=images
      plan.showAerial=!!prefs.aerial
    }
    if(toggle)toggleAerial()
    else aerialUI()
  }catch{
    if(plan===atlas){
      const msg='No se ha podido abrir la vista aérea. Puedes volver a intentarlo.'
      if(panel==='dataPage'){mapNotice=msg;dataPanel()}
      else if(panel==='air')air.note(msg)
      else hud.note(msg)
    }
  }finally{
    // No retener las fotos decodificadas con la promesa ya resuelta.
    plan.loadingOrtho=null
    byId('aerialToggle').disabled=false
    byId('getAerial').disabled=!!controller
  }
}
// Las fotos decodificadas solo hacen falta para pintar el mapa y para
// pasar el mosaico al motor. Fuera de ahí bastan las cadenas, que ya
// están en memoria: volver a abrirlas no necesita la red.
function dropAerial(){
  if(panel!=='map' && aerialImages?.length && !decoding && !world?.horizon.loading)aerialImages.length=0
}
function loadAerial(){
  const images=aerialImages
  decoding??=decodeAerial(aerialTiles).then(list=>{
    if(aerialImages===images && !images.length)images.push(...list)
  },()=>{
    if(aerialImages!==images)return
    aerialImages=null
    if(atlas.aerial===images){
      atlas.aerial=null
      mapNotice='La ortofoto guardada no se puede abrir. Puedes volver a descargarla.'
    }
  }).finally(()=>{
    decoding=null
    aerialUI()
    dropAerial()
  })
}
function aerialTerrain(){
  const plan=atlas,images=plan.aerial
  if(!images)return
  const terrain=!recovery.paused && plan.city.survey && images!==world.horizon.images && orthoDue()
  if(!images.length){
    if(images===aerialImages && (terrain || panel==='map' && plan.showAerial))loadAerial()
  }else if(terrain){
    world.horizon.setMosaic(images,pause,()=>atlas===plan && plan.aerial===images)
      // Con la ortofoto ya en el terreno, recuperarla tras un corte.
      .then(ready=>{if(ready)dirty=orthoOpened=true})
      // El callejero conserva las fotos aunque falle la lectura del lienzo.
      .catch(error=>console.warn(error))
      .finally(dropAerial)
  }
}
function aerialUI(){
  aerialTerrain()
  const active=!!(atlas.aerial && atlas.showAerial)
  byId('aerialToggle').hidden=!atlas.aerial && !webView(atlas)
  byId('aerialToggle').setAttribute('aria-pressed',String(active))
  byId('aerialCredit').hidden=!active
  if(panel==='map')big.redraw()
  if(panel==='dataPage')dataPanel()
}
function toggleAerial() {
  if(!atlas.aerial)return
  orthoOpened=true
  prefs.aerial=atlas.showAerial=!atlas.showAerial
  save();aerialUI()
  if(panel==='dataPage')show('map')
}
async function requestAerial(){
  if(controller)return
  if(atlas.aerial)return toggleAerial()
  if(webView(atlas))return openWebView(atlas,true)
  const plan=atlas,ctl=controller=new AbortController()
  const timer=setTimeout(()=>ctl.abort('timeout'),120000)
  mapNotice='Descargando la vista aérea de Almería…'
  dataPanel()
  try{
    const tiles=await fetchAerial(ctl.signal,fetch,n=>{
      if(ctl===controller){mapNotice='Vista aérea del IGN · '+n+' de 4 imágenes';dataPanel()}
    })
    if(ctl.signal.aborted || ctl!==controller || atlas!==plan)return
    const images=await decodeAerial(tiles)
    if(ctl.signal.aborted || ctl!==controller || atlas!==plan)return
    aerialTiles=plan.city.map.aerial=tiles
    aerialImages=plan.aerial=images
    if(plan.city.map.source!=='local')rememberMap(plan.city.map)
    mapNotice=''
    toggleAerial()
    if(!panel)hud.note('Vista aérea disponible en el mapa')
  }catch{
    if(ctl===controller)mapNotice=ctl.signal.reason==='timeout' || !ctl.signal.aborted
      ? 'El IGN no ha enviado la ortofoto completa. El callejero sigue disponible.'
      : 'Descarga cancelada.'
  }finally{
    clearTimeout(timer)
    if(ctl===controller){controller=null;dataPanel()}
  }
}
function setupData(){
  byId('getData').onclick=()=>requestCity()
  byId('getHeights').onclick=()=>requestHeights(null)
  byId('getAerial').onclick=requestAerial
  byId('aerialToggle').onclick=requestAerial
  byId('available').onclick=()=>activate(pending)
  byId('restoreData').onclick=()=>{controller?.abort();activate(originalMap)}
  byId('localData').onclick=()=>{controller?.abort();activate(fallbackMap())}
  byId('importData').onclick=()=>byId('fileData').click()
  const openFile=async f=>{
    if(!f || busy)return
    controller?.abort()
    controller=null
    let ctl
    try {
      if(f.size>165*1048576)throw new Error('El archivo supera los 165 MB.')
      if(/\.hgt(\.gz)?$/i.test(f.name)){
        if(!/N36W003/i.test(f.name))throw new Error('Usa el mosaico N36W003.')
        return await requestHeights(f)
      }
      ctl=controller=new AbortController()
      ctl.file=ctl.streets=true
      mapNotice='Leyendo la cartografía…';dataPanel()
      const map=await parseCity(f,{progress:reading,signal:ctl.signal})
      if(ctl.signal.aborted || ctl!==controller)return
      if(panel==='dataPage')await activate(map)
      else {
        // Se ha vuelto al juego mientras se leía: que elija cuándo cambiar.
        pending=map
        mapNotice='El mapa importado está listo. Actívalo para cambiar de plano.'
      }
    } catch(err){
      if(!ctl || ctl===controller)
        mapNotice=ctl?.signal.aborted?'Lectura cancelada.':'No se ha podido importar. '+readingError(err)
    } finally {
      if(ctl===controller)controller=null
      if(!controller)dataPanel()
    }
  }
  byId('fileData').onchange=e=>{openFile(e.target.files?.[0]);e.target.value=''}
  window.addEventListener('dragover',e=>e.preventDefault())
  window.addEventListener('drop',e=>{
    e.preventDefault()
    if(busy || !e.dataTransfer.files.length)return
    show('dataPage')
    openFile(e.dataTransfer.files[0])
  })
  byId('exportData').onclick=async()=>{
    try{
      const data=await withAerial(sim.city.map)
      saveDownload(new Blob([JSON.stringify(data)],{type:'application/json'}),'almeria-osm.json')
    }catch{mapNotice='No se ha podido descargar la vista aérea del mapa.';dataPanel()}
  }
  byId('exportGame').onclick=async()=>{
    const btn=byId('exportGame')
    btn.disabled=true
    write(btn,'Preparando archivo…')
    try {
      await step()
      const html=await portableGame(await withAerial(sim.city.map))
      saveDownload(html,'Almeria-con-mapa.html')
      mapNotice='Se ha preparado la copia del juego con el mapa activo.'
    }catch(error){
      mapNotice='No se ha podido crear el HTML. Puedes usar «Guardar mapa» e importarlo de nuevo.'
    }finally{
      btn.disabled=false;write(btn,'Guardar juego con mapa');dataPanel()
    }
  }
  dataPanel()
}

// Encuadre apaisado del marcador incluso si se juega con el móvil en
// vertical. La foto sale del propio motor, sin la interfaz superpuesta.
function savePenaltyPhoto(){
  const s=sim.penalties
  const w=canvas.width,h=canvas.height
  try{
    const width=software?1600:1920
    resizeCanvas(canvas,width,width*9/16)
    try{renderer.resize(canvas.width,canvas.height)}
    catch(error){
      if(!(error instanceof TargetError))throw error
      diagnostics.save('reserva de imagen fallida',null,error)
      return hud.penalties.photoResult(null)
    }
    draw(0,Infinity)
    const name='Almería-Penaltis-'+s.points+'-de-5.jpg'
    canvas.toBlob(blob=>{
      if(blob)saveDownload(blob,name)
      if(sim.penalties===s)hud.penalties.photoResult(blob)
    },'image/jpeg',.965)
  }finally{
    if(!renderer.gl?.isContextLost()){
      resizeCanvas(canvas,w,h)
      applyQuality()
    }
    dirty=true
  }
}

function draw(dt,budget,preview=null,loadingSince=null) {
  const camera=preview||sim.viewpoint(dt,renderer.width/renderer.height,innerHeight)
  // Al guardar con K, terminar las fachadas igual que en una foto aérea.
  if(takingPhoto)budget=Infinity
  else if(renderer.cityBudget)budget=renderer.cityBudget(camera,budget)
  // Una foto sale con las seis caras del reflejo y los espejos del instante.
  if(budget===Infinity)renderer.lastProbe=renderer.mirrorKept=null
  const items=world.visible(camera,budget,false,sim.room)
  // Hay cámara en primera persona también a pie, en bici y en patinete.
  // Solo la cabina del vehículo utiliza las imágenes de sus retrovisores.
  const cabin=!!(sim.drive && camera.inside)
  const hora=preview || camera.uvas || camera.cabalgata?camera.hour:sim.hour
  if(cabin && (dirty || Math.abs(dashboardTime-sim.time)>(Math.abs(sim.car.speed)>.05?.084:.5))){
    renderer.setNavigation(atlas.dashboard(sim,software))
    dashboardTime=sim.time
  }
  // Las calles se reservan al cortejo. El tráfico y el jugador siguen
  // en su sitio al terminar la visita.
  // El motor por software no dibuja sombras proyectadas.
  people.sombra=renderer.shadowArea?.(camera,hora)
  // Las matrices de las piezas móviles salen de la reserva del fotograma.
  // El cursor vuelve a cero solo aquí: la lista anterior ya se dibujó
  // entera y la de ahora sirve a todas las cámaras de este dibujo.
  abrirMatrices()
  try{
    if(camera.cabalgata){
      dibujarCarrozas(world,items,camera.cabalgata)
      publicoReyes(people,items,sim.city,camera)
    }else{
      if(world.carrozas)world.carrozas.dispose()
      if(sim.exterior && !preview){
        huellas.draw(items,sim.huellas)
        if(sim.humo?.n)items.push({humo:sim.humo,blend:true})
      }
      if(sim.exterior || preview)car.draw(items,sim.car,cabin,sim.drive&&camera.hideActor,sim.transfer)
      const context=preview?air.context():null
      if(!preview || context.near || camera.voyage)people.drawPlayer(items,sim,camera,!preview && diaria.reparto)
      if(preview && !context.near)people.drawSports(items,context.sports,camera,sim.time)
      trafficView.draw(items,context?.traffic??sim.traffic,context?.player??sim.player,sim.time,camera)
    }
  }finally{
    cerrarMatrices()
  }
  if(!preview)hud.encounter(cronica)
  if(loadingSince!==null && software){
    dirty=false
    return prepare(renderer.firstFrame(items,camera,sim.car,sim.time,hora,cabin),loadingSince)
  }
  renderer.render(items,camera,sim.car,sim.time,hora,cabin)
  dirty=false
  if(takingPhoto){
    takingPhoto=false
    const confirmar=diaria.fotografiar(camera,renderer.width/renderer.height)
    const aviso=diaria.avisoFoto
    const name='Almería-'+formatTime(sim.hour).replace(':','-')+'.jpg'
    canvas.toBlob(blob=>{
      if(blob){
        saveDownload(blob,name)
        confirmar?.()
      }
      hud.note(blob?aviso||'Foto guardada':'No se pudo guardar la foto')
    },'image/jpeg',.965)
  }
}
function drawAir(dt,pad){
  const view=air.frame(dt,pad,renderer.width/renderer.height)
  const same=air.last && ['hour','fov','yaw'].every(k=>air.last[k]===view[k]) &&
    view.eye.every((v,i)=>Math.abs(v-air.last.eye[i])<.001) &&
    view.target.every((v,i)=>Math.abs(v-air.last.target[i])<.001)
  if(!air.shutter){
    if(!same || dirty || world.pending){
      draw(dt,dt<.023?7:4,view)
      air.last=view
    }
    return
  }
  // Take a fresh shot using the current framing, including on machines
  // where the live preview has reduced its pixel budget to keep moving.
  air.shutter=false
  const factor=Math.max(1,Math.min(3840/Math.max(canvas.width,canvas.height),
    Math.sqrt((software?1440000:3686400)/(canvas.width*canvas.height))))
  let enlarged=false
  if(factor>1.01){
    resizeCanvas(canvas,Math.round(canvas.width*factor),Math.round(canvas.height*factor))
    try{
      renderer.resize(canvas.width,canvas.height)
      enlarged=true
    }catch(error){
      if(!(error instanceof TargetError) || renderer.gl.isContextLost())throw error
      diagnostics.save('reserva de imagen fallida',null,error)
      // Conservar la foto y el encuadre usando la resolución de pantalla.
      applyQuality()
      if(broken || renderer.gl.isContextLost())return
    }
  }
  const titulo=air.selected?.panorama?air.selected.description:air.selected?.name
  const name='Almería · '+(titulo||'Vista aérea').replace(/[/\\:*?"<>|]/g,'-')+' · '+formatTime(view.hour).replace(':','-')+'.jpg'
  try{
    draw(dt,Infinity,view)
    canvas.toBlob(blob=>{
      if(blob)saveDownload(blob,name)
      if(panel==='air')air.note(!blob?'No se pudo guardar la foto':
        !enlarged && factor>1.01?'Foto guardada al tamaño de pantalla':'Foto guardada')
    },'image/jpeg',.965)
  }finally{
    if(enlarged)applyQuality()
    dirty=true
  }
}

// Con un panel abierto y nada que dibujar, el bucle solo servía para leer
// el mando 60 veces por segundo. Sin mando basta un ritmo lento: el teclado
// y la pantalla llegan por eventos, y `show` despierta el bucle al cerrar.
const PANEL_REST=120
let resting=0
function nextFrame(){
  const still=panel && panel!=='air' && panel!=='garage' && !takingPhoto && !dirty && !world?.pending &&
    !busy && !recovery.paused && !input.withPad && !document.hidden
  if(!still){requestAnimationFrame(frame);return}
  resting=setTimeout(()=>{resting=0;requestAnimationFrame(frame)},PANEL_REST)
}
function wakeFrame(){
  if(!resting)return
  clearTimeout(resting)
  resting=0
  requestAnimationFrame(frame)
}
function frame(now) {
  try {
    if(recovery.paused && !document.hidden)input.sample()
    if(!busy && !document.hidden) {
      const keys=input.sample()
      if(!panel && !pace.due(now,prefs.pacing,world.pending || inMotion(sim,keys))){
        requestAnimationFrame(frame)
        return
      }
      // Use all elapsed time since the last simulation step, including
      // display refreshes skipped by the limiter.
      const interval=lastTime?Math.max(.001,(now-lastTime)/1000):0
      const dt=interval||1/60
      // Solo cronometrar el trabajo mientras quede detalle por recuperar.
      // Redimensionar antes de dibujar evita presentar un lienzo vacío.
      const measure=!panel && adaptive(dt)
      renderer.reduced=measure
      if(broken)return
      lastTime=now
      if(!panel) {
        const start=measure?performance.now():0
        if(keys.forward || keys.right || keys.turn)changed=true
        const elapsed=Math.min(dt,.1)
        sim.update(elapsed,keys)
        diaria.actualizar()
        if(cronica.activa)cronica.actualizar()
        sound.update(sim,keys)
        hud.update(elapsed)
        draw(elapsed,dt<.023?5:3)
        if(interval)diagnostics.stats.frame(interval,renderer)
        frameWork=measure?(performance.now()-start)/1000:0
      } else if(panel==='air'){
        drawAir(Math.min(dt,.1),keys)
      } else if(panel==='garage'){
        garage.draw(Math.min(dt,.1),dirty)
        dirty=false
      } else if (takingPhoto || ((panel==='pause' || panel==='tutorial' || panel==='album' || panel==='today') && (dirty || world.pending))) draw(.016,10)
    }
    nextFrame()
  }catch(err){
    // El controlador puede notificar el corte después de la llamada que
    // falló. Mantener el único bucle de dibujo hasta recibir el evento.
    if(renderer?.gl?.isContextLost())requestAnimationFrame(frame)
    else fail(err)
  }
}
function loadingButton(text,use){
  const btn=document.createElement('button')
  btn.textContent=text
  btn.onclick=use
  byId('loading').append(btn)
  return btn
}
function openSoftware(){
  diagnostics.save('software solicitado')
  const url=new URL(location.href)
  if(playable)url.searchParams.delete('inicio')
  // El motor por software mantiene los píxeles en memoria de la CPU.
  // Usar el atlas pequeño en esta reapertura y conservar la preferencia.
  url.searchParams.delete('webgl')
  url.searchParams.set('estable','1')
  url.searchParams.set('cpu','1')
  location.href=url.href
}
function fail(err,message){
  console.error(err)
  if(broken)return
  if(err instanceof MemoryError){
    if(playable)try{keepGame()}catch{}
    // Un error pendiente de WebGL no identifica la reserva que lo originó.
    diagnostics.save(err instanceof MeshError?'reserva de malla fallida':'memoria WebGL insuficiente',null,err)
    message??='No se ha podido reservar memoria para dibujar la ciudad. Puedes volver a intentarlo o abrir el juego por software.'
  }
  const network=err instanceof DownloadError
  diagnostics.save(network?'error de descarga':playable?'error en juego':'error de carga','error',err)
  busy=true
  adelanto?.soltar()
  sound.togglePause(true)
  loading(1,message||(network?'No se han podido descargar los datos del juego. Comprueba la conexión y vuelve a intentarlo.':
    playable?'El juego se ha detenido por un error. Tu última posición guardada se recuperará al volver a cargarlo.':
    'No se ha podido iniciar el juego.'))
  broken=true
  byId('loadingNote').setAttribute('role','alert')
  const retry=loadingButton('Reintentar',()=>{
    diagnostics.save('reintento solicitado')
    location.reload()
  })
  retry.className='primary'
  retry.focus({preventScroll:true})
  if(!network && !software)loadingButton('Probar por software en Estable',openSoftware)
  reportButton()
}

const retrying=()=>{if(!broken)write(byId('loadingNote'),'La conexión va lenta. Reintentando la descarga…')}
let playable=false
// El contexto es propiedad del navegador. La simulación, el mapa y los
// controles sobreviven al corte. Las imágenes de la web solo se descargan
// en el primer montaje y la copia portátil conserva su propio origen.
// `webp` guarda un Blob por fichero descargado, WebP o ASTC, del perfil
// con el que se arrancó: hasta 17,9 MiB en 1024 y 5,6 con las capas ASTC.
// Estable sale de esos mismos ficheros, así que no hay otro juego que soltar.
const webp=new Map()
let surfacesSource=null
// Montaje de la primera ciudad adelantado a la llegada de las texturas.
let adelanto=null
async function resources(gl,reuse=null){
  const {light,normal,size}=surfacePlan(quality(),options,gl,autoQuality.level,navigator.deviceMemory)
  // Conservar lo que ya se descargó. Si el primer atlas no llegó
  // a reservarse entero, pedir las imágenes restantes del perfil actual.
  const path=name=>{
    const cached=reuse?.(name)
    if(cached && webp.has(cached))return cached
    return (light && globalThis.ALMERIA_LIGHT?.[name])||globalThis.ALMERIA_FILES?.[name]||'assets/'+name+'.webp'
  }
  byId('album').style.setProperty('--album-image','url("'+new URL(path('gente'),document.baseURI).href+'")')
  for(const nombre of laminas)document.body.style.setProperty('--'+nombre,'url("'+new URL(path(nombre),document.baseURI).href+'")')
  // En los tamaños ligeros, la web y el servidor local ofrecen las capas
  // ya comprimidas en ASTC. La copia portátil solo lleva las imágenes.
  // `?rgba` permite comparar ambas.
  const packed=globalThis.ALMERIA_ASTC||(globalThis.ALMERIA_FILES?null:name=>'assets/astc/'+name+'.astc')
  const astc=light && gl && packed && !options.has('rgba') && gl.getExtension('WEBGL_compressed_texture_astc')?
    (typeof packed==='function'?packed:name=>packed[name]):null
  if(gl)surfacesSource={path,normal,astc}
  const result=await loadSurfaces(path,size,(i,n)=>loading(13+18*i/n,'Preparando las texturas · '+i+' / '+n),gl,retrying,gl||reuse?webp:null,undefined,false,astc)
  loading(33,'Iluminando la ciudad…')
  return result
}

// Si el contexto funciona y solo falla la reserva inicial del atlas,
// probar una vez la versión pequeña con los mismos programas.
async function initialSurfaces(gl,reuse){
  try{return await resources(gl,reuse)}
  catch(error){
    if(!(error instanceof TargetError) || gl?.isContextLost() || quality()==='stable')throw error
    diagnostics.save('reserva de imagen fallida',null,error)
    chooseStable()
    return resources(gl,reuse)
  }
}

// Entrar y salir de Estable no requiere otra descarga ni abrir la página.
// Al reducir, la única textura adicional es el atlas pequeño en preparación.
let replacing=null
const layerSize=()=>quality()==='stable'?256:surfacesSource.normal
function updateAtlas(){
  if(!software && !replacing && renderer.layerSize!==layerSize())
    replacing=changeTextures().finally(()=>{replacing=null})
}
async function changeTextures(){
  const size=layerSize()
  if(renderer.layerSize===size)return
  const {gl,generation}=renderer
  const current=()=>renderer.generation===generation && !gl.isContextLost()
  const select=byId('quality')
  select.disabled=true
  qualityNote('Ajustando el tamaño de las texturas…')
  try{
    const surfaces=await loadSurfaces(surfacesSource.path,size,undefined,gl,undefined,webp,current,true,size<=512?surfacesSource.astc:null,renderer.layerSize)
    if(!current())return
    // Un giro puede haber activado Estable mientras se decodificaba el
    // atlas normal. El pequeño sigue instalado. Descartar el sobrante.
    if(size!==layerSize() || broken){
      gl.deleteTexture(surfaces.atlas)
      for(const image of [surfaces.sky,surfaces.decal])if(image?.getContext)image.width=image.height=1
      qualityNote()
      return
    }
    renderer.replaceAtlas(surfaces)
    // La ortofoto del terreno sigue al tamaño del atlas. Al entrar o salir
    // de Estable desde el atlas normal se rehace a partir de las fotos.
    if(renderer.orthoStale){
      world.horizon.images=null
      aerialTerrain()
    }
    dirty=true
    qualityNote()
  }catch(error){
    if(current()){
      console.warn(error)
      diagnostics.save('fallo al cambiar el atlas',null,error)
      qualityNote('Se ha cambiado la resolución. Las texturas se ajustarán al volver a abrir el juego.')
    }
  }finally{select.disabled=false}
}

let pauseOnReturn=false,previousFocus
const recovery=new ContextRecovery({
  hidden:()=>document.hidden,
  pause(){
    if(!busy){
      try{keepGame()}catch(error){console.warn(error)}
      previousFocus=document.activeElement
      pauseOnReturn=document.hidden
      if(panel)byId(panel).inert=true
      byId('hud').inert=true
    }
    busy=true
    input.clear()
    input.waitPad=true
    sound.togglePause(true)
    keepAwake()
    pace.reset()
    lastTime=frameWork=0
    takingPhoto=garage.shoot=air.shutter=false
    garage.pointers.clear()
    air.clear()
    renderer.release(true)
    world.clearViews()
    world.horizon.images=null
    for(const room of sim.city.rooms?.values()||[])room.release(renderer)
  },
  notice(state,error){
    if(error)console.warn(error)
    if(state==='failed')diagnostics.save('reconstrucción fallida','interrumpida',error)
    const note=byId('loadingNote')
    note.setAttribute('role','status')
    note.tabIndex=-1
    const text={
      waiting:'Partida en pausa. Esperando a que el navegador devuelva la conexión con la tarjeta gráfica…',
      building:'Recuperando la imagen. Tu partida sigue en pausa…',
      repeated:'La tarjeta gráfica se ha desconectado varias veces. Puedes reanudar la partida o volver a abrir el juego por software.',
      failed:'No se ha podido recuperar la imagen. Puedes reintentarlo o volver a abrir el juego por software.'
    }[state]
    loading(state==='building'?12:1,text)
    for(const b of byId('loading').querySelectorAll('button'))b.remove()
    let focus=note
    if(state==='failed' || state==='repeated'){
      focus=loadingButton('Reintentar sin salir',()=>recovery.retry())
      focus.className='primary'
      if(quality()!=='stable')loadingButton('Reintentar en Estable',()=>{chooseStable();recovery.retry()})
    }
    if(state!=='building')loadingButton('Reabrir por software en Estable',openSoftware)
    if(state!=='building')reportButton()
    focus.focus({preventScroll:true})
  },
  async rebuild(current){
    if(replacing)await replacing
    if(!current())return
    // Un segundo corte en Automático justifica usar el atlas más pequeño.
    // Respetar perfiles manuales y no escribir la elección temporal en disco.
    if(recovery.losses>1 && quality()==='auto')chooseStable()
    const {gl}=renderer
    const {path,astc}=surfacesSource,size=layerSize()
    const shaders=startShaders(gl)
    let surfaces
    try{
      surfaces=await loadSurfaces(path,size,(i,n)=>loading(12+60*i/n,'Recuperando las texturas · '+i+' / '+n),gl,retrying,webp,current,false,size<=512?astc:null)
    }catch(error){
      if(current() && !gl.isContextLost())discardShaders(gl,shaders)
      throw error
    }
    if(!current())return
    if(gl.isContextLost())throw new Error('Se ha vuelto a perder el contexto')
    renderer.initialize(surfaces,selectedQuality(),shaders)
    try{
      world.connect()
      resize(true)
      renderer.checkMemory()
      loading(82,'Preparando la vista…')
      if(panel==='garage')renderer.setNavigation(atlas.dashboard(sim,software))
      if(sim.room)sim.room.ensure()
      else if(panel!=='garage' && panel!=='air'){
        const first=sim.viewpoint(0,renderer.width/renderer.height,innerHeight)
        for(const begin=performance.now();current() && performance.now()-begin<1600;){
          world.visible(first,16,true)
          if(!world.pending)break
          await pause()
        }
      }
      if(current())renderer.verifyScene(()=>{
        // Sin avanzar la simulación ni leer mandos durante la pausa.
        dirty=true
        if(panel==='garage')garage.draw(0,true)
        else if(panel==='air')drawAir(0,{right:0,forward:0,lookX:0,lookY:0})
        else draw(0,5)
      })
    }catch(error){
      if(current() && !gl.isContextLost()){
        world.clearViews()
        world.horizon.images=null
        for(const room of sim.city.rooms?.values()||[])room.release(renderer)
        renderer.release()
      }
      throw error
    }
  },
  resume(){
    sim.traffic.quality=renderer.quality
    input.clear()
    input.waitPad=true
    autoQuality.reset()
    pace.reset()
    lastTime=frameWork=0
    dirty=true
    dashboardTime=-1
    busy=false
    qualityNote()
    diagnostics.save('imagen recuperada',document.hidden?'oculta':'jugando')
    if(panel)byId(panel).inert=false
    byId('hud').inert=false
    byId('loading').hidden=true
    for(const b of byId('loading').querySelectorAll('button'))b.remove()
    if((pauseOnReturn || document.hidden) && !panel)show('pause')
    else previousFocus?.focus?.({preventScroll:true})
    previousFocus=null
    sound.togglePause(!!panel)
    keepAwake()
    // La ortofoto puede haberse abierto durante la espera.
    queueMicrotask(()=>{if(!broken)aerialUI()})
  }
})
function lostGraphics(e){
  e.preventDefault()
  if(broken)return
  diagnostics.save('pérdida WebGL','interrumpida')
  // Con la memoria gráfica justa no se vuelve a ampliar la resolución.
  sharpen=false
  if(autoQuality.sharper)autoQuality.change(-autoQuality.sharper)
  autoQuality.sharp=0
  if(!playable || busy && !recovery.paused){
    fail(new Error('Contexto WebGL perdido durante la carga'),
      'Se ha interrumpido la carga de la ciudad. Puedes reintentarlo o abrir el juego por software.')
    return
  }
  try{recovery.lost()}
  catch(error){
    recovery.paused=false
    fail(error,'No se ha podido recuperar la imagen. Puedes volver a abrir la partida.')
  }
}

// Si el sistema vuelve a abrir varias veces la misma pestaña sin una
// señal de salida previa, no reservar de nuevo toda la ciudad a ciegas.
function protectStart(){
  protecting=true
  diagnostics.save('inicio protegido')
  byId('loadingNote').setAttribute('role','status')
  loading(1,'La pestaña se ha vuelto a abrir varias veces sin aviso. Desconocemos la causa. Puedes iniciar con menos memoria sin cambiar tus ajustes guardados.')
  return new Promise(resolve=>{
    const begin=mode=>{
      if(!protecting)return
      protecting=false
      if(mode==='stable' || mode==='cpu')chooseStable()
      if(mode==='cpu')options.set('cpu','1')
      for(const b of byId('loading').querySelectorAll('button'))b.remove()
      input.clear()
      input.waitPad=true
      resolve()
    }
    const first=loadingButton('Iniciar en Estable',()=>begin('stable'))
    first.className='primary'
    loadingButton('Continuar con mis ajustes',()=>begin('normal'))
    if(!options.has('cpu'))loadingButton('Iniciar por software en Estable',()=>begin('cpu'))
    reportButton()
    first.focus({preventScroll:true})
    input.waitPad=true
    const sample=()=>{
      if(!protecting)return
      if(!document.hidden)input.sample()
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
}
async function start(){
  // La página ya ha avisado de que falta uno de sus archivos.
  if(byId('reload'))return
  globalThis.ALMERIA_STARTED=true
  if(!globalThis.DecompressionStream){
    // El dibujo por software necesita los mismos datos: no ofrecerlo.
    software=true
    return fail(new Error('Falta DecompressionStream'),
      'Este navegador es demasiado antiguo para abrir el mapa. Actualízalo a Safari 16.4, Firefox 113, Chrome 80 o una versión posterior.')
  }
  if(diagnostics.protect)await protectStart()
  loading(13,'Preparando el Mediterráneo…')
  const offline=options.has('offline')
  // El almacén del navegador puede no responder si otra pestaña lo ocupa.
  const soon=task=>Promise.race([task,new Promise(resolve=>setTimeout(()=>resolve(null),1800))])
  const relief=soon(savedTerrain())
  const bundled=embedded(retrying).catch(err=>{console.warn(err);return {loadError:err}})
  // Elegir el plano no depende del dibujo. Resolverlo ya permite montar la
  // ciudad mientras bajan las texturas. Sus fallos se atienden más abajo, en
  // el punto donde se esperaba antes, tras los de las texturas.
  let plano=(async()=>{
    heights=await relief
    // Keep the map a player explicitly chose for this copy. A second HTML
    // exported with a different map must still start with its own data.
    originalMap=await bundled
    if(originalMap?.loadError){
      if(globalThis.ALMERIA_MAP_URL)throw originalMap.loadError
      originalMap=null
    }
    if(originalMap)activeKey=[prefKey,location.pathname,originalMap.date,originalMap.roads.length,
      originalMap.buildings.length,originalMap.stops?.length,embeddedLength()].join('.')
    const preference=options.has('real')?'real':readSetting(activeKey,'')
    const local=options.has('local') || preference==='local' || preference==='local-custom'
    const custom=preference==='custom' || preference==='local-custom'
    // Abrir y validar el mapa guardado cuesta lo suyo: sólo si se va a usar.
    const stored=custom || !originalMap?await soon(savedCity()):null
    const data=custom && stored || originalMap || stored
    return {data,local,custom,mapa:withHeights(!local && data?data:fallbackMap()),city:new City()}
  })()
  plano.catch(()=>{})
  // Solo avanza durante la espera de las capas. Al llegar se detiene para
  // no juntar su trabajo con el del dibujo, el coche y los peatones, y se
  // termina en su sitio de siempre. Con WebGL el motor admite mallas antes
  // de tener las texturas, y el mundo se monta también durante esa espera:
  // con una conexión lenta el hilo pasaba ese tiempo sin nada que hacer.
  // Como `early`, estas variables viven en el contexto de `start`: se
  // sueltan al terminar para no conservar la primera ciudad ni su mundo.
  let motor=null,previo=null
  const etapas=function*(p){
    yield* p.city.prepare(p.mapa)
    if(!motor)return
    previo=newWorld()
    yield* previo.prepare(p.city,motor)
  }
  // Si WebGL no llega a arrancar, el mundo adelantado no sirve al motor
  // alternativo, que usa otras mallas, y la ciudad ya contiene sus cambios.
  const descartarMundo=reanudar=>{
    adelanto.soltar()
    previo?.dispose()
    motor=previo=null
    if(reanudar)adelanto=adelantar(plano.then(p=>{
      p.city=new City()
      return etapas(p)
    }),{fondo:turno,pause,parada:()=>broken})
  }
  adelanto=adelantar(plano.then(etapas),{fondo:turno,pause,parada:()=>broken})
  canvas=byId('scene')
  if(!options.has('cpu')){
    let gl
    try{
      // La escena usa su propio búfer de profundidad. A la pantalla
      // solo se envía el triángulo que presenta la imagen terminada.
      gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'})
      // Running all shadow and reflection passes in software can take
      // seconds per frame under SwiftShader. Prefer our CPU rasterizer on
      // such systems, with an explicit WebGL option for comparison.
      const debug=gl?.getExtension('WEBGL_debug_renderer_info')
      const slowGPU=debug && /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
      if(gl && (!slowGPU || options.has('webgl'))) {
        const shaders=startShaders(gl)
        motor=new Renderer(gl)
        let surfaces
        try{surfaces=await initialSurfaces(gl)}
        catch(error){
          if(!gl.isContextLost())discardShaders(gl,shaders)
          throw error
        }
        finally{adelanto.esperar()}
        motor.initialize(surfaces,selectedQuality(),shaders)
        renderer=motor
        resize()
        renderer.checkMemory()
        canvas.addEventListener('webglcontextlost',lostGraphics)
        canvas.addEventListener('webglcontextrestored',()=>{
          diagnostics.save('contexto devuelto')
          recovery.restored()
        })
      }
    }catch(error){
      const download=error instanceof DownloadError
      if(motor)descartarMundo(!download)
      if(download)throw error
      diagnostics.save('fallo al iniciar WebGL',null,error)
      renderer?.release()
      console.warn(error);renderer=null
    }
    if(gl && !renderer)gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  if(!renderer) {
    // Si ya se descargaron las imágenes para WebGL, poder arrancar el
    // motor alternativo aunque la conexión haya caído durante la carga.
    const reuse=surfacesSource?.path
    software=true
    if(reuse && quality()==='auto')chooseStable()
    else autoQuality=newQuality()
    canvas.hidden=true;canvas=byId('planB');canvas.hidden=false
    const next=new SoftwareRenderer()
    adelanto.seguir()
    const surfaces=await initialSurfaces(null,reuse).finally(()=>{webp.clear();surfacesSource=null;adelanto.esperar()})
    await pause()
    await prepare(next.prepare(canvas,surfaces,selectedQuality()))
    renderer=next
    resize()
  }
  await pause()
  loading(40,'Preparando el coche y los peatones…')
  const nextCar=new PlayerCar()
  await prepare(nextCar.prepare(renderer))
  car=nextCar
  huellas=new HuellasView(renderer)
  await pause()
  loading(45)
  people=new People(renderer,true,appearance)
  await prepare(people.build())
  trafficView=new TrafficView(renderer,people)
  await pause()
  const {data,local,custom,mapa,city}=await plano
  if(local)pending=data
  loading(51,'Trazando las calles…')
  await step()
  // `early` vive en el contexto de `start`, que retienen los manejadores
  // creados aquí: soltarlo al terminar para no conservar la primera ciudad.
  let early=adelanto
  try {await chooseCity(mapa,{city,world:()=>previo,ready:()=>early.unir(loading)})}
  catch(err){
    adelanto=early=previo=plano=null
    if(!data || local)throw err
    console.warn(err)
    // Un mapa propio de otra versión puede no montarse. Volver al incluido.
    const own=data!==originalMap
    if(own && custom)saveSetting(activeKey,'')
    try{await chooseCity(own && originalMap||fallbackMap())}
    catch(error){
      if(!own || !originalMap)throw error
      console.warn(error);await chooseCity(fallbackMap())
    }
    if(own)resumed='El mapa guardado no es compatible con esta versión. '+
      (sim.city.map===originalMap?'Se ha abierto el incluido.':'Se ha abierto el plano aproximado.')
  }
  adelanto=early=previo=motor=plano=null
  garage=new Garage(renderer,car,({style,color})=>{
    prefs.garage=sim.car.garage=style
    if(!sim.car.work)sim.fitCar()
    prefs.color=sim.car.color=color
    showFinish(color)
    const name=catalogue.find(v=>v.id===style).name
    save();dirty=changed=true
    show('')
    hud.note((sim.car.work?'Coche personal · ':'')+name+' · '+finishes[color][0],2400)
  },name=>canvas.toBlob(blob=>{
    if(blob)saveDownload(blob,'Almería · '+name+'.jpg')
    byId('garageInfo').textContent=blob?'Foto guardada':'No se pudo guardar la foto'
  },'image/jpeg',.965))
  air=new AirPanel(()=>{changed=true;show('')})
  byId('airMap').onclick=()=>action('air')
  settings();setupData()
  loading(81,entry?'Llegando a '+entry.name+'…':options.has('buscar')?'Localizando la dirección…':'Llegando a Carrefour…')
  await step()
  // Build the first blocks a few at a time so that the bar keeps moving.
  const first=sim.viewpoint(.1,renderer.width/renderer.height,innerHeight)
  // Terminar aquí el barrio de llegada, para que no se complete a la vista.
  for(const begin=performance.now();performance.now()-begin<1600;){
    world.visible(first,16,true)
    if(!world.pending)break
    await pause()
  }
  // Incluir también el tiempo de preparar los objetos de la primera imagen.
  loading(91)
  await draw(.1,28,null,performance.now())
  // Si cambió el tamaño durante la primera imagen, completar el nuevo encuadre.
  if(dirty)draw(.1,28)
  if(!software)renderer.checkMemory()
  loading(100,'Almería')
  await step()
  // La tarjeta gráfica se puede perder mientras se construye la ciudad.
  if(broken)return
  byId('loading').hidden=true;busy=false;playable=true
  diagnostics.save('listo',document.hidden?'oculta':'jugando')
  requestAnimationFrame(frame)
  if(notFound)resumed='No se ha encontrado «'+(notFound.length>60?notFound.slice(0,59)+'…':notFound)+'»'+(resumed?' · '+resumed:'')
  else if(missing)resumed=missing+(resumed?' · '+resumed:'')
  if(resumed){resumedAt=performance.now();hud.note(resumed,3600)}
  keepAwake()
  if(options.has('garaje')){
    show('garage')
    const style=options.get('garaje'),color=options.get('color')
    if(color && finishes[+color])garage.state.color=+color
    if(style && catalogue.some(v=>v.id===+style))garage.select(+style)
    else garage.update()
  }else if(options.has('vuelo'))show('air',entry)
  else if(sim.reading)show('')
  else if(options.has('cronica') && cronica.disponible)show('album','cronica')
  else if(options.has('hoy')){
    show('today')
    hoy.enlace(options.get('hoy'))
  }
  else if(firstGame)show('tutorial')
  else if(!visiting && !diaria.agenda.completa)hoy.aviso('bienvenida')
  if(!offline && !local && !data && navigator.onLine!==false)requestCity(true)
}

function previewReport(){
  byId('reportText').value=diagnostics.report()
  write(byId('reportMessage'),'')
}
async function copyReport(){
  const field=byId('reportText'),message=byId('reportMessage')
  try{
    await navigator.clipboard.writeText(field.value)
    write(message,'Informe copiado.')
  }catch{
    field.focus()
    field.select()
    write(message,'Usa la opción «Copiar» de tu navegador o descarga el informe.')
  }
}
function downloadReport(text){
  saveDownload(new Blob([text],{type:'application/json'}),'Almeria-diagnostico.json')
}
function reportButton(){
  loadingButton('Descargar diagnóstico de esta pestaña',()=>downloadReport(diagnostics.report()))
}

const diagnostics=new Diagnostics(()=>({renderer,world,sim,panel,quality:quality(),selected:prefs.quality,pacing:prefs.pacing,webp}))
let leaving=false
const sessionState=()=>broken?'error':recovery.paused?'interrumpida':playable?'jugando':'cargando'
window.addEventListener('pagehide',e=>{
  leaving=true
  keepGame()
  diagnostics.save('salida',e.persisted?'en caché':'salida')
})
window.addEventListener('pageshow',e=>{
  leaving=false
  if(e.persisted)diagnostics.save('vuelta desde caché',sessionState())
})
document.addEventListener('visibilitychange',()=>{
  if(!leaving)diagnostics.save(document.hidden?'oculto':'visible',document.hidden?'oculta':sessionState())
})
window.addEventListener('error',e=>diagnostics.save('error de script',null,e.error))
window.addEventListener('unhandledrejection',e=>diagnostics.save('promesa rechazada',null,e.reason))
start().catch(fail)
