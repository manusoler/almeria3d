import { M, tint } from './mesh.js'
import { bounds, offset, pose, TAU } from './math.js'
import { contorno, frente, libre, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { plaza, senda, solado } from './plazas.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const madera=0xae7542,pino=0xd2a364,acero=0x516061,verde=0x366847,cal=0xf7edd7
const ocre=0xc39965,azul=0x286780,caña=0xddbd7c

// Las cajas dejan abiertos los dos asideros cortos y se pueden apilar
// en la plataforma de clasificación de la cosecha.
function caja(m,x,y,z,giro,tomates=false){
  m.at(pose(x,y,z,giro),()=>{
    m.box(0,.026,0,.763,.052,.494,pino,M.iroko)
    for(const s of [-1,1]){
      for(const t of [-1,1])m.box(.343*s,.188,t*.211,.063,.366,.059,madera,M.iroko)
      for(let j=0;j<3;j++)m.box(0,.083+j*.115,s*.243,.774,.091,.028,pino,M.iroko)
      m.box(s*.373,.137,0,.033,.212,.459,madera,M.iroko)
      m.box(s*.373,.332,0,.033,.051,.459,pino,M.iroko)
    }
    if(!tomates)return
    m.box(0,.183,0,.684,.253,.401,0x972e21,M.plaster)
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const u=(i-2)*.128,v=(j-1)*.142,h=.327+(i+j)%3*.014
      m.ellipsoid(u,h,v,.073,.069,.069,(i+j)%4?0xec4628:0xee7728,M.plaster,6,3)
      m.ellipsoid(u,h+.062,v,.031,.011,.032,verde,M.grass,4,2)
    }
  })
}

function pico(m,x,y,z){
  m.tube([x,y+.12,z],[x-.192,y+1.516,z-.394],.034,.029,pino,M.iroko,6)
  m.box(x,y+.124,z,.388,.092,.098,acero,M.metal)
  for(const s of [-1,1])m.tube([x+s*.182,y+.124,z],[x+s*.369,y+.026,z],
    .047,.009,acero,M.metal,5)
}

function carretilla(m){
  // La rueda delantera y las dos patas traseras son los tres apoyos.
  const eje=[-.516,.248]
  for(let i=0;i<12;i++){
    const t=j=>[eje[0]+.207*Math.cos(j*TAU/12),eje[1]+.207*Math.sin(j*TAU/12),0]
    m.tube(t(i),t(i+1),.061,.061,0x343633,M.rubber,6,false)
    if(i%2===0)m.tube(t(i),[...eje,0],.024,.019,acero,M.metal,5,false)
  }
  m.tube([eje[0],eje[1],-.119],[eje[0],eje[1],.119],.068,.068,madera,M.metal,7)
  for(const s of [-1,1]){
    m.tube([eje[0],eje[1],s*.111],[1.112,.752,s*.267],.033,.036,verde,M.metal,6)
    m.tube([.934,.695,s*.25],[1.175,.765,s*.273],.041,.048,0x282e30,M.rubber,6)
    for(const x of [.269,.653])m.tube([x,.497,s*.223],[.528,.014,s*.241],.034,.033,acero,M.metal,5)
  }
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const caja=(i,t)=>{
    const [u,v]=p[i%4]
    return [.06+u*(.435+.171*t),.531+.347*t,v*(.218+.133*t)]
  }
  m.floor(.06,.532,0,.876,.448,0x337560,M.metal)
  for(let i=0;i<4;i++){
    m.quad(caja(i,0),caja(i+1,0),caja(i+1,1),caja(i,1),0x588477,M.metal)
    m.tube(caja(i,1),caja(i+1,1),.023,.023,acero,M.metal,6,false)
  }
}

// El ramal se guarda enrollado. La vuelta inferior sale junto al grifo.
function manguera(m){
  const punto=i=>{
    const t=i*TAU/13
    return [Math.sin(t)*.302,.023+i*.0034,Math.cos(t)*.302]
  }
  for(let i=0;i<52;i++)m.tube(punto(i),punto(i+1),.023,.022,verde,M.rubber,5,false)
  m.tube(punto(0),[.516,.024,.294],.022,.023,verde,M.rubber,5)
  m.tube([.514,.024,.294],[.603,.024,.292],.029,.025,ocre,M.metal,6)
  m.post(-.363,0,.329,.688,.046,acero,M.metal,7)
  m.box(-.33,.68,.329,.157,.041,.046,0xbb4131,M.metal)
  m.tube([-.365,.588,.329],[-.195,.556,.327],.047,.042,acero,M.metal,6)
  m.post(-.194,.47,.329,.095,.037,ocre,M.metal,6)
}

