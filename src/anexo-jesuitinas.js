import { salidaAulas } from './aulas-stella.js'
import { pisosSobre } from './fincas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño, volumen } from './levante-arquitectura.js'
import { along, bounds, distance, pose } from './math.js'
import { M } from './mesh.js'
import { cerramiento, pistaEscolar } from './patios-colegios.js'
import { bars } from './precinct.js'
import { patioInfantil, paseoVerde } from './recreo-stella.js'
import { ventana } from './ventanas.js'

const cal=0xeedbc9,cerco=0xb3a99b,hierro=0x304341,arena=0xdeb89c

// El frente de dos plantas sólo llega hasta el portón. El resto de
// la pieza estrecha hacia el patio es una terraza de una sola altura.
function pabellon(m,b,city,detalle){
  const y=b.minHeight,alto=b.height
  return volumen(m,b,city,cal,({i,w,wall,low})=>{
    wall()
    m.box(0,alto-.125,.031,w,.178,.317,0xffefdc,M.marble)
    if(w<2.1)return
    let inicio=-w*.5
    if(!y){
      paño(m,0,(low+.629)/2,.027,w,.629-low,0xb7a393,M.ashlar)
      if(i===0){
        const x=inicio+1.655
        paño(m,x,1.148,.063,3.187,3.206,hierro,M.metal)
        m.box(x,2.788,.146,3.421,.163,.435,cerco,M.marble)
        if(detalle){
          m.at(pose(x,0,0),()=>bars(m,3.027,.148,1.025,1.593,0x697972))
          m.box(x,1.345,.134,.069,2.689,.137,cerco,M.metal)
          m.box(x-.133,1.104,.15,.067,.412,.153,0xbca26a,M.metal)
        }
        inicio+=3.283
      }
    }
    const n=Math.max(1,Math.round((w*.5-inicio)/3.882)),d=(w*.5-inicio)/n
    for(let j=0;j<n;j++){
      const x=inicio+(j+.5)*d
      ventana(m,x,y+1.694,.058,d*.721,1.653,cerco,0x485660,detalle,3)
      if(!y && detalle)m.at(pose(x,0,0),()=>bars(m,d*.741,.172,.832,1.728,hierro))
    }
  },alto,0xbc765a)
}

function anexo(city,punto){
  const contorno=p=>p.map(q=>punto(...q))
  const points=contorno([[28.116,.439],[39.96,.572],[40.436,-30.706],[31.574,-30.706],[31.56,-4.877],[28.116,-4.877]])
  const box=bounds(points)
  if(!city.available(points,box,null))return
  city.addBuilding({points,height:3.72,levels:1,type:'school'},box)
  const b=city.buildings.at(-1)
  const piso=contorno([[31.56,.471],[39.96,.565],[40.045,-4.877],[31.56,-4.877]])
  const t=pisosSobre(city,b,piso,1,3.392)
  b.modelo=t.modelo=pabellon
}

function paseoInterior({m,h,on,rect,tree,rng}){
  // El paso longitudinal separa las canchas de la hilera de setos.
  for(let i=0;i<15;i++){
    if(i===3 || i===10)continue
    const u=-37.387+3.821*i,v=-28.57
    const y=h(u,v)
    m.box(u,y-.04,v,3.852,.942,.668,arena,M.plaster)
    m.box(u,y+.426,v,3.845,.11,.744,cal,M.marble)
    rect(u,v,3.821,.693,1.256)
    for(let j=-1;j<=1;j++){
      m.ellipsoid(...on(u+j*1.231,v,.892),.823,.577+rng()*.218,.595,0x476443,M.grass,7,4)
    }
  }
  for(const u of [-36.478,-6.315,23.71]){
    for(let j=0;j<7;j++){
      const v=-32.452-7.231*j
      if(u>0 && j===6)continue
      const a=tree(u+rng()*.623,v,'tree',7.834+2.249*rng())
      if(!a)continue
      a.copa='extendida'
      a.anchoCopa=3.817+rng()*1.126
    }
  }
  for(let j=0;j<5;j++)tree(-30.8+7.61*j,-80.217,'tree',9.597)
  for(const u of [-28.171,-4.726,12.443])tree(u,-22.511,'palm',10.925)
}

