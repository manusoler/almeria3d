import { M, UP, tint } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { SURFACE } from './terrain.js'
import { letters } from './lettering.js'
import { libre } from './levante-arquitectura.js'
import { mata } from './levante-jardin.js'

const marmol=0xf4eee2,blanco=0xfffdf7,adoquin=0xb6aea1,olivo=0x6a4328,acero=0x4c575c
const borde={l:-16.871,r:22.672,b:-18.074,f:13.867}

// La explanada es horizontal. Hacia el Tilo se pierde casi un metro de
// altura. Sólo emergen los peldaños que quedan por encima de esa rasante.
function solera({m,city,p,y,a,h}){
  const {l,r,b,f}=borde
  for(let j=city.survey?6:0;j>=0;j--){
    const iz=l-.083*j,der=r+.384*j,norte=b-.138*j,sur=f+.371*j
    const x=(iz+der)/2,z=(norte+sur)/2,w=der-iz,d=sur-norte,t=.006-.169*j
    m.box(x,t-.152,z,w,.299,d,marmol,M.marble)
    m.floor(x,t,z,w,d,j?0xd4c4ae:adoquin,j?M.ashlar:M.paving,[0,0,w/3.016,d/3.016])
    city.addStep(...p(x,z),w,d,a,y+t,j?(u,v)=>h(x+u,z+v)-.097>t?null:0:null)
  }
}

// Agua de riego en tres cotas. En la alberca alta se abre una garganta
// en la albardilla y una lámina cae a la acequia que rodea el patio.
function alberca({m,rect,city,p,a,y}){
  const x=18.352,z=8.129,u=22.162,v=7.188,w=8.303,d=4.036
  m.box(x,.13,z,w,.399,d,marmol,M.marble)
  m.floor(x,.546,z,w-.324,d-.324,0x93cdcf,M.water,[0,0,w/2,d/2])
  for(const s of [-1,1]){
    m.box(x,.259,z+s*(d-.201)*.5,w,.663,.211,marmol,M.marble)
    m.box(x,.609,z+s*(d-.201)*.5,w+.084,.079,.253,blanco,M.marble)
  }
  for(const [t,l,r] of [[-1,z-d/2,z+d/2],[1,z-d/2,v-.195],[1,v+.195,z+d/2]]){
    m.box(x+t*(w-.2)*.5,.249,(l+r)*.5,.208,.678,r-l,marmol,M.marble)
    m.box(x+t*(w-.2)*.5,.611,(l+r)*.5,.252,.073,r-l,blanco,M.marble)
  }
  m.quad([22.226,.548,v-.198],[22.567,.548,v-.198],[22.567,.548,v+.198],[22.226,.548,v+.198],
    0x9bdde0,M.water,undefined,UP)
  m.quad([22.567,.548,v-.198],[22.621,.042,v-.145],[22.621,.042,v+.145],[22.567,.548,v+.198],
    0xd3f6f7,M.jet)
  // La lámina de la cartografía se rasteriza en cuadrados de tres metros.
  // Sustituimos su borde por el vaso exacto para liberar los peldaños de
  // oriente que antes figuraban como agua hasta un metro más allá del pretil.
  if(city.survey)city.land.paint([p(x-w/2,z-d/2),p(x+w/2,z-d/2),
    p(x+w/2,z+d/2),p(x-w/2,z+d/2)],SURFACE.plaza)
  rect(x,z,w,d,.672)
  // El paso de losas interrumpe el canal antes de la escalinata.
  for(const [l,r] of [[-16.438,-3.147],[1.931,5.972]]){
    m.floor(u,.046,(l+r)/2,.377,r-l,0x8dbebf,M.water,[0,0,.4,r-l])
    for(const s of [-1,1])m.box(u+.246*s,.036,(l+r)/2,.139,.111,r-l,marmol,M.marble)
    city.addStep(...p(u,(l+r)/2),.629,r-l,a,y+.081)
  }
  // El reparto deja el hueco del naranjo de la entrada, en medio de la
  // acequia del plano real, y dos pasillos entre los pies de los árboles.
  const tramos=city.survey?[[7.28,9.53],[12.278,19.113]]:[[7.391,22.378]]
  for(const [l,r] of tramos){
    const x=(l+r)/2,w=r-l
    for(const s of [-1,1]){
      const z=-14.918+1.248*s
      m.floor(x,.071,z,w,.918,0x8ebfc2,M.water,[0,0,w/2,.67])
      for(const t of [-1,1])m.box(x,.056,z+t*.516,w,.15,.123,marmol,M.marble)
      rect(x,z,w,1.148,.14)
    }
    const n=Math.ceil(w/.191)
    for(let i=0;i<n;i++)m.box(l+(i+.5)*w/n,.046,-14.918,w/n-.006,.111,1.333,
      i%3?olivo:0x9d7347,M.iroko)
    city.addStep(...p(x,-14.918),w,1.333,a,y+.102)
    for(const u of [l,r])m.box(u,.031,-14.918,.13,.208,3.682,marmol,M.marble)
  }
}

