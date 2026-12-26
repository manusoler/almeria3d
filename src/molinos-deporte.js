import { M } from './mesh.js'
import { bounds, clamp, distance, heading, offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { sheet, precinct, fence } from './precinct.js'
import { cortes, tenis } from './molinos-plan.js'
import { pitch } from './stadium.js'
import { longRectangle } from './sports-plan.js'
import { parkingExit } from './salida-aparcamiento.js'
import { SURFACE } from './terrain.js'
import { LandmarkMesh } from './landmark-mesh.js'

const white=0xfcfcf7,pearl=0xe6e1d4,steel=0x9ca6a6,red=0xc13628,blue=0x255386,green=0x21544a

// Prefer the recorded playing field to the envelope of the sports grounds.
// A pitch can have unevenly sampled corners, or be drawn in either direction.
export function pitchAnchor(city){
  if(city.map.source==='local')return
  let score=-Infinity,result
  for(const a of city.map.areas){
    if(a.kind!=='pitch'||a.athletics||a.points.length>850)continue
    const box=bounds(a.points)
    if(distance(cortes,[box.cx,box.cz])>78)continue
    const {w,d,rot,center}=longRectangle(a.points,box)
    if(!center||Math.abs(w-58)>13||Math.abs(d-99)>16)continue
    const scoreHere=-distance(cortes,center)-Math.abs(w-58)-Math.abs(d-99)
    if(scoreHere<score)continue
    const yaw=cortes[2]+Math.atan2(Math.sin((rot-cortes[2])*2),Math.cos((rot-cortes[2])*2))*.5
    const s=clamp(Math.min(w/58,d/99),.864,1.023)
    if(!city.site(...center,58*s,99*s,yaw,0))continue
    score=scoreHere
    result=[...center,s,yaw]
  }
  return result
}

export function floodlight(site,x,z,h,yaw,columns=3,rows=2){
  site.part(x,z,.552,.552,h,m=>{
    m.post(0,-.268,0,h,.257,steel,M.metal,10,.12)
    m.post(0,-.248,0,1.35,.336,pearl,M.plaster)
    m.box(0,h,0,columns*.965,.127,.225,steel,M.metal)
    for(let i=0;i<columns;i++){
      const u=(i+.5-columns*.5)*.906
      m.box(u,h+.353*rows,0,.068,.736*rows,.11,steel,M.metal)
      for(let j=0;j<rows;j++){
        m.at(pose(u,h+.338+.717*j,.231,0,.379),()=>{
          m.box(0,0,0,.876,.671,.308,0x535e5d,M.metal)
          sheet(m,0,-.281,.161,.769,.562,0xfffcdd,M.light)
        })
      }
    }
  },yaw)
}

export function stands(site,x,z,yaw,w,n,color,roof){
  const d=n*.885
  site.part(x,z,w,d,n*.422,m=>{
    for(let i=0;i<n;i++){
      const v=d*.5-(i+.5)*.885,h=(i+1)*.422
      m.box(0,h*.5-.177,v,w,h+.354,.885,0xcac8bd,M.plaster)
      m.box(0,h,v,w+.06,.087,.871,pearl,M.marble)
      const k=Math.round(w/8)
      for(let j=0;j<k;j++){
        const span=w/k-1.11,u=(j+.5-k*.5)*w/k
        m.box(u,h+.065,v+.058,span,.129,.408,color,M.plaster)
        m.quad([u-span*.5,h,v-.163],[u+span*.5,h,v-.163],[u+span*.5,h+.498,v-.28],[u-span*.5,h+.498,v-.28],color,M.seat,[0,0,Math.round(span/.502),1])
        m.box(u-span*.5-.493,h-.202,v+.574,.916,.216,.362,0xf1df9b,M.plaster)
      }
    }
    const H=n*.422+3.377
    if(roof){
      m.box(0,H,-.08,w+.737,.249,d+1.215,steel,M.metal)
      m.box(0,H,d*.5+.557,w+.788,.446,.113,color,M.metal)
      for(const f of [-.47,-.22,.04,.27,.47]){
        const u=f*w
        m.box(u,H*.5,-d*.5,.144,H,.217,white,M.metal)
        m.box(u,H-.143,-.052,.15,.208,d+.906,white,M.metal)
        m.tube([u,H-1.41,-d*.5],[u,H-.22,.41],.068,.068,white,M.metal,5)
      }
    }
  },yaw)
}

export function seven(m,u,short=false){
  // Fútbol 7 runs across the F-11 pitch. Pale yellow paint distinguishes
  // the two transverse fields from the main white markings.
  const yellow=short?0xfaf8eb:0xf5df67,L=short?29.42:28.74,W=short?19.74:18.81
  m.at(pose(0,0,u,short?0:Math.PI/2),()=>{
    const line=(x,z,w,d)=>m.floor(x,.06,z,w,d,yellow,M.stripe)
    line(0,0,W*2,.062)
    for(let i=0;i<34;i++){
      const p=(j,r)=>[Math.cos(j*TAU/34)*r,.062,Math.sin(j*TAU/34)*r]
      m.quad(p(i,5.984),p(i,6.055),p(i+1,6.055),p(i+1,5.984),yellow,M.stripe)
    }
    for(const s of [-1,1]){
      line(s*W,0,.064,L*2)
      line(0,s*L,2*W,.066)
      for(const [w,l] of [[24,9],[12,3]]){
        line(0,s*(L-l),w,.068)
        for(const t of [-1,1])line(t*w*.5,s*(L-l*.5),.068,l)
      }
      line(0,s*(L-9),.271,.223)
    }
  })
}

function football(site,gl){
  const {m,city,s,a,point,part}=site,[x,z]=point(0,0)
  const survey=site.survey
  const depth=survey?105.726:110.72
  const gate=survey?53.336:55.912
  m.floor(0,.015,0,68.66,depth,0x477441,M.grass,[0,0,12,17])
  site.step(0,0,68.66,depth,.016)
  if(survey){
    // Retaining wall along Calle de los Colegios. Three broad treads
    // bridge the grade change between the pavement and the artificial turf.
    m.box(0,-.478,52.724,68.646,.955,.278,pearl,M.plaster)
    for(let i=0;i<4;i++){
      const v=52.948+.432*i,h=.024-.133*i
      m.box(7.43,h-.379,v,6.693,.758,.44,0xd4cdc4,M.marble)
      m.box(7.43,h+.005,v+.164,6.662,.017,.089,white,M.tile)
      site.step(7.43,v,6.68,.434,h+.013)
    }
    const door=city.entrances.get(61)
    door.access=point(7.433,65.868)
    door.face=point(7.433,28.087)
    door.carAccess=point(7.433,59.128)
  }
  pitch(m,city,s,gl,{x,z,y:site.y,yaw:a},'cortes')
  seven(m,24.56)
  seven(m,-24.56)
  for(const f of [-1,1]){
    for(const t of [-1,1])floodlight(site,33.487*f,45.447*t,17.92,Math.atan2(f,-t),4,2)
    floodlight(site,f*33.488,0,17.92,f*Math.PI/2,4,2)
    fence(site,[-33.12,f*gate],[3.707,f*gate],green,pearl,false,1.121,2.597)
    fence(site,[11.184,f*gate],[33.12,f*gate],green,pearl,false,1.121,2.597)
    fence(site,[f*33.12,-gate],[f*33.12,survey && f<0?-39.016:-34.421],green,pearl,false,.67,2.47)
    fence(site,[f*33.12,survey && f<0?39.016:34.41],[f*33.12,gate],green,pearl,false,.67,2.47)
    part(33.274,f*11.679,9.276,2.374,2.482,m=>{
      m.box(0,.519,0,8.646,.181,.466,red,M.plaster)
      m.box(0,.326,0,8.517,.641,.311,pearl,M.plaster)
      m.box(0,1.143,-.932,9.239,2.37,.169,steel,M.metal)
      for(const u of [-4.554,-2.253,0,2.253,4.554])m.box(u,1.065,-.81,.057,2.49,.084,white,M.metal)
      m.box(0,2.319,0,9.488,.124,2.358,white,M.metal)
      m.box(0,2.344,1.101,9.563,.34,.136,red,M.metal)
    },Math.PI/2)
  }
  const posts=[3.927,10.945]
  if(posts.every(x=>site.free(x,gate,.413,.412))){
    for(const x of posts)part(x,gate,.413,.412,4.19,m=>m.box(0,1.862,0,.418,4.84,.416,0x676f6a,M.metal))
    m.box(7.43,4.102,gate+.25,8.62,1.15,.282,red,M.metal)
    letters(m,'CONSTANTINO CORTÉS',[7.43,4.124,gate+.405],[1,0],7.969,.886)
  }
  stands(site,-37.32,0,-Math.PI/2,53.617,6,red,true)
  stands(site,34.13,-26.247,Math.PI/2,15.46,4,red,false)
  part(-1.981,-54.181,8.681,.63,5.63,m=>{
    for(const x of [-3.23,3.23])m.box(x,2.88,0,.231,5.92,.26,steel,M.metal)
    m.box(0,4.787,0,8.67,3.07,.473,0x263230,M.metal)
    letters(m,'LOS MOLINOS C.F.',[0,5.789,.258],[1,0],7.754,.716)
    letters(m,'0    -    0',[0,4.526,.259],[1,0],7.572,1.577,0xf3cb59)
  })
}

export function deportesMolinos(world){
  precinct(world,tenis,[45,79],[0,0,36.761,74.58],/tenis/i,62,tenisClub,{distance:447})
  precinct(world,cortes,[82,117],[0,0,58,99],/constantino|cort[eé]s/i,61,site=>football(site,!!world.renderer.gl),{anchor:pitchAnchor(world.city),survey:[1861.925,-1047.75,1,-.183755],distance:552})
}

// Doubles and singles markings share the same 23.77 m baseline spacing.
// Represent the natural sag by two shallow parabolic halves on the strap.
export function court(m,color=0x3569ab){
  m.floor(0,.039,0,10.97,23.77,color,M.plaster)
  const paint=(x,z,w,d)=>m.floor(x,.057,z,w,d,white,M.stripe)
  for(const s of [-1,1]){
    paint(s*5.459,0,.052,23.77)
    paint(s*4.089,0,.052,23.77)
    paint(0,s*11.846,10.97,.078)
    paint(0,s*6.375,8.231,.05)
    paint(0,s*11.757,.05,.152)
  }
  paint(0,0,.05,12.8)
  const edge=6.399
  for(const s of [-1,1]){
    m.post(s*edge,.023,0,1.103,.063,green,M.metal,10)
    m.post(s*edge,1.103,0,.079,.073,white,M.metal,10)
  }
  const h=t=>.914+.156*t*t
  for(let i=0;i<24;i++){
    const a=i/12-1,b=(i+1)/12-1
    const p=(t,f)=>[t*edge,.021+f*h(t),0]
    for(let j=1;j<=9;j++){
      const n=j/10
      m.quad(p(a,n),p(b,n),p(b,n+.014),p(a,n+.014),0x212a32,M.cloth)
    }
    m.quad(p(a,.941),p(b,.941),p(b,1),p(a,1),white,M.cloth)
  }
  for(let i=-68;i<=68;i++){
    const t=i/68
    sheet(m,t*edge,.023,.003,i===0?.049:.013,h(t),i===0?white:0x1d2426,M.cloth)
  }
  for(const x of [-7.548,7.548]){
    m.box(x,.494,0,.449,.167,2.046,0xe6e1d6,M.plaster)
    for(const z of [-.86,.86])m.box(x,.25,z,.373,.493,.148,steel,M.metal)
  }
  m.ellipsoid(-5.859,.102,2.716,.072,.072,.072,0xe1ef47,M.plain)
}
// Los dos tramos de servicio se interrumpen frente a las pistas. Unir
// el firme a la misma altura que la calle y dejar un paso hasta la verja.
function tennisAccess({world,city,point,y}){
  city.entrances.get(62).carAccess=[2008,-507.27]
  const start=[2018.62,-505.22],end=[2020.97,-520.11]
  const road=parkingExit(city,'Aparcamiento de Instinción',start,end)
  if(!road)return
  const [cx,cz]=point(0,0),yaw=heading(start,end),d=distance(start,end),w=road.width/2
  const at=(u,v)=>offset(start,u,-v,yaw),east=w+Math.ceil(13-w)
  city.land.paint([at(-w,0),at(w,0),at(w,d),at(-w,d)],SURFACE.parking)
  // Los pies y la cámara siguen las losas.
  for(const [l,r,b,t] of [[-5,-w,0,d],[w,east,2.38,5.46]]){
    const centre=at((l+r)/2,(b+t)/2)
    city.addStep(...centre,r-l,t-b,yaw,0,(u,v)=>city.land.base(...offset(centre,u,v,yaw))+.012)
  }
  const draw=()=>{
    const m=new LandmarkMesh()
    const vertex=(u,v,h)=>{
      const [x,z]=at(u,v)
      return [x-cx,city.land.base(x,z)+h-y,z-cz]
    }
    const slab=(l,r,b,t,h,c,mat)=>{
      const scale=mat===M.road?9:3.2
      m.quad(vertex(l,b,h),vertex(r,b,h),vertex(r,t,h),vertex(l,t,h),c,mat,[l/scale,b/scale,r/scale,t/scale])
    }
    // El canto baja hasta el césped, visto desde los dos lados.
    const rim=(a,b)=>{
      for(const [p,q] of [[a,b],[b,a]])
        m.quad(vertex(...p,-.16),vertex(...q,-.16),vertex(...q,.012),vertex(...p,.012),0xb3a48a,M.plaster)
    }
    m.at(pose(cx,y,cz),()=>{
      for(let i=0;i<10;i++){
        const from=i*d/10,to=(i+1)*d/10
        slab(-w,w,from,to,.006,0xf8f8ff,M.road)
        slab(-5,-w,from,to,.012,0xc7b598,M.paving)
        rim([-5,from],[-5,to])
      }
      for(const v of [0,d])rim([-5,v],[-w,v])
      for(let i=w;i<13;i++){
        slab(i,i+1,2.38,5.46,.012,0xc7b598,M.paving)
        for(const v of [2.38,5.46])rim([i,v],[i+1,v])
      }
      for(let i=-2;i<=2;i++)slab(i*.74-.2,i*.74+.2,2.5,5.34,.042,white,M.stripe)
    })
    world.attachLandmark(cx,cz,m,60,447,.35)
  }
  // El ajuste de pendientes baja aquí el terreno unos 20 cm. Hay que
  // dibujar después, con la cota que se pisa.
  if(world.aplazados)world.aplazados.push(draw)
  else draw()
}

function tenisClub(site){
  const {m,part,free,block}=site
  if(site.city.survey)tennisAccess(site)
  m.floor(0,.019,0,36.73,74.59,0x438572,M.plaster)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=s*9.142,z=t*18.656
      const [u,v]=site.point(x,z)
      site.step(x,z,18.3,37.309,.04)
      site.city.courts.push({id:62,kind:'tennis',x:u,z:v,yaw:site.a,s:site.s,w:5.485,d:11.885})
      m.at(pose(x,0,z),()=>court(m))
      if(free(x,z,12.895,.108))block(x,z,12.895,.108,1.09)
      for(const u of [-7.548,7.548])if(free(x+u,z,.45,2.05))block(x+u,z,.45,2.05,.573)
      floodlight(site,s*18.798,26.42*t,11.156,s*Math.PI/2,2,2)
      floodlight(site,s*18.798,9.21*t,11.156,s*Math.PI/2,2,2)
      fence(site,[s*18.676,t*2.844],[s*18.676,t*37.576],green,pearl,false,.213,2.809)
    }
    fence(site,[-18.59,s*37.544],[18.59,s*37.544],green,pearl,false,.379,3.126)
    stands(site,18.181,s*39.54,Math.PI,4.963,2,blue,false)
  }
  for(const v of [-2.46,2.46])part(-18.69,v,.25,.25,3.062,m=>m.box(0,1.527,0,.213,3.199,.204,green,M.metal))
  m.at(pose(-18.68,0,0,Math.PI/2),()=>{
    m.box(0,3.215,0,5.219,.837,.109,blue,M.metal)
    letters(m,'TENIS LOS MOLINOS',[0,3.231,.068],[1,0],4.819,.553)
  })
  for(const v of [-17,17])stands(site,20.72,v,Math.PI/2,17.114,4,blue,false)
  part(0,40.615,26.181,5.423,4.025,m=>{
    m.box(0,1.672,0,26.18,4.155,5.443,pearl,M.plaster)
    m.box(0,3.811,0,26.921,.353,5.941,blue,M.metal)
    for(let i=-4;i<=4;i++){
      const u=i*2.682
      m.box(u,i?1.946:1.425,-2.729,2.169,i?1.31:2.891,.093,0x456372,M.glass)
      m.box(u,i?1.928:1.425,-2.806,.058,i?1.341:2.922,.058,white,M.metal)
    }
  })
}
