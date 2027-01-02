// Estable reutiliza Fluido y el primer escalón de resolución que ya
// prueba Automático. La elección explícita permite bajar también el atlas.
export function surfacePlan(quality,options,gl,level,memory){
  const stable=quality==='stable'
  const light=stable || options.has('ligero') || !options.has('hd') && (quality==='0' ||
    quality==='auto' && (!gl || level===0 || memory<=4))
  const normal=light?512:1024
  return {light,normal,size:stable?256:normal}
}

// En Automático se parte del perfil del dispositivo. Por debajo de Fluido
// solo cambia la resolución, en los mismos tres pasos del 85 % de cada lado.
export class AdaptiveQuality {
  // `sharp` permite pasos por encima del perfil máximo que solo amplían
  // el tope de píxeles. En un móvil el perfil no pasa de Fluido, pero una
  // pantalla densa con ritmo de sobra puede dibujar más nítida.
  constructor(maximum,software=false,sharp=0){
    this.maximum=this.step=maximum
    this.software=software
    this.sharp=sharp
    this.trial=this.active=0
    this.retries=new Map()
    this.reset()
  }
  get level(){return Math.max(0,Math.min(this.step,this.maximum))}
  get sharper(){return Math.max(0,this.step-this.maximum)}
  get scale(){return .85**Math.max(0,-this.step)}
  get reduced(){return this.step<this.maximum}

  clearWindow(){
    this.frames=this.elapsed=this.longest=this.work=this.loading=0
    this.recentFrames=this.recentTime=0
    this.streaming=false
  }
  // Las pausas cortan las rachas, pero no anulan la espera tras una
  // subida fallida ni cambian el perfil que ya se ve en pantalla.
  reset(){
    this.clearWindow()
    this.slow=this.fast=0
  }
  change(delta){
    this.step+=delta
    this.reset()
    return true
  }
  // dt incluye la espera del limitador. work mide en segundos la simulación
  // y el envío del dibujo anterior, sin pedir a la GPU que se sincronice.
  sample(dt,work,limit,pending,driving=false){
    // Una llegada con calles pendientes corta las rachas. Si el coche
    // avanza, la carga forma parte de la conducción y puede justificar
    // una bajada, pero todavía no hay margen para subir la calidad.
    if(pending){
      this.fast=0
      if(!driving){
        this.loading+=dt
        if(this.loading>.5)this.reset()
        return false
      }
      this.streaming=true
    }
    this.loading=0
    // Conservar aparte los últimos 750 ms del tramo de dos segundos.
    // Si la escena ya se aligeró, evitar una bajada a destiempo.
    if(this.elapsed>=1.25){
      this.recentFrames++
      this.recentTime+=dt
    }
    this.frames++
    this.elapsed+=dt
    this.longest=Math.max(dt,this.longest)
    this.work+=work
    if(this.elapsed<2 || this.frames<2)return false

    // Descartar el peor intervalo para bajar. Redondear a la milésima
    // evita que sumar 48 veces 1/24 s dé una tasa inferior a 24 fps.
    const fps=Math.round(1000*(this.frames-1)/(this.elapsed-this.longest))/1000
    const recent=this.recentTime?this.recentFrames/this.recentTime:0
    // Para subir cuentan todos los intervalos. Reservar más margen al
    // ampliar también las distancias, las sombras y los reflejos.
    const spare=!this.streaming && this.frames/this.elapsed>=Math.min(48,limit*.95) && this.longest<.1 &&
      this.work/this.frames*Math.min(60,limit)<(this.step<0 ? .6 : .45)
    const preparing=this.streaming
    this.active+=this.elapsed
    this.clearWindow()
    if(this.trial){
      // WebGL puede tardar más que el envío de sus órdenes. Comprobar el
      // ritmo real al recuperar detalle y espaciar los intentos fallidos.
      // En los perfiles altos la subida debe quedar por encima del ritmo
      // que después provocaría otra bajada.
      if(fps<Math.min(this.step>0?45:40,limit*.92)){
        // Esperar 1, 2 o 4 minutos de juego solo en el escalón que falló.
        const delay=Math.min(240,(this.retries.get(this.step)?.delay??30)*2)
        this.retries.set(this.step,{delay,after:this.active+delay})
        this.trial=0
        return this.change(-1)
      }
      this.trial--
      if(!this.trial)this.retries.delete(this.step)
    }
    // Con calles todavía en preparación, bajar los píxeles apenas
    // alivia el trabajo de la CPU. Aplicar los márgenes que ya usa el
    // modo por software. Primero distancia y sombras, después resolución.
    // Por encima de Fluido el detalle añadido no compensa ir a menos de
    // 42 fps con un límite de 60: Equilibrado o Fluido se ven más suaves.
    const minimum=Math.min(this.software || preparing?(this.step>0?24:15):this.step>0?42:28,limit*.8)
    this.slow=fps<minimum?this.slow+1:0
    // Si acaba de mejorar, esperar un tramo más. Tres tramos lentos
    // seguidos pesan más que una recuperación breve al final de cada uno.
    if(this.step>-3 && this.slow>=2 && (recent<minimum || this.slow>=3))return this.change(-1)
    // Con el límite de Ahorro no se gasta batería en más píxeles.
    this.fast=(this.reduced || this.step<this.maximum+this.sharp && limit>=48) && spare?this.fast+1:0
    if(this.fast>=6 && this.active>=(this.retries.get(this.step+1)?.after??0)){
      this.trial=3
      return this.change(1)
    }
    return false
  }
}

// Cambiar una dimensión de un lienzo ya reserva su nueva superficie.
// Al girar el móvil, acortar primero el lado que disminuye para evitar
// un paso intermedio con los dos lados largos.
export function resizeCanvas(canvas,width,height){
  if(height<canvas.height)canvas.height=height
  if(width!==canvas.width)canvas.width=width
  if(height!==canvas.height)canvas.height=height
}
