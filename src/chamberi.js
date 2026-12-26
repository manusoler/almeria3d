import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { arco, contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { cafePair } from './merenderos.js'
import { M } from './mesh.js'
import { cafeTable, seatHeight } from './mobiliario.js'
import { vueltaChamberi } from './reyes-25.js'
import { freeTable } from './terraza.js'

const lados=[-1,1],piedra=0xe6c79c,cal=0xfcf1db,verde=0x125144,laton=0xb38952
const oscuro=0x383838,marfil=0xfff9e9,bronce=0x66503c,sol=0xffde90

// Arcos de las antiguas cafeterías Capri y Raíces. El montante en
// abanico y las puertas de madera verde se conservan en los dos lados.
function arcoCafe(m,x,puerta,detalle){
  const r=1.049,h=2.183
  paño(m,x,1.027,.073,2*r,2.351,puerta?marfil:cal,M.grocers,puerta?[.18,.003,.521,.247]:[.564,.003,.865,.247])
  for(const s of lados){
    const u=x+s*r
    m.box(u+s*.122,1.014,.117,.239,2.339,.297,piedra,M.marble)
    m.box(u-s*.046,1.09,.153,.113,2.197,.141,verde,M.iroko)
    if(detalle && puerta)m.box(x+s*.128,1.119,.174,.044,.53,.092,laton,M.chrome)
  }
  m.box(x,.196,.151,r*2,.312,.154,verde,M.iroko)
  m.box(x,h,.118,2*r,.133,.237,verde,M.iroko)
  m.box(x,h/2,.132,.071,h,.085,verde,M.iroko)
  const n=detalle?16:8
  const p=t=>[x+Math.cos(t)*r,h+Math.sin(t)*r,.102]
  for(let i=0;i<n;i++)m.tri(p(i*Math.PI/n),p((i+1)*Math.PI/n),[x,h,.102],sol,M.window)
  arco(m,x,h,.242,r,.236,piedra,n)
  arco(m,x,h,.159,r-.081,.087,verde,n)
  if(!detalle)return
  for(let i=1;i<6;i++)m.tube([x,h,.163],p(i*Math.PI/6),.036,.025,verde,M.iroko,5,false)
  m.box(x,.086,.173,r*2,.117,.368,piedra,M.marble)
}

// La capota del primer arco dobla la esquina. La separación entre
// radios depende del ángulo medido entre ambas fachadas.
function capota(m,w,angulo,detalle){
  const curva=angulo!==0,n=curva?7:1,tramos=detalle?5:3
  const p=(u,v)=>{
    const a=v*Math.PI/2,d=.086+1.314*Math.sin(a),z=3.993-.942*(1-Math.cos(a))
    return curva?[-Math.sin((1-u)*angulo)*d,z,Math.cos((1-u)*angulo)*d]:[w*(u-.5),z,d]
  }
  for(let i=0;i<n;i++)for(let j=0;j<tramos;j++){
    const a=p(i/n,j/tramos),b=p(i/n,(j+1)/tramos)
    const c=p((i+1)/n,(j+1)/tramos),d=p((i+1)/n,j/tramos)
    m.quad(a,b,c,d,marfil,M.cloth)
    m.quad(d,c,b,a,cal,M.cloth)
  }
  const paños=curva?n:Math.round(w/.593)
  for(let i=0;i<paños;i++){
    const a=p(i/paños,1),b=p((i+1)/paños,1)
    m.quad([a[0],2.937,a[2]],[b[0],2.937,b[2]],b,a,marfil,M.cloth)
    m.tri([a[0],2.947,a[2]],[(a[0]+b[0])/2,2.868,(a[2]+b[2])/2],[b[0],2.947,b[2]],cal,M.cloth)
    if(detalle){
      m.post(a[0],2.896,a[2],.067,.028,sol,M.lamp,5)
      for(let j=0;j<tramos;j++)
        m.tube(p(i/paños,j/tramos),p(i/paños,(j+1)/tramos),.017,.017,0xdec9ae,M.cloth,4,false)
    }
  }
}

function esquina(m,angulo,detalle){
  capota(m,0,angulo,detalle)
  m.at(pose(0,0,0,angulo/2),()=>{
    m.box(0,4.217,.549,2.116,.467,.237,verde,M.metal)
    letters(m,'CHAMBERÍ',[0,4.223,.876],[1,0],2.177,.508,marfil,null,M.backlit)
    if(!detalle)return
    for(const s of lados)for(let i=0;i<8;i++){
      const x=(i-3.5)*.291,y=4.217+s*(.216+(i%3)*.035)
      m.ellipsoid(x,y,.641,.248,.17,.166,(i+(s>0))%2?0x304f34:0x50703b,M.grass,6,4)
      if(i%2)m.ellipsoid(x,y,.817,.083,.074,.071,0xbe3530,M.plaster,6,3)
    }
    for(let i=-5;i<=5;i++){
      const x=i*.124,y=2.794-.047*Math.cos(i)
      m.ellipsoid(x,y,1.291,.134,.086,.145,i%2?0xcd5342:0xb03435,M.plaster,6,4)
    }
  })
}

function cafeteria(m,w,angulo,detalle){
  const reyes=angulo!==0,s=reyes?-1:1,d=w/2,x=s*d*.5
  paño(m,0,1.884,.037,w,4.756,cal,M.marble,[0,0,w/3,2.3])
  if(detalle)for(let j=1;j<=6;j++)paño(m,0,j*.461,.05,w,.018,0xddcdb3)
  m.box(0,4.002,.117,w,.475,.25,cal,M.marble)
  letters(m,'CHAMBERÍ',[-x,4.059,.279],[1,0],2.196,.361,oscuro)
  arcoCafe(m,x,true,detalle)
  arcoCafe(m,-x,false,detalle)
  m.at(pose(x,0,0),()=>capota(m,d,0,detalle))
  if(reyes)m.at(pose(-w/2,0,0),()=>esquina(m,angulo,detalle))
  const l=-x-d*.474,r=-x+d*.474
  m.quad([l,3.862,.231],[l,3.062,2.131],[r,3.062,2.131],[r,3.862,.231],marfil,M.cloth)
  m.quad([r,3.862,.231],[r,3.062,2.131],[l,3.062,2.131],[l,3.862,.231],cal,M.cloth)
  paño(m,-x,2.968,2.131,r-l,.221,marfil,M.cloth)
  if(!detalle)return
  for(const u of [l+.104,r-.104])m.tube([u,3.387,.17],[u,3.039,2.122],.023,.024,bronce,M.metal,5)
  m.box(0,2.65,.116,.143,.47,.248,bronce,M.metal)
  m.post(0,2.475,.292,.382,.123,sol,M.lamp,6)
  m.post(0,2.848,.292,.098,.161,bronce,M.metal,6,.053)
  m.post(0,2.425,.292,.057,.086,bronce,M.metal,6,.149)
}

// Mesas de mármol claro y sillas de respaldo curvo. La altura del
// asiento y la posición del plato son las mismas que usa la animación.
function mesa(m){
  const {chair,x,z,surface,plate}=cafeTable
  m.post(0,0,0,.068,.271,oscuro,M.metal,10)
  m.post(0,.061,0,surface-.094,.053,oscuro,M.metal,8)
  m.post(0,surface-.064,0,.064,.416,cal,M.marble,20)
  for(const s of lados){
    m.post(s*x,surface,s*z,plate,.154,marfil,M.marble,12)
    m.at(pose(0,0,s*chair,s<0?Math.PI:0),()=>{
      for(const k of lados){
        m.tube([.229*k,0,-.196],[.178*k,seatHeight,-.152],.022,.025,laton,M.iroko,6)
        m.tube([.192*k,0,.195],[.217*k,.741,.207],.023,.021,laton,M.iroko,6)
      }
      m.box(0,seatHeight-.034,0,.452,.068,.427,oscuro,M.cloth)
      m.box(0,.684,.207,.406,.154,.038,oscuro,M.cloth)
      for(let i=0;i<6;i++){
        const p=j=>[.219*Math.cos(j*Math.PI/6),.738+.187*Math.sin(j*Math.PI/6),.207]
        m.tube(p(i),p(i+1),.027,.027,laton,M.iroko,6,false)
        m.tri(p(i),p(i+1),[0,.732,.207],oscuro,M.cloth)
        m.tri(p(i+1),p(i),[0,.732,.207],oscuro,M.cloth)
      }
      for(const v of [.641,.73])paño(m,0,v,.23,.405,.036,0xe1c48f,M.diamond,[0,0,1.524,.144])
    })
  }
  m.box(.311,surface+.105,0,.115,.213,.143,verde,M.metal)
  m.box(.311,surface+.188,0,.084,.144,.123,marfil,M.plaster)
}

function terraza({m,p,h,y,a,city,rect},mesas){
  const v=1.691,giro=-Math.PI/2
  for(const [u,ocupada] of mesas){
    // Las patas del lado de la puerta quedan más altas. Tomar la
    // cota del borde por el que se llega desde la calle.
    const suelo=h(u,v+.457)+.058,pos=p(u,v)
    m.at(pose(u,suelo,v,giro),()=>{
      m.box(0,-.123,0,1.139,.246,2.212,0xc9dfff,M.tile)
      mesa(m)
    })
    city.addStep(...pos,1.139,2.212,a+giro,y+suelo)
    rect(u,v,.879,2.011,ocupada?1.55:1.06,giro)
    if(ocupada)cafePair(city,pos,y+suelo,a+giro,ocupada,1.916)
    else freeTable(city,pos,y+suelo,a+giro)
  }
}

export function chamberi(world,b){
  if(b?.facades?.get(0)?.[0]?.title!=='Spagnolo' || contorno(b).length!==5)return
  const {city}=world,p=contorno(b),f=frente(p,4)
  const {yaw}=frente(p,0),angulo=2*Math.PI+f.yaw-yaw
  const t=alta(city,b,0,.029,8.231,'cafe','Chamberí Café','25')
  if(!t)return
  t.aliases='Cafetería Raíces'
  // Llegar por la diagonal deja en el encuadre el rótulo y los dos
  // frentes sin plantar al jugador detrás de la farola de Reyes.
  const coche=city.net.nearest(...p[0],{drive:true,radius:103,filter:e=>e.road.name==='Calle Rueda López'})
  if(coche)t.arrival={access:offset(t.wall,-1.651,6.214,yaw),face:offset(t.wall,-2.588,.14,yaw),
    carAccess:[coche.x,coche.z],pitch:-.164}
  const alto=city.land.base(...p[0]),base=alto-city.land.base(...t.wall)
  t.modelo=(m,t,w,h,detalle)=>{
    m.at(pose(0,base,0),()=>cafeteria(m,w,angulo,detalle))
    return true
  }
  b.frentesCentro[4]=datos=>{
    vueltaChamberi(datos)
    datos.m.at(pose(0,alto,0),()=>cafeteria(datos.m,datos.w,0,datos.detalle))
  }
  forecourt(world,[f.x,f.z,f.yaw],site=>terraza(site,[[-2.888],[0,4],[2.888]]),8,183)
  forecourt(world,[...p[0],yaw],site=>terraza(site,[[1.898,7],[6.523]]),9,183)
}
