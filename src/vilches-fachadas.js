import { arco, contorno, frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds } from './math.js'
import { M } from './mesh.js'
import { compressor, coolingShade, panel } from './viviendas.js'
import { facadeOutline } from './portales.js'
import { vilches } from './vilches-plan.js'

const cal=0xfff9e9,forja=0x323234,gris=0x545e65,beige=0xd6c6b5,verde=0x327767
const avenida='Avenida de Vilches'

// Una crujía oscura en cada extremo y miradores que sobresalen de
// la banda clara. La tienda y los zaguanes siguen la rasante de la calle.
function bloques(numero,principal){
  return ({m,w,i,h,detalle,cristal,cierre,puerta,bajo,ventana,balcon,nivel,calle})=>{
    if(w<2.8)return
    const n=Math.max(1,Math.round(w/3.388)),d=w/n,local=i===principal
    const cuerpo=numero===3
    bajo(3.622,0x646363)
    if(detalle)m.box(0,h+.197,-.18,w,.419,.359,cal,M.plaster)
    for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*d,y=nivel(u)
      const mirador=local && cuerpo && j%4===0
      if(mirador){
        m.box(u,8.704,.21,d*.784,10.258,.557,0x48515d,M.metal)
        for(const lado of [-1,1])panel(m,u+lado*d*.323,3.825,.507,.036,h-3.972,0x84919a,M.metal)
      }
      for(let k=0;k<3;k++){
        const c=4.151+k*3.104
        if(mirador)cristal(u,c,d*.54,2.073,2,gris,.501)
        else if(local && !cuerpo && j%3===1){
          ventana(u,c-.303,1.684,2.446,j*11+k*5,gris)
          balcon(u,c-.303,d*.806,.44,gris,0xb6d0ce)
        }else ventana(u,c,.982+(j%3)*.172,2.007,5*j+7*k,gris)
      }
      if(local && (j===Math.floor(n/2) || numero===1 && j===3)){
        puerta(u,numero===1 && j===3?10:numero,1.953)
        m.box(u,y+3.08,.352,d+.363,.204,.798,gris,M.metal)
      }else if(cuerpo && local && j>n*.54 && j<n-1){
        cristal(u,y+.216,d-.32,2.863,3,gris)
        if(detalle)panel(m,u,y+.376,.118,d-.492,1.536,0x958678,M.showcase,[.024,.031,.475,.462])
      }else cierre(u,d-.267,2.95,j%2?0x7d8184:0x626568)
    }
    if(local && w>7)calle(w/2-.918,3.11,'VILCHES')
  }
}

function torre({m,w,i,h,detalle,balcon,ventana,puerta,bajo,cierre}){
  bajo(3.765,0xb4afa8)
  const principal=i===0
  if(principal){
    puerta(-w*.341,11,1.54)
    cierre(-w*.071,w*.292,3.213,gris)
    cierre(w*.278,w*.353,3.213,gris)
  }else if(w>5)for(let k=0;k<3;k++)cierre(w*(k-1)/3,w*.294,3.146,gris)
  for(let k=0;k<9;k++){
    const y=3.93+k*3.012
    if(principal){
      for(const x of [-.314,-.104,.103])ventana(w*x,y+.756,1.516,1.324,k*31+36+Math.round(x*78))
      ventana(w*.335,y,1.865,2.261,k*23)
      balcon(w*.347,y,w*.301,.872,forja)
      if(detalle && k%4===1)coolingShade(m,w*.349,y+2.519,.12,w*.283,0x917456,.968)
    }else{
      for(const x of [-.31,0,.316])ventana(w*x,y+.672,1.512,1.408,k*17)
    }
    if(detalle)m.box(0,y-.229,.029,w,.04,.109,beige,M.marble)
  }
  if(detalle)m.box(0,h+.353,-.111,w,.781,.216,beige,M.plaster)
}

