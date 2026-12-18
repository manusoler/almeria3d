import { design } from './bus-types.js'
import { M, Mesh } from './mesh.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'

const grey=0x465059, dark=0x181e24, rubber=0x1f2328, yellow=0xf2bc30, cream=0xf5f2eb

export function drivingDesk(m,front,operated=false){
  const z=front+.622,x=-.705
  m.box(-.556,1.103,front+.399,1.038,.226,.648,grey,M.rubber)
  m.box(-.602,1.211,front+.331,1.159,.27,.54,dark,M.rubber)
  m.box(-.547,1.368,front+.248,1.17,.094,.355,grey,M.plaster)
  m.box(-.705,1.38,front+.399,.808,.295,.141,rubber,M.rubber)
  m.box(-.705,1.407,front+.478,.732,.192,.023,0x151f2b,M.glass)
  // Instrument binnacle, stepped console and two rows of lighted keys.
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const a=i/14*4.44-2.22
      m.box(x+s*.215+Math.sin(a)*.078,1.414+Math.cos(a)*.078,front+.495,.009,.009,.003,
        i>11?0xfe3020:0xcddfff,M.light)
    }
    const a=1.36*s
    if(!operated)m.tube([x+s*.215,1.414,front+.496],[x+s*.215+Math.sin(a)*.066,1.414+Math.cos(a)*.066,front+.497],.005,.002,0xf64b23,M.light,5)
  }
  m.tube([x,1.073,front+.582],[x,operated?1.391:1.501,operated?front+.716:z],.05,.03,dark,M.rubber,8)
  if(operated){
    m.box(x,1.414,front+.499,.227,.157,.012,0x0d1822,M.rubber)
    letters(m,'SURBUS',[x,1.4,front+.506],[1,0],.141,.03,0x90dfea,null,M.signLED)
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const n=i*25
      const a=i/4*3.54-1.77
      letters(m,String(n),[x+s*.215+Math.sin(a)*.055,1.414+Math.cos(a)*.055,front+.499],[1,0],.028,.013,0xb7d3de,null,M.signLED)
    }
  }else{
    const p=a=>[x+.193*Math.cos(a),1.481+.109*Math.sin(a),z-.142*Math.sin(a)]
    for(let i=0;i<24;i++)m.tube(p(i*TAU/24),p((i+1)*TAU/24),.017,.017,rubber,M.rubber,7,false)
    for(const a of [0,Math.PI,4.71])m.tube([x,1.467,z],p(a),.044,.021,grey,M.metal,6)
    m.ellipsoid(x,1.484,z,.094,.053,.069,grey,M.rubber,10,5)
  }
  for(let i=0;i<2;i++)for(let j=0;j<5;j++){
    m.box(-.297+j*.053,1.303+i*.055,front+.615,.046,.039,.037,dark,M.rubber)
    m.box(-.297+j*.053,1.303+i*.055,front+.635,.023,.012,.007,j===3?0xffbb39:0x9ddee8,M.light)
  }
  // Ticket console, folding guard rail and the card reader facing the aisle.
  m.post(.065,.319,front+.55,.911,.031,0x9c9b95,M.metal,8)
  m.box(.093,1.253,front+.476,.337,.31,.361,0x344452,M.rubber)
  m.box(.098,1.296,front+.668,.279,.153,.036,0x273342,M.glass)
  if(operated){
    const t=front+.694
    m.quad([-.039,1.222,t],[.231,1.222,t],[.231,1.368,t],[-.039,1.368,t],cream,M.dashboard)
  }else{
    letters(m,'ALMERÍA',[.098,1.329,front+.689],[1,0],.243,.056,0xbbebfb,null,M.signLED)
    m.box(.095,1.277,front+.689,.177,.003,.003,0x35d289,M.light)
  }
  for(let j=0;j<4;j++)m.box(.011+j*.056,1.157,front+.661,.044,.023,.044,j===2?yellow:dark,M.rubber)
  m.box(.356,1.34,front+1.797,.182,.217,.024,0x1d303b,M.rubber)
  m.box(.356,1.358,front+1.813,.146,.114,.017,0x1a4657,M.glass)
  m.box(.355,1.308,front+1.825,.099,.009,.004,0x86ef81,M.light)
  m.tube([.34,1.125,front+1.688],[-.278,1.125,front+1.688],.021,.021,yellow,M.metal,8)
  m.post(-.266,.327,front+1.69,1.597,.024,grey,M.metal,8)
  m.box(-.768,1.281,front+1.465,.862,.647,.075,0x405773,M.cloth)
  for(const s of [-1,1])m.post(-.768+s*.394,.6,front+1.467,1.037,.022,grey,M.metal,7)
  m.box(-.749,1.28,front+1.513,.461,.36,.017,cream,M.plaster)
  m.box(-.749,1.374,front+1.526,.461,.172,.012,0xc52927,M.plaster)
  letters(m,'SURBUS',[-.749,1.379,front+1.536],[1,0],.419,.121,cream)
  letters(m,'ALMERÍA',[-.749,1.191,front+1.534],[1,0],.385,.102,dark)
  const drop=operated?.083:0
  m.tube([-.519,2.597,front+.54],[-.359,2.223-drop,front+.62-drop],.019,.02,dark,M.metal,7)
  m.at(pose(-.375,2.173-drop,front+.594-drop,-.28),()=>{
    m.box(0,0,0,.423,.172,.069,grey,M.rubber)
    m.box(0,0,.035,.385,.142,.019,0x7d939a,M.chrome)
    if(operated)m.quad([-.192,-.071,.046],[.192,-.071,.046],[.192,.071,.046],[-.192,.071,.046],0xb8c1be,M.mirror,[.185,.49,.815,.01])
  })
  // Front passenger information display, mounted below the ceiling.
  const a=front+.37
  for(const u of [.071,.887])m.post(u,2.372,a,.247,.037,dark,M.rubber,8)
  m.box(.489,2.318,a,1.094,.254,.123,grey,M.metal)
  m.box(.489,2.318,a+.062,1.072,.232,.021,0x101419,M.rubber)
  m.box(.489,2.318,a+.074,1.011,.185,.008,0x101417,M.plain)
  for(let k=0;k<2;k++){
    const u=.279+k*.211
    m.tube([u,2.605,a+.028],[u,2.508,a+.028],.066,.062,grey,M.metal,8)
  }
  const button=(u,z)=>{
    m.box(u,1.446,z,.079,.153,.104,yellow,M.plaster)
    m.box(u-.03,1.446,z,.049,.097,.083,0xc82322,M.plaster)
    letters(m,'STOP',[u-.056,1.448,z],[0,1],.083,.028,cream)
  }
  button(1.055,front+1.618)
}

