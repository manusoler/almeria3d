import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { maceta, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { letrero, luzDePub } from './pubs-eduardo.js'

const granate=0xa6383b,rojo=0xba4940,cal=0xffeed4,piedra=0xdfc79e,azul=0x143466
const hierro=0x322c2e,dorado=0xefbc73

function muestra(m,x,h){
  // La banderola se lee desde los dos extremos del tramo estrecho.
  for(const a of [0,.638])m.box(x,h+a,.411,.052,.043,.793,hierro,M.metal)
  m.box(x,h+.318,.578,.073,.51,.886,azul,M.metal)
  for(const s of [-1,1]){
    const p=(u,v)=>[x+.044*s,h+v,.578+u*s]
    for(const y of [.107,.534])m.tube(p(-.401,y),p(.401,y),.012,.012,dorado,M.metal,5)
    for(const [texto,y,w,d] of [['LUPIÓN',.371,.805,.173],['1948',.183,.523,.122]])
      letters(m,texto,p(0,y),[0,-s],w,d,cal,null,M.backlit)
  }
}

function cafe(m,t,w,h,detalle){
  const u=w/4,altura=h-.432
  paño(m,0,h/2-.186,.009,w,h+.507,granate,M.plaster)
  paño(m,0,.143,.016,w,1.087,cal,M.marble)
  m.box(0,.721,.052,w,.082,.107,piedra,M.ashlar)
  for(const s of [-1,1]){
    const x=s*u
    m.box(x,altura/2,.022,2.185,altura+.343,.026,piedra,M.ashlar)
    m.box(x,altura+.141,.121,2.287,.157,.298,cal,M.marble)
    for(const k of [-1,1])m.box(x+k*.926,altura/2,.133,.163,altura+.246,.232,cal,M.marble)
    if(s>0){
      vitrina(m,x,.052,1.674,altura-.084,detalle,hierro,M.grocers,0,.573,true)
      if(detalle)m.box(x,altura-.062,.183,1.712,.137,.134,hierro,M.metal)
    }else{
      paño(m,x,altura/2,.112,1.664,altura,hierro,M.shutter)
      m.box(x,altura/2+.116,.129,1.342,altura-.532,.031,0x453531,M.iroko)
      if(detalle)for(const y of [.746,1.302,1.858,2.414])
        paño(m,x,y,.148,1.224,.035,0x997d54,M.iroko)
    }
  }
  m.box(0,2.119,.064,1.538,.961,.122,piedra,M.marble)
  m.box(0,2.119,.125,1.446,.88,.042,azul,M.porcelain)
  for(const [texto,y,width,height] of [['CAFÉ BAR',2.384,1.041,.177],['LUPIÓN',2.112,1.352,.306],['1948',1.848,.685,.156]])
    letrero(m,texto,0,y,.153,width,height,cal)
  numero(m,w/2-.435,2.047,'64',azul)
  muestra(m,w/2-.424,2.753)
  return true
}

function real(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,granate,cal)
  balcones(o,6,1,{bronce:true,marco:cal,salida:.583,ancho:1.591,persiana:0xe9dbbc})
  for(let i=0;i<6;i++){
    const x=w*((i+.5)/6-.5),y=cota(x)
    if(i<4){
      const puerta=i===2
      porton(m,x,y+(puerta?0:.611),puerta?1.713:1.259,nivel-y-(puerta?.461:1.162),detalle,hierro,!puerta)
      if(puerta)numero(m,x+1.251,y+2.033,'62')
    }else if(detalle){
      maceta(m,x-.641,nivel+.057,.355,.227,0xa83951)
      maceta(m,x+.574,nivel+.055,.346,.166,0xf2bc59)
      for(let j=0;j<4;j++)m.ellipsoid(x-.752+.12*Math.sin(5.1*j),nivel+.424-j*.174,.622,
        .134,.198,.132,j%2?0x52722b:0x427849,M.grass,7,5)
    }
  }
  m.box(w/2-4.116,nivel+.829,.036,.137,2.573,.072,0x952834,M.plaster)
  m.box(w/2-4.116,nivel+2.079,.041,1.183,.19,.075,0x952834,M.plaster)
}

function plaza(o){
  const {m,w,i,nivel,cota,detalle}=o
  const uno=i===7,n=uno?4:2
  muro(o,uno?granate:rojo,piedra)
  balcones(o,n,1,{salida:.454,ancho:1.441,marco:cal,persiana:0xc5c19d,bronce:true})
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5),y=cota(x)
    const puerta=j===(uno?2:1)
    if(uno && !j){
      m.box(x,1.987+y,.066,2.251,1.076,.125,cal,M.marble)
      paño(m,x,1.987+y,.14,2.149,.984,azul,M.porcelain)
      for(const [texto,v,d] of [['PLAZA',2.204,1.174],['MASNOU',1.821,1.966]])
        letrero(m,texto,x,v+y,.154,d,.315,cal,M.decal)
    }else{
      const k=puerta?0:.652
      porton(m,x,y+k,puerta?1.707:1.294,nivel-y-.442-k,detalle,hierro,!puerta)
      if(puerta)numero(m,x+1.166,y+2.094,uno?'1':'3',azul)
    }
  }
}

export function casaLupion(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-165.37,256.975,6,24.47,real)
  const fila=b?.facades?.get(6),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='Lupión' || t.modelo)return
  fachada(b.cx,b.cz,7,14.93,plaza)
  fachada(b.cx,b.cz,9,7.3,plaza)
  // El punto anterior quedaba casi dieciséis metros más abajo.
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,b,6,16.321,24.452)
  Object.assign(t,{title:'Café Lupión',modelo:cafe,number:'64',nombres:['Lupión','Café Bar Lupión','Café Lupión 1948']})
  luzDePub(city,t,2.067,3.664,.348)
  return t
}
