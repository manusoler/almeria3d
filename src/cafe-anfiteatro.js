import { letters } from './lettering.js'
import { paño, volumen } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { mesaCalle } from './terrazas-centro.js'

const antracita=0x302e2e,gris=0x545451,claro=0xf5ebd7,teja=0xa66543

function tienda(m,w,h,base,detalle,puerta){
  const n=5,d=w/n
  for(let i=0;i<n;i++){
    const x=(i-2)*d,abre=i===2 && puerta
    const fondo=base+(abre?-.059:.441)
    paño(m,x,(h+fondo)*.5,.053,d-.044,h-fondo,0xf2d6bd,M.grocers,[i/n,.014,(i+1)/n,.241])
    m.box(x-d*.5,base+(h-base)*.5,.099,.063,h-base,.104,antracita,M.metal)
    if(!detalle)continue
    m.box(x,base+1.822,.095,d,.043,.073,antracita,M.metal)
    if(abre){
      m.box(x,base+.979,.128,.043,2.053,.091,antracita,M.metal)
      for(const s of [-1,1])m.box(x+s*.115,base+.945,.203,.033,.463,.081,claro,M.chrome)
    }else{
      m.box(x,base+.457,.196,d,.077,.401,gris,M.metal)
      m.box(x,h-.406,.182,.118,.794,.227,teja,M.iroko)
      m.post(x,h-.831,.183,.076,.231,antracita,M.metal,9,.087)
      m.post(x,h-.857,.183,.024,.185,0xffd69a,M.lamp,8)
    }
  }
}

function cafeteria(m,b,city,detalle){
  const h=b.height,anexo=b.anexo
  return volumen(m,b,city,claro,({i,w,base,low,wall})=>{
    if(w<2){
      wall()
      return
    }
    const cafe=!anexo && i!==4
    wall(-w*.5,w*.5,low,h,cafe?teja:claro,cafe?M.iroko:M.plaster)
    m.box(0,base-.126,.039,w,.573,.168,gris,M.ashlar)
    if(cafe){
      tienda(m,w,h-.621,base,detalle,i!==3)
      m.box(0,h-.353,.135,w,.538,.275,antracita,M.metal)
      const luz=0xfde5b5
      letters(m,"D'ORIGEN",[0,h-.328,.281],[1,0],3.213,.399,luz,null,M.backlit)
      if(detalle && w>7){
        letters(m,'CAFÉ',[-w*.35,h-.367,.287],[1,0],.976,.187,luz)
        letters(m,'TAPAS',[w*.35,h-.367,.287],[1,0],1.034,.187,luz)
      }
    }else{
      for(const s of [-1,1]){
        const x=s*w*.234
        paño(m,x,h-.816,.027,w*.294,.687,gris,M.window)
        for(let j=0;j<7;j++)m.box(x,h-.589-j*.081,.063,w*.316,.045,.086,antracita,M.metal)
      }
    }
    const d=anexo?.153:.895
    m.box(0,h-.021,d/2,w+2*d,.168,d+.054,gris,M.metal)
    m.box(0,h-.126,d,w+2*d,.047,.084,teja,M.iroko)
    if(!anexo && (i===2 || i===3)){
      const extension=i===2?2.846:2.793
      m.box(0,h-.138,extension/2,w+1.432,.128,extension,claro,M.cloth)
      m.box(0,h-.284,extension,w+1.432,.247,.057,claro,M.cloth)
      for(const s of [-1,1])m.tube([s*w*.429,h-.123,.471],[s*w*.429,h-.174,extension],.047,.047,gris,M.metal,6)
    }
  },h,0xb6aea1)
}

// Las dos cubiertas acodadas dan sombra a las mesas más cercanas a la
// barra. Se accede por el oeste desde el carril bici y por el sur desde
// la terraza. Cada par de sillas conserva su espacio de aproximación.
export function cafeAnfiteatro(site){
  const {city}=site,finca=fincasCentro(city)
  const b=finca(551.93,-379.75),anexo=finca(547.65,-383.16)
  if(!b || !anexo || b.name!=="d'Origen" || anexo.name!==b.name)return
  b.height=3.325
  anexo.height=b.height+city.land.base(b.cx,b.cz)-city.land.base(anexo.cx,anexo.cz)
  b.modelo=anexo.modelo=cafeteria
  anexo.anexo=true
  const comercio=b.facades?.get(1)?.find(t=>t.title===b.name)
  if(comercio)comercio.aliases='D Origen · Café del Anfiteatro'
  const filas=[[-5.601,-10.841],[-2.906,-11.425],[.674,-11.622],[3.484,-15.184],
    [-4.373,-5.482],[.806,-6.123],[4.735,-5.551]]
  for(const [i,[x,z]] of filas.entries()){
    const giro=i===3?Math.PI-.152:-.152
    mesaCalle(site,x,z,giro,i,i<4?null:true,i<4?0x4e5653:0xf1dfc2,-.044)
  }
}
