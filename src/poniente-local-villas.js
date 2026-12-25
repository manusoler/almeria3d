import { M } from './mesh.js'
import { bounds, offset, pose } from './math.js'
import { arco, cuarterones, libre, maceta, paño, volumen } from './levante-arquitectura.js'
import { villas } from './poniente-villas.js'
import { arboles, flores, plaza, solado } from './plazas.js'
import { agave } from './nature.js'

const cal=0xfffbf4,alfar=0xd19761,turquesa=0x326474,vidrio=0x234656

function ventana(m,x,y){
  paño(m,x,y+.593,.023,.738,1.187,vidrio,M.window)
  for(const s of [-1,1]){
    const u=x+.422*s
    m.box(u,y+.617,.065,.115,1.263,.113,cal,M.marble)
    m.box(u,y+1.153,.103,.188,.106,.166,0xf5dfbd,M.marble)
  }
  paño(m,x,y+.611,.059,.059,1.168,cal)
  const punto=i=>[x+Math.cos(i*Math.PI/12)*.371,y+1.181+Math.sin(i*Math.PI/12)*.371,.027]
  for(let i=0;i<12;i++)m.tri([x,y+1.18,.027],punto(i),punto(i+1),vidrio,M.window)
  arco(m,x,y+1.181,.071,.368,.134,0xffe6c6,12)
  m.box(x,y-.067,.093,1.052,.137,.258,cal,M.marble)
}

// Mirador de una casa de la ladera. La cúpula y los dos huecos de
// cada frente se divisan desde las primeras curvas del sendero.
function torreon(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz),a=Math.atan2(b.points[1][1]-b.points[0][1],b.points[1][0]-b.points[0][0])
  volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,base+.618,0x9c7957,M.rock)
    wall(-w/2,w/2,base+.618,5.962)
    if(!detalle)return
    if(i===0)cuarterones(m,0,base-.157,.026,1.486,2.526,turquesa,true)
    for(const s of [-1,1]){
      const x=w*.311*s
      ventana(m,x,base+.954)
      ventana(m,x-.593,3.717)
      ventana(m,x+.593,3.717)
      if(i===0)maceta(m,x,base+.993,.259,.199)
    }
    m.box(0,3.047,.063,w,.163,.137,0xeed4b4,M.ashlar)
    m.box(0,5.846,.064,w+.217,.201,.298,cal,M.plaster)
    const n=Math.floor(w/.872)
    for(let i=0;i<n;i++)m.box((i+.5-n/2)*w/n,6.214,-.18,.417,.541,.334,cal,M.plaster)
  },5.962,0xe4cfae)
  m.at(pose(b.cx,y,b.cz,a),()=>{
    m.box(-2.446,7.197,.769,3.617,2.829,3.617,cal,M.plaster)
    m.box(-2.446,8.514,.769,3.863,.225,3.862,0xfff0d7,M.plaster)
    m.ellipsoid(-2.446,8.526,.769,1.583,1.385,1.583,0xd7b98a,M.marble,detalle?16:9,7)
    if(!detalle)return
    m.post(-2.446,9.814,.769,.322,.053,alfar,M.metal,6)
    m.ellipsoid(-2.446,10.16,.769,.094,.094,.094,alfar,M.metal,6,3)
    for(let i=0;i<4;i++){
      const giro=i*Math.PI/2,[x,z]=offset([-2.446,.769],0,1.81,giro)
      m.at(pose(x,6.537,z,giro),()=>{
        for(const s of [-1,1])ventana(m,s*.624,0)
        for(let i=-2;i<=2;i++)m.box(i*.731,2.245,-.191,.314,.345,.317,cal,M.plaster)
      })
    }
  })
  return true
}

