import { clamp } from './math.js'

// El eje largo es Z. El azul defiende el fondo cercano y chuta hacia
// −Z. Medidas del campo a ras de suelo, comunes al modelo y la física.
export const campo={x:.352,z:.653,radio:.019,meta:.122,alto:.819,eje:.087}
export const mesaRock={nombre:'Futbolín',tipo:'futbolin',u:-.194,v:-1.977,yaw:0,
  acceso:[-1.524,-1.977,.842],accion:'Jugar al futbolín',color:0x55daed,meta:3}

function linea(equipo,z,n,paso,recorrido){
  const centros=Array.from({length:n},(_,i)=>(i-(n-1)/2)*paso)
  return {equipo,z,centros,recorrido}
}

// Las barras alternan entre los dos equipos. Cada extremo mantiene
// tope y holgura incluso en las líneas de cinco jugadores.
export const barras=[
  linea(1,-.563,1,0,.159),linea(1,-.408,2,.28,.158),
  linea(0,-.243,3,.203,.107),linea(1,-.081,5,.127,.062),
  linea(0,.081,5,.127,.062),linea(1,.243,3,.203,.107),
  linea(0,.408,2,.28,.158),linea(0,.563,1,0,.159)
]
const {x:ancho,z:fondo,radio,meta}=campo
const demora=.257,dt=1/240

export function inicioFutbolin(sitio=mesaRock,instante=0){
  return {sitio,tiempo:0,resto:0,goles:[0,0],fin:false,espera:0,saque:0,transcurrido:0,
    pelota:{x:0,z:0,vx:0,vz:0},quieta:0,iniciado:false,sonido:0,impacto:0,
    azules:0,velAzul:0,palanca:0,rojos:0,velRoja:0,objetivo:0,reaccion:0,chute:[0,0],turno:Math.floor(instante*53)+1}
}

// Arco corto hacia delante y recuperación. El mismo ángulo determina
// la posición del pie y la inclinación de las figuras de la malla.
export function giroBarra(t,equipo){
  if(t<=0)return 0
  const u=(demora-t)/demora
  const k=u<.33?Math.sin(u*4.76):.5+.5*Math.cos((u-.33)*4.689)
  return (equipo?-1:1)*1.054*k
}

function preparar(p){
  const b=p.pelota
  b.x=0
  b.z=0
  b.vx=b.vz=0
  p.quieta=p.transcurrido=p.azules=p.rojos=p.velAzul=p.velRoja=p.objetivo=p.reaccion=0
  p.chute[0]=p.chute[1]=0
}

export function tirar(p){
  if(p.fin || p.espera>0 || p.chute[0]>0)return
  p.chute[0]=demora
  if(!p.iniciado){
    p.iniciado=true
    p.pelota.vz=-1.195
    p.pelota.vx=p.palanca*.745+p.azules*.651
    p.impacto=.8
  }
  return true
}

function gol(p,lado){
  p.goles[lado]++
  p.fin=p.goles[lado]===p.sitio.meta
  p.espera=1.214
  p.saque=1-lado
  p.pelota.vx=p.pelota.vz=0
  p.pelota.z=(lado?1:-1)*(fondo+.041)
  p.chute[0]=p.chute[1]=0
  p.impacto=2
}

function rebote(p){
  const b=p.pelota
  b.x+=b.vx*dt
  b.z+=b.vz*dt
  const x=ancho-radio,z=fondo-radio
  if(Math.abs(b.x)>x){
    const s=Math.sign(b.x)
    b.x=s*x
    b.vx=-s*Math.abs(b.vx)*.871
    p.impacto=Math.max(p.impacto,Math.abs(b.vx)*.387)
  }
  if(Math.abs(b.z)>z){
    const s=Math.sign(b.z)
    if(Math.abs(b.x)<meta-radio){
      if(Math.abs(b.z)>fondo+radio)gol(p,Number(s>0))
    }else{
      b.z=s*z
      b.vz=-s*Math.abs(b.vz)*.823
      p.impacto=Math.max(p.impacto,Math.abs(b.vz)*.39)
    }
  }
}

