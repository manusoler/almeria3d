import { M, tint, UP } from './mesh.js'
import { nearest, offset, pose, random } from './math.js'
import { forecourt } from './forecourt.js'
import { paving, ribbon, surface } from './suelo.js'
import { parasol, table } from './merenderos.js'
import { contorno, frente, libre, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { arcilla, buganvilla, cal, crema, mata, naranjo } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const pinturas=[0xfffdf3,0xfffcf4,0xf5f8ee,0xfff5dc,0xf9ead9,0xfdfcef]
const maderas=[0x235577,0x29716c,0x216d84,0x9c5330,0x536e54,0x285578,0x428e94]
const piedra=0xf5dec6,laton=0xd89b49

function ventana(m,x,y,z,w,h,color,detail,rejas){
  paño(m,x,y,z,w+.217,h+.193,piedra)
  paño(m,x,y,z+.012,w,h,0x365060,M.glass)
  const l=w*.239
  for(const s of [-1,1]){
    const u=x+s*(w*.5+l*.52)
    paño(m,u,y,z+.026,l,h+.043,color)
    if(detail){
      paño(m,u,y,z+.04,l*.811,h-.092,tint(color,1.173),M.shutter,[0,0,l,h])
      m.box(u,y,z+.046,l,.041,.046,color,M.iroko)
    }
  }
  if(detail){
    m.box(x,y,z+.043,.048,h,.06,cal,M.iroko)
    m.box(x,y+.143,z+.043,w,.063,.06,cal,M.iroko)
    m.box(x,y-h*.5-.043,z+.045,w+.283,.134,.204,cal,M.marble)
    if(rejas)reja(m,x,y,z+.132,w-.104,h,0x3f4543)
  }
}

function entrada(m,x,y,color,detail){
  paño(m,x,y+1.031,.055,1.393,2.489,piedra)
  paño(m,x,y+1.014,.078,1.173,2.273,color,M.iroko)
  if(!detail)return
  for(const h of [.517,1.557]){
    m.box(x,y+h,.082,.86,.873,.053,tint(color,.647),M.iroko)
    m.box(x,y+h,.117,.764,.711,.036,tint(color,1.234),M.iroko)
  }
  m.box(x+.461,y+1,.136,.071,.241,.046,laton,M.metal)
  m.ellipsoid(x+.46,y+1.031,.171,.061,.061,.052,laton,M.metal,6,3)
  m.box(x,y+2.231,.124,1.461,.113,.291,cal,M.marble)
}

function toldo(m,x,y,w,c){
  const n=Math.ceil(w/.192)
  for(let i=0;i<n;i++){
    const u=x+w*(i/n-.5),v=u+w/n
    m.quad([u,y-.268,.931],[v,y-.268,.931],[v,y,.099],[u,y,.099],i%2?crema:c,M.cloth,undefined,UP)
    m.quad([u,y-.417,.931],[v,y-.417,.931],[v,y-.268,.931],[u,y-.268,.931],i%2?crema:c,M.cloth)
  }
  for(const s of [-1,1]){
    const u=x+s*.48*w
    m.tube([u,y-.747,.047],[u,y-.272,.93],.026,.026,cal,M.metal,5)
  }
}

function chalet(m,b,city,detail){
  const seed=Math.abs(b.seed),c=maderas[seed%maderas.length],color=pinturas[seed%pinturas.length]
  const alto=b.height>5.37
  const {front,libres,altos,porche}=b.costa
  return volumen(m,b,city,color,({i,w,base,wall})=>{
    wall()
    const plantaBaja=(libres & 1<<i)!==0
    if(!plantaBaja && !(altos & 1<<i))return
    const principal=i===front
    const z=base+.05
    const n=Math.max(principal?2:1,Math.floor(w/2.853))
    const dx=w/n,ancho=Math.min(1.364,dx*.473)
    const door=principal?(n===2?seed%2:Math.floor(n/2)):-1
    if(detail || principal){
      paño(m,0,base+.199,.016,w,.648,principal?piedra:0xe9ddd1,M.marble,[0,0,w/1.26,.49])
      paño(m,0,base+.518,.023,w,.078,c,M.porcelain)
      paño(m,0,b.height-.215,.031,w,.115,c)
      if(detail)m.box(0,b.height-.047,.036,w+.121,.158,.281,color,M.plaster)
    }
    for(let k=0;k<n;k++){
      const u=(k+.5)*dx-w/2
      if(k===door)entrada(m,u,z,c,detail)
      else if(plantaBaja)ventana(m,u,z+1.518,.045,ancho,1.096,c,detail && principal,seed%4===2)
      if(alto){
        const level=b.height-1.748
        ventana(m,u,level,.056,ancho,1.248,c,detail && principal,false)
        if(detail && principal && k===door){
          m.box(u,level-.767,.369,ancho+.53,.136,.77,cal,M.marble)
          reja(m,u,level-.341,.717,ancho+.381,.754,c)
          for(const s of [-1,1])m.at(pose(u+s*(ancho+.38)*.5,level-.341,.381,Math.PI*.5),
            ()=>reja(m,0,0,0,.697,.754,c))
        }
      }
      if(detail && principal && !porche && k!==door && (seed+k)%3===1)toldo(m,u,z+2.324,ancho+.45,c)
    }
    if(!detail || !principal)return
    const x=(door+.5)*dx-w/2
    if(!porche){
      m.box(x,z+2.434,.359,1.946,.129,.791,seed%2?arcilla:cal,M.marble)
      for(const s of [-1,1])m.tube([x+s*.802,z+2.097,.072],[x+s*.802,z+2.353,.618],.041,.044,c,M.metal,6)
    }
    if(seed%4===1 || porche){
      m.box(x-.849,z+1.889,.107,.068,.219,.189,c,M.metal)
      m.box(x-.849,z+1.811,.167,.172,.214,.143,0xffe6a3,M.lamp)
    }
  },b.height,seed%4?0xeed3b3:0xbc7355)
}

function patio(site,width,c,rng){
  const {m,city,p,a,h,rect}=site
  const l=width*.5
  for(const s of [-1,1]){
    const extra=libre(city,...p(s*(l+5.416),.494),7.194,11.776,a)
    const w=extra?l+8.972:l
    const lawn=[[.82*s,3.027],[.82*s,6.311],[w*s,6.311]]
    if(extra)lawn.push([w*s,-5.374],[(l+1.861)*s,-5.374],[(l+1.861)*s,3.027])
    else lawn.push([l*s,3.027])
    paving(site,lawn,0x98b466,M.grass,-.017,3.423)
    surface(site,lawn,-.017)
    ribbon(site,[[s*.852,3.072],[s*.852,6.234],[s*w,6.234]],.154,crema,M.marble,-.247,false,.287)
    for(let i=0;i<6;i++)mata(m,...site.on(s*(l-.331),3.327+i*.493,.073),.342,i%2?0xd43266:0xf69932,rng)
    if(!extra)continue
    const x=(l+4.134)*s
    const pathWidth=1.89
    const path=[[-.02,2.966],[pathWidth,2.966],[pathWidth,-4.785],[-.02,-4.785]]
      .map(([u,v])=>[(l+u)*s,v])
    paving(site,path,0xe7d2af,M.paving,-.021,3.112)
    surface(site,path,-.021)
    naranjo(site,x+s*2.438,2.809)
    naranjo(site,x-s*2.532,4.114)
    site.tree(s*(w-.868),5.621,'palm',5.939)
    for(const v of [-4.711,1.371])site.tree(s*(w-.833),v,'cypress',5.533)
    if(s<0)continue
    const y=h(x,-.833)+.106
    m.box(x,y-.224,-.838,3.441,.441,3.489,crema,M.paving)
    city.addStep(...p(x,-.838),3.45,3.485,a,site.y+y)
    m.at(pose(x,y,-.833,.913),()=>table(m,c,0,1))
    parasol(m,x,y,-.833,1.744,2.752,c)
    rect(x,-.833,1.071,2.028,.813,.913)
    site.soffit(x,-.833,3.467,3.467,y+2.139)
  }
  const path=[[-.819,2.964],[.819,2.964],[.819,6.318],[-.819,6.318]]
  paving(site,path,crema,M.paving,.011,3.154)
  surface(site,path,.011)
  ribbon(site,[[-.847,6.33],[.844,6.33]],.13,crema,M.marble,-.233,false,.269)
}

function porche(site,w,seed){
  const {m,on,rect,soffit}=site
  const c=maderas[Math.abs(seed)%maderas.length],rng=random(seed)
  const width=Math.min(w-.583,8.514)
  patio(site,width,c,rng)
  const pad=[[-width/2,.016],[width/2,.016],[width/2,2.974],[-width/2,2.974]]
  site.patch(0,1.49,width,2.965,0xecc298,M.paving,.067,2.427)
  surface(site,pad,.067)
  ribbon(site,pad,.137,arcilla,M.marble,.084,true)
  const u=width*.5-.236
  for(const s of [-1,1]){
    const q=s*u
    m.box(q,1.196,2.352,.183,2.977,.183,cal,M.iroko)
    m.box(q,.232,2.352,.323,.636,.314,crema,M.marble)
    m.box(q,2.549,2.352,.346,.196,.313,c,M.iroko)
    m.tube([q,2.037,2.352],[q-s*.518,2.502,2.352],.061,.059,c,M.iroko,5)
    rect(q,2.352,.339,.321,2.731)
    m.box(q,2.631,1.368,.169,.219,2.696,cal,M.iroko)
    if(s<0)buganvilla(m,q-.11,.113,2.51,s,rng)
    else maceta(m,q,.073,1.625,.276)
  }
  m.box(0,2.592,2.353,width+.134,.211,.197,c,M.iroko)
  for(let i=0;i<=14;i++){
    const x=(i/14-.5)*width
    m.box(x,2.741,1.379,.134,.174,2.816,cal,M.iroko)
    if(i<14 && seed%2)m.quad([x,2.796,2.719],[x+width/14,2.796,2.719],
      [x+width/14,2.796,.018],[x,2.796,.018],i%2?crema:c,M.cloth,undefined,UP)
  }
  soffit(0,1.365,width,2.756,2.489)
  // Una cenefa de rombos une ambos extremos de la terraza.
  for(let i=-5;i<=5;i++){
    const x=i*.397
    m.quad(on(x-.188,2.663,.091),on(x,2.852,.091),on(x+.188,2.663,.091),on(x,2.474,.091),i%2?c:cal,M.porcelain,undefined,UP)
  }
}

// Se identifica el frente de calle en cada manzana. Las adosadas
// conservan las medianeras ciegas y el patio de su huella catastral.
function adosada(city,b){
  if(b.monument || b.modelled || b.modelo || b.minHeight || b.plinth || b.holes || b.facades ||
    b.roof || b.passages || b.party || b.height>7.23 || b.height<3 || b.points.length>24)return
  if(city.survey?!['house','terrace'].includes(b.type):b.type!=='yes')return
  const p=contorno(b)
  let score=-Infinity,front=-1,libres=0,altos=0
  for(let i=0;i<p.length;i++){
    const {x,z,w,yaw}=frente(p,i)
    if(w<2.391)continue
    const adjacent=city.buildingAt(...offset([x,z],0,.531,yaw))
    if(adjacent){
      if(adjacent.height<b.height-2.613)altos|=1<<i
      continue
    }
    libres|=1<<i
    if(w<4.181)continue
    for(const e of city.net.grid.cell(x,z)){
      if(e.road.foot)continue
      const q=nearest(x,z,e.a,e.b)
      if(q.d>22.764 || q.d<2.46)continue
      const dot=(Math.cos(yaw)*(q.z-z)-Math.sin(yaw)*(q.x-x))/q.d
      const value=dot*8-q.d*.284+Math.min(w,12)*.386
      if(dot>.632 && value>score){front=i;score=value}
    }
  }
  if(front<0 && !altos)return
  b.costa={front,libres,altos}
  b.modelo=chalet
  if(front>=0)return frente(p,front)
}

export function* chales(world){
  const {city}=world,real=city.survey
  const zone=real?[6640,113,7780,663]:[6760,682,7415,1100]
  const cerca=real?[[7313.53,369.28],[7270.93,381.74],[7250.77,397.43]]:[[7124,980],[6995,998],[7171,835]]
  const candidatos=[]
  let count=0
  for(const b of city.blocks.scan(...zone)){
    if(++count%64===0)yield
    const {cx:x,cz:z}=b
    if(x<zone[0] || x>zone[2] || z<zone[1] || z>zone[3])continue
    const banda=z+.412*(x-7110)
    if(real && (banda<174 || banda>468))continue
    const fachada=adosada(city,b)
    if(!fachada || fachada.w<5.91)continue
    const d=Math.min(...cerca.map(([u,v])=>Math.hypot(u-x,v-z)))
    if(d>=(real?28:74))continue
    candidatos.push({b,d,i:b.costa.front,...fachada})
    // En el trazado local los solares suelen quedar a ras de acera.
    // Una fachada lateral libre permite abrir la terraza al jardín.
    if(!real){
      const p=contorno(b)
      for(let i=0;i<p.length;i++){
        if(i===b.costa.front || !(b.costa.libres & 1<<i))continue
        const f=frente(p,i)
        if(f.w>6.112)candidatos.push({b,d:d+1,i,...f})
      }
    }
  }
  let n=0
  for(const {b,i,x,z,w,yaw} of candidatos.sort((a,b)=>a.d-b.d)){
    if(b.costa.porche)continue
    const pos=(u,v)=>offset([x,z],u,v,yaw)
    if(!libre(city,...pos(0,real?3.257:5.386),Math.min(w,8.886),real?6.114:10.272,yaw))continue
    const heights=[pos(0,0),pos(-3,2.31),pos(3,2.31)].map(t=>city.land.base(...t))
    if(Math.max(...heights)-Math.min(...heights)>.368)continue
    b.costa.porche=true
    b.costa.front=i
    const {p}=forecourt(world,[x,z,yaw],s=>porche(s,w,b.seed),22,213)
    if(!n)vistaBarrio(city,'Costacabana',{key:'Chales',description:'Chalés de Costacabana',
      access:real?p(-1.75,7.982):p(-.299,6.148),face:p(.293,.174),pitch:real?-.076:-.107,hour:15.736})
    if(++n===6)break
    yield
  }
}
