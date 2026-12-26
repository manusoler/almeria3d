import { alix, bajosMinero, balconesCyrano, casasMinero, miradoresMinero } from './alzados-minero.js'
import { ancho, caraCyrano, cristalesCyrano, entrada, fondo, pizarra } from './cafe-cyrano.js'
import { pisosSobre } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { fuentevictoria, garajes, paresMinero } from './minero-pares.js'
import { connectStreet } from './paseos.js'
import { salaCyrano } from './sala-cyrano.js'
import { paving, ribbon, surface } from './suelo.js'
import { caverna, comics, puertaAlix, puertaMinero } from './tiendas-minero.js'
import { vistaBarrio } from './vistas-barrio.js'

const calle='Calle Minero'
const lados=[-1,1]

function losas(site,w,lado){
  const {m,city,h,p,a,at,patch,rect}=site
  const gris=0xd2cfc8,piedra=0x9c9b95
  const punto=(x,z)=>offset([0,0],x,z,lado)
  // Una misma superficie para las dos calles. Al otro lado de Minero
  // la alineación cambia de dirección entre el garaje y la tienda de discos.
  const perfil=[[-19.814,-.441],[-9.173,-.167],[-15.386,-33.364],punto(-34.321,-.084),
    [.037,-.053],[w,0],[w-5.31,7.956],[14.865,6.918],[-19.814,6.461]]
  city.land.solado(...p(w*.5-9.905,3.453),w+19.81,7.217,a)
  city.land.solado(...p(...punto(-16.72,4.526)),33.437,9.276,a+lado)
  // La pendiente se acentúa cerca de la plataforma nivelada del café.
  paving(site,perfil,gris,M.paving,.043,5.779,[],1.117)
  surface(site,perfil,.043)
  const bandas=[[punto(-34,1.077),[-.82,.941],[w-.884,.941]],
    [punto(-32.789,7.723),[-7.743,.821],[-19.796,.598]],
    [[-19.796,5.36],[14.667,5.621],[w-4.762,6.624]]]
  for(const eje of bandas)ribbon(site,eje,.534,piedra,M.paving,.059)
  for(const x of [1.175,15.224,29.241,43.443]){
    patch(x,.941,.412,.418,0x3e3a32,M.metal,.078)
    for(let i=-3;i<=3;i++)patch(x+.052*i,.941,.019,.372,0x8e8d86,M.metal,.088)
  }
  const [x,z]=punto(-3.141,2.214)
  rect(x,z,1.947,.731,.272,lado)
  m.at(pose(x,h(x,z),z,lado),()=>{
    m.box(0,.026,0,1.918,.376,.713,0x684d39,M.metal)
    for(let i=0;i<8;i++)for(const s of lados)
      m.ellipsoid(.226*(i-3.5),.237,.159*s,.199,.133+(i%3)*.024,.173,i%3?0x5b8436:0x728a41,M.grass,5,3)
  })
  for(const [u,v,g] of [[-1.86,1.074,.146],[5.643,.573,-.64]]){
    at(u,v,g,()=>pizarra(m))
    rect(u,v,.691,.628,.993,g)
  }
}

function pares(city,finca){
  // La extracción asignó Discos Caverna al paño de los garajes del 10.
  // El acceso del 14 y su escaparate rojo están una finca más al este.
  const oeste=finca(200,121.33),sur=finca(229.84,127.18)
  const fila=oeste?.facades?.get(3)
  if(fila?.length!==1 || fila[0].title!=='Discos Caverna' || !sur?.facades ||
     contorno(sur).length!==6 || sur.facades.has(2))return
  const [discos]=fila
  oeste.facades.delete(3)
  discos.modelo=caverna
  colocar(discos,sur,2,16.765,19.812)
  sur.facades.set(2,[discos])
  alta(city,sur,2,10.05,11.917,'door','','14',puertaAlix,calle)
  alta(city,sur,2,19.951,21.686,'door','','12',puertaMinero,calle)
  alta(city,oeste,3,1.022,2.994,'door','','10',puertaMinero,calle)
  alta(city,oeste,3,13.763,15.531,'door','','8',puertaMinero,calle)
  alta(city,oeste,3,15.591,25.886,'office','Fuentevictoria','8',fuentevictoria,calle)
  oeste.frentesCentro??=[]
  oeste.frentesCentro[3]=garajes
  sur.frentesCentro??=[]
  sur.frentesCentro[2]=paresMinero
}

