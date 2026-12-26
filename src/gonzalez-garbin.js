import { bajoCinco } from './bajos-orbera.js'
import { vano } from './compania-maria.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { aplique } from './mobiliario-navarro.js'
import { pisoCinco } from './miradores-orbera.js'
import { ventana } from './ventanas.js'

const piedra=0xcebba8,marfil=0xf5ebd6,acero=0x696464,metal=0x414044
const salidas=[[17.761,'32'],[41.202,'28']]
const inicio=10.757,fin=44.681

// Las luminarias salen de las medianeras y de la franja entre dos
// balcones. Un pie de farola aquí cortaría la acera de los pares.
export function lucesGarbin(world,b){
  const {x,z,w,yaw}=frente(contorno(b),14)
  forecourt(world,[x,z,yaw],site=>{
    for(const u of [inicio,(inicio+fin)/2,fin])aplique(site,b,14,u,5.299)
  },w*.5+2,141)
}

// El catastro divide el costado de la manzana en tres. Sólo los
// primeros metros son de San Leonardo 5. El resto llega a Juan Lirola.
function tramo(datos,l,r,modelo){
  const x=(l+r-datos.w)/2
  datos.m.at(pose(x,0,0),()=>modelo({...datos,w:r-l,cota:u=>datos.cota(u+x)}))
}

function puertas(m,t,w,h,detalle){
  const z=Math.min(h-.394,2.533)
  paño(m,0,h/2-.186,.047,w,h+.373,piedra,M.marble)
  paño(m,0,z*.5,.062,w-.382,z,0x353434,M.window)
  paño(m,0,z*.5,.106,w-.396,z,metal,M.rail,[0,0,w*1.52,1])
  for(const s of [-1,1]){
    m.box(s*(w*.5-.203),z*.5,.084,.093,z,.156,piedra,M.marble)
    if(detalle)m.box(s*.102,z*.461,.148,.046,.388,.092,acero,M.chrome)
  }
  m.box(0,z+.184,.066,.442,.26,.067,metal,M.metal)
  letters(m,t.number,[0,z+.186,.118],[1,0],.321,.187,marfil)
  return true
}

export function portalesGarbin(city,b){
  for(const [x,n] of salidas)alta(city,b,14,x-1.144,x+1.144,'door','',n,puertas,'Calle González Garbín')
}

export function garbinBajo(datos){
  const {m,w,y,nivel,cota,detalle}=datos
  tramo(datos,0,inicio,bajoCinco)
  for(const [a,b,n,c] of [[inicio,fin,10,piedra],[fin,w,3,marfil]]){
    const l=b-a
    paño(m,(a+b-w)/2,(y+nivel)/2,0,l,nivel-y,c,M.marble,[0,0,l/3,(nivel-y)/3])
    for(let i=0;i<n;i++){
      const u=a+l*(i+.5)/n,x=u-w/2
      if(salidas.some(([v])=>Math.abs(v-u)<2.141))continue
      const h=nivel-cota(x),alto=h*.485,ancho=l/n*.601
      const centro=nivel-.417-alto/2
      ventana(m,x,centro,.037,ancho,alto,acero,0x45535b,detalle,2)
      if(!detalle)continue
      if(a===inicio){
        paño(m,x,nivel-.892*h,.051,ancho,.316,metal,M.shutter)
        if(i%3===0)paño(m,x,centro,.142,ancho-.098,alto-.091,0x36554d,M.shutter)
      }else reja(m,x,centro,.106,ancho,alto,metal)
    }
  }
}

function forja({m,w,base,top,plantas,detalle}){
  const h=(top-base)/plantas
  paño(m,0,(base+top)/2,0,w,top-base,piedra,M.marble,[0,0,w/3,(top-base)/3])
  for(let i=0;i<8;i++){
    const x=(i-3.5)*w/8
    for(let j=0;j<plantas;j++){
      const y=base+h*j+.218
      balconera(m,x,y,1.428,2.142,marfil,detalle,(i+j)%3!==1)
      vuelo(m,x,y,2.957,.647,piedra,detalle)
      if(detalle){
        m.box(x,y-.167,.391,2.968,.087,.706,marfil,M.marble)
        for(let k=-3;k<=3;k++)for(const s of [-1,1]){
          const a=x+k*.391-s*.17,b=a+s*.34
          m.quad([a-.016,y+.158,.672],[a+.016,y+.158,.672],[b+.016,y+.753,.672],
            [b-.016,y+.753,.672],metal,M.metal)
        }
      }
    }
    m.box(x,top-.168,.165,3.027,.297,.373,piedra,M.marble)
  }
}

function esquina({m,w,base,top,detalle}){
  paño(m,0,(base+top)/2,0,w,top-base,marfil,M.marble,[0,0,w/3,(top-base)/3])
  for(const j of [-1,0,1]){
    const x=w*j/3
    ventana(m,x,base+1.594,.045,1.322,2.009,marfil,0x4c555a,detalle,2)
    vano(m,x,base+3.838,base+5.413,.054,.678,detalle)
    for(const y of [base+.562,base+3.839]){
      paño(m,x,y+.289,.189,1.327,.577,metal,M.rail,[0,0,1.6,1])
      m.box(x,y+.583,.189,1.377,.036,.053,metal,M.metal)
    }
  }
  m.box(0,base+6.939,.104,w,.177,.237,piedra,M.marble)
}

export function garbinPisos(datos){
  tramo(datos,0,inicio,pisoCinco)
  tramo(datos,inicio,fin,forja)
  tramo(datos,fin,datos.w,esquina)
}
