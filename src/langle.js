import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, pose, offset } from './math.js'
import { framed, frontage, prism } from './facade.js'
import { letters } from './lettering.js'
import { bikeRack } from './bicycle.js'
import { places } from './almeria.js'
import { estacionLangle, entradaBarcelona } from './barcelona-plan.js'
import { panel } from './viviendas.js'
import { marquesina, cubierta, darsenas, verjas, zocalo } from './langle-detalles.js'

const ivory=0xffefd5,cream=0xfff8ea,peach=0xe7bdac,pink=0xd6ac97,granite=0x996c5e
const iron=0x32353a,bronze=0xad702a,stone=0xbeb3a4
// Centro de la cuerda en el chaflán. La fachada no es un arco simétrico.
// Interpolar las dos ramas a partir del levantamiento del Catastro.
const arco=[[-9.68,0],[-9.3,-.2],[-6.8,-.99],[-3.8,-1.63],[-1.2,-2.01],
  [.67,-2.07],[3.59,-1.86],[5.35,-1.59],[6.99,-1.08],[9.68,0]]
function bow(u){
  const i=arco.findIndex(([x],j)=>j && x>=u-.0001)
  const [a,b]=arco[i-1],[x,z]=arco[i]
  return [u,b+(z-b)*(u-a)/(x-a)]
}

function dial(m){
  m.box(0,0,-.04,1.533,1.542,.134,ivory,M.marble)
  for(const [z,r,c] of [[.027,.743,cream],[.115,.687,iron],[.16,.62,cream]])
    m.tube([0,0,z],[0,0,z+.049],r,r,c,M.plaster,44)
  const p=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r,.22]
  for(let i=0;i<60;i++){
    const a=TAU*i/60
    m.tube(p(a,.596),p(a,.559),.006,.006,iron,M.metal,4)
    if(i%5===0)letters(m,String(i/5||12),p(a,.452),[1,0],.166,.149,iron)
  }
  m.tube([0,0,.2],[0,0,.304],.043,.038,iron,M.metal,10)
}

function lattice(m,u,h,w,t){
  m.box(u,h,.044,w+.245,t+.244,.094,peach,M.plaster)
  m.box(u,h,.102,w,t,.058,0x414044,M.window)
  const n=Math.round(w/.262),stride=w/n
  for(let i=0;i<=n;i++)m.box(u-w*.5+i*stride,h,.155,.066,t+.086,.085,cream,M.metal)
  for(let i=-3;i<=3;i++)m.box(u,h+t*i/6,.165,w+.093,.06,.085,cream,M.metal)
}

function cornerWindows(m,w){
  m.box(0,8.516,.044,1.937,6.052,.114,pink,M.plaster)
  m.box(0,8.516,.095,1.73,5.854,.157,ivory,M.plaster)
  for(const h of [6.668,10.36])framed(m,0,h,.179,1.41,1.847)
  m.box(0,4.582,.128,w,.72,.291,peach,M.plaster)
  m.box(0,4.98,.166,w,.11,.364,cream,M.plaster)
  m.box(0,12.95,.067,w,.137,.218,stone,M.marble)
  m.box(0,.381,.05,w,1.28,.132,granite,M.marble)
  lattice(m,0,1.83,w-1.42,1.833)
}

function wing(m,w){
  m.box(0,.324,.04,w,1.493,.13,granite,M.marble)
  m.box(0,8.71,.074,w,.171,.196,peach,M.plaster)
  m.box(0,8.944,.086,w,.247,.271,cream,M.plaster)
  const groups=w>19?2:1,size=w/groups
  for(let i=0;i<groups;i++){
    const u=(i+.5)*size-w/2
    m.box(u,5.75,.041,size-1.21,2.471,.115,pink,M.plaster)
    m.box(u,5.762,.105,size-1.594,2.102,.066,ivory,M.plaster)
    const n=Math.max(5,Math.round((size-1.823)/1.278)),paso=(size-1.823)/n
    for(let j=0;j<n;j++){
      const v=u+(j-(n-1)/2)*paso
      framed(m,v,5.776,.158,paso*.842,1.897)
      m.box(v-paso/2,5.777,.259,.206,1.969,.336,ivory)
      verjas(m,v,1.141,.089,paso-.147,1.944)
    }
    m.box(u,4.497,.128,size-1.14,.11,.311,cream,M.plaster)
  }
}

