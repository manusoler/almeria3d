import { letters } from './lettering.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const azul=0x235285,acero=0xbabab5,cal=0xfaf3df,negro=0x232326,caoba=0x71442b
const rojo=0xbf2539,plato=0x532c51,pared=0xd4b9a2
const tintas=[0x476594,0xecc755,0xde4a39,0x296352,0xb5865b,0x364058,0xc45c84]
const lados=[-1,1]

function numero(m,x,y,n){
  m.box(x,y,.191,.287,.296,.056,azul,M.metal)
  letters(m,n,[x,y,.226],[1,0],.246,.188,cal)
}

export function puertaMinero(m,t,w,h,detalle){
  const nueve=t.number==='9',c=nueve?negro:pared
  paño(m,0,h/2-.183,.024,w,h+.439,c,M.marble,[0,0,w/2,h/2])
  const d=w-.324
  paño(m,0,1.396,.061,d,2.77,nueve?0x4a4b4c:0x412c24,M.glass)
  for(const s of lados){
    m.box(s*(d+.048)/2,1.425,.143,.065,2.83,.083,c,M.metal)
    for(const y of [.164,.731,1.776,2.498])m.box(s*d*.25,y,.109,d*.5,.047,.044,negro,M.metal)
  }
  numero(m,w/2-.119,2.443,t.number)
  if(detalle){
    m.box(0,1.411,.131,.052,2.812,.066,negro,M.metal)
    m.box(-.127,1.121,.189,.04,.328,.04,acero,M.chrome)
    m.box(w/2-.093,1.268,.086,.173,.284,.067,acero,M.metal)
    if(!nueve)paño(m,0,1.48,.139,d,2.484,negro,M.rail,[0,0,w,1.4])
  }
  return true
}

export function puertaAlix(m,t,w,h,detalle){
  paño(m,0,h/2-.16,.015,w,h+.32,0xc3b29c)
  cuarterones(m,0,.097,.034,w-.264,h-.412,caoba,detalle)
  numero(m,w*.5+.192,2.484,t.number)
  m.box(0,h-.352,.064,w-.083,.101,.243,cal,M.marble)
  m.box(0,.044,.118,w,.146,.286,pared,M.marble)
  return true
}

// La palabra se lee también al recorrer Minero de perfil. Los colores
// de la banderola se repiten en el rótulo sobre el escaparate.
function rotulo(m,x,y,z,w){
  const c=[0x138753,0xd64449,0xe9a619,0x4daadc,0xb9374d,0x109768]
  const h=w*.336
  for(let i=0;i<6;i++){
    const u=x+(i-2.5)*w/6,v=y+h*(i%2?.037:-.037)
    letters(m,'CÓMICS'[i],[u,v,z],[1,0],w/5.38,h,cal)
    letters(m,'CÓMICS'[i],[u,v,z+.013],[1,0],w/6.31,h*.808,c[i])
  }
}

function banderola(m,x,y,pintar){
  m.box(x,y,.501,.093,.422,.954,negro,M.metal)
  for(const s of lados)m.at(pose(x+s*.052,y,.516,-s*Math.PI/2),pintar)
}

export function comics(m,t,w,h,detalle){
  const alto=h-.648
  paño(m,0,(h-.347)/2,.038,w,h+.36,negro,M.metal)
  paño(m,0,alto*.5,.054,w-.204,alto-.111,0xa9a5a0,M.workshops,[.013,.003,.994,.238])
  paño(m,-w*.238,alto*.5,.062,w*.446,alto-.285,0x353439,M.plaster)
  m.box(-w*.24,.229,.147,w*.445,.196,.262,azul,M.metal)
  const letrero=h-.315
  for(const u of [-.47,-.012,.219,.473])m.box(w*u,alto/2,.132,.093,alto,.171,negro,M.metal)
  if(detalle){
    for(let i=0;i<6;i++)paño(m,0,h-.557+.082*i,.062,w,.015,0x666569)
    for(let i=0;i<5;i++){
      const x=w*(i*.08-.393)
      m.box(x,alto-.148,.147,.207,.028,.052,cal,M.lamp)
      for(let j=0;j<4;j++){
        const y=.573+.459*j,k=i*4+j
        paño(m,x,y,.078,.297,.406,tintas[(k+3)%7])
        m.tri([x-.132,y-.136,.103],[x+.129,y-.136,.103],[x+.081,y+.131,.103],tintas[(k*3+4)%7])
        paño(m,x,y+.147,.106,.236,.038,cal)
      }
    }
    m.box(w*.165,1.34,.186,.029,.641,.044,acero,M.chrome)
    paño(m,w*.342,1.234,.091,w*.208,1.647,0x303440,M.metal)
    letters(m,'PICASSO',[w*.342,1.604,.107],[1,0],w*.197,.216,cal)
    letters(m,'LIBRERÍA',[w*.342,1.345,.107],[1,0],w*.162,.142,cal)
    for(let i=0;i<5;i++)paño(m,w*.342,.673+i*.089,.112,w*.126,.025,tintas[i])
  }
  rotulo(m,w*.276,letrero,.091,1.35)
  banderola(m,w/2-.143,h-.238,()=>rotulo(m,0,0,.033,.913))
  return true
}

function vinilo(m,x,y,z,r,c){
  m.tube([x,y,z],[x,y,z+.014],r,r,negro,M.metal,16)
  m.tube([x,y,z+.016],[x,y,z+.026],.35*r,.35*r,c,M.plaster,9)
}

export function caverna(m,t,w,h,detalle){
  const alto=h-.867
  paño(m,0,(h-.24)/2,.028,w,h+.315,rojo,M.metal)
  if(detalle)for(let i=0;i<32;i++)paño(m,w*((i+.5)/32-.5),h*.5,.044,.021,h,0x982e31)
  paño(m,0,alto*.5,.062,w-.584,alto-.063,negro,M.metal)
  paño(m,-.58,alto*.5,.079,.967,alto-.16,0x63564b,M.goods,[.103,.091,.389,.874])
  m.box(0,alto*.5,.096,.073,alto,.11,rojo,M.metal)
  m.box(0,alto,.112,w-.345,.138,.186,rojo,M.metal)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=.245+i*.318,y=.549+j*.448,k=i*3+j
    paño(m,x,y,.095,.297,.299,tintas[k%7])
    if(detalle)vinilo(m,x,y,.114,.118,tintas[(k+3)%7])
  }
  const y=h-.418
  for(const [z,r,c] of [[.102,.743,negro],[.139,.718,cal],[.167,.67,rojo]]){
    const p=(a,d)=>[r*d*Math.cos(a),y+.52*r*d*Math.sin(a),z]
    for(let i=0;i<20;i++)m.tri(p(i*Math.PI/10,1),p((i+1)*Math.PI/10,1),p(0,0),c)
  }
  letters(m,'CAVERNA',[0,y,.192],[1,0],1.193,.359,cal)
  const u=w/2-.178,v=h+.449
  m.box(u,v,.257,.069,.069,.453,negro,M.metal)
  for(const s of lados)m.at(pose(u,v,.637,-s*Math.PI/2),()=>{
    m.tube([0,0,0],[0,0,.041],.434,.434,cal,M.metal,18)
    m.tube([0,0,.049],[0,0,.056],.39,.39,plato,M.metal,18)
    letters(m,'DISCOS',[0,.125,.072],[1,0],.491,.1,cal)
    letters(m,'CAVERNA',[0,-.042,.072],[1,0],.723,.201,cal)
  })
  return true
}
