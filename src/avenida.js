import { places } from './almeria.js'
import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, TAU } from './math.js'
import { agave } from './nature.js'
import { plant, directionSign } from './landscape.js'

const snow=0xf9f6ec,iron=0x9ca39e,yellow=0xffc833
const blue=0x185895,jet=0xd4f2ff

// Radius measured to the centre of the asphalt strip. Sample the finished
// street grade along each arc so that planting, kerbs and paint stay aligned.
function island(city,m,x,z,radius,width,sides,decorative=false){
  const n=96,inner=radius-width*.5-.135,turf=inner-1.153
  const p=(a,r,t)=>{
    const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    return [u,city.land.base(u,v)+t,v]
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const band=(r,d,h,k,c,material=M.plaster)=>{
      const u=p(a,r,h),v=p(b,r,h)
      m.quad(u,v,p(b,d,k),p(a,d,k),c,material,[0,0,.81,.45])
    }
    band(inner,inner,-.123,.133,0xc0b4a0)
    band(inner,inner-.227,.133,.151,0xe3dccd,M.marble)
    band(turf,inner-.225,.14,.133,0xd5c0ae,M.paving)
    band(turf,turf,.111,.251,0x897968)
    band(turf,turf-.177,.251,.251,0xeee9cf,M.marble)
    // El césped sigue la ladera por anillos. Un único triángulo hasta el
    // centro dejaría asomar el terreno entre medias.
    const anillos=Math.ceil(turf/2.6),borde=turf-.119
    for(let j=0;j<anillos;j++){
      const r=borde*j/anillos,d=borde*(j+1)/anillos,k=m.n
      const puntos=j?[p(a,r,.18),p(b,r,.18),p(b,d,.18),p(a,d,.18)]:[p(0,0,.195),p(b,d,.18),p(a,d,.18)]
      for(const q of puntos)m.vertex(q,UP,0xa3b657,M.grass,q[0]/4.11,q[2]/4.11)
      m.index(k,k+1,k+2)
      if(j)m.index(k,k+2,k+3)
    }
    band(inner+.335,inner+.474,.037,.036,snow,M.stripe)
    if(i%6<3)band(radius-.068,radius+.068,.032,.032,snow,M.stripe)
  }
  // The face is perpendicular to the incoming road. The three chevrons
  // on a reflective panel direct approaching vehicles to the right.
  for(const a of sides){
    const c=p(a,turf-.604,0)
    city.prop('wall',c[0],c[2],0,.098,2.116)
    m.at(pose(...c,a-TAU*.25),()=>{
      for(const s of [-1,1])m.post(s*.677,0,0,1.654,.045,iron,M.metal,6)
      m.box(0,1.296,0,2.017,.639,.081,snow,M.plaster)
      m.box(0,1.296,.038,1.94,.571,.021,blue,M.plain)
      for(const k of [-.608,0,.608])for(const s of [-1,1]){
        const v=1.296+s*.259
        m.quad([k-.214,v,.058],[k+.041,v,.058],[k+.258,1.296,.058],[k,1.296,.058],snow,M.stripe)
      }
    })
  }
  if(decorative){
    // Eight recessed LED fittings are evenly spaced in the annular paving.
    for(let i=0;i<8;i++){
      const c=p((i+.5)*TAU/8,turf+.543,.153)
      m.post(...c,.043,.183,0x565e5b,M.metal,14)
      m.post(c[0],c[1]+.044,c[2],.109,.141,0xffdea1,M.lamp,14,.118)
    }
  }
  return p
}

function rosettes(m,p,base,n,scale,seed){
  const r=random(seed)
  for(let i=0;i<n;i++){
    const a=i*TAU/n
    const c=p(a,base+r()*.286,.22)
    if(i%5===1)agave(m,...c,1.24*scale,r,true)
    else{
      m.ellipsoid(...c,.687*scale,.314*scale,.623*scale,i%3?0x708735:0x687432,M.grass,7,4)
      for(let j=0;j<4;j++){
        const f=p(a+(r()-.5)*.084,base+(r()-.5)*.632,.474)
        m.ellipsoid(...f,.142*scale,.091*scale,.136*scale,i%2?0xb53f5b:0xf6ce64,M.plain,5,3)
      }
    }
  }
}

function floridoLevel(city){
  return city.land.platform(...(city.survey?[1476.63,45.46]:[1476,46]),8.48,8.48,0,6)
}
function floridoJets(city,m,p,y){
  const x=city.survey?1476.63:1476,z=city.survey?45.46:46
  const k=city.survey?1.34:1
  city.prop('wall',x,z,0,5.83*k,.824)
  m.at(pose(x,y,z,0),()=>{
    m.post(0,-.28,0,.988,5.869*k,0xb69a7f,M.marble,72)
    m.post(0,.698,0,.193,6.037*k,0xf5ebd7,M.marble,72)
    m.post(0,.894,0,.017,5.553*k,0x458c9d,M.water,72)
    for(let i=0;i<36;i++){
      const a=i*TAU/36,c=Math.cos(a),s=Math.sin(a)
      const water=t=>{
        const d=k*(5.239-(i%3?2.54:4.39)*t)
        return [d*c,.961+t*(1-t)*(i%3?4.7:8.5),d*s]
      }
      for(let j=0;j<8;j++)m.tube(water(j/8),water((j+1)/8),.032,.029,jet,M.jet,5,false)
      const tint=i%12<4?0x89dcff:i%12<8?0xffbe5e:0xf3a4b8
      m.post(5.115*c*k,.91,5.115*s*k,.08,.137,tint,M.lamp,6)
      if(i%3)continue
      m.post(1.465*c,.924,1.465*s,2.922+.456*(i%2),.081,jet,M.jet,5,.051)
      m.post(1.592*c,.914,1.592*s,.089,.171,tint,M.lamp,8)
    }
    for(let j=0;j<7;j++){
      const a=j*TAU/7,h=4.68+.262*(j%3)
      m.post(.27*Math.cos(a),.92,.27*Math.sin(a),h,.127,jet,M.jet,6,.067)
    }
  })
  for(let i=0;i<4;i++){
    const a=(i+.521)*TAU/4
    for(const s of [-1,1]){
      const [x,,z]=p(a+.073*s,city.survey?10.491:8.591,0)
      plant(city,x,z,'cypress',5.312+.58*s)
    }
    const [u,,v]=p(a,city.survey?12.48:10.48,0)
    plant(city,u,v,'palm',3.24)
  }
  rosettes(m,p,city.survey?13.352:10.352,54,.96,415)
}