function stairs(m,w){
  m.box(0,.309,.062,w,1.228,.165,granite,M.marble)
  m.box(0,8.827,.054,w-2.055,8.955,.118,pink,M.plaster)
  m.box(0,8.827,.122,w-2.518,8.519,.121,cream,M.plaster)
  m.box(0,8.827,.185,w-2.919,8.086,.072,0x586165,M.window)
  for(let i=-2;i<=2;i++)m.box(i*.29,8.827,.249,.038,8.093,.101,peach,M.plaster)
  for(let i=-10;i<=10;i++)m.box(0,8.827+i*.394,.249,1.39,.039,.096,peach,M.plaster)
  m.box(0,13.967,.107,w,.098,.244,stone,M.marble)
  m.box(0,1.327,.055,2.228,3.015,.113,pink,M.plaster)
  lattice(m,0,1.483,1.539,2.578)
  m.box(0,3.487,.148,2.566,.412,.322,peach,M.plaster)
  m.box(0,3.754,.196,2.746,.11,.413,cream,M.marble)
}

function concave(m){
  const n=15,step=19.36/n
  for(let i=0;i<n;i++){
    const start=-9.68+i*step
    frontage(m,bow(start),bow(start+step),w=>{
      const end=i===0||i===n-1
      panel(m,0,4.562,.04,w+.032,8.391,peach,M.plaster)
      panel(m,0,7.757,.16,w+.035,1.537,peach,M.plaster)
      for(const h of [6.68,10.418]){
        if(!end){
          m.box(0,h,.032,w+.035,2.247,.071,0x997d6b,M.plaster)
          framed(m,0,h-.065,.109,w-.135,1.826,cream,0x556677)
          m.box(-w*.5,h,.155,.173,2.057,.394,ivory,M.plaster)
          for(const d of [.873,.674])panel(m,0,h-d,.369,w+.026,.035,0x7d7772,M.metal)
          if(h>8 && [2,3,7,9,12].includes(i))panel(m,0,h+.269,.208,w-.157,.534,0xcacbc1,M.shutter)
        }
        m.box(0,h-1.042,.157,w+.019,.127,.361,cream,M.plaster)
        m.box(0,h+1.431,.151,w+.019,.699,.325,ivory,M.plaster)
      }
      m.box(0,5.074,.146,w+.035,1.07,.343,ivory,M.plaster)
      m.box(0,4.643,.022,w+.029,.145,.673,peach,M.plaster)
      m.box(0,12.91,.121,w+.04,.139,.329,stone,M.marble)
      if(end)m.box(0,8.616,.195,w-.036,8.382,.389,peach,M.plaster)
    })
  }
  m.at(pose(0,8.544,-1.814),()=>dial(m))
}
function station(world,m,d,y){
  const {city}=world,real=city.survey
  const [x,z,yaw]=estacionLangle(real),point=(u,v)=>offset([x,z],u,v,yaw)
  const post=(u,v,r,h)=>city.prop('wall',...point(u,v),yaw,r,h)
  const volume=(polygon,top,color=ivory)=>{
    prism(m,polygon,-1.267,top,color)
    city.solidShape(polygon.map(p=>point(...p)),top)
  }
  const left=[-9.68,0],right=[9.68,0],west=[-12.35,-2.77],east=[13.22,-3.8]
  const stepsA=[-15.32,-5.84],stepsB=[16.15,-6.94],endA=[-22.36,-13.11],endB=[45.79,-38.75]
  const elbow=[32.45,-24.43],next=[35.38,-27.59]
  const curva=[endA,[-22.67,-13.44],[-23.68,-16.49],[-23.83,-18.02],[-23.78,-19.23],[-23.57,-20.08],
    [-23.36,-20.59],[-22.65,-21.42],[-21.28,-22.53],[-20.25,-22.8],[-18.92,-22.99],[-17.89,-22.8],[-15.78,-21.61]]
  volume([...curva,
    [3.25,-21.28],[7.33,-25.67],[9.96,-23.19],[8.4,-5.128],[-8.37,-4.196]],4.847,peach)
  volume([stepsA,endA,[-15,-20.46],[-10.32,-20.5],[-5.39,-15.57]],9.127)
  // La crujía hacia Gregorio Marañón se acorta en el plano aproximado
  // para no invadir la calzada transversal de Marqués de Comillas.
  const final=real?elbow:[29.973,-21.767]
  const curvaRonda=[[24.3,-38.65],[27.08,-40.72],[30.25,-42.14],[34.33,-42.88],
    [38.48,-42.54],[42.38,-41.13],endB]
  if(real){
    const plaza=[[49.46,-42.7],[45.72,-45.47],[38.59,-48.12],[34.51,-48.51],[31.03,-47.79],
      [24.26,-43.56],[22.47,-42.29],[7.33,-25.67]]
    volume([endB,...plaza,[9.96,-23.19],...curvaRonda.slice(0,-1)],4.875,ivory)
    darsenas(m,d,plaza,[[9.96,-23.19],...curvaRonda])
  }
  volume([stepsB,[6.13,-16.36],[3.25,-21.28],[7.33,-25.67],[9.96,-23.19],...(real?curvaRonda:[[18.211,-30.131],final])],9.127,peach)
  volume([west,stepsA,[-11.53,-9.56],[-8.42,-6.44]],14.05)
  volume([east,[9.23,-7.56],[12.14,-10.69],stepsB],14.05)
  if(real)volume([elbow,[28.77,-28.4],[31.44,-31.26],next],11.351)
  const back=[east,[9.23,-7.56],[-8.42,-6.44],west]
  volume([...back,left,[-8.646,-4.271],[8.646,-4.271],right],4.418)
  for(const s of [-1,1]){
    const arcoBajo=[[3.152,-3.809],[3.411,-3.158],[4.176,-2.785],[9.147,-2.785],[8.646,-4.271],[3.152,-4.271]]
    city.solidShape(arcoBajo.map(([u,v])=>point(s*u,v)),4.314)
  }
  const upper=[...back,left,...Array.from({length:15},(_,i)=>bow(-9.68+19.36*(i+1)/15))]
  prism(m,upper,4.359,13.021,ivory,M.plaster,0xc1aa98,true)
  for(const [start,end] of [[endA,stepsA],[stepsB,final]])frontage(m,start,end,w=>wing(m,w))
  if(real)frontage(m,next,endB,w=>zocalo(m,w))
  for(const [start,end] of [[stepsA,west],[east,stepsB]])frontage(m,start,end,w=>stairs(m,w))
  if(real)frontage(m,elbow,next,w=>m.at(pose(0,-2.682,0),()=>stairs(m,w)))
  for(const [start,end] of [[west,left],[right,east]])frontage(m,start,end,w=>cornerWindows(m,w))
  concave(m)
  marquesina(m,d,post,(a,b)=>{
    const [u,v]=[(a[0]+b[0])/2,(a[1]+b[1])/2]
    city.solid(...point(u,v),1.6,.067,yaw+Math.atan((b[1]-a[1])/(b[0]-a[0])),1.037)
  })
  cubierta(m,d,curva,real)
  city.addCeiling(...point(0,-2.109),19.135,4.158,yaw,y+4.311)
  const add=bikeRack(city,'Antigua estación')
  for(let i=0;i<3;i++){
    const u=-8.115+1.049*i
    m.at(pose(u,.154,-1.516,1.317),()=>add(m.transform,[0x48586e,0xb9431f,0x667356][i]))
    post(u,-1.56,.459,1.048)
    for(const signo of [-1,1])d.post(u-.368,-.032,-1.52+signo*.423,.811,.027,iron,M.metal,6)
    d.box(u-.368,.764,-1.52,.052,.054,.894,iron,M.metal)
  }
  world.clock(x,y+8.544,z,-1.565,yaw,.62)
}

