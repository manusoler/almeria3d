import { sonarBrutus } from './karaoke-ritmo.js'
import { random, smooth } from './math.js'
import { coastZ } from './almeria.js'
import { caudal } from './riego.js'

import { personal } from './body-spec.js'
import { Announcements } from './announcements.js'
import { BowSound } from './arcos.js'
import { PianoSound } from './martillos.js'
import { GuitarSound } from './pulsacion.js'
import { Claxon, ClaxonesTrafico } from './claxon.js'
import { MotorGrabado } from './motor.js'
import { chimes } from './repique.js'

// La altura del surtidor central sigue la misma onda en ambos motores.
// Se suma el caudal audible y se proyecta hacia la derecha de la cámara.
export function fountainSound(sim){
  const fountains=sim.city?.fountains
  if(!fountains && !sim.riego || sim.room || sim.passenger || sim.ride || sim.voyage)return
  const {player,camera,time,riego}=sim
  let volume=0,side=0
  if(riego){
    const dx=riego.toma.x-player.x,dz=riego.toma.z-player.z
    const d=Math.hypot(dx,dz)
    volume=.104*caudal(riego,time)*(1-smooth(1.7,12,d))/(1+d*d/19)
    side=volume*(dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/Math.max(1,d)
  }
  for(const {x,z,index} of fountains||[]){
    const dx=x-player.x,dz=z-player.z,d2=dx*dx+dz*dz
    if(d2>=24*24)continue
    const d=Math.sqrt(d2),wave=.5+.5*Math.sin(time*2.08-index*.46)
    const gain=(.058+.037*wave*wave)*(1-smooth(8,24,d))/(1+d2/55)
    volume+=gain
    side+=gain*(dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/Math.max(1,d)
  }
  if(volume)return {gain:volume*(sim.drive?.28:1),pan:.79*side/volume*(sim.lookBack?-1:1)}
}

// Procedural effects, plus on-demand Spanish announcements. AudioContext
// is created after the first key or pointer gesture.
export class Sound {
  constructor(enabled=true,settings={}){
    this.enabled=enabled
    this.paused=false
    this.voice=new Announcements(settings)
  }
  unlock() {
    if(!this.enabled || !window.AudioContext) return
    if(this.ctx){this.run();return}
    try {this.start();this.run()}
    catch {
      this.ctx?.close?.().catch(()=>{})
      this.ctx=this.master=null
    }
  }
  start(){
    const ctx=this.ctx=new window.AudioContext()
    // Último objetivo enviado a cada parámetro. Tras una suspensión o una
    // interrupción del sistema se olvidan para volver a programarlos todos.
    this.sent=new Map()
    ctx.onstatechange=()=>this.sent.clear()
    const master=this.master=ctx.createGain(), compressor=ctx.createDynamicsCompressor()
    // El primer gesto puede ser ya una nota, antes del siguiente dibujo.
    master.gain.value=this.enabled && !this.paused?.58:0
    master.connect(compressor).connect(ctx.destination)
    this.guitar=new GuitarSound(ctx,master)
    this.piano=new PianoSound(ctx,master)
    this.motor=new MotorGrabado(ctx,master)
    this.claxon=new Claxon(ctx,master)
    this.ajenos=new ClaxonesTrafico(ctx,master)
    compressor.threshold.value=-16;compressor.ratio.value=5
    const noise=this.noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0),r=random(3819)
    for(let i=0;i<data.length;i++) data[i]=r()*2-1
    this.engine=ctx.createGain();this.engine.gain.value=0
    const filter=this.motorFilter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=350
    this.engine.connect(filter).connect(master)
    this.notes=[.5,1,1.012,1.5,2,3.015,4].map((multiple,i)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain()
      osc.type=i===1?'sawtooth':i===2?'triangle':'sine'
      osc.frequency.value=42*multiple
      gain.gain.value=[.52,.38,.27,.12,.24,.125,.061][i]
      osc.connect(gain).connect(this.engine);osc.start()
      return {osc,multiple}
    })
    // Corte de inyección. Al llegar al límite de vueltas el motor pierde y
    // recupera fuerza unas quince veces por segundo.
    this.corte=ctx.createOscillator()
    this.corte.type='triangle';this.corte.frequency.value=15
    this.golpeteo=ctx.createGain();this.golpeteo.gain.value=0
    this.vaiven=ctx.createGain();this.vaiven.gain.value=0
    this.corte.connect(this.golpeteo).connect(this.engine.gain)
    this.corte.connect(this.vaiven)
    for(const {osc} of this.notes)this.vaiven.connect(osc.detune)
    this.corte.start()
    this.electric=ctx.createGain();this.electric.gain.value=0
    this.rotor=ctx.createOscillator()
    this.rotor.type='sine'
    this.rotor.connect(this.electric).connect(master);this.rotor.start()
    // Un ruido grave y estrecho gorgotea. Con el coupé, el viento pierde el
    // retumbe y se abre por arriba.
    this.graves=ctx.createBiquadFilter()
    this.graves.type='highpass';this.graves.frequency.value=20;this.graves.Q.value=.5
    this.graves.connect(master)
    this.wind=this.bed(360,'lowpass',this.graves)
    this.road=this.bed(1120,'bandpass')
    this.skid=this.bed(1750,'bandpass')
    this.surf=this.bed(630,'lowpass')
    this.skid.filter.Q.value=3.31
  }
  bed(f,type,output=this.master) {
    const node=this.ctx.createBufferSource(), gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter()
    node.buffer=this.noise;node.loop=true
    filter.type=type;filter.frequency.value=f
    gain.gain.value=0
    node.connect(filter).connect(gain).connect(output);node.start()
    return {gain:gain.gain,filter}
  }
  mute(value) {
    this.enabled=!value
    if(this.enabled)this.unlock()
    else {this.claxon?.soltar();this.ajenos?.soltar();this.voice.stop(true);this.guitar?.silence();this.piano?.silence();this.quartet?.silence()}
    this.volume()
  }
  volume() {
    if(this.master)this.master.gain.setTargetAtTime(this.enabled&&!this.paused?.58:0,this.ctx.currentTime,.052)
    this.sent?.clear()
    this.run()
  }
  // Los osciladores siguen calculándose aunque no se oigan. Tras el fundido,
  // parar el motor en pausa, en segundo plano o con el sonido apagado.
  run(){
    const {ctx}=this
    if(!ctx)return
    clearTimeout(this.rest)
    if(this.enabled && !this.paused){
      // Mientras termina de pararse todavía figura en marcha: pedirlo siempre.
      ctx.resume?.().catch(()=>{})
    }else this.rest=setTimeout(()=>ctx.suspend?.().catch(()=>{}),300)
  }
  togglePause(pause){
    this.paused=pause
    if(pause){this.claxon?.soltar();this.ajenos?.soltar();this.voice.stop(true);this.guitar?.silence();this.piano?.silence();this.quartet?.silence()}
    this.volume()
  }
  hit(freq,level,duration,noise=false,type='sine',drop=1,delay=0){
    if (!this.ctx || !this.enabled) return
    const ctx=this.ctx,t=ctx.currentTime+delay,g=ctx.createGain()
    const node=noise?ctx.createBufferSource():ctx.createOscillator()
    if(noise) {
      node.buffer=this.noise
      const filter=ctx.createBiquadFilter()
      filter.frequency.value=freq;filter.type='lowpass'
      node.connect(filter).connect(g)
    } else {
      node.type=type; node.frequency.setValueAtTime(freq,t);node.frequency.exponentialRampToValueAtTime(freq*drop,t+duration)
      node.connect(g)
    }
    g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(level,t+.011)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    g.connect(this.master);node.start(t);node.stop(t+duration+.01)
  }
  effect(name,value=0) {
    switch(name) {
      case 'bike':
        this.hit(386,.091,.068,true)
        this.hit(1281,.053,.054,false,'sine',.68,.041)
        break
      case 'piano':
        if(this.enabled && !this.paused)this.piano?.play(value)
        break
      case 'pianoRelease':this.piano?.release(value);break
      case 'pedal':this.piano?.sustain(value);break
      case 'pianoStop':this.piano?.silence();break
      case 'buoy':{
        if(!this.enabled || this.paused)break
        const tone=value%2?784:659
        this.hit(tone,.122,.558)
        this.hit(tone*2.483,.049,.364)
        this.hit(tone*4.193,.018,.091)
        break
      }
      case 'bar':{
        if(!this.enabled || this.paused)break
        const {hz,tone}=value,metal=tone==='metal'
        this.hit(hz,metal?.171:.239,metal?2.36:.827)
        this.hit(hz*(metal?2.756:3.98),metal?.044:.077,metal?1.011:.272)
        this.hit(hz*(metal?5.408:9.19),.021,metal?.367:.112)
        this.hit(hz*3,.036,.056,true)
        break
      }
      case 'pluck':
        if(this.enabled && !this.paused)this.guitar?.play(value)
        break
      case 'dampStrings':
        this.guitar?.silence()
        break
      case 'whistle':
        this.hit(642,.088,.776,false,'sine',1.092)
        this.hit(966,.034,.584,false,'sine',1.079,.024)
        this.hit(1911,.056,.418,true)
        break
      case 'paw':{
        if(!this.enabled || this.paused)break
        const hard=value==='ramp',echo=value==='tunnel'
        this.hit(hard?834:echo?468:value==='sand'?1353:931,hard?.162:.122,.084,true)
        this.hit(hard?297:163,hard?.044:.025,.057,false,'sine',.64)
        if(echo)this.hit(524,.063,.151,true,'sine',1,.057)
        break
      }
      case 'dogWait':
        // Un solo tintineo del collar al parar ante una orden pendiente.
        if(!this.enabled || this.paused)break
        this.hit(2019,.03,.184)
        this.hit(2837,.019,.257,false,'sine',1,.036)
        this.hit(2057,.025,.113,false,'sine',1,.083)
        break
      case 'kick':
        this.hit(2641,.163+.12*value,.088,true)
        this.hit(136,.113+.191*value,.237,false,'sine',.37)
        this.hit(369,.289,.211,true,'sine',1,.027)
        break
      case 'woodwork':{
        // Golpe corto y resonancia hueca del aluminio.
        const f=value==='post'?421:329
        this.hit(2844,.328,.085,true)
        this.hit(f,.141,.557,false,'sine',.969)
        this.hit(f*2.816,.072,.296,false,'sine',.956)
        this.hit(411,.189,.353,true,'sine',1,.082)
        break
      }
      case 'glove':
        this.hit(1326,.382,.161,true)
        this.hit(213,.146,.119,false,'triangle',.531)
        break
      case 'goal':
        // Roce de la red, seguido por el rumor de las gradas.
        this.hit(3314,.136,.214,true)
        this.hit(676,.173,1.337,true,'sine',1,.188)
        this.hit(1988,.236,1.727,true,'sine',1,.334)
        this.hit(993,.283,2.139,true,'sine',1,.416)
        break
      case 'startRun':
        this.hit(679,.093,.162)
        this.hit(1318,.109,.33,false,'sine',1,.092)
        break
      case 'splitRun':
        this.hit(1153,.052,.098)
        break
      case 'pop':
        this.hit(2143,.214*value,.066,true)
        this.hit(488,.106,.083,false,'triangle',.46)
        this.hit(1314,.085,.054,true,'sine',1,.036)
        break
      case 'board':
        // Los dos ejes tocan la pista con una pequeña separación.
        for(const delay of [0,.038]){
          this.hit(1628,.265*value,.116,true,'sine',1,delay)
          this.hit(283,.219*value,.084,false,'triangle',.62,delay)
        }
        break
      case 'finishSkate':
      case 'finishRun':
        this.hit(840,.111,.193)
        this.hit(1278,.092,.243,false,'sine',1,.134)
        this.hit(1644,.05,.351,false,'sine',1,.252)
        break
      case 'proximity':
        this.hit(value<.38?1190:943,.063,value<.31?.128:.084)
        break
      case 'washer':
        this.hit(792,.081,.204)
        this.hit(1704,.21,2.4,true,'sine',1,.281)
        this.hit(468,.16,3.8,true,'sine',1,1.31)
        break
      case 'ticket':
        this.hit(1245,.112,.14)
        this.hit(1713,.076,.124,false,'sine',1,.098)
        break
      case 'request':
        this.hit(932,.157,.63)
        this.hit(699,.12,.65,false,'sine',1,.291)
        break
      case 'air':
        this.hit(3160,.25,.577,true)
        this.hit(311,.253,.3,true,'sine',1,.31)
        break
      case 'closing':
        for(const t of [0,.23])this.hit(1577,.041,.19,false,'sine',1,t)
        this.hit(1481,.236,.53,true,'sine',1,.41)
        this.hit(128,.16,.17,false,'sine',.51,.772)
        break
      case 'pulsoBrutus':
        if(this.enabled && !this.paused)sonarBrutus(this,value)
        break
      case 'palmaBrutus':
        this.hit(2123,.053,.092,true)
        this.hit(1326,.033,.116,true,'sine',1,.022)
        break
      case 'vueloDardo':
        this.hit(941,.042,.127,true,'sine',.69)
        break
      case 'diana':
        this.hit(184,.149,.079,false,'triangle',.644)
        this.hit(2012,.108,.028,true)
        if(value>=40)this.hit(721,.112,.118,false,'sine',1.431,.093)
        break
      case 'bolaBillar':{
        const k=Math.min(1,value*.69)
        this.hit(1293,.088*k,.044,false,'triangle',.942)
        this.hit(2386,.067*k,.021,true)
        break
      }
      case 'tronera':
        this.hit(282,.109,.081,false,'triangle',.527)
        this.hit(673,.078,.073,true,'sine',.439,.075)
        break
      case 'golpeMesa':{
        // Golpe corto contra la madera. En el gol la bola cae al cajón.
        const k=Math.min(1,value)
        this.hit(318,.141*k,.072,false,'triangle',.717)
        this.hit(2872,.071*k,.043,true)
        if(value>1){
          this.hit(224,.168,.093,false,'sine',.721,.143)
          this.hit(203,.092,.078,false,'sine',.677,.231)
        }
        break
      }
      case 'click':
        this.hit(value?921:641,.044,.069,false,'triangle',.49)
        this.hit(2610,.061,.064,true)
        break
      case 'power':
        this.hit(888,.116,.173);this.hit(1397,.092,.218,false,'sine',1,.065);break
      case 'lance':
        this.hit(1132,.067,.356,true,'sine',.51)
        break
      case 'carrete':
        for(let i=0;i<5;i++)this.hit(1675+i*125,.097*value,.043,true,'sine',1,i*.043)
        break
      case 'picada':
      case 'chapuzon':{
        const fuerza=name==='picada'?1:value
        this.hit(539,.21*fuerza,.564,true)
        for(let i=0;i<4;i++)this.hit(173+i*97,.101*fuerza,.171,false,'sine',2.45,i*.048)
        break
      }
      case 'captura':
        this.hit(770,.083,.167,false,'sine',1.375)
        this.hit(1293,.052,.364,false,'sine',1.036,.144)
        break
      case 'cuarto':
      case 'campanada':{
        // Golpes de dos campanas pequeñas y un bronce de resonancia larga.
        const grave=name==='campanada',f=grave?294:value?493:630,k=grave?1:.48
        for(const [rel,gain,vida] of [[.502,.082,3.54],[1,.157,4.22],[1.197,.06,2.38],
          [1.507,.04,1.92],[2.011,.052,1.143],[2.674,.031,.89],[4.14,.017,.24]])
          this.hit(f*rel,gain*k,vida*k)
        this.hit(2334,.104*k,.103,true)
        break
      }
      case 'uva':
        this.hit(532,.045,.128,false,'sine',1.71)
        this.hit(1476,.086,.093,true)
        break
      case 'cohete':
        this.hit(144,.21,.94,true)
        this.hit(141,.083,.46,false,'sine',.37)
        for(let i=0;i<5;i++)this.hit(2000+710*i,.042,.32,true,'sine',1,.057*(i+1))
        break
      case 'bell':
        for(const t of [0,.121]){
          this.hit(1271,.154,.72,false,'sine',.998,t)
          this.hit(1892,.076,.429,false,'sine',.999,t)
          this.hit(3423,.035,.231,false,'sine',1,t)
        }
        break
      case 'horn':
        // En los coches es una grabación y suena hasta que se suelta.
        if(this.coche && this.enabled && !this.paused && this.claxon.pulsar(this.motor.buffers.claxon))break
        this.hit(361,.21,.65,false,'sawtooth',.99);this.hit(455,.157,.63,false,'triangle'); break
      case 'door':
        this.hit(785,.51,.21,true);this.hit(168,.53,.27,false,'sine',.26,.034);break
      case 'bump':{
        // Un roce suena menos que un choque a fondo.
        const k=Math.min(1.25,Math.max(.4,(+value||7)/11))
        this.hit(115,.65*k,.3+.1*k,false,'triangle',.29);this.hit(1293,.79*k,.34+.1*k,true);break
      }
      case 'pito':
        // El conductor al que has golpeado protesta medio segundo después.
        this.hit(404,.1,.46,false,'sawtooth',.99,.38);this.hit(509,.075,.44,false,'triangle',1,.38);break
      case 'inside':
        this.hit(664,.183,.48,true)
        if(value===30)this.hit(922,.046,.16,false,'sine',1,.21)
        break
      case 'echo':
        this.hit(464+value*53,.33,.2,true)
        this.hit(173,.084,.144,false,'sine',.44)
        this.hit(455,.157,.29,true,'sine',1,.084)
        this.hit(303,.088,.48,true,'sine',1,.17)
        break
      case 'land':
        this.hit(267,.32*value,.203,true)
        this.hit(148,.216*value,.19,false,'sine',.36)
        this.hit(707,.181*value,.171,true,'sine',.79,.042)
        break
      case 'grass':
      case 'sand':
        this.hit(431+value*27,.19,.162,true)
        this.hit(name==='grass'?1582:1134,.132,.231,true,'sine',.43,.017)
        break
      case 'rubber':
        this.hit(436+value*37,.22,.141,true)
        this.hit(108,.114,.122,false,'sine',.53)
        break
      case 'deck':
        this.hit(584,.29,.17,true)
        this.hit(347,.117,.24,false,'triangle',.896)
        break
      case 'step':
        this.hit(344+value*61,.324,.19,true);this.hit(161,.09,.147,false,'sine',.41);break
      case 'arrived':
        if(this.ctx && this.enabled && !this.paused)this.voice.arrive(this)
        this.hit(698,.18,.39);this.hit(880,.173,.45,false,'sine',1,.15);this.hit(1046,.15,.46,false,'sine',1,.31);break
      case 'discover':this.hit(622,.079,.52);this.hit(831,.088,.67,false,'sine',1,.125);break
    }
  }
  update(sim,input) {
    if(!this.ctx || this.paused || !this.enabled) return
    if(sim.uvas)return
    this.voice.update(this,sim)
    if(sim.roomState?.conductor && sim.roomState.playing)this.quartet??=new BowSound(this.ctx,this.master)
    this.quartet?.update(sim.roomState)
    if(this.piano?.voices.size && !sim.roomState?.piano)this.piano.silence()
    if(sim.city?.bells){
      chimes(this,sim,this.heardAt)
      this.heardAt=sim.time
    }
    if(sim.room?.score){
      const pulse=Math.floor(sim.time*(sim.room.pulsesPerSecond||3))
      if(this.pulse!==pulse)sim.room.score(this,pulse,sim.roomState)
      this.pulse=pulse
    }else this.pulse=null
    const mill=sim.room?.mill?sim.roomState:null
    // Golpe de la canaleta contra el eje, cuatro veces por vuelta.
    const knock=mill?Math.floor(mill.runTime*sim.room.mill.rpm*4/60):null
    if(mill && knock!==this.knock && this.knock!=null && mill.speed>.043){
      this.hit(214,.041*mill.speed,.086,false,'triangle',.58)
      this.hit(915,.027*mill.speed,.049,true)
    }
    this.knock=knock
    const train=sim.room?.railway?sim.roomState:null
    const joint=train?Math.floor(train.distance/.234):null
    if(train && joint!==this.joint && this.joint!=null && train.speed>.02){
      const local=sim.room.local(sim.walker.x,sim.walker.z)
      const gain=train.speed/(1+.3*Math.hypot(local[0]-sim.room.railway.axis,local[1]))
      this.hit(216,.063*gain,.074,false,'triangle',.7)
      this.hit(964,.113*gain,.107,true)
      this.hit(771,.066*gain,.079,true,'sine',1,.082)
    }
    this.joint=joint
    const ball=sim.sports?.balls[0]
    if(ball && !sim.room){
      const height=ball.y-ball.floor-ball.radius
      // Solo un golpe en el cambio de sentido junto al suelo. El sonido
      // se atenúa con la distancia y desaparece al salir de la pista.
      if(ball===this.ball && this.falling && height>=this.ballHeight && this.ballHeight<.4){
        const range=Math.hypot(ball.x-sim.player.x,ball.z-sim.player.z)
        const gain=(1-smooth(5,32,range))/(1+.13*range)
        if(gain>.01){
          this.hit(21/ball.radius,.24*gain,.203,false,'sine',.66)
          this.hit(956,.146*gain,.092,true)
        }
      }
      this.falling=ball===this.ball && height<this.ballHeight
      this.ballHeight=height
    }
    this.ball=ball
    const c=sim.car,t=this.ctx.currentTime,v=Math.abs(sim.rider?.speed??c.speed)
    // Repetir el mismo objetivo no cambia la curva del parámetro, pero
    // llena su línea de tiempo en el hilo de audio. Se vuelve a enviar
    // si varía más de un 0,1 %, si cambia el ritmo o si entra o sale de cero.
    const {sent}=this
    const set=(slot,value,k=.05)=>{
      const last=sent.get(slot)
      if(!last)sent.set(slot,{value,k})
      else{
        if(last.k===k && (value===0)===(last.value===0) &&
           Math.abs(value-last.value)<=Math.abs(last.value)*.001)return
        last.value=value;last.k=k
      }
      slot.setTargetAtTime(value,t,k)
    }
    // Derrapando con gas las ruedas patinan y el motor se queda arriba.
    const patina=sim.drive && !c.bus && !sim.room && c.chassis?.patinaje||0
    const limite=patina*smooth(.84,.96,c.rev)
    set(this.golpeteo.gain,limite*.085)
    set(this.vaiven.gain,limite*46)
    // El motor del coupé sale de una grabación. Los demás coches, los
    // autobuses y los taxis usan el sintético, que también cubre mientras
    // llega el banco.
    const gas=c.speed<-.04?-input.forward:input.forward
    const coupe=!c.bus && !c.work && !personal(c)
    // Sólo se levanta el pie al subir de marcha.
    if(c.gear!==this.marcha){this.sube=c.gear>this.marcha;this.marcha=c.gear}
    const libre=!sim.skate && !sim.voyage && !sim.passenger && !sim.room,cerca=coupe && libre
    this.motor.update(cerca?{
      rev:c.rev,gas:input.brake?0:Math.max(0,gas),patina,limite,cambio:this.sube && c.chassis?.shift>0,
      dentro:sim.view===2,lejos:sim.drive?null:sim.toCar
    }:null)
    const grabado=coupe && this.motor.listo,limpio=grabado && cerca && sim.drive
    // El claxon va en el mismo banco y lo comparten todos los coches,
    // también los del tráfico.
    this.coche=libre && sim.drive && !c.bus
    if(this.coche || sim.traffic?.enabled)this.motor.cargar()
    this.claxon.update(this.coche && input.horn,sim.view===2)
    this.ajenos.update(sim.room || sim.passenger || sim.voyage?[]:sim.traffic?.pitidos?.activos||[],this.motor.buffers.claxon,sim)
    set(this.wind.filter.frequency,limpio?900:360,.3)
    set(this.graves.frequency,limpio?260:20,.3)
    const water=fountainSound(sim)
    if(water){
      if(!this.water){
        const stereo=this.ctx.createStereoPanner?.()
        stereo?.connect(this.master)
        this.water=this.bed(1560,'bandpass',stereo)
        this.water.pan=stereo?.pan
      }
      if(this.water.pan)set(this.water.pan,water.pan,.071)
      set(this.water.gain,water.gain,.113)
    }else if(this.water && this.byWater)set(this.water.gain,0,.113)
    this.byWater=!!water
    set(this.electric.gain,sim.scooter || sim.kart?smooth(.036,2.1,v)*(input.forward>.28?.029:.011):0)
    set(this.rotor.frequency,122+v*63.1,.035)
    if(sim.skate){
      const {speed,air,turn,distance}=sim.skate
      const contact=air?0:smooth(.15,7,speed)
      set(this.master.gain,.58)
      for(const bed of [this.surf.gain,this.engine.gain])set(bed,0)
      set(this.wind.gain,.027+speed*.006)
      set(this.road.gain,contact*(.134+.018*Math.sin(distance*10)),.018)
      set(this.skid.gain,contact*Math.abs(turn)*.059,.028)
      return
    }
    if(sim.voyage){
      const flow=sim.voyage.speed/8
      set(this.master.gain,.58)
      for(const bed of [this.skid.gain,this.engine.gain,this.road.gain])set(bed,0)
      set(this.wind.gain,.046+flow*.119)
      set(this.surf.gain,.107+.058*Math.sin(sim.time*1.427)+flow*.134,.19)
      return
    }
    if(sim.passenger || sim.drive && c.bus){
      const a=sim.passenger?.vehicle||{bus:true,line:c.line,articulated:c.articulated,speed:Math.abs(c.speed)}
      const inside=sim.passenger?sim.passenger.view!==1:sim.view===2,k=inside?.84:1
      const micro=a.bus && a.line===1,electric=a.bus && !a.articulated && !micro
      set(this.master.gain,.58)
      for(const bed of [this.skid.gain,this.surf.gain])set(bed,0)
      const pitch=micro?27+Math.min(57,a.speed*4.6):34+Math.min(63,a.speed*3.3)
      for(const {osc,multiple} of this.notes)set(osc.frequency,pitch*multiple)
      set(this.motorFilter.frequency,micro?(inside?284:463):inside?183:314)
      set(this.engine.gain,(electric?.029:.112+.003*a.speed)*k)
      set(this.wind.gain,(.016+.0021*a.speed)*k)
      set(this.road.gain,.009+.011*a.speed*k)
      set(this.electric.gain,electric?smooth(.66,6,a.speed)*.024:0)
      set(this.rotor.frequency,183+a.speed*43,.049)
      return
    }
    if(sim.room){
      set(this.master.gain,.58)
      for(const bed of [this.engine.gain,this.skid.gain])set(bed,0)
      set(this.surf.gain,mill?mill.flow*.136:0)
      set(this.road.gain,mill?mill.speed*.061:0)
      set(this.wind.gain,sim.roomState?.playing?0:sim.room.id===30?.048:.014)
      return
    }
    const driver=sim.drive
    const throttle=driver?Math.abs(input.forward):0
    const rpm=38+152*c.rev+31*limite+Math.sin(sim.time*18)*.47
    set(this.master.gain,.58)
    for(const {osc,multiple} of this.notes)set(osc.frequency,rpm*multiple*(personal(c)?.pitch||1))
    set(this.engine.gain,grabado?0:driver?.105+.16*throttle+.094*c.rev+.045*patina:.069/(1+sim.toCar*.35))
    set(this.motorFilter.frequency,143+rpm*2+throttle*263+patina*480)
    set(this.wind.gain,limpio?.02+.08*(v/45)**1.5:.038+(sim.rider?.149*v/6.95:.25*v/45))
    const wash=sim.city?.tunnel
    set(this.road.gain,wash?.active?.175+.031*Math.sin(sim.time*9.6):driver?.12*v/45:sim.rider?.081*v/6.95:.003)
    set(this.skid.gain,driver?smooth(1.43,5.22,c.slide+(input.brake?v*.22:0))*.27:0)
    const beach=coastZ(sim.player.x)-sim.player.z
    set(this.surf.gain,(1-smooth(5,192,Math.abs(beach)))*(.139+.087*Math.sin(sim.time*.597)),.25)
  }
}
