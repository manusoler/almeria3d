import { alongBeach, promenadeOrigin } from './carmen-plan.js'
import { palmeral, palmeralRamp } from './paseo-mar.js'
import { flag } from './brisa.js'
import { forecourt } from './forecourt.js'
import { cradle } from './faluca.js'
import { letters } from './lettering.js'
import { districtView } from './parcelas.js'
import { parkView } from './arrivals.js'
import { shellFountain } from './zapillo.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'
import { M } from './mesh.js'
import { along, distance, heading, nearest, offset, pose, TAU } from './math.js'

const ivory=0xffefcf,blue=0x165868,ochre=0xc28543,cap=0xefbc73,terracotta=0xc86a4b
const ring=(u,v,w,d=w)=>Array.from({length:48},(_,i)=>[u+w*Math.cos(i*TAU/48),v+d*Math.sin(i*TAU/48)])

// La rueda señala las dos salidas del paseo en barco.
function wheelSign(site,u,v,angle,title,label){
  const {m,at,rect}=site
  at(u,v,angle,()=>{
    for(const s of [-1,1]){
      m.post(.951*s,-.263,0,1.947,.064,blue,M.metal,10)
      m.post(.951*s,1.598,0,.142,.077,cap,M.metal,10)
    }
    m.box(0,1.069,0,2.218,.957,.12,ochre,M.iroko)
    for(const s of [-1,1]){
      m.box(0,1.069,.064*s,2.134,.869,.014,blue,M.metal)
      letters(m,title,[s*.387,1.218,.079*s],[s,0],1.191,.206,ivory)
      letters(m,label,[s*.387,.901,.079*s],[s,0],1.211,.154,cap)
      m.at(pose(-s*.597,1.061,.115*s,s>0?0:Math.PI),()=>{
        const p=(a,r)=>[r*Math.cos(a*TAU/16),r*Math.sin(a*TAU/16),0]
        for(let i=0;i<16;i++){
          m.tube(p(i,.252),p(i+1,.252),.021,.021,cap,M.metal,6,false)
          if(i%2===0)m.tube(p(i,0),p(i,.361),.014,.018,cap,M.metal,6)
        }
        m.ellipsoid(0,0,.017,.068,.068,.042,ivory,M.lamp,8,6)
      })
    }
  })
  rect(u,v,2.192,.243,1.744,angle)
  return site.p(u,v)
}

function exhibit(site){
  const {city,m,x,y,z,a,tree,rect}=site
  const pad=ring(0,0,10.36,3.985)
  paving(site,pad,0xdac6af,M.stone,.094)
  surface(site,pad,.094)
  ribbon(site,pad,.221,0xab8063,M.iroko,-.17,true,.336)
  // Los pies de las cunas y la quilla quedan apoyados en la base.
  const level=1.779,angle=-Math.PI/2
  m.at(pose(0,level,0,angle),()=>cradle(m))
  rect(0,0,11.86,5.318,4.27)
  for(const s of [-1,1]){
    rect(s*7.048,0,s>0?4.7:3.26,s>0?3.556:2.55,4.911)
    for(const t of [-1,1]){
      rect(s*3.14,t*3.117,.761,.781,1.377)
      m.post(6.21*s,.094,2.794*t,.127,.211,blue,M.metal,10)
      m.post(6.21*s,.221,2.794*t,.023,.174,ivory,M.lamp,10)
    }
  }
  const sign=wheelSign(site,-9.056,4.132,-.336,'ALMARIYA','TRAVESÍA')
  city.litoral.exhibit={x,z,sign,model:pose(x,y+level,z,a+angle)}
  for(const s of [-1,1]){
    tree(13.71*s,-8.591,'palm',10.43)
    tree(17.69*s,-5.7,'palm',12.799)
    tree(12.6*s,-4.32,'bench',1,-s*1.974)
    tree(15.67*s,-2.67,'lamp',5.36)
  }
  tree(-22.67,-9.156,'tree',7.981)
  tree(-20.081,-10.48,'palm',11.27)
}