// Las dos tiendas del 19 comparten una marquesina. La última planta
// se reconoce por las cuatro ventanas redondeadas, también de lejos.
function arcos({m,w,h,detalle,cristal,puerta,rotulo,nivel,bajo}){
  bajo(3.683,0xb7aa99)
  const n=w>15?5:4,d=(w-.85)/n
  panel(m,0,3.682,.023,w,h-3.682,0xe6d7b4,M.buffBrick,[0,0,w/3,(h-3.682)/3])
  for(let k=0;k<3;k++){
    const y=3.861+k*3.018
    m.box(0,y-.211,.084,w,.318,.192,cal,M.plaster)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*d
      const arcoAlto=k===2
      const alto=arcoAlto?1.612:2.271
      panel(m,u,y-.083,.065,1.726,alto+.203,cal,M.marble)
      if(arcoAlto){
        const centro=y+alto
        for(let j=0;j<12;j++){
          const p=i=>[u+Math.cos(i*Math.PI/12)*.694,centro+Math.sin(i*Math.PI/12)*.694,.087]
          m.tri([u,centro,.087],p(j),p(j+1),0xbcb8af,M.shutter)
        }
        arco(m,u,centro,.161,.69,.172,cal,12)
      }
      cristal(u,y,1.47,alto,2,beige,.073)
      if(arcoAlto || (i+k)%3===1)panel(m,u,y+.059,.119,1.365,alto-.053,0xc0beba,M.shutter)
      panel(m,u,y,.182,1.45,.793,0x93989b,M.rail,[0,0,1.1,1])
      if(detalle)m.box(u,y+.829,.181,1.52,.053,.064,gris,M.metal)
    }
  }
  const u=w*.343
  puerta(u,19,1.666,forja)
  for(const [x,texto,color] of [[-.273,'HUEVERÍA',0xa13d28],[.071,'FRUTERÍA',verde]]){
    const y=nivel(w*x)
    cristal(w*x,y+.053,3.558,2.733,3,gris)
    rotulo(w*x,y+3.066,3.657,.586,texto,color,cal)
    if(detalle)for(const d of [-.723,.723])
      panel(m,w*x+d,y+.182,.142,1.32,1.426,0xccb6a2,M.grocers,[d<0?.021:.519,.03,d<0?.479:.978,.471])
  }
  m.box(-w*.092,3.526,.437,w*.708,.096,1.059,beige,M.metal)
  if(detalle){
    compressor(m,0,3.248,.242)
    for(let j=0;j<32;j++)panel(m,(j-15.5)*w*.022-w*.092,3.235,.977,w*.022,.321,j%2?beige:cal,M.cloth)
  }
}

function persianas({m,w,h,detalle,puerta,bajo,ventana,rotulo,nivel}){
  bajo(.69,0xb7afac)
  panel(m,0,.698,.016,w,h-.698,0xbd816a,M.exposed,[0,0,w/3,h/3])
  puerta(-w*.283,23,1.928)
  rotulo(-w*.283,nivel(-w*.283)+3.114,3.718,.566,'ASERGAMA',cal,0x327056)
  for(const s of [-1,1]){
    const x=w*.242*s
    m.box(x,8.107,.249,w*.273,8.827,.598,cal,M.plaster)
    for(let k=0;k<3;k++){
      const y=3.887+k*2.941
      panel(m,x,y,.559,w*.236,2.536,0x475c63,M.window)
      const d=(s===1 && k===2)?.681:2.412
      panel(m,x,y+2.536-d,.572,w*.236,d,0xd4ccbf,M.shutter)
      if(detalle)m.box(x,y+1.238,.571,.096,2.52,.092,cal,M.metal)
    }
  }
  ventana(w*.284,nivel(w*.284)+1.04,.941,1.421,17)
}

function retranqueos(numero){
  return ({m,w,i,h,detalle,puerta,ventana,balcon,cierre,bajo,cristal,rotulo,nivel})=>{
    if(w<3)return
    const tienda=numero===17,claro=numero===14,cuerpo=numero===13
    const esquina=(tienda && i===1) || (claro && i!==3)
    bajo(3.428,tienda?0xc0b5ac:0x9a8b7b)
    if(tienda)panel(m,0,3.428,.034,w,h-3.428,0xb47c59,M.exposed,[0,0,w/3,(h-3.428)/3])
    if(!esquina){
      puerta(-w*.333,numero,1.316)
      if(tienda){
        cristal(w*.097,nivel(w*.097)+.064,w*.46,2.526,4,0xc0bab1)
        rotulo(w*.097,2.947,w*.465,.583,'STYLO MOTOS',forja,cal)
        cierre(w*.402,w*.149,2.686,verde)
      }else for(const v of [-.012,.309])cierre(w*v,w*.289,2.867,cuerpo?0x354552:verde)
    }else{
      const k=Math.max(1,Math.floor(w/4.042))
      for(let j=0;j<k;j++)cierre(w*((j+.5)/k-.5),w/k-.386,2.788,beige)
    }
    const n=Math.max(2,Math.round(w/3.236))
    for(let k=0;k<(tienda?3:4);k++){
      const y=3.639+k*3.108
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*w/n
        const terraza=!esquina && (j===n-1 || (!tienda && j===0) || cuerpo && j===1)
        if(terraza){
          ventana(u,y,w/n*.679,2.303,k*13+j)
          const fondo=cuerpo && j===n-1?1.088:.804
          balcon(u,y,w/n*.923,fondo,cuerpo?0x896e55:gris,claro?0xcbb7ac:null)
          if(detalle && !tienda && (k+j)%3===1)
            coolingShade(m,u,y+2.608,.152,w/n*.916,cuerpo?0x75918a:0xc39163,fondo)
        }else{
          ventana(u,y+.737,1.638,1.377,k*19+j*8,cal)
          if(detalle && (j+k)%3===2)compressor(m,u-.261,y+.208,.153)
        }
      }
      if(detalle)m.box(0,y-.187,.047,w,.116,.183,claro?cal:0xd9c4a4,M.plaster)
    }
  }
}