// Cropped cross-hatch at the signalised crossing with Montserrat.
function yellowBox(city,m){
  const at=(u,v)=>{
    const x=(city.survey?1478:1485)+u+(city.survey?.012:.072)*v,z=(city.survey?221.64:215)-u*.447+v
    return [x,city.land.base(x,z)+.059,z]
  }
  const line=(u,v,a,b)=>{
    const d=Math.hypot(a-u,b-v)
    if(d<.04)return
    const l=.078*(b-v)/d,t=.078*(u-a)/d
    m.quad(at(u+l,v+t),at(u-l,v-t),at(a-l,b-t),at(a+l,b+t),yellow,M.stripe,undefined,UP)
  }
  const w=12.8,h=6.01
  for(const s of [-1,1]){
    line(-w,s*h,w,s*h);line(s*w,-h,s*w,h)
    for(let i=-6;i<=6;i++){
      const u=i*3.13,a=Math.max(-h,-w-u),b=Math.min(h,w-u)
      line(u+a,s*a,u+b,s*b)
    }
  }
}

export function urbanAvenue(world){
  const {city}=world
  const real=city.survey
  if(!real && city.map.source!=='local')return
  if(real)junctionViews(city)
  const pi=Math.PI
  let m=new LandmarkMesh()
  // La explanada de la fuente fija la rasante antes de tender el césped.
  const cota=floridoLevel(city)
  const north=island(city,m,...(real?[1476.63,45.46,20.05,6.68]:[1476,46,18.719,8.802]),[-1.88,-.15,1.31,pi+.114])
  floridoJets(city,m,north,cota)
  directionSign(city,m,1441.37,48.114,pi*.513,[['LOS MOLINOS',-1],['ESTADIO',0],['PLAYAS',1,true]])
  directionSign(city,m,1490.4,-12,.013,[['NUEVA ANDALUCÍA',-1],['LOS MOLINOS',0],['CARREFOUR',1]])
  directionSign(city,m,1460,-11,pi,[['ESTADIO',-1],['PLAYAS',0,true],['PADRE MÉNDEZ',1]])
  world.attachLandmark(1476,46,m,72,540,.381)
  m=new LandmarkMesh()
  const mid=island(city,m,...(real?[1482.16,348.44,31.22,6.68]:[1494,324,25.491,9.102]),[-1.956,-.73,.42,1.212,2.589,pi+.162])
  rosettes(m,mid,real?21.453:16.217,real?95:71,1.37,427)
  for(let i=0;i<8;i++){
    const [x,,z]=mid((i+.283)*TAU/8,real?14.23:9.76,0)
    plant(city,x,z,'palm',8.37+(i%3)*1.312)
  }
  rosettes(m,mid,5.183,24,1.31,116)
  for(let i=0;i<7;i++){
    const [x,,z]=mid(i*TAU/7,2.37,0)
    plant(city,x,z,'cypress',5.65+1.013*(i%2))
  }
  directionSign(city,m,1491.7,251,-.039,[['AV. DE MONTSERRAT',-1],['CENTRO',0],['ESTADIO',1,true]])
  directionSign(city,m,1444,362,.989,[['HOSPITAL',-1,true],['AEROPUERTO',0,true],['EL ZAPILLO',1]])
  yellowBox(city,m)
  world.attachLandmark(1492,285,m,101,575,.361)
  m=new LandmarkMesh()
  const south=island(city,m,...(real?[1522.75,561.53,11.646,6.68]:[1523,561,11.50,9]),[-1.9,-.15,1.128,pi+.091],true)
  rosettes(m,south,3.456,26,.917,93)
  rosettes(m,south,1.193,13,.83,114)
  plant(city,1523,561,'palm',4.77)
  world.attachLandmark(1523,561,m,25,412,.348)
}

function junctionViews(city){
  // Approaches on the footpaths. Keep the vehicle destinations outside
  // the circulatory lanes, close to the crossing before each roundabout.
  const arrival=(id,x,z,access,pitch,carAccess,name,other,face=[x,z])=>{
    city.entrances.set(id,{...places[id],p:[x,z],access,face:[x,z],pitch,carAccess,
      roadside:[x,z,-.038],views:{[name]:{access:other,face}}})
  }
  arrival(67,1476.63,45.46,[1477.273,19.5],-.005,[1466,-3],'Surtidores',[1478.824,28.021])
  arrival(68,1482.16,348.44,[1495.1,310.89],-.049,[1467.83,286.54],'Montserrat',[1458.54,215.16],[1495.9,220.66])
  arrival(69,1522.75,561.53,[1537.8,571.85],.056,[1507,494],'Anillo',[1518.283,550.19])
}
