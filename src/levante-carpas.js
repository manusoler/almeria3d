import { M } from './mesh.js'
import { along, distance, offset, pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paving, ribbon, settleGarden, surface } from './suelo.js'
import { contorno, libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { cal, crema, arcilla, verde, mata, buganvilla } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const tejado=0xe6dbca,acero=0x6a7375,sombra=0x405453,lona=0xf9f4e7,arena=0xceb997,madera=0x965c38
const paso=[6690.33,-2388.275,-.173]
const larga=[6684.865,-2428.93,-.5643],redonda=[6668.15,-2464.07]

// La carpa larga tiene tres mástiles. Cada uno tensa su propio paño
// sobre un tercio de la planta, con costura común y la misma caída.
function recorta(planta,x,sign){
  const res=[]
  let p=planta.at(-1),d=(p[0]-x)*sign
  for(const q of planta){
    const t=(q[0]-x)*sign
    if((d<0)!==(t<0))res.push(along(p,q,d/(d-t)))
    if(t>=0)res.push(q)
    p=q
    d=t
  }
  return res
}

function paños(m,planta,x,z,y,h,detail){
  const pt=(q,t)=>[x+(q[0]-x)*(1-t),y+t*h*(.351+.649*t),z+(q[1]-z)*(1-t)]
  const punta=[x,y+h,z],n=detail?7:2
  for(let i=0;i<planta.length;i++){
    const a=planta[i],b=planta[(i+1)%planta.length]
    const tiras=detail?Math.ceil(distance(a,b)/2.748):1
    for(let j=0;j<tiras;j++){
      const l=along(a,b,j/tiras),r=along(a,b,(j+1)/tiras)
      const c=(i+j)%3?lona:cal
      for(let k=0;k<n;k++){
        const s=k/n,t=(k+1)/n
        const u=pt(l,s),v=pt(r,s),p=pt(l,t)
        if(k===n-1)m.tri(u,v,punta,c,M.cloth)
        else m.quad(u,v,pt(r,t),p,c,M.cloth)
        if(detail && j%2===0)m.tube(u,p,.026,.026,tejado,M.metal,4,false)
      }
    }
  }
  m.post(x,y+h-.217,z,.309,.176,acero,M.metal,10,.097)
  if(detail)m.post(x,y+h,z,.385,.042,acero,M.metal,7,.029)
}

// Ventanas del cerramiento desmontable. El cristal oscuro y las caídas
// de la cortina se repiten incluso en los dos tramos de planta curva.
function cortinas(m,w,base,alto,detail,entrada){
  const n=Math.max(1,Math.round(w/2.822)),dx=w/n
  const y=base+.328,h=alto-y-.729
  if(h<1.097)return
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*dx,r=(dx-.187)*.5
    if(r<.121)continue
    if(entrada && i===2){
      paño(m,x,base+1.317,.091,dx-.125,2.833,verde,M.glass)
      m.box(x,base+2.928,.224,dx+.166,.491,.431,verde,M.metal)
      if(!detail)continue
      letters(m,'EL BOTICARIO',[x,base+2.92,.454],[1,0],dx-.144,.271,crema)
      for(const s of [-1,1]){
        m.box(x+r*s,base+1.246,.143,.175,2.894,.178,cal,M.metal)
        m.box(x+.172*s,base+1.177,.198,.044,.796,.124,arena,M.chrome)
      }
      m.box(x,base+1.298,.143,.066,2.783,.163,cal,M.metal)
      continue
    }
    paño(m,x,y+h*.5,.047,r*2,h,sombra,M.glass)
    if(!detail)continue
    for(const k of [-.5,0,.5])m.box(x+r*k,y+h*.5,.075,.04,h,.038,lona,M.metal)
    for(const k of [.31,.646])m.box(x,y+h*k,.079,2*r,.044,.036,lona,M.metal)
    for(const s of [-1,1]){
      const u=x+r*s
      m.box(u,y+h*.5,.059,.084,h+.133,.134,lona,M.cloth)
      const q=t=>[u-r*s*t,y+h-Math.max(0,.614*(1-t*2)**2),.114]
      const b=t=>[u-r*s*t,y+h+.051,.114]
      for(let k=0;k<4;k++){
        const l=k/8,t=(k+1)/8
        m.quad(q(l),q(t),b(t),b(l),lona,M.cloth,undefined,[0,0,1])
      }
      m.tri([u,y+h-.093,.119],[u,y,.119],[u-.196*s,y+.774,.119],lona,M.cloth,[0,0,1])
    }
  }
}

