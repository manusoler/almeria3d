import { M, tint } from './mesh.js'
import { along, distance, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { libre } from './levante-arquitectura.js'
import { monteBajo } from './barrios-norte-molineta.js'
import { vistaBarrio } from './vistas-barrio.js'

// Los paños de tapial se ejecutaban en cajones. Se conservan las juntas
// horizontales, los mechinales y un perfil de coronación muy erosionado.
function tapial(m,w,d,top,base,rng){
  const n=Math.max(2,Math.round(w/.73)),tono=0xc29872
  const p=(j,y,s)=>[w*(j/n-.5),y,s*d*.5]
  const cresta=Array.from({length:n+1},(_,i)=>top-(i===0||i===n?.234:rng()*.148)-rng()*.274)
  for(const s of [-1,1]){
    for(let i=0;i<n;i++){
      const c=tint(tono,.934+rng()*.132)
      const u=p(i,base,s),v=p(i+1,base,s),b=p(i+1,cresta[i+1],s),a=p(i,cresta[i],s)
      m.quad(u,v,b,a,c,M.plaster,[0,0,.517,2.184],[0,0,s],[.62,.62,1,1])
      if(s>0)m.quad(a,b,p(i+1,cresta[i+1],-1),p(i,cresta[i],-1),0xc69e76,M.rock)
      if(i%2===0)m.ellipsoid(a[0]+.223,a[1]-.041,s*d*.291,.399,.157,.293,0xcda77f,M.rock,6,3)
    }
    const i=s<0?0:n
    m.quad(p(i,base,1),p(i,base,-1),p(i,cresta[i],-1),p(i,cresta[i],1),0xb08a62,M.plaster)
    for(let y=.581;y<top-.587;y+=.768){
      m.box(0,y,s*d*.5,w,.034,.027,0x966d4d,M.plaster)
      for(let j=0;j<Math.ceil(w/1.316);j++){
        const x=(j+.5)*w/Math.ceil(w/1.316)-w/2
        m.box(x,y+.117,s*(d*.5+.013),.116,.068,.025,0x735039,M.plaster)
      }
    }
  }
}

function torre(site){
  const {m,rect,rng,city}=site
  for(let i=0;i<5;i++){
    const v=-3.624+i*1.812,h=[5.357,5.935,5.678,4.987,3.717][i]
    m.at(pose(0,0,v,Math.PI*.5),()=>tapial(m,1.812,4.713,h,-2.564,rng))
  }
  rect(0,0,4.727,9.061,5.851)
  if(!city.survey)return
  for(let i=0;i<48;i++){
    const a=2.39996*i,r=5.912+rng()*10.799
    monteBajo(site,Math.cos(a)*r,Math.sin(a)*r,i)
  }
}

function tramo(world,a,b,h0,h1){
  const {city}=world,w=distance(a,b),yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  const n=Math.ceil(w/2.566),ancho=w/n
  forecourt(world,[...along(a,b,.5),yaw],site=>{
    const {at,m,p,rect,rng}=site
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=w*(t-.5),height=h0+(h1-h0)*t
      if(!libre(city,...p(u,0),ancho-.053,1.36,yaw))continue
      at(u,0,0,()=>tapial(m,ancho+.004,1.337,height,-1.167,rng))
      rect(u,0,ancho,1.337,height)
      for(const s of [-1,1])monteBajo(site,u,s*(1.558+rng()*2.134),i+3)
    }
  },w*.5+7,382)
}

export function* murallaFuentecica(world){
  const {city}=world,x=-626.77,z=-590.68,a=-.414
  if(!libre(city,x,z,4.814,9.166,a))return
  const {p}=forecourt(world,[x,z,a],torre,19,458)
  yield
  const muros=city.survey?[
    [[-624.96,-586.47,4.175],[-612.3,-563.76,1.875],[-607.03,-565.9,1.286]],
    [[-606.07,-541.14,1.433],[-601.4,-524.06,2.245],[-574.32,-522.41,4.123],[-555.07,-525.68,2.467],
      [-524.36,-532.48,1.382],[-517.06,-548.75,2.224]]
  ]:[[[-624.96,-586.47,3.546],[-616.1,-570.573,1.762]]]
  for(const puntos of muros){
    for(let i=1;i<puntos.length;i++)tramo(world,puntos[i-1],puntos[i],puntos[i-1][2],puntos[i][2])
    yield
  }
  vistaBarrio(city,'El Quemadero',{key:'Fuentecica',description:'Torreón y muralla de la Fuentecica',
    access:p(12.126,-6.775),face:p(0,2.513),pitch:-.037,hour:11.462})
}
