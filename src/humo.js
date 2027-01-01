import { halfTrack } from './body-spec.js'
import { clamp,len2,mix,random,smooth } from './math.js'

// Humo de los neumáticos. La goma se calienta con el trabajo de rozamiento y
// cuanto más caliente está, más humo suelta: por eso empieza como un hilo y
// tarda unos segundos en ser una nube. Cada bocanada es una térmica que
// arrastra el aire de alrededor. Al crecer reparte entre más aire su impulso,
// su calor y su humo, de modo que se frena, sube cada vez más despacio y se
// aclara sin tener que fijar ninguna de esas curvas a mano.
const tope=208,subpaso=1/50
// Segundos que tarda la goma en acercarse a su temperatura de equilibrio.
const inercia=2.5
// Fracción de la velocidad relativa con la que una térmica engulle aire.
const arrastre=.16
// Brisa suave de mar a tierra, en m/s.
const brisa=[.38,-.84]

export class Humo{
  constructor(){
    this.bocanadas=[]
    this.calor=[0,0]
    this.ruedas=[null,null]
    this.cuenta=[0,0]
    this.azar=random(5077)
    this.serie=0
    this.tiempo=0
  }
  get n(){return this.bocanadas.length}
  soltar(i){
    this.ruedas[i]=null
    this.cuenta[i]=0
  }
  // Cada bocanada cubre el tramo recorrido desde la anterior. A velocidad de
  // carretera se estira y la estela no se ve como una fila de bolas.
  emitir(i,x,y,z,vx,vz,fuerza,ritmo){
    const {azar,bocanadas}=this
    const previa=this.ruedas[i]||{x,z}
    let dx=x-previa.x,dz=z-previa.z,largo=len2(dx,dz)
    if(largo>4)dx=dz=largo=0
    this.ruedas[i]={x,z}
    const r=mix(.15,.32,fuerza)*(.85+.3*azar())
    const p={
      x:x-dx*.5,y:y+r*.7,z:z-dz*.5,suelo:y,
      vx:vx+(azar()-.5)*1.5,vy:.3+.8*azar(),vz:vz+(azar()-.5)*1.5,
      r,largo:largo*.5,ex:largo>.01?dx/largo:1,ez:largo>.01?dz/largo:0,
      // La goma humea pasados los doscientos grados. Es la diferencia de
      // temperatura con el aire, en proporción a la absoluta.
      flota:.62,
      // Extinción por volumen. Al dividir entre el volumen queda en 1/m.
      masa:1.35*fuerza*14/ritmo,
      difusion:mix(.06,.33,fuerza),
      edad:0,vida:mix(1.3,5.8,fuerza)*(.8+.4*azar()),
      semilla:azar(),serie:this.serie++,quieta:0
    }
    if(bocanadas.length<tope)bocanadas.push(p)
    else{
      // Sin sitio, ceder el de la más gastada, que ya apenas se ve.
      let vieja=0
      for(let k=1;k<tope;k++)
        if(bocanadas[k].edad/bocanadas[k].vida>bocanadas[vieja].edad/bocanadas[vieja].vida)vieja=k
      bocanadas[vieja]=p
    }
  }
  avanzar(dt,sim){
    this.tiempo+=dt
    for(let i=0;i<2;i++)this.calor[i]*=Math.exp(-dt/inercia)
    if(!this.n)return
    const pasos=Math.min(12,Math.ceil(dt/subpaso))
    for(let i=0;i<pasos;i++)this.mover(dt/pasos,sim)
  }
  mover(dt,sim){
    const {bocanadas}=this,c=sim.car,t=this.tiempo
    const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),lado=c.chassis?.side||0
    const cx=sn*c.speed+cs*lado,cz=sn*lado-cs*c.speed
    for(let i=bocanadas.length-1;i>=0;i--){
      const p=bocanadas[i]
      p.edad+=dt
      if(p.edad>=p.vida){
        bocanadas[i]=bocanadas[bocanadas.length-1]
        bocanadas.pop()
        continue
      }
      // El aire: brisa más fuerte con la altura, remolinos y rebufo del
      // coche. Los senos cruzados forman un campo sin fuentes ni sumideros,
      // así que revuelven el humo sin comprimirlo.
      const alto=p.y-p.suelo,viento=.42+.58*smooth(0,3.5,alto)
      const a=p.x*.9+t*.37,b=p.y*1.1-t*.29,d=p.z*.9+t*.43
      let ux=brisa[0]*viento+.34*(Math.sin(d)+Math.cos(b))
      let uy=.2*(Math.sin(a)+Math.cos(d))
      let uz=brisa[1]*viento+.34*(Math.sin(b)+Math.cos(a))
      const lejos=(p.x-c.x)**2+(p.z-c.z)**2
      if(lejos<20){
        const k=.6*Math.exp(-lejos/3.6)
        ux=mix(ux,cx,k);uz=mix(uz,cz,k)
      }
      const rel=Math.hypot(p.vx-ux,p.vy-uy,p.vz-uz)
      const antes=p.r*p.r*(p.r+p.largo)
      p.r+=(arrastre*rel+p.difusion/p.r)*dt
      const f=antes/(p.r*p.r*(p.r+p.largo))
      p.vx=ux+(p.vx-ux)*f
      p.vy=uy+(p.vy-uy)*f+9.81*p.flota*dt
      p.vz=uz+(p.vz-uz)*f
      p.flota*=f
      const x=p.x,z=p.z
      if(p.quieta>0)p.quieta-=dt
      else{p.x+=p.vx*dt;p.z+=p.vz*dt}
      p.y+=p.vy*dt
      // Contra el suelo no puede bajar: se aplasta y se extiende.
      const minimo=p.suelo+p.r*.5
      if(p.y<minimo){p.y=minimo;p.vy=Math.max(0,p.vy)}
      // Una fachada detiene la nube, que sigue creciendo y subiendo pegada
      // a ella. Repartir la consulta: no hace falta en todos los pasos.
      if((p.serie+(t*50|0))%4===0 && sim.city?.buildingAt?.(p.x,p.z,.1,alto)){
        p.x=x-p.vx*dt*3;p.z=z-p.vz*dt*3
        p.vx=p.vz=0
        p.quieta=.5
      }
    }
  }
}

