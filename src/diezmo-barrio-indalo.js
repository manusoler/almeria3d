import { M, tint } from './mesh.js'
import { along, offset, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { libre } from './levante-arquitectura.js'
import { arboles, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'

const alambre=0x5a5c4d,rama=0x795032

// La hiedra se sujeta al bastidor. En la mitad derecha del arco se
// aclara para que se vean los cercos de varilla entre las ramas.
function enredadera({m,rng},p,vigor){
  const c=[0x608d3c,0x8aac4b,0x5d873b,0x9ca845,0x4c772e]
  const base=p(.097,.168),punta=p(.117,.194+.142*vigor)
  m.tube(base,punta,.014,.006,rama,M.iroko,4,false)
  const n=5+Math.round(vigor*5)
  for(let i=0;i<n;i++){
    const [x,y,z]=along3(base,punta,rng())
    const a=TAU*(i/n+rng()*.048),r=(.084+.143*rng())*(.734+.266*vigor)
    const dx=Math.cos(a),dy=Math.sin(a),dz=(rng()-.48)*.24
    const l=[x+(.51*dx-.356*dy)*r,y+(.51*dy+.356*dx)*r,z+dz*.5]
    const q=[x+(.51*dx+.356*dy)*r,y+(.51*dy-.356*dx)*r,z+dz*.5]
    const centro=[x+.45*r*dx,y+.45*r*dy,z+dz*.5+.036]
    const extremo=[x+r*dx,y+r*dy,z+dz]
    const color=c[i%c.length]
    m.quad([x,y,z],l,extremo,centro,color,M.plaster)
    m.quad([x,y,z],centro,extremo,q,tint(color,.814),M.plaster)
  }
}

function along3(a,b,t){
  return [...along(a,b,t),a[2]+(b[2]-a[2])*t]
}

function celosia(site,guia,r,densidad){
  const {m,rng}=site
  let anterior,sarmiento
  for(let i=0;i<guia.length;i++){
    const [x,y]=guia[i],a=guia[Math.max(i-1,0)],b=guia[Math.min(i+1,guia.length-1)]
    const t=Math.atan2(b[1]-a[1],b[0]-a[0])
    const p=(u,v)=>[x-u*Math.sin(t),y+u*Math.cos(t),v]
    const anillo=Array.from({length:6},(_,j)=>p(r*Math.cos(j*TAU/6),r*Math.sin(j*TAU/6)))
    for(let j=0;j<6;j++){
      m.tube(anillo[j],anillo[(j+1)%6],.012,.012,alambre,M.metal,4,false)
      if(anterior)m.tube(anterior[j],anillo[j],.014,.014,alambre,M.metal,4,false)
    }
    const f=i*1.117
    const tallo=p(Math.cos(f)*r*.859,Math.sin(f)*r*.895)
    if(anterior)m.tube(sarmiento,tallo,.027,.026,rama,M.iroko,5,false)
    const vigor=densidad(i/(guia.length-1))
    for(let j=0;j<6;j++){
      if(rng()>.139+vigor*.807)continue
      const ang=j*TAU/6+rng()*.632
      const hoja=(u,v)=>p(u*Math.cos(ang)-v*Math.sin(ang),u*Math.sin(ang)+v*Math.cos(ang))
      enredadera(site,hoja,vigor)
    }
    if(vigor>.6)m.ellipsoid(x,y,0,r*.997,r*1.141,r*.957,0x486737,M.grass,7,4)
    anterior=anillo
    sarmiento=tallo
  }
}

function figura(site){
  const {m,h,rect,tree,city}=site
  if(!city.survey){
    solado(site,[[-9.82,-3.116],[9.509,-3.116],[9.499,10.139],[-9.831,10.139]],0x819d50,M.grass,-.026)
    senda(site,[[-9.812,4.629],[9.492,4.629]],1.948,0xd4c395)
    arboles(site,[[-6.362,.748,7.58],[5.734,1.428,8.483],[-7.787,8.215,7.661,'palm'],[6.519,7.769,7.356]])
    for(const s of [-1,1])tree(s*4.183,1.441,'bench',.934)
  }
  isla(site,rueda(0,0,2.512,30,1.043),0x6d873c,.01)
  solado(site,rueda(0,0,2.183,28,.694),0xbca16e,M.dirt,.032)
  const tramo=(a,b,n)=>Array.from({length:n+1},(_,i)=>along(a,b,i/n))
  for(const s of [-1,1]){
    const pie=s*1.674,base=h(pie,0)-.12
    m.box(pie,base+.061,0,.485,.288,.404,0xc0ad8e,M.ashlar)
    celosia(site,tramo([pie,base],[0,1.705],9),.176,t=>.472+.526*t)
  }
  celosia(site,tramo([0,1.691],[0,2.803],5),.216,()=>.932)
  celosia(site,tramo([-1.69,2.781],[1.69,2.781],14),.156,t=>.678-Math.abs(t-.5)*1.277)
  const arco=Array.from({length:21},(_,i)=>[1.69*Math.cos(i*Math.PI/20),2.781+1.523*Math.sin(i*Math.PI/20)])
  celosia(site,arco,.152,t=>.073+.231*Math.sin(Math.PI*t))
  const cabeza=Array.from({length:11},(_,i)=>[.294*Math.cos(i*TAU/10),3.207+.315*Math.sin(i*TAU/10)])
  celosia(site,cabeza,.111,()=>.508)
  m.ellipsoid(0,3.187,0,.303,.373,.201,0x719944,M.grass,8,5)
  rect(0,0,3.662,.517,4.553)
  flores(site,[-1.972,-.504],[-1.151,-.738],0xbd6563)
}

export function indaloDiezmo(world){
  const {city}=world,origen=[1519.48,-227.26,.045]
  if(!libre(city,origen[0],origen[1],5.099,2.232,origen[2]))return
  const site=plaza(world,{real:origen,local:origen},figura,17.114,183)
  visita(site,'El Diezmo','IndaloDiezmo','Parque del Diezmo · Indalo vegetal',
    [.505,-4.719],[2.192,.031],-.132,12.123,'Gustavo Villapalos')
}

// Al otro lado de la fuente, junto al aparcamiento. El plano abreviado
// lleva carriles en este lugar. En el incluido, el paseo sigue libre al sur.
export function emparradoDiezmo(world){
  if(!world.city.survey)return
  const origen=[1611.92,-156.847,.057],acero=0x9a9c97
  const apoyos=Array.from({length:11},(_,i)=>(i-4)*4.12)
  if(apoyos.some(u=>!libre(world.city,...offset(origen,u,0,origen[2]),.611,.611,origen[2])))return
  forecourt(world,origen,site=>{
    const {m,h,prop}=site
    solado(site,[[-17.42,-1.27],[25.749,-1.27],[25.749,2.38],[-17.42,2.38]],0xc9c1b4,M.paving,-.06)
    for(let i=0;i<apoyos.length;i++){
      const x=apoyos[i],y=h(x,0),alto=y+3.89
      m.post(x,y-.185,0,4.104,.094,acero,M.metal,8,.071)
      m.post(x,y-.171,0,.427,.158,0x64635d,M.metal,8)
      m.tube([x,alto,-2.671],[x,alto,2.671],.081,.081,acero,M.metal,7)
      prop(x,0,.146,3.966)
      if(i===0)continue
      const u=apoyos[i-1],previo=h(u,0)+3.916
      for(let j=-3;j<=3;j++){
        const z=j*.607,mitad=[(x+u)/2,(previo+alto)*.5-.062,z]
        m.tube([u,previo,z],mitad,.017,.017,alambre,M.metal,4,false)
        m.tube(mitad,[x,alto+.026,z],.017,.017,alambre,M.metal,4,false)
      }
    }
  },26.87,209)
}
