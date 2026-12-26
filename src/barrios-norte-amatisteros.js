import { M, UP, tint } from './mesh.js'
import { offset, pose, TAU, triangulate } from './math.js'
import { forecourt } from './forecourt.js'
import { paving, surface, settleGarden } from './suelo.js'
import { swings, slide } from './columpios.js'
import { libre } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { vistaBarrio } from './vistas-barrio.js'

const azul=0x1e6acf,rojo=0xe03c33,sol=0xffbb29,verde=0x168957,marfil=0xfff8dd,metal=0xa7bab9
const goma=0x2d353b

function silueta(m,perfil,c){
  const indices=triangulate(perfil)
  const p=(j,s)=>[perfil[j][0],perfil[j][1],s*.041]
  for(let i=0;i<perfil.length;i++){
    const j=(i+1)%perfil.length
    m.quad(p(i,-1),p(j,-1),p(j,1),p(i,1),tint(c,.73),M.plaster)
  }
  for(const s of [-1,1])for(let i=0;i<indices.length;i+=3){
    m.tri(p(indices[i],s),p(indices[i+1],s),p(indices[i+2],s),c,M.plaster,[0,0,s])
  }
}

// Los dos costados del animal forman un peldaño bajo junto a la red.
function dinosaurio({m,at,rect},u,v){
  at(u,v,-.081,()=>{
    const perfil=[[-.914,1.072],[-1.222,1.077],[-1.344,1.159],[-1.325,1.393],[-1.153,1.52],
      [-1.012,1.531],[-.899,1.753],[-.681,1.816],[-.486,1.674],[-.424,1.452],[-.373,.99],
      [-.176,1.035],[.225,.985],[.537,.783],[.812,.526],[1.339,.413],[1.511,.479],[1.556,.362],
      [1.459,.234],[1.133,.176],[.573,.234],[.61,-.045],[.26,-.045],[.18,.356],[-.172,.384],
      [-.242,-.047],[-.656,-.047],[-.515,.489],[-.724,.654],[-.866,.824]]
    for(const s of [-1,1]){
      m.at(pose(0,0,.273*s,0),()=>{
        for(const [x,h,r] of [[-.429,1.417,.102],[-.337,1.169,.107],[-.115,1.014,.146],[.184,.991,.166],[.43,.883,.138],[.634,.697,.098],[.812,.54,.076]]){
          m.ellipsoid(x,h,0,r,r*1.436,.034,sol,M.plaster,8,4)
        }
        silueta(m,perfil,verde)
        m.ellipsoid(-.824,1.506,s*.049,.137,.148,.02,marfil,M.plaster,10,5)
        m.ellipsoid(-.871,1.491,s*.069,.061,.068,.018,goma,M.plaster,8,4)
        m.ellipsoid(-1.22,1.341,s*.056,.026,.027,.014,goma,M.plaster,6,3)
        for(let i=0;i<10;i++){
          const r=.036+(i%3)*.016
          m.ellipsoid(-.533+i*.11,.596+Math.sin(i*1.997)*.131,s*.052,r,r,.018,0x93d463,M.plaster,7,3)
        }
        m.tube([-.983,1.187,.187],[-.983,1.187,-.187],.041,.041,metal,M.metal,7)
      })
    }
    m.box(-.034,.374,0,1.031,.076,.57,sol,M.metal)
    for(const x of [-.446,.461])for(const s of [-1,1])m.post(x,-.211,s*.231,.685,.05,metal,M.metal,7)
  })
  rect(u-.04,v,1.334,.656,1.198,-.081)
  rect(u-1,v+.079,.621,.846,1.735,-.081)
  rect(u+1.068,v-.089,.989,.523,.49,-.081)
}

export function trepa({m,at,prop,rect},x,z){
  at(x,z,0,()=>{
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        m.post(1.412*s,-.253,k*.672,2.973,.063,metal,M.metal,8)
        m.ellipsoid(1.412*s,2.744,k*.672,.102,.127,.102,s>0?sol:verde,M.metal,7,4)
        prop(x+s*1.412,z+k*.672,.081,2.776)
      }
      for(let j=0;j<7;j++)m.tube([1.414*s,.294+j*.325,-.669],[1.414*s,.294+j*.325,.669],.039,.039,metal,M.metal,7)
      m.box(0,2.432,.672*s,2.844,.082,.079,metal,M.metal)
    }
    for(let i=0;i<7;i++){
      const u=(i-3)*.39
      m.tube([u,2.421,-.663],[u,2.421,.663],.039,.039,sol,M.metal,7)
      if(i<4)m.tube([u,.311,.673],[u,2.421,.673],.024,.024,rojo,M.cloth,5)
    }
    for(let i=0;i<6;i++)m.tube([-1.418,.311+i*.36,.671],[0,.311+i*.36,.671],.024,.024,rojo,M.cloth,5)
    const p=j=>[.715+.481*Math.cos(j*TAU/18),1.277+.481*Math.sin(j*TAU/18),.671]
    for(let j=0;j<18;j++)m.tube(p(j),p(j+1),.061,.061,goma,M.rubber,6,false)
    for(const s of [-1,1])m.tube([.714,1.279+s*.457,.671],[.714,1.279+s*1.124,.671],.022,.022,rojo,M.cloth,5)
  })
  rect(x,z+.664,2.804,.092,2.442)
  for(const s of [-1,1])rect(x+s*1.416,z,.111,1.342,2.43)
}

