import { letters } from './lettering.js'
import { modelRailway } from './maqueta.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { clockHand, handAngle } from './relojes.js'
import { registerRoom } from './rooms.js'
import { trainDrive } from './tren.js'

const brick=0xd69c72,red=0x9b4838,sand=0xdfb57b,cream=0xffe6be,blue=0x17455d
const iron=0x503838,walnut=0x613721,gold=0xd79c3e

function rose(m){
  m.tube([0,0,0],[0,0,.097],1.6,1.58,blue,M.plaster,40)
  for(let i=0;i<24;i++){
    const p=(j,r)=>[r*Math.sin((i+j)*TAU/24),r*Math.cos((i+j)*TAU/24),.108]
    m.quad(p(0,1.367),p(1,1.367),p(1,1.517),p(0,1.517),i%2?gold:cream,M.plaster)
    m.tri(p(0,.39),p(.5,1.269),p(1,.39),i%2?sand:cream,M.plaster)
  }
  m.tube([0,0,.072],[0,0,.117],.36,.36,gold,M.light,24)
}

function counter(m){
  m.box(0,1.019,.175,6.374,1.928,.398,walnut,M.iroko)
  m.box(0,1.047,.489,6.391,.192,.421,cream,M.marble)
  m.box(0,2.911,.214,6.471,.489,.458,walnut,M.iroko)
  for(let i=-1;i<=1;i++){
    const x=i*2.087
    m.box(x,1.854,.386,1.914,1.699,.062,0x263531,M.plaster)
    m.box(x,2.914,.451,1.837,.392,.078,blue,M.plaster)
    letters(m,'TAQUILLA '+(2+i),[x,2.914,.502],[1,0],1.551,.239,cream)
    for(let j=-6;j<=6;j++)
      m.post(x+j*.142,1.172+(Math.abs(j)<2?.43:0),.481,Math.abs(j)<2?1.092:1.482,.023,gold,M.metal,6)
    for(const s of [-1,1]){
      m.box(x+.964*s,1.905,.464,.161,1.702,.214,walnut,M.iroko)
      m.box(x+.964*s,1.246,.464,.196,.222,.266,gold,M.metal)
    }
    m.box(x,1.612,.483,1.892,.038,.045,gold,M.metal)
    m.box(x,.576,.397,1.784,.758,.051,0x9c5e33,M.iroko)
    m.box(x,.553,.442,1.599,.548,.049,walnut,M.iroko)
  }
}

function side(m,w,h,office){
  m.box(0,h/2,-.067,2*w,h,.147,cream,M.plaster)
  m.box(0,.68,.052,2*w,1.369,.128,0xad8069,M.marble)
  const u=3.482,r=3.732
  for(const s of [-1,1]){
    m.box(s*(r+.264),u/2,.095,.559,u,.208,brick,M.brick)
    m.box(s*(r+.253),u,.201,.771,.241,.287,sand,M.plaster)
    m.box(s*(r+.25),.262,.172,.729,.532,.314,red,M.plaster)
    m.box(s*(r+.739),h/2,.022,.638,h,.113,brick,M.brick)
  }
  const p=(j,d)=>[d*Math.cos(j*Math.PI/28),u+d*Math.sin(j*Math.PI/28),.211]
  for(let j=0;j<28;j++){
    m.quad(p(j,r),p(j,r+.576),p(j+1,r+.576),p(j+1,r),j%2?sand:red,M.plaster)
    m.tube(p(j,r),p(j+1,r),.058,.061,iron,M.metal,5,false)
  }
  m.at(pose(0,5.096,.037),()=>rose(m))
  for(const level of [8.072,8.392,h-.147])m.box(0,level,.131,2*w,.174,.26,red,M.plaster)
  for(let j=-5;j<=5;j++){
    m.box(j*.804,9.732,.041,.607,1.907,.096,sand,M.plaster)
    m.box(j*.804,9.732,.114,.463,1.782,.092,0x39747b,M.glass)
  }
  if(office)counter(m)
  else{
    m.box(0,2.564,.085,6.166,.651,.121,blue,M.plaster)
    letters(m,'EL TREN DEL MINERAL',[0,2.565,.149],[1,0],5.634,.41,cream)
  }
}

