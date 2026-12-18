import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { places } from './almeria.js'
import { washTunnel } from './tunnel.js'

const white=0xf5f4ed,blue=0x16458b,red=0xc52c33,metal=0xa7aeb1,black=0x252932
const orange=0xf2bc2d,green=0x10936a
function nozzle(m,x,s,paint){
  // The hose hangs back down on the same side as the dispenser.
  const path=[[.89,1.98],[1.113,1.823],[1.197,1.25],[1.196,.721],[1.13,.46],[.96,.386],
    [.864,.524],[.818,.94],[.745,1.254]]
  for(let i=1;i<path.length;i++){
    const p=j=>[x,path[j][1],s*path[j][0]]
    m.tube(p(i-1),p(i),.024,.024,0x1d1d21,M.rubber,6,false)
  }
  m.tube([x,1.139,s*.758],[x,1.414,s*.679],.044,.051,paint,M.plaster,7)
  m.tube([x,1.414,s*.679],[x,1.443,s*.485],.036,.025,metal,M.chrome,7)
  m.box(x,1.323,s*.752,.079,.084,.144,paint,M.metal)
}

export function dispenser(m,index,accent=blue){
  const n=2*index+1
  m.box(0,-.038,0,1.136,.398,4.35,0xc0c1ba,M.tile)
  for(const s of [-1,1]){
    m.post(0,-.237,2.175*s,.398,.568,red,M.metal,14)
    m.box(s*.494,.088,0,.165,.144,4.45,white,M.plaster)
    for(let i=-1;i<=1;i++)m.box(s*.507,.086,i*1.448,.153,.149,.71,red,M.plaster)
    m.post(0,.15,2.256*s,.69,.077,0x6a7280,M.metal)
    for(let j=0;j<2;j++)m.post(0,.521+j*.191,2.256*s,.075,.079,orange,M.plaster)
  }
  m.box(0,2.264,1.447,.461,4.586,.493,white,M.metal)
  m.box(0,1.215,1.447,.493,2.305,.554,accent,M.metal)
  m.box(0,.596,0,.612,.898,1.198,accent,M.metal)
  m.box(0,1.589,0,.583,1.09,1.119,white,M.metal)
  m.box(0,2.214,0,.688,.246,1.632,accent,M.metal)
  for(const s of [-1,1]){
    m.at(pose(0,0,0,-s*Math.PI/2),()=>{
      m.box(0,1.588,.301,.75,.688,.071,black,M.metal)
      m.box(-.113,1.61,.337,.452,.459,.037,0x728379,M.glass)
      for(let j=0;j<2;j++)letters(m,'0.00',[-.118,1.687-.136*j,.36],[1,0],.273,.105,white,null,M.signLED)
      m.box(.224,1.692,.346,.161,.097,.022,0xd3dccf,M.plaster)
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.box(.171+i*.047,1.604-j*.056,.349,.035,.038,.019,j===2?green:metal,M.metal)
      m.box(0,1.108,.332,1.12,.132,.066,metal,M.chrome)
      m.box(-.249,.86,.319,.457,.36,.049,green,M.metal)
      letters(m,'95',[-.249,.861,.354],[1,0],.315,.17,white)
      m.box(.249,.86,.319,.457,.36,.049,black,M.metal)
      letters(m,'A',[.249,.861,.354],[1,0],.315,.17,white)
      letters(m,'GASOLINA    DIÉSEL',[0,2.215,.353],[1,0],1.29,.135,white)
      m.box(-s*1.458,3.664,.254,1.39,.863,.113,accent,M.metal)
      letters(m,String(n+Number(s>0)),[-s*1.454,3.675,.322],[1,0],.997,.607,white)
    })
    nozzle(m,.247*s,-1,green)
    nozzle(m,.247*s,1,black)
  }
  m.post(0,.14,-1.712,.619,.13,red,M.metal)
  m.post(0,.734,-1.712,.031,.079,black,M.rubber)
  m.box(0,.794,-1.693,.024,.064,.186,black,M.metal)
}

