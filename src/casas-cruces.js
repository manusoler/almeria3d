import { edificio } from './edificio-calle.js'
import { forja, placa, portada, ventana } from './huecos-almedina.js'
import { maceta, paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { aplique } from './murec.js'
import { portalesVilches } from './portales-vilches.js'
import { panel } from './viviendas.js'

const cal=0xfff3dc,arena=0xdeb47a,pardo=0x78523e,gris=0x5e5552,teja=0xbb5944
const piedra=0xdbc598,humo=0x69666a,botella=0x394b48

function moldura(m,w,y,color,detalle){
  m.box(0,y,.045,w+.077,.144,.195,color,M.plaster)
  if(detalle){
    m.box(0,y-.089,.047,w+.051,.054,.148,tint(color,.844),M.plaster)
    m.box(0,y+.082,.071,w+.093,.043,.249,tint(color,1.083),M.plaster)
  }
}

// La fachada del chaflán tiene una sola puerta y un hueco alto.
// La cornisa sigue a nivel por las tres caras. En cambio, el zócalo
// sube con Cruces Bajas y baja hacia Santa María.
function entreCalles({m,i,w,h,low,nivel,detalle}){
  const media=3.347,cima=h-.424,a=-w/2,b=w/2
  panel(m,0,low,.007,w,media-low,cal,M.plaster)
  const altura=x=>nivel(x)+.623
  m.quad([a,low,.019],[b,low,.019],[b,altura(b),.019],[a,altura(a),.019],
    gris,M.ashlar,[0,0,w/2,(altura(0)-low)/2],[0,0,1])
  m.tube([a,altura(a),.028],[b,altura(b),.028],.037,.037,arena,M.marble,5,false)
  for(const s of [-1,1]){
    const x=s*(b-.117)
    m.box(x,(media+altura(x))/2,.034,.234,media-altura(x),.079,arena,M.plaster)
    m.box(x,(media+cima)/2,.034,.234,cima-media,.079,0x9b4435,M.plaster)
  }
  moldura(m,w,media,arena,detalle)
  moldura(m,w,cima,arena,detalle)
  const q={madera:0x343936,detalle,marco:arena,curva:true}
  const ventanas=i===1?[0]:i===2?[-2.782,.065]:[-2.761,.143,2.964]
  for(const [j,x] of ventanas.entries()){
    const y=nivel(x),alto=media-y-.746
    if(i===1 || i===0 && j===0)portada(m,x,y,1.164,alto,q,i===0?'19':null)
    else ventana(m,x,y+.657,1.018,alto-.657,q,j+1)
    const v=media+.226
    ventana(m,x,v,1.034,cima-v-.694,{...q,curva:false,marco:piedra},j,false)
    if(detalle){
      m.box(x,cima-.474,.103,.341,.226,.083,arena,M.marble)
      paño(m,x,v+1.611,.112,.994,1.445,cal,M.shutter)
      if(i===0 && j===0)maceta(m,x,v+.021,.211,.136,0xe1424c)
    }
  }
  if(detalle && i===2)placa(m,-w/2+.889,media-.503,'CRUCES BAJAS')
  if(detalle && i===0)placa(m,w/2-.903,media-.524,'SANTA MARIA')
}

// Los dos testeros se ven de frente al salir de Clarín y al subir
// desde el pasaje. La bajante y la cornisa vuelven en la esquina.
function testero(m,n,w,h,low,nivel,detalle,marco,doble){
  const clarin=n===15,s=clarin?1:-1,tope=h-.271
  const x=s*(w/2-.233),t=nivel(x),a=t+.829
  const c=clarin?0xdfd4b8:marco
  moldura(m,w,tope,c,detalle)
  if(doble)moldura(m,w,tope-3.366,c,detalle)
  panel(m,0,low,.012,w,a-low,clarin?0x726760:0xac8264,M.ashlar,[0,0,w/2,(a-low)/2])
  m.box(0,a,.031,w,.06,.099,c,M.plaster)
  if(!detalle)return
  for(const u of [-1,1]){
    panel(m,u*(w/2-.076),a,.047,.152,tope-a,c)
    m.box(u*(w/2-.093),a+.077,.047,.186,.157,.102,c,M.ashlar)
  }
  m.post(x,t-.073,.093,tope-t+.173,.053,0x897f73,M.metal,8)
  for(let v=t+.471;v<tope;v+=1.419)m.post(x,v,.093,.076,.067,gris,M.metal,8)
  m.tube([x,tope+.083,.093],[x,h,-.161],.054,.054,0x897f73,M.metal,8)
  if(clarin){
    placa(m,w/2-1.144,a+1.958,'CRUCES BAJAS')
    for(let i=0;i<3;i++)maceta(m,i*.419-w/2+.427,h,-.185,.146,i===1?cal:teja)
    return
  }
  // Los antiguos apoyos marcan el encuentro con el solar.
  const largo=Math.floor(w/1.61)
  for(let j=0;j<largo;j++){
    const u=w*((j+.5)/largo-.5)
    panel(m,u,tope-3.762,.033,.193,.151,0x94735e,M.brick)
    m.box(u,tope-3.69,.062,.141,.098,.135,0xa58469,M.iroko)
  }
}

// Las dos rejas de la esquina tienen un rombo largo entre los
// barrotes. La bajante está en la arista que las separa.
function rejaVerde(m,x,y,h,q){
  ventana(m,x,y,1.021,h,{...q,detalle:false},22)
  const verde=0x40755b
  paño(m,x,y+h/2,.205,1.078,h,verde,M.rail,[0,0,1.01,1])
  if(!q.detalle)return
  for(const s of [-1,1]){
    const u=x+s*.528
    m.box(u,y+h*.479,.206,.047,h+.223,.056,verde,M.metal)
    for(const v of [y+.065,y+h-.065]){
      m.box(u,v,.1,.049,.043,.202,verde,M.metal)
      m.tube([x,v,.214],[u,y+h/2,.214],.018,.018,verde,M.metal,4)
    }
  }
  for(const v of [y+.065,y+h-.065])m.box(x,v,.208,1.171,.037,.048,verde,M.metal)
}

// El dintel se mantiene horizontal. La altura de cada peldaño y
// de la reja se mide en ese punto de la cuesta.
function alzado(n,centro,marco,doble,puertaFrontal){
  return ({m,i,w,h,low,nivel,detalle})=>{
    const portadaPrincipal=i===puertaFrontal
    if(!portadaPrincipal && n!==22)return testero(m,n,w,h,low,nivel,detalle,marco,doble)
    const ventanas=n===30 && portadaPrincipal?[-2.295,1.065,4.52,7.138]:
      n===22 && !portadaPrincipal?[0]:n===22?[1.057]:n===26?[.844]:
      n===30?[0]:n===15?[-.873]:n===24?[.927]:n===21?[-1.458]:
      n===23?[1.257]:n===29?[.374,1.953]:n===27?[-1.087]:[1.202]
    const curva=[15,21,23,24].includes(n)
    const q={curva,marco,detalle,madera:n===24 || n===15?humo:n===22?botella:pardo}
    const y=nivel(0),tope=h-.271,entre=doble?tope-3.366:tope
    const zocalo=y+.808
    panel(m,0,low,.013,w,zocalo-low,n===15?0x674f46:n===30?0x914737:tint(marco,.741),
      n===30?M.brick:M.ashlar,[0,0,w/3,(zocalo-low)/3])
    if(detalle)m.box(0,zocalo,.022,w,.051,.08,marco,M.plaster)
    moldura(m,w,tope,marco,detalle)
    if(doble)moldura(m,w,entre,marco,detalle)
    const hueco=(x,puerta,j)=>{
      const base=nivel(x),alto=Math.min(2.824,entre-base-(curva?.682:.415))
      if(puerta)portada(m,x,base,1.021,alto,q,String(n))
      else if(n===22)rejaVerde(m,x,base+.682,alto-.682,q)
      else ventana(m,x,base+.682,1.021,alto-.682,q,j+n)
      if(!doble)return
      const t=entre+.331
      ventana(m,x,t,.939,2.141,q,j+n+1,n===21)
    }
    if(portadaPrincipal)hueco(centro,true,0)
    ventanas.forEach((x,j)=>hueco(x,false,j))
    if(n===30 && portadaPrincipal){
      const x=-5.976,base=nivel(x)
      panel(m,x,base-.034,.022,3.126,2.678,gris)
      panel(m,x,base+.022,.061,2.964,2.517,cal,M.shutter)
      if(detalle)m.box(x,base+1.228,.089,.073,2.492,.064,humo,M.metal)
    }
    if(n===22 || n===24 || n===26)forja(m,0,h,-.064,w,.65,detalle)
    if(n===22 && portadaPrincipal && detalle){
      const x=w/2-.117,b=nivel(x)+.17
      m.post(x,b,.114,h-b,.059,0x848582,M.metal,8)
      m.tube([x,b,.114],[x,b-.14,.289],.056,.057,0x686966,M.metal,8)
    }
    if(n===24 || n===27)aplique(m,n===24?w/2-1.11:0,entre+.334)
  }
}

export function* casasCruces(city,locales){
  const {finca,puerta}=portalesVilches(city,locales,'Calle Cruces Bajas')
  const santa=portalesVilches(city,locales,'Calle de Santa María')
  const casa=(x,z,n,i,c,marco,u,doble=false,caras=[i])=>{
    const b=finca(x,z)
    if(!b)return
    const cara=b.outer[i]
    const y=city.land.base(...cara)-city.land.base(x,z)
    const altura=(doble?7.483:4.203)+y
    edificio(b,altura,c,caras,alzado(n,u,marco,doble,i))
    if(n===22 || n===24 || n===26 || n===15)b.height+=.69
    b.levels=doble?2:1
    puerta(n,b,i,u)
  }
  casa(-645,26.035,15,2,0xc0cfcb,piedra,.82,false,[1,2])
  casa(-649.415,14.48,22,0,cal,0xdfd8cc,-1.193,false,[0,1])
  casa(-653.36,9.835,24,0,0xb7af9c,cal,-1.031)
  casa(-657.79,7.415,26,0,0xd4b292,0xe3ceb1,-.806)
  yield
  const proa=edificio(finca(-665.045,15.95),7.695,teja,[0,1,2],entreCalles)
  if(proa){
    proa.levels=2
    santa.puerta(19,proa,0,-2.761)
  }
  casa(-672.5,14.715,21,0,0xd97660,cal,1.304,true)
  casa(-678.365,13.605,23,0,0xeedbc9,piedra,-1.108,true,[0,1])
  casa(-667.76,4.515,30,3,0xe8c5a1,arena,-.698)
  yield
  casa(-688.5,9.6,27,2,0xb99c83,0xa27b61,1.235,true)
  casa(-694.4,8.5,29,2,0xcca27a,0xc18964,-1.763)
}
