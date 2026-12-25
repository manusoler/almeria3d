import { torrePartidores } from './industria-casi-torre.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { along, distance, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { parcela } from './poniente-fachadas.js'
import { SURFACE } from './terrain.js'
import { vistaBarrio } from './vistas-barrio.js'
import { panel } from './viviendas.js'

// Origen en la esquina suroeste del centro de Partidores. Las bandas
// de aparcamiento siguen el frente largo de la carretera de Níjar.
const giro=-.12290911631
export const enCasi=(u,v)=>offset([3680.04,-85.56],u,v,giro)
const blanco=0xfff9e8,ocre=0xc9ae8a,negro=0x303b43,ambar=0xf5c24d

// Las crujías de la subasta antigua y las ampliaciones no son paralelas.
// En la vertiente de los muelles se conservan las tiras de luz de la
// ortofoto. Los paños traseros se cierran con chapa continua.
function cubierta(m,pts,cima,detalle){
  m.polygon(pts,cima,0xdedbc9,M.rooftop,7)
  const fila=(a,b,c,d,n,tono,luz)=>{
    const p=(u,v,h)=>{const [x,z]=along(along(a,b,u),along(d,c,u),v);return [x,cima+h,z]}
    const chapa=[0,0,16,distance(a,d)*1.307]
    m.quad(p(0,0,.03),p(1,0,.03),p(1,.5,.195),p(0,.5,.195),tono,M.siding,chapa)
    m.quad(p(0,.5,.195),p(1,.5,.195),p(1,1,.03),p(0,1,.03),tono,M.siding,chapa)
    if(!detalle)return
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,l=u-(luz?.046:.011)/n,r=u+(luz?.046:.011)/n
      for(const s of [-1,1]){
        const t=.5+.382*s,q=.5+.029*s
        const a=p(l,t,.092),b=p(r,t,.092),c=p(r,q,.21),d=p(l,q,.21)
        const color=luz?0xcadfe1:0xc2c3b9
        if(s<0)m.quad(a,b,c,d,color,M.metal)
        else m.quad(d,c,b,a,color,M.metal)
      }
    }
  }
  fila([.2,-.12],[99.25,-.12],[99.25,-39],[.2,-39],14,0xd7c3ab,true)
  fila([.2,-39.2],[132.7,-39.2],[125.5,-68],[.2,-68],18,0xd3dad6,true)
  fila(pts[8],pts[9],along(pts[9],pts[10],.326),[128.3,-67.35],13,0xcccec3,true)
  fila([-.7,-68.5],[124,-68.5],[176.7,-157.4],[19.65,-118.67],18,0xe9e5d6,false)
  fila(pts[15],pts[12],pts[13],pts[14],18,0xe4ddca,false)
}

function muelles(m,h,techo,ancho,detalle){
  m.box(ancho*.5,techo-.64,.046,ancho,1.271,.165,0xe1c6a0,M.metal)
  m.box(ancho*.5,techo-1.046,1.212,ancho,.316,2.486,blanco,M.metal)
  for(let i=0;i<8;i++){
    const x=ancho*(i+.5)/8,y=h(x,0),alto=techo-1.347-y
    panel(m,x,y-.214,.043,5.75,alto+.359,negro,M.rubber)
    panel(m,x,y+.377,.071,5.212,alto-.583,0xa9a89f,M.shutter,[0,0,5.21,alto*.752])
    panel(m,x,y+alto-.904,.094,4.994,.533,0x354956,M.window)
    if(!detalle)continue
    letters(m,String(i+1).padStart(2,'0'),[x,techo-1.034,2.468],[1,0],.67,.391,negro)
    panel(m,x,y-.111,.102,5.384,.451,0x88847b,M.metal)
    panel(m,x,y+.205,.119,5.138,.118,negro,M.rubber)
    for(let j=-1;j<=1;j++)panel(m,x+1.251*j,y+alto-.912,.116,.093,.533,0x979589,M.metal)
    for(const s of [-1,1]){
      const u=x+s*3.144
      m.box(u,y+alto*.5,.087,.234,alto+.361,.201,0x928e81,M.metal,false)
      m.tube([u,techo-2.27,.166],[u,techo-1.247,2.214],.055,.055,negro,M.metal,4)
      panel(m,u,y+.407,.193,.231,.517,ambar,M.paint)
      panel(m,x+s*4.538,y+.865,.046,1.943,1.177,0x5d6656,M.metal)
      panel(m,x+s*4.538,y+.971,.067,1.756,.956,blanco,M.shutter)
    }
    m.box(x,techo-1.251,1.356,1.651,.107,.232,0xffefb5,M.lamp)
  }
}

