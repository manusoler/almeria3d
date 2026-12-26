import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfff2d9,cobre=0xb26748,crema=0xe7d2ac,ladrillo=0xbd7056
const negro=0x333237,aluminio=0xd6d2c8,gris=0x645e5c,vidrio=0x445661

function homenaje(m,t,w,h,detalle){
  const u=w*.27,y=Math.min(2.738,h-.764)
  paño(m,0,h/2-.121,.026,w,h+.268,negro,M.metal)
  cristalera(m,-u,.103,w*.41,y-.111,0x966343,vidrio,detalle)
  paño(m,w*.212,y/2,.045,w*.468,y,cobre,M.iroko)
  paño(m,w*.212,y/2+.24,.06,w*.448,y-.731,cal,M.terrace,[.12,.016,.646,.465])
  m.box(0,y+.391,.102,w,.793,.226,0x292a2b,M.metal)
  letters(m,'EL HOMENAJE',[0,y+.478,.228],[1,0],4.363,.478,cal,null,M.backlit)
  letters(m,'GRILL & BAR',[0,y+.145,.228],[1,0],1.847,.146,crema)
  if(detalle){
    for(let i=0;i<4;i++)m.box(.472+.839*i,y/2+.242,.093,.037,y-.696,.031,negro,M.metal)
    for(const s of [-1,1])m.box(s*(w/2-.119),y/2,.064,.183,y,.126,cobre,M.iroko)
  }
  return true
}

function portal(m,t,w,h,detalle){
  const alto=Math.min(h-.305,3.257)
  paño(m,0,h/2-.205,.034,w,h+.444,0x88837f,M.marble,[0,0,w/2,h/2])
  paño(m,0,alto*.5,.062,w-.36,alto,gris,M.chrome)
  paño(m,0,alto*.5,.073,w-.512,alto-.124,0x2e3332,M.glass)
  const y=alto-.414
  m.box(0,y-.376,.089,w-.38,.097,.097,aluminio,M.chrome)
  letters(m,'EDIFICIO',[0,y+.194,.114],[1,0],.735,.148,cal)
  letters(m,'ISLA DE CÓRCEGA',[0,y-.018,.114],[1,0],w-.734,.217,cal)
  letters(m,'2',[0,y-.236,.114],[1,0],.218,.183,cal)
  for(const s of [-1,1]){
    m.box(s*.034,y/2-.189,.089,.057,y-.366,.096,aluminio,M.chrome)
    if(detalle)m.box(s*.154,1.072,.188,.041,.457,.087,aluminio,M.chrome)
  }
  return true
}

// La primera terraza corre tras un toldo granate. En las plantas de
// arriba alternan corredores abiertos y cierres con persiana de aluminio.
function corcega({m,w,y,nivel,top,cota,plantas,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,ladrillo,M.brick,[0,0,w/3,(top-y)/3])
  const local=-1.944,bajo=cota(local)
  paño(m,local,(nivel+bajo)/2,.043,6.943,nivel-bajo-.256,0xcdc0a7,M.marble)
  for(const s of [-1,1]){
    const x=local+1.689*s
    paño(m,x,bajo+1.44,.062,3.268,2.911,0xa7a29a,M.shutter,[0,0,1,1.433])
    paño(m,x,bajo+.26,.069,3.247,.233,gris,M.metal)
  }
  const n=plantas-1,h=(top-nivel-.278)/n
  for(let i=0;i<n;i++){
    const a=nivel+h*i,l=w-.596,z=(i===0?1.32:i%2?.855:1.074)
    m.box(0,a-.065,z*.5,l,.264,z,crema,M.plaster)
    const col=i%3?ladrillo:0xae6046
    m.box(0,a+.503,z,l,.992,.147,col,M.brick)
    m.box(0,a+.999,z,l,.095,.191,crema,M.marble)
    const abierta=i===0 || i===3 || i===6
    const fondo=abierta?.051:z-.116
    ventana(m,0,a+h*.677,fondo,l-.333,h-.878,aluminio,vidrio,detalle,7)
    if(!abierta)for(let k=-2;k<=2;k++){
      const alto=Math.min(h-1.11,[.472,1.19,1.655,.297][(k+3+i)%4])
      paño(m,k*l/5,a+h-.175-alto/2,fondo+.13,l/5-.059,alto,cal,M.shutter,[0,0,.92,alto*.931])
    }
    for(const s of [-1,1])m.box(s*(l/2-.089),a+h/2,z/2,.159,h,z,crema,M.plaster)
    if(detalle)for(let j=0;j<3;j++)m.box(-.626,a+.964+j*.105,z+.112,l-.972,.046,.054,gris,M.metal)
  }
  const x=w*.5-.399
  for(let i=-1;i<=1;i++){
    const centro=i*x*2/3,l=centro-x/3+.017,r=centro+x/3-.017
    m.quad([l,nivel+.992,2.119],[r,nivel+.992,2.119],[r,nivel+2.621,1.136],
      [l,nivel+2.621,1.136],0xa83c36,M.cloth)
    m.box(centro,nivel+.923,2.112,r-l,.159,.05,0x902d2c,M.cloth)
    if(detalle)m.box(centro,nivel+.841,2.111,r-l,.025,.06,0xe9ad91,M.cloth)
  }
  m.box(0,top-.168,.526,w,.355,1.312,crema,M.marble)
}

export function edificiosVicario(city,finca,p,plaza){
  const bajo=finca(481.5,456.1)
  if(bajo?.facades?.get(8)?.[0]?.title==='La Alacena Castellana'){
    const t=alta(city,bajo,8,8.514,16.053,'food','El Homenaje','2',homenaje,plaza)
    if(t){
      t.aliases='Grill & Bar'
      t.face=offset(t.wall,-(t.r-t.l)*.27,.137,Math.atan2(t.dz,t.dx))
      t.arrival={access:p(14.532,-11.573),face:t.face,carAccess:p(12.55,15.02),pitch:-.143}
    }
  }
  const torre=finca(495.39,438.36)
  if(torre?.name==='Edificio Isla de Córcega' && contorno(torre).length===44 && frente(contorno(torre),43).w>11.06 && !torre.facades?.has(43)){
    const t=alta(city,torre,43,7.355,10.932,'door','Edificio Isla de Córcega','2',portal,plaza)
    t.arrival={access:p(-.728,-10.193),face:t.face,carAccess:p(-4.882,15.04),pitch:-.161}
    ;(torre.frentesCentro??=[])[43]=corcega
  }
}
