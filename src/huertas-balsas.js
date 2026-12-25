import { along, area, bounds, distance, inside, offset, pose, random, seedAt } from './math.js'
import { M, UP, tint } from './mesh.js'
import { SURFACE } from './terrain.js'

// El mapa reúne fuentes, estanques y balsas en el mismo tipo «water».
// Sólo se recrean depósitos de riego contrastados en la Vega y la Juaida.
// Se localizan por centro redondeado. En dos esquinas junto al viario
// se deja algo más de espacio para la acera de la calle colindante.
const centros=new Set([
  [2258,-1153],[3650,1683],[3707,976],[3876,243],[3563,250],[3462,249],
  [4239,67],[3940,837],[4128,1426],[3674,803],[4130,727],[3980,-1075],
  [4189,-652],[7293,-1332],[4018,682],[7274,-1630],[7229,-1692],
  [6869,-2092],[6781,-2023],[6878,-2699],[6824,-2752],[7151,-2591],
  [6790,-2215],[6995,-2434],[7232,-2344],[7314,-2189],[4019,-1353],
  [5843,-2178],[5821,-2156]
].map(([x,z])=>x*10000+z))

function registrar(world,contorno,{cx:x,cz:z,x0,x1,z0,z1}){
  const {city}=world
  const retiro=x<2400?.121:Math.hypot(x-3563,z-250)<1?.172:0
  const forma=retiro?contorno.map(p=>along(p,[x,z],retiro)):contorno
  const puntos=area(forma)>0?forma.slice().reverse():forma
  const agua=city.land.type(x,z)===SURFACE.water
  let alto=-Infinity,bajo=Infinity
  const ocupado=(u,v)=>{
    const h=agua?city.land.base(u,v):city.land.triangleHeight(u,v)
    alto=Math.max(alto,h)
    bajo=Math.min(bajo,h)
    return city.net.surface(u,v,1.281) || city.stepAt(u,v)!=null ||
      city.buildingAt(u,v,.676) || city.objectAt(u,v,.729)
  }
  for(let i=0;i<4;i++){
    const a=puntos[i],b=puntos[(i+1)%4]
    const n=Math.ceil(distance(a,b)/1.591)
    for(let j=0;j<n;j++)if(ocupado(...along(a,b,j/n)))return
  }
  for(let u=x0+1.516;u<x1;u+=3.032)for(let v=z0+1.516;v<z1;v+=3.032){
    if(inside(u,v,puntos) && ocupado(u,v))return
  }
  if(alto-bajo>1.784)return
  // El relieve cuadriculado a veces clasifica el agua como suelo de
  // cultivo alrededor de la balsa. El vaso conserva una cota horizontal.
  const cota=alto+.422
  city.solidShape(puntos,cota-bajo+.127)
  // El perímetro exacto asume la colisión y la lámina. Retirar sólo el
  // agua de fondo del propio vaso evita cuadrados azules fuera del muro.
  if(agua)city.land.paint(contorno,SURFACE.town)
  const matas=[]
  for(let i=0;i<4;i++){
    const a=puntos[i],b=puntos[(i+1)%4]
    const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    const [u,v]=offset(along(a,b,i%2?.162:.827),0,.317,giro)
    if(city.net.surface(u,v,.936) || city.objectAt(u,v,.42) || city.buildingAt(u,v,.19))continue
    matas.push([u,city.land.triangleHeight(u,v)-.148,v,giro])
  }
  const tile=world.tile(x,z)
  tile.huertas??=[]
  tile.huertas.push({tipo:'balsa',x,z,puntos,cota,base:bajo-.435,matas})
}

export function* balsas(world){
  let n=0
  for(const a of world.city.map.areas){
    if(a.kind!=='water' || a.points.length!==4)continue
    const caja=bounds(a.points)
    if(!centros.has(Math.round(caja.cx)*10000+Math.round(caja.cz)))continue
    registrar(world,a.points,caja)
    if(++n%5===0)yield
  }
}

export function balsaCortijo(world,p){
  const puntos=[[-9.097,6.377],[-8.841,-3.742],[-20.213,-5.405],[-20.645,5.282]].map(q=>p(...q))
  registrar(world,puntos,bounds(puntos))
}