// Extinción en 1/m de una bocanada. Aparece y se deshace sin saltos.
export function densidad(p){
  const vida=smooth(0,.07,p.edad)*(1-smooth(.55,1,p.edad/p.vida))
  return p.masa*vida/(p.r*p.r*(p.r+p.largo))
}

// Las dos ruedas traseras. Sólo humean si patinan con el acelerador pisado.
// En tierra, césped o arena la goma no llega a calentarse.
export function quemar(sim,c,s,b,grip,dt){
  const h=sim.humo
  if(!h)return
  const gas=s.patinaje,firme=smooth(.48,.86,grip)
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),giro=9*gas
  for(let i=0;i<2;i++){
    const x=(i?1:-1)*halfTrack(b,false),z=b.rear
    const lateral=s.side-s.yawRate*z,avance=c.speed-s.yawRate*x
    // La rueda exterior soporta más peso y quema más goma.
    const carga=1+.15*(i?-1:1)*clamp(s.yawRate,-1,1)
    const trabajo=gas*firme*carga*Math.min(1,Math.hypot(lateral,giro)/11)
    h.calor[i]=Math.min(1,h.calor[i]+1.2*trabajo*dt/inercia)
    const fuerza=smooth(.05,1,h.calor[i])*Math.sqrt(gas)*firme
    if(gas<.05 || fuerza<.012){h.soltar(i);continue}
    const ritmo=mix(9,15,fuerza)
    const px=c.x+x*cs-z*sn,pz=c.z+x*sn+z*cs
    h.ruedas[i]??={x:px,z:pz}
    h.cuenta[i]+=dt*ritmo
    if(h.cuenta[i]<1)continue
    h.cuenta[i]%=1
    // El humo sale con parte de la velocidad del coche, y la banda de
    // rodadura lo lanza hacia atrás mientras patina.
    const f=avance*.3-giro*.32,l=lateral*.3
    h.emitir(i,px,s.heights[i+2],pz,sn*f+cs*l,sn*l-cs*f,fuerza,ritmo)
  }
}
