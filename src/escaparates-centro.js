import { M, tint } from './mesh.js'
import { paño } from './levante-arquitectura.js'

const metal=0x383939,cal=0xf5ebda
const perfiles=[0x302d28,0x44484a,0xe3ded3,0x514c46,0x484035,0x636052]
const tejidos=[0x9b4439,0x32443f,0x917047,0xe5d5b9,0x30363c]
const salas=[[M.showcase,0],[M.showcase,1],[M.grocers,0],[M.workshops,0],[M.showcase,3],[M.services,1]]

function toldo(m,x,y,w,c){
  const u=x-w/2,v=x+w/2,h=y-.472
  m.quad([u,y,.173],[u,h,1.226],[v,h,1.226],[v,y,.173],c,M.cloth)
  paño(m,x,h-.087,1.226,w,.181,c,M.cloth)
  paño(m,x,h-.142,1.232,w,.026,cal)
  for(const a of [u+.105,v-.105])
    m.tube([a,y-.943,.12],[a,h-.036,1.14],.026,.026,metal,M.metal,4,false)
}

// Los negocios identificados se dibujan con sus rótulos, puertas y
// accesos habituales. Dividir sólo el espacio libre entre dos locales.
export function escaparates(m,w,cota,nivel,filas,semilla,detalle){
  let fin=0
  for(let i=0;i<=(filas?.length||0);i++){
    const a=fin,b=filas?.[i]?.l??w
    fin=filas?.[i]?.r
    if(b-a<1.967)continue
    const n=Math.max(1,Math.round((b-a)/6.814)),paso=(b-a)/n
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*paso-w*.5,d=paso-.327
      const y=cota(x),h=nivel-y-.183
      if(h<2.33)continue
      const k=(semilla+5*i+17*j)>>>0
      const marco=perfiles[k%perfiles.length]
      const cerco=k%3?marco:tint(marco,.74)
      const cristal=h-Math.min(.62,h*.145)
      const [mat,fila]=salas[k%salas.length]
      const recorte=Math.max(.006,.499-d/13.7)
      paño(m,x,y+h*.5-.19,.034,d,h+.38,cerco,M.metal)
      paño(m,x,y+cristal*.5,.062,d-.14,cristal,0xf2eee4,mat,[recorte,fila*.25+.003,1-recorte,fila*.25+.247])
      m.box(x,y+(cristal+h)*.5,.098,d,h-cristal,.153,marco,M.metal)
      if(!detalle)continue
      m.box(x,y+.112,.098,d,.157,.161,0xbeb7aa,M.marble)
      const hojas=Math.max(1,Math.round(d/1.316)),q=d/hojas
      for(let t=0;t<=hojas;t++){
        const u=x+(t-hojas/2)*q
        m.box(u,y+cristal*.5,.106,.066,cristal,.09,marco,M.metal)
      }
      const puerta=x+q*((k%hojas)-(hojas-1)/2)
      paño(m,puerta,y+cristal*.5,.121,q-.07,cristal-.075,0x39464d,M.glass)
      m.box(puerta,y+cristal-.253,.148,q,.083,.061,marco,M.metal)
      m.box(puerta+q*.339,y+1.106,.198,.039,.597,.049,cal,M.chrome)
      if(k%5===0 && d>3.574 && cristal>2.758)toldo(m,x,y+cristal+.048,d,tejidos[(k>>>4)%tejidos.length])
      else for(const s of [-1,1])paño(m,x+s*d*.423,y+cristal+.136,.181,.22,.043,cal,M.lamp)
    }
  }
}

// Balcones de forja en las fachadas continuas. Conservar también los
// cantos laterales desde una vista rasante a lo largo del Paseo.
export function vuelo(m,x,y,w,d,color,detalle){
  m.box(x,y-.067,d*.5,w,.148,d+.083,color,M.marble)
  paño(m,x,y+.466,d,w-.058,.896,metal,M.rail,[0,0,w,1])
  m.box(x,y+.893,d,w,.058,.068,metal,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+s*(w/2-.032)
    m.box(u,y+.431,d,.058,.889,.059,metal,M.metal)
    m.box(u,y+.893,d/2,.055,.057,d,metal,M.metal)
    m.quad([u,y,0],[u,y,d],[u,y+.887,d],[u,y+.887,0],metal,M.rail,[0,0,d,1])
  }
}

export function balconera(m,x,y,w,h,cerco,detalle,abierta=true){
  paño(m,x,y+h/2,.043,w+.324,h+.26,cerco)
  paño(m,x,y+h/2,.067,w+.071,h+.079,0x574639,M.iroko)
  paño(m,x,y+h/2,.085,w-.114,h-.084,0x384246,M.window)
  if(!detalle)return
  paño(m,x,y+h/2,.105,.07,h,0x83634c)
  paño(m,x,y+h*.781,.107,w,.062,0x735540)
  m.box(x,y+h+.131,.117,w+.519,.148,.334,cerco,M.marble)
  for(const s of [-1,1]){
    m.box(x+s*(w*.5+.108),y+h*.5,.096,.134,h,.143,cerco,M.marble)
    const d=w*(abierta?.174:.456)
    paño(m,x+s*(w-d)*.5,y+h*.498,.196,d,h*.992,0x586153,M.shutter,[0,0,.7,2.1])
  }
}