// Los aros cortan en diagonal la silueta de los dos marcos de acero.
function sculpture(m){
  const oxides=[0x724a3b,0x563832,0x895746,0x58372d]
  m.post(0,1.161,0,.427,3.719,stone,M.marble,44)
  m.post(0,1.583,0,.176,3.536,cream,M.marble,44)
  m.at(pose(0,5.108,0,.528),()=>{
    for(const s of [-1,1]){
      const d=s*1.795
      for(const k of [-1,1]){
        m.box(3.022*k,0,d,.638,6.758,.196,oxides[0],M.metal)
        m.box(0,3.04*k,d,5.411,.658,.196,oxides[1],M.metal)
        m.box(3.18*s,3.186*k,0,.315,.361,3.643,oxides[1],M.metal)
      }
      m.at(pose(0,0,s*1.287,0,0,-.766),()=>{
        for(let i=0;i<60;i++){
          const a=i/60*TAU,b=(i+1)/60*TAU
          const p=(angle,j)=>{
            const r=(j===0||j===3)?4.183:3.627
            return [r*Math.cos(angle),r*Math.sin(angle)*.486,(j<2?-.215:.215)+2.062*Math.sin(angle)]
          }
          for(let j=0;j<4;j++)m.quad(p(a,j),p(b,j),p(b,(j+1)%4),p(a,(j+1)%4),oxides[j],M.metal)
        }
      })
    }
  })
}

