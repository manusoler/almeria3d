import { aMuelle, muelle } from './amarres-club.js'
import { pistaPadel, swimLanes } from './club.js'
import { forecourtSteps } from './forecourt.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { court } from './molinos-deporte.js'
import { sheet } from './precinct.js'
import { ventana } from './ventanas.js'

const giro=Math.PI*.5,cal=0xfaf5e8,azul=0x1e4f74,turquesa=0x319baa,plata=0xabc4ca
const teja=0xbd6b52,verde=0x285e55,cielo=0x6491a5

function pista(m,b,city,detalle){
  const f=frente(contorno(b),0)
  const y=city.land.base(b.cx,b.cz)
  m.at(pose(b.cx,y,b.cz,f.yaw-giro),()=>{
    m.box(0,-.162,0,10.302,.342,20.37,cal,M.paving)
    if(detalle)pistaPadel(m,0x3074a6)
    else{
      m.floor(0,.067,0,10.19,20.174,0x3074a6,M.plaster)
      for(const s of [-1,1]){
        m.box(0,3.027,10*s,10.178,.122,.106,verde,M.metal)
        m.box(5.06*s,3.027,0,.108,.122,20.102,verde,M.metal)
        for(const t of [-1,1])m.box(5.06*s,1.98,10*t,.119,4,.119,verde,M.metal)
      }
    }
  })
  return true
}

function vestuarios(m,b,city,detalle){
  return volumen(m,b,city,cal,({w,wall})=>{
    wall()
    if(w<2.2)return
    const n=Math.floor(w/1.94)
    for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5)
      ventana(m,x,2.211,.045,w/n-.325,1.074,cal,cielo,detalle)
    }
    m.box(0,.353,.096,w,.683,.209,azul,M.marble)
    m.box(0,3.106,.151,w+.09,.226,.388,cal,M.plaster)
  },3.37,cal)
}

function cierre(m,w,d,s){
  for(const t of [-1,1]){
    const x=t*w
    m.box(x,d*.5,s,.087,d,.116,verde,M.metal)
  }
  m.box(0,d-.027,s,w*2,.087,.089,verde,M.metal)
  m.box(0,d*.5,s,w*2,d,.046,verde,M.rail)
}

function tenis({m,rect,at,city}){
  const x=70.6,z=-42.69,w=17.1,d=8.859
  at(x,z,giro,()=>{
    m.box(0,-.208,0,2*d,.59,w*2,0xa65d49,M.plaster)
    m.at(pose(0,.096,0,0),()=>court(m,teja))
    for(const s of [-1,1]){
      cierre(m,d,3.71,s*w)
      m.at(pose(s*d,0,0,giro),()=>{
        for(const t of [-1,1])m.at(pose(t*9.101,0,0,0),()=>cierre(m,7.976,2.636,0))
      })
      for(const t of [-1,1]){
        m.post(s*d,0,t*12.16,7.433,.1,plata,M.metal)
        m.box(s*d,7.093,t*12.16,.258,.671,1.132,azul,M.metal)
        m.box(s*(d-.164),7.093,t*12.16,.124,.533,.989,cal,M.lamp)
      }
    }
  })
  rect(x,z,.087,12.746,1.134)
  for(const s of [-1,1]){
    rect(x+w*s,z,.13,d*2,3.71)
    for(const t of [-1,1])rect(x+9.101*t,z+d*s,15.95,.104,2.74)
  }
  marcar(city,'tennis',x,z,5.485,11.885,giro,{clay:true})
}

function marcar(city,kind,u,v,w,d,a,extra){
  const [x,z]=aMuelle(u,v)
  city.courts.push({kind,x,z,w,d,yaw:muelle[2]+a,s:1,...extra})
}

