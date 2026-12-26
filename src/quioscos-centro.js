import { prism } from './facade.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, offset, pose } from './math.js'
import { M } from './mesh.js'

const acero=0x50575b,marfil=0xfff5df,vidrio=0x364b54,carbon=0x272d2f
const lados=[-1,1]

// Conservar el acceso por el costado y abrir el mostrador hacia el
// paso interior de la acera, a la sombra del voladizo.
function caseta(m,b,city,detalle,{rotulo,color,exponer},indice){
  const p=contorno(b),f=frente(p,indice)
  volumen(m,b,city,acero,({i:lado,w,wall})=>{
    const i=((lado-indice+p.length)%p.length)*8/p.length
    wall()
    m.box(0,.177,.019,w,.213,.089,carbon,M.metal)
    if(i%2)return
    const principal=i===0,entrada=i===2
    const hueco=w-.228,pie=entrada?.128:principal?.728:.886
    paño(m,0,1.364,.016,w-.11,2.176,color,M.metal)
    paño(m,0,(pie+2.271)/2,.049,hueco,2.271-pie,principal?0x353534:vidrio,M.glass)
    if(entrada){
      paño(m,0,.733,.072,hueco-.122,1.093,acero,M.metal)
      m.box(-.43,1.121,.123,.039,.423,.082,marfil,M.chrome)
    }else if(principal){
      exponer(m,detalle)
      m.box(0,.736,.232,w,.088,.558,acero,M.metal)
      m.box(0,.819,.293,w-.174,.087,.267,0x99978c,M.chrome)
    }else{
      paño(m,0,1.613,.091,hueco,1.308,i===4?0x818588:0x697273,M.shutter,[0,0,w*.821,1.31])
      m.box(0,.937,.098,w-.149,.068,.181,carbon,M.metal)
    }
    if(detalle){
      for(const s of lados)m.box(s*(w/2-.063),1.33,.038,.128,2.571,.166,acero,M.metal)
      m.box(0,2.282,.168,w-.158,.053,.278,marfil,M.lamp)
      m.box(0,2.359,.16,w,.157,.317,acero,M.metal)
    }
  },2.561,acero)
  m.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,f.yaw),()=>{
    const d=p.length===4?1.882:1.684
    const perfil=octogono(f.w/2+.667,d,.497).map(([x,z])=>[x,z+.364])
    prism(m,perfil,2.532,2.929,color,M.metal,acero,true)
    prism(m,perfil,2.91,2.989,0xa1a3a1,M.metal,0x646b68)
    m.box(0,3.051,0,3.69,.195,2.177,0x777e7a,M.metal)
    for(const s of lados){
      const z=s*(d+.01)+.364
      letters(m,rotulo,[0,2.723,z],[s,0],f.w-.147,.31,marfil,null,M.backlit)
      if(detalle)m.box(s*1.287,2.516,1.53,.56,.042,.087,marfil,M.lamp)
    }
  })
  return true
}

function octogono(x,z,a){
  return [[-x+a,z],[x-a,z],[x,z-a],[x,-z+a],[x-a,-z],[-x+a,-z],[-x,-z+a],[-x,z-a]]
}

export function abrirQuiosco(city,b,indice,puesto){
  const {nombre,alias,numero,calle}=puesto
  const f=frente(contorno(b),indice)
  const t=alta(city,b,indice,.071,f.w-.071,'store',nombre,numero||'',undefined,calle)
  if(!t)return
  t.aliases='Quiosco Kiosco '+(alias||'')
  if(puesto.nombres)t.nombres=puesto.nombres
  b.modelo=puesto.modelo || ((m,b,city,detalle)=>caseta(m,b,city,detalle,puesto,indice))
  return f
}

export function nuevoQuiosco(city,p,giro,puesto){
  const points=octogono(1.881,1.033,.162).map(([x,z])=>offset(p,x,z,giro))
  if(city.collision(...p,1.287) ||
    points.some(q=>city.collision(...q,.355) || city.net.surface(...q,.329,true)))return
  city.addBuilding({points,height:3.148,type:'kiosk',levels:1},bounds(points))
  return abrirQuiosco(city,city.buildings.at(-1),0,puesto)
}
