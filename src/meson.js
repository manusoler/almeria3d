import { LandmarkMesh } from './landmark-mesh.js'
import { centre, yaw, level, point, half, front } from './meson-plan.js'
import { boulder } from './coast.js'
import { M, tint } from './mesh.js'
import { clamp, distance, heading, mix, pose, random } from './math.js'
import { agave } from './nature.js'
import { letters } from './lettering.js'
import { drawFronts } from './tiendas.js'
import { watchtower } from './torreon.js'
import { panel } from './viviendas.js'
import { districtView } from './parcelas.js'
import { telescope } from './prismaticos.js'

const lime=0xffeed1,sand=0xdfb580,tile=0xf5dfb9,iron=0x394643,bronze=0x85573f
const ochre=0xc19061,glass=0x365764,dark=0x2e2521
const lip=-16.662,back=-6.22,bottom=4.46,span=4.24
const axis=half+span/2

function grate(m,x,y,w,h,door){
  panel(m,x,y,.025,w,h,dark,M.plaster)
  for(const s of [-1,1]){
    m.box(x+s*w/2,y+h/2,.132,.119,h+.13,.283,tile,M.plaster)
    m.box(x,y+(s===1?h:0),.132,w+.227,.127,.327,tile,M.plaster)
    m.box(x+s*w*.485,y+h/2,.206,.066,h,.121,iron,M.metal)
  }
  const n=Math.ceil(w/.123)
  for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y+h/2,.179,.023,h,.039,iron,M.metal)
  for(const k of [.023,.499,.97])m.box(x,y+k*h,.185,w,.062,.076,iron,M.metal)
  if(door){
    m.box(x,y+.293,.185,w,.552,.039,iron,M.metal)
    for(const s of [-1,1])m.box(x+s*.034,y+h/2,.198,.047,h,.069,iron,M.metal)
    m.post(x+.07,1.016,.246,.21,.023,ochre,M.metal,6)
    m.box(x,y-.04,.312,w+.414,.128,.666,lime,M.plaster)
  }else m.box(x,y,.214,w+.33,.138,.461,lime,M.plaster)
}

function face(m,x,w,k){
  const r=random(k*247+16)
  const h=3.63+r()*.48
  m.at(pose(x,0,lip+r()*.215),()=>{
    const s=k%3?1:-1,u=s*w*.18
    const width=w*.919,wall=k%4?0xf0d4ad:0xfff1d8
    for(let i=0;i<11;i++){
      const l=(i/11-.5)*width,b=l+width/11+.012
      const top=u=>h-.043*u*u+.136*Math.sin(u*1.721+k)
      m.quad([l,-.23,0],[b,-.23,0],[b,top(b),0],[l,top(l),0],wall,M.plaster,
        [i*.5,0,(i+1)*.5,2],undefined,[.653,.653,1,.94])
    }
    const a=1.89+.144*r(),height=2.226+.131*r()
    grate(m,u,.022,a,height,true)
    grate(m,-u,.962,.818+r()*.472,1.127,false)
    const sign=u+s*(a*.5+.356)
    m.box(sign,1.681,.073,.33,.31,.042,iron,M.metal)
    letters(m,String(k+1),[sign,1.684,.099],[1,0],.198,.221,tile)
    m.box(u,height+.294,.182,.58,.164,.26,iron,M.metal)
    m.box(u,height+.243,.198,.503,.081,.254,0xffd69a,M.lamp)
    for(let i=0;i<9;i++){
      const dx=(i/8-.5)*width
      boulder(m,dx,h+.33-.047*dx*dx,-.31,.713+r()*.44,.61+r()*.383,.73,r,true,0xeecca2)
    }
    for(const t of [-1,1])for(let i=0;i<4;i++){
      const u=t*(w*.484+.125*r())
      boulder(m,u,.15+.954*i,-.445,.641+.147*r(),1.243,1.035,r,true,0xe5bd93)
    }
  })
}

