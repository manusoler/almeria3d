import { M } from './mesh.js'
import { TAU } from './math.js'
import { letters } from './lettering.js'
import { maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { isla, plaza, solado } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const marco=0x346357,marfil=0xfffae8,barro=0xb56753,oro=0xf5c45b
const origen=[6937.12,-3046.17,.304]

function sol(m,u,v,z,r){
  const p=(j,d)=>[u+Math.sin(j*TAU/24)*r*d,v+Math.cos(j*TAU/24)*r*d,z]
  for(let i=0;i<24;i++){
    m.tri(p(i,0),p(i,.651),p(i+1,.651),oro,M.porcelain,[0,0,1])
    if(!(i%2))m.tri(p(i,.709),p(i+1,1),p(i+2,.709),oro,M.porcelain,[0,0,1])
  }
}

function placa(m,x,y){
  m.box(x,y,.115,2.526,.943,.127,marfil,M.marble)
  paño(m,x,y,.182,2.421,.817,marco)
  sol(m,x-.882,y,.188,.283)
  letters(m,'VENTA GASPAR',[x+.332,y+.136,.192],[1,0],1.713,.311,marfil)
  letters(m,'SOL Y ARENA',[x+.332,y-.137,.192],[1,0],1.718,.286,oro)
}

// Las medianeras encaladas del lado de levante comparten el zócalo de
// baldosa rojiza. El frente junto a Princesa evoca el local de la asociación.
function fachada(puerta){
  return (m,b,city,detalle)=>volumen(m,b,city,marfil,({i,w,base,low,wall})=>{
    wall()
    if(w<2.71)return
    const pie=base+1.123
    paño(m,0,(low+pie)*.5,.018,w,pie-low,barro,M.brick,[0,0,w/3,(pie-low)/3])
    m.box(0,pie,.084,w+.028,.123,.193,0xd39872,M.porcelain)
    m.box(0,b.height-.073,.093,w+.14,.206,.325,0xf1dfbc,M.ashlar)
    if(i!==puerta)return
    if(w<5.69){
      paño(m,0,base+1.131,.109,2.926,2.462,0x76513f,M.shutter)
      return
    }
    if(w>9){
      if(detalle)for(const s of [-1,1]){
        m.box(s*w*.316,base+3.606,.087,1.94,.793,.193,0xd4c6ac,M.ashlar)
        paño(m,s*w*.316,base+3.606,.2,1.815,.658,0x7d8480,M.briseSoleil,[0,0,1.82,.72])
      }
      return
    }
    m.box(0,base+1.163,.116,2.088,2.739,.263,marco,M.iroko)
    for(const s of [-1,1]){
      paño(m,s*.476,base+1.573,.261,.842,1.739,0x384f52,M.window)
      m.box(s*.061,base+1.023,.297,.046,.404,.055,oro,M.chrome)
      paño(m,s*2.141,base+1.619,.122,1.212,1.627,0x3e6170,M.window)
      if(detalle){
        reja(m,s*2.141,base+1.619,.226,1.348,1.763,marco)
        m.box(s*2.141,base+.741,.223,1.529,.154,.471,0xe7d2af,M.ashlar)
      }
    }
    m.box(0,base+2.669,.431,6.11,.151,.994,0xd78e58,M.brick)
    placa(m,0,base+3.478)
    if(detalle){
      const z=base+4.898
      paño(m,0,z,.069,3.396,.941,0x3e6170,M.window)
      reja(m,0,z,.195,3.461,.991,marco)
    }
  },b.height,0xd49978)
}

function caseta(m,b,city){
  return volumen(m,b,city,marfil,({i,w,wall,base})=>{
    wall()
    m.box(0,b.height,.07,w+.187,.171,.218,barro,M.plaster)
    if(i===1)placa(m,0,base+1.688)
    if(i===3)paño(m,0,base+1.111,.063,1.352,2.492,marco,M.shutter)
  },b.height,0xe3baa0)
}

// Cinco agrupaciones de tablones y estructura de acero, de acuerdo
// con el encargo de 2021. Se usa el asiento común para poder descansar.
function bancos({tree},x,z,giro,n){
  for(let i=0;i<n;i++){
    const t=(i-(n-1)*.5)*2.179
    const pie=tree(x+Math.cos(giro)*t,z+Math.sin(giro)*t,'bench',.918,giro)
    if(pie)pie.finish={family:'forja',paint:0x263e39}
  }
}

function alcorque(site,x,z,n){
  const {tree,rng}=site,l=n*2.223
  const puntos=[[x-1.144,z-l],[x+1.144,z-l],[x+1.144,z+l],[x-1.144,z+l]]
  isla(site,puntos,0x618041,.081)
  ribbon(site,puntos,.087,marco,M.metal,.093,true,.077)
  for(let i=0;i<n;i++){
    const arbol=tree(x,z+4.473*(i-(n-1)*.5),'tree',5.35+rng()*.831)
    if(arbol)arbol.copa='ficus'
  }
}

function plazoleta(site){
  const {tree,m,h}=site
  const contorno=[[-9.855,-14.53],[15.811,-14.53],[15.811,13.119],[-11.229,13.119]]
  const piso=[[-7.802,-11.818],[12.697,-11.818],[14.757,-9.817],[14.757,8.514],
    [12.539,10.795],[-9.541,10.795],[-9.541,-9.972]]
  paving(site,contorno,0xd38974,M.paving,.029,3.126,[piso])
  surface(site,contorno,.029)
  solado(site,piso,0xa2b291,M.plaster,.049,4.658)
  ribbon(site,piso,.114,marfil,M.ashlar,.067,true)
  bancos(site,-5.61,-4.413,Math.PI/2,4)
  bancos(site,10.714,-4.866,-Math.PI/2,5)
  bancos(site,-.892,-10.751,Math.PI,2)
  bancos(site,-5.61,5.718,Math.PI/2,3)
  bancos(site,10.714,5.611,-Math.PI/2,3)
  alcorque(site,-7.659,-5.386,2)
  alcorque(site,-8.006,5.164,2)
  alcorque(site,13.427,-5.838,2)
  alcorque(site,13.427,3.729,2)
  for(const x of [-3.881,8.729])tree(x,-12.914,'lamp',5.161)
  for(const z of [8.463,12.493])maceta(m,15.521,h(15.521,z)+.034,z,.388,0xdf5364)
}

export function gaspar(world){
  const {city}=world
  for(const [x,z,i] of [[6954,-3029.8,7],[6953.85,-3039.88,1],[6957.73,-3047.87,7]]){
    const b=parcela(city,x,z,'')
    if(b)b.modelo=fachada(i)
  }
  const b=parcela(city,6926.31,-3034.45,'')
  if(b)b.modelo=caseta
  const {p}=plaza(world,{real:origen},plazoleta,24,301)
  const vista={key:'Gaspar',description:'Venta Gaspar · plaza Sol y Arena',aliases:'Princesa Almerimar',
    access:p(-2.418,7.127),face:p(9.614,3.911),pitch:-.068,hour:17.331}
  connectStreet(city,vista,p(-2.418,13.842))
  vistaBarrio(city,'La Cañada',vista)
}
