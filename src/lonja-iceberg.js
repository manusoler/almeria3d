import { barIceberg, donPaco, ferreteriaJama } from './bares-artes.js'
import { ponerMaquina } from './chicles.js'
import { replantear } from './fincas.js'
import { forecourtSteps } from './forecourt.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { portalPicos } from './locales-picos.js'
import { soportales } from './lonja-artes.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { paving, surface } from './suelo.js'

const calle='Calle José Artés de Arcos',piedra=0xf5dfcc
function paños({m,w,y,top,filas,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.ashlar,[0,0,w/3.3,1])
  let a=.083
  for(const t of [...filas||[],{l:w-.048}]){
    const d=t.l-a
    if(d>1.174){
      const n=Math.ceil(d/4.383)
      for(let k=0;k<n;k++){
        const u=a+d*(k+.5)/n-w/2,h=cota(u),alto=top-h-.604
        paño(m,u,h+alto/2,.045,d/n-.254,alto,0x776259,M.shutter)
        if(detalle)m.box(u,h+alto,.082,d/n-.183,.166,.149,0xcdb498,M.metal)
      }
    }
    a=t.r
  }
}

// Las dos galerías siguen la rasante. Recortar el bajo conserva las
// viviendas encima y permite pasar por dentro, lejos de los coches.
function galeriaMolina(site,techo,w,d){
  const {m,y,h,rect}=site,alto=techo-y
  const suelo=[[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]]
  paving(site,suelo,0xd7bb94,M.tile,.092,2.117)
  surface(site,suelo,.092)
  site.soffit(0,-d/2,w,d,alto-.062)
  m.box(0,alto-.071,-d/2,w,.14,d,piedra,M.plaster)
  for(let i=0;i<4;i++){
    const u=(i/3-.5)*(w-.348),b=h(u,0)-.416
    m.box(u,(b+alto)/2,-.174,.348,alto-b,.348,piedra,M.marble)
    rect(u,-.174,.348,.348,alto-b)
    if(i<3)m.box(u+2.66,alto-.164,-1.391,1.367,.062,.141,0xffefd7,M.lamp)
  }
}

function retranquear(city,b,i,d){
  const c=contorno(b),f=frente(c,i),p=(u,v)=>offset(c[i],u,v,f.yaw)
  const puntos=c.slice()
  puntos[i]=p(0,-d)
  puntos[i+1]=p(f.w,-d)
  replantear(city,b,puntos)
  ;(b.frentesCentro??=[])[i]=paños
  const lado=i+1,ancho=frente(puntos,lado).w
  for(const t of b.facades.get(lado)||[]){
    t.anterior={nombre:t.title,p:t.wall}
    colocar(t,b,lado,Math.max(.052,t.l-d),Math.min(ancho-.064,t.r-d))
  }
  return {...f,p,techo:city.land.base(b.cx,b.cz)+b.height}
}

export function* galeriasArtes(world){
  const {city}=world,finca=fincasCentro(city)
  const oeste=finca(426.78,553.1),este=finca(473.79,502.245),torre=finca(501.17,566.945)
  const [bar,farmacia]=oeste?.facades?.get(1)||[]
  const [paco,jama]=torre?.facades?.get(26)||[]
  if(!oeste?.plinth || !este?.plinth || contorno(oeste).length!==4 || contorno(este).length!==4 ||
    bar?.title!=='Iceberg' || !farmacia || paco?.title!=='Don Paco' || jama?.title!=='Jama')return
  const m=retranquear(city,este,2,2.909)
  yield* forecourtSteps(world,[m.x,m.z,m.yaw],s=>galeriaMolina(s,m.techo,m.w,2.909),12,143)
  const cita=finca(465.87,473.74)
  if(cita && contorno(cita).length===6)alta(city,cita,4,22.406,26.917,'door','','11',portalPicos,calle)
  yield
  const g=retranquear(city,oeste,1,3.24)
  bar.anterior={nombre:bar.title,p:bar.wall}
  farmacia.anterior={nombre:farmacia.title,p:farmacia.wall}
  colocar(bar,oeste,1,.108,7.611)
  colocar(farmacia,oeste,1,25.075,32.449)
  Object.assign(bar,{modelo:barIceberg,number:'30',nombres:['Bar Iceberg','Cafetería Iceberg']})
  alta(city,oeste,1,12.427,15.865,'door','','28',portalPicos,calle)
  yield* forecourtSteps(world,[g.x,g.z,g.yaw],s=>soportales(s,g.techo,11,g.w,false,true),26,158)
  const bolas=ponerMaquina(world,g.p(3.651,-2.628),g.yaw,true)
  yield
  // La ficha existente y la crónica del bar usan el 19. Admitir también
  // el 17 del directorio comercial sin duplicar la entrada.
  for(const t of [paco,jama])t.anterior={nombre:t.title,p:t.wall}
  colocar(paco,torre,26,.046,3.663)
  colocar(jama,torre,26,3.759,frente(contorno(torre),26).w-.072)
  Object.assign(paco,{modelo:donPaco,nombres:['Bar Don Paco','Café Bar Don Paco',calle+' 17']})
  Object.assign(jama,{modelo:ferreteriaJama,number:'20',nombres:['Ferretería JAMA','Dulces Utensilios']})
  ;(torre.frentesCentro??=[])[26]='bandas'
  const quevedo=finca(454.365,627.94)
  if(quevedo?.name==='Torre Quevedo')(quevedo.frentesCentro??=[])[1]='bandas'
  return {paco,jama,bar,bolas,p:g.p}
}