function casaBlanca({m,w,detalle,nivel,puerta,cierre,ventana,cristal}){
  const u=w*.218
  panel(m,-w*.315,-.15,.016,w*.362,6.938,gris,M.plaster)
  puerta(-w*.343,34,1.353)
  cierre(u,w*.471,2.973,0x71473e)
  m.box(-u,4.768,.366,w*.463,3.171,.811,0xd78e58,M.plaster)
  cristal(-u,4.145,w*.396,1.813,2,cal,.796)
  ventana(u,4.155,2.235,1.917,23)
  ventana(0,7.452,2.463,1.829,17)
  if(detalle)for(const y of [4.1,7.414])
    panel(m,y>6?0:u,y,.197,2.521,.518,0x89b4ba,M.glass)
}

function redondo({m,w,detalle,puerta,cierre,balcon,ventana,nivel,bajo}){
  bajo(1.11,gris)
  puerta(-w*.184,36,1.598)
  cierre(w*.383,w*.174,3.05,0x776b62)
  for(const u of [-.383,.044,.194])ventana(w*u,nivel(w*u)+.683,1.284,2.186,92)
  for(let k=0;k<2;k++){
    const y=3.823+k*3.085
    for(const s of [-1,1]){
      ventana(-.316*w+s*w*.071,y+.12,1.299,2.219,34+k)
      ventana(.182*w*s,y,1.767,2.445,34+k)
    }
    balcon(-w*.047,y,w*.573,1.046,gris,0x76868e)
    if(detalle)for(const u of [-.449,.29])ventana(u*w,y+.561,.86,1.712,11)
  }
}

// Las casas de planta baja conservan el ritmo de parcelas de poco
// menos de cuatro metros. Variar la reja, el cierre y el antepecho.
function bajas(n){
  return ({m,w,h,detalle,puerta,nivel,placa,cierre,ventana,balcon,bajo})=>{
    bajo(.775,n%4?0x9b8272:0xbba690)
    m.box(0,h-.341,.063,w,.19,.243,beige,M.plaster)
    m.box(0,h-.106,.114,w,.106,.346,cal,M.plaster)
    if(n===32 || n===22){
      const x=n===22?0:.498
      cierre(x,w-(n===22?.416:1.55),2.886,n===22?0x3e554f:cal)
      if(n===32)puerta(-w*.343,32,.764,cal)
      else placa(1.283,nivel(1.283)+3.097,22)
    }else{
      const cerrada=n===28 || n===24
      for(const s of [-1,1]){
        const u=s*.924,y=nivel(u)
        panel(m,u,y-.113,.072,1.586,3.376,n===24?0x8c755e:beige)
        if(s<0 && n!==28){
          panel(m,u,y,.092,1.297,3.061,n===24?0x887052:0x634538,M.iroko)
          if(detalle)m.box(u+.336,y+1.149,.148,.072,.227,.072,0xb6934d,M.metal)
          placa(-.073,y+2.812,n)
        }else if(cerrada)panel(m,u,y,.087,1.263,3.057,0xaa6751,M.brick,[0,0,.643,1.168])
        else{
          ventana(u,y+.639,1.292,2.369,5*n)
          if(detalle)for(let k=-4;k<=4;k++)m.box(u+k*.145,y+1.812,.184,.023,2.463,.044,forja,M.metal)
        }
      }
    }
    if(n<30)return
    ventana(-.264,3.825,1.58,2.411,n+5,forja)
    ventana(1.115,4.542,.756,1.486,n+11,beige)
    balcon(0,3.805,w-.053,.594,forja)
    if(detalle){
      coolingShade(m,0,6.628,.031,w-.057,n===32?0x885d4d:0x34565f,.91)
      for(let j=-1;j<=1;j++){
        m.box(j*.931,3.844,.621,.672,.24,.221,0xb36a43,M.plaster)
        for(let l=-1;l<=1;l++)m.ellipsoid(j*.931+l*.198,4.075,.628,.151,.185,.162,l?0x547431:0xbe3c52,M.grass,7,4)
      }
    }
  }
}

