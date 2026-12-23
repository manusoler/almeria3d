import { ring } from './bicycle.js'
import { axleZ, handle, helm, peg, pivot, rail, skier, tread, walker, wheels } from './ejercicio.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { mul, offset, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const green=0x098071,amber=0xf49524,iron=0x243b42,steel=0xcad4d2,white=0xfff5dc
// Mantener juntas bases y piezas móviles incluso en el nivel Fluido.
const range=110

function foot(m,x,z,h){
  m.post(x,-.097,z,h+.097,.074,green,M.metal,10)
  m.post(x,-.142,z,.187,.178,iron,M.metal,10,.151)
  m.post(x,.042,z,.069,.154,amber,M.metal,10,.082)
  m.post(x,h-.019,z,.043,.075,amber,M.metal,10,.056)
}

function base(m,model){
  const {axis,drop,levers,span}=model
  if(drop){
    for(const s of [-1,1]){
      const x=.469*s
      foot(m,x,0,axis+.023)
      m.tube([s*.282,axis,0],[x,axis,0],.044,.044,steel,M.chrome)
      m.tube([x-.056*s,axis,0],[x+.094*s,axis,0],.109,.091,amber,M.metal,12)
      m.tube([x+.09*s,axis,0],[x+.106*s,axis,0],.046,.044,iron,M.metal)
      if(!levers){
        const edge=[x,rail[1],rail[2]]
        m.tube([x,axis,-.028],edge,.044,.036,green,M.metal)
        m.tube(edge,[0,rail[1],rail[2]],.035,.035,amber,M.metal)
        m.tube([s*.313,rail[1],rail[2]],[s*.121,rail[1],rail[2]],.037,.037,iron,M.rubber)
      }
    }
    m.tube([-.47,.039,0],[.47,.039,0],.033,.033,green,M.metal)
  }else{
    const z=axleZ-.167
    foot(m,0,z,axis+.095)
    if(span)m.tube([-span,axis,z],[span,axis,z],.065,.065,green,M.metal,10)
    for(const x of span?[-span,span]:[0]){
      m.tube([x,axis,z-.069],[x,axis,z+.092],.076,.077,amber,M.metal,10)
      m.tube([x,axis,z+.056],[x,axis,axleZ],.044,.044,steel,M.chrome)
    }
  }
  const end=drop?-.446:axleZ-.091
  if(drop)for(const s of [-1,1])
    m.tube([s*.47,.42,0],[s*.288,.784,end-.022],.024,.024,green,M.metal)
  m.box(0,.768,end,.669,.169,.054,green,M.metal)
  m.box(0,.683,end+.012,.669,.017,.041,amber,M.metal)
  letters(m,model.name,[0,.77,end+.031],[1,0],.614,.108,white)
}

// El eje de giro de la pieza coincide con el origen de la malla. La
// cara superior de cada pedal queda a «drop» bajo ese eje en reposo.
function runner({drop,levers},s){
  const m=new Mesh(512),x=handle[0]*s,u=s*tread
  m.tube([x-.052,0,0],[x+.052,0,0],.083,.083,amber,M.metal,12)
  m.tube([x,0,0],[x,-drop-.054,0],.035,.032,amber,M.metal)
  m.tube([x,-drop-.045,0],[u,-drop-.045,0],.034,.034,amber,M.metal)
  m.box(u,-drop-.039,-.041,.222,.056,.414,amber,M.metal)
  m.box(u,-drop-.009,-.041,.213,.016,.402,iron,M.rubber)
  for(const z of [-.24,.159])m.box(u,-drop+.009,z,.215,.056,.016,iron,M.rubber)
  for(let i=-3;i<=3;i++)m.box(u,-drop-.001,i*.048-.042,.191,.003,.008,0x546166,M.rubber)
  if(levers){
    const y=handle[1],z=handle[2]
    m.tube([x,0,0],[x,y-.143,z],.031,.029,amber,M.metal)
    m.post(x,y-.154,z,.308,.022,amber,M.metal)
    m.post(x,y-.117,z,.246,.025,iron,M.rubber)
    m.post(x,y+.146,z,.019,.029,steel,M.metal)
  }
  return m
}

