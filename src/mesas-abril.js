import { forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { arboles, solado } from './plazas.js'
import { balizaAbril, quitasol } from './quitasol-abril.js'
import { ribbon } from './suelo.js'
import { desayuno, mesaCalle } from './terrazas-centro.js'

const cal=0xf6ede3,arena=0xd2c3ad,pizarra=0x8c8987,tinta=0x242631
const negro=0x28272d,verde=0x487140

function carta({m,at,prop},x,z){
  at(x,z,-.464,()=>{
    m.box(0,.691,0,.678,1.173,.079,tinta,M.iroko)
    for(const s of [-1,1]){
      const u=s*.357
      m.box(u,.634,0,.044,1.372,.064,negro,M.metal)
      m.tube([u,1.319,0],[u,.018,-.565],.029,.029,negro,M.metal,6)
    }
    letters(m,'CHURROS',[0,1.05,.047],[1,0],.582,.157,cal)
    letters(m,'Y CAFÉ',[0,.864,.047],[1,0],.452,.132,cal)
    for(let i=0;i<5;i++){
      const pt=t=>[.191*Math.sin((i+t)*Math.PI*.391),.52+.148*Math.cos((i+t)*Math.PI*.391),.078]
      m.tube(pt(0),pt(.89),.021,.021,0xd39842,M.plaster,5)
    }
  })
  prop(x,z,.391,1.341)
}

function alcorque({m,at,rect},u,v){
  at(u,v,0,()=>{
    m.box(0,.293,0,1.176,.657,1.197,cal,M.granito)
    m.box(0,.633,0,1.061,.068,1.08,0x775949,M.dirt)
    m.ellipsoid(0,.779,0,.501,.187,.494,verde,M.grass,8,4)
  })
  rect(u,v,1.195,1.21,.911)
}

// La terraza de las antiguas dársenas tiene tres peldaños corridos.
// Se usa la misma cota para los vasos, las patas y el apoyo de los pies.
function tarima(site,centro,frente,ancho,fondo,real){
  const {m,a,p,h,y,city}=site
  const nivel=h(centro,frente)+(real?.368:.071)
  const n=real?3:1
  for(let i=n-1;i>=0;i--){
    const w=ancho+.737*i,d=fondo+.737*i,v=frente+fondo/2,cota=nivel-.116*i
    m.box(centro,cota-.185,v,w,.37,d,i%2?arena:0xeadcc5,M.paving)
    city.addStep(...p(centro,v),w,d,a,y+cota)
    if(i>0)for(const s of [-1,1])m.box(centro+s*(w/2-.078),cota+.005,v,.073,.011,d,pizarra,M.granito)
  }
  return {...site,h:()=>nivel-.067,nivel}
}

function* plaza(site){
  const borde=[[-67.68,.22],[6.36,.22],[12.604,-5.612],[13.636,-1.263],[9.361,4.729],[8.788,12.255],
    [8.681,28.837],[6.93,44.117],[-4.762,51.58],[-7.301,66.54],[-12.307,66.45],[-12.153,14.148],
    [-17.487,12.206],[-23.118,11.115],[-67.227,9.407]]
  solado(site,borde,0xd0c3b4,M.paving,.019,3.947)
  for(const z of [2.351,6.901])ribbon(site,[[-67.118,z],[-11.814,z]],.247,pizarra,M.granito,.034)
  for(const u of [-8.347,-4.527])ribbon(site,[[u,8.118],[u-.714,47.211]],.268,pizarra,M.granito,.036)
  // Las bandas de piedra se abren en espiga junto a la curva de la
  // estación. El camino de salida queda al oeste de las jardineras.
  for(let i=0;i<5;i++){
    const z=24.412+4.317*i
    ribbon(site,[[.684,z+3.492],[6.347,z-1.024]],.513,pizarra,M.granito,.039)
    alcorque(site,5.829,z-.608)
  }
  const fila=[[-57,5.874],[-46.114,5.181],[-34.619,5.42],[-21.919,5.744],[-4.258,15.389],
    [-4.258,24.872],[5.829,29.442],[5.829,38.124]]
  arboles(site,fila,'redonda',5.848)
  for(const x of [-59.714,-36.032,-11.472])balizaAbril(site,x,7.144)
  for(const v of [10.163,21.413,37.416])balizaAbril(site,-3.186,v)
  yield
  const t=tarima(site,3.768,5.926,7.731,13.09,true)
  const asiento=desayuno(t,2.281,8.128,0,arena)
  for(let j=0;j<3;j++){
    const z=8.128+4.273*j
    quitasol(site,3.79,z,t.nivel,2.073)
    if(j)mesaCalle(t,2.281,z,0,2*j+1,null,negro,.073)
    mesaCalle(t,5.345,z,Math.PI,2*j+3,null,negro,.073)
    yield
  }
  carta(site,-1.47,6.681)
  alcorque(site,-1.789,16.896)
  for(const x of [-1.789,-4.258])alcorque(site,x,22.129)
  site.mesa=asiento
}

function compacto(site){
  // La manzana local tiene un espacio libre entre dos edificios de
  // Artés de Arcos. Dejar el paso de peatones y los garajes despejados.
  solado(site,[[-7.898,.067],[7.818,.067],[7.936,10.71],[-6.141,9.792]],0xe4d7c6,M.paving,.027)
  const t=tarima(site,2.727,3.885,7.313,4.072,false)
  quitasol(site,2.617,5.87,t.nivel,1.969)
  mesaCalle(t,4.144,5.871,0,1,null,negro,.073)
  site.mesa=desayuno(t,1.115,5.871,0,arena)
  carta(site,-2.16,4.49)
  alcorque(site,-5.37,4.42)
  arboles(site,[[-5.37,6.57]],'redonda',5.315)
  balizaAbril(site,6.857,7.381)
}

export function* mesasAbril(world,t){
  const real=world.city.survey
  const site=yield* forecourtSteps(world,[...t.wall,Math.atan2(t.dz,t.dx)],
    real?plaza:compacto,real?71:16,real?237:178)
  return {seat:site.mesa,p:site.p}
}
