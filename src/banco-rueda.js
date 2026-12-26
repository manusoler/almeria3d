import { casasSanNicolas } from './casas-san-nicolas.js'
import { replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { bajosImpares, portalesImpares } from './portales-reyes.js'
import { terminal } from './tiendas.js'
import { ventana } from './ventanas.js'

const azul=0x187cac,claro=0xe6e1d6,plata=0xbcbeba,blanco=0xfffef4,plomo=0x494740
const granito=0xc6b29f,bronce=0x927c56,humo=0x324044,carpinteria=0xc9bb9e
const lados=[-1,1]

function rotulo(m,x,y,z){
  m.tube([x-1.071,y+.047,z-.031],[x-1.071,y+.047,z+.017],.117,.117,0x293a43,M.metal,12)
  letters(m,'B',[x-1.071,y+.047,z+.021],[1,0],.123,.191,blanco)
  letters(m,'SABADELL',[x+.097,y,z],[1,0],1.998,.497,blanco,null,M.backlit)
}

// El voladizo pasa de Rueda López al chaflán y continúa por Reyes
// Católicos. Los encuentros cortan las tres caras por sus bisectrices.
function marquesina(m,l,r,h,izquierda,derecha,detalle){
  const fondo=.933
  const p=(s,d,y)=>[s<0?l-d*izquierda:r+d*derecha,h+y,d]
  const x=p(-1,fondo,0)[0],z=p(1,fondo,0)[0],w=z-x,u=(x+z)/2
  m.quad(p(-1,0,-1.47),p(1,0,-1.47),p(1,fondo,-1.47),p(-1,fondo,-1.47),0xa79d8d,M.metal)
  m.quad(p(-1,fondo,0),p(1,fondo,0),p(1,0,0),p(-1,0,0),claro,M.marble)
  paño(m,u,h-.402,fondo,w,.805,granito,M.marble,[0,0,w/3,.265])
  paño(m,u,h-1.135,fondo,w,.667,azul,M.metal)
  for(const s of lados){
    if(s<0?izquierda:derecha)continue
    m.quad(p(s,0,-1.468),p(s,fondo,-1.468),p(s,fondo,0),p(s,0,0),plata,M.metal)
  }
  if(!detalle)return
  const n=Math.ceil(w/1.005)
  for(let i=1;i<n;i++)paño(m,x+i*w/n,h-.401,fondo+.008,.014,.789,0x8e8374)
  m.box(u,h+.127,fondo-.175,w,.053,.064,plata,M.metal)
  for(let i=0;i<6;i++)m.box(x+.26+(w-.52)*i/5,h+.052,fondo-.174,.037,.164,.04,plata,M.metal)
  const letreros=Math.ceil(w/7.512)
  for(let i=0;i<letreros;i++)rotulo(m,x+(i+.5)*w/letreros,h-1.123,fondo+.021)
}

function acceso(m,t,w,h,detalle){
  const alto=Math.min(2.799,h-.488)
  paño(m,0,alto*.5,.052,2.214,alto,plata,M.metal)
  paño(m,0,alto*.5,.078,1.548,alto-.214,0x605e58,M.services,[.374,.757,.582,.997])
  paño(m,-.181,alto*.5,.099,1.104,alto-.277,0x1e2d31,M.glass)
  for(const s of lados){
    m.box(s*.833,alto*.5,.122,.153,alto,.173,plata,M.chrome)
    m.box(s*(w/4+.48),1.752,.088,w/2-.988,3.456,.197,plata,M.metal)
    if(detalle)m.box(s*.604,1.169,.211,.031,.615,.081,plata,M.chrome)
  }
  m.box(0,.084,.144,1.872,.068,.296,0x8b857b,M.marble)
  return true
}

function cartel(m,x,y,w,detalle){
  const d=w-.253
  paño(m,x,y,.078,w,2.045,plomo,M.metal)
  paño(m,x,y,.108,d,1.807,humo,M.window)
  if(!detalle)return
  paño(m,x,y,.137,d-.116,1.262,0xeee9da)
  for(let i=0;i<4;i++){
    const u=d*(i===3?.138:.292)
    paño(m,x-.224*d,y+.438-i*.096,.15,u,.036,i===3?azul:plomo)
  }
  m.tri([x-.136*d,y-.624,.152],[x+.326*d,y-.624,.152],[x+.071*d,y+.247,.152],0x526167)
  m.tri([x-.293*d,y-.624,.155],[x+.383*d,y-.624,.155],[x+.318*d,y-.04,.155],0x334751)
  paño(m,x-.275*d,y-.411,.163,d*.184,.064,azul)
}

function bajos(datos){
  const {m,i,w,y,top,cota,detalle,b}=datos
  const l=-w/2,r=i===5?l+10.98:w/2,ancho=r-l
  paño(m,0,(y+top)/2,0,w,top-y,claro,M.marble,[0,0,w/2.63,(top-y)/2.63])
  const p=contorno(b),giro=j=>frente(p,j).yaw
  const codo=j=>Math.tan((giro(j)-giro(j+1))/2)
  marquesina(m,l,r,top,i===3?0:codo(i-1),i===5?0:codo(i),detalle)
  if(i===4)return
  // La pendiente varía casi dos metros a lo largo del frente sur.
  // El cajero y cada ventana se apoyan en su propio punto de la acera.
  const n=i===3?7:4,d=ancho/n
  for(let k=0;k<n;k++){
    const u=l+(k+.5)*d,z=cota(u)
    m.box(u,z+.085,.045,d,.447,.177,plomo,M.marble)
    if(i===5 && k===0){
      m.at(pose(u,z,-.247),()=>terminal(m,0))
    }else{
      cartel(m,u,z+1.689,Math.min(2.161,d-.217),detalle)
    }
    if(!detalle)continue
    for(let j=1;j<=5;j++)paño(m,u,z+.553*j,.046,d,.012,0xa1988b)
    paño(m,u-d/2,z+1.489,.043,.012,3.48,0xa1988b)
    m.box(u,top-1.487,.629,.231,.017,.114,0xffefd7,M.lamp)
  }
  if(i===5){
    bajosImpares(datos)
    m.box(r-.436,top-2.116,.526,.18,.93,.873,azul,M.metal)
    for(const s of lados)letters(m,'S',[r-.436+.096*s,top-2.126,.537],[0,-s],.571,.856,blanco)
    if(detalle)placaCalle(m,l+.825,top-1.966,'REYES CATÓLICOS')
  }
}

function superiores({m,i,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,granito,M.marble,[0,0,w/3.168,(top-y)/3.168])
  const n=Math.ceil(w/1.318)
  if(detalle)for(let k=1;k<n;k++)paño(m,w*(k/n-.5),(y+top)/2,.019,.016,top-y,0x998872)
  for(let j=0;j<plantas;j++){
    const z=y+j*h
    paño(m,0,z+.061,.023,w,.027,0x988577)
    if(w<.645 || i===66)continue
    const ventanaAlta=(x,ancho,k)=>{
      const alto=h*.562,base=z+h*.33
      ventana(m,x,base+alto/2,.043,ancho,alto,carpinteria,humo,detalle,ancho>1.977?3:1)
      if(!detalle)return
      const cierre=(3*j+i+2*k)%8
      if(cierre>2){
        const d=alto*(cierre===7?1:cierre*.12)
        paño(m,x,base+alto-.061-d/2,.14,ancho-.155,d,0x615950,M.shutter,[0,0,ancho*.619,d])
      }
      m.box(x,base+.126,.159,ancho,.036,.05,bronce,M.metal)
    }
    if(w>6){
      const count=Math.floor(w/4.485),paso=w/count
      for(let k=0;k<count;k++)ventanaAlta((k+.5)*paso-w*.5,paso*.575,k)
    }else if(i===63 || i===64){
      const d=Math.min(w*.617,1.571)
      ventanaAlta((i===63?1:-1)*(w-d)*.5,d,0)
    }else ventanaAlta(0,w-.048,1)
  }
  m.box(0,top-.076,.028,w,.164,.197,claro,M.marble)
}

export function bancoRueda(city,finca){
  const b=finca(142.21,275.05),t=finca(143.33,276.4)
  const lista=b?.facades?.get(3)
  if(lista?.length!==1 || lista[0].title!=='Banco Sabadell' || !t || contorno(t).length!==72 ||
    contorno(b).length!==7 || b.facades.has(4) || b.facades.has(5) || t.datum?.[0]!==b.cx)return
  // El zócalo de la manzana seguía la proyección del vuelo. Recuperar
  // la alineación de la planta baja para pasar entre cajero y bolardo.
  const via=city.net.names.get('Calle Reyes Católicos')?.edges.find(e=>e.reyes && !e.road.foot)
  if(!via || Math.hypot(via.b[0]-119.99,via.b[1]-231.51)>.1)return
  const perfil=contorno(b).slice()
  perfil[4]=offset(via.b,5.82,6.87,via.yaw)
  perfil[5]=offset(via.b,3.77,7.95,via.yaw)
  replantear(city,b,perfil)
  const f=frente(contorno(b),4),cajero=colocar(lista[0],b,4,.034,f.w-.034)
  Object.assign(cajero,{number:'8',modelo:acceso})
  b.facades.delete(3)
  b.facades.set(4,[cajero])
  // Mantener la altura y los patios de la cubierta, repartiendo el
  // volumen entre la oficina más alta y cuatro plantas de viviendas.
  t.minHeight=b.height=5.623
  t.levels=4
  b.frentesCentro=[]
  for(const i of [3,4,5])b.frentesCentro[i]=bajos
  t.frentesCentro=[]
  for(let i=62;i<72;i++)t.frentesCentro[i]=superiores
  portalesImpares(city,b)
  casasSanNicolas(city,b,t,via)
  const p=offset([f.x,f.z],0,.689,f.yaw)
  city.fixture(p,city.land.base(b.cx,b.cz)+b.height-1.5,.293)
  // La placa va en la pared junto al cajero. Conservar la señal
  // de prioridad, sin duplicar la placa encima de la marquesina.
  const cartel=city.streetProps.find(o=>o.type==='sign' && o.label==='Calle Reyes Católicos' &&
    o.sign!=='name' && Math.hypot(o.x-f.x,o.z-f.z)<2.84)
  if(cartel)cartel.label=''
}
