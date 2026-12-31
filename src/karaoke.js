import { performer } from './actuacion.js'
import { encuadre, repetir } from './deporte-sala.js'
import { posicion } from './interior-deporte.js'
import { cantar, ensayar, medioPulso, notas, preparar } from './karaoke-ritmo.js'
import { mul, pose, smooth } from './math.js'

export const microfono={nombre:'Luces en la Rambla',tipo:'karaoke',accion:'Cantar en Brutus',
  u:-.519,v:-4.052,nivel:3.24,acceso:[-.517,-2.974,1.083],color:0x68edd3}

function pulsar(p,sim){
  if(p.fin)return repetir(sim)
  if(cantar(p) && p.aciertos)sim.event('palmaBrutus',p.racha)
}

function paso(p,dt,input,sim){
  if(p.espera || p.fin)return
  ensayar(p,dt,k=>sim.event('pulsoBrutus',k))
  if(p.fin){
    const marcas=sim.roomState.marcas
    p.mejor=marcas.karaoke=Math.max(marcas.karaoke||0,p.aciertos)
    if(p.aciertos===notas)sim.event('arrived',.61)
  }
}

function camara(p,r,hour,aspect){
  const u=p.side?-1.693:.237,z=p.side?2.395:4.826
  const ancho=p.side?.674:1.034,alto=p.side?.543:1.218
  const fov=2*Math.atan(Math.max(ancho/aspect,alto)/Math.hypot(u,z)*1.198)
  return encuadre(r,p.sitio,hour,[u,p.side?1.646:1.542,z],[0,p.side?1.383:1.157,0],fov)
}

// La mano derecha acompaña el pulso sobre el pie de micro. Los pies
// permanecen apoyados mientras la mano libre marca las entradas.
export function posturaBrutus(p){
  const t=p.tiempo,b=t*Math.PI/medioPulso
  const aire=Math.sin(b*.5),golpe=Math.cos(b)
  const gesto=1-smooth(.036,.314,t-p.ultimoToque)
  const brazo=p.fin?.68:gesto
  const hip=[.048*aire,.918-.019*golpe,0]
  const torso=pose(...hip,-.062*aire,-.037-.06*gesto,-.033*aire)
  const head=pose(0,.619,-.026,.117*Math.sin(b*.125),-.019+.057*golpe,.045*aire)
  return {hip,yaw:0,torso,head,limbs(s){
    const ankle=[s*.157,.087,s*.067]
    const wrist=s>0?[.037,1.276,-.225]:[-.385-.131*brazo,1.113+.355*brazo+.082*aire,-.179-.073*brazo]
    return {ankle,foot:[.116*s,0],wrist,grip:s>0,hand:pose(...wrist,-s*.287,s>0?1.371:.914+brazo),
      elbowPole:[.826*s,-.965,.217]}
  }}
}

function actores(items,people,camera){
  const p=camera.roomState?.practica
  if(!p)return false
  const base=mul(posicion(camera.room,p.sitio),pose(0,0,0,Math.PI))
  items.push({mesh:people.shadow,model:base,blend:true})
  performer(items,people.rigs[0],p.tiempo,base,posturaBrutus(p))
  return true
}

export const karaoke={
  modo:'karaoke',puestos:[microfono],salir:'Dejar el micrófono',inicio:preparar,
  pulsar,paso,camara,actores
}
