import { flag } from './brisa.js'
import { sobreZocalo } from './fincas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { bounds, clamp, offset, pose } from './math.js'
import { M } from './mesh.js'
import { agave } from './nature.js'
import { bolardos } from './pretil-levante.js'
import { arena, baranda, cristal, detalleTorre, hierro, rojo, torreSalvamento } from './torre-salvamento.js'

const salmon=0xf2bc94,piedra=0xe1d7bc,aluminio=0xbdc7cb
const fachada=[-38.45,6.54,-.077],giro=fachada[2]
const ancho=2.06,arranque=4.4,n=19,huella=.302,rellano=arranque+n*huella,fin=29.63
const acera=.018,piso=3.22

// X recorre la escollera hacia el morro. En el plano local el eje se
// toma del vial, que forma otro ángulo con el Cable Inglés.
export function ejeCapitania(city){
  return city.survey?[-237.1,1055.75,2.178]:[-228.8,1077.6,Math.atan2(265,-98)]
}

export function portada(u,v){
  return offset(fachada,u,v,giro)
}

// El plano incluido superpone a la nave una planta alta. El fuste azul
// baja hasta el muelle y el extremo de vidrio deja libre la antigua esquina.
function plantas(city,eje){
  const bloque=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.45 &&
    b.type==='public' && !b.modelled && !b.modelo && !b.holes && !b.passages)
  const nave=bloque(-214.73,1023.255),torre=bloque(-234.87,1052.53)
  if(city.survey){
    if(!nave?.plinth || !torre?.minHeight)return false
    const altos=sobreZocalo(city,nave)
    if(altos.length!==1 || altos[0]!==torre)return false
    // Las dos plantas nuevas se apoyan directamente en la explanada.
    // Deshacer la relación anterior antes de mover el centro de la nave.
    delete nave.plinth
    delete torre.datum
  }
  function ajustar(b,perfil,height,levels){
    const points=perfil.map(([u,v])=>offset(eje,u,v,eje[2])),box=bounds(points)
    if(city.survey){
      city.blocks.remove(b,b,4)
      Object.assign(b,box,{points,height,minHeight:0,levels})
      city.blocks.insert(b,box,4)
    }else{
      city.addBuilding({points,type:'public',height,levels},box)
      b=city.buildings.at(-1)
    }
    b.modelled=true
  }
  ajustar(nave,[[-69.43,3.51],[-10.2,3.51],[-10.2,-3.51],[-69.43,-3.51]],10.71,3)
  ajustar(torre,[[-10.2,3.765],[-7.76,3.765],[-7.76,2.395],[-3.58,2.395],[-3.58,2.71],
    [0,2.71],[0,-2.71],[-3.58,-2.71],[-3.58,-2.395],[-7.76,-2.395],[-7.76,-3.765],[-10.2,-3.765]],51.62,16)
  return true
}

function ventanas(m,x,y,z,w,n,detalle){
  if(!detalle){
    paño(m,x,y,z+.016,w,1.63,hierro)
    return
  }
  const paso=w/n
  for(let i=0;i<n;i++){
    const u=x-w/2+(i+.5)*paso
    if(i%5===3)paño(m,u,y,z+.037,paso-.067,1.57,rojo,M.shutter)
    else{
      paño(m,u,y,z+.036,paso-.058,1.53,i%4?cristal:0x647583,M.window)
      if(i%3===0)paño(m,u,y+.42,z+.053,paso-.06,.049,rojo,M.metal)
    }
  }
  for(const s of [-1,1])m.box(x,y+.811*s,z+.042,w+.08,.068,.108,rojo,M.metal)
}

function bandas(m,detalle){
  for(const y of [4.78,8]){
    if(y<6)ventanas(m,-73.405,y,3.14,6.68,6,detalle)
    const l=y<6?-69.35:-68.68,r=y<6?-38.52:-41.49
    ventanas(m,(l+r)/2,y,3.51,r-l,y<6?30:26,detalle)
    if(y>6)ventanas(m,-23.14,y,3.51,19.73,19,detalle)
    // Cuatro huecos separados en la fachada que mira al Cable.
    m.at(pose(0,0,-3.51,Math.PI),()=>{
      for(const x of [16.82,30.73,44.64,58.55])ventanas(m,x,y,0,10.07,10,detalle)
    })
  }
}

