import { M } from './mesh.js'
import { pose, random } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'

// The long axis follows the surviving east stand. Both end zones fit
// inside the original curved corners of the municipal football ground.
const origin=[1656.748,-2454.13,.2679]
const white=0xf5f2eb,steel=0x9b9d99,iron=0x343b3c,rust=0x892930,red=0xb62533
const cream=0xcabda8,navy=0x192f4a,concrete=0xbab5a8,black=0x262724,amber=0xfcc138
const edge=37.868,rowDepth=.708,riser=.395,rowCount=17
const end=edge+rowCount*rowDepth

function field({m,prop,city,x,z,y,a}){
  city.courts.push({id:26,kind:'rugby',x,z,w:34,d:57.35,s:1,yaw:a})
  city.addStep(x,z,73.883,121.6,a,y+.023)
  m.floor(0,-.071,0,95.3,124.87,concrete,M.plaster)
  for(let i=0;i<24;i++){
    const v=(i-11.5)*5.06
    m.floor(0,.026,v,73.814,5.067,i%2?0x43894f:0x468f52,M.grass)
  }
  // 22 m, 10 m, five and fifteen metre lines. Marks run the full in-goal
  // width, with rounded padding around the uprights.
  const mark=(u,v,w,d)=>m.floor(u,.046,v,w,d,white,M.stripe)
  mark(0,0,68.12,.129)
  for(const s of [-1,1]){
    mark(34*s,0,.126,114.811)
    for(const v of [57.35,50,28])mark(0,v*s,68.129,.134)
    for(let i=-4;i<=4;i++)mark(i*7.66,10*s,4.816,.135)
    for(const u of [-29,-19,-7.8,7.8,19,29])mark(u,45*s,4.998,.125)
    for(const u of [19,29])for(let i=-5;i<=5;i++)mark(s*u,i*8.109,.122,4.822)
    for(const t of [-1,1]){
      const u=2.8*t,v=50*s
      m.post(u,.018,v,12.328,.083,white,M.metal,9,.071)
      m.post(u,.031,v,1.851,.274,red,M.cloth,12)
      for(const h of [.097,.321,1.718])m.post(u,h,v,.066,.277,white,M.cloth,12)
      m.at(pose(u,1.034,v,s>0?Math.PI:0),()=>{
        for(let i=0;i<3;i++)letters(m,'URA'[i],[0,.406-i*.38,.281],[1,0],.348,.382,white)
      })
      prop(u,v,.275,12.38)
      for(const k of [50,57.35]){
        const b=34.13*t
        m.post(b,0,k*s,1.527,.034,amber,M.rubber,6)
        m.box(b+t*.208,1.361,k*s,.447,.287,.032,red,M.cloth)
      }
    }
    m.tube([-2.8,3,50*s],[2.8,3,50*s],.083,.083,white,M.metal,10,false)
  }
  mark(0,0,.115,1.17)
}

function floodlight(site,u,v,rotation){
  const {m,prop}=site
  prop(u,v,.595,26.4)
  m.at(pose(u,0,v,rotation),()=>{
    for(const s of [-1,1])for(const t of [-1,1]){
      const pt=i=>[s*(.801-i*.031),i*1.752,t*(.801-i*.031)]
      m.tube(pt(0),pt(14),.084,.055,steel,M.metal,5)
      for(let i=0;i<14;i++){
        const a=pt(i),b=pt(i+1)
        if(t===1)m.tube(a,[b[0],b[1],-b[2]],.036,.034,steel,M.metal,4,false)
        if(t===-1)m.tube(a,[-b[0],b[1],b[2]],.036,.034,steel,M.metal,4,false)
        m.tube(a,[s===t?-a[0]:a[0],a[1],s===t?a[2]:-a[2]],.034,.033,steel,M.metal,4,false)
      }
    }
    m.box(0,1.127,0,2.184,2.397,2.184,0xd3cdbc,M.plaster)
    m.box(0,24.25,-.388,4.404,.232,1.769,iron,M.metal)
    for(let i=-2;i<=2;i++)m.post(i*.834,23.61,0,3.966,.044,steel,M.metal,5)
    for(let i=0;i<4;i++){
      m.box(0,24.619+.65*i,0,4.611,.116,.061,steel,M.metal)
      for(let j=0;j<6;j++){
        m.box((j-2.5)*.775,24.619+.65*i,.256,.691,.515,.354,iron,M.metal)
        m.box((j-2.5)*.775,24.619+.65*i,.451,.604,.438,.056,white,M.lamp)
      }
    }
  })
}

