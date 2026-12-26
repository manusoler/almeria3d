import { M, UP } from './mesh.js'
import { offset, pick, TAU } from './math.js'
import { nivelPaseo } from './paseo.js'

const madera=[0x948874,0x897e6b,0x9b9383,0x7d7466,0x958876]
const verdes=[0xabbc84,0x9bb388,0x90a87b,0xb1cc94,0x9eb381]
const hojas=[.032,.722,.956,.037],sombra=[.614,.63,1,.97]

// El ficus que queda al sur de Lachambre tiene las raíces a la vista.
// Los cuatro lados del alcorque siguen el desnivel del Paseo.
function jardinera(m,r,suelo){
  const punto=(x,z,h)=>[x,suelo(x,z)+h,z]
  for(let i=0;i<8;i++){
    const a=(i-4)*.694,b=a+.694
    for(let j=0;j<4;j++){
      const u=(j-2)*1.055,v=u+1.055
      m.quad(punto(u,b,.033),punto(v,b,.033),punto(v,a,.033),punto(u,a,.033),
        0x684d38,M.dirt,[0,0,.63,.422],UP)
    }
    for(const s of [-1,1]){
      const x=2.113*s,z=(a+b)*.5
      m.box(x,suelo(x,z)+.017,z,.077,.089,.709,0x695846,M.metal)
    }
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=(i-2.5)*.711,z=2.778*s
    m.box(x,suelo(x,z)+.018,z,.721,.089,.079,0x695846,M.metal)
  }
  for(let i=0;i<64;i++){
    const a=TAU*i/64,x=Math.cos(a),z=Math.sin(a)
    const d=(.773+.204*r())/Math.max(Math.abs(x)/2,Math.abs(z)/2.637)
    const p=punto(d*x,d*z,.036),color=pick(r,[0x485c24,0x63833d,0x718743])
    for(let k=0;k<8;k++){
      const t=a+2.4*k,l=.162+.181*r(),u=Math.cos(t),v=Math.sin(t)
      m.tri(p,[p[0]-.074*v,p[1]+.146,p[2]+.074*u],[p[0]+u*l,p[1]+.074+r()*.214,p[2]+v*l],color,M.plaster,UP)
    }
  }
}

function penacho(m,r,[x,y,z],ancho,alto,detalle){
  const t=r()*TAU,color=pick(r,verdes)
  const n=detalle?7:4
  for(let i=0;i<n;i++){
    const a=t+i*TAU/n,u=Math.cos(a),v=Math.sin(a),l=ancho*(.783+.219*r())
    const p=(s,d,h)=>[x+(s*u-d*v)*l,y+alto*h,z+(s*v+d*u)*l]
    m.quad(p(-.61,.432,0),p(.61,.432,.026),p(.961,.147,.944),p(-.961,.147,.955),
      color,M.tree,hojas,UP,sombra)
    if(detalle)m.quad(p(-.72,.728,.213),p(.72,.728,.174),p(.627,.552,.827),p(-.627,.552,.863),
      color,M.tree,hojas,UP,sombra)
  }
}

// Entre los contrafuertes del tronco nacen gruesas ramas casi
// horizontales. Las raíces aéreas cuelgan de los codos del ramaje.
export function ficusPaseo(m,r,city,{x,z,y,yaw},detalle){
  const suelo=(u,v)=>city.land.base(...offset([x,z],u,v,yaw))+nivelPaseo-y
  if(detalle)jardinera(m,r,suelo)
  const brotes=[]
  const tubo=(p,q,a,b,c,n=7)=>m.tube(p,q,a,b,c,M.smoothBark,detalle?n:5,false)
  const nudo=(p,d,c)=>m.ellipsoid(...p,d,d*1.082,d,c,M.smoothBark,detalle?8:5,detalle?5:3)
  m.loft([[-.382,1.323,1.402],[.18,1.234,1.25],[.781,1.051,.998,.086,.057],
    [1.764,.846,.807,.145,.12],[2.43,.822,.783,.177,.182],[3.571,1.039,.974,.128,.26],
    [5.312,.61,.534,.396,.576],[9.717,.323,.288,1,.523]],madera[0],M.smoothBark,detalle?14:8)
  if(detalle)for(let i=0;i<21;i++){
    const a=TAU*(i+r()*.31)/21,d=1.617+.36*r()
    const p=(s,h,t)=>[s*Math.cos(a+t),h,s*Math.sin(a+t)]
    const pie=p(d,0,0),lomo=p(1.098,.657,.029),arriba=p(.823,1.774,.13)
    pie[1]=suelo(pie[0],pie[2])-.052
    const c=pick(r,madera)
    tubo(pie,lomo,.105,.268,c)
    tubo(lomo,arriba,.269,.18,c)
    tubo(arriba,p(.634,3.588,.251),.182,.092,c)
    nudo(lomo,.272,c)
  }
  for(let i=0;i<9;i++){
    const a=TAU*i/9+.164,h=2.817+(i%3)*1.164,c=madera[i%5]
    const p=(d,y,t)=>[.167+d*Math.cos(a+t),y,.184+d*Math.sin(a+t)]
    const hombro=p(1.423,h+1.532,-.094),codo=p(3.887,h+2.387,.088)
    const punta=p(5.674,h+4.519,-.069)
    tubo([.179,h,.186],hombro,.599,.513,c,10)
    tubo(hombro,codo,.535,.331,c,9)
    tubo(codo,punta,.36,.204,c)
    nudo(hombro,.547,c)
    nudo(codo,.369,c)
    if(detalle)nudo(punta,.228,c)
    for(const s of [-1,1]){
      const rama=p(s>0?6.76:5.94,h+4.957+s*1.14,s*.217)
      tubo(s<0?codo:punta,rama,.227,.072,c)
      brotes.push([rama,3.813,5.32])
    }
    if(!detalle)continue
    tubo(hombro,p(3.541,h+5.774,-.275),.314,.134,c)
    for(let j=0;j<9;j++){
      const u=.16+.063*j
      const q=hombro.map((v,k)=>v+u*(codo[k]-v))
      const l=.669+r()*2.214
      const v=[q[0]-.095,q[1]-.381*l,q[2]+.097]
      tubo(q,v,.065,.037,0x786146,4)
      tubo(v,[q[0]-.069,q[1]-l,q[2]+.084],.039,.012,0x786146,4)
    }
  }
  for(const [p,w,h] of brotes)penacho(m,r,[p[0],p[1]-1.025,p[2]],w,h,detalle)
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    penacho(m,r,[3.269*Math.sin(a),8.118+1.419*Math.sin(a),3.493*Math.cos(a)],4.954,7.387,detalle)
  }
  penacho(m,r,[.69,10.718,.24],5.617,7.783,detalle)
}
