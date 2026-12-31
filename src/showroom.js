import { M, Mesh } from './mesh.js'
import { clamp,mul,pose,TAU } from './math.js'
import { letters } from './lettering.js'
import { unloadPreview } from './vehicle-view.js'
import { personal } from './body-spec.js'

const slate=0x29323d,frame=0x101822,concrete=0x78838d,gold=0xf5b333,light=0xeaf9ff

function wall(m,i,w){
  const center=!(i%4)
  m.box(0,3,-.25,w+.12,6.6,.47,center?0x202c38:slate,M.plaster)
  m.box(0,.27,0,w,.54,.04,frame,M.metal)
  m.box(0,.57,.018,w,.038,.045,0x69717d,M.chrome)
  m.box(0,.63,.009,w,.032,.024,0xfcbb39,M.lamp)
  for(const s of [-1,1]){
    m.box(s*w*.494,2.77,.018,.118,5.64,.077,0x18202d,M.rubber)
    if(i%2===0)m.box(s*w*.473,2.768,.079,.063,5.04,.061,light,M.light)
  }
  if(center){
    const text=i===4||i===12?'ALMERÍA':'GARAJE'
    letters(m,text,[0,3.124,.043],[1,0],w*.778,.782,0x91a1ac)
    for(const s of [-1,1]){
      const x=s*w*.387
      m.box(x,2.964,.066,.094,1.063,.09,gold,M.metal)
      m.box(x,2.298,.066,.093,.122,.09,gold,M.metal)
    }
    for(let n=0;n<27;n++)m.box(0,1.544+.037*n,.019,w*.871,.022,.053,0x131e29,M.metal)
    m.box(0,1.018,.027,w*.86,.062,.083,0x121821,M.metal)
  }else if(i%2===0){
    m.box(0,2.622,.046,w*.8,3.615,.096,0x46525b,M.metal)
    for(let y=.922;y<4.417;y+=.152)m.box(0,y,.098,w*.8,.02,.026,slate,M.metal)
    m.box(0,4.496,.165,w*.832,.231,.341,frame,M.metal)
    m.box(0,4.438,.343,w*.715,.038,.046,light,M.light)
    m.box(0,.863,.13,w*.81,.095,.134,frame,M.rubber)
    for(const s of [-1,1]){
      const x=s*w*.407
      m.box(x,2.641,.136,.092,3.711,.128,0x222c36,M.metal)
      m.tube([x,0,.331],[x,1.192,.331],.073,.07,gold,M.metal,10)
      m.tube([x,.882,.331],[x,.981,.331],.076,.076,frame,M.rubber,10)
    }
  }else{
    for(let j=0;j<20;j++){
      const x=w*((j+.5)/20-.5)
      m.box(x,2.843,.062,.042,4.284,.163,0x3c4653,M.metal)
    }
    m.box(0,2.771,.126,w*.355,4.286,.109,slate,M.metal)
    for(const s of [-1,0,1]){
      const x=s*.252
      m.box(x,2.658,.197,.159,3.991,.053,0xb0deff,M.light)
    }
  }
  m.box(0,4.962,.218,w,.112,.474,frame,M.metal)
  m.box(0,5.332,.184,w*.896,.411,.052,0x8999a8,M.glass)
  for(const s of [-1,1])m.box(s*w*.196,5.332,.211,.036,.427,.051,frame,M.metal)
}