export function informationDisplay(renderer,v,cache){
  const label=v.requested?'PARADA SOLICITADA':v.displayName||'ALMERÍA'
  const key=Number(v.articulated)+' '+v.line+' '+label
  if(!cache.has(key)){
    const m=new Mesh()
    const b=design(v)
    const z=(b.desk?0:b.start)+.454
    const led=(t,x,y,w,h,c)=>letters(m,t,[x,y,z],[1,0],w,h,c,null,M.signLED)
    led('L'+v.line,.118,2.314,.208,.125,0xffcf54)
    led(v.requested?'SURBUS':'PRÓXIMA PARADA',.611,2.36,.652,.046,0xe6ecff)
    led(label,.611,2.282,.689,.077,v.requested?0xff5841:0xffbd3d)
    if(cache.size>=8){
      const first=cache.keys().next().value
      renderer.free(cache.get(first))
      cache.delete(first)
    }
    cache.set(key,renderer.upload(m))
  }
  return cache.get(key)
}

// Mount the driver's repeater above the wheel rim. Only the stop and door
// indications change here. The speed digits use the existing gauge atlas.
export function driverDisplay(r,c,cache){
  const w=c.work
  const open=c.door>.01 || w.opened
  const status=w.exchange?'EMBARQUE':open?'PUERTAS':w.signal?'SEMÁFORO':w.waiting?'PARADA':c.requested?'AVISO':w.assist?'LÍNEA':'MANUAL'
  const name=c.displayName||'ALMERÍA'
  const state=[status,c.line,name].join(':')
  if(cache.state===state)return cache.mesh
  if(cache.mesh)r.free(cache.mesh)
  const m=new Mesh()
  const color=open?0xff9f50:w.signal?0xff6645:c.requested?0xff6653:0x61e3ba
  const label=(t,x,y,w,h,tint=0xe0f3ff)=>letters(m,t,[x,y,.019],[1,0],w,h,tint,null,M.signLED)
  m.box(0,0,-.024,.394,.153,.083,0x1a232b,M.rubber)
  m.box(0,0,.007,.377,.134,.021,0x0d1d2b,M.rubber)
  m.box(-.041,0,.018,.002,.111,.001,0x557483,M.light)
  label('KM/H',-.111,-.037,.069,.021,0x9cbfca)
  label('L'+c.line,-.002,.031,.061,.038,0xffcf58)
  label(status,.104,.033,.133,.026,color)
  const text=name.replace(/Avenida (del? |del |de la )?/i,'Av. ').replace(/Parque (del |de la )?/i,'P. ')
  label(text.length>20?text.slice(0,18)+'…':text,.074,-.028,.206,.029)
  cache.state=state
  cache.mesh=r.upload(m)
  return cache.mesh
}
