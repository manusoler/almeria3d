import { beachBlock, fountain, shower } from './paseo-mar.js'
import { cabin, lookout } from './salvamento.js'
import { summer } from './playas.js'
import { districtView } from './parcelas.js'
import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { flag } from './brisa.js'
import { boulder } from './coast.js'
import { letters } from './lettering.js'
import { along, distance, offset, pose, random } from './math.js'

const sand=0xe7d2ab,ivory=0xfffaeb,coral=0xbd6b4b,lagoon=0x21818a,blue=0x18546c
const wood=0xb08255

// El paseo cambia de dirección y la anchura de la playa varía mucho.
// Las tablas bajan hasta la arena húmeda sobre los triángulos del terreno.
function boardwalk({m,city,land,p,rng,turn,clear},x){
  const level=(u,v)=>land.triangleHeight(...p(u,v))-.044
  const pt=(u,v)=>[u,level(u,v),v]
  const width=2.081,from=5.29
  let z=from
  for(let i=0;i<228;i++){
    const b=z+.213
    if(!clear(x,b,.94) || level(x,b)<.172 || land.water(...p(x-1,b)) || land.water(...p(x+1,b)))break
    const l=x-width/2,r=x+width/2
    m.quad(pt(l,b),pt(r,b),pt(r,z),pt(l,z),tint(0xe4c49b,.866+rng()*.164),M.iroko,[0,0,2.1,.175],UP)
    z=b+.003
  }
  if(z>from){
    const mid=(from+z)/2
    city.addStep(...p(x,mid),width,z-from,turn,0,(u,v)=>level(x+u,mid+v))
  }
}

function sail({m,ground,prop,clear},x,z,color){
  if(!clear(x,z,3.8))return
  const y=ground(x,z)+3.42
  // Paño tensado entre postes de distinta altura. Las costuras y los
  // bordes comparten los mismos vértices de la superficie reglada.
  const pt=(u,v)=>[x+2.59*u,y+.66*u*v-.313*(2-u*u-v*v),z+2.16*v]
  for(const s of [-1,1])for(const t of [-1,1]){
    const a=pt(s,t),bottom=ground(a[0],a[2])
    m.post(a[0],bottom-.212,a[2],a[1]-bottom+.414,.093,wood,M.iroko,8)
    m.post(a[0],a[1]-.051,a[2],.124,.112,blue,M.metal,9)
    prop(a[0],a[2],.097,4)
  }
  for(let i=0;i<12;i++){
    const a=i/6-1,b=a+1/6
    for(let j=0;j<12;j++){
      const c=j/6-1,d=c+1/6
      m.quad(pt(a,c),pt(a,d),pt(b,d),pt(b,c),tint(color,.925+.075*(i%2)),M.cloth)
    }
    for(const t of [-1,1]){
      m.tube(pt(a,t),pt(b,t),.022,.022,ivory,M.cloth,5,false)
      m.tube(pt(t,a),pt(t,b),.022,.022,ivory,M.cloth,5,false)
    }
  }
}

function sign({at,m,prop,clear},x,z){
  if(!clear(x,z,1.27))return
  at(x,z,0,()=>{
    for(const s of [-1,1])m.post(s*1.069,-.331,0,2.921,.071,blue,M.metal,8)
    m.box(0,1.734,0,2.141,1.558,.121,lagoon,M.metal)
    for(const s of [-1,1]){
      m.box(0,1.452,s*.061,2.019,.892,.023,ivory,M.marble)
      letters(m,'COSTACABANA',[0,2.232,.074*s],[s,0],1.956,.358,ivory)
      // Croquis en relieve de la avenida y los espigones.
      m.box(0,1.463,.083*s,1.886,.686,.015,sand,M.plaster)
      for(let i=0;i<12;i++){
        const u=(i-5.5)*.156,h=.279+.089*Math.cos(i*.97)
        m.box(u,1.127+h*.5,.1*s,.159,h,.024,0x55acae,M.plaster)
        if(i%5===1)m.box(u,1.444,.121*s,.033,.305,.028,blue,M.metal)
      }
      m.box(0,1.714,.123*s,1.87,.046,.023,coral,M.plaster)
    }
    m.post(-1.07,2.46,0,1.605,.021,blue,M.metal)
    flag(m,-1.07,4.024,0,1.348,.761,[lagoon,ivory,lagoon])
  })
  for(const s of [-1,1])prop(x+s*1.069,z,.103,2.54)
}