export function balancin({m,at,rect},x,z,a,c){
  at(x,z,a,()=>{
    m.post(0,-.196,0,.274,.197,metal,M.metal,10)
    const p=i=>[.095*Math.cos(i*TAU/7),.067+i*.012,.095*Math.sin(i*TAU/7)]
    for(let i=0;i<32;i++)m.tube(p(i),p(i+1),.026,.026,sol,M.metal,5,false)
    m.box(0,.468,0,.653,.075,.339,azul,M.rubber)
    for(const s of [-1,1])m.at(pose(0,0,.182*s,0),()=>{
      silueta(m,[[-.543,.863],[-.408,1.047],[-.298,.975],[-.18,.542],[.294,.524],
        [.507,.786],[.575,.723],[.536,.483],[.389,.336],[-.465,.336],[-.591,.52],[-.753,.678],[-.75,.812]],c)
      m.ellipsoid(-.49,.78,.051*s,.093,.092,.019,marfil,M.plaster,8,4)
      m.ellipsoid(-.509,.782,.073*s,.048,.051,.016,goma,M.plaster,6,3)
    })
    m.tube([-.37,.758,-.321],[-.37,.758,.321],.04,.04,metal,M.metal,7)
    m.tube([-.301,.31,-.316],[-.301,.31,.316],.061,.061,goma,M.rubber,7)
  })
  rect(x-.072,z,1.272,.519,1.025,a)
}

function pavimento(site,grande){
  const {m,on}=site,d=grande?12.14:10.91
  const borde=[[-3.486,-d],[3.32,-d],[5.173,-d+2.797],[5.173,d-2.139],[3.857,d],[-3.631,d],[-5.003,d-2.327],[-5.003,-d+2.284]]
  paving(site,borde,grande?0x62ac39:0x398acb,M.turf,-.017,3.532,[],1.147)
  surface(site,borde,-.017)
  for(const [i,c] of (grande?[azul,sol,rojo,goma]:[marfil,0x54d9d4,sol]).entries()){
    const x=(i-(grande?1.5:1))*1.689
    const p=(k,u)=>on(x+u+Math.sin(k*.246+i)*.656,(k/42-.5)*(2*d-1.812),.001)
    for(let j=0;j<42;j++)m.quad(p(j,-.144),p(j+1,-.144),p(j+1,.144),p(j,.144),c,M.rubber,undefined,UP)
  }
}

function barandilla({m,rect,on,city,p,a},u,v,w,giro){
  if(!libre(city,...p(u,v),w,.16,a+giro))return
  const pos=(x,t)=>on(u+x*Math.cos(giro),v+x*Math.sin(giro),t)
  const n=Math.floor(w/.318)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    const c=[rojo,sol,azul,verde][i%4]
    m.at(pose(...pos(x,0),giro),()=>{
      m.box(0,.459,0,.156,.782,.047,c,M.plaster)
      m.ellipsoid(0,.843,0,.079,.084,.027,c,M.plaster,6,3)
    })
  }
  for(const y of [.214,.657])m.tube(pos(-w*.5,y),pos(w*.5,y),.038,.038,metal,M.metal,5)
  for(const x of [-w*.5,w*.5])m.post(...pos(x,-.318),1.23,.061,azul,M.metal,7)
  rect(u,v,w,.099,.96,giro)
}

function recinto(site,grande){
  const {city,m,tree,at,rect,p,a}=site,d=grande?12.14:10.91
  pavimento(site,grande)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      barandilla(site,s*5.063,k*(d-5.656),5.725,Math.PI*.5)
      barandilla(site,s*2.589,k*d,2.056,0)
    }
    if(libre(city,...p(s*6.452,.5),1.043,2.495,a))tree(s*6.452,.5,'bench',.84,s*Math.PI*.5)
  }
  at(3.127,d+.053,0,()=>{
    m.post(0,.762,0,1.093,.049,metal,M.metal,7)
    m.box(0,1.569,0,1.233,.623,.081,grande?verde:azul,M.metal)
    letters(m,'AMATISTEROS',[0,1.713,.052],[1,0],1.134,.164)
    letters(m,grande?'6 - 12':'3 - 6',[0,1.452,.052],[1,0],1.056,.191,marfil)
  })
  rect(3.127,d+.053,1.239,.091,1.939)
  if(grande){
    dinosaurio(site,.797,2.339)
    trepa(site,-2.131,.453)
    slide(site,.52,-7.545,{turn:-.171,slats:true})
    balancin(site,3.127,-1.767,.654,rojo)
  }else{
    swings(site,.123,.123)
    for(const seat of city.swings.slice(-2))seat.swingPark='Amatisteros'
    balancin(site,-2.414,5.082,.384,sol)
    balancin(site,2.294,5.356,-.384,rojo)
    slide(site,2.249,-8.316,{turn:.129})
  }
}

export function* juegosAmatisteros(world){
  const {city}=world,a=.457
  const local=v=>[...offset([759.02,-976.83],0,v,a),a]
  const origen=city.survey?[[786.64,-963.39,a],[803.71,-997.63,a]]:[local(13.14),local(-13.14)]
  for(const [i,pt] of origen.entries()){
    const first=city.streetProps.length
    const {p}=forecourt(world,pt,site=>recinto(site,i===1),19,203)
    settleGarden(city,first)
    if(i===1)vistaBarrio(city,'Barrio Alto',{key:'Amatisteros',description:'Rambla Amatisteros · El dinosaurio',
      carAccess:city.survey?[813.57,-989.25]:undefined,
      access:p(2.378,7.024),face:p(-1.869,-.72),pitch:.046,hour:15.527})
    yield
  }
}