function cobertizo(site,u,v){
  const {m,h,rect,soffit,rng}=site
  const alSuelo=(x,z,a,fn)=>m.at(pose(x,h(x,z)-.094,z,a),fn)
  solado(site,[[u-3.041,v-2.406],[u+3.516,v-2.406],[u+3.516,v+1.852],
    [u-3.041,v+1.852]],0xc5a172,M.dirt,-.094)
  const alto=h(u,v)+2.873
  for(const s of [-1,1]){
    const x=u+s*2.169,z=v+s*1.323
    for(const t of [-1,1]){
      const k=v+1.323*t,y=h(x,k)-.234
      m.post(x,y,k,alto-y,.094,madera,M.iroko,8,.073)
      m.tube([x,alto-.976,k],[x-.812*s,alto-.184,k],.062,.062,madera,M.iroko,7)
      rect(x,k,.213,.213,2.915)
    }
    m.box(u,alto-.203,z,4.817,.181,.137,madera,M.iroko)
    m.box(x,alto-.083,v,.143,.127,3.126,pino,M.iroko)
  }
  m.box(u,alto-.082,v,.112,.127,3.111,pino,M.iroko)
  for(let i=0;i<76;i++){
    const x=u+(i-37.5)*.064
    m.tube([x,alto,v-1.566-rng()*.187],[x,alto+.012*rng(),v+1.547+rng()*.213],
      .038,.027,tint(caña,.72+rng()*.42),M.iroko,5,false)
  }
  soffit(u,v,4.824,3.19,alto-.304)
  // El cañizo vertical protege la mesa del viento sin cerrar el paso.
  for(let j=0;j<57;j++){
    const x=u+(j-28)*.075,z=v+1.321
    const suelo=h(x,z)-.128
    m.post(x,suelo,z,alto-suelo-.219,.034,tint(caña,.716+rng()*.461),M.iroko,5)
  }
  for(const y of [.687,1.719])m.box(u,alto-y,v+1.275,4.513,.091,.098,madera,M.iroko)
  rect(u,v+1.321,4.347,.146,2.892)
  const y=h(u,v+.639)-.094
  m.box(u,y+.839,v+.639,3.212,.124,.887,pino,M.iroko)
  for(const s of [-1,1])for(const t of [-1,1]){
    m.box(u+s*1.434,y+.321,v+.639+t*.329,.097,.963,.103,madera,M.iroko)
  }
  rect(u,v+.639,3.212,.885,1.274)
  caja(m,u-.938,y+.903,v+.588,.051,true)
  caja(m,u+.082,y+.903,v+.675,-.093,true)
  caja(m,u+.983,y+.903,v+.632,.111)
  pico(m,u-1.785,y,v+.724)
  alSuelo(u+1.736,v-1.686,-.31,()=>carretilla(m))
  rect(u+1.847,v-1.734,1.794,.703,.913,-.31)
  alSuelo(u+2.722,v+.653,0,()=>manguera(m))
  rect(u+2.367,v+.981,.151,.13,.688)
  alSuelo(u-2.243,v-.792,.063,()=>{
    caja(m,0,0,0,0)
    caja(m,0,.371,0,.031)
    caja(m,0,.742,0,-.071,true)
    caja(m,.045,0,-.616,.203,true)
  })
  rect(u-2.227,v-1.067,.838,1.147,1.133)
}

