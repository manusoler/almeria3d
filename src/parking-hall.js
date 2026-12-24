import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, random } from './math.js'
import { letters } from './lettering.js'
import { coveredZones } from './mall-plan.js'
import { parkingExit } from './salida-aparcamiento.js'

const white=0xf5f2e9,grey=0x9c9b95,ceiling=0xcdc8bc,blue=0x175e9f,dark=0x2d383e
const yellow=0xf4bc1b,green=0x13825a,red=0xc83035
const zones=[0x1474a9,0xc33330,0x208157,0xd18c2d]
const floorWhite=0xfbf1df
const westExit=-27.768,exitLane=81.248

function arrow(m,x,z,a,paint=white){
  m.at(pose(x,.037,z,a),()=>{
    m.floor(0,0,.409,.312,2.284,paint,M.stripe)
    m.tri([-.871,0,-.669],[.871,0,-.669],[0,0,-1.748],paint,M.stripe,[0,1,0])
  })
}

function header(m,x,z,yaw,label,color,w=3.08){
  m.at(pose(x,0,z,yaw),()=>{
    m.box(0,3.259,0,w,.691,.11,color,M.metal)
    for(const s of [-1,1])m.box(.369*w*s,3.631,0,.035,.71,.041,dark,M.metal)
    letters(m,label,[0,3.261,.069],[1,0],w-.248,.558,white,null,M.backlit)
    if(label==='P  LIBRE'||label==='SALIDA'||label==='TIENDAS'){
      letters(m,label==='P  LIBRE'?'SALIDA':'P  LIBRE',[0,3.261,-.069],[-1,0],w-.248,.526,white,null,M.backlit)
    }
  })
}

function rail(m,x,z,side){
  m.at(pose(x,0,z,side),()=>{
    m.box(0,.127,0,.46,.259,5.668,grey,M.marble)
    for(const s of [-1,1]){
      m.post(0,0,2.817*s,.257,.231,yellow,M.plaster,10)
      m.post(0,.245,2.27*s,.748,.064,yellow,M.metal)
    }
    m.box(0,.904,0,.081,.083,4.553,yellow,M.metal)
    m.box(0,.673,0,.263,.911,.655,blue,M.metal)
    m.box(0,1.284,0,.317,.464,.673,white,M.metal)
    for(const s of [-1,1]){
      m.box(s*.164,1.303,.128,.057,.188,.328,0x31434c,M.glass)
      m.box(s*.173,1.272,-.171,.07,.092,.127,0x44e286,M.light)
    }
  })
}

function threshold(site,m,u,v,yaw,span,exitOnly=false){
  const pt=(x,z)=>offset([u,v],x,z,yaw)
  const {rect,prop}=site
  m.at(pose(u,0,v,yaw),()=>{
    for(const s of [-1,1]){
      const x=s*span/2
      m.box(x,1.815,0,.364,3.991,1.434,grey,M.plaster)
      for(let i=0;i<6;i++)m.box(x,.143+.261*i,0,.369,.247,1.46,i%2?dark:yellow,M.metal)
      rect(...pt(x,0),.38,1.48,4.15,yaw)
    }
    const w=exitOnly?0:span*.25
    for(const s of exitOnly?[-1]:[-1,1]){
      const inside=s===1
      const x=w*s
      header(m,x,.532,0,inside?'P   ENTRADA':'SALIDA',inside?blue:dark,3.063)
      header(m,x,-.476,Math.PI,inside?'NO PASAR':'SALIDA',inside?red:green,3.064)
      m.box(x,2.794,.601,.377,.109,.108,inside?0x4af888:0xff4341,M.light)
      arrow(m,x,-3.465,inside?0:Math.PI)
      if(!inside){
        m.tube([x+1.068,2.313,.581],[x+1.068,2.313,.695],.285,.285,red,M.metal,16)
        m.box(x+1.068,2.313,.701,.399,.086,.036,white,M.plaster)
      }
    }
    m.box(0,3.924,0,span+.735,.537,1.831,grey,M.plaster)
    m.box(0,3.768,.944,span+.748,.142,.077,yellow,M.metal)
    if(!exitOnly){
      rail(m,0,-3.035,0)
      for(const q of [-5.289,-3.035,-.746])prop(...pt(0,q),.234,.99)
      rect(...pt(0,-3.035),.452,5.567,.934,yaw)
    }
  })
}

