import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { M, UP, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { bankHigh, bankRun, bankStart, lapLength, ramps, skateDepth as D, skateFloor, skateLine, skateWidth as W } from './pista-ocho.js'

const azul=0x2479a5,tinta=0x153949,agua=0x229c99,oro=0xffb52c,sol=0xf08b26
const cal=0xfff1d4,coral=0xe55543,plata=0xb6b8b2,gris=0xe2d6c6

// La losa tiene una cota única. La cara sur hace de muro de contención
// junto al patio, sin subir el terreno de los dos colegios.
export function skateTerrace(city){
  const r=city.nueva?.rink
  if(!r)return
  const {x,z,a}=r
  if(!city.site(x,z,2*W,2*D,a,0)){
    delete city.nueva.rink
    return
  }
  r.y=city.land.platform(x,z,W+.13,D+.26,a,1.27)-.014
  city.addStep(x,z,W*2,D*2,a,r.y,skateFloor)
}

// Parches de pintura que comparten aristas para evitar parpadeos.
function slab(m){
  m.box(0,-1.34,0,W*2,2.638,D*2,gris,M.plaster)
  const blocks=[[-W,-12,-4.4,1.91,8.35,W],[-W,-9,0,9,13.55,W],[-W,-8.65,-2.62,5.81,10.26,W]]
  const colors=[[azul,agua,gris,coral,sol],[sol,gris,0xb5c6c3,azul,agua]]
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const p=(u,v)=>[blocks[v][u],0,(v-1)*D]
    m.quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),colors[j][i],M.plaster,[0,0,1.8,2.3],UP)
  }
  // Cuatro piezas bajas. En la doble rampa se subdivide la parábola
  // hasta que el error entre la cuerda y el perfil es menor de 3 mm.
  for(const [index,r] of ramps.entries()){
    const top=[oro,azul,coral,oro][index],sides=[coral,agua,sol,sol][index]
    const rim=(i,t)=>{
      const x=r.x+(i===0||i===3?-1:1)*(r.w+r.run*(1-t))
      const z=r.z+(i<2?1:-1)*(r.d+r.side*(1-t))
      return [x,skateFloor(x,z),z]
    }
    const n=r.curved?12:1
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      for(let k=0;k<n;k++){
        const a=k/n,b=(k+1)/n
        m.quad(rim(i,a),rim(j,a),rim(j,b),rim(i,b),i%2?sides:tint(sides,.84),M.plaster)
      }
      const a=rim(i,1),b=rim(j,1)
      m.tube(a,b,.037,.037,plata,M.metal,6)
    }
    m.floor(r.x,r.h,r.z,r.w*2,r.d*2,top,M.plaster)
    for(const s of [-1,1])m.floor(r.x,r.h+.004,r.z+s*(r.d-.115),r.w*2,.084,cal,M.stripe)
  }
}

function corners(m){
  for(const s of [-1,1]){
    const p=(z,t)=>{
      const x=s*(bankStart(z)+bankRun*t)
      return [x,skateFloor(x,z),z]
    }
    const ledge=z=>[s*W,bankHigh,z]
    // Remate curvo en las esquinas. Las bandas siguen el radio del giro.
    const cuts=[-4.5,-3.86,-3.53,-3.34,-.81,.81,3.34,3.53,3.86,4.5]
    for(let i=1;i<=9;i++){
      const v=4.5+(D-4.5)*i/9
      cuts.push(v)
      cuts.unshift(-v)
    }
    for(let j=1;j<cuts.length;j++){
      const z=cuts[j-1],v=cuts[j],mid=Math.abs(z+v)/2
      const color=mid>=4.5?agua:mid>3.86?tinta:mid>3.53?oro:mid>3.34?cal:s>0?azul:coral
      for(let i=0;i<16;i++){
        const a=i/16,b=(i+1)/16
        const stripe=i===14?cal:color
        const u=s>0?z:v,w=s>0?v:z
        m.quad(p(w,a),p(w,b),p(u,b),p(u,a),stripe,M.plaster)
      }
      m.quad(p(z,1),p(v,1),ledge(v),ledge(z),tinta,M.plaster,undefined,UP)
      m.tube(p(z,1),p(v,1),.052,.052,plata,M.metal,7)
    }
    for(const z of [-D,D]){
      for(let i=0;i<16;i++){
        const a=p(z,i/16),b=p(z,(i+1)/16)
        m.quad([a[0],-.092,z],[b[0],-.092,z],b,a,azul,M.plaster)
      }
      m.quad(p(z,1),ledge(z),[s*W,-.092,z],[p(z,1)[0],-.092,z],azul,M.plaster)
    }
    m.box(s*(W-.059),bankHigh/2-.022,0,.118,bankHigh+.041,2*D,tinta,M.plaster)
  }
}