function gimnasio({m,rect,at}){
  const x=30.524,z=-10.743
  at(x,z,0,()=>{
    m.box(0,2.079,0,27.28,4.582,10.893,cal,M.plaster)
    for(const [u,v,a,w] of [[0,5.447,0,27.28],[0,-5.447,Math.PI,27.28],[13.64,0,-giro,10.893],[-13.64,0,giro,10.893]]){
      m.at(pose(u,0,v,a),()=>{
        const n=Math.round(w/3.963)
        for(let i=0;i<n;i++)ventana(m,((i+.5)/n-.5)*w,1.813,.083,w/n-.343,3.214,plata,cielo,true,3)
        m.box(0,3.83,.285,w+.558,.715,.638,azul,M.metal)
      })
    }
    letters(m,'GIMNASIO',[0,3.823,6.061],[1,0],6.34,.529,cal)
    letters(m,'CLUB DE MAR',[0,3.823,-6.061],[-1,0],8.163,.495,cal)
    for(let i=-1;i<=1;i++)m.box(8.7*i,4.441,0,8.398,.117,9.326,plata,M.photovoltaic)
  })
  rect(x,z,27.28,10.893,4.37)
}

function piscina({m,rect,at,prop,city}){
  // La lámina de agua y las seis calles ocupan 25 por 13 metros.
  const x=71.651,v=-12.968
  at(x,v,giro,()=>{
    m.box(0,-.21,0,25.86,.531,13.859,cal,M.porcelain)
    swimLanes(m,13,6)
  })
  marcar(city,'pool',x,v,12.5,6.5,giro)
  rect(x,v,13.82,26.578,.831)
  at(57.113,-.319,0,()=>{
    m.post(0,0,0,.462,2.523,cal,M.porcelain,32)
    m.post(0,.461,0,.038,2.301,0x70c7d7,M.pool,32)
  })
  prop(57.113,-.319,2.51,.493)
  for(const z of [-19.724,-13.277,-6.88]){
    const x=58.717
    at(x,z,0,()=>{
      m.post(0,0,0,2.377,.046,cal,M.metal)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,b=a+Math.PI/6
        m.tri([1.98*Math.sin(a),1.904,1.98*Math.cos(a)],[1.98*Math.sin(b),1.904,1.98*Math.cos(b)],
          [0,2.4,0],j%2?cal:turquesa,M.cloth)
      }
      for(const s of [-1,1]){
        m.box(1.02*s,.263,0,.69,.156,2.044,cal,M.plaster)
        m.box(1.02*s,.369,0,.637,.059,1.961,turquesa,M.cloth)
        for(const t of [-1,1])m.box(1.02*s,.102,t*.794,.637,.197,.09,plata,M.metal)
      }
    })
    prop(x,z,.083,2.431)
    for(const s of [-1,1])rect(x+1.02*s,z,.71,2.048,.428)
  }
}

function* patio(site){
  site.patch(30.488,-25.855,34.4,49.21,0xd19378,M.tile)
  site.patch(67.993,-14.049,37.33,37.01,0xe9e1d2,M.porcelain)
  yield
  tenis(site)
  gimnasio(site)
  yield
  piscina(site)
  for(const z of [-43.67,-30.449,-17.968,-3.246])site.tree(11.727,z,'palm',8.4)
}

export function* patioClub(world){
  const {city}=world,manzana=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.31)
  const campos=[manzana(287.9,934.7),manzana(302.8,941.5)]
  const casas=[manzana(293.5,919.2),manzana(310.8,927.1)]
  if([...campos,...casas].some(b=>!b || b.modelo || b.modelled) ||
    campos.some(b=>contorno(b).length!==4))return
  const vidrio=new LandmarkMesh()
  for(const b of campos){
    b.modelo=pista
    b.height=4.106
    const yaw=frente(contorno(b),0).yaw-giro
    vidrio.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,yaw),()=>{
      for(const s of [-1,1]){
        sheet(vidrio,0,.041,s*10.023,10.211,3.027,0xabcdd1,M.balustrade)
        for(const t of [-1,1]){
          const x=t*5.068
          vidrio.quad([x,0,6*s],[x,0,10*s],[x,3.054,10*s],[x,3.054,6*s],0x8bbeca,M.balustrade)
        }
      }
    })
    city.courts.push({kind:'padel',x:b.cx,z:b.cz,s:1,yaw,w:5,d:10})
  }
  for(const b of casas){
    b.height=3.37
    b.modelo=vestuarios
  }
  const [x,z]=aMuelle(30.3,-29.47)
  world.attachLandmark(x,z,vidrio,21,169,.085,false,true)
  yield* forecourtSteps(world,muelle,patio,104,436)
  return true
}