function lift(site,m){
  const {rect,p}=site
  rect(43.2,90.019,8.71,5.381,4.09)
  m.at(pose(43.2,0,90.019),()=>{
    m.box(0,1.886,0,8.767,4.043,5.418,blue,M.plaster)
    liftDoors(m,-1)
    for(let i=-1;i<=1;i++)m.floor(i*.666,.049,4.335,.318,2.866,white,M.stripe)
  })
  site.city.lift=p(43.2,94.31)
}

export function liftDoors(m,floor){
  for(const s of [-1,1]){
    const u=s*1.751
    m.box(u,1.455,2.72,2.215,3.232,.227,dark,M.metal)
    for(const k of [-1,1])m.box(u+.428*k,1.238,2.83,.819,2.507,.099,silver,M.metal)
    m.box(u,2.772,2.857,.683,.264,.05,0x1e2c32,M.metal)
    letters(m,String(floor),[u,2.764,2.889],[1,0],.656,.247,0xff7846,null,M.signLED)
    m.box(u+1.275*s,1.246,2.789,.232,.66,.189,silver,M.metal)
    m.tube([u+1.275*s,1.273,2.855],[u+1.275*s,1.273,2.915],.065,.065,white,M.lamp,8)
  }
  letters(m,floor===-1?'CENTRO COMERCIAL':'P   APARCAMIENTO',[0,3.494,2.761],[1,0],7.896,.717,white,null,M.backlit)
}

const silver=0xaaaead
function column(site,m,x,z,row){
  const color=zones[Math.floor(row/3)%4]
  m.box(x,1.914,z,.534,4.053,.564,ceiling,M.plaster)
  m.box(x,1.615,z,.559,1.03,.582,color,M.plaster)
  m.box(x,.428,z,.562,.938,.594,grey,M.plaster)
  for(const s of [-1,1]){
    m.box(x+.26*s,.49,z,.102,1.072,.648,yellow,M.metal)
    letters(m,String.fromCharCode(65+row),[x,1.689,z+.309*s],[s,0],.461,.525,white)
  }
  site.rect(x,z,.629,.688,3.916)
}

function parkingRow(site,m,v,start,end,row,sign,rng,count){
  const n=Math.floor((end-start)/2.526)
  if(!n)return
  const gap=(end-start)/n,z=v+sign*2.507
  const {city,p,a}=site
  const base=(row%3)*.033
  for(let i=0;i<=n;i++){
    const x=start+gap*i
    m.floor(x,.034,z,.069,4.828,floorWhite,M.stripe)
    m.floor(x,.035,z+sign*2.346,.64,.091,floorWhite,M.stripe)
    if(i===n)continue
    const u=x+gap*.5
    if(row===9 && u>=38.3 && u<=48)continue
    count.bays++
    if(rng()<.454-base){
      const yaw=a+(rng()>.52?0:Math.PI)+(rng()-.5)*.046
      const pos=p(u+(rng()-.5)*.15,z+.082*sign)
      if(![-1.32,0,1.32].every(d=>{
        const pt=offset(pos,0,d,yaw)
        return !city.collision(...pt,.975) && !city.net.surface(...pt,1.05)
      }))continue
      const car=city.prop('parked',...pos,yaw,1.26,1.55,Math.floor(rng()*12))
      car.padHeight=.014
      car.underground=true
      count.cars++
    }
  }
  m.floor((start+end)*.5,.033,v,end-start,.087,white,M.stripe)
}