function roof({m,rect,soffit}){
  soffit(44.357,0,16.559,6.373,3.687)
  m.box(42.952,13.734,0,17.844,.232,91.776,0xc0beba,M.metal)
  for(let i=0;i<=12;i++){
    const z=(i-6)*7.606
    for(const h of [12.042,13.577])m.box(42.961,h,z,17.94,.148,.166,iron,M.metal)
    for(let k=0;k<11;k++){
      const u=34.11+k*1.609
      m.tube([u,k%2?12:13.6,z],[u+1.609,k%2?13.6:12,z],.086,.087,steel,M.metal,5,false)
    }
    if(i===6)continue
    for(const u of [47.89,51.25]){
      const x=u+(u>50?0:-.47)
      m.tube([u,6.17,z],[x,13.48,z],.185,.184,i%2?rust:white,M.metal,8)
      m.tube([u,10.049,z],[x-3.102,13.48,z],.109,.107,rust,M.metal,5,false)
    }
  }
  for(const u of [34.11,38,42,45.55,48.98,51.737]){
    m.box(u,13.479,0,.084,.162,92.145,iron,M.metal)
    m.box(u,12.078,0,.089,.148,91.489,steel,M.metal)
  }
  for(let i=0;i<24;i++){
    const v=(i-11.5)*3.804
    m.box(34.15,12.865,v,.126,1.348,3.784,0x758384,M.metal)
    m.box(35.268,12.067,v,1.316,.289,.79,iron,M.metal)
    m.box(35.018,11.878,v,1.191,.094,.681,0xfef1d4,M.lamp)
  }
  for(const s of [-1,1]){
    // Rear enclosure and the service corridor through the middle.
    rect(50.91,24.434*s,1.41,42.68,9.027)
    m.box(50.91,4.407,24.434*s,1.393,9.501,42.665,cream,M.plaster)
    m.box(51.041,9.748,24.434*s,1.029,1.522,42.698,rust,M.metal)
    for(let i=0;i<10;i++){
      const v=(5.18+i*4.226)*s
      m.box(51.693,4.165,v,.332,8.379,.452,white,M.plaster)
      for(const h of [1.71,5.662]){
        m.box(51.626,h,v+1.989*s,.123,2.165,2.921,0x344354,M.window)
        for(let j=-1;j<2;j++)m.box(51.72,h,v+(1.989+.76*j)*s,.065,2.21,.049,white,M.metal)
      }
    }
  }
  m.box(51.129,8.247,0,1.203,8.415,6.183,cream,M.plaster)
  m.box(51.678,7.78,0,.458,2.472,40.551,rust,M.plaster)
  letters(m,'ESTADIO MUNICIPAL JUAN ROJAS',[51.953,7.762,0],[0,-1],38.752,2.114,white,null,M.backlit)
  m.box(44.357,3.985,0,16.559,.486,6.373,concrete,M.plaster)
  m.box(44.246,6.359,0,12.918,4.323,6.167,cream,M.plaster)
  m.box(37.735,6.395,0,.215,2.18,6.057,navy,M.metal)
  letters(m,'URA',[37.602,6.412,0],[0,1],4.189,2.144,white)
  for(const u of [38.165,42.871,47.577,51.28])m.box(u,3.701,0,.207,.097,3.989,white,M.light)
}

