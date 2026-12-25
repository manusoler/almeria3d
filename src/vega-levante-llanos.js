import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { entryFrame } from './academic.js'
import { contorno, frente, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { plaza, senda, solado } from './plazas.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const origen=[6665.25,-2297.43,-.179]
const verde=0x1e6347,cal=0xfaf5e9,arena=0xdec99d,rojo=0xc65a48,teja=0xbb624a
const ladrillo=0xf6d793,vidrio=0x405e6c,azul=0x287299,aluminio=0xc8cdcd
const banda=[0x925c94,0x45966e,0x36599b]

function consultorio(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,base,low,wall})=>{
    wall()
    m.box(0,b.height-.089,.068,w+.17,.219,.246,aluminio,M.metal)
    m.box(0,b.height-.497,.049,w+.076,.177,.144,verde,M.plaster)
    paño(m,0,(base+low+.759)*.5,.026,w,base+.759-low,arena,M.marble)
    if(i===1){
      m.at(pose(0,base,.032),()=>entryFrame(m,3.717,2.486,verde))
      m.box(0,base+3.073,.143,7.218,.865,.243,verde,M.metal)
      letters(m,'CONSULTORIO',[0,base+3.221,.279],[1,0],6.34,.392,cal)
      letters(m,'LLANOS DE LA CAÑADA',[0,base+2.914,.279],[1,0],6.386,.425,cal)
    }
    const n=i%2===0?6:4,dx=w/n
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*dx
      if(i===1 && Math.abs(x)<4.037)continue
      ventana(m,x,base+1.906,.053,2.361,1.236,aluminio,vidrio,detalle,3)
      if(detalle){
        m.box(x,base+2.639,.212,2.599,.143,.522,arena,M.marble)
        paño(m,x,base+2.283,.268,2.403,.637,aluminio,M.briseSoleil,[0,0,2.422,.73])
      }
    }
    if(i===2 && detalle){
      m.box(1.405,b.height+.601,-2.323,4.566,1.202,3.963,arena,M.plaster)
      m.box(1.405,b.height+1.265,-2.323,4.836,.164,4.273,aluminio,M.metal)
      paño(m,1.405,b.height+.639,-.303,3.836,.639,0x777e81,M.briseSoleil,[0,0,3.87,.811])
    }
  },b.height,0xaba8a1)
}

function escuela(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz),principal=b.points.length===7
  const pintura=[azul,rojo,0xe39c42,verde]
  return volumen(m,b,city,ladrillo,({i,w,wall,low,x,z,yaw})=>{
    wall(-w/2,w/2,low,b.height,ladrillo,M.buffBrick)
    const patio=(principal && i===5)||(!principal && i===6)
    m.box(0,b.height-.151,.099,w+.181,.317,.21,cal,M.plaster)
    if(w<4.833)return
    const n=Math.max(2,Math.floor(w/3.389))
    for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*w/n,color=pintura[(i+j)%4]
      if(principal && i===0 && Math.abs(u)<3.044)continue
      const altura=city.land.base(...offset([x,z],u,0,yaw))-y+1.819
      m.box(u,altura,.08,2.366,1.779,.157,color,M.plaster)
      ventana(m,u,altura,.183,2.129,1.526,cal,vidrio,detalle,3,true)
      if(detalle){
        paño(m,u,altura+.411,.273,1.984,.637,0xeae5d9,M.shutter)
        if(!patio)paño(m,u,altura,.318,2.195,1.639,verde,M.rail,[0,0,2.193,1.631])
      }
    }
  },b.height,0xaaa69f)
}