function light(m,x,z){
  m.box(x,3.584,z,2.494,.203,.352,grey,M.metal)
  for(const s of [-1,1])m.box(x,3.451,z+s*.082,2.43,.074,.094,0xfff5dd,M.light)
}
function lanes(site,m,count){
  const rng=random(26153)
  // The split rows allow a car to cross between aisles instead of
  // having to reverse the entire length when looking for a space.
  for(let j=0;j<11;j++){
    const v=-57.351+j*16.501
    const groups=j>=9?[[-12.38,-3.86],[3.91,22.406],[31.267,48.73]]:
      j===8?[[-39.19,-32.005],[-23.66,-3.86],[3.91,22.406],[31.267,48.73]]:
      [[-57.81,-49.37],[-40.26,-32.005],[-23.66,-3.86],[3.91,22.406],[31.267,48.73],[54.363,61.92]]
    for(const [x,end] of groups){
      if(j<2 && x< -40)continue
      for(const side of [-1,1]){
        if(j===8 && side===1 && x< -16 || j===1 && side===-1 && x< -40 || j<2 && x>54)continue
        parkingRow(site,m,v,x,end,j,side,rng,count)
      }
      if(j===9 && x>38)continue
      for(let i=0;i<Math.floor((end-x)/7.8);i++){
        const s=(end-x)/Math.floor((end-x)/7.8)
        const u=x+i*s+.047
        if(j!==9 || u<38.3 || u>48)column(site,m,u,v,j)
      }
    }
    const lane=v+8.251
    const low=j>=9?-15.3:j<2?-37.6:-60,high=j>=8?48:60
    for(let x=low;x<=high;x+=7.47)light(m,x,lane)
    for(let s=0;s<2;s++){
      m.box((low+high)*.5,3.638,lane-2.741+s*.173,high-low+1,.134,.101,s?red:grey,M.metal)
    }
    if(j<10)for(const x of (j>=8?[11.24,39]:[-12,11.24,39])){
      arrow(m,x,lane,(j%2?1:-1)*Math.PI*.5)
    }
  }
  for(const u of [-27.78,26.764]){
    const end=u<0?75:113
    for(let z=-49;z<end;z+=16.501){
      m.floor(u,.033,z+8.25,.126,3.883,white,M.stripe)
      arrow(m,u+1.933,z+8.25,0)
      arrow(m,u-1.933,z+8.25,Math.PI)
    }
    for(let z=-42;z<=end;z+=33.002){
      header(m,u+1.95,z,0,u<0?'SALIDA':'P  LIBRE',u<0?green:blue)
      header(m,u-1.95,z,Math.PI,'SALIDA',green)
    }
  }
  for(const u of [-33.7,-10.51,13.314,36.732]){
    header(m,u,exitLane,-Math.PI*.5,'SALIDA',green)
    header(m,u,84.664,Math.PI*.5,'TIENDAS',blue)
  }
}

function outline(site,m){
  const wall=(a,b)=>{
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.hypot(a[0]-b[0],a[1]-b[1])
    site.rect(u,v,w,.292,4.4,angle)
    m.at(pose(u,0,v,angle),()=>{
      m.box(0,1.768,0,w+.011,4.276,.292,0xe3e0d4,M.plaster)
      m.box(0,.46,0,w,.931,.314,dark,M.plaster)
      m.box(0,1.651,0,w,.68,.318,blue,M.plaster)
      m.box(0,1.048,0,w,.078,.319,yellow,M.plaster)
    })
  }
  const lines=[
    [[-45.694,79.401],[-45.694,78.146],[-64.26,78.146],[-64.26,-29.3],[-40.3,-29.3],
      [-40.3,-70.034],[61.75,-70.034],[61.75,-29.3],[62.4,-29.3],[62.4,78.146],
      [52.626,78.146],[52.626,131.65],[30.823,131.65]],
    [[22.683,131.65],[-16.973,131.65],[-16.973,86.911],[-25.464,86.911],[-25.464,132.229]],
    [[-30.072,132.229],[-30.072,86.911],[-45.694,86.911]]
  ]
  for(const line of lines)for(let i=1;i<line.length;i++)wall(line[i-1],line[i])
}

export function parkingHall(site){
  const {world,p,city,a}=site
  const [x,z]=p(0,0),{y}=city.land.carPark
  const m=new LandmarkMesh()
  const count=city.mallParking={cars:0,bays:0}
  m.at(pose(x,y,z,a),()=>{
    // Slabs are closed behind the openings. The ceiling follows the same
    // limits as the camera. There is no separate map or loading gate.
    for(const [l,b,r,t] of coveredZones){
      const u=(l+r)*.5,v=(b+t)*.5
      const [x,z]=p(u,v)
      city.halls.push({name:'Aparcamiento · Mediterráneo',x,z,y,w:(r-l)/2,d:(t-b)/2,h:3.942,
        sin:Math.sin(a),cos:Math.cos(a),floor:.027,carPark:true})
      m.floor(u,.016,v,r-l+.052,t-b+.044,0xb0b5b4,M.road,[0,0,(r-l)*.131,(t-b)*.131])
      m.box(u,4.066,v,r-l+.043,.426,t-b+.019,ceiling,M.plaster)
    }
    outline(site,m)
    threshold(site,m,26.753,131.618,0,8.14)
    threshold(site,m,westExit,132.229,0,4.603,true)
    threshold(site,m,-45.694,83.166,Math.PI*.5,7.546)
    lift(site,m)
    lanes(site,m,count)
  })
  parkingExit(city,'Salida de Alcampo',p(28.612,131.04),p(28.65,exitLane),p(westExit,exitLane),p(westExit,132.15))
  const object=world.attachLandmark(...p(0,31),m,124,224,.052,true)
  object.inMirror=true
}
