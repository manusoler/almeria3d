import { M, UP, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { libre } from './levante-arquitectura.js'
import { paving, settleGarden, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'
import { senda } from './plazas.js'
import { letters } from './lettering.js'

const mar=0x128299,turquesa=0x26afbd,azul=0x275378,rojo=0xcf493a,ambar=0xe6a43d
const madera=0x896043,lona=0x98b391,metal=0x52727d

// Recintos redondeados de césped artificial con el canto de ladrillo
// siguiendo el terreno, incluso junto al talud de la calle Cabo Verde.
function pradera(site,x,z,w,d,r,tono){
  const {m,on}=site
  const borde=[],exterior=[]
  for(let i=0;i<4;i++){
    const u=x+(i===0||i===3?1:-1)*(w/2-r),v=z+(i<2?1:-1)*(d/2-r)
    for(let j=0;j<=6;j++){
      const a=TAU*(i+j/6)/4,c=Math.cos(a),s=Math.sin(a)
      borde.push([u+r*c,v+r*s])
      exterior.push([u+(r+.184)*c,v+(r+.184)*s])
    }
  }
  paving(site,borde,tono,M.turf,-.042,3.52,[],1.823)
  surface(site,borde,-.041)
  for(let j=0;j<borde.length;j++){
    const k=(j+1)%borde.length
    const p=(ring,i)=>on(...ring[i],-.032)
    m.quad(p(borde,j),p(borde,k),p(exterior,k),p(exterior,j),0xc47e5d,M.brick,[0,0,.973,.35],UP)
  }
}

function rampa({m,h,rect},u,v){
  const p=(t,s,y=0)=>{
    const x=u+s*.479-.642*t*t,z=v+4.452*t
    const altura=h(x,z)+.146+1.419*(1-t*t*(3-2*t))
    return [x,altura+y,z]
  }
  for(let i=0;i<15;i++){
    const a=i/15,b=(i+1)/15
    m.quad(p(a,-1),p(b,-1),p(b,1),p(a,1),0xd3dad2,M.metal)
    for(const s of [-1,1]){
      const ant=p(a,s,.226),sig=p(b,s,.226)
      m.quad(p(a,s,-.089),p(b,s,-.089),sig,ant,rojo,M.plaster)
      m.tube(ant,sig,.058,.057,rojo,M.metal,6,false)
    }
  }
  for(const s of [-1,1])for(const t of [.438,.883]){
    const [x,y,z]=p(t,s*.734)
    m.post(x,h(x,z)-.112,z,y-h(x,z)+.104,.057,metal,M.metal,7)
  }
  rect(u-.24,v+2.203,1.109,4.522,1.67,.143)
}

function cubierta({m,h,rect,soffit},x,z){
  const base=h(x,z),y=base+4.482
  for(const i of [-1,1])for(const j of [-1,1]){
    const u=x+i*2.445,v=z+j*3.188,g=h(u,v)
    m.box(u,(g+y)/2-.157,v,.166,y-g+.296,.174,madera,M.iroko)
    m.box(u,g+.147,v,.221,.473,.226,metal,M.metal)
    rect(u,v,.219,.226,4.505)
    m.tube([u,y-.66,v],[u-i*.566,y-.036,v],.082,.084,madera,M.iroko,4)
    if(i>0)m.box(x,y-.069,v,5.484,.149,.209,madera,M.iroko)
  }
  const p=(i,j)=>[x+i*2.764,y+(1-i*i)*.884+.056*(1-j*j),z+j*3.454]
  for(let i=0;i<10;i++){
    const u=i*.2-1,w=u+.2
    for(let j=0;j<7;j++){
      const a=j*2/7-1,b=a+2/7
      m.quad(p(u,a),p(u,b),p(w,b),p(w,a),tint(lona,.883+(j%3)*.07),M.cloth)
    }
    for(const j of [-1,0,1])m.tube(p(u,j),p(w,j),.041,.039,0xd4ded0,M.metal,6,false)
  }
  soffit(x,z,5.533,6.914,y-.143)
}

function juego(site,x,z){
  const {m,h,rect}=site
  const piso=h(x,z)+1.548
  for(const s of [-1,1]){
    const u=x+s*2.754
    cubierta(site,u,z+.81)
    m.box(u,piso-.086,z,2.027,.179,2.032,azul,M.metal)
    rect(u,z,2.079,2.085,3.034)
    for(const lado of [-1,1])for(const extremo of [-1,1]){
      const v=z+extremo*.937,px=u+lado*.933
      m.post(px,h(px,v)-.146,v,piso-h(px,v)+1.544,.073,mar,M.metal,7)
      m.ellipsoid(px,piso+1.414,v,.121,.121,.121,ambar,M.plaster,8,4)
    }
    for(const t of [-1,1]){
      const v=z+t*.939
      for(const k of [-1,1]){
        m.box(u+k*.727,piso+.461,v,.382,.896,.074,s<0?rojo:turquesa,M.plaster)
        m.tube([u+k*.707,piso+.913,v],[u+k*.707,piso+1.371,v],.043,.043,azul,M.metal,6)
      }
    }
    for(let j=-4;j<=4;j++)m.post(u+s*.917,piso,z+j*.207,1.014,.028,mar,M.metal,6)
    m.box(u+s*.917,piso+1.073,z,.09,.121,1.937,azul,M.metal)
    for(let j=0;j<8;j++){
      const a=j/8,v=z-2.839+1.929*a
      m.box(u,piso-1.42+1.487*a,v,1.057,.116,.277,j%2?turquesa:azul,M.metal)
    }
    rect(u,z-1.942,1.195,2.103,1.591)
    for(const k of [-1,1]){
      const a=u+k*.493
      m.tube([a,piso-.681,z-2.921],[a,piso+.941,z-.877],.052,.052,ambar,M.metal,7)
    }
    if(s<0)rampa(site,u,z+.947)
    else{
      // Muro de trepa con presas desplazadas y dos asideros en la coronación.
      const p=(t,l)=>[u+l*.769,piso+(1-t)*(h(u,z+3.782)-piso-.084),z+3.782-2.793*t]
      m.quad(p(0,-1),p(0,1),p(1,1),p(1,-1),0x3576a4,M.plaster)
      for(let j=0;j<6;j++)for(const k of [-1,1]){
        const [px,y,v]=p(.086+j*.145,k*.49+.149*Math.cos(j*2.912))
        m.ellipsoid(px,y+.048,v,.139,.076,.087,[ambar,rojo,turquesa][(j+k+1)%3],M.plaster,6,3)
      }
      rect(u,z+2.387,1.571,2.849,1.569)
    }
  }
  // El tubo enlaza las dos torres por debajo de las pérgolas gemelas.
  m.tube([x-1.749,piso+.745,z],[x+1.749,piso+.745,z],.809,.809,turquesa,M.plaster,16,false)
  for(let j=-2;j<=2;j++){
    const u=x+j*.807
    m.tube([u-.049,piso+.745,z],[u+.049,piso+.745,z],.843,.843,j%2?mar:ambar,M.metal,16,false)
  }
  rect(x,z,3.557,1.659,3.169)
}

function equilibrio({m,at,prop},x,z,grande){
  at(x,z,-.361,()=>{
    m.post(0,-.213,0,.425,.196,metal,M.metal,9)
    m.at(pose(0,.334,0,.054,.028,grande?-.171:.085),()=>{
      const n=28
      const punto=(j,r,y)=>{
        const a=TAU*j/n,l=grande?1-.206*Math.cos(3*a):1
        return [r*l*Math.cos(a)*(grande?1.279:.789),y,r*l*Math.sin(a)*.734]
      }
      for(let j=0;j<n;j++){
        const p=(i,r)=>punto(i,r,.04+r*r*(grande?.049:.262))
        m.quad(p(j,1),p(j+1,1),punto(j+1,.631,-.117),punto(j,.631,-.117),0x6c736b,M.metal)
        m.tri(p(0,0),p(j+1,.25),p(j,.25),0x959b91,M.metal)
        for(const r of [.5,.75,1])m.quad(p(j,r),p(j,r-.25),p(j+1,r-.25),p(j+1,r),0x959b91,M.metal)
      }
    })
  })
  prop(x,z,grande?1.152:.782,.617)
}

function pasaje(site,paso){
  const {m,at,soffit,h}=site
  const camino=paso.map(([x,z])=>[x-2056,z+1688])
  senda(site,camino,1.673,0xd9ba91,M.paving,.011,0xb3744a)
  // La placa cuelga entre las dos fachadas. El suelo queda libre.
  const a=-.38973,[u,v]=offset(camino[0],0,-4.225,a)
  at(u,v,a,()=>{
    m.box(0,3.019,0,2.273,.106,.144,metal,M.metal)
    m.box(0,2.781,0,1.969,.644,.122,azul,M.metal)
    m.box(0,2.446,0,2.044,.076,.143,ambar,M.metal)
    letters(m,'PARQUE DE LAS',[0,2.902,.074],[1,0],1.807,.241,0xfffcf4)
    letters(m,'TORMENTAS',[0,2.626,.074],[1,0],1.546,.293,0xffdf84)
  })
  soffit(u,v,2.112,.144,h(u,v)+2.408,a)
}

function parque(site){
  const {city,tree,p,patch}=site
  pradera(site,0,0,12.524,12.96,2.122,0x68a541)
  juego(site,0,-1.382)
  pradera(site,-22.1,7.2,6.459,6.217,1.419,0x75b44f)
  equilibrio(site,-22.264,7.483,true)
  pradera(site,-27.3,-2.4,8.269,6.722,1.527,0x7eb74f)
  equilibrio(site,-27.316,-2.271,false)
  if(!city.survey){
    patch(-12.932,.506,13.119,2.541,0xd9ba91,M.paving)
    patch(-18.194,-.804,2.479,16.524,0xd9ba91,M.paving)
    for(const [x,z] of [[-13.277,3.893],[-22.307,-4.841],[-30.615,6.954],[-6.484,7.321],[8.167,5.476]]){
      tree(x,z,'tree',6.159)
    }
  }
  for(const [x,z,yaw] of [[-8.166,2.396,Math.PI/2],[8.261,.968,-Math.PI/2],[-21.752,10.94,0],[-27.471,-6.049,Math.PI]]){
    if(!city.net.surface(...p(x,z),1.189))tree(x,z,'bench',.94,yaw)
  }
  for(const [x,z] of [[-11.915,-2.846],[-16.839,2.037],[7.876,-3.427]]){
    const o=tree(x,z,'tree',5.762)
    if(o)o.copa='jacaranda'
  }
}

export function villablanca(world){
  const {city}=world,first=city.streetProps.length,a=-.232
  const [x,z]=offset([2014,-1685],23.4,-5.8,a)
  if(!libre(city,x,z,12.524,12.96,a))return
  const {p}=forecourt(world,[x,z,a],parque,36,219)
  settleGarden(city,first)
  const vista={key:'Villablanca',description:'Villablanca · Parque de las Tormentas',
    access:p(-4.992,10.572),face:p(-.869,-.86),pitch:-.051,hour:15.812}
  if(!city.survey){
    // El pasaje de la manzana del sur tiene 2,16 m de ancho. El jardín
    // continúa al otro lado de las casas, entre los juegos y los bancos.
    const entrada=[2079.624,-1673.267]
    const paso=[[2077.914,-1677.43],[2069.366,-1698.243],[2057.01,-1695.2],[2039.55,-1686.37]]
    connectStreet(city,vista,entrada,...paso)
    vista.carAccess=[2074.92,-1671.31]
    forecourt(world,[2056,-1688,0],site=>pasaje(site,[...paso,vista.access]),29,213)
  }
  vistaBarrio(city,'La Loma',vista)
}