// Short stair flights are separate walkable strips. The sloping banks of
// seats remain obstacles, including along the sides of the pitch tunnel.
function seating(site){
  const {m,rect,city,p,y,a}=site
  const stairs=[11.408,26.424,41.44],from=3.128,to=45.537,halfAisle=1.006
  const material=[0x9a4443,0xba5755,0xb95953,0xab5556,0xc5786a,0xc58673,0xaba197]
  const rng=random(261997)
  const slices=[[from,stairs[0]-halfAisle],[stairs[0]+halfAisle,stairs[1]-halfAisle],
    [stairs[1]+halfAisle,stairs[2]-halfAisle],[stairs[2]+halfAisle,to]]
  const frontLevel=.707,top=frontLevel+rowCount*riser
  for(const s of [-1,1]){
    for(const [lo,hi] of slices){
      const v=(lo+hi)*s*.5,depth=hi-lo
      rect(43.389,v,13.418,depth,top+.138)
      m.box(43.044,.246,v,13.396,.893,depth,cream,M.plaster)
      for(let j=0;j<rowCount;j++){
        const u=edge+rowDepth*(j+.5),roof=frontLevel+(j+1)*riser
        m.box(u,roof*.5-.021,v,rowDepth+.004,roof+.04,depth,concrete,M.plaster)
        const n=Math.floor(depth/.493)
        for(let i=0;i<n;i++){
          const color=material[Math.floor(rng()*material.length)]
          const w=(lo+(i+.5)*depth/n)*s
          m.box(u+.021,roof+.128,w,.412,.12,.438,color,M.plaster)
          m.box(u+.23,roof+.26,w,.063,.355,.433,color,M.plaster)
        }
      }
      m.box(36.278,.718,v,.372,1.52,depth,0xe4ddcd,M.plaster)
      rect(36.277,v,.374,depth,1.538)
      const title=lo<4?'URA':lo<13?'UNIÓN RUGBY ALMERÍA':lo<28?'ALMERÍA':'URA'
      const color=lo<4||lo>28?red:navy
      m.box(36.04,.835,v,.115,1.129,depth-.075,color,M.metal)
      letters(m,title,[35.974,.827,v],[0,1],depth-.552,1.004,white)
      for(let i=0;i<=Math.ceil(depth/2.5);i++)m.post(36.3,1.423,(lo+depth*i/Math.ceil(depth/2.5))*s,.753,.032,rust,M.metal,6)
      m.box(36.28,2.139,v,.064,.076,depth,rust,M.metal)
    }
    for(const [index,aisle] of stairs.entries()){
      const v=s*aisle
      const first=36.098,run=end-first,n=38
      for(let j=0;j<n;j++){
        const x=first+(j+.5)*run/n,h=(j+1)*top/n
        m.box(x,h*.5-.032,v,run/n+.006,h+.065,2.013,concrete,M.plaster)
        m.floor(x-run/(2*n)+.044,h+.013,v,.077,1.996,j%4?white:amber,M.stripe)
      }
      city.addStep(...p(first+run*.5,v),run+.051,halfAisle*2,a,y,(u)=>Math.min(n,Math.max(1,
        Math.floor((u/run+.5)*n)+1))*top/n)
      for(const side of [-1,1]){
        const b=s*(aisle+side*.985)
        m.tube([first,.996,b],[end,top+.996,b],.043,.044,rust,M.metal,6)
        for(let j=0;j<=9;j++)m.post(first+run*j/9,top*j/9-.117,b,1.173,.042,rust,M.metal,5)
      }
      m.box(50.126,top+.862,v,.115,1.448,1.93,navy,M.plaster)
      letters(m,String(index+(s>0?4:1)),[50.049,top+.83,v],[0,1],1.832,1.161,white)
    }
    m.box(43.41,1.903,s*3.176,13.682,4.217,.343,cream,M.plaster)
    m.box(43.41,1.377,s*2.983,13.727,.267,.075,rust,M.plaster)
    for(let i=0;i<5;i++){
      const u=38.33+2.55*i
      m.box(u,1.353,2.958*s,1.557,2.83,.102,i%2?navy:iron,M.metal)
      m.box(u,1.248,2.887*s,1.236,.084,.093,steel,M.metal)
    }
    m.box(43.405,3.789,s*45.559,13.52,7.88,.17,cream,M.plaster)
    const v=s*46.866
    rect(44.142,v,12.827,3.17,8.094)
    m.box(44.142,3.956,v,12.827,8.094,3.154,cream,M.plaster)
    m.box(44.142,7.943,v,13.206,.289,3.476,rust,M.metal)
  }
}

