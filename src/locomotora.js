import { mul, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { crank, driveWheel, gauge, truckWheel } from './tren.js'

const steel=0x5c615d,black=0x242627,red=0xc34128,brass=0xeaa545
const green=0x17604f,ivory=0xffefbf,wood=0x864528

function axle(r,driven){
  const m=new Mesh(512)
  m.tube([-.044,0,0],[.044,0,0],.005,.005,black,M.metal,6)
  for(const s of [-1,1]){
    const x=(gauge/2+.001)*s
    const p=(j,u=x)=>[u,r*.926*Math.sin(j*TAU/14),r*.926*Math.cos(j*TAU/14)]
    m.tube([x-.005,0,0],[x+.005,0,0],r*.977,r*.977,black,M.metal,16)
    m.tube([x-.006,0,0],[x+.006,0,0],r*.21,r*.21,steel,M.metal,8)
    for(let j=0;j<14;j++){
      const u=x+.005*s
      m.tube(p(j,u),p(j+1,u),r*.081,r*.081,steel,M.metal,4,false)
      if(!(j%2))m.tube([u,0,0],p(j,u),r*.089,r*.083,driven?red:steel,M.metal,4,false)
    }
    if(driven){
      const a=s<0?0:Math.PI/2
      m.tube([x,crank*Math.sin(a),crank*Math.cos(a)],[x+.022*s,crank*Math.sin(a),crank*Math.cos(a)],
        .0054,.0054,brass,M.metal,6)
    }
  }
  return m
}

function frame(m,height){
  m.box(0,height-.014,0,.048,.048,.364,black,M.metal)
  m.box(0,height,0,.135,.021,.402,steel,M.metal)
  for(const s of [-1,1]){
    m.box(0,height,s*.207,.151,.033,.014,red,M.metal)
    for(const x of [-.046,.046])
      m.tube([x,height,s*.211],[x,height,s*.226],.006,.011,black,M.metal,7)
  }
}

function locomotive(){
  const m=new Mesh(2048)
  frame(m,.091)
  // Caldera con aros, caja de humos, chimenea y domo de vapor.
  m.tube([0,.148,-.167],[0,.148,.096],.057,.057,green,M.metal,20)
  m.tube([0,.148,-.183],[0,.148,-.106],.058,.058,black,M.metal,20)
  m.tube([0,.148,-.189],[0,.148,-.183],.046,.049,steel,M.metal,20)
  for(let i=0;i<4;i++){
    const z=-.105+i*.059
    m.tube([0,.148,z],[0,.148,z+.006],.058,.058,brass,M.metal,20)
  }
  m.post(0,.201,-.141,.053,.019,black,M.metal,10,.025)
  m.post(0,.253,-.141,.009,.027,brass,M.metal,10)
  m.post(0,.196,-.019,.043,.023,brass,M.metal,10)
  m.ellipsoid(0,.236,-.019,.023,.013,.023,brass,M.metal)
  m.box(0,.157,.128,.139,.129,.117,green,M.metal)
  m.box(0,.229,.127,.164,.018,.169,black,M.metal)
  for(const s of [-1,1]){
    m.box(s*.068,.171,.128,.011,.062,.082,ivory,M.light)
    m.box(s*.077,.175,.128,.008,.077,.008,green,M.metal)
    m.box(s*.034,.175,.068,.043,.055,.009,ivory,M.light)
    m.box(s*.057,.112,.006,.023,.027,.221,green,M.metal)
    m.box(s*.068,.131,-.036,.006,.008,.241,brass,M.metal)
    m.box(s*.066,.057,-.159,.044,.047,.069,black,M.metal)
    m.tube([s*.056,.116,-.181],[s*.056,.116,-.205],.016,.016,brass,M.metal,9)
    m.tube([s*.056,.116,-.205],[s*.056,.116,-.208],.012,.012,ivory,M.light,9)
  }
  return m
}

function wagon(passenger){
  const m=new Mesh(1024)
  frame(m,.069)
  if(passenger){
    m.box(0,.132,0,.139,.126,.383,wood,M.iroko)
    m.box(0,.158,0,.142,.061,.377,ivory,M.plaster)
    for(const s of [-1,1]){
      for(let j=-3;j<=3;j++)m.box(.073*s,.157,j*.049,.006,.046,.036,0x40525c,M.window)
      m.box(0,.132,s*.194,.062,.121,.011,black,M.plaster)
    }
    m.box(0,.196,0,.159,.017,.399,black,M.metal)
    for(const z of [-.117,.117])m.post(0,.197,z,.021,.015,steel,M.metal,7)
  }else{
    for(const s of [-1,1]){
      m.box(s*.062,.111,0,.014,.082,.364,wood,M.iroko)
      m.box(0,.111,s*.178,.127,.082,.014,wood,M.iroko)
      for(let j=-2;j<=2;j++)m.box(s*.072,.111,j*.088,.008,.089,.009,steel,M.metal)
    }
    m.box(0,.104,0,.106,.066,.328,black,M.rock)
    for(let i=0;i<27;i++)m.ellipsoid(.031*(i%3-1),.138+.013*Math.sin(i*17),.036*(Math.floor(i/3)-4),
      .021,.016,.024,i%3?black:0x4a3733,M.rock,6,3)
  }
  return m
}

export function rollingStock(room){
  // Todas las copias de una pieza reutilizan una malla y el mismo cálculo
  // de los ejes. Una segunda cámara puede dibujar el tren en otro instante.
  const add=(mesh,transforms)=>room.mobiles.push({mesh,copies:(t,s,f)=>transforms(f,s,t)})
  add(locomotive(),f=>[f.cars[0]])
  add(wagon(false),f=>f.cars.slice(1,3))
  add(wagon(true),f=>[f.cars[3]])
  add(axle(driveWheel,true),f=>f.wheels.slice(0,2))
  add(axle(truckWheel,false),f=>f.wheels.slice(2))
  const hitch=new Mesh(16)
  hitch.tube([0,0,0],[0,0,1],.005,.005,black,M.metal,5)
  add(hitch,f=>f.couplings)
  const rod=new Mesh(64)
  rod.box(0,0,0,.009,.012,.231,red,M.metal)
  for(const z of [-.109,.109])rod.tube([-.007,0,z],[.007,0,z],.007,.007,brass,M.metal,7)
  add(rod,f=>[-1,1].map(s=>{
    const angle=(s<0?0:Math.PI/2)-f.phase
    return mul(f.cars[0],pose(s*.045,driveWheel+crank*Math.sin(angle),crank*Math.cos(angle)))
  }))
}
