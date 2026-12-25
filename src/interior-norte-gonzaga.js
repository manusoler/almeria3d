import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, parcela, volumen } from './levante-arquitectura.js'
import { cruz } from './portadas.js'
import { settleGarden } from './suelo.js'
import { panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'

const plata=0xb6b6ad,vidrio=0x539896,caliza=0xe0c2aa,cal=0xfcf7e9,bronce=0x887047

function campanario(m,y,detalle){
  const altura=5.872
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      m.box(s*1.438,y+altura/2,-7.955+k*1.325,.123,altura,.121,plata,M.metal)
    }
    for(const h of [.146,2.215,4.257,5.808]){
      m.box(s*1.438,y+h,-7.955,.118,.098,2.869,plata,M.metal)
      m.box(0,y+h,-7.955+s*1.325,3.126,.098,.113,plata,M.metal)
    }
    const u=s*.694
    m.box(u,y+2.449,-7.955,.105,.603,.118,0x535756,M.metal)
    m.post(u,y+1.663,-7.955,.683,.356,bronce,M.metal,detalle?14:7,.223)
    m.post(u,y+1.501,-7.955,.183,.457,bronce,M.metal,detalle?14:7,.356)
    if(detalle){
      m.box(u,y+2.564,-7.955,.89,.147,.297,0x79482d,M.iroko)
      m.post(u,y+1.514,-7.955,.045,.499,0xc7994e,M.metal,14)
      m.ellipsoid(u,y+1.437,-7.955,.057,.127,.057,0x453e30,M.metal,8,4)
    }
  }
  m.box(0,y+2.566,-7.955,2.962,.083,.086,plata,M.metal)
  cruz(m,0,y+3.033,-6.596,2.564,plata)
}

function templo(m,b,city,detalle){
  const techo=b.height-4.831
  return volumen(m,b,city,caliza,({i,w,low,base,wall})=>{
    const friso=techo-1.855
    const n=Math.round(w/1.803),ancho=w/n
    if(!detalle)wall()
    else{
      // Placas de piedra con juntas finas. La banda continua de vidrio
      // lleva la luz al interior por encima de los paños ciegos.
      wall(undefined,undefined,low,friso,0xc0a78d)
      for(let j=0;j<n;j++){
        const x=ancho*(j+.5-n/2)
        const filas=Math.ceil((friso-low)/1.262)
        for(let k=0;k<filas;k++){
          const c=tint(caliza,.931+((k*173+j*89+k*j*38)%177)*.00068)
          panel(m,x,friso-(k+1)*1.262,.026,ancho-.031,1.236,c,M.marble)
        }
      }
    }
    panel(m,0,friso,.025,w,1.855,vidrio,M.window)
    for(let j=0;j<=n;j++){
      const x=ancho*(j-n/2)
      panel(m,x,friso,.049,.043,1.84,0x477f7d,M.metal)
    }
    for(const y of [friso,techo-.121])m.box(0,y,.034,w+.092,.135,.185,plata,M.metal)
    m.box(0,techo+.011,.047,w+.176,.194,.276,cal,M.plaster)
    panel(m,0,low,.041,w,base+.522-low,0xc0997d,M.ashlar)
    if(i===1)m.at(pose(0,0,4.718),()=>campanario(m,techo,detalle))
  },techo,0xceb79e)
}

function cancel({m,h,rect,tree,patch}){
  const piedra=0xb99c84,puerta=0x54382a
  patch(0,4.732,13.553,9.628,0xd7c9b2,M.paving)
  for(const s of [-1,1]){
    m.box(s*3.514,1.89,1.212,.189,5.916,2.744,cal,M.plaster)
    m.box(s*2.761,1.89,2.489,1.512,5.916,.256,cal,M.plaster)
    m.box(s*1.023,1.471,2.325,2.036,3.911,.148,puerta,M.iroko)
    for(let j=0;j<7;j++)m.box(s*(j+.5)*.274,1.469,2.421,.211,3.748,.086,0x876349,M.iroko)
    m.box(s*.173,1.411,2.506,.061,.975,.112,bronce,M.metal)
  }
  m.box(0,4.627,1.172,7.194,.432,2.839,cal,M.plaster)
  m.box(0,3.957,2.462,4.423,1.167,.25,cal,M.plaster)
  m.box(0,3.387,2.559,4.418,.149,.287,piedra,M.marble)
  letters(m,'SAN LUIS GONZAGA',[0,3.839,2.602],[1,0],4.039,.318,0x6a483d)
  cruz(m,2.728,2.371,2.664,1.578,bronce)
  rect(0,1.286,7.171,2.626,4.836)
  for(const s of [-1,1]){
    const u=7.968*s
    for(const v of [3.872,7.763])tree(u,v,'tree',6.243)
    const y=h(u,5.813)
    m.box(u,y-.061,5.813,1.095,.531,4.969,cal,M.marble)
    m.box(u,y+.19,5.813,.865,.057,4.812,0x856041,M.dirt)
    for(let i=-5;i<=5;i++)m.ellipsoid(u,y+.351,5.813+i*.397,.412,.348,.426,i%3?0x63833e:0x72954a,M.grass,7,4)
    rect(u,5.813,1.071,4.961,.621)
  }
}

export function sanLuisGonzaga(world){
  const {city}=world
  const b=parcela(city,1259.03,-819.32,'')
  if(!b)return
  b.modelo=templo
  const first=city.streetProps.length,{x,z,yaw}=frente(contorno(b),1)
  const {p}=forecourt(world,[x,z,yaw],cancel,18,211)
  settleGarden(city,first)
  vistaBarrio(city,'San Luis',{key:'Gonzaga',description:'Parroquia de San Luis Gonzaga',
    access:p(13.812,16.135),face:p(-4.417,-2.613),pitch:-.233,hour:12.432})
}
