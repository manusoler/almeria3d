import { arcadeTop, masonry } from './architecture.js'
import { castleCorner } from './cathedral.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { clamp, offset, pose, TAU } from './math.js'
import { M } from './mesh.js'

// El eje y las luces salen del hueco interior del edificio de la Catedral.
// La ronda desciende hacia el museo, el suelo del patio queda a nivel.
const centre=[-317.6675,234.8025],yaw=.36,level=16.142
const width=10.95,depth=17.7,span=4.12,wide=width+span,long=depth+span
const tile=0xe4cba3,stone=0xf6e6c6,cream=0xfffaeb,shadow=0xab8865
const bronze=0x5d4934,walnut=0x623624,iron=0x383937
const p=(x,z)=>offset(centre,x,z,yaw)
const brick=(m,x,y,z,w,h,d)=>masonry(m,x,y,z,w,h,d,0xfffcf6,M.ashlar,4.63)

function pillar(m){
  m.box(0,1.547,0,.733,3.126,.747,stone,M.plaster)
  for(const [y,w,h,c] of [[.13,.983,.26,shadow],[.482,.832,.509,tile],[.783,.932,.11,stone],
    [2.78,.814,.11,tile],[2.931,.904,.208,stone],[3.108,1.054,.151,tile]]){
    m.box(0,y,0,w,h,w,c,M.plaster)
  }
  for(const s of [-1,1])m.box(.212*s,1.762,.379,.073,1.747,.024,tile,M.plaster)
}

function vault(m,w,d){
  // Intradós esférico cortado por los cuatro arcos de cada tramo.
  const pt=(i,j)=>{
    const x=(i/6-.5)*w,z=(j/6-.5)*d
    return [x,3.039+Math.sqrt(9.57-x*x-z*z),z]
  }
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)
    m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),cream,M.plaster)
}

function lamp(m,h){
  m.post(0,h,0,.116,.273,bronze,M.metal,6)
  m.post(0,h+.115,0,.474,.204,0xffdf98,M.lamp,6,.257)
  m.post(0,h+.586,0,.208,.354,bronze,M.metal,6,.077)
  m.post(0,h+.751,0,1.296,.026,iron,M.metal,5)
}

function gallery(m,city,x,z,a,half,count,gate){
  const pitch=half*2/count
  const to=(u,v)=>offset([x,z],u,v,a)
  const block=(u,v,w,d,h)=>city.solid(...p(...to(u,v)),w,d,yaw+a,h)
  city.addCeiling(...p(...to(0,-span*.5)),2*half+span*2,span+.36,yaw+a,level+4.291)
  m.at(pose(x,0,z,a),()=>{
    for(let i=0;i<=count;i++){
      const u=pitch*i-half
      if(i<count){
        const mid=u+pitch*.5,r=pitch*.5-.367
        arcadeTop(m,mid,3.126,.377,r,6.17,.754,.182,stone,tile)
        m.at(pose(mid,0,-.377,Math.PI),()=>arcadeTop(m,0,3.126,0,r,6.142,.052,.109,stone,tile,12))
        m.at(pose(mid,0,-span/2),()=>{
          vault(m,pitch,span)
          if(i%2!==0)lamp(m,4.19)
        })
        if(!gate || i!==2){
          m.box(mid,2.788,-span+.026,pitch-.643,5.641,.063,stone,M.plaster)
          m.box(mid,.357,-span+.118,pitch-.295,.749,.251,tile,M.plaster)
          m.box(mid,.761,-span+.18,pitch-.172,.109,.239,shadow,M.plaster)
          if(i===1 || i===count-2){
            m.box(mid,1.686,-span+.134,2.397,3.443,.137,walnut,M.iroko)
            for(let j=-4;j<=4;j++)m.box(mid+.251*j,1.641,-span+.234,.222,3.191,.063,0x825131,M.iroko)
            m.box(mid,3.514,-span+.23,2.949,.247,.421,tile,M.plaster)
            for(const s of [-1,1]){
              m.box(mid+1.273*s,1.656,-span+.199,.226,3.417,.431,tile,M.plaster)
              m.ellipsoid(mid+s*.246,1.18,-span+.322,.085,.085,.09,bronze,M.metal,8,4)
            }
          }
        }
      }
      if(i<count){
        m.at(pose(u,0,0),()=>pillar(m))
        m.box(u,4.646,0,.734,3.051,.755,stone,M.plaster)
        block(u,0,.914,.914,3.162)
      }
      // Arcos perpiaños y medias pilastras separan los tramos de la bóveda.
      m.at(pose(u,0,-span/2,-Math.PI/2),()=>{
        arcadeTop(m,0,3.103,.104,span/2-.341,6.076,.206,.038,stone,tile,10)
        m.box(span*.5-.118,1.554,0,.353,3.127,.644,tile,M.plaster)
      })
    }
    for(const [h,d,col] of [[5.519,.093,tile],[5.753,.262,stone],[5.986,.118,tile]]){
      m.box(0,h,.391,2*half+.15,d,.316,col,M.plaster)
    }
    m.box(0,6.228,-span*.5,half*2+span*2,.211,span+.51,tile,M.plaster)
    m.box(0,6.537,.012,half*2,.472,.754,stone,M.plaster)
    m.box(0,6.824,.036,half*2+.184,.148,.906,tile,M.plaster)
  })
}

