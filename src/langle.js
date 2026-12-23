import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, pose, offset, random } from './math.js'
import { framed, frontage, prism } from './facade.js'
import { letters } from './lettering.js'
import { bikeRack } from './bicycle.js'
import { places } from './almeria.js'

const ivory=0xffedd6,cream=0xfff8ea,peach=0xe6bfa6,pink=0xd4a292,granite=0x9c6f5c
const iron=0x32353a,bronze=0xad702a,steel=0x53463f,stone=0xbeb3a4
// Origin at the midpoint of the chord of the recessed corner of the station.
// Profile and the two separate staircases follow the heights of the wings.
const x=675.375,z=365.53,yaw=-.30199
const point=(u,v)=>offset([x,z],u,v,yaw)
const bow=u=>[u,2.045*((u/9.68)**2-1)]

function dial(m){
  for(const [z,r,c] of [[.027,.743,cream],[.115,.687,iron],[.16,.62,cream]])
    m.tube([0,0,z],[0,0,z+.049],r,r,c,M.plaster,44)
  const p=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r,.22]
  for(let i=0;i<60;i++){
    const a=TAU*i/60,w=i%5?.005:.015
    m.tube(p(a,.596),p(a,i%5?.559:.47),w,w,iron,M.metal,4)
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
  const groups=Math.max(1,Math.round(w/10)),size=w/groups
  for(let i=0;i<groups;i++){
    const u=(i+.5)*size-w/2
    m.box(u,5.75,.041,size-1.21,2.471,.115,pink,M.plaster)
    m.box(u,5.762,.105,size-1.594,2.102,.066,ivory,M.plaster)
    for(let j=-2;j<=2;j++){
      const v=u+j*(size-1.823)/5
      framed(m,v,5.776,.158,(size-1.823)*.186,1.897)
      lattice(m,v,2.079,(size-1.823)*.178,1.827)
    }
    m.box(u,4.497,.128,size-1.14,.11,.311,cream,M.plaster)
  }
}

function stairs(m,w){
  m.box(0,.309,.062,w,1.228,.165,granite,M.marble)
  m.box(0,8.827,.054,w-2.055,8.955,.118,pink,M.plaster)
  m.box(0,8.827,.122,w-2.518,8.519,.121,cream,M.plaster)
  m.box(0,8.827,.185,w-2.919,8.086,.072,0x536e76,M.window)
  for(let i=-2;i<=2;i++)m.box(i*.29,8.827,.249,.038,8.093,.101,peach,M.plaster)
  for(let i=-10;i<=10;i++)m.box(0,8.827+i*.394,.249,1.39,.039,.096,peach,M.plaster)
  m.box(0,13.967,.107,w,.098,.244,stone,M.marble)
  m.box(0,1.327,.055,2.228,3.015,.113,pink,M.plaster)
  lattice(m,0,1.188,1.539,2.529)
  m.box(0,3.487,.148,2.566,.412,.322,peach,M.plaster)
  m.box(0,3.754,.196,2.746,.11,.413,cream,M.marble)
}

