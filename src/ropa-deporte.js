import { M, Mesh, tint } from './mesh.js'
import { flexible } from './limbs.js'
import { shin, sleeve, sneaker, thigh, torso } from './ropa.js'
import { letters } from './lettering.js'
import { interp, patch } from './surface.js'

const equipacion=new WeakMap()

function gato(m,c){
  const goma=0x202129
  m.loft([[-.084,.039,.079,0,-.045],[-.078,.047,.107,0,-.054],[-.059,.054,.124,0,-.054],
    [-.038,.052,.125,0,-.054],[-.034,.049,.119,0,-.053]],goma,M.rubber,14)
  m.loft([[-.038,.051,.118,0,-.053],[-.023,.053,.113,0,-.049],[.008,.052,.091,0,-.027],
    [.031,.047,.061,0,-.004],[.044,.045,.054]],c,M.cloth,12)
  m.loft([[-.042,.042,.063,0,-.112],[-.018,.043,.059,0,-.111],
    [.003,.033,.037,0,-.098]],goma,M.rubber,12)
  m.loft([[.024,.049,.058],[.042,.048,.056],[.051,.045,.052]],goma,M.rubber,10)
  for(const z of [-.078,-.044])
    m.tube([-.046,.008,z],[.046,.01,z-.015],.012,.014,goma,M.rubber,6)
  m.box(0,.039,.051,.016,.063,.021,tint(c,.73),M.cloth)
}

function camiseta(m,look,modo){
  const perfil=torso(m,look).map(a=>[a[0],a[1],a[2],a[4]||0])
  const futbol=look.kit,climb=modo==='escalada'
  const blanco=0xfffcf4,azul=0x102335,rojo=0xca1c2a
  // Tanto el dorsal como la tinta siguen la curva del pecho. Una letra
  // plana de lado a lado se escondería bajo la tela al flexionar el tronco.
  for(const s of futbol?[1]:[-1,1]){
    function tela(x,y,d){
      const radio=interp(perfil,y,1),fondo=interp(perfil,y,2)
      const z=fondo*Math.sqrt(Math.max(0,1-(x/radio)**2))
      return [x,y,interp(perfil,y,3)+s*(z+d)]
    }
    const tinta={
      quad(a,b,c,d,color,material,[u0,v0,u1,v1]){
        const w=b[0]-a[0],h=d[1]-a[1]
        patch(m,(u,v)=>tela(a[0]+u*w,a[1]+v*h,.011),
          Math.ceil(Math.abs(w)/.029),Math.ceil(h/.025),color,material,false,undefined,
          (u,v)=>[u0+(u1-u0)*u,v1+(v0-v1)*v])
      }
    }
    if(modo==='pista' || futbol){
      const ancho=futbol?.217:.231,y=futbol?.219:.262
      const banda=(b,h,c)=>patch(m,(u,v)=>tela(s*ancho*(u-.5),b+v*h,.007),10,Math.ceil(h/.022),c,M.cloth)
      banda(y,.421-y,blanco)
      banda(.421,.041,futbol?rojo:azul)
      letters(tinta,'ALMERÍA',[0,.442,0],[s,0],.198,.044,blanco)
      letters(tinta,futbol?'11':String(100+look.index),[0,(y+.421)*.5,0],[s,0],.196,futbol?.21:.137,azul)
    }else{
      const claro=[2,5,7].includes(look.index) || look.shirt===0xe3aa43
      const color=claro?azul:blanco
      if(s>0)letters(tinta,climb?'CLIMBBOX':'O3',[0,.374,0],[s,0],.246,climb?.061:.131,color)
      else letters(tinta,climb?'CB':'O3',[-.072,.403,0],[s,0],.083,.062,color)
    }
  }
}

// Solo cambia el vestuario. Cara, manos, postura y talla coinciden con la
// figura que se ve en la calle. Cada equipación se crea solo al utilizarla.
export function deportista(people,estilo,modo){
  if(!equipacion.has(people))equipacion.set(people,new Map())
  const cache=equipacion.get(people),clave=modo+estilo
  if(cache.has(clave))return cache.get(clave)
  const base=people.rigs[estilo],climb=modo==='escalada'
  const futbol=modo==='penaltis'
  const color=futbol?0xc6212c:estilo===2 || estilo===8?0x343b51:estilo===5?0x573f5a:0x202733
  const shorts=modo==='pista' || modo==='crossfit' && ![5,7].includes(estilo)
  const look={...base.look,denim:false,trousers:color,cloth:[4,color,.1,.818,.089,.812],shorts}
  if(futbol)Object.assign(look,{kit:true,shirt:color,sleeve:[4,color],jacketEdge:color,shoes:0x222432})
  function mesh(draw){
    const m=new Mesh()
    draw(m)
    return people.renderer.upload(m)
  }
  const rig={...base,look,chest:mesh(m=>camiseta(m,look,modo))}
  if(base.trouser)rig.trouser=flexible(people.renderer,m=>thigh(m,look,true),.451,.124)
  else{
    rig.upper=mesh(m=>thigh(m,look))
    rig.shin=mesh(m=>shin(m,look))
  }
  if(climb)rig.foot=mesh(m=>gato(m,estilo?0x36b8b2:0xffae33))
  if(futbol){
    rig.foot=mesh(m=>sneaker(m,look))
    if(base.sleeve)rig.sleeve=flexible(people.renderer,m=>sleeve(m,look,true),.29,.096)
    else rig.arm=mesh(m=>sleeve(m,look))
  }
  cache.set(clave,rig)
  return rig
}