function plaza(world){
  const {city}=world,entrada=entradaBarcelona(city.survey),[x,z]=entrada.p
  const y=city.land.base(x,z)-(city.survey?.472:.133),m=new LandmarkMesh()
  m.at(pose(x,y,z),()=>{
    m.post(0,-.637,0,.724,9.457,stone,M.marble,72)
    m.post(0,.086,0,.123,9.311,0x81a443,M.grass,72)
    m.post(0,.199,0,.861,7.897,0xd4cabe,M.marble,72)
    m.post(0,1.058,0,.175,8.013,cream,M.marble,72)
    m.post(0,1.231,0,.048,7.698,0x348e9b,M.water,72)
    sculpture(m)
    for(let i=0;i<22;i++){
      const a=i/22*TAU
      m.at(pose(0,0,0,a),()=>{
        const water=t=>[0,1.315+3.446*t*(1-t),7.293-3.277*t]
        m.post(0,1.274,7.293,.161,.079,bronze,M.metal,6)
        for(let j=0;j<9;j++)m.tube(water(j/9),water((j+1)/9),.048,.038,0xcdeff7,M.jet,5,false)
        m.ellipsoid(0,1.297,4.02,.216,.121,.283,0xbbecff,M.jet,6,3)
      })
    }
    // La franja verde tiene macizos bajos y arbustos aislados.
    for(let i=0;i<14;i++){
      const a=i/14*TAU
      m.at(pose(0,0,0,a),()=>{
        if(i%2)m.ellipsoid(0,.554,8.589,.486,.495,.478,0x597531,M.grass,8,6)
        for(let j=0;j<4;j++){
          const x=(j-1.5)*.417
          m.ellipsoid(x,.36,8.645,.312,.217,.34,0x658130,M.grass,6,3)
          for(const s of [-1,1])m.ellipsoid(x+.094*s,.518,8.62-s*.114,.147,.079,.151,
            i%3?0xbc4637:0xffe6c6,M.plaster,5,3)
        }
      })
    }
  })
  city.prop('wall',x,z,0,8.028,1.247)
  city.prop('wall',x,z,0,3.862,8.611)
  world.attachLandmark(x,z,m,14,491,.87)
  city.entrances.set(27,{...places[27],...entrada})
}
export function* antiguaEstacion(world){
  const [x,z,yaw]=estacionLangle(world.city.survey),y=world.city.land.base(x,z)-.034
  const m=new LandmarkMesh(),d=new LandmarkMesh(),frame=pose(x,y,z,yaw)
  m.at(frame,()=>d.at(frame,()=>station(world,m,d,y)))
  const centro=offset([x,z],6,-19,yaw)
  world.attachLandmark(...centro,m,55,861,.48)
  world.attachLandmark(...centro,d,55,145,.43,false)
  yield
  plaza(world)
}
