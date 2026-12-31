import { performer } from './actuacion.js'
import { point, pose, smooth } from './math.js'

// Cada paso dura medio segundo. La pierna que soporta el peso
// se queda plantada mientras la otra marca la punta y retrocede.
export function pasoDeBaile(t,fase=0,estilo=0){
  const pulso=t*2+fase,medio=pulso*Math.PI
  const apoyo=Math.sin(medio),rebote=Math.cos(medio*2),ritmo=Math.sin(medio*2)
  const giro=.132*Math.sin(medio+.55)
  const hip=[.086*apoyo,.913-.026*rebote,.022*ritmo]
  const torso=pose(...hip,-.211*Math.sin(medio-.04),-.064+.029*ritmo,.061*apoyo)
  const head=pose(0,.613,-.026,.146*Math.sin(medio*.25),.068+.087*rebote,-.063*apoyo)
  const vuelta=(pulso+estilo*2)%16
  const alza=smooth(7,8.4,vuelta)-smooth(11.25,12.41,vuelta)
  return {hip,yaw:giro,torso,head,limbs(s){
    const punta=Math.max(0,-s*apoyo)
    const ankle=[s*(.147+.066*punta),.087+.078*punta,.103*punta*Math.cos(medio*.5)]
    const arriba=estilo%3===2 || (estilo%2?1:-1)===s?alza:0
    const a=1.062+s*.479*apoyo+.154*ritmo+1.42*arriba
    const c=point(torso,[s*.175,.433,0])
    const radio=.336+.078*arriba+.038*rebote
    const wrist=[c[0]+s*(.142+.058*Math.sin(medio*.5)),c[1]-radio*Math.cos(a),c[2]-radio*Math.sin(a)]
    return {ankle,foot:[giro+s*(.135+.19*punta),-.218*punta],wrist,hand:pose(...wrist,-s*.309,a),
      elbowPole:[.89*s,-.696,.37]}
  }}
}

export function bailar(items,people,p,t,camera){
  if(!p.style && camera.hideActor && !camera.inside)return
  const {x,y,z,yaw,style=0,phase=0}=p
  const base=pose(x,y,z,yaw)
  const escala=style?1+.047*Math.sin(2.708*style):1
  if(style)for(let i=0;i<12;i++)base[i]*=escala
  const postura=pasoDeBaile(t,phase,style)
  postura.first=!style && !!camera.inside
  if(!postura.first)items.push({mesh:people.shadow,model:base,blend:true})
  performer(items,people.rigAt(p,style),t,base,postura)
}

// Un giro de muñeca sobre el mezclador cuando se pulsa desde el
// centro de la cabina. Si el personaje se aleja sigue andando sin salto.
export function moverMezcla(items,people,sim,camera){
  const {x,y,z,yaw}=sim.walker
  const t=sim.time-camera.roomState.inicioMezcla
  if(!(t>=0 && t<.881) || camera.hideActor && !camera.inside)return false
  const [u,v]=sim.room.local(x,z)
  if(Math.abs(u)>.331 || v< -6.276 || v> -5.878 || Math.cos(yaw-sim.room.yaw)>-.91)return false
  const k=smooth(0,.274,t)-smooth(.503,.881,t)
  const hip=[.026*k,.947-.044*k,0],torso=pose(...hip,-.092*k,-.045-.313*k,.018*k)
  const postura={hip,torso,yaw:0,head:pose(0,.613,-.026,-.143*k,-.281*k),first:!!camera.inside,
    limbs(s){
      const gesto=s>0?k:k*.36
      const wrist=[s*(.226-.112*gesto),.993+.329*gesto,-.131-.369*gesto]
      return {wrist,hand:pose(...wrist,-s*.336,1.224*gesto),
        ankle:[s*.147,.087,.058*s],foot:[s*.115,0]}
    }}
  const base=pose(x,y,z,yaw)
  if(!postura.first)items.push({mesh:people.shadow,model:base,blend:true})
  performer(items,people.rigs[0],sim.time,base,postura)
  return true
}

export function movimientoClub(e,dt,sim){
  if(!e.bailando)return
  const {x,z,jump}=sim.walker
  if(jump>.012 || (x-e.x)**2+(z-e.z)**2>.07**2)e.bailando=false
}

function cabina(u,v){return Math.abs(u)<2.141 && v<-5.451}
export function accionClub(e,u,v){
  if(e.bailando)return 'Dejar de bailar'
  if(cabina(u,v))return ['Mezclar percusión','Añadir el bajo','Volver a la mezcla completa'][e.mezcla]
  if(Math.abs(u)<2.687 && v>-3.298 && v<3.784)return 'Bailar'
}

export function usarClub(e,sim){
  const {x,z}=sim.walker
  if(cabina(...sim.room.local(x,z))){
    e.inicioMezcla=sim.time
    e.mezcla=(e.mezcla+1)%3
    return ['Palo Santo · Mezcla completa','Palo Santo · Solo percusión','Palo Santo · Percusión y bajo'][e.mezcla]
  }
  e.bailando=!e.bailando
  if(e.bailando){
    // La última zancada todavía lleva impulso cuando se pulsa F.
    // Cerrar la marcha antes de fijar el punto de apoyo del baile.
    sim.walker.vx=sim.walker.vz=sim.walker.speed=0
    e.x=x;e.z=z
    return 'Muévete para volver a caminar.'
  }
}

// Ocho corcheas por compás. El mismo reloj de simulación gobierna
// las manos, los platos, la iluminación y la síntesis del juego.
const bajo=[55,0,82.407,0,0,73.416,55,0,65.406,0,0,98,0,82.407,0,73.416]
export function mezclaClub(sound,pulso,e){
  const i=pulso%16
  if(i%2===0)sound.hit(157,.164,.293,false,'sine',.288)
  else sound.hit(7987,.026,i%8===7?.17:.082,true)
  if(i%4===2)sound.hit(2644,.042,.127,true)
  if(i===7 || i===12)sound.hit(431,.038,.115,false,'triangle',.662,.123)
  if(e.mezcla===1)return
  if(bajo[i])sound.hit(bajo[i],.073,.347,false,'triangle',.993,.031)
  if(!e.mezcla && (i===3 || i===5 || i===10 || i===15)){
    const acorde=i>7?[261.63,392,493.88]:[220,329.63,392]
    for(const f of acorde)sound.hit(f,.018,.438,false,'sine',1.001)
  }
}
