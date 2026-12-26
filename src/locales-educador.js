import { galeriasMendez } from './balcones-educador.js'
import { escaparates } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { estante } from './opticas-paseo.js'
import { terminal } from './tiendas.js'
import { ventana } from './ventanas.js'

const blanco=0xf5f2e9,gris=0xbeb9b0,acero=0xd2d4d0,azul=0x143685,metal=0x474648,arena=0xeee3d1

function cajero(m,x,y){
  m.box(x,y+1.516,.089,1.97,3.319,.148,0x144fb0,M.metal)
  letters(m,'BBVA',[x,y+2.656,.182],[1,0],.975,.445,blanco,null,M.backlit)
  m.at(pose(x,y,.021,0),()=>terminal(m,0))
}

// Los bajos del banco tienen más de un metro de desnivel de extremo
// a extremo. El techo se nivela por encima de los dos escaparates.
function oficina(m,x,w,pie,top,detalle){
  const n=Math.max(1,Math.round(w/4.042)),d=(w-.241)/n
  for(let i=0;i<n;i++){
    const u=x+d*(i+.5-n/2)
    ventana(m,u,(top+pie)/2,.043,d-.184,top-pie-.318,gris,0x4f616d,detalle,2)
  }
}

function fondo({m,w,top,y},color){
  paño(m,0,(y+top)/2,0,w,top-y,color,M.marble,[0,0,w/3,(top-y)/3])
}

export function bancos(datos){
  const {m,b,w,top,detalle,i}=datos,{banco,botica}=b.umbrales
  const l=-w/2
  fondo(datos,blanco)
  oficina(m,0,w,banco+4.239,top,detalle)
  if(i===4){
    const u=l+2.257
    paño(m,u,banco+1.578,.063,3.667,3.135,0x4d5659,M.glass)
    cajero(m,u,banco)
    return
  }
  if(i===6){
    m.box(0,banco+5.176,.851,w,2.184,1.72,blanco,M.plaster)
    m.at(pose(0,0,1.698,0),()=>oficina(m,0,w,banco+4.233,top,detalle))
    return
  }
  const a=l+4.529,d=11.746,fin=botica+4.253
  paño(m,a+d*.5,banco+1.056,.072,d,4.116,0xefdabe,M.services,[.02,.755,.964,.996])
  m.box(a+d*.5,banco+3.066,.136,d,.089,.29,azul,M.light)
  for(const s of [-1,1]){
    const x=a+d*.5+s*d*.241
    m.box(x,banco+1.742,.135,1.531,3.472,.165,0x776451,M.iroko)
    letters(m,'BBVA',[x,banco+2.546,.243],[1,0],1.158,.477,blanco,null,M.backlit)
  }
  m.box(a+d*.5,botica+.078,.148,d,1.076,.343,blanco,M.marble)
  m.box(a+d*.5,banco+3.625,.119,d,1.097,.256,blanco,M.metal)
  if(detalle)for(let k=0;k<8;k++){
    const x=a+k*d/7
    m.box(x,banco+1.298,.247,.057,3.623,.063,acero,M.chrome)
  }
  m.box(w/2-2.147,(top+fin)/2,.201,4.439,top-fin,.412,arena,M.marble)
  ventana(m,w/2-2.145,(top+fin)*.5,.419,3.436,1.361,blanco,0x4d5458,detalle,3)
}

export function jamba(datos){
  const {m,i,w,y,b}=datos,botica=i>7
  fondo(datos,botica?arena:blanco)
  const base=(botica?b.umbrales.botica:b.umbrales.banco)+3.129
  if(botica)paño(m,0,(y+base)/2,.01,w,base-y,0x735747,M.marble,[0,0,w/1.316,(base-y)/1.316])
  else paño(m,0,base-.077,.009,w,.107,azul,M.metal)
  paño(m,0,base+.061,.012,w,.111,gris,M.metal)
}

export function encimaFarmacia(datos){
  const {m,w,b,top,detalle}=datos
  fondo(datos,arena)
  const pie=b.umbrales.botica+4.147
  m.box(0,(pie+top)/2,.963,w,top-pie,1.951,arena,M.marble)
  ventana(m,0,(pie+top)/2,1.966,w-.426,1.412,blanco,0x5d656d,detalle,3)
}