function spring(m,city){
  const z=-.873
  city.prop('wall',...p(0,z),0,1.506,1.128)
  m.at(pose(0,0,z),()=>{
    m.post(0,0,0,.164,1.532,shadow,M.marble,12)
    m.post(0,.162,0,.304,1.362,tile,M.marble,12,1.412)
    m.post(0,.464,0,.137,1.496,stone,M.marble,12)
    m.post(0,.581,0,.025,1.314,0x65a39d,M.water,24)
    m.post(0,.604,0,.53,.296,stone,M.marble,10,.126)
    m.post(0,1.112,0,.241,.134,tile,M.marble,14,.637)
    m.post(0,1.323,0,.101,.663,stone,M.marble,14)
    m.post(0,1.425,0,.313,.126,bronze,M.metal,8,.073)
    m.ellipsoid(0,1.781,0,.121,.121,.121,bronze,M.metal,8,6)
    for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
      const point=t=>[0,1.635+.474*t-1.511*t*t,.067+1.021*t]
      for(let i=0;i<11;i++)m.tube(point(i/11),point((i+1)/11),.023,.022,0xc0e8ef,M.jet,5,false)
    })
  })
}

const lower=25.054,upper=16.391,gap=1.647,steps=20
const rise=3.524,tread=(lower-upper)/steps
function staircase(m,city){
  const first=(lower+upper)/2
  const lift=v=>rise*clamp(Math.floor((lower-v)/tread)+1,1,steps)/steps
  city.addStep(...p(0,0),wide*2+.24,long*2+.24,yaw,level,
    (x,z)=>Math.abs(x)<gap && z>=upper?null:0)
  city.addStep(...p(0,first),2*gap,lower-upper+.021,yaw,level-rise,(_,v)=>v+first>lower?null:lift(v+first))
  for(let i=0;i<steps;i++){
    const z=lower-(i+.5)*tread,y=lift(z)-rise
    brick(m,0,y-.279,z,gap*2,.278,tread+.009)
    m.box(0,y-.032,z,gap*2+.053,.061,tread+.046,stone,M.marble)
    if(i%4===0)m.box(0,y-.076,z+tread/2+.011,2.079,.024,.021,0xffddb4,M.lamp)
  }
  for(const s of [-1,1]){
    const x=(gap+.04)*s
    city.solid(...p(x,first),.149,lower-upper,yaw,1.626)
    for(let i=0;i<steps;i++){
      const z=lower-(i+.5)*tread,top=lift(z)-rise
      const high=z<long?.034:top+.174
      brick(m,x,top-.458,z,.217,high-top+.458,tread+.004)
      if(i%3===0)m.post(x,top-.139,z,1.147,.038,iron,M.metal,7)
    }
    m.tube([x,1.042,upper],[x,1.042-rise,lower],.063,.063,bronze,M.metal,8)
  }
  city.addCeiling(...p(0,22.728),gap*2,2.4,yaw,level+2.027)
}

