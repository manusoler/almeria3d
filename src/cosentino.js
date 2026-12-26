import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const nogal=0x66493b,metal=0x302e2a,marfil=0xfff9ec
const muestras=[0xefe9dc,0x966d50,0x585852,0xcfccbf,0x383c3c,0xaba091,0xf2eee6]

function expositor(m,x,h,ancho,n){
  const medida=ancho/n
  for(let i=0;i<n;i++){
    const u=x+medida*(i+.5-n/2)
    const alto=h-.214-.116*(i%3)
    const mat=i%3?M.marble:M.iroko
    m.box(u,.182+alto/2,.132,medida-.046,alto,.093,muestras[i%7],mat)
    m.box(u,.587,.188,.107,.079,.021,marfil,M.plaster)
  }
  m.box(x,.116,.169,ancho+.079,.23,.248,metal,M.marble)
}

function encimera(m,x,w,h){
  const color=0xeee7db
  m.box(x,.534,.164,w*.918,.958,.168,color,M.marble)
  m.box(x,1.005,.205,w,.092,.271,marfil,M.marble)
  for(let j=0;j<20;j++)paño(m,x+w*.043*(j-9.5),.532,.252,.029,.801,0xcac1ae,M.marble)
  for(const s of [-1,0,1]){
    const u=x+s*w*.266
    m.box(u,.751,.323,.445,.069,.157,metal,M.leather)
    for(const d of [-1,1])m.tube([u+d*.227,.056,.301],[u+d*.156,.721,.328],.028,.027,nogal,M.iroko,5)
    m.tube([u,h,.18],[u,h-.561,.18],.014,.014,metal,M.metal,4)
    m.ellipsoid(u,h-.593,.18,.148,.106,.102,0xffe6bf,M.lamp,7,4)
  }
  m.tube([x,1.012,.186],[x,1.431,.186],.023,.022,metal,M.metal,6)
  m.tube([x,1.416,.186],[x-.211,1.416,.186],.023,.023,metal,M.metal,6)
}

export function cristalera(m,x,w,h,detalle,modo){
  const alto=h-.714
  paño(m,x,alto/2,.041,w,alto,0x42413d,M.window)
  if(modo==='puerta'){
    paño(m,x,alto/2,.068,w-.18,alto-.131,0x34454e,M.glass)
    m.box(x,alto/2,.121,.046,alto,.069,metal,M.metal)
    for(const s of [-1,1]){
      m.box(x+s*.129,1.221,.164,.033,1.064,.132,0x948979,M.chrome)
      paño(m,x+s*w/4,1.116,.143,w*.459,.062,marfil,M.glass)
    }
  }else if(detalle){
    if(modo==='cocina')encimera(m,x,w*.781,alto)
    else expositor(m,x,alto,w-.42,Math.round(w/.652))
  }
  for(const s of [-1,1])m.box(x+s*(w/2-.046),alto/2,.167,.102,alto,.364,metal,M.metal)
  m.box(x,.078,.152,w,.173,.386,0xa99e8d,M.marble)
  m.box(x,alto,.134,w,.132,.434,metal,M.metal)
  if(detalle)paño(m,x,alto-.083,.171,w-.245,.041,marfil,M.lamp)
}

export function cosentino(m,t,w,h,detalle){
  const ancho=w/3
  for(const [k,modo] of ['tablas','puerta','cocina'].entries())
    cristalera(m,(k-1)*ancho,ancho-.586,h,detalle,modo)
  letters(m,'COSENTINO',[0,h-.333,.097],[1,0],5.617,.657,0x282825)
  return true
}