function volumen({m,volume}){
  torreSalvamento(m)
  m.box(-39.815,5.22,0,59.23,10.98,7.02,arena,M.plaster,false)
  paño(m,-54.06,5.2,3.518,30.74,10.96,salmon)
  for(const [l,r,d,h] of [[-82.4,-78.16,2.71,4.05],[-78.16,-69.43,3.14,7.45]])
    volume([[l,d],[r,d],[r,-d],[l,-d]],-.22,h,salmon,M.plaster)
  volume([portada(0,0),portada(fin,0),[-8.9,3.36],[-38.45,3.36]],-.21,7.46,arena,M.plaster)
  bandas(m,false)
  m.box(-39.815,10.72,0,58.97,.057,6.75,0xb96e52,M.tile)
  m.box(-44.1,11.21,-.05,3.87,1.07,2.58,aluminio,M.metal)
  m.box(-56.86,1.22,3.54,5.26,2.74,.092,rojo,M.shutter)
  m.box(-43.18,1.26,3.54,3.15,2.84,.093,hierro,M.metal)
}

// Al venir desde la Autoridad Portuaria se ven las cubiertas
// escalonadas y las ventanas estrechas que doblan hacia la escollera.
function testero(m){
  const vano=(x,y)=>{
    paño(m,x,y,.026,.754,1.71,rojo,M.metal)
    paño(m,x,y,.048,.604,1.575,cristal,M.window)
    m.box(x,y-.861,.075,.832,.079,.153,piedra,M.ashlar)
  }
  for(const [x,z,y] of [[-69.43,1.97,8.877],[-78.16,-1.62,5.63]])
    m.at(pose(x,0,0,Math.PI/2),()=>vano(z,y))
  for(const [x,z] of [[-66.91,-3.51],[-75.36,-3.14]])
    m.at(pose(x,0,z,Math.PI),()=>vano(0,4.78))
  for(const [x,y,w,d] of [[-80.28,4.05,4.27,5.49],[-73.795,7.45,8.77,6.37]]){
    m.box(x,y,0,w,.123,d,salmon,M.plaster)
    m.box(x,y+.07,0,w-.48,.031,d-.46,0xb96e52,M.tile)
  }
  m.at(pose(-82.4,0,0,Math.PI/2),()=>{
    paño(m,0,1.446,.035,4.57,3.015,rojo,M.shutter)
    for(const x of [-2.276,0,2.276])m.box(x,1.388,.073,.092,3.135,.121,hierro,M.metal)
    for(const x of [-.132,.132])m.box(x,1.17,.136,.049,.356,.078,aluminio,M.metal)
    m.box(0,3.011,.086,4.73,.14,.208,hierro,M.metal)
    m.box(0,3.391,.12,.799,.148,.176,0xffedcd,M.lamp)
  })
}

function ala({m}){
  bandas(m,true)
  testero(m)
  for(const x of [-76.39,-64.54,-48.15,-46.61])
    m.tube([x,1.97,3.1],[x,1.97,x< -70?3.183:3.553],.257,.257,hierro,M.metal,12)
  for(let i=0;i<16;i++)m.box(-44.657+.197*i,1.274,3.607,.066,2.78,.108,rojo,M.metal)
  for(const x of [-63.15,-51.51,-25.1,-13.7]){
    m.post(x,10.74,1.96,.593,.382,0x44484a,M.metal,8,.27)
    m.post(x,11.32,1.96,.089,.415,aluminio,M.metal,8)
  }
  m.box(-46.734,10.935,1.143,33.765,.342,.574,aluminio,M.metal)
  for(const x of [-67.91,-14.67])m.post(x,10.69,0,6.71,.053,aluminio,M.metal,6,.026)
  baranda(m,[-15.72,10.72,3.429],[-10.29,10.72,3.429])
  baranda(m,[-14.89,7.47,4.61],[-7.93,7.47,4.07])
}

