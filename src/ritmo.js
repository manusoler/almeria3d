// Deadlines follow the display clock. Keeping the fractional error avoids
// cutting e.g. a 30 fps target to 24 fps on a 144 Hz screen until the
// refresh rate has been measured.
// Intervalos de requestAnimationFrame con los que se estima el refresco.
const WINDOW=32
export class FramePacer {
  constructor(){
    // La pantalla no cambia al pausar: reset conserva la estimación.
    this.gaps=new Float64Array(WINDOW)
    this.sorted=new Float64Array(WINDOW)
    this.seen=0
    this.prev=-1
    this.hz=0
    this.reset()
  }
  reset(){
    this.next=0
    this.late=false
    this.limit=0
    this.goal=0
    this.every=0
    this.lastAction=null
    this.idle=false
  }
  wake(){this.lastAction=null}
  // Un refresco perdido o un tirón solo alargan el intervalo, y con el
  // dibujo ocupando más de un refresco se alternan uno y dos periodos, de
  // modo que la mediana de toda la ventana saltaría entre ambos. Se toma la
  // mediana de los intervalos de un solo refresco, los que no llegan a vez
  // y media el más corto, y con ella se cuentan los refrescos de cada
  // intervalo: la fluctuación del reloj se cancela al sumar la ventana.
  // Se descartan las esperas de pestaña oculta, pausa o panel.
  measure(now){
    const gap=now-this.prev
    this.prev=now
    if(!(gap>2 && gap<40))return
    this.gaps[this.seen++]=gap
    if(this.seen<WINDOW)return
    this.seen=0
    const sorted=this.sorted
    sorted.set(this.gaps)
    sorted.sort()
    let single=1,time=0,count=0
    while(single<WINDOW && sorted[single]<sorted[0]*1.5)single++
    const one=sorted[single>>1]
    for(const value of sorted){
      time+=value
      count+=Math.round(value/one)
    }
    const hz=1000*count/time
    // Sin este margen el error de cada ventana movería el plazo.
    if(Math.abs(hz-this.hz)>this.hz*.01)this.hz=hz
  }
  // Refrescos entre dibujos cuando el límite no divide la frecuencia de la
  // pantalla, o 0 para repartir los plazos como siempre. A 144 Hz un límite
  // de 60 alternaba esperas de 2 y 3 refrescos: la cámara temblaba con el
  // contador en 60. Se elige la cadencia regular más alta que no pase del
  // límite en más de un 5 %, porque el límite protege la batería y la
  // temperatura: 144 Hz da 48 fps, 165 da 55 y 90 da 45. Si quedara por
  // debajo de 0,7 veces el límite, como a 75 Hz (37,5 fps), pesa más la
  // pérdida de fluidez y se conserva el reparto anterior.
  steps(limit){
    const ratio=this.hz/limit
    if(!(ratio>1.05))return 0
    const whole=Math.round(ratio)
    if(Math.abs(ratio-whole)<=.02*whole)return 0
    const every=Math.ceil(ratio/1.05)
    return ratio/every<.7?0:every
  }
  due(now,mode,active){
    this.measure(now)
    if(active || this.lastAction===null)this.lastAction=now
    const age=now-this.lastAction
    const idle=age>=6000 && (mode==='auto'||mode==='eco')
    const limit=mode==='free'?Infinity:mode==='eco'?(idle?15:30):
      idle?(age>=60000?15:30):60
    const every=this.steps(limit)
    const change=limit!==this.goal || every!==this.every
    this.idle=idle
    this.goal=limit
    this.every=every
    if(every){
      // Contar refrescos desde el último dibujo en vez de acumular plazos:
      // un error de la estimación no llega a desplazar medio refresco y un
      // fotograma perdido retrasa ese dibujo sin desordenar los siguientes.
      // La calidad automática y el guardado reciben el ritmo efectivo.
      const gap=1000/this.hz
      this.limit=this.hz/every
      if(!change && now+gap/2<this.next)return false
      this.next=now+every*gap
      this.late=false
      return true
    }
    this.limit=limit
    // Con el reloj redondeado, el mismo refresco puede adelantarse unas
    // veces 0,63 ms y otras 0,67. Tras esperar un refresco más, reducir la
    // tolerancia para no alternar intervalos de 50 y 16,7 ms a 30 fps.
    if(!change && now+(this.late ? .15 : .65)<this.next)return false
    const period=1000/limit
    if(change || now-this.next>=period)this.next=now
    this.late=now-this.next>1
    this.next+=period
    return true
  }
}

export function inMotion(sim,keys){
  if(sim.cabalgata)return !sim.cabalgata.pausa && !sim.cabalgata.mapa && sim.cabalgata.d<sim.cabalgata.ruta.total
  const seat=sim.player.bench?.seat
  const hop=sim.rayuela?.phase
  return !!(keys.forward || keys.right || keys.turn || keys.lookX || keys.lookY ||
    keys.brake || keys.back || Math.abs(sim.player.speed)>.05 || sim.transfer || sim.humo?.n ||
    seat?.exercise || seat?.swing || seat?.cafe || seat?.bars ||
    sim.roomState?.practica && !sim.roomState.practica.fin ||
    sim.roomState?.piano && sim.roomState.mode==='listen' || sim.roomState?.conductor && sim.roomState.mode==='play' ||
    sim.passenger || sim.ride || sim.voyage && !sim.voyage.finish ||
    hop==='aim' && !sim.calm || hop==='throw' || hop==='hop' || hop==='reach' ||
    sim.penalties && sim.penalties.phase!=='finished' || sim.skate || sim.agility && !sim.agility.finish || sim.training && !sim.training.finish ||
    sim.neighbours.message || sim.neighbours.near?.sport)
}