// Frente a Ingeniero López Rodríguez. Las dos hojas y el rótulo se
// orientan hacia la calle, que se va separando de la tapia del patio.
function portonMoscardo(site,reja){
  const {m,at,rect}=site
  const a=[-40.798,-78.744],b=[3.837,-105.373]
  const giro=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI
  const largo=distance(a,b),centro=31.052,ancho=5.318
  const p=d=>along(a,b,(centro+d)/largo)
  cerramiento(site,a,p(-ancho/2),reja)
  cerramiento(site,p(ancho/2),b,reja)
  const oscuro=0x434449
  at(...p(0),giro,()=>{
    for(const s of [-1,1]){
      const x=s*ancho*.25
      m.box(x,1.043,0,ancho/2-.022,2.34,.117,oscuro,M.metal)
      for(let j=0;j<12;j++)m.box(x,.217+.168*j,.067,ancho/2-.036,.018,.036,0x646166,M.metal)
      for(const borde of [-1,1])m.box(x+borde*(ancho/4-.042),1.113,0,.066,2.275,.165,hierro,M.metal)
      m.box(x,2.229,0,ancho/2,.095,.193,hierro,M.metal)
      m.box(s*.131,1.101,.132,.044,.384,.078,cerco,M.metal)
    }
    bars(m,ancho-.24,0,2.253,.983,hierro,.143)
    m.box(ancho/2-.029,1.414,.217,.138,.294,.078,0x80776e,M.metal)
  })
  rect(...p(0),ancho,.213,reja.altura,giro)
  at(...p(4.847),giro,()=>{
    letters(m,'COLEGIO STELLA MARIS',[0,1.576,.212],[1,0],3.852,.394,hierro)
    letters(m,'HIJAS DE JESÚS',[.386,1.154,.212],[1,0],2.985,.365,hierro)
  })
}

export function patioStella(world,{punto,f,b}){
  if(Math.abs(f.w-40.082)>.14)return
  anexo(world.city,punto)
  forecourt(world,[f.x,f.z,f.yaw],site=>{
    const verde={court:0x96a483,border:0x899376,handball:true,line:0xfffdf2}
    const rojo={court:0xa36153,key:0x67906e,border:0xaf705c,area:0x67906e}
    pistaEscolar(site,-22.792,-52.719,37.772,19.41,verde)
    if(pistaEscolar(site,8.885,-54.343,35.312,17.832,rojo)){
      // Líneas amarillas de voleibol sobre la pista polideportiva.
      site.at(8.885,-54.343,0,()=>{
        for(const z of [-9,-3,0,3,9])site.m.floor(0,.067,z,9,.059,0xf2cc68,M.stripe)
        for(const x of [-4.5,4.5])site.m.floor(x,.067,0,.059,18,0xf2cc68,M.stripe)
      })
    }
    pistaEscolar(site,31.918,-47.513,25.818,11.458,verde)
    site.patch(-.934,-52.376,79.064,44.991,0xa99f8d,M.plaster,-.045)
    const nivel=-.036,x=-10.498,z=-22.882,ancho=55.861,fondo=11.269
    site.patch(x,z,ancho,fondo,0xdac6af,M.tile,nivel)
    site.city.addStep(...site.p(x,z),ancho,fondo,site.a,site.y+nivel,(u,v)=>site.h(u+x,v+z))
    salidaAulas(site,b,nivel)
    paseoInterior(site)
    paseoVerde(site)
    patioInfantil(site)
    const reja={color:arena,altura:3.201,base:2.141,metal:hierro}
    portonMoscardo(site,reja)
    cerramiento(site,[-40.798,-68.514],[-40.798,-78.744],reja)
    cerramiento(site,[40.307,-30.494],[40.323,-79.77],reja)
  },116,298)
}