// El desembarco continúa hasta la torre. Una misma medida gobierna el
// perfil pisable, la contrahuella y el pasamanos de la escalera exterior.
function escalera({m,city,p,a,y,rect}){
  const medio=(rellano+fin)/2,centro=(arranque+rellano)/2,inclinacion=a+giro
  const altura=i=>acera+i*(piso-acera)/n
  city.addStep(...p(...portada(centro,ancho/2)),n*huella+.002,ancho,inclinacion,y,
    u=>altura(clamp(1+Math.floor((u+centro-arranque)/huella),0,n)))
  city.addStep(...p(...portada(medio,ancho/2)),fin-rellano,ancho,inclinacion,y+piso)
  for(let i=0;i<n;i++){
    const x=arranque+(i+.5)*huella,h=altura(i+1)
    m.box(x,h/2-.08,ancho/2,huella,h+.16,ancho,piedra,M.ashlar,false)
    m.box(x-huella/2+.033,h-.027,ancho/2,.081,.054,ancho+.017,0xafa491,M.marble)
  }
  m.box(medio,piso/2-.1,ancho/2,fin-rellano,piso+.18,ancho,arena,M.plaster,false)
  m.box(medio,piso-.077,ancho/2,fin-rellano,.154,ancho+.069,piedra,M.tile)
  for(const z of [.074,ancho])baranda(m,[arranque,acera+.083,z],[rellano,piso,z])
  baranda(m,[rellano,piso,ancho],[fin,piso,ancho])
  baranda(m,[fin,piso,0],[fin,piso,ancho])
  rect(...portada((arranque+fin)/2,ancho),fin-arranque,.144,piso+1.06,giro)
  rect(...portada(fin,ancho/2),.144,ancho,piso+1.06,giro)
  for(const x of [12.49,18.75,24.38]){
    paño(m,x,1.197,ancho+.024,1.32,2.38,rojo,M.shutter)
    m.box(x,2.396,ancho+.061,1.385,.106,.133,hierro,M.metal)
  }
}

function acceso(site){
  const {m,city,p,a,y,prop,rng}=site
  // La acera avanza en cuña respecto a la nave. Al pie del primer
  // peldaño se pisa ya la baldosa, también al venir desde la calzada.
  const [x,z]=portada(15,1.36)
  bolardos(site,portada(arranque,ancho/2),giro)
  m.at(pose(fachada[0],0,fachada[1],giro),()=>{
    m.floor(15,acera,1.36,30.82,3.01,0xc2836b,M.tile,[0,0,13,1.3])
    city.addStep(...p(x,z),30.82,3.01,a+giro,y+acera)
    escalera(site)
    m.box(11.25,4.52,.033,4.32,2.61,.122,cristal,M.window)
    for(let i=0;i<=4;i++)m.box(9.09+1.08*i,4.534,.123,.088,2.638,.091,rojo,M.metal)
    for(const u of [11.11,11.39])m.box(u,4.324,.23,.041,.526,.1,aluminio,M.metal)
    for(const h of [piso+.05,5.39,5.815])m.box(11.25,h,.127,4.394,.082,.097,rojo,M.metal)
    for(const u of [5.55,7.77])m.tube([u,6.51,-.03],[u,6.51,.072],.289,.289,hierro,M.metal,12)
    for(const u of [3.47,5.68,7.89])m.post(u,7.44,-.459,4.71,.045,aluminio,M.metal,7,.035)
    m.at(pose(3.47,12.077,-.459,Math.PI),()=>flag(m,0,0,0,2.06,1.348,[0xc4212c,0xffc42f,0xc4212c],{stripe:.25}))
    letters(m,'MARINA MERCANTE',[2.59,4.879,.036],[1,0],3.626,.392,hierro)
    letters(m,'CAPITANÍA MARÍTIMA',[2.59,4.279,.036],[1,0],4.395,.491,0x423633)
    for(const u of [8.44,11.25,14.06,17.92,21.78,25.64,29.24]){
      m.tube([u,6.032,0],[u,6.032,.137],.138,.138,0x403734,M.metal,9)
      m.tube([u,6.032,.134],[u,6.032,.161],.104,.104,0xffecc8,M.lamp,9)
    }
    city.fixture(p(...portada(11.25,.84)),y+5.88,.386)
    for(const [u,v] of [[.84,.77],[15.217,2.458],[21.553,2.458],[27.888,2.458]]){
      m.post(u,acera,v,.531,.267,piedra,M.plaster,8,.417)
      m.post(u,.547,v,.021,.371,0x674534,M.dirt,8)
      m.post(u,.551,v,1.178,.074,0x805642,M.bark,7)
      agave(m,u,1.713,v,.747,rng,true)
      prop(...portada(u,v),.421,2.432)
    }
  })
}

export function* capitania(world){
  const eje=ejeCapitania(world.city)
  if(!plantas(world.city,eje))return
  const zona=forecourt(world,eje,volumen,84,2116)
  yield
  forecourt(world,eje,({m})=>detalleTorre(m),15,793)
  yield
  forecourt(world,eje,ala,82,428)
  yield
  forecourt(world,eje,acceso,41,341)
  return zona
}