function concave(m){
  const n=15,step=19.36/n
  for(let i=0;i<n;i++){
    const start=-9.68+i*step
    frontage(m,bow(start),bow(start+step),w=>{
      const end=i===0||i===n-1
      m.box(0,8.54,.103,w+.032,1.795,.216,peach,M.plaster)
      for(const h of [6.68,10.418]){
        if(!end){
          m.box(0,h,.032,w+.035,2.247,.071,0x997d6b,M.plaster)
          framed(m,0,h-.065,.086,w-.107,1.846)
          m.box(-w*.5,h,.108,.186,2.415,.33,ivory,M.plaster)
        }
        m.box(0,h-1.042,.157,w+.019,.127,.361,cream,M.plaster)
        m.box(0,h+1.431,.151,w+.019,.699,.325,ivory,M.plaster)
      }
      m.box(0,5.074,.146,w+.035,1.07,.343,ivory,M.plaster)
      m.box(0,4.643,.022,w+.029,.145,.673,peach,M.plaster)
      m.box(0,12.91,.121,w+.04,.139,.329,stone,M.marble)
      if(end)m.box((i===0?-.5:.5)*w,8.616,.12,w+.31,8.382,.37,ivory,M.plaster)
    })
  }
  m.at(pose(0,8.544,-1.84),()=>dial(m))
}
function arcade(m,post){
  // The concrete canopy bridges the recessed glazing. Keep the pavement
  // under the soffit, between the supports and the automatic doors, walkable.
  m.box(0,4.479,-2.163,19.36,.231,4.417,ivory,M.plaster)
  m.box(0,4.333,.047,19.32,.154,.231,pink,M.marble)
  m.box(0,3.806,-2.89,6.43,.973,3.002,cream,M.plaster)
  letters(m,'MERCADONA',[0,3.78,-1.334],[1,0],5.817,1.09,bronze)
  for(const s of [-1,1]){
    const u=s*3.246
    m.post(u,-.284,-1.184,4.729,.147,steel,M.metal,14)
    m.post(u,-.081,-1.184,.292,.195,iron,M.metal,14)
    m.post(u,4.074,-1.184,.279,.191,bronze,M.metal,14)
    post(u,-1.184,.172,4.411)
    m.box(s*6.264,1.504,-4.158,6.11,4.922,.183,ivory,M.plaster)
    m.box(s*6.423,.117,-4.026,6.517,.842,.151,granite,M.marble)
    m.at(pose(6.639*s,0,-4),()=>lattice(m,0,1.713,2.815,1.704))
    m.box(3.616*s,2.248,-3.992,.862,1.349,.127,0x966f4d,M.metal)
    m.box(3.616*s,2.248,-3.913,.72,1.22,.054,cream,M.plaster)
    letters(m,s===1?'SALIDA':'ENTRADA',[s*3.616,2.65,-3.866],[1,0],.581,.172,iron)
    for(let i=0;i<4;i++)m.box(s*3.616,2.299-i*.135,-3.868,.402,.047,.045,0x718078,M.plaster)
    m.box(2.88*s,1.494,-4.045,.22,3.395,.118,bronze,M.metal)
    m.box(1.405*s,1.423,-4.125,2.779,3.363,.144,0x5c7276,M.window)
    for(let i=0;i<3;i++)m.box(i*1.381*s,1.463,-3.972,.069,3.161,.11,bronze,M.metal)
    for(const h of [.189,1.19,2.58,2.97])m.box(s*1.411,h,-3.931,2.793,h===1.19?.121:.058,.077,h===1.19?cream:bronze,M.metal)
    for(let i=0;i<3;i++)m.box(s*(.868+i*2.424),4.297,-.717,.871,.079,.157,0xffc274,M.light)
    m.box(.867*s,3.31,-2.627,1.081,.061,.215,0xffd98f,M.light)
    for(const u of [6.522,8.777]){
      m.post(u*s,-.41,.655,1.342,.052,iron,M.metal)
      m.post(u*s,.63,.655,.105,.055,cream,M.metal)
      post(u*s,.655,.079,.911)
    }
  }
  m.box(0,3.1,-3.93,5.887,.326,.228,bronze,M.metal)
  letters(m,'MERCADONA',[0,3.107,-3.805],[1,0],2.713,.283,cream)
}