function promenade(zone,access,main){
  const {m,tree,end,ground,city,p,turn}=zone
  const pt=(x,z)=>[x,ground(x,z)+.045,z]
  const n=Math.ceil(end/1.26)
  for(let i=0;i<n;i++){
    const a=end*i/n,b=end*(i+1)/n
    const strip=(u,v,c,mat=M.paving)=>m.quad(pt(a,v),pt(b,v),pt(b,u),pt(a,u),c,mat,[a/3,u/3,b/3,v/3],UP)
    strip(.926,1.394,coral)
    strip(1.394,3.735,ivory,M.tile)
    strip(3.735,3.927,lagoon)
    strip(3.927,5.138,sand)
    strip(5.138,5.41,ivory,M.marble)
  }
  city.addStep(...p(end/2,3.22),end,4.37,turn,0,(u,v)=>ground(u+end/2,v+3.22)+.045)
  for(let i=0;i<end/9;i++){
    const x=i*9+4.5
    if(x>end-3 || access.some(a=>Math.abs(a-x)<2.06))continue
    tree(x,4.519,i%3===0?'lamp':'palm',i%3===0?4.418:6.293+zone.rng()*2.895)
    if(i%2===0 && x<end-6 && access.every(a=>Math.abs(a-x-3.586)>2.45))
      tree(x+3.586,4.128,'bench',.84,Math.PI)
  }
  if(main){
    sign(zone,84.8,8.48)
    lookout(zone,66.8,17.274,0)
    cabin(zone,123,9.744,5.821,3.074,0)
    fountain(zone,39.536,4.321)
  }
  for(const [i,x] of access.entries()){
    boardwalk(zone,x)
    if(zone.clear(x-3.06,8.52,1.26))shower(zone,x-3.06,8.52,i+3)
    if(ground(x+7.928,14.74)>.49)sail(zone,x+7.928,13.07,i%2?0x4ab3ba:0xfce2b3)
  }
  if(end>26)summer(zone,access,()=>0)
}

// Escolleras en los salientes de la propia costa. El borde de piedra
// protege una franja caminable en la parte central de cada espigón.
function breakwater(world,a,b){
  const {city}=world,m=new LandmarkMesh(),rng=random(Math.floor(b[0]))
  const length=distance(a,b),count=Math.ceil(length/1.238)
  const yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  // En las puntas más estrechas se solapan las dos bandas de espuma.
  // La coronación de hormigón queda a la misma cota para cámara y pies.
  const [cx,cz]=along(a,b,.5),top=.239
  city.addStep(cx,cz,length,4.053,yaw,top)
  m.at(pose(cx,top,cz,yaw),()=>{
    m.box(0,-.269,0,length,.526,4.084,0xac9881,M.stone)
    m.floor(0,0,0,length,4.053,0xd1c4aa,M.paving,[0,0,length/3.18,1.337])
    for(let i=1;i<length/4;i++)m.floor(i*4-length/2,.006,0,.03,4.05,0x927c6a,M.plaster)
    for(const s of [-1,1])m.box(0,.026,1.967*s,length,.113,.148,sand,M.marble)
  })
  for(let i=0;i<=count;i++){
    const q=along(a,b,i/count)
    for(const s of [-1,1]){
      const [x,z]=offset(q,rng()*.49,s*(2.94+rng()*.684),yaw)
      const r=1.062+rng()*.676
      boulder(m,x,.1,z,r,r*.79,r*.89,rng,true,0xa69e90)
      const [u,v]=offset(q,.514,s*(4.136+rng()*1.28),yaw)
      boulder(m,u,-.146,v,r*.87,r*.61,r*.691,rng,true,0x776a5d)
    }
  }
  for(const s of [-1,1])city.solid(...offset([cx,cz],0,2.994*s,yaw),length,1.928,yaw,1.15)
  world.attachLandmark(cx,cz,m,length/2+12,763,.14)
}

export function* costacabana(world){
  const {city}=world
  const path=city.map.roads.find(r=>r.hw==='footway' && r.points.some(([x,z])=>Math.hypot(x-6906.21,z-619.3)<1))
  if(!path)return
  let arrival
  for(let i=1;i<path.points.length;i++){
    const a=path.points[i-1],b=path.points[i],d=distance(a,b)
    if(a[0]<6755 || b[0]>7352 || d<3)continue
    const turn=Math.atan2(b[1]-a[1],b[0]-a[0])
    const main=Math.abs(a[0]-6906.21)<1 && d>120
    const access=main?[32,78,130]:d>74?Array.from({length:Math.round(d/59)},(_,j)=>27+59*j).filter(x=>x<d-9):[]
    beachBlock(world,0,d,zone=>{
      promenade(zone,access,main)
      if(main)arrival=[zone.p(78,2.52),zone.p(78,21)]
    },Math.hypot(d/2,74),524,.143,[...a,turn])
    yield
  }
  if(!arrival)return
  for(const [a,b] of [
    [[6830,775.78],[6882,783.47]],[[7080.47,630.88],[7094.3,585.04]],
    [[7118.94,578.343],[7151.91,593.35]],[[7369,437.65],[7392.52,492.14]]
  ]){
    breakwater(world,a,b)
    yield
  }
  districtView(city,'Costacabana','Playa de Costacabana',...arrival,.049,{
    aliases:'playa paseo avenida marinera espigón',
    angles:[
      {key:'Paseo',description:'Paseo de la Marinera',access:[7000.35,570.52],face:[6982.79,584.26],pitch:.014},
      {key:'Espigon',description:'Espigón de poniente',access:[6876.43,782.64],face:[6830,775.78],pitch:.032}
    ]
  })
}