function carpa(m,b,city,detail){
  const circular=b.points.length===24
  const a=circular?0:larga[2],x=b.cx,z=b.cz,y=city.land.base(x,z)
  const h=circular?4.741:3.978,alto=b.height-h
  volumen(m,b,city,lona,({i,w,base,wall})=>{
    wall()
    paño(m,0,base+.048,.024,w,.586,arena,M.ashlar)
    cortinas(m,w,base,alto,detail,!circular && i===27)
    m.box(0,alto-.187,.081,w+.037,.396,.171,cal,M.cloth)
    if(detail)m.box(0,alto-.393,.132,w+.047,.058,.099,tejado,M.metal)
  },alto,tejado)
  const planta=contorno(b).map(([u,v])=>offset([0,0],u-x,v-z,-a))
  m.at(pose(x,y,z,a),()=>{
    if(circular)paños(m,planta,0,0,alto,h,detail)
    else for(const [l,r,u] of [[-22,-7.68,-13.51],[-7.68,6.51,-.585],[6.51,22,13.542]]){
      const pol=recorta(recorta(planta,l,1),r,-1)
      paños(m,pol,u,.796,alto,h,detail)
    }
  })
  return true
}

function cocina(m,b,city,detail){
  return volumen(m,b,city,cal,({w,i,base,wall})=>{
    wall()
    paño(m,0,base+.052,.035,w,.943,arena,M.ashlar)
    if(w>2.257){
      const n=Math.ceil(w/4.27)
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*w/n,y=b.height-1.727
        const d=w/n*.622
        paño(m,x,y,.069,d,1.37,sombra,M.window)
        if(!detail)continue
        for(const s of [-1,1]){
          m.box(x,y+.718*s,.152,d+.248,.116,.281,crema,M.marble)
          m.box(x+d*.483*s,y,.121,.156,1.387,.131,verde,M.iroko)
        }
        m.box(x,y,.117,.086,1.372,.11,cal,M.metal)
        if(i%2===0 && b.height>5)paño(m,x,base+1.173,.11,1.516,2.44,verde,M.iroko)
      }
    }
    m.box(0,b.height-.036,.183,w+.217,.214,.409,cal,M.plaster)
  },b.height,tejado)
}

// El pequeño hexágono de la entrada sirve de pedestal para la fuente.
function fuente(m,b,city,detail){
  const y=city.land.base(b.cx,b.cz)
  m.at(pose(b.cx,y,b.cz,0),()=>{
    const agua=0x76b7bf,piedra=0xc6a571
    m.post(0,-.409,0,.868,1.131,piedra,M.ashlar,18)
    m.post(0,.357,0,.122,1.18,crema,M.marble,18)
    m.post(0,.471,0,.047,1.041,agua,M.water,24)
    m.post(0,.514,0,.487,.348,piedra,M.marble,12,.162)
    for(let k=0;k<2;k++){
      const r=.685-.218*k,t=.897+k*.596
      m.post(0,t,0,.261,.162,piedra,M.marble,16,r)
      m.post(0,t+.249,0,.091,r,crema,M.marble,16)
      m.post(0,t+.334,0,.026,r-.041,agua,M.water,16)
      m.post(0,t+.317,0,.387,.199,piedra,M.marble,12,.093)
      if(!detail)continue
      for(let i=0;i<6;i++){
        const a=i*TAU/6+k*.457
        const pos=u=>{
          const d=r+.208*u
          return [Math.sin(a)*d,t+.383-.781*u*u,Math.cos(a)*d]
        }
        for(let j=0;j<5;j++)m.tube(pos(j/5),pos((j+1)/5),.024,.018,0xa7dfed,M.jet,5,false)
      }
    }
    m.post(0,2.169,0,.38,.037,agua,M.jet,6,.019)
  })
  return true
}

