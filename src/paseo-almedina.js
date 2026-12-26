import { M, tint } from './mesh.js'
import { offset, pose, random } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { macizoFlor } from './jardineria-alcazaba.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

function brote(m,x,y,z,r,azar){
  const c=tint(0x648738,.821+.345*azar())
  m.ellipsoid(x,y,z,.807*r,.52*r,.891*r,c,M.grass,7,4)
  for(const s of [-1,1]){
    const p=(u,v)=>[x+u*r,y+v*r,z+s*u*r*.735]
    m.quad(p(-1,-.82),p(1,-.82),p(1,.96),p(-1,.96),0xb3d586,M.tree,[.168,.112,.871,.823],[s*.52,.663,.536])
  }
  for(let i=0;i<5;i++){
    const a=2.4*i,d=.671*r,u=x+d*Math.cos(a),v=z+d*Math.sin(a)
    m.ellipsoid(u,y-r*(azar()-.376),v,.046,.039,.045,i%2?0xffffed:0xffe6ae,M.plaster,4,2)
  }
}

function jazmines(world){
  const {city}=world,m=new LandmarkMesh(),a=-.183,origen=[-542.116,42.176]
  const p=(u,v)=>offset(origen,u,v,a),azar=random(1884),hierro=0x46523d,roble=0x72583c
  const y=city.land.base(...origen)
  m.at(pose(origen[0],y,origen[1],a),()=>{
    const x=2.597
    // Jardinera corrida bajo la parra, en el retranqueo de la casa que
    // hace esquina con Espejo. Los puntales caen dentro de la jardinera.
    city.solid(...p(x,.52),.846,7.749,a,1.076)
    m.box(x,-.282,.52,.846,1.769,7.748,0xe9d5b9,M.ashlar)
    m.box(x,.632,.52,.891,.123,7.823,0xffedce,M.marble)
    m.floor(x,.696,.52,.655,7.623,0x76513a,M.dirt)
    for(let i=0;i<11;i++)macizoFlor(m,x,.682,-2.974+.684*i,.417,i%2?0xe4514b:0xfff5dd,azar)
    for(let i=0;i<4;i++){
      const v=-2.389+i*1.942
      m.post(x,.662,v,4.114,.042,hierro,M.metal,6)
      const rama=t=>[x-.366*t+.08*Math.cos(t*14),.712+t*4.226,v+.214*Math.cos(t*8)]
      for(let j=0;j<7;j++){
        m.tube(rama(j/7),rama((j+1)/7),.056,.048,roble,M.bark,5,false)
        if(j>1)brote(m,...rama(j/7),.38+azar()*.266,azar)
      }
      if(i===3)continue
      // La reja se ancla al hastial de enfrente. Deja más de cuatro
      // metros de gálibo sobre el eje, incluso con las ramas colgantes.
      const linea=t=>[x-5.327*t,4.812+.36*t-.347*Math.sin(Math.PI*t),v]
      m.tube(linea(0),linea(1),.027,.023,hierro,M.metal,5)
      for(let j=0;j<9;j++){
        m.tube(linea(j/9),linea((j+1)/9),.054,.043,roble,M.bark,6,false)
        const [u,h,z]=linea((j+.5)/9)
        brote(m,u,h+.164,z+.27*(azar()-.5),.568+azar()*.214,azar)
        if(j%2)brote(m,u+.16,h+.254,z+.513,.493,azar)
      }
    }
    for(const u of [-2.476,2.52])m.box(u,4.99,-.459,.059,.069,4.026,hierro,M.metal)
    for(const s of [-1,1])for(let i=0;i<10;i++){
      const u=s*2.52,z=-3.645+.79*i
      brote(m,u,(s>0?4.941:5.173)+.197*Math.sin(i),z,.778,azar)
    }
  })
  world.attachLandmark(...origen,m,9,192,.148)
}

function palmeras(city){
  // Conservar un solo tronco por alcorque en los tres índices de la
  // ciudad. El de Baraka queda junto a la medianera, fuera del portal.
  for(const [x,z,height,destino] of [
    [-528,9.95,10.919,[-522.47,9.917]],[-540.36,24.92,12.827],
    [-545.41,1.44,11.413],[-526.88,.21,10.243],[-561.92,2.86,9.651]
  ]){
    const arbol=city.features.cell(x,z).find(o=>o.type==='tree' && Math.hypot(o.x-x,o.z-z)<.245)
    if(!arbol)continue
    arbol.type='palm'
    arbol.height=height
    if(!destino || city.collision(...destino,.394))continue
    const caja=()=>({x0:arbol.x,z0:arbol.z,x1:arbol.x,z1:arbol.z})
    city.features.remove(arbol,caja())
    city.obstacles.remove(arbol,caja(),arbol.radius+4)
    arbol.x=destino[0]
    arbol.z=destino[1]
    city.features.insert(arbol,caja())
    city.obstacles.insert(arbol,caja(),arbol.radius+4)
  }
  for(const [x,z,h] of [[-555.87,-2.763,5.28],[-543.716,-5.431,5.81],
    [-532.146,-4.271,6.371],[-507.75,-5.132,5.946],[-514.5,-7.307,4.382]]){
    if(!city.collision(x,z,.556) && !city.net.surface(x,z,.743))city.prop('tree',x,z,0,.194,h)
  }
}

export function* paseoAlmedina(world){
  const {city}=world
  if(!city.land.ascent)return
  palmeras(city)
  jazmines(world)
  yield
  function visita(key,nombre,access,face,pitch,hour,carAccess){
    const v={key,description:'Almedina · '+nombre,access,face,pitch,hour,carAccess}
    connectStreet(city,v)
    vistaBarrio(city,'Casco histórico',v)
  }
  visita('Descanso','Escaleras del mirador',[-542.52,25.374],[-548.668,1.374],-.308,14.231,[-544.33,30.21])
  visita('Jazmines','Calle Descanso',[-539.38,65.48],[-546.76,13.43],-.112,14.318,[-538.76,65.48])
  visita('Clarin','Escalera de la calle Clarín',[-637.68,46.6],[-636.09,22.28],-.228,13.285,[-637.59,48.54])
  visita('Baraka','Almanzor y la tetería',[-531.42,.545],[-527.314,11.37],-.183,16.371,[-531.19,4.75])
}
