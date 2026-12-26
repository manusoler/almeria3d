import { entradaModa } from './escaparate-moda.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { pisosPaseo } from './galerias-paseo.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { terminal } from './tiendas.js'

const crema=0xffeed6,gris=0x535756,hierro=0x262724,naranja=0xe3681f,verde=0x165555
const calle='Paseo de Almería'
// Distancias desde la esquina con Navarro Rodrigo. El plano divide las
// azoteas, pero agrupa todo el frente de dos plantas hasta el número 33.
const linderos=[0,14.191,28.818,40.615,52.394]

function restaurante(m,t,w,h,detalle){
  const alto=h-.968,acceso=2.451
  paño(m,0,h*.5-.238,.026,w,h+.476,0xb56948,M.brick,[0,0,w/3,h/3])
  m.box(0,h-.473,.186,w,.968,.431,naranja,M.metal)
  letters(m,t.title,[0,h-.436,.413],[1,0],5.149,.924,crema,null,M.backlit)
  paño(m,0,alto*.5,.048,acceso,alto,0x44484a,M.glass)
  const d=(w-acceso-.879)/2
  for(const s of [-1,1]){
    const x=s*(acceso+d+.382)/2
    paño(m,x,alto*.5+.092,.075,d,alto-.184,0xf6e2c6,M.grocers,[.148,.254,.754,.498])
    m.box(x,.217,.157,d,.436,.342,naranja,M.metal)
    for(const k of [-1,1])m.box(x+k*d/2,alto*.5,.112,.117,alto,.227,hierro,M.metal)
    if(!detalle)continue
    for(const k of [-1,1]){
      const u=x+k*d/6
      paño(m,u,alto*.5,.132,.069,alto,hierro,M.metal)
      m.tube([u,alto,.223],[u,alto-.514,.223],.014,.014,hierro,M.metal,4)
      m.ellipsoid(u,alto-.522,.223,.126,.098,.098,0xffd88b,M.lamp,7,3)
    }
    m.box(s*.131,1.116,.162,.055,.867,.072,0xcac6b9,M.chrome)
    m.box(x,1.204,.121,d,.135,.071,naranja,M.metal)
    m.box(x,1.547,.167,.68,.941,.121,crema,M.plaster)
    m.ellipsoid(x,1.684,.227,.247,.179,.046,0xc26826,M.plaster,7,3)
    paño(m,x,1.341,.239,.575,.106,naranja)
  }
  return true
}

function banco(m,w,y,h,detalle){
  const alto=h-.791
  paño(m,0,y+alto/2-.229,.029,w,alto+.458,0x416363,M.glass)
  m.box(0,y+h-.371,.126,w,.829,.304,verde,M.metal)
  letters(m,'CAJAMAR',[0,y+h-.37,.293],[1,0],w-.427,.667,crema,null,M.backlit)
  for(const s of [-1,1])m.box(s*(w/2-.215),y+h/2,.143,.393,h,.361,0xcdbca9,M.marble)
  m.box(0,y+1.079,.077,w-.727,.233,.087,0xb8cecc,M.glass)
  if(!detalle)return
  const n=Math.round(w/1.316)
  for(let i=1;i<n;i++)m.box((i/n-.5)*w,y+alto/2,.112,.078,alto,.164,hierro,M.metal)
  m.at(pose(w*.363,y,0),()=>terminal(m,0))
}