function jardinera(site,w){
  const {m,h,rng,tree,rect}=site
  solado(site,[[-w*.53,-1.314],[w*.53,-1.314],[w*.53,1.443],[-w*.53,1.443]],0xdfc9ae,M.paving,.021)
  for(const s of [-1,1]){
    const u=w*.381*s
    tree(u,.846,'tree',3.343+rng())
    for(const i of [-1,1])agave(m,u+i,h(u+i,.814),.814,.651+rng()*.16,rng,true)
    flores(site,[u-1.312,1.436],[u+1.312,1.436],s<0?0xeb87ac:0xf5cf6e)
    const z=1.838,y=h(u,z)
    m.box(u,y-.016,z,3.349,1.029,.212,0xc0a482,M.ashlar)
    m.box(u,y+.527,z,3.429,.088,.277,cal,M.plaster)
    rect(u,z,3.391,.232,.558)
    const x=u-s*1.521
    m.box(x,y+.463,z,.313,1.461,.294,cal,M.plaster)
    m.box(x,y+1.207,z,.377,.094,.344,0xe5c899,M.marble)
    m.box(x,y+1.304,z,.248,.082,.248,turquesa,M.metal)
    m.ellipsoid(x,y+1.452,z,.15,.166,.15,0xfff0d7,M.lamp,7,4)
    rect(x,z,.318,.313,1.542)
  }
  arboles(site,[[w*.57,-2.628,5.873,'cypress']])
}

// En el plano local toda esta ladera quedó fuera del reparto de solares.
// Agrupar las casas alrededor de la isla y de la senda deja corredores
// separados entre las parcelas y la calzada costera.
const parcelas=[
  [-25,2,12.631,11.346,2,-1.394],
  [-15,-23,10.351,9.167,1,.122,[-12,-10.761]],
  [5,-21,14.315,9.614,2,.079,[4,-11.734]],
  [26,-4,12.816,9.273,2,1.426,[18.102,-2.116]],
  [19,14,13.269,10.571,1,1.147,[-3.724,20.183]],
  [-21,26,15.683,9.141,2,-1.746,[-4.664,23.669]],
  [10,38,10.111,8.218,2,.911,[-5.791,43.18]],
  [-29,66,12.942,9.672,1,-1.62,[-12.263,64.93]],
  [5,75,12.343,10.254,2,.345,[-7.3,88.506]],
  [-20,95,11.534,10.011,1,-1.175,[-.486,98.157]],
  [22,109,14.69,10.662,2,1.698,[5.776,109.823]],
  [-8,121,13.116,11.041,2,-1.182,[8.44,122.4]],
  [-21,162,11.015,8.631,2,-1.014,[4.966,166.58]],
  [18,144,10.963,9.366,2,1.262,[6.127,145.314]]
]

export function* ladera(world,[x,z,a]){
  const {city}=world,casas=[],pasos=[]
  for(const [u,v,w,d,levels,turn,hasta] of parcelas){
    const ang=a+turn,c=offset([x,z],u,v,a)
    const p=(s,t)=>offset(c,s*w/2,t*d/2,ang)
    const points=[p(-1,1),p(1,1),p(1,-1),p(-1,-1)],box=bounds(points)
    if(!libre(city,...c,w,d,ang))continue
    const singular=v===162
    city.addBuilding({points,type:'house',levels,height:singular?10.26:levels*3.13+.42},box)
    if(singular)city.buildings.at(-1).modelo=torreon
    casas.push({w,origen:[...offset(c,0,d*.5+1.28,ang),ang],hasta})
  }
  yield* villas(city)
  yield
  for(const [i,{w,origen,hasta}] of casas.entries()){
    const [u,v,yaw]=origen
    if(!libre(city,u,v,w,2.257,yaw))continue
    plaza(world,{local:origen},site=>jardinera(site,w),13,234)
    if(hasta)pasos.push([offset(origen,0,1.214,yaw),offset(origen,0,2.737,yaw),offset([x,z],...hasta,a)])
    if(i%4===0)yield
  }
  return pasos
}
