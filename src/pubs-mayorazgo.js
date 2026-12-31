import { numero, porton, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { farolDePub, letrero } from './pubs-eduardo.js'

const tinta=0x1e181a,caoba=0x542a24,cal=0xfcebd5,laton=0xd79853
const oro=0xffbd5a,naranja=0xed7925,bronce=0x824923

// Los dos rótulos desaparecidos quedan en fundas cuadradas y no
// sobre la puerta de un segundo establecimiento.
function funda(m,nombre,x,y,tono,detalle){
  m.box(x,y,.115,1.255,1.263,.132,tinta,M.iroko)
  paño(m,x,y,.193,1.154,1.158,tono,M.plaster)
  const n=detalle?22:12
  for(const [z,r,c] of [[.217,.392,tinta],[.239,.132,tono],[.251,.044,cal]])
    m.tube([x,y+.116,z-.011],[x,y+.116,z],r,r,c,M.metal,n)
  letrero(m,nombre,x,y-.388,.217,1.058,.209,cal)
}

export function duende(m,t,w,h,detalle){
  paño(m,0,h*.5-.065,.031,w,h+.201,0x596765,M.plaster)
  for(const s of [-1,1]){
    const x=2.689*s
    paño(m,x,1.263,.046,1.938,2.573,0x302a25,M.metal)
    paño(m,x,1.207,.059,1.766,2.437,0x76513f,M.shutter,[0,0,1.3,2.3])
  }
  porton(m,0,.042,2.751,2.533,detalle,caoba)
  funda(m,'EL DUENDE',-.008,1.612,0x2d836e,detalle)
  if(detalle){
    m.box(0,2.383,.226,1.317,.096,.292,0x515254,M.metal)
    m.box(0,2.325,.226,.805,.023,.153,0xffcf82,M.lamp)
  }
  return true
}

function ojo(m,x,y,z,s){
  for(const lado of [-1,1]){
    const borde=[x+s*lado*.532,y-s*.234,z]
    m.tube(borde,[x,y+s*.647,z],s*.037,s*.034,oro,M.lamp,6)
    m.tube(borde,[x,y-s*.234,z],s*.034,s*.034,oro,M.lamp,6)
    const punto=k=>[x+s*.093*k,y+s*(.185-k*k*.011)*lado,z+.017]
    for(let i=0;i<8;i++)
      m.tube(punto(i-4),punto(i-3),s*.022,s*.022,laton,M.lamp,5,false)
  }
  m.tube([x,y,z],[x,y,z+.031],s*.124,s*.124,oro,M.metal,12)
}

export function oraculo(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  paño(m,0,h*.5-.073,.031,w,h+.167,cal)
  const x=.272,y=h-.918
  // El ojo de la marquesina y la puerta color mostaza dan paso
  // a la barra naranja bajo el ventanal y los azulejos amarillos.
  vitrina(m,x,.052,2.431,y-.04,detalle,caoba,M.grocers,0,.347,true)
  m.box(x-1.159,y/2,.117,.346,y,.206,caoba,M.iroko)
  m.box(x+.946,y/2,.112,.467,y,.184,0xeab92f,M.metal)
  m.box(x,h-.471,.148,2.713,.931,.25,0x482828,M.iroko)
  letrero(m,'ORÁCULO',x,h-.661,.297,2.08,.452,oro)
  ojo(m,x,h-.334,.312,.477)
  m.box(x+1.986,1.751,.131,.791,1.149,.124,naranja)
  letrero(m,'CAFETERÍA',x+1.986,1.933,.226,.708,.166,tinta,M.decal)
  for(let i=0;i<3;i++)paño(m,x+1.986,1.707-.128*i,.219,.426,.029,caoba)
  const largo=4.322
  vitrina(m,-3.374,.858,largo,y-.994,detalle,caoba,M.grocers,0,.631)
  for(let i=0;i<12;i++){
    const u=-3.374+largo*((i+.5)/12-.5)
    paño(m,u,.453,.181,.355,.763,i%2?0x945027:bronce,M.metal)
    if(detalle)for(const v of [.203,.453,.703])
      paño(m,u,v,.195,.305,.178,0xe8c252,M.glass)
  }
  m.box(-3.374,.85,.194,largo+.14,.147,.297,naranja,M.metal)
  for(let j=0;j<3;j++){
    const u=j*1.231-4.696
    m.box(u,1.117,.172,.661,.627,.171,0x37302a,M.leather)
    if(detalle)for(const s of [-1,1])
      m.box(u+s*.254,.484,.248,.041,.927,.047,tinta,M.metal)
  }
  porton(m,4.236,.058,1.882,2.659,detalle,caoba,true)
  numero(m,3.015,2.148,'13')
  funda(m,'RINCÓN DEL VAGO',4.236,1.473,0x874732,detalle)
  return true
}

function ecualizador(m,x,y,detalle){
  for(let i=0;i<9;i++){
    const u=x+(i-4)*.154,h=.139+Math.abs(Math.sin(i*1.744+x))**3*.669
    paño(m,u,y,.198,.081,h,i%2?laton:oro,M.lamp)
    if(detalle)paño(m,u,y-h/2-.123,.192,.081,.043,cal,M.lamp)
  }
}

export function paloSanto(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.949
  paño(m,0,h*.5-.124,.033,w,h+.279,0x281e1b,M.iroko,[0,0,w/3,h/3])
  paño(m,0,y/2,.046,2.778,y,tinta)
  for(const s of [-1,1]){
    // La chapa negra perforada deja pasar una línea de luz cálida.
    const u=s*.741
    m.box(u,y*.5,.087,1.276,y-.072,.064,0x4c3a2f,M.metal)
    paño(m,u,y*.5,.137,1.163,y-.163,tinta,M.rejilla,[0,0,1.11,y])
    m.box(u+s*.305,1.172,.176,.041,1.612,.114,laton,M.metal)
    paño(m,s*.064,y/2,.071,.047,y,oro,M.lamp)
    paño(m,s*1.443,y/2,.155,.026,y,oro,M.lamp)
    const x=s*2.489
    m.box(x,y*.5,.098,1.754,y-.039,.132,tinta,M.metal)
    ecualizador(m,x,y*.54,detalle)
    if(detalle)for(let i=0;i<19;i++){
      const a=s*(1.539+i*.105)
      m.box(a,h-.451,.115,.049,.854,.124,caoba,M.iroko)
    }
  }
  m.box(0,h-.467,.167,4.936,.925,.304,tinta,M.metal)
  letrero(m,'PALO SANTO',0,h-.331,.332,3.941,.708,oro)
  letrero(m,'C L U B',0,h-.755,.334,1.32,.259,cal)
  funda(m,'BIBELOT',-4.058,1.635,0x89422a,detalle)
  funda(m,'BOMBO CLUB',4.058,1.635,0x645174,detalle)
  numero(m,-1.545,2.187,'20')
  return true
}
