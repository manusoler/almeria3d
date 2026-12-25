import { M, UP, tint } from './mesh.js'
import { along, nearest, offset, pose } from './math.js'
import { sidewalk } from './city.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { bars } from './precinct.js'
import { paving, ribbon, surface } from './suelo.js'
import { plant } from './landscape.js'
import { contorno, frente, libre, maceta, paño, volumen } from './levante-arquitectura.js'
import { cal, naranjo } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const rosa=0xc28b74,piedra=0xeedbc2,forja=0x323838,teja=0xb55936,azul=0x314757

// Ventanas apaisadas o verticales con persianas a diferentes alturas.
// Las rejas más finas solo forman parte de la malla cercana.
export function ventana(m,x,y,w,h,seed,detalle,baja=false,c=forja){
  if(detalle)paño(m,x,y,.048,w+.126,h+.139,piedra)
  paño(m,x,y,.067,w,h,azul,M.window)
  if(!detalle)return
  const persiana=h*(seed%5===0?.978:.134+.134*(seed%4))
  paño(m,x,y,.081,.047,h,cal,M.metal)
  paño(m,x,y+(h-persiana)*.5,.092,w,persiana,0xeee9dc,M.shutter,[0,0,w,persiana])
  if(baja)m.box(x,y-h*.5-.041,.071,w+.195,.077,.188,cal,M.marble)
  else paño(m,x,y-h*.5-.041,.149,w+.195,.077,cal,M.marble)
  if(baja || seed%7===1){
    const n=Math.ceil(w/.134)
    for(let i=0;i<n;i++)paño(m,x+w*((i+.5)/n-.5),y,.124,.021,h,c,M.metal)
    for(const dy of [-.32,.36])paño(m,x,y+dy*h,.127,w,.031,c,M.metal)
  }
}

function tejados(m,b,y,color,detail){
  // En las plantas en H las dos crujías difieren tanto en longitud como
  // en anchura. Cada cumbrera se calcula a partir de sus propios hastiales.
  const p=contorno(b)
  const point=([x,z],h=0)=>[x,y+h,z]
  for(const [a,q,c,d] of [[p[0],p[1],p[6],p[7]],[p[2],p[3],p[4],p[5]]]){
    const front=point(along(a,q,.5),1.357),back=point(along(d,c,.5),1.357)
    m.tri(point(a),point(q),front,color,M.plaster)
    m.tri(point(c),point(d),back,color,M.plaster)
    m.quad(point(a),front,back,point(d),teja,M.tile,[0,0,3.126,12])
    m.quad(front,point(q),point(c),back,tint(teja,1.103),M.tile,[0,0,3.126,12])
    if(detail){
      m.tube(front,back,.119,.119,0xd38762,M.plaster,6)
      for(const [u,v] of [[a,q],[d,c]]){
        const mid=along(u,v,.5)
        for(const e of [u,v])m.tube(point(e,.033),point(mid,1.411),.072,.072,0xe58b5e,M.plaster,5)
      }
    }
  }
}

function terrazas(m,wall,top,w,detail,semilla,vuelo){
  const l=1.69,f=top/4
  wall(-w*.5,-l)
  wall(l,w*.5)
  wall(-l,l,undefined,f)
  const z=vuelo?.46:.091
  paño(m,0,(top+f)*.5,-.781,2*l,top-f,0x987866)
  for(const s of [-1,1]){
    const x=s*l
    m.quad([x,f,0],[x,f,-.789],[x,top,-.789],[x,top,0],piedra,M.plaster)
  }
  for(let i=1;i<4;i++){
    const y=f*i
    if(detail)m.box(0,y,(z-.781)/2,l*2+.079,.229,z+.781,rosa,M.plaster)
    for(const s of [-1,1])paño(m,s*.773,y+1.153,-.762,1.291,2.214,0x3e5261,M.glass)
    if(!detail){
      paño(m,0,y+.61,z,2*l,.768,0xb7a392,M.rail,[0,0,2.53,1])
      continue
    }
    bars(m,l*2,z,y+.091,.96,forja)
    const screen=semilla%2?1:-1
    for(let j=0;j<12;j++)paño(m,screen*.381,y+1.143+j*.137,z-.158,1.246,.087,piedra)
    if(vuelo)for(const s of [-1,1]){
      m.at(pose(s*l,0,.228,Math.PI*.5),()=>bars(m,.454,0,y+.087,.973,forja))
    }
    if((i+semilla)%3===1)maceta(m,-screen*.921,y+.121,z-.315,.278,0xde5244)
  }
}

