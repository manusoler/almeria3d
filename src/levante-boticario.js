import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { boulder } from './coast.js'
import { agave } from './nature.js'
import { forecourt } from './forecourt.js'
import { paving, ribbon, surface, settleGarden, walkway } from './suelo.js'
import { contorno, frente, libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { arcilla, cal, crema, verde, mata, chumbera, panel } from './levante-jardin.js'
import { esparto } from './levante-cite.js'
import { vistaBarrio } from './vistas-barrio.js'
import { carpas } from './levante-carpas.js'

const nogal=0x5a3825,cedro=0xaa7246,losa=0xe6c79c,teja=0xad623d
const alero=2.984,cumbrera=4.961
const roca=[6559.73,-2701.465,-.076]

// Los faldones se pliegan desde cada lado de la planta medida hacia
// una linterna octogonal. Las vigas radiales quedan vistas por debajo.
function cubierta(m,b,y,detail){
  const planta=contorno(b)
  const ray=(p,r,h)=>[b.cx+(p[0]-b.cx)*r,y+h,b.cz+(p[1]-b.cz)*r]
  for(let i=0;i<planta.length;i++){
    const l=planta[i],r=planta[(i+1)%planta.length]
    const pt=(p,u)=>ray(p,1.103-.883*u,alero+u*1.194)
    m.quad(pt(l,0),pt(r,0),pt(r,1),pt(l,1),i%2?teja:0xba6944,M.brick,[0,0,1.13,.97])
    m.quad(pt(l,1),pt(r,1),ray(r,.22,4.619),ray(l,.22,4.619),verde,M.metal)
    m.tri(ray(l,.25,4.612),ray(r,.25,4.612),[b.cx,y+cumbrera,b.cz],teja,M.plaster)
    if(!detail)continue
    for(const k of [0,.5,1]){
      const p=[l[0]+(r[0]-l[0])*k,l[1]+(r[1]-l[1])*k]
      m.tube(pt(p,0),pt(p,1),k===.5?.046:.073,.044,arcilla,M.plaster,6,false)
      m.tube(ray(p,1.102,alero-.044),ray(p,.083,4.253),.092,.056,nogal,M.iroko,6)
    }
    m.tube(pt(l,0),pt(r,0),.108,.108,nogal,M.iroko,6)
    m.tube(pt(l,1),ray(l,.22,4.624),.051,.051,cedro,M.iroko,6)
    m.tube(ray(l,.26,4.612),ray(r,.26,4.612),.058,.058,nogal,M.iroko,6)
  }
  m.post(b.cx,y+4.839,b.cz,.381,.066,verde,M.metal,8,.012)
}

function refugio(m,b,city,detail){
  const p=contorno(b),y=city.land.base(b.cx,b.cz)
  cubierta(m,b,y,detail)
  for(let i=0;i<p.length;i++){
    const {x,z,w,yaw}=frente(p,i)
    m.at(pose(x,y,z,yaw),()=>{
      m.box(-w/2,1.413,0,.209,3.319,.219,nogal,M.iroko)
      m.box(0,alero-.109,0,w,.172,.208,nogal,M.iroko)
      if(detail){
        m.box(-w/2,.095,0,.353,.408,.353,crema,M.marble)
        for(const s of [-1,1]){
          m.tube([(w/2-.078)*s,2.104,0],[(w/2-.94)*s,alero-.152,0],.085,.085,cedro,M.iroko,6)
        }
      }
      if(!(i%2))return
      // Banco y antepecho sólo en las caras intermedias. Desde cualquiera
      // de los cuatro accesos se ve el claro entre los troncos de enfrente.
      m.box(0,.468,-.237,w-.24,.119,.496,cedro,M.iroko)
      m.box(0,.891,0,w,.204,.128,nogal,M.iroko)
      if(!detail)return
      for(const s of [-1,1])m.box(.937*s,.158,-.237,.151,.548,.426,nogal,M.iroko)
      for(let j=0;j<12;j++)m.box((j-5.5)*w/13,.691,0,.049,.366,.066,cedro,M.iroko)
      for(const t of [-.118,-.298])m.box(0,.531,t,w-.255,.017,.024,nogal,M.iroko)
    })
  }
  return true
}

function mirador(world,b){
  const {city}=world,planta=contorno(b)
  b.modelo=refugio
  b.height=cumbrera+.257
  b.clearance=alero-.219
  b.passages=[{a:[b.cx-1,b.cz],b:[b.cx+1,b.cz],width:6.754}]
  city.addCeiling(b.cx,b.cz,8.751,8.751,0,city.land.base(b.cx,b.cz)+b.clearance)
  for(let i=0;i<planta.length;i++){
    const {x,z,w,yaw}=frente(planta,i)
    city.solid(...planta[i],.342,.342,yaw,alero)
    if(i%2)city.solid(...offset([x,z],0,-.213,yaw),w-.257,.556,yaw,.989)
  }
}

// Las casetas de servicio se distinguen del mirador por el zócalo de
// cerámica, las puertas lisas y los respiraderos en las caras laterales.
function caseta(m,b,city,detail){
  const oct=b.points.length===8,alto=oct?alero:3.102
  volumen(m,b,city,cal,({i,w,base,wall})=>{
    wall()
    paño(m,0,base+.213,.048,w,.766,0xd19359,M.ashlar)
    m.box(0,alto-.12,.056,w+.081,.203,.22,verde,M.metal)
    if(i%4===0){
      paño(m,0,base+1.094,.083,1.203,2.288,verde,M.metal)
      if(!detail)return
      for(const s of [-1,1])m.box(.617*s,base+1.078,.102,.107,2.392,.137,cedro,M.iroko)
      m.box(0,base+2.268,.117,1.35,.094,.131,cedro,M.iroko)
      m.box(.404,base+1.052,.143,.174,.059,.067,crema,M.metal)
    }else{
      paño(m,0,2.064,.061,w-.647,.623,0x2d3f41,M.glass)
      if(!detail)return
      for(let j=0;j<4;j++)m.box(0,1.811+j*.154,.109,w-.547,.071,.139,cedro,M.iroko)
      m.box(-w/2,1.244,.029,.183,3.416,.182,nogal,M.iroko)
    }
  },alto,crema)
  const y=city.land.base(b.cx,b.cz)
  if(oct)cubierta(m,b,y,detail)
  else{
    const p=contorno(b)
    for(let i=0;i<p.length;i++){
      const l=p[i],r=p[(i+1)%p.length]
      m.tri([l[0],y+3.116,l[1]],[r[0],y+3.116,r[1]],[b.cx,y+3.846,b.cz],teja,M.brick)
    }
  }
  return true
}

function rocalla(site){
  const {m,p,a,city,on,rng}=site,desde=city.streetProps.length
  const contorno=Array.from({length:8},(_,i)=>{
    const t=(i+.5)*Math.PI*.25
    return [Math.sin(t)*5.634,Math.cos(t)*5.634]
  })
  paving(site,contorno,losa,M.paving,-.019)
  ribbon(site,contorno,.157,teja,M.porcelain,-.011,true)
  surface(site,contorno,-.019)
  const paseo=[[-1.289,4.964],[1.289,4.964],[1.347,10.746],[.919,11.76],[0,12.086],[-.919,11.76],[-1.347,10.746]]
  paving(site,paseo,0xc17b4b,M.brick,-.027)
  surface(site,paseo,-.027)
  walkway(site,[[0,-5.117],[0,-7.995]],2.527,losa,M.paving,-.026)
  panel(site,3.456,6.759,.541,'EL BOTICARIO','ROCAS Y FLORA')
  for(const s of [-1,1]){
    const bancal=[[2.09,5.991],[2.31,10.618],[5.31,11.388],[6.897,10.511],
      [8.217,8.839],[8.13,5.222],[5.796,3.765],[3.359,5.688]].map(([x,z])=>[s*x,z])
    paving(site,bancal,0xcb9962,M.dirt,-.048)
    ribbon(site,bancal,.154,0x92674e,M.rock,-.02,true,.091)
    for(const [x,z,r,i] of [[5.493,5.373,1.039,1],[7.069,8.093,.736,2],[4.471,9.986,.821,3],
      [3.341,6.315,.396,4],[5.104,7.297,.641,5],[2.962,9.294,.554,6]]){
      const u=x*s
      if(!libre(city,...p(u,z),2*r,1.7*r,a))continue
      if(i<4){
        boulder(m,...on(u,z,.162*r),1.266*r,1.227*r,.884*r,rng,true,i===1?0x9c5941:i===2?0xa9a795:0x493e3a)
        site.prop(u,z,.884*r,r)
      }else if(i===5)chumbera(m,...on(u,z,-.064),.874,rng)
      else agave(m,...on(u,z,-.01),.953,rng,true)
    }
    for(let i=0;i<21;i++){
      const u=s*(2.451+rng()*4.618),v=6.055+rng()*4.602
      if(!libre(city,...p(u,v),.522,.533,a))continue
      if(i%2)esparto(m,...on(u,v,-.033),.526+rng()*.437,rng)
      else mata(m,...on(u,v,-.04),.216+rng()*.239,i%3?0xffde86:0xd599df,rng)
    }
  }
  for(const [u,v] of [[7.014,1.575],[-6.292,4.997],[7.57,10.911],[-5.942,11.288]])site.tree(u,v,'palm',6.54+rng()*2.214)
  for(let i=0;i<8;i++){
    const u=i*3.743-6.377
    for(const v of [-16.742,-24.273]){
      if(libre(city,...p(u,v),3.893,3.893,a))site.tree(u,v,'tree',6.067+rng()*2.742)
    }
  }
  settleGarden(city,desde)
}

export function* boticario(world){
  const {city}=world
  for(const [x,z] of [[6616.9,-2749.8],[6736.93,-2524.31],[6685.48,-2561.12],[6548.33,-2769.96]]){
    const b=parcela(city,x,z,'')
    if(!b || ![8,4].includes(b.points.length))continue
    b.modelo=caseta
    b.height=b.points.length===8?cumbrera+.257:3.846
  }
  const b=parcela(city,roca[0],roca[1],'')
  if(b && b.points.length===8){
    mirador(world,b)
    const {p}=forecourt(world,roca,rocalla,22,279)
    vistaBarrio(city,'La Cañada',{key:'Rocalla',description:'Rocalla de El Boticario',
      access:p(-.063,10.043),face:p(1.472,.027),pitch:-.048,hour:15.477})
  }
  yield
  yield* carpas(world)
}
