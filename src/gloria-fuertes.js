import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { nozzle } from './familias.js'
import { gloriaCourse } from './circuito-canino.js'
import { dogPark } from './pista-canina.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { arboles, cartel, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'
import { gloria } from './plazas-plan.js'

const barrio='Nueva Andalucía',ocre=0xc47a53,crema=0xeed8b2,azul=0x218b97

function estanque(site,x,z){
  const {m,p,h,y,rect,tree}=site
  const w=21.585,d=4.021,a=.134
  const pt=(u,v)=>offset([x,z],u,v,a)
  // El eje de la lámina de agua y sus dos paseos es oblicuo respecto a
  // la calle. El vaso es horizontal, la acera conserva la pendiente.
  const borde=rueda(0,0,1,32).map(([u,v])=>pt(u*4.144+(u<0?-1:1)*9.87,v*4.782))
  solado(site,borde,crema,M.paving,.044)
  ribbon(site,borde,.196,ocre,M.tile,.057,true)
  rect(x,z,w+.29,d+.29,.677,a)
  const altura=h(x,z)+.536
  m.at(pose(x,altura,z,a),()=>{
    m.box(0,-.483,0,w,.924,d,0xcb9b77,M.ashlar)
    m.floor(0,0,0,w-.178,d-.211,0x68c8d4,M.water,[0,0,4,.86])
    for(const s of [-1,1]){
      for(let i=0;i<24;i++){
        const u=(i-11.5)*w/24
        m.box(u,.016,s*d*.5,w/24,.239,.36,i%2?0xe2c2a4:0xdcb899,M.marble)
        m.box(u,-.162,s*(d*.5+.026),w/24,.107,.166,i%4?azul:0xeee6cc,M.tile)
      }
      m.box(s*w*.5,.014,0,.37,.242,d+.36,0xd4ac89,M.marble)
      m.box(s*(w*.5+.027),-.162,0,.163,.107,d,azul,M.tile)
    }
    for(let i=-6;i<=6;i++){
      const u=i*1.544
      nozzle(m,u,.025,0,1.023+1.092*Math.cos(i*.241),27+i,y+altura)
      for(const s of [-1,1]){
        const q=t=>[u,.021+1.946*t*(1-t),s*(1.744-t*1.327)]
        for(let j=0;j<6;j++)m.tube(q(j/6),q((j+1)/6),.016,.02,0xc0e6f4,M.jet,5,false)
        m.ellipsoid(...q(1),.115,.039,.159,0xc9f2f1,M.jet,6,3)
      }
    }
  })
  const [u,v]=p(x,z)
  ;(site.city.fuentesBarrio??=[]).push({x:u,z:v,index:27})
  for(const s of [-1,1])for(const i of [-7,0,7]){
    const fila=s*5.87
    tree(...pt(i,fila),'bench',.872,s>0?a:a+Math.PI)
    if(i)arboles(site,[[...pt(i+Math.sign(i)*1.8,fila*1.22),8.83]],'palm')
  }
  const acceso=pt(12.683,2.966)
  visita(site,barrio,'GloriaFuertes','Estanque de Gloria Fuertes',acceso,[x,z],-.054,15.791,
    ['parque Gloria Fuertes','fuente de Gloria Fuertes'])
}

function glorieta(site,grande){
  const {tree}=site
  const x=grande?-1.98:-2.617,z=grande?-1.235:-.146,r=grande?17.43:8.946
  const q=(a,t)=>[x+t*Math.cos(a),z+t*Math.sin(a)]
  solado(site,rueda(x,z,r+1.86,64),0xf1dfb6,M.dirt,.032)
  for(const t of [r+1.771,r+.131,r*.551,r*.319])
    ribbon(site,rueda(x,z,t,56),.244,t<r?0xca9562:ocre,M.tile,.051,true)
  const sep=grande?.105:.171
  for(let i=0;i<8;i++){
    const a=TAU*i/8,b=a+TAU/8,mid=(a+b)*.5
    const parte=(k,da)=>a+da+(b-a-2*da)*k/5
    const petalo=[]
    for(let k=0;k<=5;k++)petalo.push(q(parte(k,sep),r-.081))
    for(let k=5;k>=0;k--)petalo.push(q(parte(k,sep*1.448),r*.624))
    isla(site,petalo,i%2?0x739449:0x678639,.066)
    arboles(site,[[...q(mid,r*.82),grande?8.387:5.835]],i%2?'redonda':'jacaranda')
    flores(site,q(mid-.145,r*.692),q(mid+.145,r*.692),i%2?0xeb6166:0xfacc45)
    if(grande){
      for(const s of [-1,1])arboles(site,[[...q(mid+s*.207,r*.865),10.21]],'palm')
      tree(...q(mid,r*.552),'bench',.82,mid-Math.PI/2)
      tree(...q(mid+.226,r*.532),'lamp',5.49)
    }else if(i%2)tree(...q(mid,r*.49),'bench',.82,mid-Math.PI/2)
  }
  const radio=grande?3.274:1.923
  isla(site,rueda(x,z,radio,24),0x799346,.093)
  arboles(site,[[x,z,grande?10.81:7.742]],'extendida')
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    flores(site,q(a,radio*.763),q(a+TAU*.107,radio*.763),j%2?0xe98544:0xe94373)
  }
  visita(site,barrio,'Glorieta','Jardín circular de Gloria Fuertes',
    q(Math.PI/2,r+.831),[x,z],-.063,12.76,['paseo de las palmeras'])
}

