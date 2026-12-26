import { M } from './mesh.js'
import { clamp, distance, heading, mix, offset, pose, random } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { lantern } from './mobiliario.js'
import { cafePair, parasol, table } from './merenderos.js'
import { freeTable } from './terraza.js'
import { macizoFlor } from './jardineria-alcazaba.js'
import { connectStreet } from './paseos.js'

const losa=0xefd5b5, hierro=0x2d3536, muro=0xcf976d
const pie=23.753, terraza=25.297, alto=27.519, radio=1.55

// Cada punto da la distancia de subida, la cota del rellano y el número de
// tabicas hasta el punto siguiente. La huella empieza media pisada antes
// de la tabica para que la malla de la calle quede debajo del escalón.
function escalera(world,origen,a,r,margen,tramos,plaza){
  const m=new LandmarkMesh(),{city}=world,{land}=city
  const p=(u,v)=>offset(origen,u,v,a)
  const inicio=tramos[0][0],fin=tramos.at(-1)[0],centro=(inicio+fin)/2
  function rasante(v){
    const t=centro-v
    for(let i=1;i<tramos.length;i++){
      const [l,h]=tramos[i-1],[d,y]=tramos[i]
      if(t<d)return mix(h,y,clamp((t-l)/(d-l),0,1))
    }
    return tramos.at(-1)[1]
  }
  land.cajaEscalera(...p(0,-centro),2*margen,fin-inicio,a,v=>{
    const borde=(fin-inicio)/2-Math.abs(v)
    return rasante(v)-.092*clamp(borde/.383,.203,1)
  })
  m.at(pose(origen[0],0,origen[1],a),()=>{
    for(let j=1;j<tramos.length;j++){
      const [l,y,n]=tramos[j-1],[d,b]=tramos[j],paso=(d-l)/(n||1),h=n?(b-y)/n:0
      const t=(l+d)/2,corte=i=>l+clamp(i-.5,0,n)*paso
      city.addStep(...p(0,-t),2*r,d-l+.0001,a,y,n?(u,v)=>h*clamp(Math.round((t-v-l)/paso),0,n):null)
      for(let i=0;i<=n;i++){
        const f=corte(i),g=i===n?d:corte(i+1),c=y+h*i
        m.floor(0,c,-(f+g)/2,2*r,g-f,n?losa:0xdbcab7,n?M.ashlar:M.tile,[0,f/2.5,r/1.25,g/2.5])
        if(i){
          m.quad([-r,c-h,-f],[r,c-h,-f],[r,c,-f],[-r,c,-f],0xd4b394,M.ashlar,
            [0,0,r/1.25,.072],[0,0,1],[.724,.724,1,1])
          m.box(0,c-.019,-f,2*r,.038,.057,losa,M.marble)
        }
        for(const s of [-1,1]){
          const x=s*r
          m.quad([x,c-.488,-f],[x,c-.488,-g],[x,c,-g],[x,c,-f],losa,M.ashlar,undefined,[s,0,0])
        }
      }
    }
    if(plaza)plaza(m,city,p,a)
  })
  world.attachLandmark(...p(0,-centro),m,16,346,.235)
}

function baranda(m,city,p,a,x,z,w,ang){
  const y=terraza
  city.solid(...p(x,z),w,.082,a+ang,1.05)
  m.at(pose(x,y,z,ang),()=>{
    for(const v of [.145,.484,.856,.965])m.box(0,v,0,w,.043,.053,hierro,M.metal)
    const n=Math.ceil(w/1.323)
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5)
      m.box(u,.487,0,.063,1.019,.063,hierro,M.metal)
      m.box(u,.077,0,.123,.155,.123,hierro,M.metal)
      m.ellipsoid(u,1.004,0,.052,.054,.052,hierro,M.metal,6,3)
    }
  })
}

function farola(m,city,p,u,v,y){
  m.at(pose(u,y,v,0),()=>{
    m.post(0,0,0,.737,.152,hierro,M.metal,8,.117)
    m.post(0,.71,0,2.528,.093,hierro,M.metal,8,.06)
    for(const h of [.075,.652,.771,2.963])m.post(0,h,0,.074,h<.76?.178:.111,hierro,M.metal,8)
    lantern(m,3.719,{family:'forja',paint:hierro})
  })
  city.fixture(p(u,v),y+3.46,2.834)
  city.solid(...p(u,v),.265,.265,0,3.62)
}

