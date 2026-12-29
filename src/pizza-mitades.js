import { letters } from './lettering.js'
import { mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'

const carton=0xc99157,papel=0xf6e5c7,rojo=0xbf211e,masa=0xe39645
const llegada=1.86,cierre=.747,entrega=1.61
const nombres=['de huerta','de pepperoni']

function base(){
  const m=new Mesh()
  m.box(0,.004,0,.444,.008,.444,papel)
  for(const s of [-1,1]){
    m.box(.219*s,.032,0,.007,.063,.444,carton)
    m.box(0,.032,.219*s,.433,.063,.007,carton)
    m.box(0,.034,.223*s,.431,.027,.003,rojo)
  }
  m.post(0,.009,0,.023,.196,masa,M.plaster,36,.201)
  m.post(0,.031,0,.004,.185,0xcd3722,M.plaster,36)
  m.post(0,.035,0,.002,.177,0xffd164,M.plaster,36)
  for(let i=0;i<32;i++){
    const a=TAU*i/32
    m.at(pose(Math.cos(a)*.191,.032,Math.sin(a)*.191,a),()=>{
      m.ellipsoid(0,0,0,.013,.011,.029,tint(masa,.79+.041*(i%7)),M.plaster,8,4)
    })
    const d=.16*Math.sqrt(i/32),b=a*13
    m.ellipsoid(Math.cos(b)*d,.037,Math.sin(b)*d,.023,.002,.015,i%4?0xffe6a1:0xdd8632,M.plaster,6,3)
  }
  return m
}

function tapa(){
  const m=new Mesh()
  m.box(0,0,.222,.453,.005,.451,papel)
  m.box(0,-.013,.448,.453,.029,.005,rojo)
  for(const s of [-1,1]){
    m.box(s*.225,-.013,.221,.004,.029,.449,rojo)
    m.box(0,.0036,.222+s*.139,.421,.002,.013,rojo)
  }
  letters(m,'PIZZA LÓPEZ',null,null,.369,.073,rojo,(u,v)=>[u,.004,.205-v])
  letters(m,'ALMERÍA',null,null,.232,.038,rojo,(u,v)=>[u,.004,.288-v])
  return m
}

// Con la caja cerrada basta la misma tapa que en el mostrador y un
// fondo opaco. La tapa se dibuja desde la bisagra, junto a la calle.
export function cajaParaLlevar(renderer){
  const m=tapa()
  m.box(0,-.038,.222,.442,.065,.442,carton)
  m.box(0,-.041,-.001,.438,.026,.004,rojo)
  return renderer.upload(m)
}

// Las muñecas y la caja comparten el eje del pecho al girar y caminar.
// Las palmas miran hacia arriba, con los pulgares al borde del cartón.
export const manosPizza=[-1,1].map(s=>({
  weight:1,pos:[s*.188,.144,-.318],pole:[s*.65,-1,.49],shape:'open',
  up:[-.146*s,0,-1],across:[0,-s,0]
}))

// Una sola malla por sabor. Girarla media vuelta cubre el otro lado.
function ingredientes(huerta){
  const m=new Mesh()
  for(let i=0;i<7;i++){
    const x=-[.039,.051,.041,.039,.096,.134,.101][i]
    const z=[-.133,-.053,.042,.127,.089,.009,-.092][i]
    if(!huerta){
      m.post(x,.039,z,.005,.033,0x9b2b18,M.plaster,12)
      m.post(x,.044,z,.001,.029,0xd64424,M.plaster,12)
      for(let j=0;j<3;j++)
        m.post(x+.016*Math.sin(i+2*j),.045,z+.017*Math.cos(i+2*j),.001,.004,0xffaf69,M.plaster,5)
    }else{
      m.at(pose(x,.041,z,i*2.39),()=>{
        m.post(0,0,0,.004,.03,0x437830,M.plaster,11)
        m.post(0,.004,0,.001,.024,0xc0d764,M.plaster,11)
        m.box(-.008,.009,-.012,.059,.006,.012,0xdd3723)
        m.box(.018,.009,.012,.014,.005,.038,0xffecb2)
        m.ellipsoid(.018,.009,.022,.021,.005,.012,0xbb8357,M.plaster,8,4)
      })
    }
  }
  return m
}

export function cajasPizza(r){
  const marco=pose(r.x,r.y,r.z,r.yaw)
  const bandeja=e=>{
    if(e?.segunda==null)return
    const retirar=smooth(cierre,entrega,e.recogida)
    const v=mix(-1.986,-.498,smooth(0,llegada,e.t))+.881*retirar
    return mul(marco,pose(0,1.072+.044*retirar,v))
  }
  const sabor=i=>(t,e)=>{
    const b=bandeja(e)
    if(!b)return []
    const poses=[]
    if(e.primera===i)poses.push(b)
    if(e.segunda===i)poses.push(mul(b,pose(0,0,0,Math.PI)))
    return poses
  }
  r.mobiles=[
    {mesh:base(),motion:(t,e)=>bandeja(e)},
    {mesh:tapa(),motion(t,e){
      const b=bandeja(e)
      if(!b)return
      const giro=mix(-1.746,0,smooth(0,cierre,e.recogida))
      return mul(b,pose(0,.068,-.221,0,giro))
    }},
    {mesh:ingredientes(true),copies:sabor(0)},
    {mesh:ingredientes(false),copies:sabor(1)}
  ]
}

const inicio=()=>({primera:null,segunda:null,t:0,recogida:-1,detalle:false})
const sabor=x=>x<0?0:1

export const pedidoPizza={
  start:inicio,
  action(e,x,z){
    if(Math.abs(x)>1.758 || z>1.417)return null
    if(e.segunda==null)return (e.primera==null?'Primera mitad ':'Segunda mitad ')+nombres[sabor(x)]
    if(e.recogida>=0)return 'Recogiendo la pizza'
    return e.t<llegada?'Ver el pedido':'Recoger la pizza'
  },
  operate(e,sim){
    if(e.segunda!=null){
      if(e.t>=llegada && e.recogida<0)e.recogida=0
      e.detalle=true
      return e.recogida>=0?'¡Que aproveche!':'Ya sale tu pizza'
    }
    const i=sabor(this.local(sim.walker.x,sim.walker.z)[0])
    if(e.primera==null){
      e.primera=i
      return 'Media '+nombres[i]+' · Cambia de lado para combinar o repite el sabor'
    }
    e.segunda=i
    e.detalle=true
    return i===e.primera?'Pizza '+nombres[i]:'Media de huerta y media de pepperoni'
  },
  advanceMotion(e,dt){
    if(e.segunda==null)return
    e.t=Math.min(llegada,e.t+dt)
    if(e.recogida>=0){
      e.recogida+=dt
      if(e.recogida>=entrega)Object.assign(e,inicio())
    }
  },
  detailView(hour,aspect){
    const c=(x,y,z)=>{
      const [a,b]=this.point(x,z)
      return [a,this.y+y,b]
    }
    return {eye:c(.093,1.733,.208),target:c(0,1.169,-.622),hour,inside:true,hideActor:true,
      yaw:this.yaw-.112,fov:Math.min(1.233,.93/Math.min(1,aspect))}
  }
}
