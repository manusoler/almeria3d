import { fitMesh } from './architecture.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { offset, pose, TAU } from './math.js'

const metal=0x5d3633,trim=0x99533e,wood=0xc19a6f,cream=0xffefcf,blue=0x25445f
const half=27.04,edge=14.52,axis=11.876,cap=4.376,pitch=6.611

function bracket(m,base){
  m.post(0,base,0,cap-base,.123,metal,M.metal,10,.093)
  for(const [h,y,r,c] of [[.377,base,.211,metal],[.168,base+.353,.157,trim],
    [.164,cap-1.304,.178,trim],[.195,cap-.427,.164,trim],[.208,cap-.248,.241,metal]]){
    m.post(0,y,0,h,r,c,M.metal,8)
  }
  for(const s of [-1,1]){
    const r=1.114
    const p=t=>[s*(r-r*Math.cos(t)),cap-r+r*Math.sin(t)-.201,0]
    for(let i=0;i<8;i++){
      const a=i*Math.PI/16,b=a+Math.PI/16
      m.tube(p(a),p(b),.047,.048,trim,M.metal,5,false)
      const v=t=>[.479*s+.194*Math.cos(4*t),cap-.588+.194*Math.sin(4*t),0]
      m.tube(v(a),v(b),.029,.029,metal,M.metal,4,false)
    }
    m.tube([0,cap-1.199,0],[0,cap-.032,s*1.442],.063,.052,trim,M.metal,6)
  }
}

function sign(m,x){
  m.at(pose(x,0,10.261,Math.PI/2),()=>{
    m.box(0,3.126,0,2.426,.624,.117,cream,M.plaster)
    for(const s of [-1,1]){
      m.box(s*.907,3.873,0,.053,.916,.046,metal,M.metal)
      m.box(0,3.126,s*.065,2.332,.514,.019,blue,M.plaster)
      letters(m,'ALMERÍA',[0,3.126,s*.091],[s,0],2.116,.358,cream)
    }
  })
}

function luggage(m){
  const leather=0x613326,brass=0xc4974e
  for(const s of [-1,1]){
    const x=s*.712
    m.tube([x,.196,-.533],[x,.196,.533],.038,.038,metal,M.metal,6)
    for(const z of [-.482,.482]){
      for(let j=0;j<12;j++){
        const p=t=>[x+.176*Math.cos(t*TAU/12),.196+.176*Math.sin(t*TAU/12),z]
        m.tube(p(j),p(j+1),.024,.024,metal,M.metal,5,false)
        if(j%2)m.tube([x,.196,z],p(j),.014,.014,trim,M.metal,4,false)
      }
      m.box(x,.309,z*.83,.139,.262,.074,trim,M.metal)
    }
    m.box(0,.435,s*.469,2.079,.176,.064,trim,M.metal)
    m.tube([-.989,.432,s*.382],[-1.181,1.121,s*.382],.04,.04,metal,M.metal,6)
  }
  m.tube([-1.181,1.121,-.43],[-1.181,1.121,.43],.052,.052,wood,M.iroko,7)
  m.box(0,.448,0,2.066,.118,.938,wood,M.iroko)
  for(const [x,y,a,c] of [[-.527,.512,0,leather],[-.554,.849,.076,0xa25428],[.457,.512,-.054,blue]]){
    m.at(pose(x,y,0,a),()=>{
      m.box(0,.137,0,.891,.266,.696,c,M.plaster)
      m.box(0,.289,0,.905,.076,.704,c,M.plaster)
      for(const s of [-1,1]){
        m.box(s*.288,.164,0,.061,.335,.717,leather,M.plaster)
        m.box(s*.288,.205,.366,.083,.086,.029,brass,M.metal)
        m.box(s*.126,.156,.395,.028,.043,.1,brass,M.metal)
      }
      m.box(0,.156,.445,.266,.041,.039,leather,M.plaster)
    })
  }
  m.post(.406,.839,0,.301,.289,0xca9d65,M.plaster,16)
  m.post(.406,1.086,0,.063,.297,leather,M.plaster,16)
}