export function rotaryPlatform(m,surface){
  const radius=11.66,count=16
  const rotate=(a,r,f)=>m.at(pose(Math.sin(a)*r,0,-Math.cos(a)*r,a),f)
  for(let i=0;i<count;i++)rotate(TAU*i/count,radius,()=>wall(m,i,radius*2*Math.tan(Math.PI/count)))
  m.floor(0,5.788,0,34,34,0x242a34,M.plaster)
  m.floor(0,-2.62,0,36,36,slate,M.plaster)
  for(let j=-4;j<=4;j++){
    m.box(j*2.35,5.682,0,.14,.164,22,slate,M.metal)
    m.box(0,5.53,j*2.35,22,.114,.089,slate,M.metal)
  }
  for(const x of [-4.6,-2.33,2.33,4.6]){
    m.box(x,5.241,0,.559,.092,7.526,frame,M.metal)
    m.box(x,5.163,0,.47,.057,7.35,light,M.light)
  }
  // Above the turntable a continuous strip outlines the ring light.
  const circle=(r,h,angle)=>[r*Math.sin(angle),h,r*Math.cos(angle)]
  for(let i=0;i<96;i++){
    const a=TAU*i/96,b=TAU*(i+1)/96
    for(const [r,t,h,c,mat] of [[4.034,4.348,4.832,light,M.light],[3.768,4.018,4.828,slate,M.metal],
      [3.495,3.699,.015,slate,M.metal],[3.465,3.496,.017,gold,M.light],[3.695,3.732,.017,frame,M.rubber]]){
      m.quad(circle(r,h,a),circle(t,h,a),circle(t,h,b),circle(r,h,b),c,mat)
    }
    if(i%2===0)m.quad(circle(3.54,.02,a),circle(3.644,.02,a),circle(3.644,.02,a+.008),circle(3.54,.02,a+.008),concrete,M.metal)
  }
  surface.floor(0,0,0,33,33,0x666f79,M.studio)
}

export class Showroom {
  constructor(renderer,car){
    const m=new Mesh(6800),surface=new Mesh()
    rotaryPlatform(m,surface)
    this.renderer=renderer
    this.car=car
    this.studio=[{mesh:renderer.upload(m)}]
    this.floor={mesh:renderer.upload(surface),blend:!!renderer.gl}
  }
  select(style){
    if(this.style===style)return
    unloadPreview(this.car,this.style)
    this.style=style
  }
  close(style){
    this.select(style)
    for(const obj of this.studio)this.renderer.unload?.(obj.mesh)
    this.renderer.unload?.(this.floor.mesh)
  }
  render(state){
    const r=this.renderer,aspect=r.width/r.height
    const {inside=false,rotation=2.368,height=.161,zoom=1,style=-1,color=0,door=0,time=0,lights=false}=state
    this.select(style)
    const v={x:0,y:.016,z:0,pitch:0,yaw:0,roll:0,lean:0,dive:0,odometer:0,spin:0,speed:0,
      brake:lights,lights,signal:0,steer:-.176,rev:0,color,garage:style}
    const type=personal(v)
    let eye,target,fov,yaw
    if(inside){
      eye=[type?-.382:-.366,(type?1.224+type.lift:1.175)+v.y,type?.15:.236]
      yaw=rotation
      target=[eye[0]+Math.sin(yaw),eye[1]-height,eye[2]-Math.cos(yaw)]
      fov=clamp(1.175/aspect**.28,.986,1.553)/zoom
      v.steer=0
    }else{
      const dist=7.283,range=dist*Math.cos(height)
      const mid=type?.b.van?1.014:.796
      yaw=rotation
      eye=[-range*Math.sin(yaw),mid+dist*Math.sin(height),range*Math.cos(yaw)]
      const extent=Math.max(2.185,3.075/aspect)/zoom
      target=[0,mid-extent*(aspect<.75?.092:.133),0]
      fov=2*Math.atan(extent/dist)
    }
    const camera={eye,target,yaw,inside,fov,hour:lights?21.17:15.36,time,studio:this.studio}
    const car=[]
    this.car.draw(car,v,inside,false,door?{side:-1,door}:null)
    const items=this.studio.slice()
    if(this.floor.blend && !inside){
      // A reflected copy below a translucent floor keeps the silhouette
      // and the contact points of the tyres in sync during rotation.
      const flip=pose(0,0,0)
      flip[5]=-1
      for(const o of car)if(!o.hidden && !o.blend && o.cast)
        items.push({mesh:o.mesh,model:mul(flip,o.model),tint:o.tint,ownCar:true})
    }
    items.push(this.floor,...car)
    r.render(items,camera,v,time,camera.hour)
  }
}
