import { balcones, muro, porton, vitrina } from './huecos-tiendas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { letrero } from './pubs-eduardo.js'
import { vhada } from './pubs-real.js'
import { drawFronts } from './tiendas.js'

// Eje desde Eduardo Pérez hacia Masnou. El frente de la finca se
// adelanta sobre tres vanos. El local está al fondo, bajo los balcones.
const a=Math.atan2(1.82,12.05),fondo=4.252
export const soportalReal=(u,v)=>offset([-141.4,203.81],u,v,a)
const pilares=[.276,4.074,8.084,11.864]
const cal=0xfff6df,crema=0xeed4b2,hierro=0x383138

function balconesReales(o){
  const {m,w,nivel,i,y,cota,detalle}=o
  muro({...o,y:nivel-.16},cal,crema)
  balcones(o,i===16?5:i===13?4:2,3,{persiana:0xb8a290,salida:.367,ancho:1.072,curvo:true})
  if(i===14 || i===15)return
  const corte=i===13?w-4.325:w-4.281
  const x=(i===13?1:-1)*(corte-w)*.5
  paño(m,x,(y+nivel)/2,.003,corte,nivel-y,0xd2c6af,M.marble)
  if(i===13){
    porton(m,x-.747,cota(x-.747),2.483,nivel-cota(x-.747)-.343,detalle,hierro,true)
    vitrina(m,x+1.864,cota(x+1.864)+.173,1.674,nivel-cota(x+1.864)-.52,detalle,hierro,M.services,1)
  }else{
    vitrina(m,-1.064,cota(-1.064)+.073,3.586,nivel-cota(-1.064)-.428,detalle,hierro,M.services,0,.227,true)
  }
}

function porche(m,detalle,suelo,y){
  m.at(pose(-141.4,0,203.81,a),()=>{
    const techo=(x,z)=>[x,y-.171,z]
    m.quad(techo(-fondo,-.503),techo(.066,-.023),techo(.066,12.193),techo(-fondo,11.55),
      crema,M.plaster,undefined,[0,-1,0])
    for(const z of pilares){
      const x=-.219,b=suelo(z)
      m.box(x,(y+b)/2-.104,z,.524,y-b+.208,.522,cal,M.plaster)
      m.box(x,b+.311,z,.558,.751,.553,crema,M.marble)
      m.box(x,y-.344,z,.651,.423,.712,crema,M.marble)
      m.box(x,y-.178,z,.582,.355,.911,cal,M.plaster)
      m.box(-2.039,y-.198,z,3.741,.177,.211,cal,M.plaster)
      if(detalle)for(const h of [.72,1.291,1.86])m.box(x,b+h,z,.53,.024,.529,0xbfae98,M.marble)
    }
    for(const z of [2.126,6.079,10.031]){
      m.box(-.219,y-.22,z,.512,.265,3.721,cal,M.plaster)
      m.box(-2.243,y-.211,z,.863,.069,.112,0xffddb4,M.lamp)
    }
    // El paño retocado de la esquina y los rombos del escaparate
    // se ven de perfil al levantar la vista desde los soportales.
    m.at(pose(-fondo,0,5.402,-Math.PI/2),()=>{
      const b=suelo(2.347),h=y-b
      paño(m,2.966,b+h/2-.186,.012,6.034,h+.387,hierro,M.metal)
      vitrina(m,2.887,b+.049,3.96,h-.721,detalle,hierro,M.grocers,1,.367,true)
      for(const x of [.494,5.373]){
        for(let i=0;i<4;i++){
          const v=b+.35+i*.637
          m.quad([x-.356,v,.107],[x,v-.314,.107],[x+.356,v,.107],[x,v+.314,.107],crema,M.paint)
        }
      }
      paño(m,2.927,y-.461,.097,3.95,.287,0x93aa2e,M.metal)
      letrero(m,'54',5.498,y-.404,.131,.363,.253)
    })
  })
}

export function porticoReal(city){
  const b=city.blocks.cell(-153.615,211.67).find(b=>Math.hypot(b.cx+153.615,b.cz-211.67)<.012)
  const fila=b?.facades?.get(13),t=fila?.[0]
  if(!t || t.title!=='Vhada' || t.modelo || fila.length!==1 || b.passages ||
    !b.frentesCentro?.[16] || b.facades.has(14) || b.facades.has(15))return
  const p=contorno(b)
  if(![12.06,6.23,5.97,15].every((w,i)=>Math.abs(frente(p,i+13).w-w)<.074))return
  const q=soportalReal
  const y=city.land.base(b.cx,b.cz)+3.471
  b.clearance=3.471
  for(const i of [13,14,15,16])(b.dintelesCentro??=[])[i]=y
  b.passages=[{a:q(-1.32,-1.213),b:q(-1.32,13.153),width:fondo-1.32}]
  for(const z of pilares)city.solid(...q(-.219,z),.553,.553,a,3.737)
  city.addCeiling(...q(-2.087,5.933),4.346,12.238,a,y-.171,true)
  for(const i of [13,14,15,16])b.frentesCentro[i]=balconesReales
  city.fixture(q(-2.241,6.079),y-.283,.379)

  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  b.facades.delete(13)
  // El muro del local queda detrás de los pilares. La arista 14 es
  // la línea de los balcones y solo contiene las plantas superiores.
  const pared=b.localSoportal={outer:[q(-fondo,11.555),q(-fondo,5.335)],fila}
  colocar(t,pared,0,.024,6.198)
  b.interiorPasaje=(m,detalle)=>{
    porche(m,detalle,z=>city.land.base(...q(-.219,z)),y)
    drawFronts(m,pared.fila,city,y,y,detalle)
  }
  return Object.assign(t,{modelo:vhada,number:'56',aliases:'Soportales de Real indie Vada'})
}