function paseo(site){
  const {m,a,on,p,tree,city,rng,at}=site,desde=city.streetProps.length
  const plaza=Array.from({length:32},(_,i)=>[Math.cos(i*TAU/32)*8.451,Math.sin(i*TAU/32)*8.451])
  paving(site,plaza,0xc39779,M.paving,-.031)
  ribbon(site,plaza,.281,crema,M.marble,-.021,true)
  ribbon(site,plaza.map(([x,z])=>[x*.786,z*.786]),.271,arcilla,M.brick,-.019,true)
  ribbon(site,plaza.map(([x,z])=>[x*.33,z*.33]),.434,arcilla,M.brick,-.012,true)
  surface(site,plaza,-.031)
  const camino=[[-2.2,-28.311],[2.2,-30.127],[2.2,-8.011],[-2.2,-8.011]]
  paving(site,camino,arena,M.paving,-.035)
  ribbon(site,camino,.241,arcilla,M.brick,-.017,true)
  surface(site,camino,-.035)
  const jardin=[[-14.572,-25.166],[-7.231,-25.937],[12.752,-34.336],[11.988,-21.087],
    [6.179,-5.846],[-6.926,-5.772],[-14.416,-7.867]]
  paving(site,jardin,0x88aa5d,M.grass,-.057)
  surface(site,jardin,-.057)
  const corredor=[[-13.303,-25.772],[-9.58,-25.772],[-9.49,-7.375],[-5.848,-5.792],
    [-7.262,-3.762],[-13.303,-5.762]]
  paving(site,corredor,0xdac9ad,M.paving,-.024)
  surface(site,corredor,-.024)
  for(const s of [-1,1]){
    for(const [l,r] of [[-22.541,-14.921],[-12.427,-8.523],[-.377,5.627]]){
      const u=(l<-1?4.658:10.473)*s,v=(l+r)*.5
      if(!libre(city,...p(u,v),2.843,r-l,a))continue
      site.patch(u,v,2.843,r-l,0x709748,M.grass,-.043)
      tree(u,v,'palm',6.726+rng()*2.166)
      for(let j=0;j<8;j++)mata(m,...on(u-.943*s,l+(j+.5)*(r-l)/8,-.028),.426,j%2?0xd54768:0xffe6c1,rng)
    }
    for(const z of [-19.877,-8.927,3.911]){
      const u=(z>0?7.928:3.17)*s
      if(!libre(city,...p(u,z),.617,.617,a))continue
      at(u,z,0,()=>{
        m.post(0,-.212,0,2.411,.076,verde,M.metal,8,.044)
        m.post(0,2.197,0,.138,.136,verde,M.metal,8,.257)
        m.post(0,2.319,0,.323,.218,0xffdb94,M.lamp,8,.251)
        m.post(0,2.641,0,.215,.324,verde,M.metal,8,.044)
      })
      site.prop(u,z,.104,2.976)
      city.fixture(p(u,z),site.y+site.h(u,z)+2.515,.516)
    }
  }
  // Sombra lateral sobre el terreno llano junto al acceso occidental.
  for(const z of [-23.661,-19.05,-14.439,-9.828]){
    const u=-11.439
    if(!libre(city,...p(u,z),4.592,4.604,a))continue
    at(u,z,0,()=>{
      for(const s of [-1,1]){
        m.box(s*1.98,1.242,0,.247,3.222,.247,cal,M.plaster)
        m.box(s*1.98,2.825,0,.137,.223,4.624,verde,M.iroko)
        if(z< -20 || z> -11)buganvilla(m,s*1.911,.13,.115,s,rng)
      }
      for(let k=-5;k<=5;k++)m.box(0,2.983,k*.419,4.484,.162,.09,madera,M.iroko)
    })
    for(const s of [-1,1])site.rect(u+s*1.98,z,.247,.247,2.848)
    site.soffit(u,z,4.484,4.611,site.h(u,z)+2.711)
  }
  settleGarden(city,desde)
}

export function* carpas(world){
  const {city}=world
  for(const [x,z] of [larga,redonda]){
    const b=parcela(city,x,z,'')
    if(!b || ![24,34].includes(b.points.length))continue
    const base=city.land.base(x,z),cota=Math.max(...b.points.map(q=>city.land.base(...q)))
    b.height=cota-base+3.321+(b.points.length===24?4.741:3.978)
    b.modelo=carpa
  }
  for(const q of [[6683.95,-2451.105],[6684.27,-2439.8],[6702.21,-2402.075],[6702.57,-2454.855]]){
    const b=parcela(city,...q,'')
    if(b)b.modelo=cocina
  }
  yield
  const b=parcela(city,paso[0],paso[1],'')
  if(!b || b.points.length!==6)return
  b.height=2.549
  b.modelo=fuente
  const {p}=forecourt(world,paso,paseo,35,317)
  vistaBarrio(city,'La Cañada',{key:'Carpas',description:'Carpas de El Boticario',
    access:p(-1.773,6.384),face:p(.616,-13.452),pitch:-.087,hour:11.247})
}
