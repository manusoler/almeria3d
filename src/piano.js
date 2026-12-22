import { letters } from './lettering.js'
import { M, Mesh, tint } from './mesh.js'
import { along, distance, mul, point, pose } from './math.js'
import { keyboard, keys, keyDepth, piano, pianoPose } from './teclado.js'

const black=0x141318,edge=0x292731,brass=0xc18a38,gold=0xf5c467,felt=0xa72732,ebony=0x16161b
const ivories=0xfff9e9,walnut=0x743c26
const {pitch,level,back}=piano

// La espina recta sostiene las bisagras. La longitud de las cuerdas
// disminuye hacia el lado de los agudos siguiendo el aro curvo.
const rim=[[-.706,-.275],[-.706,-2.243]]
function curve(b,c,d,n){
  const a=rim.at(-1)
  for(let i=1;i<=n;i++){
    const t=i/n,l=along(a,b,t),r=along(b,c,t),u=along(c,d,t)
    rim.push(along(along(l,r,t),along(r,u,t),t))
  }
}
curve([-.705,-2.677],[-.135,-2.775],[.107,-2.397],15)
curve([.312,-2.012],[.064,-1.655],[.372,-1.408],14)
curve([.789,-1.127],[.711,-1.114],[.711,-.275],13)
const inset=k=>rim.map(([x,z])=>[x*k,-1.241+(z+1.241)*k])

function contour(m,points,y,h,w,col,mat=M.metal){
  for(const [i,p] of points.entries()){
    const q=points.at(i-1),[x,z]=along(q,p,.5)
    m.at(pose(x,y,z,Math.atan2(p[1]-q[1],p[0]-q[0])),
      ()=>m.box(0,0,0,distance(p,q)+w*.257,h,w,col,mat))
  }
}
function cabinet(m){
  m.polygon(rim,.791,0xaa6736,M.iroko,1.3)
  contour(m,rim,.801,.384,.059,black)
  contour(m,rim,.636,.038,.071,edge)
  contour(m,rim,.971,.008,.062,brass)
  contour(m,rim,.985,.025,.067,edge)
  const plate=inset(.895)
  m.polygon(plate,.801,0xce914b,M.metal)
  contour(m,plate,.817,.064,.045,brass)
  for(const [i,x] of [-.57,-.282,.08,.42].entries()){
    const z=[-2.299,-2.32,-1.891,-1.213][i]
    m.tube([x,.904,-.376],[x-.048,.869,z],.027,.023,brass,M.metal,10)
    m.post(x,.845,-.39,.084,.051,brass,M.metal,11)
    m.post(x,.932,-.39,.004,.03,edge,M.metal,7)
  }
  for(const key of keyboard){
    const t=(key.note-21)/87
    const end=-2.392+1.471*t**1.59
    const x=key.x-.048-.334*t*(1-t)
    const col=t<.29?0xd08846:0xf8dd99
    m.tube([key.x,.843,-.464],[x,.864,end],.0018,.0018,col,M.metal,4,false)
    m.post(key.x,.829,-.458-.029*(key.note%2),.026,.005,edge,M.chrome,5)
  }
  for(const s of [-1,1]){
    m.box(s*.665,.719,-.107,.108,.216,.361,black,M.metal)
    m.box(s*.665,.83,-.107,.109,.007,.356,edge,M.metal)
    m.box(s*.665,.787,.076,.109,.004,.003,gold,M.metal)
  }
  m.box(0,.655,-.141,1.416,.119,.426,black,M.metal)
  m.box(0,.673,.073,1.419,.009,.006,brass,M.metal)
  m.box(0,.717,.031,1.225,.019,.053,edge,M.metal)
  m.box(0,.742,back-.006,1.225,.028,.021,felt,M.cloth)
  m.at(pose(0,.821,back-.025,0,-.139),()=>{
    m.box(0,0,0,1.237,.137,.035,black,M.metal)
    for(const s of [-1,1])m.box(.391*s,-.035,.019,.357,.0017,.002,brass,M.metal)
    letters(m,'ALMERÍA',[0,-.035,.019],[1,0],.158,.024,gold)
  })
  // Tapa apoyada en la vara, girada en torno a las dos bisagras.
  const lid=pose(-.706,1.025,0,0,0,.648)
  m.at(lid,()=>{
    const shape=inset(1.027).map(([x,z])=>[x+.706,z])
    m.polygon(shape,.021,black,M.metal)
    m.polygon(shape,-.019,edge,M.metal)
    contour(m,shape,.001,.046,.017,black)
    contour(m,shape,-.004,.004,.02,brass)
    for(const x of [.038,.223])m.box(x,-.022,-1.326,.009,.005,1.925,walnut,M.iroko)
  })
  for(const z of [-.493,-1.986])
    m.tube([-.739,.986,z-.088],[-.739,.986,z+.088],.019,.019,gold,M.metal,8)
  const brace=point(lid,[1.212,-.023,-.876])
  m.tube([.63,.852,-1.022],brace,.02,.014,black,M.iroko,10)
  m.ellipsoid(...brace,.044,.023,.039,brass,M.metal,9,6)
}

