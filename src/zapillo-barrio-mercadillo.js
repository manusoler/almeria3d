import { forecourt } from './forecourt.js'
import { mix, offset, pose, seedAt } from './math.js'
import { M } from './mesh.js'
import { cartel } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { ferial } from './sports-plan.js'
import { seated } from './seated.js'
import { puestoZapillo } from './zapillo-barrio-puestos.js'

// El lado largo sigue la avenida del Mediterráneo. El eje de servicio,
// los pasos transversales y las dos pistas siguen disponibles todo el día.
const eje=[1738,1556,-.131],cota=-.036
const punto=(u,v)=>offset(eje,u,v,eje[2])
const bordes=[
  [-48.6,-105,-10,-32.1],[5.1,-105.6,27.8,24.6],
  [-48.4,41,27.3,124.4]
]
const bordesLocales=[
  [-36.61,-38,3.8,-23],[-41.5,-21,-31.12,18],
  [13.52,-21.6,19.69,27.66],[-29.23,14.61,12.95,21.6]
]

// Las coordenadas de cada fila son el centro del primer y último borde
// de la calle comercial. El signo orienta el mostrador hacia el pasillo.
const filas=[
  [-40.3,-101,-34,16,1],[-27,-101,-34,16,-1],
  [10.25,-101,16,28,1],[23.1,-101,16,28,-1],
  [-40,42.85,114.3,17,1],[-25.1,42.85,114.3,17,-1],
  [8.15,42.85,114.3,17,1],[22.7,42.85,114.3,17,-1],
  [120.3,-41,-3.3,9,-1,true],[120.3,3.4,24.45,5,-1,true]
]
const filasLocales=[
  [-35.52,-35.1,2.85,9,1,true],[-25.54,-35.1,2.85,9,-1,true],
  [-38.6,-20.3,-6.14,3,1],[-38.6,4.52,17.29,3,1],
  [17.36,-20.1,25.39,10,-1],[18.54,-28.3,-12.1,4,-1,true],
  [18.54,-6.25,10.38,4,-1,true]
]

function explanada(site,l,a,r,b){
  const borde=[[l,a],[r,a],[r,b],[l,b]]
  paving(site,borde,0xe7d5c1,M.paving,cota,3.6,[],4.128)
  surface(site,borde,cota)
  ribbon(site,[[l+.74,a+.74],[r-.74,a+.74],[r-.74,b-.74],[l+.74,b-.74]],.895,
    0xcd8d72,M.tile,cota+.017,true)
}

// La acera junto a la pista queda por debajo de su plataforma horizontal.
// En la entrada al partido se salva la diferencia en una franja pavimentada.
function accesoPista({m,city,p,h,y,a}){
  const fondo=3.84,orilla=19.5,nivel=city.pickup.y-y-.012
  const cota=(x,d)=>mix(nivel,h(x,orilla+fondo)+.071,d/fondo)
  const pt=(x,d)=>[x,cota(x,d),orilla+d]
  for(let x=-17;x<17;x++){
    m.quad(pt(x,fondo),pt(x+1,fondo),pt(x+1,0),pt(x,0),0xe0c2a1,M.paving,
      [x/3,0,(x+1)/3,fondo/3])
  }
  for(const x of [-17,17]){
    const b=pt(x,fondo),t=pt(x,0)
    m.quad(t,b,[x,b[1]-.472,b[2]],[x,t[1]-.472,t[2]],0xc5a782,M.plaster)
  }
  city.addStep(...p(0,orilla+fondo/2),34,fondo,a,y,(x,d)=>cota(x,d+fondo/2))
}

function libre({city,p,a},u,v,w,giro){
  const centro=p(u,v)
  if(!city.site(...centro,w,3.133,a+giro,0))return false
  for(const x of [-w*.386,0,w*.386])for(const z of [-1.124,0,1.124]){
    const q=offset(centro,x,z,a+giro)
    if(city.objectAt(...q,1.01))return false
  }
  return true
}

function fila(site,inicio,paso,n,signo,transversal,primer,total,orden){
  const {m,p,h,rect}=site
  const giro=transversal?(signo===1?0:Math.PI):-signo*Math.PI/2
  const w=paso-.123
  for(let i=0;i<n;i++){
    // Los pasillos transversales coinciden en ambas hileras de puestos.
    const puesto=primer+i
    if(total>18?puesto===9||puesto===18:total>12&&puesto===Math.floor(total/2))continue
    const t=inicio+(i+.5)*paso
    const x=transversal?t:0,z=transversal?0:t
    // Los árboles existentes también abren huecos entre las lonas.
    if(!libre(site,x,z,w,giro))continue
    const k=seedAt(...p(x,z))>>>0
    m.at(pose(x,h(x,z)+cota,z,giro),()=>{
      puestoZapillo(m,w,k,puesto+orden)
      if(signo>0 && puesto===0){
        const u=(k%2?1:-1)*.579
        m.post(u,-.064,-.194,.729,.059,0x6f5848,M.metal,6)
        m.box(u,.636,-.194,.445,.087,.444,0x965e3b,M.iroko)
        m.box(u,.269,-.039,.411,.042,.433,0x6f5848,M.metal)
        m.at(pose(u,.678,-.194,Math.PI),()=>seated(m,0,0,0,(k>>>14)%9))
      }
    })
    rect(x,z,w-.051,2.785,2.968,giro)
  }
}

export function* mercadilloZapillo(world){
  const {city}=world,real=city.survey
  if(real && city.pickup)forecourt(world,ferial,accesoPista,31,297)
  for(const borde of real?bordes:bordesLocales){
    forecourt(world,eje,s=>explanada(s,...borde),139,297)
    yield
  }
  for(const [x,a,b,n,signo,cruce] of real?filas:filasLocales){
    const paso=(b-a)/n,orden=seedAt(x,a)>>>16
    for(let i=0;i<n;i+=10){
      const num=Math.min(10,n-i),inicio=a+i*paso,mitad=inicio+num*paso*.5
      const centro=cruce?punto(mitad,x):punto(x,mitad)
      forecourt(world,[...centro,eje[2]],s=>fila(s,inicio-mitad,paso,num,signo,cruce,i,n,orden),num*paso*.5+4,184)
      yield
    }
  }
  const [u,v]=real?[-33.557,-103.109]:[-34.516,-30.41]
  forecourt(world,eje,s=>{
    if(real)cartel(s,-39.919,-104.184,Math.PI,'EL ZAPILLO','MERCADILLO',0x286b56)
    else cartel(s,-36.217,-35.234,Math.PI*.5,'EL ZAPILLO','MERCADILLO',0x286b56)
  },123,175)
  vistaBarrio(city,'El Zapillo',{key:'Mercadillo',description:'Mercadillo de los sábados · Antiguo recinto ferial',
    access:punto(u,v),face:real?punto(-30.282,-89.44):punto(-16.12,-29.47),pitch:-.063,hour:10.47,
    aliases:['Mercado del sábado','Mercadillo del Zapillo','Recinto Ferial']})
}