function wheel({span,radius:r}){
  const m=new Mesh(512)
  m.at(pose(0,0,0,Math.PI/2),()=>ring(m,r,.024,amber,M.metal,span?28:36,8))
  for(let i=0;i<4;i++){
    const a=TAU*i/4
    m.tube([0,0,0],[r*Math.cos(a),r*Math.sin(a),0],.019,.019,green,M.metal,6,false)
  }
  m.tube([0,0,-.045],[0,0,.043],.054,.051,amber,M.metal,10)
  m.tube([0,0,.042],[0,0,.055],.035,.031,iron,M.metal)
  for(const x of span?[r]:[-r,r]){
    m.tube([x,0,0],[x,0,peg],.019,.019,steel,M.chrome)
    m.ellipsoid(x,0,peg,.028,.031,.028,iron,M.rubber,9,6)
  }
  return m
}

function station({m,city,p,a,y,h},u,v,turn,level,model){
  const [x,z]=p(u,v),yaw=a+turn
  const seat=city.prop('wall',x,z,yaw,model.drop?.581:.734,model.drop?1.64:1.689)
  seat.y=y+h(u,v)+level
  seat.exercise=model
  const stops=city.exerciseStops??=[]
  stops.push(seat)
  // Los pies quedan sobre una loseta horizontal, también en el lado
  // del jardín que desciende hacia el quiosco.
  const width=2.123,depth=2.523
  city.addStep(x,z,width,depth,yaw,seat.y)
  m.at(pose(u,seat.y-y,v,turn),()=>{
    m.box(0,-.087,0,width,.174,depth,0x486461,M.plaster)
    for(const s of [-1,1]){
      m.box(s*.973,0,0,.029,.018,2.355,white,M.plaster)
      m.box(0,0,s*1.164,1.917,.018,.026,white,M.plaster)
    }
    base(m,model)
  })
  return seat
}

function machines(world,x,z,model,seats){
  // Todas las copias comparten las mallas. En reposo basta la matriz
  // inicial, sin crear transformaciones por cámara para cada aparato.
  const sides=model.drop || model.span?[-1,1]:[0]
  const motions=[]
  for(const s of sides){
    const pair=seats.map(seat=>{
      const root=pose(seat.x,seat.y,seat.z,seat.yaw)
      const body=model.span && s<0?pose(0,0,0,0,0,Math.PI):null
      const frame=a=>{
        const local=pivot(model,s,a)
        return mul(root,body?mul(local,body):local)
      }
      const rest=frame(0)
      return (time,active)=>active?.seat===seat?frame(active.angle):rest
    })
    if(model.drop)world.movingPart(runner(model,s),x,z,range,...pair)
    else motions.push(...pair)
  }
  if(motions.length)world.movingPart(wheel(model),x,z,range,...motions)
}

export function circuit(world,origin,floor){
  let start
  forecourt(world,origin,site=>{
    // Se accede desde el paseo central en ambos sentidos, entre los
    // bancos. La fuente grande queda entre las dos parejas de puestos.
    for(const [u,model] of [[-15.53,helm],[-6.63,skier],[3.541,walker],[11.68,wheels]]){
      const seats=[station(site,u,-4.55,0,floor+.043,model),
        station(site,u,4.55,Math.PI,floor+.063,model)]
      machines(world,site.x,site.z,model,seats)
      if(model===skier)start=seats[0]
    }
  },19,range)
  const {x,z,yaw}=start
  const access=offset([x,z],0,1.271,yaw)
  const face=offset(access,7.64,2.25,yaw)
  return {key:'Ejercicio',seat:start,description:'Parque biosaludable',access,face,pitch:.123}
}
