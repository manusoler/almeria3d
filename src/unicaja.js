import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { abanico, nacar, radio, relojPaseo } from './reloj-paseo.js'
import { terminal } from './tiendas.js'
import { vistaBarrio } from './vistas-barrio.js'

const piedra=0xf5dfb6,claro=0xffeac8,vidrio=0x326986,marco=0x22343a,plata=0xc6ceca
const verde=0x075542,oscuro=0x183f40,lima=0x76ce52,rojo=0xbe4631
const testero=6.748,desdeCornisa=5.684

// Dos grandes huecos al Paseo y un solo frente de vidrio en General
// Tamayo. Los montantes interiores se leen a través de los vuelos.
function pantallas(m,x,w,y,top,detalle){
  const h=(top-y)/8
  const n=Math.round(w/1.244)
  for(let j=0;j<8;j++){
    const b=y+j*h
    paño(m,x,b+h*.5,.042,w,h,j===0?0x508291:vidrio,M.window)
    m.box(x,b+h-.209,.26,w,.431,.564,claro,M.marble)
    m.box(x,b+h-.481,.172,w,.124,.324,0xbba284,M.marble)
    for(const z of [.23,.732])paño(m,x,b+h*z,.085,w,.086,marco,M.metal)
    if(detalle)for(let k=1;k<n;k++){
      const u=x+w*(k/n-.5)
      paño(m,u,b+h*.45,.072,.036,h*.893,marco,M.metal)
      if((j*71+k*17)%47===2)paño(m,u-w/(2*n),b+h*.581,.08,w/n-.044,h*.251,0x768892,M.shutter)
    }
  }
  // Pantalla de la azotea sobre pies cortos, con el perfil superior rojo.
  m.box(x,top+.791,.246,w,.49,.447,marco,M.metal)
  paño(m,x,top+.816,.482,w,.363,0x98beba,M.window)
  m.box(x,top+1.112,.276,w+.16,.137,.58,rojo,M.metal)
  for(let k=0;k<=n;k++){
    const u=x+(w-.236)*(k/n-.5)
    m.tube([u,top,.199],[u,top+.576,.291],.107,.11,marco,M.metal,6)
    if(detalle)m.box(u,top+.812,.477,.047,.449,.057,marco,M.metal)
  }
}

function oficinas({m,w,i,y,top,detalle}){
  const h=top-y,paseo=i===0
  const piedraVertical=(x,d)=>{
    m.box(x,(top+y)/2,.248,d,h,.613,piedra,M.marble)
    m.box(x,(top+y)/2,.574,.108,h,.122,0xd7c9a7,M.marble)
  }
  paño(m,0,y+.5*h,0,w,h,piedra,M.plaster)
  if(paseo){
    const d=w/2-.667
    for(const s of [-1,1])pantallas(m,s*w/4,d,y,top,detalle)
    piedraVertical(0,.692)
    piedraVertical(w/2-.18,.411)
    m.box(-w/2+.011,y+h/2,.132,.649,h,.499,piedra,M.plaster)
    return
  }
  const x=(w-testero)/2
  pantallas(m,-testero/2,w-testero-.768,y,top,detalle)
  piedraVertical(-w/2+.146,.439)
  piedraVertical(x-testero/2,.635)
  m.box(x,y+.5*h,.041,testero+.338,h,.177,piedra,M.plaster)
  if(detalle){
    for(const s of [-1,1])m.box(x+s*testero*.498,y+.5*h,.117,.048,h,.066,claro,M.marble)
    for(let i=1;i<6;i++)paño(m,x,y+i*h/6,.134,testero,.023,0xdcc69f)
  }
  relojPaseo(m,x,y,h-desdeCornisa,detalle)
}

function poster(m,x,y,d,w,tono){
  paño(m,x,y,d,w,1.421,0xf5fbf4,M.plaster)
  paño(m,x,y-.551,d+.012,w,.32,tono,M.metal)
  // Gráfica de las cartelas en el vidrio, con la Alcazaba sobre el mar.
  paño(m,x,y+.023,d+.013,w*.839,.693,0xaedce5)
  const u=w*.831
  for(let i=0;i<5;i++){
    const h=i===1||i===4?.271:.189
    paño(m,x+u*(i-2)/5,y+h/2-.121-i*.037,d+.02,u/5,h,i%2?0xa26b44:0xe69d55)
  }
  m.ellipsoid(x+w*.206,y+.204,d+.028,.098,.098,.018,0xffdb71,M.plaster,8,4)
  paño(m,x,y-.249,d+.031,w*.842,.156,0x457c92)
  letters(m,'ALMERÍA',[x,y+.507,d+.026],[1,0],w*.724,.201,tono)
  letters(m,'UNICAJA',[x,y-.55,d+.028],[1,0],w*.735,.143,nacar)
}