function station(world,m,y){
  const {city}=world
  const post=(u,v,r,h)=>city.prop('wall',...point(u,v),yaw,r,h)
  const volume=(polygon,top,color=ivory)=>{
    prism(m,polygon,-1.267,top,color)
    city.solidShape(polygon.map(p=>point(...p)),top)
  }
  const left=[-9.68,0],right=[9.68,0],west=[-12.35,-2.77],east=[13.22,-3.8]
  const stepsA=[-15.32,-5.84],stepsB=[16.15,-6.94],endA=[-22.36,-13.11],endB=[45.79,-38.75]
  const elbow=[32.45,-24.43],next=[35.38,-27.59]
  volume([endA,[-24.22,-14.5],[-25.48,-17.2],[-25.41,-18.54],[-24.73,-20.4],[-22.181,-21.59],[-19.69,-21.391],
    [3.25,-21.28],[7.33,-25.67],[9.96,-23.19],[8.4,-5.128],[-8.37,-4.196]],4.847,peach)
  volume([stepsA,endA,[-15,-20.46],[-10.32,-20.5],[-5.39,-15.57]],9.127)
  volume([stepsB,[6.13,-16.36],[3.25,-21.28],[7.33,-25.67],[9.96,-23.19],[24.3,-38.65],[27.08,-40.72],
    [30.25,-42.14],[34.33,-42.88],[38.48,-42.54],[42.38,-41.13],endB],9.127)
  volume([west,stepsA,[-11.53,-9.56],[-8.42,-6.44]],14.05)
  volume([east,[9.23,-7.56],[12.14,-10.69],stepsB],14.05)
  volume([elbow,[28.77,-28.4],[31.44,-31.26],next],14.05)
  const back=[east,[9.23,-7.56],[-8.42,-6.44],west]
  volume([...back,left,[-8.646,-4.271],[8.646,-4.271],right],4.418)
  const upper=[...back,left,...Array.from({length:15},(_,i)=>bow(-9.68+19.36*(i+1)/15))]
  prism(m,upper,4.359,13.021,ivory,M.plaster,0xc1aa98,true)
  for(const [start,end] of [[endA,stepsA],[stepsB,elbow],[next,endB]])frontage(m,start,end,w=>wing(m,w))
  for(const [start,end] of [[stepsA,west],[east,stepsB],[elbow,next]])frontage(m,start,end,w=>stairs(m,w))
  for(const [start,end] of [[west,left],[right,east]])frontage(m,start,end,w=>cornerWindows(m,w))
  concave(m)
  arcade(m,post)
  const add=bikeRack(city,'Antigua estación')
  for(let i=0;i<3;i++){
    const u=-8.115+1.049*i
    m.at(pose(u,.043,-1.516,1.317),()=>add(m.transform,[0x48586e,0xb9431f,0x667356][i]))
    post(u,-1.56,.459,1.048)
  }
  world.clock(x,y+8.544,z,-1.575,yaw,.62)
}

// A pair of annular blades and open steel frames, seen in silhouette from
// the station avenue. The decorative water is kept below the metalwork.
function sculpture(m){
  const oxides=[0x724a3b,0x563832,0x895746,0x58372d]
  m.post(0,1.161,0,.427,3.719,stone,M.marble,44)
  m.post(0,1.583,0,.176,3.536,cream,M.marble,44)
  m.at(pose(0,5.108,0,1.53),()=>{
    for(const s of [-1,1]){
      const d=s*1.795
      for(const k of [-1,1]){
        m.box(3.022*k,0,d,.638,6.758,.196,oxides[0],M.metal)
        m.box(0,3.04*k,d,5.411,.658,.196,oxides[1],M.metal)
        m.box(3.18*s,3.186*k,0,.315,.361,3.643,oxides[1],M.metal)
      }
      m.at(pose(0,0,s*.939,.629),()=>{
        for(let i=0;i<60;i++){
          const a=i/60*TAU,b=(i+1)/60*TAU
          const p=(angle,j)=>{
            const r=(j===0||j===3)?3.49:2.966
            return [r*Math.cos(angle),r*Math.sin(angle),j<2?-.232:.232]
          }
          for(let j=0;j<4;j++)m.quad(p(a,j),p(b,j),p(b,(j+1)%4),p(a,(j+1)%4),oxides[j],M.metal)
        }
      })
    }
  })
}

function plaza(world){
  const {city}=world,x=683.86,z=389.77,y=city.land.base(x,z)-.472,m=new LandmarkMesh(),rand=random(872)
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
    for(let i=0;i<108;i++){
      const a=i/108*TAU,big=i%13===0,j=8.575
      m.ellipsoid(j*Math.sin(a),big?.652:.322,j*Math.cos(a),big?.528:.344,big?.629:.213,big?.543:.41,0x558034,M.grass,6,3)
      if(!big)for(let k=0;k<4;k++){
        const d=8.144+rand()*.791,b=a+rand()*.063
        m.ellipsoid(d*Math.sin(b),.431+rand()*.128,d*Math.cos(b),.132,.119,.131,i%9<4?0xf54049:0xfff2d4,M.plaster,4,2)
      }
    }
  })
  city.prop('wall',x,z,0,8.028,1.247)
  city.prop('wall',x,z,0,3.862,8.611)
  world.attachLandmark(x,z,m,14,491,.87)
  city.entrances.set(27,{...places[27],p:[x,z],access:[659.33,397.23],face:[678.16,372.03],pitch:-.122,
    carAccess:[697.97,398.07],roadside:[675,364,-.107]})
}
export function antiguaEstacion(world){
  const m=new LandmarkMesh(),y=world.city.land.base(x,z)-.034
  m.at(pose(x,y,z,yaw),()=>station(world,m,y))
  world.attachLandmark(681,347,m,42,861,.48)
  plaza(world)
}
