import { numero } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { cadence } from './marcha.js'
import { clamp, heading, nearest, offset } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkLevel } from './suelo.js'
import { ventana } from './ventanas.js'

const calle='Calle Miguel Rúa',crema=0xe4d8c2,moldura=0xd6c8ae,zocalo=0xa58f74,hierro=0x2f2c2b,chapa=0x8f8c86
const ancho=7.296,cochera=-1.78,portal=2.05,lapida=.63

function arco(m,x,y,r,z,color,material){
  for(let k=0;k<8;k++){
    const a=Math.PI*k/8,d=Math.PI*(k+1)/8
    m.quad([x,y,z],[x+r*Math.cos(a),y+r*.42*Math.sin(a),z],[x+r*Math.cos(d),y+r*.42*Math.sin(d),z],[x,y,z],
      color,material,undefined,[0,0,1])
  }
}

function puerta(m,t,w,h,detalle){
  const alto=Math.min(2.42,h-.5)
  paño(m,0,alto/2,.03,w,alto,0x2b211c,M.iroko)
  arco(m,0,alto,w/2+.16,.02,moldura,M.plaster)
  for(const s of [-1,1])m.box(s*(w/2+.09),alto/2,.04,.14,alto,.08,moldura,M.plaster)
  numero(m,0,alto+.27,'38')
  if(detalle){
    reja(m,0,alto/2,.07,w-.16,alto-.14,hierro)
    m.box(w/2-.16,1.05,.1,.03,.16,.04,0xb9a06a,M.chrome)
  }
  return true
}

function placa(m,x,y){
  m.box(x,y,.03,1.44,.9,.035,0xe8e2d6,M.marble)
  m.box(x,y,.045,1.34,.8,.012,0xf4efe6,M.marble)
  for(const s of [-1,1])for(const t of [-1,1])m.post(x+s*.64,y+t*.37,.05,.012,.016,0xb9a06a,M.chrome,6)
  letters(m,'AQUÍ SE RODÓ LA MÍTICA',[x,y+.3,.054],[1,0],1.28,.095,0x3a342e,null,M.decal)
  letters(m,'EL HOMBRE',[x,y+.11,.054],[1,0],.9,.16,0x2a2522,null,M.decal)
  letters(m,'QUE SUSURRABA',[x,y-.09,.054],[1,0],1.28,.16,0x2a2522,null,M.decal)
  letters(m,'A LOS BUZONES',[x,y-.29,.054],[1,0],1.26,.16,0x2a2522,null,M.decal)
}

function fachada(o){
  const {m,w,y,nivel,top,cota,detalle}=o
  paño(m,0,(y+top)/2,0,w,top-y,crema,M.plaster,[0,0,w/3,(top-y)/3])
  const g=cota(cochera),c=cota(lapida)
  paño(m,0,(y+g+.78)/2,.014,w,g+.78-y,zocalo,M.marble,[0,0,w/1.6,.6])
  paño(m,cochera,g+1.32,.04,3,2.64,chapa,M.shutter,[0,0,3,2.64])
  arco(m,cochera,g+2.64,1.5,.04,chapa,M.shutter)
  for(const s of [-1,1])m.box(cochera+s*1.57,g+1.32,.045,.14,2.64,.09,moldura,M.plaster)
  placa(m,lapida,c+1.98)
  m.box(lapida,c+1.1,.06,.34,.25,.11,0x2f4a3a,M.metal)
  m.box(lapida,c+1.15,.118,.24,.022,.006,0x151515,M.metal)
  m.box(lapida,c+1.06,.118,.1,.05,.004,0xd9c27a,M.chrome)
  m.box(0,nivel-.06,.07,w,.12,.16,moldura,M.plaster)
  const piso=(top-nivel)/2
  // Mirador sobre la cochera y dos huecos con balconcillo sobre el portal.
  m.box(cochera,nivel+piso/2,.3,3.1,piso,.6,crema,M.plaster)
  m.box(cochera,nivel+.07,.32,3.3,.14,.7,moldura,M.plaster)
  m.box(cochera,nivel+piso-.05,.32,3.3,.1,.7,moldura,M.plaster)
  for(let k=0;k<2;k++){
    const base=nivel+k*piso,z=k?.02:.62
    for(const [x,a] of [[cochera,1.25],[portal,1.1]]){
      const f=x===portal?.02:z
      ventana(m,x,base+piso*.52,f+.02,a,1.45,0xf1ece2,0x59646c,detalle)
      m.box(x,base+piso*.52+.82,f+.03,a+.3,.1,.07,moldura,M.plaster)
      for(const s of [-1,1])m.box(x+s*(a/2+.1),base+piso*.52,f+.03,.1,1.6,.06,moldura,M.plaster)
      paño(m,x,base+piso*.52-.42,f+.09,a+.1,.6,hierro,M.rail,[0,0,a,1])
    }
  }
  m.box(0,top-.09,.08,w+.06,.18,.2,moldura,M.plaster)
}