function frenteAlCafe(city,finca){
  const esquina=finca(166.87,91.88),atico=finca(167.77,91.99)
  if(!esquina || contorno(esquina).length!==11 || esquina.facades?.has(2))return
  for(const [u,n] of [[10.519,'1'],[32.411,'5'],[43.795,'7']])
    alta(city,esquina,2,u-1.026,u+1.026,'door','',n,puertaAlix,calle)
  esquina.frentesCentro??=[]
  esquina.frentesCentro[2]=esquina.frentesCentro[3]=casasMinero
  if(atico && contorno(atico).length===30){
    atico.frentesCentro??=[]
    for(const i of [5,19,20])atico.frentesCentro[i]='balcones'
  }
}

export function* calleMinero(world,finca){
  const {city}=world,b=finca(235.9,85.93)
  const [cafe,picasso]=b?.facades?.get(0)||[]
  if(!b?.plinth || contorno(b).length!==5 || cafe?.title!=='Cafe Cyrano' || picasso?.title!=='Picasso Comics')return
  const p=contorno(b),giro=frente(p,0).yaw,lado=frente(p,4).yaw
  const punto=(u,v)=>offset(p[0],u,v,giro)
  const {y,silla}=salaCyrano(city,b,p[0],giro,lado)
  cristalesCyrano(world,p[0],y,giro,lado)
  const alto=city.land.base(b.cx,b.cz)+b.height-y
  colocar(cafe,b,0,0,ancho)
  const altura=y-city.land.base(...cafe.wall)
  cafe.title='Café Cyrano'
  cafe.aliases='Cyrano Café libros cine café cultural'
  cafe.modelo=(m,t,w,h,detalle)=>{
    m.at(pose(-ancho/2,altura,0),()=>caraCyrano(m,false,alto,detalle))
    m.at(pose(-ancho/2,altura,0,lado-giro),()=>{
      m.at(pose(-fondo,0,0),()=>caraCyrano(m,true,alto,detalle))
    })
    return true
  }
  const access=punto(-1.447,3.415)
  const car=city.net.nearest(...access,{drive:true,radius:103,filter:e=>e.road.name==='Calle Javier Sanz'})
  if(car)cafe.arrival={access,face:punto(entrada,.093),carAccess:[car.x,car.z],pitch:-.148}
  Object.assign(colocar(picasso,b,0,12.803,17.609),{modelo:comics,title:'Picasso Cómics',aliases:'Librería Picasso Comics manga'})
  alta(city,b,0,ancho+.017,7.913,'door','','9',puertaMinero,calle)
  alta(city,b,0,17.666,19.546,'door','','11',puertaMinero,calle)
  alta(city,b,4,20.751,22.603,'door','','15',puertaAlix,'Calle García Alix')
  b.frentesCentro??=[]
  b.frentesCentro[0]=bajosMinero
  b.frentesCentro[4]=alix
  const esquina=finca(208.24,104.37),central=finca(227.39,98.57)
  if(esquina && contorno(esquina).length===8){
    esquina.frentesCentro??=[]
    esquina.frentesCentro[1]=esquina.frentesCentro[2]=balconesCyrano
  }
  if(central && contorno(central).length===16){
    central.frentesCentro??=[]
    central.frentesCentro[1]=miradoresMinero
    const once=pisosSobre(city,central,[[215.24,108.17],[225.2,108.09],[225.337,89.97],[221.84,89.97],
      [221.84,92.97],[219.14,92.97],[219.14,89.97],[215.94,89.97],[215.74,96.37],
      [219.24,96.47],[219.14,99.67],[215.64,99.57]],2,6.206)
    once.frentesCentro=[miradoresMinero]
  }
  yield
  pares(city,finca)
  frenteAlCafe(city,finca)
  yield
  forecourt(world,[...p[0],giro],site=>losas(site,frente(p,0).w,lado-giro),57,249)
  const mesa={key:'CafeCyrano',description:'Cyrano · Café entre libros',
    aliases:['Tomar café en Minero','Café cultural de Minero','Mesa del Cyrano'],
    seat:silla,access:silla.cafe.stand,carAccess:cafe.arrival?.carAccess,
    face:offset(silla.cafe.stand,0,-2.175,giro+.911),hour:17.06,pitch:.106,
    activityInfo:{group:'cafe',icon:'cafe',title:'Un café entre libros',venue:'Cyrano · Minero, 9',
      hint:'Entra por Minero y toma asiento entre las estanterías y los carteles de cine.',
      aliases:'Café Cyrano García Alix librería sala cine'}}
  // Desde el eje peatonal hay que entrar por la puerta y girar dentro
  // de la sala. El ventanal oculta la mesa al pasar por García Alix.
  connectStreet(city,mesa,punto(entrada,2.722),punto(entrada,-2.16))
  vistaBarrio(city,'Centro',mesa)
}
