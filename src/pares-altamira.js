import { entrada94, regalos, trebol } from './edificio-trebol.js'
import { escaparates } from './escaparates-centro.js'
import { escaparateViajes, frahemar } from './frahemar.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { cristal, galeriaClara, galeriaOscura, hueco, ladrillo, piedra, salmón } from './miradores-rambla.js'
import { bajo102, caja102, galeriaAquino } from './paco-aquino.js'
import { ramblaCien } from './rambla-cien.js'
import { ultramarinos } from './ultramarinos.js'

const avenida='Avenida Federico García Lorca',cal=0xf5eddf

// Las parcelas del 92 y del 94 suben más de un metro desde la Rambla.
// Apoyar en la misma losa todas las piezas que salen hacia la acera.
// Los áticos del plano están medidos desde la rasante de otra parcela.
export function apoyar(city,b,h){
  const datum=[b.cx,b.cz],base=city.land.base(...datum),anterior=b.height
  b.levels=1
  b.plinth=true
  b.height=h
  b.frentesCentro=[]
  return (x,z,caras,forma=ladrillo)=>{
    const t=city.blocks.cell(x,z).find(t=>t.minHeight && Math.hypot(t.cx-x,t.cz-z)<.1)
    if(!t || t.modelo || t.modelled || t.datum)return
    t.levels=Math.max(1,Math.round((t.height-t.minHeight)/3.1))
    let delta=h-anterior
    if(t.minHeight===anterior)t.datum=datum
    else delta+=base-city.land.base(t.cx,t.cz)
    t.minHeight+=delta
    t.height+=delta
    if(!caras)return
    t.frentesCentro=[]
    for(const i of caras)t.frentesCentro[i]=forma
    return t
  }
}

function bajos({m,w,nivel,y,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xbfb5ac,M.marble,[0,0,w/3,(top-y)/3])
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,top-.097,.122,w,.192,.311,cal,M.marble)
}

function vuelta(datos){
  const {m,w,nivel,cota,filas,detalle}=datos
  const x=filas[0].l/2-w/2,y=cota(x)
  bajos({...datos,filas:[{...filas[0],l:0}]})
  escaparateViajes(m,x,y,filas[0].l-.269,nivel-y-.183,detalle)
}

function canga(city,finca){
  const b=finca(500.71,-61.21),c=finca(508.29,-62.33)
  const uno=b?.facades?.get(2)?.[0],tres=c?.facades?.get(2)?.[0]
  if(uno?.number!=='1' || tres?.number!=='3' || b.plinth || c.plinth ||
    contorno(b).length!==4 || contorno(c).length!==6)return
  const primero=apoyar(city,b,3.546),segundo=apoyar(city,c,3.359)
  b.frentesCentro=[,bajos,vuelta]
  c.frentesCentro=[,,bajos,,,bajos]
  uno.modelo=portalRambla
  colocar(tres,c,2,2.526,5.578).modelo=portalRambla
  alta(city,b,1,.194,frente(contorno(b),1).w-.172,'office','Viajes Frahemar','84',frahemar,avenida)
  const casa=primero(500.25,-61.21,[0,1,2,3,4,5,6,7,8,11])
  if(casa)for(const i of [0,1,2,4,5,6])casa.frentesCentro[i]=galeriaClara
  primero(503.07,-60.89)
  const ala=segundo(507.05,-62.44,[2,3,4,5,6,12,13,14,15,16])
  if(ala)for(const i of [4,5,6,13,14,15])ala.frentesCentro[i]=galeriaClara
  segundo(508.56,-52.82,[3,4,5,6],galeriaClara)
  segundo(507.19,-63.05,[2,3,4,9,10,11])
  segundo(509.66,-61.6)
  segundo(510.16,-66.33)
}

function entreplanta(datos){
  const {m,w,top,detalle}=datos
  bajos({...datos,nivel:top-1.084})
  const d=(w-.173)/7
  for(let i=0;i<7;i++){
    const x=(i-3)*d
    paño(m,x,top-.714,.048,d-.081,.864,0x40525c,M.window)
    if(detalle)m.box(x,top-.714,.083,.061,.874,.071,cal,M.metal)
  }
  m.box(0,top-1.157,.159,w,.114,.381,cal,M.marble)
}