function fencing(site){
  const {m,rect,prop}=site
  // The town retained the east stand. Mesh and low walls replace the old
  // western terrace and the southern end. Two broad openings stay free.
  const link=([x,z],[u,v],bank=0)=>{
    const d=Math.hypot(u-x,v-z),ang=Math.atan2(v-z,u-x),center=[(x+u)*.5,(z+v)*.5]
    const h=bank+.735
    rect(...center,d,.358,h+1.663,ang)
    m.at(pose(center[0],0,center[1],ang),()=>{
      m.box(0,h*.5-.381,0,d+.114,h+.762,.371,cream,M.plaster)
      m.box(0,h-.065,0,d+.126,.132,.426,white,M.plaster)
      for(const j of [.061,.779,1.557])m.box(0,h+j,0,d,.034,.036,iron,M.metal)
      for(let i=0;i<=Math.ceil(d/2.859);i++){
        const a=i/Math.ceil(d/2.859)
        m.post(d*(a-.5),h-.042,0,1.721,.045,iron,M.metal,5)
      }
      for(let i=0,n=Math.ceil(d/.277);i<=n;i++)m.box(d*(i/n-.5),h+.807,0,.017,1.527,.022,iron,M.metal)
    })
  }
  const front=[[50.36,48.08],[49.917,54.32],[47.81,59.135],[44.07,62.872],[38.592,64.68],
    [4.5,64.68],[-4.5,64.68],[-39.17,64.68],[-43.732,62.86],[-47.79,59.61],[-50.053,55.926],[-51.17,50.198],
    [-51.17,2.633],[-51.17,-2.633],[-51.17,-48.387],[-49.892,-54.739],[-46.92,-59.514],[-42.55,-63.582],
    [-37.745,-65.144],[37.602,-65.144],[43.091,-63.763],[47.322,-59.862],[50.408,-54.51],[50.408,-48.366]]
  for(let i=0;i<front.length-1;i++){
    if(i===5||i===12)continue
    link(front[i],front[i+1],i>=16&&i<=20?2.674:i>=14?1.32:0)
  }
  for(const s of [-1,1]){
    const u=4.52*s
    m.box(u,2.172,64.67,.531,4.881,.563,navy,M.metal)
    prop(u,64.67,.343,4.61)
    m.box(7.823*s,1.275,64.782,5.861,1.686,.251,navy,M.metal)
    letters(m,s>0?'ALMERÍA':'URA',[7.822*s,1.289,64.948],[1,0],5.275,1.149,white)
  }
  m.box(0,4.612,64.686,14.971,1.753,.678,red,M.metal)
  letters(m,'ESTADIO JUAN ROJAS',[0,4.622,65.065],[1,0],14.355,1.432,white)
  letters(m,'UNIÓN RUGBY ALMERÍA',[0,4.622,64.29],[-1,0],14.396,1.352,white)
  for(const s of [-1,1])for(const v of [-1,1]){
    const x=39.12*s,z=58.95*v
    floodlight(site,x,z,Math.atan2(x,-z))
  }
}

function amenities(site){
  const {m,p,city,bays,rect,tree,patch}=site
  // Team shelters and touchline seats along the open sideline.
  for(const s of [-1,1]){
    m.at(pose(-39.917,0,11.38*s),()=>{
      m.box(-.804,1.069,0,.079,2.259,8.67,0x536e7b,M.glass)
      m.box(.009,2.159,0,1.849,.158,8.756,navy,M.metal)
      for(let i=-6;i<=6;i++){
        m.box(.014,.416,i*.635,.483,.168,.553,red,M.plaster)
        m.box(-.185,.584,i*.635,.128,.449,.553,rust,M.plaster)
      }
      m.box(-.119,.197,0,.341,.359,8.478,steel,M.plaster)
      for(const t of [-1,1]){
        m.box(.028,1.093,4.299*t,1.784,2.167,.077,0x546372,M.glass)
        m.post(.91,-.153,4.294*t,2.327,.057,steel,M.metal,6)
      }
    })
    rect(-39.917,11.38*s,1.811,8.826,2.313)
    for(let j=0;j<5;j++)tree(-55.45,s*(17.82+j*6.834),'tree',6.533+j%3)
    const u=3.82*s
    m.post(u,0,-62.009,6.458,.157,steel,M.metal,7)
    rect(u,-62.009,.343,.337,6.46)
  }
  m.box(0,5.744,-62.085,10.865,4.067,.33,black,M.metal)
  letters(m,'URA       VISITANTE',[0,6.955,-61.878],[1,0],10.076,1.021,white)
  letters(m,'0    00.00    0',[0,5.032,-61.832],[1,0],9.589,2.245,amber,null,M.signLED)
  patch(6.7,79.86,70.56,20.407,0x797a77,M.road)
  bays(-16.88,72.139,Math.PI,8,2.543)
  bays(22.716,73.317,Math.PI,13,2.565)
  bays(6.911,89.038,0,21,2.549)
  for(const v of [3.99,46.6,67.1,88.39])tree(53.986,v,'lamp',6.55)
  city.entrances.set(26,{...places[26],p:p(0,0),access:p(0,77.13),face:p(0,62),pitch:-.016,carAccess:p(57.371,23.61)})
}

export function juanRojas(world){
  const [x,z,a]=origin
  world.city.land.platform(x,z,51.924,65.452,a,7.21)
  forecourt(world,origin,site=>{
    field(site)
    fencing(site)
    seating(site)
    roof(site)
    amenities(site)
  },122,1123)
}