function puerta(site){
  const {m,h,city,y,p,a,rect,soffit}=site
  const fondo=1.859,paso=.331,ancho=3.123
  // El rellano y los tres cantos pintados se apoyan en la rasante del
  // paso de entrada. La cancela queda recogida a un lado de cada pilar.
  const top=h(0,fondo+paso*3)+.546
  m.box(0,top-.561,fondo/2,ancho,1.122,fondo,cal,M.paving)
  city.addStep(...p(0,fondo/2),ancho,fondo,a,y+top)
  for(let i=0;i<3;i++){
    const z=fondo+paso*(i+.5),cota=top-(i+1)*.154
    m.box(0,cota-.347,z,ancho,.694,paso,cal,M.marble)
    paño(m,0,cota+.072,z-paso/2+.019,ancho,.123,banda[i])
    city.addStep(...p(0,z),ancho,paso+.002,a,y+cota)
  }
  m.at(pose(0,top,.054),()=>entryFrame(m,2.361,2.296,cal))
  m.box(0,top+2.643,.992,4.433,.198,2.294,cal,M.plaster)
  m.box(0,top+2.779,2.148,5.118,.699,.189,verde,M.metal)
  letters(m,'ESCUELA INFANTIL',[0,top+2.911,2.254],[1,0],4.754,.344,cal)
  letters(m,'LOS LLANOS DE LA CAÑADA',[0,top+2.649,2.254],[1,0],4.749,.338,cal)
  soffit(0,1.139,4.427,2.313,top+2.417)
  for(const s of [-1,1]){
    const x=s*1.806
    m.box(x,top+.899,.956,.407,3.292,1.943,ladrillo,M.buffBrick)
    m.box(x,top+1.047,1.929,.168,2.226,.119,verde,M.metal)
    rect(x,.956,.447,1.973,top+2.57)
    m.at(pose(x-s*.316,top,1.072,Math.PI/2),()=>{
      reja(m,0,1.317,0,1.504,1.527,verde)
      m.box(0,.348,0,1.534,.612,.119,verde,M.metal)
      for(let i=0;i<8;i++)m.box(0,.666+i*.19,0,1.512,.017,.041,verde,M.metal)
    })
    rect(x-s*.316,1.072,.125,1.624,top+2.138)
    maceta(m,s*2.694,h(s*2.694,1.031),1.031,.454,s>0?rojo:0xf4c446)
  }
}

function porche(world,b,indice){
  const {city}=world,{x,z,yaw,w}=frente(contorno(b),indice)
  const alto=city.land.base(b.cx,b.cz)-city.land.base(x,z)+b.height-.58
  plaza(world,{real:[x,z,yaw]},({m,h,rect,soffit})=>{
    m.box(0,alto,1.127,w+.36,.216,2.621,teja,M.brick)
    m.box(0,alto-.109,2.313,w+.291,.248,.18,cal,M.plaster)
    soffit(0,1.127,w+.36,2.621,alto-.216)
    for(let j=0;j<w-1;j+=4.711){
      const u=j-w/2+.817,base=h(u,2.233)-.271
      m.box(u,(alto+base)*.5,2.233,.128,alto-base,.138,verde,M.metal)
      rect(u,2.233,.146,.146,alto-base)
    }
  },w/2+4,274)
}

function explanada(site){
  const {tree,m,h}=site
  solado(site,[[-10.155,7.176],[10.124,7.176],[10.12,-6.544],[13.967,-6.559],
    [14.471,17.355],[-10.152,17.323]],0xddcdb3,M.paving,.019)
  senda(site,[[13.152,16.91],[13.314,30.429],[13.234,59.444]],3.515,0xdbcbb3,M.paving,.038)
  for(const x of [-7.864,-2.047,4.089]){
    tree(x,10.451,'tree',6.572)
    tree(x,11.774,'bench',.916,Math.PI)
  }
  for(const z of [-5.739,5.579])maceta(m,11.059,h(11.059,z)+.021,z,.574,0xde6477)
}

// La gran parcela al sur del parque reúne el consultorio y dos alas
// de la escuela infantil. Se dejan abiertos los dos caminos del plano.
export function* llanos(world){
  const {city}=world
  const centro=parcela(city,6665.25,-2297.43,'')
  const entrada=parcela(city,6675.31,-2261.92,''),ala=parcela(city,6639.03,-2268.94,'')
  if(!centro || !entrada || !ala)return
  centro.height=4.578
  centro.modelo=consultorio
  for(const b of [entrada,ala]){
    b.height=4.148
    b.modelo=escuela
  }
  const {p}=plaza(world,{real:origen},explanada,64,279)
  yield
  porche(world,entrada,5)
  porche(world,ala,6)
  const {x,z,yaw}=frente(contorno(entrada),0)
  plaza(world,{real:[x,z,yaw]},puerta,7,246)
  const vista={key:'BoticarioCentro',description:'El Boticario · Los Llanos de la Cañada',
    aliases:'Escuela infantil Consultorio',access:p(21.817,45.983),face:p(10.736,37.072),
    pitch:-.121,hour:9.731}
  connectStreet(city,vista,p(21.463,45.983))
  vistaBarrio(city,'La Cañada',vista)
  yield
}