// Dos hileras de palmeras apoyadas en el lateral oeste del Auditorio.
function patio(site){
  const {tree,m,on}=site
  const base=.096
  const plaza=site.city.survey?[[-13.179,-33],[8.603,-33],[8.603,32.51],[-13.179,32.51]]:
    [[-9.075,-33],[8.603,-33],[6.71,11.3],[4.4,32.51],[-8.349,32.51],[-8.349,20.56]]
  paving(site,plaza,0xe9c5a6,M.tile,base,5.38)
  surface(site,plaza,base)
  for(const s of [-1,1]){
    const x=-2.487+4.237*s
    for(const z of [-26,-18,-10,7,15,23,30]){
      tree(x,z,'palm',10.95+1.53*Math.cos(z*5.018))
      const pit=ring(x,z,1.09)
      ribbon(site,pit,.13,ivory,M.marble,base,true,.104)
      paving(site,pit,0xa08c51,M.dirt,base+.061)
      for(let i=0;i<10;i++){
        const a=i*TAU/10
        m.ellipsoid(...on(x+.704*Math.sin(a),z+.704*Math.cos(a),base+.221),.324,.257,.322,i%2?0x728a32:0x97b549,M.plaster,6,4)
      }
    }
    for(const z of [-22,-14,11,19,26.5])tree(x,z,'bench',1,-s*Math.PI/2)
    for(const z of [-15.52,-3.045,11.49,26.59])tree(x+(site.city.survey?4.636:1.757)*s,z,'lamp',4.856)
    ribbon(site,[[x+(site.city.survey?2.457:1.307)*s,-32.915],[x+(site.city.survey?2.457:1.307)*s,32.399]],.361,terracotta,M.marble,base+.021)
  }
  for(const [r,w,c] of [[4.83,.387,terracotta],[4.12,.286,ivory],[2.5,.553,blue]])
    ribbon(site,ring(-2.487,-1.47,r),w,c,M.marble,base+.023,true)
  shellFountain(site,-2.487,-1.47,base,19)
}

export function* padillaGardens(world){
  const {city}=world,plan=city.litoral,room=city.rooms.get(15)
  if(!plan?.ship || !room)return
  const first=city.streetProps.length
  const {p}=forecourt(world,plan.ship,exhibit,28,338)
  yield
  const colonnade=city.survey?[...room.point(-34.8,1),room.yaw]:[1737.2,1764.25,0]
  const {p:q}=forecourt(world,colonnade,patio,43,421)
  settleGarden(city,first)
  const angles=[
    {key:'Faluca',description:'Proa de la faluca Almariya',access:plan.bow,face:p(-1.972,-.206),pitch:-.231},
    {key:'Popa',description:'Popa de la faluca Almariya',access:p(7.21,-11.378),face:p(.891,-1.8),pitch:-.174},
    {key:'Patio',description:'Palmeral del Auditorio',access:q(-2.31,18.3),face:q(-2.942,-3.158),pitch:-.063},
    {key:'Plaza',description:'Plaza de Alfredo Kraus',access:room.point(3.41,49.17),face:room.point(.32,29.348),pitch:-.189}
  ]
  if(city.survey)angles.push(parkView('Sirena'),{...parkView('SirenaLuz'),hour:21.42})
  districtView(city,'Nueva Almería','Jardín de la faluca Almariya',plan.garden,p(-1.81,-.078),-.217,{
    roomId:15,angles,carAccess:city.survey?[1772.11,1843.96]:[1776.51,1859.68],
    aliases:'Auditorio Maestro Padilla Alfredo Kraus faluca barco Almariya piano música Sirena Cabo de Gata'})
  yield
}

// El puesto a un lado de la pasarela deja libre el paso hasta el agua.
function beachHut(site){
  const {m,at,prop,rect}=site
  const u=3.47,v=1.614,front=1.082
  site.sign=wheelSign(site,-2.879,.838,Math.PI+.311,'EL PALMERAL','TRAVESÍA')
  site.counter=site.p(u,v-front)
  at(u,v,0,()=>{
    const wood=0xb17b53
    m.box(0,-.077,0,3.257,.238,2.52,wood,M.iroko)
    for(const x of [-1.422,1.422]){
      for(const z of [-front,front])m.post(x,-.366,z,2.997,.08,ivory,M.iroko,9)
      m.box(x,.462,0,.139,.838,2.207,blue,M.iroko)
      m.box(x,.926,0,.33,.111,2.294,ivory,M.iroko)
    }
    m.box(0,.499,-front,2.963,.926,.129,blue,M.iroko)
    m.box(0,.983,-front,3.188,.128,.449,ivory,M.iroko)
    m.box(0,1.159,front,2.974,2.316,.133,blue,M.iroko)
    letters(m,'ALMARIYA',[0,1.844,.986],[-1,0],2.518,.449,ivory)
    for(let i=0;i<13;i++){
      const c=i%2?0x238f9b:ivory
      const x=(i-6)*.299
      for(const s of [-1,1]){
        m.at(pose(x,2.51,.828*s,0,.252*s),()=>m.box(0,0,0,.299,.09,1.727,c,M.cloth))
        m.box(x,2.209,1.636*s,.299,.239,.062,c,M.cloth)
      }
    }
    for(let i=0;i<20;i++){
      const pt=k=>[.897+.328*Math.sin(k*TAU/20),.479+.328*Math.cos(k*TAU/20),-1.231]
      m.tube(pt(i),pt(i+1),.093,.093,i%5<2?ivory:0xea5e2e,M.rubber,8,false)
    }
  })
  rect(u,v,3.143,2.513,2.697)
  at(5.347,.045,0,()=>{
    m.post(0,-.517,0,5.483,.044,blue,M.metal,9)
    flag(m,0,4.846,0,1.76,.942,[ivory,blue,ivory])
  })
  prop(5.347,.045,.089,4.98)
}