export function* casaRua(city){
  if(!city.survey)return
  const b=city.blocks.cell(851.89,-672.19).find(t=>Math.hypot(t.cx-851.89,t.cz+672.19)<.02 &&
    !t.modelo && !t.modelled && !t.passages && !t.frentesCentro)
  if(!b)return
  const p=contorno(b),i=p.findIndex((q,k)=>{
    const f=frente(p,k)
    return Math.abs(f.w-ancho)<.08 && Math.hypot(f.x-846.41,f.z+672.2)<.2
  })
  if(i<0)return
  b.outer=p
  ;(b.frentesCentro=[])[i]=fachada
  const entrada=alta(city,b,i,ancho/2+portal-.52,ancho/2+portal+.52,'door','','38',puerta,calle)
  yield
  const cara=frente(p,i),q=(u,v)=>offset([cara.x,cara.z],u,v,cara.yaw)
  const tramos=city.net.edges.filter(e=>e.road.name===calle).map(e=>[e.a,e.b])
  if(!entrada || !tramos.length)return
  let eje
  for(const [a,c] of tramos){
    const t=nearest(...q(lapida,4),a,c)
    if(!eje || t.d<eje.d)eje=t
  }
  city.rua={tramos,puerta:q(portal,1.1),margen:9.5}
  const zona=paseoBarrio(city,'Barrio Alto',18.6)
  zona.vista('PlacaRua','La placa de Miguel Rúa, 38',q(lapida+1.15,1.75),q(lapida-.75,0),.16,[[eje.x,eje.z]])
  zona.vista('Rua38','Calle Miguel Rúa, 38',q(lapida+.2,3.9),q(lapida,0),.02,[[eje.x,eje.z]],{aliases:'Miguel Rúa 38 placa'})
  return {b,cara,entrada}
}

const enCalle=(r,x,z)=>r.tramos.some(([a,b])=>nearest(x,z,a,b).d<r.margen)

export function pasoRua(sim,dt){
  const r=sim.city.rua
  if(!r)return
  const w=sim.walker,a=[w.x,w.z]
  const dentro=!sim.drive && !sim.room && !sim.passenger && enCalle(r,w.x,w.z)
  let f=sim.filiberto
  if(f && (sim.room || Math.hypot(f.x-w.x,f.z-w.z)>(dentro?28:34)))f=sim.filiberto=null
  if(!f){
    if(!dentro)return
    const sale=Math.hypot(r.puerta[0]-w.x,r.puerta[1]-w.z)<38
    const [x,z]=sale?r.puerta:[w.x-Math.sin(w.yaw)*7,w.z+Math.cos(w.yaw)*7]
    f=sim.filiberto={x,z,y:walkLevel(sim.city,x,z),yaw:heading([x,z],a),speed:0,phase:0,gait:1,style:6}
  }
  const d=Math.hypot(w.x-f.x,w.z-f.z)
  f.yaw=d>.05?heading([f.x,f.z],a):f.yaw
  f.speed=dentro?clamp((d-.72)*4.5,0,6.3):0
  f.gait=f.speed>.05?1:0
  if(f.speed>0){
    const paso=Math.min(f.speed*dt,d-.72)
    f.x+=(w.x-f.x)/d*paso
    f.z+=(w.z-f.z)/d*paso
    f.y=walkLevel(sim.city,f.x,f.z)
    f.phase+=paso*cadence(f.speed)
  }
}

export function dibujarRua(people,items,sim){
  const f=sim.filiberto
  if(f && sim.exterior)people.draw(items,f,f.style,sim.time)
}
