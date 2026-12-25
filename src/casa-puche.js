import { M } from './mesh.js'
import { cuarterones, paño, reja, volumen } from './levante-arquitectura.js'
import { acceso, columna } from './portadas.js'
import { edificio } from './fincas.js'
import { letters } from './lettering.js'

const piedra=0xc6a37b,cal=0xfff6e5,hierro=0x323331,madera=0x613618

export function balconForjado(m,x,y,ancho,fondo,c,detalle,barrote=hierro){
  m.box(x,y-.07,fondo*.5-.031,ancho+.164,.143,fondo+.134,c,M.marble)
  reja(m,x,y+.447,fondo,ancho,.924,barrote)
  for(const s of [-1,1]){
    const u=x+s*ancho*.5
    for(const k of [.043,.885])m.box(u,y+k,fondo*.5,.047,.061,fondo,barrote,M.metal)
    if(detalle)for(let j=0;j<4;j++)m.box(u,y+.45,fondo*j*.25,.043,.923,.029,barrote,M.metal)
  }
}

function hueco(m,x,y,ancho,h,balcon,detalle){
  paño(m,x,y+h*.5,.034,ancho+.117,h+.13,0x795b45)
  cuarterones(m,x,y,.041,ancho,h,madera,detalle)
  if(balcon){
    balconForjado(m,x,y,ancho+.485,.486,piedra,detalle)
    m.box(x,y-.169,.106,ancho+.28,.125,.489,piedra,M.ashlar)
    m.post(x,y-.662,.147,.513,.122,piedra,M.marble,8,.387)
  }else if(detalle){
    reja(m,x,y+h*.5,.165,ancho+.219,h+.128)
    m.box(x,y-.109,.089,ancho+.369,.117,.271,piedra,M.ashlar)
  }
}

function entrada(m,y,nivel,ancho,detalle){
  const alto=nivel-y
  const r=Math.min(ancho*.092,1.249)
  acceso(m,0,y,.057,r,alto-r-.171,piedra,detalle,0x4a2d21)
  for(const s of [-1,1]){
    const u=s*(r+.474)
    columna(m,u,y,.221,alto-.146,.172,piedra,detalle)
    m.box(u,nivel-.117,.222,.54,.162,.683,0xebd2a4,M.marble)
  }
  cuarterones(m,0,nivel+.102,.041,1.462,2.127,madera,detalle)
  balconForjado(m,0,nivel+.091,r*2+1.516,.765,piedra,detalle)
  if(detalle){
    const k=ancho*.169
    m.box(0,nivel+.508,.81,k,.666,.033,0x39352d,M.cloth)
    letters(m,'CASA DE LOS PUCHE',[0,nivel+.511,.838],[1,0],k-.091,.233,0xedd1a7)
  }
}

function casa(m,b,city,detalle,puerta){
  const h=b.height,nivel=h-2.735
  return volumen(m,b,city,cal,({i,w,low,base,wall})=>{
    wall()
    if(w<.52)return
    paño(m,0,(low+base+.42)*.5,.012,w,base+.42-low,0xd7cab8,M.ashlar)
    m.box(0,nivel-.119,.039,w,.148,.173,piedra,M.marble)
    m.box(0,h-.134,.046,w,.184,.314,0xd9bf99,M.marble)
    if(i===puerta){
      entrada(m,base,nivel,w,detalle)
      for(const s of [-1,1]){
        hueco(m,s*w*.326,nivel+.036,1.113,2.146,true,detalle)
        hueco(m,s*w*.326,base+.519,1.591,2.135,false,detalle)
        if(detalle)m.box(s*w*.247,nivel-.093,.116,.147,.289,.207,piedra,M.marble)
      }
    }else if(w>6.424){
      const n=Math.floor(w/4.27)
      for(let j=0;j<n;j++){
        const x=((j+.5)/n-.5)*w
        if(nivel>base+2.01)hueco(m,x,base+.466,1.442,Math.min(1.979,nivel-base-.752),false,detalle)
        hueco(m,x,nivel+.021,1.065,2.14,true,detalle)
      }
    }
  },h,0xe3c4a0)
}

function torreon(m,b,city,detalle){
  return volumen(m,b,city,cal,({w,wall})=>{
    wall()
    m.box(0,b.height-.073,.066,w+.143,.17,.212,piedra,M.marble)
    if(w>2.917)hueco(m,0,b.minHeight+.767,.926,1.226,false,detalle)
  })
}

export function casaPuche(world){
  return edificio(world.city,{barrio:'Casco histórico',key:'Puche',nombre:'Casa de los Puche',
    descripcion:'Casa de los Puche · Plaza Bendicho',aliases:['Casa de los Puche','Prendimiento','Jesús Cautivo de Medinaceli'],
    real:[-279.47,258.35,1,[-6.764,16.498,-.145,-1.837]],local:[-247.05,250.17,2,[-8.82,11.54,-.127]],
    dibuja:casa,plantas:torreon,alto:6.2,hora:10.566})
}