function jardines(site,borde){
  const {tree,city}=site
  solado(site,borde,0xe3c494,M.dirt,.008)
  if(city.survey){
    for(const s of [-1,1]){
      for(const [u,v] of [[-33.63,-32.3],[-34.61,-.8],[-34.36,30.49],[30.21,-30.1],[30.014,29.52]])
        if(Math.sign(v)===s)senda(site,[[u,v],[u*.43-1,v*.43]],2.72,crema,M.paving,.029)
      for(const u of [-82,-74,-61,-48,-31,-22,-12,6,18,26,65,73,82])
        arboles(site,[[u,s*(22+site.rng()*4.261),7.51+site.rng()*2.49]],s>0?'extendida':'redonda')
    }
    senda(site,[[-90.921,-8.231],[-67.43,-5.61],[-46.115,-1.757],[-34.61,-.8],[-16,-1.103]],3.133,crema,M.paving,.037)
    senda(site,[[12.43,-1.238],[61.3,-1.5],[89,-1.653]],3.345,crema,M.paving,.038)
    senda(site,[[60.3,-30.9],[61.3,-1.5],[60.8,25.9]],2.816,crema,M.paving,.041)
    for(const z of [-20.611,16.076]){
      const puntos=z<0?[[-32,-32],[-5,-29],[14,-28],[23,-27],[12,-19],[-5,-21],[-19,-16]]:
        [[-32,26],[-18,14],[-9,19],[15,17],[24,27],[-13,31]]
      isla(site,puntos)
    }
    isla(site,[[-82.64,11.02],[-61.06,13.61],[-62.72,24.273],[-83.73,21.553]])
    isla(site,[[-40.907,1.838],[-37.854,4.432],[-37.642,21.252],[-50.205,10.19],[-49.82,5.02]])
    isla(site,[[64.513,2.83],[87.926,2.57],[90.288,21.137],[64.561,23.684]])
    for(const u of [26,33,40,47,54,67,74,81]){
      arboles(site,[[u,5.148,8.36],[u+.819,18.64,7.77]],'redonda')
      tree(u-2.37,3.102,'bench',.841)
      tree(u+1.466,21.41,'lamp',6.163)
    }
    arboles(site,[[-84,-11.796],[-78.69,16.643],[-72.469,17.704],[-65.537,18.624],[-45.886,8.46],
      [-39.508,13.764],[-39.36,-11.21],[-46.65,-19.02],[-30.738,-14.481],[-28.72,12.163],
      [69.15,-15.58],[75.694,-11.136],[81.177,-8.519]],'extendida',8.211)
    flores(site,[64.919,3.887],[84.332,3.273],0xffba2e)
    cartel(site,-24.29,1.276,1.438,'PARQUE','GLORIA FUERTES')
  }else{
    senda(site,[[-38,4.374],[-22.32,2.943],[-10.37,.078],[6.473,-.18],[11.815,3.15]],2.76,crema,M.paving,.023)
    for(const s of [-1,1])for(const u of [-34,-25,-17,12,23,36])
      arboles(site,[[u,s*10.86,6.657+site.rng()*2.258]],s<0?'redonda':'jacaranda')
    cartel(site,-12.843,-4.073,-1.267,'PARQUE','GLORIA FUERTES')
  }
  glorieta(site,city.survey)
  estanque(site,...(city.survey?[-56.781,-4.075]:[-26.704,-2.36]))
}

export function* gloriaFuertes(world){
  const {city}=world,origen=city.survey?gloria.real:gloria.local
  const [u,v,a]=city.survey?[49.416,-15.682,0]:[25.1,-.632,Math.PI*.5]
  const course=gloriaCourse([...offset(origen,u,v,origen[2]),origen[2]+a])
  yield* dogPark(world,course)
  plaza(world,gloria,jardines,city.survey?114:51,361)
  if(city.courses?.includes(course)){
    const {access,origin,start,d}=course
    const puerta={access,face:offset(origin,start[0],d-5,origin[2]),pitch:.119}
    vistaBarrio(city,barrio,{...puerta,key:'Canino',description:course.title,aliases:['perros','mascotas']})
    vistaBarrio(city,barrio,{...puerta,key:'Nube',description:'Circuito con Nube',course,aliases:['Agility','perros']})
  }
  yield
}