const acero=0x85928f,tubo=0x3e6062,piedra=0xc6b89f,loneta=0x37484b

function carrizo(m,r){
  for(let i=0;i<11;i++){
    const x=(r()-.5)*.81,z=(r()-.5)*.24,l=(r()-.5)*.42
    const h=.338+r()*.514
    const verde=tint(r()<.24?0xc1ac61:0x738642,.76+r()*.443)
    m.tri([x-.027,-.056,z],[x+.027,-.056,z],[x+l,h,z+.092],verde,M.grass)
    for(let j=1;j<=3;j++){
      const u=x+l*j*.228,v=z+j*.021,y=h*j*.226,s=(i+j)%2?1:-1
      m.tri([u,y-.027,v-.037],[u,y+.028,v+.037],
        [u+s*(.186+r()*.137),y+.198,v+r()*.097],verde,M.grass,UP)
    }
  }
}

// La tubería de aspiración atraviesa el borde y baja dentro del vaso.
// El volante y los acoples se reservan al nivel próximo.
function toma(m){
  m.box(0,.046,-.139,1.517,.121,.437,piedra,M.ashlar)
  m.post(-.493,.082,-.144,.641,.091,tubo,M.metal,7)
  for(const y of [.231,.479])m.post(-.493,y,-.144,.053,.131,acero,M.metal,7)
  m.tube([-.493,.675,-.143],[-.493,.676,-1.197],.091,.091,tubo,M.metal,8)
  m.post(-.493,-.549,-1.17,1.262,.093,tubo,M.metal,8)
  m.post(-.493,.737,-.546,.244,.034,acero,M.metal,5)
  const rueda=i=>[-.493+.171*Math.cos(i*Math.PI/5),.949,-.546+.171*Math.sin(i*Math.PI/5)]
  for(let i=0;i<10;i++){
    m.tube(rueda(i),rueda(i+1),.027,.027,0xbb4336,M.metal,5,false)
    if(i%5===0)m.tube(rueda(i),[-.493,.949,-.546],.021,.021,acero,M.metal,4,false)
  }
  for(const x of [.139,.647]){
    m.post(x,.083,-.113,.817,.032,acero,M.metal,6)
    m.tube([x,.88,-.113],[x,.88,-.709],.034,.034,acero,M.metal,6)
    m.post(x,-.653,-.709,1.547,.033,acero,M.metal,6)
  }
  for(let i=0;i<4;i++)m.box(.393,.398-i*.294,-.707,.548,.046,.078,acero,M.metal)
}

export function balsa(m,{puntos,x,z,cota,base,matas},detalle){
  const centro=[x,z],agua=cota-.228
  const interior=puntos.map(p=>along(p,centro,Math.min(.178,.527/distance(p,centro))))
  m.polygon(interior,agua,0x458b81,M.lake,3.8)
  const punto=([u,v],y)=>[u,y,v]
  let mayor=0,lado
  for(let i=0;i<4;i++){
    const j=(i+1)%4,a=puntos[i],b=puntos[j],u=interior[i],v=interior[j],w=distance(a,b)
    const borde=detalle?cota-.117:cota
    m.quad(punto(a,base),punto(b,base),punto(b,borde),punto(a,borde),
      piedra,M.ashlar,[0,0,w/3,(borde-base)/3],null,[.59,.59,.924,.924])
    if(detalle)m.quad(punto(a,borde),punto(b,borde),punto(b,cota),punto(a,cota),
      0xe7d8b8,M.ashlar,[0,0,w/3,.094])
    m.quad(punto(a,cota),punto(b,cota),punto(v,cota),punto(u,cota),
      0xe7d8b8,M.ashlar,[0,0,w/3,.13],UP)
    m.quad(punto(u,cota),punto(v,cota),punto(v,agua-.062),punto(u,agua-.062),loneta,M.rubber)
    if(!detalle || w<=mayor)continue
    mayor=w
    lado=i
  }
  if(detalle){
    const a=puntos[lado],b=puntos[(lado+1)%4],[u,v]=along(a,b,.349)
    m.at(pose(u,cota,v,Math.atan2(b[1]-a[1],b[0]-a[0])),()=>toma(m))
    const r=random(seedAt(x,z))
    for(const sitio of matas)m.at(pose(...sitio),()=>carrizo(m,r))
  }
}