function contacto(p,f){
  const b=p.pelota
  if(Math.abs(b.z-f.z)>.127)return
  const e=f.equipo,orientado=e?1:-1,t=p.chute[e]
  const giro=giroBarra(t,e)
  const golpe=t>demora-.107
  // Al subir la bota en la vuelta, la pelota puede pasar debajo.
  if(!golpe && Math.abs(giro)>.755)return
  const z=f.z-.067*Math.sin(giro),dz=b.z-z
  const radioPie=golpe && !e?.041:.035
  if(Math.abs(dz)>=radioPie)return
  const mueve=e?p.rojos:p.azules
  for(const u of f.centros){
    const x=u+f.recorrido*mueve,dx=b.x-x
    if(Math.abs(dx)>=radioPie)continue
    const d=Math.hypot(dx,dz)
    if(d>=radioPie)continue
    const nx=d?dx/d:0,nz=d?dz/d:orientado
    const avance=(e?p.velRoja:p.velAzul)*f.recorrido
    if(golpe && dz*orientado>-.006){
      b.z=z+orientado*(radioPie+.002)
      b.vz=orientado*(e?1.494:1.829)
      b.vx=clamp(b.vx*.163+nx*.917+avance*.777+(e?.184*Math.sin(p.turno*3.745):0),-1.414,1.414)
      p.impacto=1
    }else{
      const llega=(b.vx-avance)*nx+b.vz*nz
      b.x=x+nx*(radioPie+.0001)
      b.z=z+nz*(radioPie+.0001)
      if(llega<0){
        b.vx-=1.593*llega*nx
        b.vz-=1.593*llega*nz
        p.impacto=Math.max(p.impacto,Math.min(.728,-llega*.494))
      }
    }
    return
  }
}

// El rival tiene un tiempo de reacción y límites de recorrido. Sólo
// observa la pelota en cada decisión y no conoce la entrada del jugador.
function rival(p){
  const b=p.pelota
  p.reaccion-=dt
  if(p.reaccion<=0){
    p.turno++
    p.reaccion=.141+.041*Math.cos(4.278*p.turno)
    const futuro=b.z+.079*b.vz
    let cerca=barras[0]
    for(const f of barras)
      if(f.equipo && Math.abs(f.z-futuro)<Math.abs(cerca.z-futuro))cerca=f
    const x=b.x+.047*b.vx+.046*Math.sin(p.turno*1.382)
    let dx=Infinity
    for(const u of cerca.centros)if(Math.abs(x-u)<Math.abs(dx))dx=x-u
    p.objetivo=clamp(dx/cerca.recorrido,-1,1)
    if(!p.chute[1] && Math.abs(futuro-cerca.z)<.149)p.chute[1]=demora
  }
  p.velRoja=clamp((p.objetivo-p.rojos)/dt,-3.29,3.29)
  p.rojos+=p.velRoja*dt
}

function paso(p){
  if(p.fin)return
  if(p.espera>0){
    p.espera=Math.max(0,p.espera-dt)
    if(!p.espera){
      preparar(p)
      p.iniciado=!!p.saque
      if(p.saque){
        p.chute[1]=demora
        p.pelota.vz=1.052
        p.pelota.vx=.423*Math.sin(p.turno)
        p.impacto=.78
      }
    }
    return
  }
  const antes=p.azules
  p.azules=clamp(antes+p.palanca*dt*6.112,-1,1)
  p.velAzul=(p.azules-antes)/dt
  if(!p.iniciado)return
  p.tiempo+=dt
  p.transcurrido+=dt
  rival(p)
  for(const f of barras)contacto(p,f)
  for(let i=0;i<2;i++)p.chute[i]=Math.max(0,p.chute[i]-dt)
  rebote(p)
  if(p.espera)return
  const b=p.pelota
  const velocidad=Math.hypot(b.vx,b.vz)
  // Rodadura y tope de energía en las colisiones con barras móviles.
  const k=Math.min(.99859,2.565/Math.max(.001,velocidad))
  b.vx*=k
  b.vz*=k
  p.quieta=velocidad<.147?p.quieta+dt:0
  if(p.quieta>.816){
    // Una bola parada en una esquina se devuelve al juego hacia
    // el centro. No se mueve el marcador ni se cambia el turno.
    b.vx=b.x>0?-.472:.472
    b.vz=b.z>0?-.745:.745
    p.quieta=0
  }
}

export function avanzarFutbolin(p,tiempo,direccion=0){
  if(p.fin)return
  p.palanca=clamp(direccion,-1,1)
  p.resto+=tiempo
  // El paso fijo mantiene el recorrido incluso en pantalla lenta.
  while(p.resto+1e-10>=dt){
    paso(p)
    p.resto-=dt
  }
}
