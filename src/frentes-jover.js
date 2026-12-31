import { dintel } from './fachada-puga.js'
import { balcones, cartel, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { aplique } from './murec.js'
import { M } from './mesh.js'
import { facadeOutline } from './portales.js'
import { cruzFarmacia } from './tiendas.js'

const cal=0xfffaeb,piedra=0xe6cc9d,miel=0xeacd92,nogal=0x613b24,gris=0x46403d
const verde=0x224c41,oro=0xffdc83,forja=0x3c3934,tostado=0xc6a372,teja=0xb86245

function esquina(o,tono,ancho){
  const {m,w,y,top,detalle}=o
  for(const s of [-1,1]){
    const x=s*(w-ancho)/2
    m.box(x,(top+y)/2,.049,ancho,top-y,.176,tono,M.marble)
    if(detalle)for(let h=top-.532;h>y;h-=.488)
      m.box(x,h,.143,ancho+.027,.041,.046,tono,M.marble)
  }
}

// La antigua Casa Grande da a dos calles. Cada uno de sus balcones
// tiene vuelo propio y se apoya en una pareja de pequeñas ménsulas.
function casaGrande(o){
  const {m,i,w,top,cota,detalle,nivel}=o
  const n=i===4?4:6,d=w/n
  muro(o,0xedc794,piedra,cal)
  esquina(o,tostado,.421)
  if(i===5)aplique(m,d,nivel-.561)
  balcones(o,n,1,{ancho:1.518,marco:piedra,persiana:0,bronce:true,salida:.556})
  for(let j=0;j<n;j++){
    const x=d*(j+.5)-w*.5,y=cota(x),h=Math.min(3.128,nivel-y-1.11)
    m.box(x,nivel+3.455,.132,2.185,.169,.278,tostado,M.marble)
    if(detalle){
      m.box(x,nivel+3.567,.215,2.293,.061,.274,piedra,M.marble)
      for(const s of [-1,1])m.box(x+s*.733,nivel-.284,.173,.159,.319,.395,tostado,M.marble)
    }
    if(i===4 && j===3)continue
    if(i===5 && j===0){
      vitrina(m,x,y+.062,1.832,h,detalle,piedra,M.services,0,.313,true)
      letters(m,'farmacia',[x,nivel-.667,.141],[1,0],3.396,.629,gris)
    }else if(j===1 || j===4)porton(m,x,y+.023,1.754,h,detalle,nogal,true)
    else{
      vitrina(m,x,y+.392,1.392,h-.322,detalle,piedra,M.services,0,.745)
      paño(m,x,y+h*.54,.167,1.392,h-.389,forja,M.rail,[0,0,1.47,2.7])
    }
  }
  m.box(0,top-.525,.103,w+.043,.117,.251,tostado,M.marble)
}

function botica(m,t,w,h,detalle){
  vitrina(m,0,.069,2.236,h-1.053,detalle,piedra,M.services,0,.688,true)
  letters(m,'farmacia',[0,h-.533,.168],[1,0],w-.325,.676,gris)
  cruzFarmacia(m,1.68,h-.489)
  if(detalle){
    paño(m,0,h-1.47,.229,1.847,.579,cal,M.metal)
    letters(m,'BALCAZAR',[0,h-1.47,.246],[1,0],1.649,.29,0x284c7b)
    numero(m,-1.613,2.221,'60')
  }
  return true
}

function casas(n,tono,plantas,puerta,num){
  return o=>{
    const {m,w,nivel,cota,detalle}=o,d=w/n
    muro(o,tono,piedra)
    esquina(o,tono===teja?piedra:cal,.323)
    if(num)aplique(m,w/2-d,nivel-.457)
    balcones(o,n,plantas,{marco:piedra,curvo:tono===teja,tallado:true,persiana:tono===teja?0:0xc2a57a})
    for(let i=0;i<n;i++){
      const x=d*(i+.5)-w/2,y=cota(x),h=Math.min(2.893,nivel-y-.413)
      if(i===puerta){
        porton(m,x,y+.037,1.645,h,detalle,nogal)
        if(num && detalle)numero(m,x+1.172,y+2.047,num)
      }else{
        const b=Math.min(1.47,d-.772)
        paño(m,x,y+h*.562,.042,b+.238,h-.182,piedra,M.marble)
        paño(m,x,y+h*.562,.057,b,h-.423,nogal,M.window)
        paño(m,x,y+h*.562,.159,b+.082,h-.325,gris,M.rail,[0,0,1.312,2.52])
        if(detalle)m.box(x,y+.338,.099,b+.275,.128,.31,piedra,M.marble)
      }
    }
  }
}

function edificioSiena(o){
  const {m,w,nivel,cota,detalle}=o
  const n=o.filas?4:6
  muro(o,miel,piedra,0xd4ac70)
  esquina(o,piedra,.314)
  balcones(o,n,3,{marco:piedra,ancho:1.159,persiana:0x805b42,salida:.362,curvo:true})
  if(o.filas){
    aplique(m,-w/4,nivel-.414)
    return
  }
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),y=cota(x)+.048
    if(i===2 || i===5)porton(m,x,y,1.661,nivel-y-.387,detalle,nogal)
    else{
      vitrina(m,x,y+.389,1.612,nivel-y-.987,detalle,nogal,M.grocers,0,i/n+.088)
      paño(m,x,(y+nivel)/2,.169,1.62,nivel-y-1.146,forja,M.rail,[0,0,1.631,1.724])
    }
  }
}