function entresuelo(m,x,y,w,h,k,detalle){
  const fondo=[0xc9ae95,0xe6e1d7,0xa27d6b,0xf4eee2,0xa8553a][k]
  paño(m,x,y+h/2,.014,w,h,fondo,k===4?M.brick:M.marble,[0,0,w/3,1])
  m.box(x,y+.048,.091,w,.185,.446,fondo,M.marble)
  m.box(x,y+h-.056,.14,w,.177,.557,crema,M.marble)
  if(k===3){
    for(let i=-1;i<=1;i++){
      const u=x+i*w/3.286
      balconera(m,u,y+.211,1.416,h-.746,crema,detalle,i!==1)
      vuelo(m,u,y+.197,1.939,.379,crema,detalle)
    }
    return
  }
  const n=[4,6,3,3,3][k],d=(w-.517)/n
  for(let i=0;i<n;i++){
    const u=x+d*(i+.5-n/2),ancho=d-(k===1?.101:k===4?.537:.31)
    const alto=h*(k===4?.612:.728)
    paño(m,u,y+.492*h,.043,ancho+.123,alto+.167,hierro,M.metal)
    paño(m,u,y+.492*h,.061,ancho,alto,k===0?0x396568:0x506573,M.window)
    if(!detalle)continue
    paño(m,u,y+.492*h,.073,.072,alto,gris,M.metal)
    paño(m,u,y+.626*h,.081,ancho,.058,gris,M.metal)
    if(k===4){
      m.box(u,y+.398,.147,ancho+.317,.132,.324,crema,M.marble)
      m.box(u,y+.327,.692,.113,.616,.14,naranja,M.metal)
      m.box(u,y+.622,.373,.071,.089,.784,gris,M.metal)
    }
  }
}

function bajos({m,w,y,top,nivel,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe7dcca,M.marble,[0,0,w/3.54,(top-y)/3])
  for(const [k,l] of linderos.entries()){
    const r=linderos[k+1]??w,x=(l+r-w)/2
    if(!k)m.at(pose(x,0,0),()=>banco(m,r-l,cota(x),nivel-cota(x),detalle))
    entresuelo(m,x,nivel,r-l,top-nivel,k,detalle)
  }
}

// Cuerpo bajo del 31, con una planta retranqueada entre el 29 y el 33.
// Se recorta el fondo junto al patio y el volumen alto que ya trae el 33.
function cubierta(city,b,f){
  const p=(u,v)=>offset(contorno(b)[2],u,-v,f.yaw)
  const puntos=[[40.743,4.264],[52.341,4.264],[52.34,16.414],[48.172,16.444],[48.172,20.54],
    [49.24,20.554],[49.24,24.971],[52.334,24.971],[52.334,27.32],[40.756,27.46]]
  const t=pisosSobre(city,b,puntos.map(a=>p(...a)),1,3.257)
  t.frentesCentro=['balcones']
}

export function paseo33(city){
  const finca=fincasCentro(city),b=finca(70.63,83.77)
  const fila=b?.facades?.get(2),caja=b?.facades?.get(1)?.[0]
  if(caja?.title!=='Cajamar' || fila?.length!==2 || fila[0].title!=='Calzedona' || fila[1].title!=='Intimissimi')return
  const f=frente(contorno(b),2)
  Object.assign(caja,{street:calle,number:'25',aliases:'Cajamar Navarro Rodrigo'})
  const [a,c]=fila
  Object.assign(colocar(a,b,2,40.728,46.469),{title:'Calzedonia',aliases:'Calzedona',number:'31',colorRotulo:0x262421})
  Object.assign(colocar(c,b,2,46.548,52.258),{number:'31'})
  alta(city,b,2,14.43,28.57,'fashion','Mango','27',entradaModa,calle).colorRotulo=0x242223
  alta(city,b,2,28.987,40.452,'fashion','Adolfo Domínguez','29',entradaModa,calle)
  alta(city,b,2,52.546,f.w-.147,'food','Popeyes','33',restaurante,calle)
  b.frentesCentro=[]
  b.frentesCentro[2]=bajos
  const torre=finca(66.06,59.4)
  if(torre?.datum?.[0]===b.cx){
    torre.frentesCentro=[]
    torre.frentesCentro[3]=datos=>pisosPaseo(datos,0xdfd7ca,4.364,4)
    torre.frentesCentro[4]=datos=>pisosPaseo(datos,0xdfd7ca,3.674,2)
  }
  const casa=finca(72.26,108.05)
  if(casa?.datum?.[0]===b.cx){
    casa.frentesCentro=[]
    casa.frentesCentro[7]='balcones'
  }
  cubierta(city,b,f)
}