function entrada(m,t,w,h,detalle){
  const alto=Math.min(h-.732,3.187),paso=2.526
  paño(m,0,alto*.5,.17,paso+.294,alto+.222,oscuro,M.metal)
  for(const s of [-1,1]){
    paño(m,s*paso*.25,alto*.5,.195,paso*.5-.06,alto,0x31464b,M.glass)
    paño(m,s*paso*.25,1.38,.231,paso*.5-.083,.081,plata,M.metal)
    if(detalle){
      m.box(s*.228,1.168,.242,.043,.66,.067,plata,M.chrome)
      poster(m,s*(paso*.5+.889),1.316,.206,.93,s>0?verde:0x628d81)
    }
  }
  m.box(0,alto-.397,.181,paso,.091,.096,oscuro,M.metal)
  return true
}

function rotulo(m,x,y){
  abanico(m,x-1.073,y,.412,.559,lima)
  letters(m,'UNICAJA',[x+.316,y,.414],[1,0],1.713,.423,nacar,null,M.backlit)
}

function bajos({m,i,w,top,cota,y,detalle}){
  const tamayo=i===6,paseo=i===8
  const n=Math.max(3,Math.round(w/1.356)),d=w/n,cartel=top-.443
  paño(m,0,(y+top)/2,0,w,top-y,oscuro,M.metal)
  paño(m,0,(y+top)/2,.058,w,top-y,0x23505a,M.window)
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w*.5,b=cota(x)
    m.box(x-d/2,(y+top)/2,.083,.061,top-y,.132,oscuro,M.metal)
    if(paseo && k<5)continue
    if(!tamayo && !paseo){
      if(detalle && k>0)poster(m,x,b+1.372,.163,.871,k%2?verde:0x548699)
      continue
    }
    paño(m,x,(b+y)*.5+.509,.093,d-.057,b-y+1.018,0xa7aaa0,M.marble)
    paño(m,x,b+1.334,.096,d-.055,.631,verde,M.metal)
    if(!detalle || k%4)continue
    m.box(x,b+1.79,.139,d,.036,.051,plata,M.metal)
  }
  if(paseo && detalle)m.at(pose(9.706,cota(9.706),.09),()=>terminal(m,0))
  if(tamayo){
    m.box(0,top-.099,.123,w,.194,.314,rojo,M.metal)
    letters(m,'FUNDACIÓN UNICAJA',[w/2-7.311,cartel-.052,.175],[1,0],4.673,.471,nacar)
    return
  }
  const dCartel=paseo?7.147:5.231
  const x=(w-dCartel)/2*(paseo?-1:1)
  m.box(x,cartel,.137,dCartel+.314,.895,.519,verde,M.metal)
  m.box(x,top-.893,.178,dCartel+.315,.077,.467,rojo,M.metal)
  rotulo(m,x,cartel)
  if(!paseo){
    m.box(-w/2+.878,(top+y)/2,.116,1.729,top-y,.124,verde,M.metal)
    abanico(m,-w/2+.874,cartel-1.073,.203,.762,lima)
    letters(m,'UNICAJA',[-w/2+.874,cartel-1.788,.21],[1,0],1.112,.279,nacar)
  }
}

export function unicaja(world){
  const {city}=world,finca=fincasCentro(city)
  const banco=finca(107.63,359.63),t=finca(107.58,358.66)
  if(!banco?.plinth || !t?.datum || t.datum[0]!==banco.cx || t.datum[1]!==banco.cz ||
    contorno(banco).length!==9 || contorno(t).length!==6 || banco.facades?.size)return
  const f=frente(contorno(t),5)
  if(Math.abs(f.w-31.978)>.15)return
  const oficina=alta(city,banco,8,.192,6.972,'bank','Unicaja Banco','69',entrada,'Paseo de Almería')
  if(!oficina)return
  oficina.aliases=['Monte de Piedad','Caja de Ahorros de Almería','Fundación Unicaja']
  banco.height=t.minHeight=6.067
  t.levels=8
  banco.frentesCentro=[]
  for(const i of [6,7,8])banco.frentesCentro[i]=bajos
  t.frentesCentro=[]
  t.frentesCentro[0]=t.frentesCentro[5]=oficinas
  const p=(u,v)=>offset([f.x,f.z],(f.w-testero)/2+u,v,f.yaw)
  const [x,z]=p(0,0),y=city.land.base(...t.datum)
  world.clock(x,y+t.height-desdeCornisa,z,.328,f.yaw,radio,nacar)
  for(const u of [-1.978,0,1.978])city.fixture(p(u,.534),y+banco.height+.622,.265)
  vistaBarrio(city,'Centro',{key:'RelojPaseo',description:'Reloj de Unicaja · General Tamayo',
    aliases:['Paseo de Almería 69','Caja de Ahorros','Monte de Piedad'],
    access:[73.498,335.315],face:[x,z],hour:16.184,pitch:-.508})
}