function almacen(m,b,city,detalle){
  const lados=contorno(b),pintura=b.seed%2?verde:azul
  const indice=lados.map((q,i)=>frente(lados,i)).reduce((best,lado,i)=>{
    const valor=Math.cos(lado.yaw)*(lado.w>2.771?1:.5)
    return valor>best.valor?{i,valor}:best
  },{valor:-2}).i
  return volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    wall()
    paño(m,0,(base+low+.571)/2,.022,w,base+.571-low,ocre,M.stone)
    m.box(0,b.height-.073,.058,w+.174,.189,.208,0xc57850,M.brick)
    if(i===indice){
      paño(m,0,base+1.126,.054,1.728,2.376,pintura,M.metal)
      paño(m,0,base+1.212,.09,1.615,2.181,tint(pintura,.88),M.shutter)
      if(detalle){
        m.box(0,base+2.449,.179,2.156,.116,.473,cal,M.plaster)
        m.box(-.643,base+1.212,.145,.041,.311,.073,acero,M.metal)
        m.box(.794,base+2.611,.086,.416,.139,.149,cal,M.lamp)
      }
    }else if(w>2.376){
      paño(m,0,base+1.894,.049,1.489,.687,0x536e74,M.window)
      if(detalle){
        reja(m,0,base+1.894,.136,1.576,.794,pintura)
        m.box(0,base+1.444,.111,1.683,.082,.268,ocre,M.marble)
      }
    }
  },b.height,0xceb492)
}

// Los pequeños almacenes sin altura medida de las balsas tenían la misma
// nave alta que una parcela industrial. Se conservan huella y orientación.
export function casetas(city){
  for(const [x,z] of [[3497,682.1],[3491.2,702.5],[3492.3,713.2],[3716.9,961.6],
    [3715.9,968.9],[3883,234.8],[3574.3,251.5],[3568.8,262.2],[3932.4,822.8],
    [3681.8,799.3],[7153.7,-2610]]){
    const b=parcela(city,x,z,'')
    if(b?.type==='warehouse' && b.points.length===4 && !b.rows && !b.roof){
      b.height=3.271
      b.modelo=almacen
    }
  }
}

// A la sombra de las cañas, entre la acequia y el camino. El plano
// aproximado conserva este rincón junto al camino del Bobar.
export function aperos(world,tomates){
  const {city}=world,real=city.survey
  if(!real)for(const [x,z,w,d] of [[3757.321,563.207,7.248,6.544],[3761.348,580.52,5.183,4.78]]){
    if(!libre(city,x,z,w+2.73,d+2.73,tomates.a))continue
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>offset([x,z],u*w*.5,v*d*.5,tomates.a))
    city.addBuilding({points,type:'warehouse',height:3.271},bounds(points))
    city.buildings.at(-1).modelo=almacen
  }
  const {x,z,a,w,d}=tomates,origen=[x,z,a],v=d/2,u=real?2.611:1.518
  const {p}=plaza(world,{local:origen,real:origen},site=>{
    if(libre(city,...site.p(u,v+6.518),7.019,4.271,a))cobertizo(site,u,v+6.518)
    const entrada=real?-25.513:-12.016
    senda(site,[[entrada,v+3.69],[-w/2,v+2.636],[u+2.411,v+2.541],[w/2,v+2.774]],
      3.534,0xc6a37a,M.dirt,-.086,null)
  },36,206)
  const vista={key:'Tomateras',description:real?'Tomateras · camino Cruz de Martos':'Tomateras · camino del Bobar',
    aliases:'Huerta de La Cañada acequia cañizo',
    access:real?p(-8.211,10.583):p(-w/2-.513,v+2.704),
    face:real?p(1.139,9.918):p(2.773,v+1.689),pitch:.061,hour:13.511}
  connectStreet(city,vista,p(real?-25.313:-12.42,v+3.688),p(-w/2,v+2.636))
  vistaBarrio(city,'La Cañada',vista)
}

export function blancoYNegro(world,{x,z,a}){
  const {city}=world
  const {p}=plaza(world,{real:[x,z,a]},site=>{
    senda(site,[[-149.182,17.716],[-141.179,20.325],[-74.36,12.56],[-66.18,11.38],
      [-21.81,10.97],[21.411,11.136]],3.583,0xc9a97e,M.dirt,-.078,null)
  },156,277)
  const vista={key:'HuertaBlanco',description:'Huerta del Blanco y Negro · Acequia',
    aliases:'tomateras huerta del Blanco y Negro Muñoz Serrano regadío Los Molinos',
    access:p(17.376,11.44),face:p(4.192,2.911),pitch:.085,hour:16.23}
  connectStreet(city,vista,[2102,-1121],[2169,-1115],p(-66.18,11.38),p(-21.81,10.97))
  vistaBarrio(city,'Los Molinos',vista)
}