function canopy(m,back){
  const v=13.699,peak=10.602,height=z=>cap+.97-.27*Math.abs(z-peak)
  for(const [z1,z2] of [[back,peak],[peak,v]]){
    const h1=height(z1),h2=height(z2)
    m.quad([-half,h1,z1],[-half,h2,z2],[half,h2,z2],[half,h1,z1],0x826864,M.metal)
    m.quad([-half,h1-.119,z1],[half,h1-.119,z1],[half,h2-.119,z2],[-half,h2-.119,z2],
      wood,M.iroko,[0,0,17,1])
    for(let j=-16;j<=16;j++){
      const x=j*half/16
      m.tube([x,h1-.101,z1],[x,h2-.101,z2],.109,.113,trim,M.metal,5,false)
      m.tube([x,h1,z1],[x,h2,z2],.041,.039,metal,M.metal,4,false)
    }
  }
  for(const z of [back+.09,axis,v-.081])m.box(0,cap-.095,z,2*half,.232,.149,metal,M.metal)
  m.box(0,cap+.071,v,2*half,.295,.141,trim,M.metal)
  m.box(0,cap+.202,v+.034,2*half,.049,.177,cream,M.plaster)
  for(let i=0;i<149;i++){
    const u=(i/149-.5)*half*2
    m.tri([u,cap-.073,v],[u+.18,cap-.329,v],[u+.362,cap-.073,v],trim,M.metal)
  }
  for(let j=-4;j<=4;j++){
    const x=j*pitch
    m.box(x,cap-.033,(v+back)/2,.155,.191,v-back,metal,M.metal)
    for(let i=0;i<8;i++){
      const z=back+(v-back)*i/8,t=back+(v-back)*(i+1)/8
      m.tube([x,cap,z],[x,height(t)-.119,t],.052,.052,metal,M.metal,5,false)
      if(i)m.tube([x,cap,z],[x,height(z)-.085,z],.05,.05,metal,M.metal,5,false)
    }
    if(j<4){
      m.box(x+pitch/2,4.291,9.896,2.858,.132,.351,metal,M.metal)
      m.box(x+pitch/2,4.192,9.896,2.774,.095,.284,0xffddb4,M.lamp)
    }
  }
  for(const x of [-16.527,3.305,16.527])sign(m,x)
}

export function platform(world,site){
  const {city}=world,{x,y,z,point,yaw,scale:s,back}=site
  const mid=(edge+back)*.5
  if(s<.9 || !city.site(...point(0,mid+.06),half*2*s,(edge-back-.101)*s,yaw,0))return false
  // El pavimento sigue el desnivel de la explanada, las cerchas conservan
  // una cota fija y cada columna arranca de su propia losa.
  const floor=(x,z)=>city.land.base(x,z)-.014
  const h=(u,v)=>(floor(...point(u,v))-y)/s
  const m=new LandmarkMesh()
  m.at(pose(x,y,z,yaw),()=>{
    const on=(u,v,lift=0)=>[u,h(u,v)+lift,v]
    for(let i=-16;i<16;i++){
      const a=i*half/16,b=(i+1)*half/16
      for(const [low,high,c,mat] of [[back,8.767,0xcbbdab,M.paving],[8.767,11.465,0xe6d9c5,M.paving],
        [11.465,13.781,0xd5c8b7,M.paving],[13.781,13.962,0xedb442,M.plaster],
        [13.962,14.206,0xf2e5cf,M.tactile],[14.206,edge,0xc8beac,M.paving]]){
        m.quad(on(a,high),on(b,high),on(b,low),on(a,low),c,mat,[0,0,1.51,(high-low)/1.164],UP)
      }
      m.quad(on(a,edge,-.153),on(b,edge,-.153),on(b,edge),on(a,edge),0x897260,M.plaster)
    }
    canopy(m,back)
    for(const [u,a] of [[-13.703,-.135],[20.376,Math.PI-.037]]){
      const v=8.102
      m.at(pose(u,h(u,v),v,a),()=>luggage(m))
      city.solid(...point(u,v),2.321*s,1.074*s,yaw+a,1.192*s)
    }
    for(let j=-4;j<=4;j++){
      const u=j*pitch
      m.at(pose(u,0,axis),()=>bracket(m,h(u,axis)))
      city.prop('wall',...point(u,axis),yaw,.226*s,cap*s)
    }
  })
  const centre=point(0,mid)
  city.addCeiling(...centre,half*2*s,(edge-back)*s,yaw,y+(cap-.216)*s)
  city.addStep(...centre,half*2*s,(edge-back)*s,yaw,0,(u,v)=>floor(...offset(centre,u,v,yaw)))
  for(const u of [-23.136,-17.207,-10.159,10.159,17.207,23.136]){
    const p=point(u,7.898)
    if(!city.collision(...p,.77))city.prop('bench',...p,yaw+Math.PI,.468,.941)
  }
  fitMesh(m,x,y,z,s)
  world.attachLandmark(...centre,m,38,874,.443)
  return true
}