function nave(m,pts,h,cima,detalle){
  for(let i=0;i<pts.length;i++){
    if(i>0 && i<7)continue
    const a=pts[i],b=pts[(i+1)%pts.length],w=distance(a,b)
    const n=Math.ceil(w/12),y=cima
    for(let j=0;j<n;j++){
      const p=along(a,b,j/n),q=along(a,b,(j+1)/n)
      const suelo=Math.min(h(...p),h(...q),h(...along(p,q,.5)))-.693
      m.quad([p[0],suelo,p[1]],[q[0],suelo,q[1]],[q[0],y,q[1]],[p[0],y,p[1]],
        i?0xe9dfca:ocre,i?M.siding:M.plaster,[0,0,w/n,(y-suelo)*(i?2.864:.268)],undefined,[.673,.673,1,1])
    }
    if(!detalle || !i)continue
    m.at(pose(a[0],0,a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),()=>{
      panel(m,w*.5,y-.474,.043,w,.495,ocre,M.metal)
      for(let j=0;j<n;j++){
        const x=w*(j+.5)/n
        panel(m,x,y-1.413,.068,Math.min(7.385,w/n*.712),.647,0x516063,M.window)
        panel(m,w*(j+.036)/n,-3,.067,.162,y+3,0x9c9b8c,M.metal)
      }
    })
  }
  cubierta(m,pts,cima,detalle)
  muelles(m,h,cima,distance(pts[0],pts[1]),detalle)
  torrePartidores(m,pts,detalle)
}

const explanada=[[-6,-4],[137,-10],[148,19],[152,56],[100,69],[63,53.79],[59.7,63.84],[47.6,56.67],[48,47.644],[44,46],[-6,18]]

function patio(world){
  const m=new LandmarkMesh(),{land}=world.city
  const p=(u,v)=>{
    const [x,z]=enCasi(u,v)
    return [x,land.triangleHeight(x,z)-.078,z]
  }
  const marca=(x,z,w,d,c=blanco)=>{
    const n=Math.ceil(d/2.086)
    for(let i=0;i<n;i++){
      const t=z+d*i/n,r=z+d*(i+1)/n
      m.quad(p(x,r),p(x+w,r),p(x+w,t),p(x,t),c,M.stripe,undefined,UP)
    }
  }
  const fila=(x,z,n,ancho,d)=>{
    for(let i=0;i<=n;i++){
      const u=x+i*ancho
      marca(u,z,.104,d)
      if(i<n)marca(u,z,ancho,.114)
    }
  }
  fila(2.184,2.93,34,2.714,9.182)
  for(const z of [25.293,30.571,42.367]){
    fila(81.348,z,9,2.613,5.258)
    fila(116.173,z,11,2.613,5.258)
  }
  for(const z of [12,25.9,37.4]){
    for(let j=0;j<7;j++)marca(108.359,z+j*1.028,4.223,.488)
  }
  for(let i=0;i<7;i++){
    const u=96.947+1.327*i,z=9.104
    m.quad(p(u,z+3.121),p(u+.186,z+3.121),p(u-1.948,z),p(u-2.134,z),ambar,M.stripe,undefined,UP)
  }
  const [x,z]=enCasi(72,21)
  world.attachLandmark(x,z,m,84,334,.48,false)
}

export function* industriaCasi(world){
  const {city}=world
  if(!city.survey)return
  const b=parcela(city,3780.715,-199.475,'Cooperativa Agrícola San Isidro')
  if(!b || b.points.length!==19 || distance(b.points[0],enCasi(0,0))>.12)return
  const [x,z]=b.points[0],y=city.land.base(...b.points[2])
  const pts=b.points.map(([u,v])=>offset([0,0],u-x,v-z,-giro))
  const h=(u,v)=>city.land.base(...enCasi(u,v))-y
  b.alero=b.height-.21
  const cima=city.land.base(b.cx,b.cz)-y+b.alero
  b.modelo=(m,b,city,detalle)=>{
    m.at(pose(x,y,z,giro),()=>nave(m,pts,h,cima,detalle))
    return true
  }
  city.addCeiling(...enCasi(49.75,1.21),99.5,2.49,giro,y+cima-1.209)
  city.addCeiling(...enCasi(110.68,10.36),5.562,1.143,giro-.073,y+3.363)
  for(const s of [-1,1])city.fixture(enCasi(110.68+s*1.73,10.54-s*.126),y+3.311,.52)
  for(let i=1;i<8;i+=2)city.fixture(enCasi(99.51*(i+.5)/8,1.356),y+cima-1.27,.451)
  city.land.paint(explanada.map(q=>enCasi(...q)),SURFACE.parking)
  yield
  patio(world)
  vistaBarrio(city,'La Cañada',{key:'CASI',description:'CASI · Partidores',
    access:enCasi(125.24,26.926),face:enCasi(105.482,3.257),pitch:-.131,hour:11.434,carAccess:enCasi(52,59)})
}