function canopy(m,storeSign){
  m.box(0,5.183,0,33.261,1.013,7.764,blue,M.metal)
  m.box(0,5.656,0,33.331,.097,7.868,white,M.metal)
  m.box(0,4.65,0,33.306,.107,7.847,red,M.metal)
  m.box(0,4.594,0,33.155,.09,7.721,0xe6e1d7,M.metal)
  for(let i=-14;i<=14;i++){
    m.box(i*1.116,4.538,0,.031,.037,7.59,metal,M.metal)
    if(i%2===0)for(const s of [-1,1])
      m.box(i*1.116,4.512,s*2.452,.943,.086,.341,0xfef5de,M.lamp)
  }
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      storeSign(m,10.784,5.153,4.218,3.439)
      letters(m,'Gasolinera',[-12.22,5.192,3.904],[1,0],5.85,.53,white,null,M.signLED)
    })
    m.at(pose(0,0,0,s*Math.PI/2),()=>letters(m,'Carrefour',[0,5.17,16.666],[1,0],5.398,.743,white,null,M.signLED))
  }
}

function checkout(m,storeSign,city){
  const origin=[1895.81,-219.14],a=.543
  const y=city.land.base(...origin)
  m.at(pose(origin[0],y,origin[1],a),()=>{
    m.box(0,.174,0,4.724,1.95,4.816,blue,M.metal)
    m.box(0,1.862,0,4.621,1.615,4.74,0x597379,M.window)
    for(const s of [-1,1])for(const t of [-1,0,1]){
      m.box(s*2.336,1.862,t*2.342,.107,1.629,.118,metal,M.metal)
      m.box(t*2.33,1.862,s*2.359,.107,1.629,.118,white,M.metal)
    }
    m.box(0,2.788,0,5.119,.32,5.356,white,M.metal)
    m.box(0,3.174,0,5.001,.585,5.235,blue,M.metal)
    storeSign(m,0,3.15,2.923,2.238)
    m.box(-2.405,1.067,0,.429,.083,3.952,white,M.metal)
    m.box(0,1.067,-2.496,3.85,.083,.46,white,M.metal)
  })
  city.solid(...origin,4.671,4.797,a,3.58)
}

function shelter(m,city,x,z,d){
  const a=.548,y=city.land.base(x,z)
  m.at(pose(x,y,z,a),()=>{
    m.box(0,3.184,0,9.957,.188,d,0xcaccbe,M.metal)
    m.box(0,3.296,0,10.204,.133,d+.187,white,M.metal)
    for(const s of [-1,1])m.box(s*5.122,3.148,0,.18,.373,d,blue,M.metal)
    const n=Math.floor(d/2.5)
    for(let i=0;i<n;i++){
      const v=d*((i+.5)/n-.5)
      if(i%2===0){
        m.box(0,1.032,v,.267,4.32,.196,0x55575a,M.metal)
        m.box(0,.813,v,.298,.566,.222,orange,M.metal)
        m.box(0,2.977,v,9.857,.154,.15,metal,M.metal)
        city.prop('wall',...offset([x,z],0,v,a),a,.146,3.46)
      }
      for(const s of [-1,1]){
        const p=offset([x,z],2.642*s,v,a)
        if((i*3+Math.round(x)+s)%4===1 || city.net.surface(...p,1.546) || city.collision(...p,1.275))continue
        const b=a+s*Math.PI/2
        if(![-1.42,1.42].every(j=>!city.net.surface(...offset(p,0,j,b),.932,true)))continue
        city.prop('parked',...p,b,1.26,1.53,(i*2+(s>0?5:3))%12)
      }
    }
  })
}

export function petrol(world,storeSign){
  const {city}=world,m=new LandmarkMesh()
  const x=1881.74,z=-228.07,a=.252
  const y=city.land.platform(x,z,17.26,4.1,a,5.34)
  m.at(pose(x,y,z,a),()=>canopy(m,storeSign))
  for(const [i,[u,v]] of [[1871.206,-230.87],[1881.765,-227.5],[1891.13,-225.034]].entries()){
    const yaw=.54
    m.at(pose(u,y,v,yaw),()=>dispenser(m,i))
    city.solid(u,v,1.06,5.054,yaw,4.576)
  }
  checkout(m,storeSign,city)
  for(const p of [[1829.81,-263.53,10.443],[1843.53,-259.81,15.557],[1856.11,-251.52,15.666]])
    shelter(m,city,...p)
  world.attachLandmark(1863,-245,m,65,521,.38)
  washTunnel(world)
  city.entrances.set(77,{...places[77],access:[1892.583,-249.287],face:[1881.4,-229.13],pitch:-.051,
    carAccess:[1915.06,-258.93],roadside:[1897.42,-263.623,.073],wash:true})
}