// El extracto subdivide algunos frentes rectos en varios paños. Mantener
// la planta y las fichas originales, suprimiendo solo vértices colineales
// de la cara que se dibuja y numerando sobre la nueva longitud.
export function* fachadasVilches(city,edificio,portal){
  const real=city.survey
  function casa(x,z,i,numero,h,color,dibuja,u,caras=[],origen){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.11 && !t.minHeight && !t.modelo && !t.modelled)
    if(!b)return
    b.outer??=facadeOutline(b)
    delete b.comercio
    const w=frente(contorno(b),i).w,n=Math.max(1,Math.round(w/3.388))
    const c=numero===3 && n%2===0?w/(2*n):w*u
    // El residencial conserva la segunda puerta del extracto, Zagal 10.
    if(numero===1)portal(b,10,i,w*(3.5/n-.5))
    edificio(b,h,color,[i,...caras],dibuja)
    if(!portal(b,numero,i,c,origen))
      alta(city,b,i,w*.5+c-.553,w*.5+c+.553,'door','',String(numero),null,avenida)
    if(numero===19)alta(city,b,i,.557,w*.625,'fresh','Huevería y frutería de Vilches','19',null,avenida)
    if(numero===17)alta(city,b,i,w*.383,w*.776,'store','Stylo Motos','17',null,avenida)
    return b
  }
  if(!real){
    casa(178.68,-664.015,3,19,13.631,0xe1ccad,arcos,.343)
    casa(173.585,-637.499,3,3,13.804,cal,bloques(3,3),0,[0])
    casa(191.377,-632.454,3,17,13.041,0xc17e5f,retranqueos(17),-.333)
    yield
    return
  }
  casa(255.1,-544.2,4,3,13.825,cal,bloques(3,4),0,[3,6])
  casa(295.32,-561.295,3,1,13.827,cal,bloques(1,3),0,[1,2,4,5])
  yield
  casa(244.49,-578.85,0,11,31.438,0xd4c0a3,torre,-.341,[3])
  casa(235.335,-589.415,3,13,16.135,0xc7a994,retranqueos(13),-.333)
  casa(231.645,-598.745,1,15,16.133,0xd3af95,retranqueos(15),-.333)
  casa(228.2,-608.16,0,17,13.212,0xc17e5f,retranqueos(17),-.333,[1])
  casa(278.33,-601.91,3,14,16.147,0xd0b7a3,retranqueos(14),-.333,[2,4])
  yield
  casa(272.435,-624.2,2,20,16.372,0xc3897f,retranqueos(20),-.333)
  casa(224.78,-654.22,0,23,13.131,0xbf795c,persianas,-.283)
  casa(228.935,-642.945,0,19,13.617,0xe1ccad,arcos,.343)
  casa(261.415,-665.46,1,36,10.483,0xe3c7ac,redondo,-.184)
  yield
  // La ficha del 30 estaba proyectada en la medianera del 32.
  const vecino=casa(267.925,-651.35,2,32,6.981,0xd9c2a8,bajas(32),-.32)
  casa(265.89,-646.61,0,30,6.981,0xe5b29f,bajas(30),-.24,[],vecino)
  for(const [x,z,i,n] of [
    [267.05,-642.98,0,28],[268.215,-639.35,0,26],[269.38,-635.71,2,24],[270.535,-632.08,2,22]
  ])casa(x,z,i,n,4.241,0xd9c2a8,bajas(n),n===22?0:-.24)
  yield
  const points=[vilches(12.79,-26.136),vilches(12.79,-19.405),vilches(28.98,-19.945),vilches(28.98,-26.692)]
  const box=bounds(points)
  if(!city.buildingAt(box.cx,box.cz)){
    city.addBuilding({points,type:'house',levels:3,height:10.23},box)
    casa(box.cx,box.cz,0,34,10.23,cal,casaBlanca,-.343)
  }
}