// Dos huellas cortas a cada lado de la trayectoria, con la punta en el
// sentido de la vuelta. La pintura se apoya en el perfil, incluso al subir.
function arrows(m){
  for(let i=0;i<38;i++){
    const d=(i+.5)*lapLength/38
    const [x,z,a]=skateLine(d)
    const p=(u,v)=>{
      const l=x+Math.sin(a)*v+Math.cos(a)*u,w=z-Math.cos(a)*v+Math.sin(a)*u
      return [l,skateFloor(l,w)+.016,w]
    }
    for(const s of [-1,1]){
      const tip=(t,w)=>p(.25*s*t,.179-.372*t-.133*w)
      for(let k=0;k<4;k++){
        const a=k/4,b=(k+1)/4
        m.quad(tip(a,1),tip(b,1),tip(b,0),tip(a,0),cal,M.stripe,undefined,UP)
      }
    }
  }
}

function rail(m,r,city,x,z,w,a,h=0){
  const n=Math.ceil(w/2.39)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5)
    m.post(u,-.152,0,1.265+h,.054,tinta,M.metal,7)
    m.post(u,h+1.062,0,.121,.064,oro,M.metal,7)
  }
  for(const y of [.406,1.075])m.tube([-w/2,y+h,0],[w/2,y+h,0],.044,.044,plata,M.metal,7)
  city.solid(...r.point(x,z),w,.116,r.a+a,1.132+h)
}

function panels(m,w,label){
  m.box(0,.535,0,w,.912,.046,tinta,M.metal)
  for(const s of [-1,1]){
    const p=(u,v)=>[u*s,v,.031*s]
    letters(m,label,p(0,.543),[s,0],w-1.11,.782,cal)
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=side*(w/2-.16)-i*side*.175
      m.quad(p(x,.12),p(x+.119,.12),p(x+.272,.947),p(x+.148,.947),[agua,coral,oro][i],M.plain)
    }
  }
}

function enclosure(m,r,city){
  const fence=(x,z,w,a=0,h=0,title)=>{
    m.at(pose(x,0,z,a),()=>{
      rail(m,r,city,x,z,w,a,h)
      if(title)m.at(pose(0,h+.033,0),()=>panels(m,w-.189,title))
    })
  }
  for(const s of [-1,1]){
    const x=s*(W-.133),a=s*Math.PI/2
    fence(x,0,7.27,a,bankHigh,'EL OCHO')
    for(const t of [-1,1])fence(x,t*(D+3.46)/2,D-3.8,a,bankHigh)
    const z=s*(D-.086)
    for(const t of [-1,1])fence(t*(W+13.8)/2,z,W-14,0,bankHigh)
  }
  fence(0,D-.086,27.92)
  // Hueco en el paseo norte. El cartel queda a un lado de la entrada.
  fence(-12.605,-D+.086,2.638)
  fence(2.84,-D+.086,22.26)
  m.at(pose(-5.747,0,-D+.092,Math.PI),()=>{
    for(const s of [-1,1])m.post(s*2.045,-.061,0,2.91,.067,tinta,M.metal,7)
    m.box(0,2.019,0,4.685,1.578,.133,coral,M.metal)
    for(const a of [0,Math.PI])m.at(pose(0,0,0,a),()=>{
      m.box(0,2.095,.071,4.58,1.336,.052,tinta,M.metal)
      letters(m,'EL OCHO',[.377,2.287,.109],[1,0],3.24,.961,cal)
      letters(m,'PARQUE DE SAN ISIDRO',[.389,1.719,.109],[1,0],3.516,.366,oro)
      for(let i=0;i<2;i++)for(let j=0;j<20;j++){
        const at=(k,r)=>[-1.758+r*Math.cos(TAU*k/20),1.843+.487*i+r*Math.sin(TAU*k/20),.109]
        m.quad(at(j,.291),at(j+1,.291),at(j+1,.182),at(j,.182),i?oro:agua)
      }
    })
  })
}

export function* elOcho(world,r){
  const m=new LandmarkMesh()
  m.at(pose(r.x,r.y,r.z,r.a),()=>{
    slab(m)
    corners(m)
    arrows(m)
  })
  yield
  m.at(pose(r.x,r.y,r.z,r.a),()=>enclosure(m,r,world.city))
  world.attachLandmark(r.x,r.z,m,24,396,.35)
}