function mercado(city,finca){
  const b=finca(518.56,-76.79)
  const [portal,tienda]=b?.facades?.get(8)||[]
  if(portal?.number!=='92' || tienda?.title!=='if' || b.plinth || contorno(b).length!==12)return
  const piso=apoyar(city,b,3.1)
  b.frentesCentro[8]=entreplanta
  colocar(portal,b,8,8.874,12.022).modelo=portalRambla
  Object.assign(colocar(tienda,b,8,12.323,21.146),{title:'Ultramarinos La Rambla 86',kind:'grocery',
    number:'86',aliases:'Supermercado La Rambla · antigua Perfumerías If',modelo:ultramarinos})
  const ala=piso(515.36,-77.63,[8,9,10,11,12,13,14],piedra)
  if(ala)ala.frentesCentro[11]=ala.frentesCentro[12]=hueco
  piso(506.93,-83.61,[2,3,4],cristal)
  piso(511.97,-80.45,[4,5,6,7],piedra)
  piso(519.09,-75.13)
}

function portalDoble(city,finca){
  const b=finca(527.21,-93.99)
  const [oficinas,portal]=b?.facades?.get(1)||[]
  if(oficinas?.number!=='94' || portal?.number!=='94' || b.plinth || contorno(b).length!==8)return
  const piso=apoyar(city,b,3.1)
  b.frentesCentro[1]=bajos
  colocar(oficinas,b,1,5.432,7.672).title='Oficinas del 94'
  colocar(portal,b,1,7.672,9.912)
  const y=city.land.base(...oficinas.wall),alto=city.land.base(b.cx,b.cz)+b.height-y-.068
  oficinas.modelo=entrada94(-1,0,alto)
  portal.modelo=entrada94(1,y-city.land.base(...portal.wall),alto)
  const piso94=piso(518.55,-98.21,[1,2,3,4,5,6,7,8,9],salmón)
  if(piso94)for(const i of [2,3,4,6,7,8])piso94.frentesCentro[i]=galeriaOscura
  piso(521.83,-101.76,[2],salmón)
  piso(517.72,-95.07,[0,2,9],salmón)
  piso(525.98,-94.57)
  piso(523.21,-96.06)
}

function edificioTrebol(city,finca){
  const b=finca(526.89,-108.85),puerta=b?.facades?.get(1)?.[0]
  if(puerta?.number!=='98' || b.plinth || contorno(b).length!==4)return
  const piso=apoyar(city,b,3.474)
  b.frentesCentro[1]=bajos
  Object.assign(puerta,{modelo:trebol,aliases:'Edificio Trébol'})
  alta(city,b,1,.114,3.433,'store','Priority Regalos','98',regalos,avenida)
  // Los cuerpos de tres caras comparten la parcela y el centro de
  // la lonja con las seis plantas que quedan entre los dos miradores.
  const cuerpo=piso(526.89,-108.85,[4,5,6,7,8,9])
  if(cuerpo)cuerpo.frentesCentro[5]=cuerpo.frentesCentro[7]=cuerpo.frentesCentro[8]=hueco
  for(const [x,z] of [[522.76,-113.85],[520.4,-109.34]])piso(x,z,[0,2,3],galeriaClara)
  piso(530.62,-110.1,[3])
}

function pacoAquino(city,finca){
  const b=finca(544.68,-141.49),portal=b?.facades?.get(1)?.[0]
  if(portal?.number==='102' && !b.plinth && contorno(b).length===4){
    const piso=apoyar(city,b,3.519)
    b.frentesCentro=[,bajo102,bajo102]
    portal.modelo=portalRambla
    piso(543.81,-141.96,[5,6,7,8,9,10,11,12,13,14],caja102)
    piso(545.78,-135.49,[3],galeriaAquino)
    piso(547.83,-145.09)
  }
  // El bajo del 3 y el cuerpo que vuela sobre la acera comparten centro.
  const c=city.buildingAt(557.97,-139.03),tres=c?.facades?.get(4)?.[0]
  if(tres?.number==='3' && !c.plinth && contorno(c).length===6){
    const piso=apoyar(city,c,3.233)
    c.frentesCentro[4]=bajos
    tres.modelo=portalRambla
    piso(557.97,-139.03,[17,18,19,20,21],galeriaAquino)
    piso(551.13,-139.02)
    piso(556.48,-136.92)
    piso(561.24,-133.68)
  }
}

export function* paresAltamira(city){
  const finca=fincasCentro(city)
  canga(city,finca)
  mercado(city,finca)
  yield
  portalDoble(city,finca)
  edificioTrebol(city,finca)
  yield
  ramblaCien(city,finca(538.8,-109.8))
  pacoAquino(city,finca)
  yield
}
