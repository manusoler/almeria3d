import { maquina } from './alzados-escorpio.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const azul=0x203969,rojo=0xb1242e,gris=0x36343c,blanco=0xfff8eb
const ladrillo=0xc87c60,marfil=0xead8b9,metal=0xa9a7a5,vidrio=0x415767
const lados=[-1,1]

function letrero(m,y,w,detalle){
  m.box(0,y,.118,w,.749,.197,azul,M.metal)
  paño(m,0,y-.141,.219,w,.362,rojo)
  letters(m,'INDALPIZZA',[0,y+.016,.228],[1,0],w*.778,.596,blanco,null,M.backlit)
  if(!detalle)return
  for(const s of lados){
    const x=s*w*.443
    m.tube([x,y,.224],[x,y,.24],.223,.223,blanco,M.plaster,14)
    m.tube([x,y,.244],[x,y,.253],.186,.186,0xf1ad44,M.plaster,14)
    for(const [u,v] of [[-.076,-.073],[.057,-.054],[.023,.074]])
      m.tube([x+u,y+v,.255],[x+u,y+v,.264],.047,.047,rojo,M.plaster,6)
    m.box(0,y+s*.367,.219,w,.027,.039,metal,M.chrome)
  }
}

function horno(m,x,y){
  m.box(x,y,.085,1.518,.71,.084,0x382820,M.metal)
  for(const lado of lados){
    const a=lado*.689+x
    m.box(a,y,.159,.119,.753,.196,0xb65a32,M.brick)
    for(let i=0;i<2;i++)m.ellipsoid(x+lado*(.179+.218*i),y-.107,.149,.106,.23-.074*i,.041,
      i?0xff7c28:0xffcb58,M.lamp,7,3)
  }
  m.box(x,y-.344,.176,1.444,.076,.175,0xe68843,M.brick)
  m.box(x,y+.307,.146,1.551,.108,.16,0xbe5d33,M.brick)
}

// Los dos locales comparten los colores del letrero. El de La Cañada
// se reconoce por la puerta con los cuadros de colores y el comedor.
export function pizzeria(m,t,w,h,detalle){
  const comedor=t.number==='13',x=w*.236,alto=h-.832
  paño(m,0,h*.5-.171,.021,w,h+.346,comedor?marfil:gris,M.plaster)
  letrero(m,h-.416,w-.044,detalle)
  const marco=comedor?blanco:metal
  ventana(m,-x,alto*.589,.043,w*.426,alto*.697,marco,vidrio,detalle,2)
  paño(m,x,alto*.5,.051,w*.364,alto,marco,M.metal)
  paño(m,x,alto*.499,.063,w*.33,alto-.112,vidrio,M.glass)
  paño(m,x,alto-.233,.077,w*.33,.339,gris)
  letters(m,comedor?'COMEDOR':'RECOGIDA',[x,alto-.233,.084],[1,0],w*.288,.222,blanco,null,M.backlit)
  if(!detalle)return true
  m.box(x-.126*w,1.166,.152,.036,.346,.044,metal,M.chrome)
  if(comedor){
    for(let i=0;i<8;i++)paño(m,x+(i%4-1.5)*.303,.847+Math.floor(i/4)*.337,.075,.292,.321,
      [0x2f99a1,0x233d83,0xd53531,0xc0ad40,0x668d43][i%5])
    m.box(-x,alto*.258,.183,w*.436,.073,.237,marco,M.marble)
    letters(m,'PIZZAS',[-x,alto*.773,.161],[1,0],1.713,.281,blanco)
  }else{
    horno(m,-x,alto*.584)
    m.box(-x,alto*.321,.174,w*.441,.107,.301,marfil,M.marble)
    for(let i=0;i<4;i++){
      const u=-x+.85+.033*(i%3)
      m.box(u,alto*.321+i*.083+.102,.167,.648,.071,.241,blanco)
      paño(m,u,alto*.321+i*.083+.101,.291,.613,.037,rojo)
    }
  }
  return true
}

function garaje(m,x,y,w){
  paño(m,x,y+1.184,.031,w,2.664,gris)
  paño(m,x,y+1.165,.037,w-.142,2.576,0x95969c,M.shutter,[0,0,w,3])
}