function furniture(m){
  for(const [x,z] of [[-.611,-.161],[.611,-.161],[-.347,-2.291]]){
    m.box(x,.587,z,.173,.162,.213,black,M.metal)
    m.post(x,.108,z,.442,.047,edge,M.metal,8,.081)
    for(const y of [.103,.149,.493])m.post(x,y,z,.023,y>.4?.083:.057,brass,M.metal,12)
    m.post(x,.042,z,.074,.035,brass,M.metal,9)
    m.tube([x-.043,.044,z],[x+.043,.044,z],.044,.044,black,M.rubber,12)
    m.tube([x-.045,.044,z],[x+.045,.044,z],.032,.032,gold,M.metal,12)
  }
  for(const s of [-1,1]){
    m.box(s*.113,.35,-.209,.033,.51,.051,black,M.iroko)
    m.tube([s*.089,.122,-.241],[s*.17,.645,-.698],.009,.009,brass,M.metal,7)
  }
  m.box(0,.102,-.207,.292,.081,.11,black,M.metal)
  for(const x of [-.063,0,.063]){
    m.post(x,.13,-.213,.482,.007,brass,M.metal,8)
    m.tube([x,.102,-.216],[x,.063,-.102],.012,.018,brass,M.metal,9)
    m.ellipsoid(x,.062,-.073,.022,.013,.047,gold,M.metal,9,6)
  }
  m.at(pose(0,0,piano.bench),()=>{
    for(const s of [-1,1])for(const q of [-1,1]){
      m.post(s*.279,.004,q*.142,.422,.023,black,M.metal,7,.035)
      m.post(s*.279,0,q*.142,.037,.026,brass,M.metal,8)
    }
    m.box(0,.411,0,.647,.084,.377,edge,M.metal)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      m.ellipsoid(.19*i,.465,.101*j,.14,.059,.093,tint(0x301f21,1+.07*i*j),M.rubber,9,6)
    }
    m.box(0,.466,0,.636,.061,.367,0x331e22,M.rubber)
    for(const s of [-1,1])m.tube([.319*s,.408,0],[.369*s,.408,0],.022,.052,black,M.metal,10)
  })
}

function keyShape(m,black){
  if(black){
    m.box(0,.001,.047,.0132,.031,.097,ebony,M.rubber)
    m.box(0,.016,.047,.0118,.002,.094,edge,M.metal)
  }else{
    m.box(0,-.019,-back/2,pitch-.0012,.038,-back,ivories,M.porcelain)
    m.box(0,-.003,-back+.001,pitch-.0012,.005,.003,ivories,M.porcelain)
  }
}
export function grandPiano(m,room){
  const {x,y,z,a}=piano
  const block=(u,v,w,d,h)=>room.block(x-v,z+u,w,d,h,a)
  block(0,-.61,1.433,1.346,1.93)
  block(-.217,-1.699,1.034,.893,1.67)
  block(-.322,-2.32,.798,.562,1.39)
  block(0,piano.bench,.678,.377,.53)
  const rest=new Mesh(1600)
  m.at(pose(x,y,z,a),()=>{
    cabinet(m)
    furniture(m)
    for(const k of keyboard){
      const mesh=keys[k.index]?rest:m
      mesh.at(pose(k.x,level,back),()=>keyShape(mesh,k.black))
    }
  })
  const base=pianoPose(room)
  // Una sola malla en la vista desde las butacas. Al tocar, las teclas
  // móviles comparten dos piezas con el giro de cada pulsación.
  room.mobiles=[{mesh:rest,motion:(time,s)=>s?.playing?null:base}]
  for(const black of [true,false]){
    const mesh=new Mesh(64),group=keys.filter(k=>k.black===black)
    keyShape(mesh,black)
    room.mobiles.push({mesh,copies(time,s){
      if(!s?.playing)return []
      return group.map(k=>mul(base,pose(k.x,level,back,0,keyDepth(s,k.index,time)*(black?.091:.056))))
    }})
  }
}