function bloque(m,b,city,detail){
  const semilla=Math.abs(b.seed),color=semilla%2?0xf9edd6:0xeee0c7
  const top=b.height-.474,f=top/4
  volumen(m,b,city,color,({i,w,base,wall})=>{
    const costado=i===3 || i===7,portal=i===b.puche.portal
    if(costado)terrazas(m,wall,top,w,detail,semilla,i===3)
    else wall()
    for(let j=1;j<4;j++)paño(m,0,j*f,.037,w,.298,rosa)
    if(w<2.1)return
    if(detail)m.box(0,top-.134,.041,w+.092,.249,.253,color,M.plaster)
    if(!costado){
      const lado=i===0 || i===4?1:-1
      for(let j=0;j<4;j++)ventana(m,0,j*f+1.679,1.047,1.317,semilla+i+j,detail,j===0)
      // Celosías de hormigón en el tendedero, donde se juntan las alas.
      const x=lado*(w*.5-.878)
      for(let j=0;j<4;j++){
        paño(m,x,j*f+f*.501,.059,1.748,f-.313,0x595048)
        if(!detail)continue
        for(let k=0;k<8;k++)paño(m,x,j*f+.176+k*(f-.34)/7,.079,1.746,.092,piedra)
        for(let k=0;k<5;k++)paño(m,x-.781+k*.39,j*f+f*.5,.087,.074,f-.313,piedra)
      }
      return
    }
    const gap=(w*.5-1.785)/3
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        const x=s*(1.785+(k+.5)*gap)
        ventana(m,x,j*f+1.731,Math.min(1.286,gap*.56),1.358,semilla+k+i+j,detail,j===0)
      }
      if(detail)m.box(s*(w*.5-1.893),top/2,.132,.093,top+.243,.112,0xa9a7a1,M.metal)
    }
    if(!portal){
      for(const x of [-.771,.771])ventana(m,x,1.698,1.079,1.346,semilla,detail,true)
      return
    }
    const y=base+(b.puche.rampa?.47:0)
    paño(m,0,y+1.169,.067,2.381,2.362,forja,M.metal)
    for(const s of [-1,1]){
      paño(m,s*.576,y+1.313,.083,1.057,1.932,0x445159,M.glass)
      if(detail)m.box(s*.131,y+1.111,.128,.057,.471,.074,piedra,M.metal)
    }
    if(detail){
      m.box(-1.531,y+1.525,.098,.178,.443,.113,forja,M.metal)
      if(b.puche.rampa){
        m.box(1.523,y+2.013,.071,.416,.427,.094,azul,M.porcelain)
        letters(m,'AM',[1.523,y+2.013,.128],[1,0],.367,.222,cal)
      }
      m.box(0,y+2.43,.321,2.804,.114,.716,cal,M.marble)
    }
  },top,teja)
  tejados(m,b,city.land.base(b.cx,b.cz)+top,color,detail)
  return true
}

function acceso(site){
  const {m,p,a,y,city,h,rect}=site
  const e=city.net.nearest(...p(0,0),{drive:true,radius:14})?.e
  const borde=u=>e?nearest(...p(u,0),e.a,e.b).d-e.road.width/2-sidewalk(e.road)+.109:5.935
  const suelo=[[-9.384,.004],[-9.384,borde(-9.384)],[9.384,borde(9.384)],[9.384,.004]]
  paving(site,suelo,0xd9c8b9,M.paving,-.038)
  surface(site,suelo,-.039)
  ribbon(site,[[-9.234,borde(-9.234)-.542],[9.234,borde(9.234)-.542]],.138,rosa,M.paving,-.011)
  for(let i=0;i<3;i++){
    const v=i?2.287+(i-1)*.383:1.049,d=i?.383:2.096,t=.47-i*.168
    m.box(0,t-.413,v,3.248,.826,d,piedra,M.ashlar)
    m.floor(0,t+.006,v+d*.5-.049,3.22,.087,rosa,M.tile)
    city.addStep(...p(0,v),3.248,d+.003,a,y+t+.007)
  }
  const x0=1.624,x1=7.788,lo=h(x1,1.219)+.018
  const high=u=>.47+(lo-.47)*(u-x0)/(x1-x0)
  const q=(u,v,t=0)=>[u,high(u)+t,v]
  m.quad(q(x0,2.031),q(x1,2.031),q(x1,.423),q(x0,.423),piedra,M.paving,[0,0,2.03,.512],UP)
  city.addStep(...p((x0+x1)/2,1.227),x1-x0,1.608,a,y,u=>high((x0+x1)/2+u))
  for(const v of [.423,2.031]){
    m.quad(q(x0,v),q(x1,v),q(x1,v,-.656),q(x0,v,-.656),0xc6977e,M.ashlar)
    for(const t of [.688,.978])m.tube(q(x0,v,t),q(x1,v,t),.039,.039,0x788589,M.metal,6)
    for(let i=0;i<=5;i++){
      const u=x0+(x1-x0)*i/5
      m.tube(q(u,v),q(u,v,1.032),.041,.041,forja,M.metal,6)
    }
    rect((x0+x1)/2,v,x1-x0,.091,1.42)
  }
  naranjo(site,-7.76,3.37)
}

export function asignarBloque(b){
  b.puche={sector:'norte',portal:b.cx<2875?3:7}
  b.modelo=bloque
}

export function* mairena(world){
  const {city}=world
  for(const [x,z] of [[2906.605,-1028.82],[2903.26,-1072.9],[2852.895,-1047.23],[2848.82,-1089.88]]){
    const b=city.buildingAt(x,z)
    if(b?.modelo!==bloque)continue
    const f=frente(contorno(b),b.puche.portal)
    const pos=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    if(!libre(city,...pos(0,3.063),18.837,5.837,f.yaw))continue
    b.puche.rampa=true
    forecourt(world,[f.x,f.z,f.yaw],acceso,13,284)
    if(x===2852.895)vistaBarrio(city,'El Puche',{key:'Mairena',description:'El Puche Norte · Avenida Antonio de Mairena',
      access:pos(-7.73,5.47),face:pos(-.514,.681),pitch:-.244,hour:10.475})
    yield
  }
  for(let i=0;i<15;i++){
    const p=along([2871.515,-1154.497],[2883.431,-999.117],i/14)
    const tree=plant(city,...p,'tree',7.834+i%3)
    if(tree)tree.copa='extendida'
  }
}