// Vuelos de ladrillo, paños acristalados y el toldo del primer piso.
export function pisosPizza({m,w,i,y,base,top,nivel,detalle,b}){
  const bajo=!b.minHeight,pie=bajo?nivel:base
  paño(m,0,(y+top)/2,0,w,top-y,ladrillo,M.brick,[0,0,w/3,(top-y)/3])
  if(bajo && i===0 && w>14)garaje(m,4.982,base,3.535)
  if(top-pie<6)return
  const h=(top-pie-.149)/4,balcones=i===1 || bajo && i===0
  const n=balcones?2:Math.max(1,Math.round(w/2.917)),d=Math.min(w/n,4.421)
  for(let k=0;k<n;k++){
    const x=-w/2+d*(k+.5)
    for(let j=0;j<4;j++){
      const a=pie+j*h
      if(balcones){
        paño(m,x,a+h*.493,.018,d-.136,h-.13,0x724539)
        ventana(m,x,a+h*.502,.061,d*.656,h*.77,blanco,vidrio,detalle,3)
        m.box(x,a+.272,.689,d-.081,.683,.162,ladrillo,M.brick)
        m.box(x-d*.48,a+h/2,.351,.138,h,.762,ladrillo,M.brick)
        paño(m,x,a+.794,.697,d-.167,.385,vidrio,M.glass)
        m.box(x,a+1.004,.712,d-.101,.061,.071,blanco,M.metal)
        if(detalle && !j && !k){
          const u=x-d*.463,v=x+d*.463
          m.quad([u,a+h-.114,.683],[u,a+h-.836,1.628],[v,a+h-.836,1.628],[v,a+h-.114,.683],marfil,M.cloth)
        }
      }else{
        const l=Math.min(d*.592,1.535)
        ventana(m,x,a+h*.573,.041,l,h*.51,blanco,vidrio,detalle)
        const cierre=[.19,.751,.477,.976][(j+3*k)%4]*h*.5
        paño(m,x,a+h*.823-cierre/2,.112,l-.068,cierre,marfil,M.shutter,[0,0,l,cierre])
        if(detalle && k===1 && j===2)maquina(m,x,a+.216)
      }
    }
  }
  m.box(0,top-.074,.091,w,.147,.207,ladrillo,M.brick)
}

export function esquinaPizza(datos){
  const {m,w,cota,detalle}=datos
  pisosPizza(datos)
  m.at(pose(3.43-w/2,cota(3.43-w/2),0),()=>{
    garaje(m,-1.525,0,2.791)
    ventana(m,1.766,1.601,.045,2.035,1.625,gris,vidrio,detalle)
    letrero(m,2.917,6.745,detalle)
    if(detalle){
      paño(m,.475,1.338,.065,1.075,2.525,gris)
      paño(m,.475,1.449,.075,.918,1.876,vidrio,M.glass)
      m.box(.173,1.021,.096,.037,.359,.049,metal,M.chrome)
    }
  })
}

export function frenteCanada(datos){
  const {m,w,top,y,cota,detalle}=datos
  paño(m,0,(top+y)/2,0,w,top-y,0xe8a579,M.plaster)
  m.box(0,top-.272,.079,w,.541,.159,marfil,M.plaster)
  garaje(m,10.451-w/2,cota(10.451-w/2),3.044)
  if(w<21)return
  const x=17.45-w/2,a=cota(x)
  paño(m,x,a+1.621,.033,6.296,3.406,0xb2a193,M.marble,[0,0,3.418,1.642])
  ventana(m,x,a+1.232,.057,3.011,2.508,0xa3592a,vidrio,detalle,4)
  paño(m,x,a+.367,.159,3.043,.739,0x935023)
  paño(m,x,a+3.038,.052,4.091,.867,blanco)
  letters(m,'ASESORÍA MAÑAS',[x,a+3.247,.067],[1,0],3.851,.328,0x24604c)
  letters(m,'ABOGADOS',[x,a+2.848,.067],[1,0],2.103,.219,0x5d3537)
  garaje(m,23.57-w/2,cota(23.57-w/2),3.228)
  if(detalle)for(const d of [4.041,5.072])maquina(m,x+d,a+3.039)
}
