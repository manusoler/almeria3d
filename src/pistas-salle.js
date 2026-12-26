import { M, UP } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { schoolBack, schoolHoop } from './courts.js'
import { paño } from './levante-arquitectura.js'
import { pistaEscolar } from './patios-colegios.js'
import { paving, surface } from './suelo.js'
import { ventana } from './ventanas.js'

const cal=0xefe9d8,verde=0x5e793f,acero=0x314034
const giro=.014
const centro=[39.29,-32.897],largo=37.628

// El aula más próxima a la Rambla tiene su puerta frente al comienzo
// de la galería. La planta baja se lee desde la galería, no desde la pista.
export function aulasPistas(m,{w,base,low},alto,detalle){
  const y=base+.58,pie=low-1.895
  paño(m,0,(y+pie+.87)/2,.022,w,y+.87-pie,verde)
  m.box(0,y+3.478,.036,w,.176,.134,0xbdb9ad)
  m.box(0,alto-.216,.073,w,.25,.287,cal)
  const n=Math.round(w/3.243)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w/n
    if(i===2 || i===9){
      ventana(m,x,y+1.106,.037,1.837,2.597,acero,0x444a46,detalle,2,true)
      m.box(x,y+2.555,.152,2.088,.105,.431,cal,M.marble)
    }else ventana(m,x,y+1.684,.074,1.371,1.503,0xe2d6c6,0x646665,detalle)
    ventana(m,x,y+5.798,.046,1.385,1.659,0xd3c7b9,0x615f5b,detalle)
    if(detalle && i%4===0)m.box(x,y+2.949,.101,.462,.137,.24,cal,M.lamp)
  }
}

function galeria({city,a,m,p,h,y,rect}){
  // El desnivel se salva con una escalera junto al extremo de la pista.
  const arriba=h(22.31,-10.193)+.032,abajo=h(...centro)+.036
  const n=Math.ceil((arriba-abajo)/.177),huella=.337,ancho=4.114,pie=-49.046
  const local=(u,v)=>offset(centro,u,v,giro)
  const cuerpo=(u,v,w,d,top,color)=>{
    const [x,z]=local(u,v)
    m.at(pose(x,top,z,giro),()=>{
      m.box(0,-1.176,0,w,2.352,d,color,M.plaster)
      m.floor(0,.009,0,w,d,0xcac2b6,M.tile,[0,0,w/4,d/4])
    })
    city.addStep(...p(x,z),w,d,a+giro,y+top+.009)
  }
  const inicio=pie-centro[1],fin=22.981,v=inicio+huella*n
  const x=-13.121
  cuerpo(x-ancho/2,(fin+v)/2,ancho,fin-v,arriba,verde)
  for(let i=0;i<n;i++){
    const altura=abajo+(arriba-abajo)*i/n
    cuerpo(x-ancho/2,inicio+huella*(i+.5),ancho,huella+.002,altura,0x777977)
  }
  const d=fin-inicio,[u,z]=local(x,(fin+inicio)/2)
  m.at(pose(u,arriba,z,giro),()=>{
    m.box(0,-1.037,0,.261,2.372,d,verde,M.plaster)
    m.box(0,.381,0,.063,.078,d,acero,M.metal)
    m.box(0,.848,0,.069,.076,d,acero,M.metal)
    const n=Math.ceil(d/2.565)
    for(let i=0;i<=n;i++){
      const v=d*(i/n-.5)
      m.box(0,.445,v,.168,1.092,.228,verde,M.plaster)
      if(i<n)m.box(0,.62,v+d/(2*n),.043,.493,d/n,acero,M.rail)
    }
  })
  rect(u,z,.264,d,arriba-abajo+1.037,giro)
}

function canastas({at,m,rect}){
  const blanco=0xfffbef,oro=0xe6c472
  const radio=(x,z,r,color)=>{
    const punto=(j,d)=>[x+d*Math.sin(j*TAU/32),.072,z+d*Math.cos(j*TAU/32)]
    for(let j=0;j<32;j++)m.quad(punto(j,r),punto(j,r+.051),punto(j+1,r+.051),punto(j+1,r),color,M.stripe,undefined,UP)
  }
  // Dos pistas de minibásquet atraviesan la de balonmano. Los soportes
  // pertenecen a los laterales, fuera del rectángulo de juego.
  for(const z of [-9.435,9.435]){
    const [u,v]=offset(centro,0,z,giro),l=11.757,d=6.839
    at(u,v,giro,()=>{
      m.floor(0,.068,0,.06,2*d,blanco,M.stripe)
      radio(0,0,1.541,blanco)
      for(const s of [-1,1]){
        m.floor(0,.068,s*d,2*l,.064,blanco,M.stripe)
        m.floor(s*l,.068,0,.067,2*d,blanco,M.stripe)
        m.at(pose(s*l,0,0,s===1?0:Math.PI),()=>{
          schoolHoop(m)
          for(const j of [-1,1])m.floor(-2.208,.067,j*1.728,4.424,.063,blanco,M.stripe)
          m.floor(-4.412,.067,0,.062,3.456,blanco,M.stripe)
          radio(-4.412,0,1.147,oro)
        })
        rect(...offset([u,v],s*(l+schoolBack),0,giro),.191,.191,3.55,giro)
      }
    })
  }
}

export function pistasSalle(site){
  const {m,p,city,at,rect}=site
  const hormigon={court:0xbdb4ad,border:0xb5ada7,handball:true}
  pistaEscolar(site,...centro,largo,18.687,hormigon,Math.PI/2+giro)
  const nivel=city.land.base(...p(...centro))
  city.land.platform(...p(...centro),12.74,20.12,site.a+giro,2.133,nivel)
  // El rellano de abajo continúa hasta el edificio. Sin él el terreno
  // sube bajo la escalera y acaba ocultando los peldaños inferiores.
  city.land.platform(...p(24.941,-49.317),2.948,3.658,site.a+giro,2.561,nivel)
  city.land.platform(...p(39.073,-60.218),9.772,4.77,site.a+giro,2.104)
  const patio=[[21.682,-.21],[45.155,-.17],[53.037,-7.774],[53.797,-68.686],[22.379,-68.657]]
  city.land.solado(...p(37.759,-36.634),30.58,57.23,site.a+giro)
  paving(site,patio,hormigon.border,M.plaster,.012,4,[],1.32)
  surface(site,patio,.012)
  galeria(site)
  canastas(site)
  at(39.073,-60.218,giro,()=>{
    m.floor(0,.02,0,19.609,9.869,0x818e79,M.rubber)
    m.floor(0,.031,0,18,9,0x688677,M.rubber)
    for(const x of [-9,-3,0,3,9])m.floor(x,.047,0,.061,9.067,cal,M.stripe)
    for(const s of [-1,1]){
      m.floor(0,.047,s*4.5,18,.064,cal,M.stripe)
      m.post(0,0,s*4.82,2.641,.068,cal,M.metal,6)
      rect(...offset([39.073,-60.218],0,s*4.82,giro),.149,.149,2.64)
    }
    m.box(0,2.407,0,.077,.102,9.61,cal)
    for(let i=0;i<=7;i++)m.box(0,1.447+i*.129,0,.023,.019,9.416,acero)
    for(let j=-35;j<=35;j++)m.box(0,1.915,j*.134,.023,.948,.019,acero)
  })
}