function floor(m){
  const fill=(x0,x1,z0,z1)=>{
    const w=x1-x0,d=z1-z0
    m.floor((x0+x1)/2,0,(z0+z1)/2,w,d,0xf5ebd7,M.marble,[0,0,w/1.316,d/1.316])
  }
  fill(-wide-.161,wide+.161,-long-.133,upper)
  fill(-wide-.161,-gap,upper,long+.114)
  fill(gap,wide+.161,upper,long+.114)
  for(const s of [-1,1]){
    for(const [w,col,h] of [[.339,tile,.006],[.065,shadow,.012]]){
      for(const x of [width-.868,width+1.991])m.floor(s*x,h,0,w,2*long,col)
      for(const z of [depth-.867,depth+1.994]){
        m.floor(s*width/2,h+.001,-z,width,w,col)
        m.floor(s*(width+gap)/2,h+.001,z,width-gap,w,col)
      }
    }
  }
  for(let i=0;i<16;i++)m.at(pose(0,.012,-.873,TAU*i/16),()=>{
    m.quad([-.334,0,1.694],[-.747,0,3.794],[.747,0,3.794],[.334,0,1.694],i%2?shadow:stone,M.marble)
    m.at(pose(0,.006,4.063,Math.PI/4),()=>m.floor(0,0,0,.628,.628,bronze,M.marble))
  })
}

function enclosure(m,city){
  function wall(x,z,w,d,h){
    brick(m,x,-6.27,z,w,h+6.27,d)
    city.solid(...p(x,z),w,d,yaw,h+1.084)
    m.box(x,h-.272,z,w+.17,.171,d+.193,tile,M.plaster)
    m.box(x,h+.068,z,w+.544,.137,d+.418,stone,M.plaster)
  }
  wall(0,-long-.511,2*wide+.865,1.061,8.937)
  for(const s of [-1,1]){
    const d=23.484-long
    wall(s*(wide+gap)/2,long+d/2,wide-gap,d,7.092)
    wall(s*(wide+4.937),0,9.886,46.968,s>0?8.673:7.08)
    for(let i=0;i<6;i++)m.at(pose(s*(3.429+i*3.788),0,23.477),()=>{
      m.box(0,2.842,.058,.377,1.601,.131,bronze,M.metal)
      m.box(0,1.999,.139,.651,.133,.424,tile,M.plaster)
      for(const v of [-1,1])m.box(v*.243,2.863,.099,.156,1.913,.217,stone,M.plaster)
      m.box(0,3.791,.133,.675,.137,.397,tile,M.plaster)
    })
  }
  arcadeTop(m,0,1.398,23.49,gap,7.145,1.714,.241,0xdec197,stone)
  m.at(pose(0,0,long,Math.PI),()=>arcadeTop(m,0,1.398,0,gap,7.128,.074,.252,tile,stone))
  m.box(0,7.13,22.634,2*gap+.249,.212,2.024,tile,M.plaster)
  for(const s of [-1,1])brick(m,s*(gap+.113),-4.1,23.558,.263,5.55,.278)
  // Los cubos de los extremos bajan hasta la calle, que está varios
  // metros por debajo del pavimento del antiguo patio de armas.
  for(const [x,z,r,h] of [[31.041,24.329,4.613,12.746],[-25.966,24.526,4.796,12.122]]){
    const base=city.land.base(...p(x,z))-.12-level
    wall(x>0?26.73:-24.071,20,5.977,7.37,7.064)
    m.at(pose(x,base,z),()=>castleCorner(m,0,0,r,h))
    const ring=Array.from({length:28},(_,i)=>p(x+r*Math.cos(TAU*i/28),z+r*Math.sin(TAU*i/28)))
    city.solidShape(ring,h)
  }
}

export function* cloister(world){
  const {city}=world
  if(!city.survey)return
  const m=new LandmarkMesh(),build=fn=>m.at(pose(centre[0],level,centre[1],yaw),fn)
  build(()=>{
    floor(m)
    staircase(m,city)
    enclosure(m,city)
    spring(m,city)
    for(const s of [-1,1])for(const t of [-1,1])
      m.at(pose(s*(width+span/2),0,t*(depth+span/2)),()=>vault(m,span,span))
  })
  yield
  for(const side of [[0,-depth,0,width,5],[width,0,Math.PI/2,depth,8],
    [0,depth,Math.PI,width,5,true],[-width,0,-Math.PI/2,depth,8]]){
    build(()=>gallery(m,city,...side))
    yield
  }
  city.cloister={point:p,yaw,level,lower,upper,steps}
  world.attachLandmark(...centre,m,49,1318,.29)
}
