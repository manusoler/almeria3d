import { ellipse } from './estadio-piel.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { along, offset, pose } from './math.js'
import { M } from './mesh.js'
import { senda } from './plazas.js'
import { stadiumSite } from './plaza-estadio.js'

const rojo=0xd32237,granate=0x9e2131,blanco=0xfff9ea,grafito=0x20323a,galva=0xabb7bb

// Los accesos numerados ya están en la envolvente del campo. Sus dos
// extremos dan tanto la dirección de la cola como el centro del cartel.
export function puertaEstadio(city,i){
  const punto=j=>offset(stadiumSite,...ellipse(j,1),city.stadiumAngle)
  const l=punto(i),r=punto(i+1)
  return [...along(l,r,.5),Math.atan2(r[1]-l[1],r[0]-l[0])]
}

function valla({at,m,rect},u,v){
  at(u,v,0,()=>{
    for(const s of [-1,1]){
      m.post(0,-.077,s*1.058,1.203,.027,galva,M.metal,6)
      m.box(0,.068,s*1.058,.458,.056,.084,grafito,M.rubber)
    }
    for(const y of [.222,1.106])m.box(0,y,0,.048,.045,2.139,galva,M.metal)
    for(let i=-6;i<=6;i++)m.post(0,.232,.149*i,.861,.016,galva,M.metal,5)
    m.box(0,.742,0,.061,.434,1.894,rojo,M.cloth)
    for(const s of [-1,1])
      letters(m,'ALMERÍA',[s*.036,.739,0],[0,-s],1.461,.342,blanco)
  })
  rect(u,v,.269,2.15,1.14)
}

function directorio({m,at,rect},x,z,giro,titulo,puertas){
  rect(x,z,2.184,.49,3.682,giro)
  at(x,z,giro,()=>{
    m.box(0,.151,0,2.2,.414,.51,galva,M.metal)
    m.box(0,1.96,0,2.132,3.377,.246,grafito,M.metal)
    m.box(0,3.296,0,2.177,.802,.263,rojo,M.metal)
    for(const k of [0,Math.PI])m.at(pose(0,0,0,k),()=>{
      const texto=(t,u,y,w,h,c=blanco)=>letters(m,t,[u,y,.161],[1,0],w,h,c)
      texto('ESTADIO',0,3.421,1.658,.355)
      texto('JUEGOS MEDITERRÁNEOS',0,3.064,1.876,.152)
      texto(titulo,0,2.556,1.894,.329)
      // Miniatura del campo con cuatro gradas. En rojo, el lado
      // correspondiente al panel, también reconocible por su texto.
      m.box(0,1.554,.136,.773,1.048,.021,0x457764,M.plain)
      for(const y of [1.053,1.553,2.055])m.box(0,y,.151,.75,.019,.01,blanco)
      for(const s of [-1,1]){
        m.box(s*.369,1.553,.151,.019,1.021,.01,blanco)
        m.box(s*.513,1.553,.146,.168,1.053,.019,titulo==='PREFERENCIA' && s>0?rojo:galva)
        m.box(0,1.553+s*.638,.146,.751,.173,.019,titulo==='FONDO NORTE' && s<0?rojo:galva)
      }
      texto(puertas,0,.537,1.719,.245)
    })
  })
}

export function* accesosEstadio(world,entrada,via,paso){
  const {city}=world,real=!!city.survey
  const anden=(linea,ancho)=>{
    const [x,z]=along(linea[0],linea.at(-1),.5)
    forecourt(world,[x,z,0],site=>{
      const puntos=linea.map(([a,b])=>[a-x,b-z])
      senda(site,puntos,ancho,0xe3d3bd,M.paving,.021,0xac6c5a)
    },Math.hypot(linea[0][0]-x,linea[0][1]-z)+6,258)
  }
  // No cubrir la calzada del aparcamiento ni la banda ciclista de la AL-12.
  if(real){
    anden([entrada,...via.slice(0,1),[2695.486,-126.5]],2.212)
    anden([paso[2],via.at(-2),via.at(-1)],2.422)
  }else{
    anden([entrada,via[0],paso[0]],2.156)
    anden([paso[2],via.at(-1)],2.362)
  }
  yield
  forecourt(world,real?[2663.714,-120.033,0]:[2645.677,-117.286,0],
    site=>directorio(site,0,0,-1.521,'FONDO NORTE','PUERTAS 3 Y 5'),5,142)
  forecourt(world,real?[2661.648,4.728,0]:[2658.12,1.684,0],
    site=>directorio(site,0,0,-1.483,'PREFERENCIA','PUERTAS 7 Y 8'),5,142)
  yield
  for(const i of [40,31,16,7]){
    const puerta=puertaEstadio(city,i)
    forecourt(world,puerta,site=>{
      for(const u of [-2.156,2.156])for(const v of [3.306,5.557])valla(site,u,v)
      site.patch(0,1.319,3.761,.807,granate,M.tactile,.004,1.15)
    },10,156)
    yield
  }
}
