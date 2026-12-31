import { numero, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { farolDePub, letrero } from './pubs-eduardo.js'

const tinta=0x211c23,laton=0xd79c5b,crema=0xffecc8,rojo=0xa22826,azul=0x448f92,coral=0xf15f47

function disco(m,x,y,z,r,color,detalle){
  const n=detalle?24:12
  const plano=(t,d,c,mat)=>m.tube([x,y,z+t-.016],[x,y,z+t],d,d,c,mat,n)
  plano(0,r,tinta,M.metal)
  if(detalle){
    const p=(j,d)=>[x+r*d*Math.cos(j*Math.PI*2/n),y+r*d*Math.sin(j*Math.PI*2/n),z+.009]
    for(const d of [.875,.737,.575])for(let i=0;i<n;i++)
      m.quad(p(i,d-.016),p(i,d),p(i+1,d),p(i+1,d-.016),0x766871,M.metal)
  }
  plano(.019,r*.381,color,M.lamp)
  plano(.029,r*.078,crema,M.metal)
  plano(.034,r*.047,tinta,M.metal)
}

export function vhada(m,t,w,h,detalle){
  const y=h-.742
  paño(m,0,h*.5-.182,.018,w,h+.623,0x604031,M.iroko)
  paño(m,0,.257,.035,w,.991,tinta,M.metal)
  vitrina(m,.423,.035,1.738,y-.027,detalle,tinta,M.grocers,0,.762,true)
  paño(m,-1.691,y*.53,.069,2.184,y*.731,laton,M.iroko)
  paño(m,-1.691,y*.53,.084,2.091,y*.731-.104,0x254652,M.metal)
  // Una portada de disco en el soportal, visible desde el Porrón.
  disco(m,-1.753,y*.541,.119,.629,coral,detalle)
  letrero(m,'INDIE',-1.742,y*.539-.778,.129,1.175,.207)
  paño(m,2.231,y*.53,.064,1.091,y*.732,tinta,M.metal)
  for(const s of [-1,1]){
    const a=2.231+s*.348
    m.tube([a,.561,.097],[a,1.776,.097],.034,.034,laton,M.lamp,6)
    m.tube([a,1.776,.097],[a-s*.341,1.502,.097],.034,.034,laton,M.lamp,6)
    m.tube([a-.104*s,.574,.084],[a-.104*s,.574,.143],.133,.128,crema,M.lamp,8)
  }
  m.box(0,y+.397,.093,w-.051,.85,.176,tinta,M.metal)
  letrero(m,'VHADA',0,y+.404,.192,3.575,.612,0xffbb60)
  for(const s of [-1,1])for(const v of [-1,1])
    paño(m,2.383*s,y+.411+v*.056,.193,1.065,.042,v>0?azul:coral,M.lamp)
  numero(m,1.567,1.976,'56')
  return true
}

function porronDeCristal(m,x,y){
  const p=(u,v)=>[x+u,y+v,.123],blanco=0xe6ffff
  const trazo=(a,b)=>m.tube(p(...a),p(...b),.024,.024,blanco,M.lamp,5)
  const borde=[[-.239,.524],[-.186,.175],[-.39,-.296],[-.311,-.417],[.259,-.41],
    [.332,-.291],[.631,.183],[.587,.212],[.204,-.096],[.021,.17],[-.023,.524],[-.239,.524]]
  for(let i=1;i<borde.length;i++)trazo(borde[i-1],borde[i])
  m.quad(p(-.329,-.279),p(-.277,-.372),p(.216,-.366),p(.282,-.279),coral,M.lamp)
  m.quad(p(-.329,-.279),p(.282,-.279),p(.199,-.138),p(-.281,-.138),coral,M.lamp)
}

export function porron(m,t,w,h,detalle){
  const y=h-.761
  farolDePub(m,t,detalle)
  paño(m,0,h/2-.121,.026,w,h+.458,rojo,M.plaster)
  paño(m,0,.433,.048,w,1.202,tinta,M.tile,[0,0,w/3,.387])
  vitrina(m,-.112,.024,1.712,y-.048,detalle,tinta,M.grocers,0,.651,true)
  for(const s of [-1,1]){
    const x=s*2.087
    m.box(x,y+.017,.284,1.774,.112,.541,tinta,M.metal)
    m.quad([x-.879,y+.14,.042],[x-.879,y-.044,.573],
      [x+.879,y-.044,.573],[x+.879,y+.14,.042],tinta,M.iroko)
    paño(m,x,1.427,.057,1.467,1.635,0x441d24,M.marble)
    paño(m,x,1.427,.089,1.358,1.519,0x231e21,M.metal)
  }
  porronDeCristal(m,-2.163,1.458)
  // Una diana con sectores claros y oscuros, como en la barra.
  const punto=(a,r)=>[2.087+r*Math.sin(a),1.416+r*Math.cos(a),.106]
  for(let i=0;i<16;i++)
    m.tri(punto(0,0),punto((i+1)*Math.PI/8,.525),punto(i*Math.PI/8,.525),i%2?tinta:crema,M.paint)
  for(const r of [.296,.496])for(let i=0;i<16;i++)m.tube(punto(i*Math.PI/8,r),
    punto((i+1)*Math.PI/8,r),.019,.019,i%2?azul:coral,M.lamp,4,false)
  m.tube([2.087,1.416,.116],[2.087,1.416,.133],.067,.067,coral,M.lamp,9)
  m.box(-.111,y+.314,.12,3.796,.68,.189,tinta,M.metal)
  letrero(m,'PORRÓN',-.111,y+.33,.224,3.207,.543)
  m.box(0,h+.062,.198,w,.113,.401,0x33262b,M.metal)
  if(detalle)for(const s of [-1,1]){
    m.box(s*.906-.112,y*.5,.144,.111,y,.165,tinta,M.metal)
    for(let i=0;i<6;i++)paño(m,s*(.689+.038*i)-.112,y*.469,.239,.014,y*.917,tinta,M.metal)
  }
  numero(m,2.691,y+.299,'67')
  return true
}