function cliff(m,city){
  const r=random(31903),left=-36.83,right=21.76
  // El paseo se bifurca por el este. La roca se detiene antes del ramal.
  city.solid(...point((left+right)/2,lip-2.998),right-left,6.91,yaw,7.36)
  const count=51
  const p=(i,j)=>{
    const x=mix(left,right,i/count)
    const q=Math.sin(i*1.167)+.36*Math.cos(i*.83)
    const y=[-.57,2.426,3.535,4.503,5.691,6.958,8.52,8.15][j]
    const z=[-.39,-.366,-.094,-.293,-.413,-1.185,-2.16,-7.397][j]
    return [x,y+q*j*.079,lip+z+.221*Math.cos(x*3.46-j*.792)]
  }
  for(let i=0;i<count;i++){
    for(let j=0;j<7;j++){
      const a=p(i,j),b=p(i+1,j+1)
      m.quad(a,p(i+1,j),b,p(i,j+1),tint(0xf4c799,.933+.1*r()),M.cliff,
        [a[0],j*.942,b[0],(j+1)*.942])
    }
    if(i%2===0){
      const [x,y,z]=p(i,6)
      boulder(m,x,y-.54,z,.97+r(),1.034+r()*.829,1.472,r,true,0xffdaae)
      if(i%4===0)agave(m,x,y-.133,z-.174,.91+r()*.441,r,true)
    }
  }
  for(const i of [0,count])for(let j=0;j<7;j++){
    const a=p(i,j),b=p(i,j+1)
    m.quad(a,[a[0],a[1],lip-6.89],[b[0],b[1],lip-6.89],b,sand,M.cliff,[-2,j,2,j+1])
  }
  const edges=[left,-30.07,-23.746,-15.92,-8.29,-.74,7.68,14.438,right]
  for(let i=1;i<edges.length;i++){
    const l=edges[i-1],b=edges[i]
    face(m,(l+b)/2,b-l,i-1)
  }
}

function railing(m,x,z,width,a=0){
  m.at(pose(x,0,z,a),()=>{
    m.box(0,.154,0,width,.318,.347,sand,M.ashlar)
    m.box(0,.339,0,width,.072,.428,tile,M.plaster)
    const n=Math.ceil(width/1.713)
    for(let i=0;i<=n;i++)m.box(width*(i/n-.5),.737,0,.048,.848,.069,iron,M.metal)
    for(const y of [.487,.714,.938,1.146]){
      const w=y>1?.097:.026
      m.box(0,y,0,width,w,w,iron,M.metal)
    }
  })
}

function terrace(m,city){
  // El borde oeste y la escalera retienen el terreno, dejando un paso
  // a ras de suelo por detrás del edificio hacia la calle peatonal.
  const length=front-lip,mid=(front+lip)*.5
  city.addStep(...point(0,mid),2*half,length,yaw,level)
  m.floor(0,0,mid,2*half,length,tile,M.paving,[0,0,2*half/1.18,length/1.18])
  m.box(0,-.563,mid,2*half,1.114,length,sand,M.ashlar)
  for(let i=-6;i<=6;i++){
    const x=i*5.61
    m.floor(x,.005,mid,.168,length,ochre,M.iroko)
    for(const z of [-14.814,-3.471,1.978]){
      m.floor(x,.007,z,.614,.614,bronze,M.plaster)
      m.floor(x,.009,z,.433,.428,tile,M.plaster)
    }
  }
  for(const z of [-14.814,-3.471,1.978])m.floor(0,.004,z,2*half,.135,ochre,M.plaster)
  for(const s of [-1,1]){
    railing(m,half*s,(back+front)/2,front-back,Math.PI/2)
    city.solid(...point(half*s,(back+front)/2),.34,front-back,yaw,8.39)
  }
  railing(m,0,front-.124,2*half)
  city.solid(...point(0,front-.124),2*half,.417,yaw,8.39)
  // Los dos accesos de la explanada quedan libres a ambos lados.
  for(const x of [-27.06,-5.61,8.418,23.71]){
    const p=point(x,.914)
    if(!city.collision(...p,1.273))city.prop('bench',...p,yaw+Math.PI,.468,.941)
  }
  for(const x of [-30.07,-8.29,7.68,20.36]){
    const v=-14.81,p=point(x,v)
    if(city.collision(...p,.42))continue
    city.prop('wall',...p,0,.101,5.342)
    m.post(x,0,v,5.367,.071,iron,M.metal,8,.054)
    m.box(x,5.3,v+.561,.128,.085,1.269,iron,M.metal)
    m.box(x,5.23,v+.847,.241,.077,.658,0xffecd4,M.lamp)
  }
}