function veladores(m,city,p,a){
  // Los dos veladores de poniente comparten una sombrilla. Se puede
  // llegar a las dos sillas de la primera mesa desde el rellano.
  for(const [x,z,libre] of [[-3.209,3.682,true],[-5.052,3.682,false],[2.801,3.888,false]]){
    const giro=libre?Math.PI:0
    m.at(pose(x,terraza,z,giro),()=>table(m,0x69746b,0,2,hierro))
    city.solid(...p(x,z),.947,2.036,a,1.054)
    if(libre)freeTable(city,p(x,z),terraza,a+giro)
    else cafePair(city,p(x,z),terraza,a,Math.round(4+x/2),Math.abs(x))
  }
  parasol(m,-4.144,terraza,3.761,1.752,3.11,0xe8e5d8)
  city.solid(...p(-4.144,3.761),.126,.126,a,3.1)
  farola(m,city,p,-5.58,5.267,terraza)
}

// El lado de Espejo es más corto. Su pretil termina antes del acceso
// lateral del Mirador y deja paso entre la palmera y la fachada.
function plazuela(m,city,p,a){
  const rng=random(402)
  for(const s of [-1,1]){
    const borde=s>0?4.076:6.214,w=borde-radio,x=s*(radio+w/2)
    const d=5.758
    m.box(x,terraza-1.071,d/2,w,2.11,d,muro,M.stone,false)
    m.floor(x,terraza,d/2,w,d,0xded1bb,M.tile)
    m.box(x,terraza-.062,d-.022,w+.079,.104,.177,losa,M.marble)
    city.addStep(...p(x,d/2),w+.0001,d+.0001,a,terraza)
    baranda(m,city,p,a,x,d-.084,w,0)
    baranda(m,city,p,a,s*(radio+.037),3.761,3.838,Math.PI/2)
    baranda(m,city,p,a,s*(borde-.043),3.419,4.522,Math.PI/2)
    // Muretes de contención y jardineras de la segunda escalera.
    for(let i=0;i<3;i++){
      const v=-.758-1.518*i,u=s*2.293,y=mix(terraza,alto,(i+1)/3)+.344
      city.solid(...p(u,v),1.484,1.528,a,1.36)
      m.box(u,y-1.018,v,1.486,2.036,1.519,muro,M.stone,false)
      m.box(u,y,v,1.534,.123,1.558,losa,M.ashlar)
      m.floor(u,y+.066,v,1.271,1.314,0x684433,M.dirt)
      for(let k=0;k<3;k++){
        const ang=k*2.094+.446*i
        macizoFlor(m,u+.379*Math.cos(ang),y+.081,v+.364*Math.sin(ang),
          .419+rng()*.13,k===0?0xd33e5d:0xfdf2d9,rng)
      }
    }
    const u=s*(radio+.974)
    m.box(u,alto-.214,-5.7725,1.948,.413,2.437,losa,M.ashlar)
    m.floor(u,alto,-5.7725,1.948,2.437,0xdbcab7,M.tile)
    city.addStep(...p(u,-5.7725),1.948,2.437,a,alto)
    if(s>0)farola(m,city,p,2.412,-5.087,alto)
  }
  veladores(m,city,p,a)
  const local=city.frontage.find(t=>t.title==='Mirador de La Alcazaba' && distance(t.wall,p(6,7))<2)
  if(local){
    local.arrival={access:p(3.579,7.621),face:local.face,pitch:-.144,carAccess:[-538.4,28.56]}
    connectStreet(city,local.arrival,p(3.489,10.529))
  }
}

export function* escalerasAlmedina(world){
  const {city}=world
  if(!city.land.ascent)return
  const descanso=[-544.65,18.88],clarin=[-637.59,48.54]
  const tramo=(p,nombre)=>city.net.grid.cell(...p).find(e=>e.road.hw==='steps' &&
    e.road.name===nombre && (distance(e.a,p)<.21 || distance(e.b,p)<.21))
  if(tramo(descanso,'Calle Descanso')){
    escalera(world,descanso,-.308,radio,5.711,[
      [-5.823,pie,10],[-1.818,terraza,0],[0,terraza,14],[4.554,alto,0],[6.991,alto]
    ],plazuela)
    yield
  }
  const eje=tramo(clarin,'Calle Clarín')
  if(eje){
    const tramos=[]
    for(let i=0;i<4;i++){
      const t=4.98+4.429*i,b=15.893+1.577*i
      tramos.push([t,b,10],[t+3.334,b+1.577,0])
    }
    escalera(world,clarin,heading(eje.a,eje.b),.891,1.137,tramos)
    yield
  }
}
