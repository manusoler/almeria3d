import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { distance, offset, pose } from './math.js'

const colores=[0x3e4655,0xc3362c,0x1f292e,0x58857a,0xfff6e2,0xa9a7a4,0x263850]
const negro=0x232323,acero=0x9ca2a4,blanco=0xf9f8ef
const radio=.247,eje=.625,ancho=.643,largo=2*(radio+eje)

function rueda(m,z,detalle){
  const lados=detalle?14:7
  const disco=(h,r,c,mat)=>m.tube([-h,radio,z],[h,radio,z],r,r,c,mat,lados)
  disco(.068,radio,negro,M.rubber)
  disco(.075,.158,acero,M.metal)
  if(detalle){
    disco(.077,.132,0x46484a,M.metal)
    disco(.083,.084,acero,M.chrome)
    disco(.107,.036,negro,M.metal)
  }
}

export function motoAparcada(m,obj,detalle){
  const color=colores[obj.variant],asiento=obj.variant===3?0x77412c:negro
  m.at(pose(0,0,0,0,obj.pendiente,.064),()=>{
    for(const z of [-eje,eje])rueda(m,z,detalle)
    const n=detalle?12:6
    // Chasis de paso bajo y dos carenados independientes. El eje
    // delantero queda a la vista bajo el guardabarros.
    m.box(0,.248,0,.368,.104,.963,negro,M.rubber)
    m.loft([[.223,.116,.193,0,.265],[.407,.225,.383,0,.389],
      [.613,.254,.446,0,.411],[.722,.191,.392,0,.397]],color,M.metal,n)
    m.loft([[.694,.203,.418,0,.412],[.797,.204,.433,0,.416],
      [.84,.153,.373,0,.431],[.848,0,0,0,.431]],asiento,M.leather,n)
    m.loft([[.218,.18,.127,0,-.394],[.598,.226,.103,0,-.507],
      [.945,.234,.145,0,-.43],[1.026,.108,.107,0,-.365]],color,M.metal,n)
    m.ellipsoid(0,.464,-eje,.105,.108,.281,color,M.metal,n,4)
    m.tube([-.329,1.023,-.34],[.329,1.023,-.34],.024,.024,acero,M.chrome,5)
    m.ellipsoid(0,1.038,-.419,.154,.103,.119,color,M.metal,n,4)
    m.box(0,.671,.857,.19,.075,.059,0xa42221,M.metal)
    if(!detalle)return
    m.tube([0,1.046,-.46],[0,1.046,-.541],.091,.081,blanco,M.chrome,10)
    m.box(0,.484,.881,.178,.134,.023,0xffeba9,M.metal)
    m.tube([.175,.346,.339],[.191,.377,.837],.076,.065,0x5b5754,M.chrome,8)
    m.tube([-.109,.227,.211],[-.275,-.016,.246],.024,.024,acero,M.metal,5)
    for(const s of [-1,1]){
      m.tube([s*.096,radio,-eje],[s*.096,.777,-.478],.03,.024,acero,M.chrome,6)
      m.tube([s*.191,.358,.116],[s*.11,radio,eje],.076,.063,negro,M.metal,6)
      m.tube([s*.224,1.023,-.34],[s*.368,1.023,-.323],.039,.037,negro,M.rubber,6)
      m.tube([s*.207,1.031,-.331],[s*.287,1.227,-.354],.012,.013,acero,M.chrome,5)
      m.ellipsoid(s*.287,1.235,-.354,.073,.054,.03,acero,M.chrome,8,4)
    }
    if(obj.variant%2===0){
      m.box(0,.827,.857,.362,.039,.279,acero,M.metal)
      m.loft([[.839,.184,.146,0,.867],[.969,.226,.187,0,.862],
        [1.106,.215,.158,0,.853],[1.148,0,0,0,.853]],negro,M.rubber,10)
      m.box(0,1.024,1.034,.279,.042,.034,0xa22e1f,M.metal)
    }
  })
}

function senal({m,at,prop},u,v){
  prop(u,v,.086,2.742)
  at(u,v,0,()=>{
    m.post(0,0,0,2.364,.046,acero,M.metal,7)
    m.box(0,2.426,0,.632,.728,.068,blanco,M.metal)
    m.box(0,2.426,0,.591,.689,.077,0x165185,M.metal)
    for(const s of [-1,1]){
      letters(m,'P',[0,2.524,s*.047],[s,0],.477,.55,blanco)
      letters(m,'MOTOS',[0,2.204,s*.047],[s,0],.531,.195,blanco)
    }
  })
}

export function aparcarMoto(city,punto,yaw,rng){
  const q=d=>offset(punto,0,d,yaw)
  if([-eje,0,eje].some(d=>city.collision(...q(d),.417) || city.net.surface(...q(d),.348,true)))return
  const obj=city.prop('moto',...punto,yaw,0,1.287,Math.floor(rng()*colores.length))
  const a=city.land.base(...q(-eje)),b=city.land.base(...q(eje))
  obj.y=(a+b)*.5+.019
  obj.pendiente=Math.atan2(a-b,eje*2)
  city.solid(...punto,ancho,largo,yaw,1.172)
}

// Baterías en la acera sur. El borde de la calzada, las ruedas y
// la pintura comparten la rasante, también entre dos losas del terreno.
function reserva(world,nombre,inicio,desde,n,huecos){
  const {city}=world
  const e=city.net.names.get(nombre)?.edges.find(e=>distance(e.a,inicio)<.14)
  if(!e || e.road.foot || e.road.cycle?.[0] || city.parking.has(e.id))return
  const paso=1.317,depth=2.287,fin=desde+paso*n
  if(fin>e.len || desde<(e.from.junction?e.from.radius+2:0))return
  const centro=offset(e.a,-(e.road.width+depth)/2,-(desde+fin)/2,e.yaw)
  const plazas=[{s:-1,start:desde,end:fin,depth,motos:n}]
  city.parking.set(e.id,plazas)
  e.reservas=plazas
  ;(e.walkEdge??=[0,0])[0]=depth+1.071
  forecourt(world,[...centro,e.yaw+Math.PI/2],site=>{
    const {p,patch,rng}=site,medio=paso*n/2
    for(let i=0;i<=n;i++){
      const x=i*paso-medio
      patch(x,0,.069,depth-.106,blanco,M.stripe,.024)
      if(i===n || huecos.includes(i))continue
      const u=x+paso*.5+(rng()-.5)*.117,v=(rng()-.5)*.114
      const punto=p(u,v),yaw=site.a+(rng()-.5)*.258+(rng()<.24?Math.PI:0)
      aparcarMoto(city,punto,yaw,rng)
    }
    patch(0,-depth*.5+.059,medio*2,.089,blanco,M.stripe,.025)
    const x=medio-.616,z=depth*.5+.382
    if(!city.collision(...p(x,z),.4))senal(site,x,z)
  },paso*n*.5+3,119)
}

export function motosCentro(world){
  if(!world.city.survey)return
  reserva(world,'Calle Gerona',[74.39,511.89],14.44,15,[2,6,7,12])
  reserva(world,'Calle Rambla Obispo Orberá',[360.33,79.72],14.27,12,[0,3,7,10])
}