function siena(m,t,w,h,detalle){
  const d=w/4
  for(let j=0;j<4;j++){
    const x=d*(j-1.5),base=j===2?.037:.494
    dintel(m,x,0,h-.442,2.117,detalle)
    vitrina(m,x,base,2.003,h-base-.718,detalle,verde,M.grocers,0,(j+.5)/4,j===2)
    if(j!==2)m.box(x,.394,.156,2.18,.098,.35,piedra,M.marble)
    if(detalle){
      paño(m,x,h-.874,.218,1.966,.264,verde,M.metal)
      letters(m,'SIENA',[x,h-.874,.231],[1,0],1.134,.197,oro)
    }
  }
  cartel(m,'NEW SIENA',d*.5,h-.24,.276,3.719,.493,verde,oro)
  if(detalle){
    numero(m,0,2.107,'26')
    m.box(w/2-.186,2.825,.41,.091,.082,.92,forja,M.metal)
    m.box(w/2-.186,2.464,.69,.113,.562,.784,verde,M.metal)
    for(const s of [-1,1])
      letters(m,'BAR',[w/2-.186+s*.064,2.464,.69],[0,-s],.69,.314,oro)
  }
  return true
}

export function* frentesJover(city,locales){
  const edificio=fincasCentro(city)
  function mano(x,z,i,w,dibuja){
    const b=edificio(x,z)
    if(!b || b.minHeight || b.frentesCentro?.[i])return
    const p=b.outer||facadeOutline(b)
    if(!p[i] || Math.abs(frente(p,i).w-w)>.072)return
    b.outer=p
    ;(b.frentesCentro??=[])[i]=dibuja
    return b
  }
  const casa=mano(-476.695,290.505,4,19.003,casaGrande)
  if(casa && mano(-476.695,290.505,5,26.015,casaGrande)){
    const cota=city.land.base(casa.cx,casa.cz)+4.52
    casa.dintelesCentro??=[]
    casa.dintelesCentro[4]=casa.dintelesCentro[5]=cota
    locales.farmacia=alta(city,casa,4,14.55,18.678,'pharmacy','Farmacia Balcázar García','60',botica,'Calle de la Reina')
  }
  mano(-456.38,268.58,0,8.16,casas(2,teja,1,1,'2'))
  mano(-456.38,268.58,1,16.94,casas(5,teja,1,2))
  mano(-472.245,267.645,0,13.76,casas(3,0xf4ddcd,1,1,'4'))
  yield
  const bar=mano(-598.965,215.68,3,13.27,edificioSiena)
  if(bar){
    mano(-598.965,215.68,4,20.64,edificioSiena)
    locales.siena=alta(city,bar,3,.264,13.004,'food','Bar New Siena','26',siena,'Calle Pedro Jover')
  }
  mano(-610.735,215.635,2,12.41,casas(3,cal,1,1,'28'))
}