function roofFrame(m,w,d,beam){
  for(const s of [-1,1]){
    m.quad([s*w,beam,d],[s*w,beam,-d],[0,beam+2.214,-d],[0,beam+2.214,d],0x926749,M.iroko,[0,0,5,6])
    for(let j=0;j<10;j++)
      m.box(s*w*(j+.5)/10,beam+2.214*(.947-j*.1)-.087,0,.116,.174,2*d,iron,M.metal)
    for(const z of [-2.32,0,2.32]){
      m.tube([0,beam+2.122,z],[s*w,beam-.068,z],.119,.119,red,M.metal,6)
      m.box(s*w/2,beam-.116,z,w,.189,.174,red,M.metal)
      for(let j=0;j<9;j++){
        const x=s*w*j/9,y=beam+2.122*(1-j/9)
        m.tube([x,y,z],[x,beam-.143,z],.054,.054,red,M.metal,5,false)
        m.tube([x,y,z],[x+s*w/9,beam-.114,z],.061,.061,red,M.metal,5,false)
      }
    }
  }
  for(const x of [-4.277,4.277])for(const z of [-2.316,2.316]){
    m.post(x,7.636,z,3.682,.031,iron,M.metal,6)
    m.post(x,7.367,z,.241,.452,red,M.metal,12,.143)
    m.ellipsoid(x,7.24,z,.287,.289,.287,0xffdb94,M.light)
  }
}

function seats(m,r){
  for(const s of [-1,1]){
    const x=-3.955,z=s*3.761
    r.block(x,z,3.28,.757,1.155)
    m.at(pose(x,0,z,s<0?Math.PI:0),()=>{
      for(let j=-1;j<=1;j++){
        m.box(j*1.448,.293,0,.101,.58,.494,iron,M.metal)
        m.box(j*1.448,.697,.277,.076,.846,.084,iron,M.metal)
      }
      for(let i=0;i<4;i++){
        m.box(0,.457,i*.155-.255,3.264,.081,.13,walnut,M.iroko)
        m.box(0,.584+i*.15,.217,3.264,.12,.064,walnut,M.iroko)
      }
    })
  }
}

function draw(m,r,roof,tiles){
  const {w,d,beam,dial,radius,glassHall}=r
  r.mobiles=[]
  tiles.floor(0,0,0,w*2,d*2,0xf5dfc2,M.porcelain,[0,0,2*w,2*d])
  for(const s of [-1,1]){
    const a=s>0?Math.PI:0
    m.at(pose(0,0,s*d,a),()=>glassHall(m,s>0?'PLAZA':'ANDÉN'))
    const [x,z]=r.point(0,s*(d-.464))
    for(const minute of [true,false]){
      r.mobiles.push({mesh:clockHand(radius,minute),motion:(time,state,frame)=>
        pose(x,r.y+dial,z,r.yaw+a,0,handAngle(frame.hour,minute))})
    }
    m.at(pose(s*w,0,0,s*Math.PI/2),()=>side(m,d,beam,s<0))
    m.floor(0,.004,s*(d-.787),w*2,.128,red,M.plaster)
    m.floor(1.73*s,.005,0,.124,2*d,blue,M.plaster)
  }
  r.block(-w+.348,0,.752,6.526,3.681)
  roofFrame(roof,w,d,beam)
  seats(m,r)
  modelRailway(m,r)
  r.person(-6.942,-1.912,-Math.PI/2,6)
  r.person(-5.147,1.329,-.94,2)
  r.person(1.863,-2.445,2.202,8)
}

export function vestibule(city,site,structure){
  const {front,back,point,yaw,y,scale}=site,d=(front+back)*.5
  registerRoom(city,8,[...point(0,(back-front)*.5),scale,yaw+Math.PI],y+.062,{
    ...structure,...trainDrive,draw,w:structure.bay,d,h:structure.beam+2.214,
    title:'Vestíbulo histórico',label:'Estación',polished:true,
    entry:[.32,1.189,0,-.277],exit:[0,d],aim:1.101,
    doors:[[0,d+1.191,2.324],[0,-d-1.161,2.122,Math.PI,[-.32,-1.189,Math.PI,-.277]]],
    exitAt:(u,v)=>Math.abs(u)<2.441 && Math.abs(v)>d-1.482?(v>0?0:1):null,
    exitLabels:['Salir a la plaza','Salir al andén'],
    arrivals:{Maqueta:[1.556,.647,1.311,.326]}
  })
}
