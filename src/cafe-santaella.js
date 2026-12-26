import { vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { mesaCalle } from './terrazas-centro.js'

const crema=0xf2d5b6,luz=0xffecd4,lona=0x513231,blanco=0xfffcf6,aluminio=0xcfc8bb
const laterales=[-1,1]

function toldo(m,x,w,y,d,detalle,rotulo){
  const l=x-w*.5,r=l+w
  m.quad([l,y+.42,.141],[l,y,d],[r,y,d],[r,y+.42,.141],lona,M.cloth)
  m.quad([l,y+.398,.141],[r,y+.398,.141],[r,y-.018,d],[l,y-.018,d],crema,M.cloth)
  paño(m,x,y-.119,d,w,.248,lona,M.cloth)
  m.box(x,y+.017,d,w,.041,.046,aluminio,M.metal)
  if(rotulo)letters(m,'CROISSANT D’OR',[x,y-.115,d+.012],[1,0],w*.68,.274,luz)
  if(!detalle)return
  for(const s of laterales){
    const u=x+s*(w*.5-.135)
    m.tube([u,y+.39,.183],[u-s*.416,y+.113,d*.47],.044,.047,aluminio,M.metal,6)
    m.tube([u-s*.416,y+.113,d*.47],[u,y-.022,d],.037,.048,aluminio,M.metal,6)
  }
}

function croissant(m,t,w,h,detalle){
  const ancho=w/2,d=ancho-.448,alto=h-.885
  paño(m,0,h/2-.133,.024,w,h+.311,crema,M.plaster)
  for(const s of laterales){
    const x=ancho*.5*s
    const recorte=s<0?[.037,.506,.451,.744]:[.394,.006,.743,.245]
    paño(m,x,alto*.5,.063,d,alto,0xc0ad9c,s<0?M.services:M.grocers,recorte)
    m.box(x,.193,.111,d,.268,.181,0xab8764,M.marble)
    const hoja=s<0?.36:1.04
    m.box(x+hoja,alto*.5,.114,.064,alto,.139,aluminio,M.metal)
    if(detalle){
      m.box(x+hoja-.166,1.053,.183,.043,.746,.091,aluminio,M.chrome)
      for(const q of [-1,0,1]){
        const v=x+d*.257*q
        m.post(v,alto-.507,.193,.484,.015,0x44332b,M.metal,5)
        m.post(v,alto-.583,.193,.186,.166,0xd7b55c,M.metal,8,.071)
        m.post(v,alto-.601,.193,.035,.126,0xffedb5,M.lamp,8)
      }
    }
  }
  if(detalle && t)for(let i=0;i<4;i++){
    const x=-w*.413+i*.992
    paño(m,x,h-.449,.061,.581,.492,0xb4967a,M.shutter,[0,0,.47,.666])
  }
  if(t)toldo(m,0,w-.225,h-1.189,1.574,detalle,true)
  else{
    // Los brazos de los toldos dejan pasar el tronco de la acera lateral.
    const l=-w*.5+.112,r=-l
    toldo(m,(l-.997)/2,-.997-l,h-1.189,1.266,detalle,false)
    toldo(m,(r-.271)/2,r+.271,h-1.189,1.266,detalle,false)
  }
  return true
}

function balcones({m,w,y,i,nivel,top,detalle}){
  const paso=w/4,planta=(top-nivel)/2
  for(const z of [nivel-.174,nivel-.042,top-.187,top-.081])
    m.box(0,z,.075,w+.044,.112,.233,luz,M.marble)
  for(let j=0;j<2;j++){
    const base=nivel+.333+j*planta,h=planta*.667
    for(let k=0;k<4;k++){
      const x=paso*(k-1.5),z=base+h/2
      paño(m,x,z,.024,1.532,h+.212,luz,M.marble)
      paño(m,x,z,.046,1.209,h,0x8f7155)
      paño(m,x,z,.068,1.047,h-.087,0x515e62,M.window)
      if(detalle){
        m.box(x,z,.087,.076,h,.053,blanco,M.plaster)
        m.box(x,z+h*.302,.104,1.093,.079,.062,blanco,M.metal)
        for(const s of laterales)m.box(x+s*.551,z,.077,.081,h,.058,blanco,M.metal)
        const d=base+h+.238
        m.tube([x,d,.014],[x,d,.116],.096,.089,luz,M.marble,8)
        m.tube([x,d,.118],[x,d,.127],.049,.049,0x9c7e5d,M.plaster,8)
      }
      vuelo(m,x,base,1.717,.481,luz,detalle)
      m.box(x,base-.174,.207,1.642,.094,.515,0xe0bb98,M.marble)
    }
  }
  const esquina=(i===0?1:-1)*(w/2-.175)
  const n=Math.ceil((top-y)/.451),d=(top-y)/n
  if(detalle)for(let k=0;k<n;k++)m.box(esquina,y+d*(k+.5),.055,.389,d-.031,.207,luz,M.marble)
}

function esquina(datos){
  const {m,w,y,top,i,nivel,cota,detalle}=datos
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  balcones(datos)
  if(i===0)return
  const ancho=w-3.312,x=(ancho-w)/2,base=cota(x)
  m.at(pose(x,base,0),()=>croissant(m,null,ancho,nivel-base-.068,detalle))
  const u=w/2-1.543,z=cota(u)
  cuarterones(m,u,z+.114,.063,1.821,2.795,0x51372a,detalle)
  toldo(m,u,2.864,nivel-1.226,1.257,detalle,false)
  placaCalle(m,u,nivel-.542,'PADRE SANTAELLA')
}

export function cafeSantaella(world,finca){
  const {city}=world,b=finca(145.8,184.26)
  if(!b || contorno(b).length!==4 || b.facades?.size)return
  const p=contorno(b),bajo=frente(p,0)
  if(!alta(city,b,0,.192,bajo.w-.189,'cafe','Croissant d’Or','',croissant))return
  b.frentesCentro=[esquina,esquina]
  // Cada fila gira con su fachada. En el retorno queda libre el árbol
  // cartografiado entre las dos mesas, junto a la entrada de la casa.
  for(const i of [0,1]){
    const f=frente(p,i)
    forecourt(world,[f.x,f.z,f.yaw],site=>{
      const fila=i===0?[-3.241,-.32,3.126]:[-4.574,.682]
      for(const [k,u] of fila.entries()){
        const v=i===0?1.478:1.319,libre=i===0?k===1:k===0
        mesaCalle(site,u,v,-Math.PI/2,libre?0:k*2+1,null,lona,i===0?.104:.061)
      }
    },9,183)
  }
}