function stair(m,city){
  const steps=43,start=33.496,delta=level-start,dz=(bottom-back)/steps
  const top=(j)=>-delta*(1-j/steps)
  const middle=(back+bottom)/2
  city.addStep(...point(axis,middle),span,bottom-back,yaw,level,(_,z)=>
    top(clamp(Math.floor((bottom-middle-z)/dz)+1,0,steps)))
  m.box(axis,-.668,back-1.566,span,1.326,3.172,sand,M.ashlar)
  m.floor(axis,0,back-1.566,span,3.172,tile,M.paving,[0,0,3.6,2.68])
  city.addStep(...point(axis,back-1.566),span,3.172,yaw,level)
  for(let j=0;j<steps;j++){
    const z=bottom-(j+.5)*dz,y=top(j+1)
    m.box(axis,y-.871,z,span,1.74,dz+.003,0xe7c59a,M.ashlar)
    m.box(axis,y-.029,z,span+.035,.058,dz+.027,tile,M.plaster)
    m.box(axis,y-.046,z+dz*.5+.014,span-.02,.02,.012,bronze,M.metal)
    if(j%4===0)m.box(axis,y-.113,z+dz*.5+.013,1.016,.024,.021,0xffdf8f,M.lamp)
  }
  const x=axis+span*.5
  city.solid(...point(x,middle),.139,bottom-back,yaw,1.121)
  for(const u of [axis-span*.5+.13,x-.09]){
    m.tube([u,1.094,back],[u,1.094-delta,bottom],.053,.053,iron,M.metal,7)
    for(let i=0;i<=8;i++){
      const z=mix(back,bottom,i/8),y=1.094-i/8*delta
      m.post(u,y-1.198,z,1.198,.041,iron,M.metal,6)
    }
  }
  m.box(half+.037,-4,.04,.176,8.012,front*2,ochre,M.ashlar)
  m.box(half+.037,-3.491,bottom-.249,.168,8.925,.536,sand,M.ashlar)
  city.solid(...point(half,bottom-.256),.169,.494,yaw,8.282)
}

function museum(m){
  const base=-7.831,z=front
  m.box(0,-5.718,0,half*2,11.311,front*2-.034,sand,M.ashlar)
  m.box(0,-.245,z,half*2+.16,.471,.722,lime,M.plaster)
  m.box(0,-3.766,z,half*2,.356,.598,sand,M.ashlar)
  const dx=2*half/24
  for(let i=0;i<24;i++){
    const x=((i+.5)-12)*dx
    if(Math.abs(x)>1.79){
      panel(m,x,base,z,dx-.21,3.81,glass,M.glass)
      m.box(x,base+.436,z+.018,dx-.192,.896,.349,bronze,M.metal)
      m.box(x,-5.264,z+.119,.064,2.712,.179,iron,M.metal)
      m.box(x,-4.903,z+.128,dx,.069,.151,iron,M.metal)
    }
    panel(m,x,-3.497,z,dx-.172,3.042,0x354752,M.glass)
    const n=7
    for(let j=0;j<n;j++){
      const u=x+((j+.5)/n-.5)*(dx-.145)
      m.at(pose(u,-1.963,z+.156,.65+.429*Math.cos(u*.374)),()=>{
        m.box(0,0,0,.061,3.242,.409,i%2?bronze:0x9d6946,M.metal)
      })
    }
    m.box(x+dx/2,-4.28,z+.077,.24,7.611,.338,ochre,M.ashlar)
  }
  m.box(0,-4.297,z+.437,15.673,1.038,.226,iron,M.metal)
  letters(m,'YACIMIENTO BARRIO ANDALUSÍ',[0,-4.256,z+.559],[1,0],13.56,.618,lime)
}

export function* meson(world){
  const {city}=world
  const tower=watchtower(world)
  yield
  const block=city.blocks.cell(...centre).find(b=>b.name==='Mesón Gitano')
  if(!block || distance(block.points[1],point(-half,front))>.157 ||
    distance(block.points[2],point(half,front))>.157)return
  const m=new LandmarkMesh()
  block.modelled=block.walkableRoof=true
  block.height=level-city.land.base(...centre)
  block.rise=0
  const frame=pose(centre[0],level,centre[1],yaw)
  m.at(frame,()=>museum(m))
  // El número y la puerta proceden del mismo portal que consulta el buscador.
  for(const rows of block.facades?.values()||[])drawFronts(m,rows,city,level,level-4.1,true)
  yield
  m.at(frame,()=>{terrace(m,city);stair(m,city)})
  yield
  m.at(frame,()=>cliff(m,city))
  const [x,z]=point(-.19,2.07)
  const lens=telescope(city,m,x,level,z,heading([x,z],[-561,935]),.031)
  world.attachLandmark(...centre,m,91,985,.32)
  districtView(city,'La Chanca','Explanada de las cuevas del Mesón Gitano',point(8.771,-8.254),point(-23.69,-15.73),-.158,{
    carAccess:point(17.5,10.614),aliases:'yacimiento barrio andalusi meson gitano casas cueva torreon socorro',
    angles:[{key:'Escalera',description:'Subida desde la calle Fernández',access:point(axis,7.011),face:point(axis,back),pitch:-.268},
      {key:'Terraza',description:'Terraza sobre La Chanca',access:point(3.43,1.79),face:point(-8.66,44),pitch:.114},
      lens,tower].filter(Boolean)
  })
}