export function linkHarbours(world){
  const {city}=world,plan=city.litoral
  const west=city.districtViews?.get('El Zapillo'),east=city.districtViews?.get('Nueva Almería')
  const ship=east?.angles.find(v=>v.key==='Faluca')
  if(!west || !ship)return
  if(!city.survey)palmeralRamp(world)
  const {p,sign,counter}=forecourt(world,[...alongBeach(palmeral,16.627),promenadeOrigin[2]],beachHut,12,227)
  const beach={carAccess:city.survey?[1515.26,1725.42]:[1592.6,1752.8],key:'Palmeral',description:'Pasarela de El Palmeral',access:p(-.066,-3.95),face:p(.17,4.2),pitch:.043}
  if(city.collision(...beach.access,.411))return
  ship.carAccess=east.carAccess
  west.angles.push(beach)
  const harbours=plan.harbours=[
    {...beach,index:0,name:'El Palmeral',sign,counter},
    {...ship,index:1,name:'Auditorio',sign:plan.exhibit.sign}
  ]
  for(const [i,district] of [west,east].entries()){
    const harbour=harbours[i]
    const {access,face,pitch,carAccess}=harbour
    const trip={access,face,pitch,carAccess,harbour}
    district.angles.push({...trip,key:'Travesia',description:'Navegar hasta '+(i?'El Palmeral':'el Auditorio')})
    if(!i)district.angles.push({...trip,key:'Timon',description:'En el timón de la faluca',sailCamera:3})
    district.angles.push(i?
      {...trip,key:'Cubierta',description:'Navegar desde cubierta',sailCamera:2}:
      {...trip,key:'TravesiaLuz',description:'Travesía de noche',sailCamera:1,hour:21.04})
  }
}

// El borde de barro sigue el mismo quiebro que las losas. En las
// explanadas del plano aproximado hay espacio para una alineación de
// palmeras entre la plaza y la avenida, sin invadir las demás entradas.
function avenue(site,trail){
  const {city,tree,rng,x,z,m,on}=site,{width}=trail
  const path=trail.points.map(([u,v])=>[u-x,v-z])
  walkway(site,path,width+.276,0xb97856,M.paving,.034)
  ribbon(site,path,width,0xf5d699,M.tile,.051)
  if(city.survey || z>1800)return
  const {trails,onCrossing}=city.litoral
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],yaw=heading(a,b)
    const n=Math.floor(distance(a,b)/7.71)
    for(let j=0;j<n;j++){
      const centre=along(a,b,(j+.5)/n)
      for(const s of [-1,1]){
        const [u,v]=offset(centre,3.54*s,0,yaw)
        const l=x+u,h=z+v
        if(onCrossing(l,h) || city.net.surface(l,h,1.43) || city.collision(l,h,1.82))continue
        if(trails.some(t=>t!==trail && t.points.some((p,k)=>k && nearest(l,h,t.points[k-1],p).d<3)))continue
        if(!tree(u,v,'palm',8.64+3.46*rng(),rng()*TAU))continue
        const pit=ring(u,v,.923)
        ribbon(site,pit,.16,ivory,M.marble,-.141,true,.273)
        paving(site,pit,0xa57452,M.dirt,.002)
        for(let k=0;k<8;k++){
          const d=k*TAU/8
          m.ellipsoid(...on(u+.593*Math.cos(d),v+.593*Math.sin(d),.132),.279,.249,.274,
            k%2?0x728a32:0x97b549,M.plaster,6,4)
        }
      }
    }
  }
}

export function* shoreTrails(world){
  const {city}=world,first=city.streetProps.length
  for(const trail of city.litoral?.trails||[]){
    const {points}=trail
    const centre=along(points[0],points.at(-1),.5)
    const radius=Math.max(...points.map(p=>distance(p,centre)))+7
    forecourt(world,[...centre,0],site=>avenue(site,trail),radius,248)
    yield
  }
  settleGarden(city,first)
}