function entrada({m,rect,soffit,p,a,city}){
  const x=-.686,z=-17.944
  m.at(pose(x,0,z,Math.PI),()=>{
    for(const s of [-1,1]){
      m.box(3.502*s,1.154,0,.593,3.132,.424,blanco,M.plaster)
      m.box(2.602*s,1.342,0,1.244,2.672,.149,olivo,M.iroko)
      for(let j=0;j<10;j++)m.box(s*(2.047+j*.121),1.335,0,.083,2.669,.247,0x835b38,M.iroko)
    }
    m.box(0,2.977,0,7.596,.586,.431,blanco,M.plaster)
    letters(m,'ECOMUSEO DE LA VEGA',[0,2.967,.232],[1,0],6.729,.415,acero)
  })
  for(const s of [-1,1]){
    rect(x+2.882*s,z,1.839,.432,3.273)
    const l=s<0?borde.l:x+3.796,r=s<0?x-3.796:borde.r,w=r-l,u=(r+l)/2
    if(!libre(city,...p(u,z),w-.191,.226,a))continue
    rect(u,z,w,.221,2.377)
    m.box(u,.014,z,w,.897,.241,marmol,M.marble)
    m.box(u,2.211,z,w,.043,.039,acero,M.metal)
    const n=Math.ceil(w/.161)
    for(let i=0;i<n;i++)m.box(l+w*(i+.5)/n,1.396,z,.033,1.954,.106,0xc0c3bd,M.metal)
  }
  soffit(x,z,7.596,.431,2.684)
}

function olivoPatio({m,prop,rng},u,v){
  m.at(pose(u,0,v),()=>{
    m.post(0,.026,0,1.209,.173,0x705238,M.bark,8,.117)
    for(let j=0;j<8;j++){
      const a=2.4*j,r=.334+rng()*.577,h=1.921+rng()*.957
      const x=Math.sin(a)*r,z=Math.cos(a)*r*.547
      m.tube([0,.792,0],[x,h,z],.086,.034,0x72583d,M.bark,6)
      for(let k=0;k<4;k++){
        const c=tint(k%2?0x75915b:0x596f41,.782+rng()*.531)
        m.ellipsoid(x+rng()*.67-.335,h+rng()*.361,z+rng()*.36-.18,.462,.477,.317,c,M.grass,6,4)
      }
    }
  })
  prop(u,v,.16,3.57)
}

function jardin(site){
  const {m,p,a,city,prop,rng}=site
  for(const [x,z,w,d] of [[-9.171,1.783,4.95,1.432],[8.729,3.137,6.392,1.773],[9.787,-5.831,5.929,1.193]]){
    m.floor(x,.029,z,w,d,0x605439,M.dirt)
    for(const s of [-1,1]){
      m.box(x,.03,z+s*d/2,w,.065,.09,marmol,M.marble)
      for(let j=0;j<7;j++){
        const u=x+w*(j-3)/7,v=z+s*d*.263
        mata(m,u,.044,v,.249+rng()*.151,j%2?0xa287bb:0xe1e7a5,rng)
      }
    }
    if(libre(city,...p(x,z),.87,.846,a))olivoPatio(site,x,z)
  }
  for(const [x,z] of [[18.844,-12.383],[18.073,-5.757],[-9.377,-14.358],[-14.316,10.741],[19.293,12.213]]){
    if(!libre(city,...p(x,z),.473,.473,a))continue
    m.post(x,.011,z,.843,.097,acero,M.metal,9)
    m.post(x,.837,z,.091,.092,0xffdc9b,M.lamp,9)
    m.post(x,.931,z,.043,.101,acero,M.metal,9)
    prop(x,z,.098,.976)
  }
}

export function* patioMuseo(world,origen){
  forecourt(world,origen,s=>{
    solera(s)
    alberca(s)
    entrada(s)
  },35,343)
  yield
  forecourt(world,origen,jardin,26,193)
}