// La clínica se mudó a la avenida de la Estación. Se conserva el
// hueco de la esquina, sin dejar un negocio antiguo en el buscador.
export function esquina(datos){
  const {m,w,y,i,top,b,detalle}=datos
  const giro=i===13,n=giro?4:2,u=giro?.738:.091,v=giro?.212:.738
  const d=(w-u-v)/n,a=b.umbrales.botica+4.257
  fondo(datos,arena)
  for(let j=0;j<n;j++){
    const x=u+(j+.5)*d-w/2
    const puerta=!giro && !j
    if(puerta){
      paño(m,x,(a+y-.991)/2,.07,d-.292,a-y-.991,0xbeb6ad,M.shutter,[0,0,1.287,3.043])
      m.box(x,y+.569,.119,d-.251,.092,.146,metal,M.metal)
    }else{
      const h=a-y-1.583
      paño(m,x,a-h*.5-.958,.036,d-.427,h,gris,M.metal)
      paño(m,x,a-h*.5-.976,.067,d-.583,h-.168,0x788385,M.glass)
      m.box(x,a-h-.957,.099,d-.284,.104,.228,blanco,M.marble)
      if(detalle)paño(m,x,a-h*.5-1.217,.071,d-.6,h*.564,0xd4d3c8,M.glass)
    }
    ventana(m,x,(a+top)/2,.035,d-.331,1.414,blanco,0x555f68,detalle,2)
  }
  m.box(0,a-.476,.082,w,.982,.184,blanco,M.metal)
  m.box(0,top-.153,.148,w,.303,.337,arena,M.marble)
  if(giro && detalle)placaCalle(m,-w/2+.799,a-.485,'MÉNDEZ NÚÑEZ')
}

export function opticaMedica(m,t,w,h,detalle){
  const y=h-.928,d=w*.552,x=(d-w)/2
  paño(m,0,h*.5-.153,.027,w,h+.315,gris,M.marble)
  m.box(d*.5,h-.393,.132,w-d,.843,.274,blanco,M.metal)
  const u=w/2-.544
  m.box(u,h-.389,.271,.497,.611,.033,0x9d221f,M.metal)
  m.box(u,h-.389,.272,.745,.372,.042,0x9d221f,M.metal)
  m.ellipsoid(u,h-.389,.294,.206,.094,.027,blanco,M.plaster,8,4)
  m.ellipsoid(u,h-.389,.316,.078,.073,.028,azul,M.glass,8,4)
  letters(m,'ÓPTICA MÉDICA',[d*.5-.474,h-.382,.291],[1,0],w-d-1.061,.618,azul)
  paño(m,x,h/2,.067,d-.146,h-.117,0xc0cac7,M.showcase,[.193,.508,.907,.742])
  const puerta=d-w/2+1.388,l=puerta+1.202,r=w/2-.138
  paño(m,puerta,y/2,.061,2.218,y+.193,0x3e4543,M.glass)
  paño(m,(l+r)/2,y/2,.062,r-l,y+.052,0xe3e6e3,M.showcase,[.105,.507,.718,.743])
  if(!detalle)return true
  for(const s of [-1,1]){
    m.box(puerta+s*.159,1.235,.187,.041,.691,.047,acero,M.chrome)
    m.box(puerta+s*1.082,y/2,.116,.094,y,.219,metal,M.metal)
    m.box(x+s*d*.245,h/2,.083,.061,h,.108,acero,M.metal)
    estante(m,x+s*1.194)
  }
  estante(m,(l+r)/2)
  m.box(puerta,1.485,.087,2.248,.092,.043,acero,M.chrome)
  m.box(puerta,y/2,.08,.063,y,.094,acero,M.chrome)
  m.box((l+r)/2,.145,.143,r-l,.399,.281,metal,M.marble)
  m.box(x,.715,.131,d,.121,.216,gris,M.marble)
  m.box(.221,h-.423,.576,.103,.872,1.092,blanco,M.metal)
  for(const s of [-1,1])letters(m,'ÓPTICA',[.061*s+.221,h-.398,.576],[0,-s],.963,.343,azul)
  return true
}

export function imparesMendez(datos){
  const {m,w,y,nivel,top,filas,cota,detalle,semilla}=datos,l=-w/2
  fondo(datos,arena)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const a=l+12.213
  galeriasMendez(m,a,w/2,nivel,top,9,detalle)
  const h=(top-nivel)/9
  for(let i=0;i<9;i++){
    const b=nivel+i*h
    for(let k=0;k<3;k++){
      const d=(a-l)/3,x=l+(k+.5)*d
      ventana(m,x,b+1.482,.059,d-.325,1.844,blanco,0x4f595c,detalle,3)
    }
    m.box((a+l)/2,b+.031,.103,a-l,.188,.225,gris,M.marble)
  }
}
