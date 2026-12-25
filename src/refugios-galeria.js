import { M, UP, tint } from './mesh.js'
import { clamp, pose, random } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pabellones } from './refugios-pasarela.js'
import { camara } from './refugios-salas.js'

// Una sección visitable del eje del Paseo. La boca de cada ramal abre
// tanto el banco de piedra como el muro y el plano de colisiones.
const ancho=1.752,exterior=5.812,arranque=1.976,flecha=1.046
const ramas=[
  [192,1,'plano'],[132,-1,'despensa'],[72,1,'galeria'],
  [0,-1,'langle'],[-66,1,'enfermeria'],[-144,-1,'quirofano'],[-192,1,'plano']
]
const hormigon=0xb3a38b,cal=0xefe1c5,roca=0x978672,hierro=0x3e322b
const inclinada=.368,descanso=1.6,peldaño=.18,inicio=228,medio=inicio+25*inclinada
const zPeldaño=i=>inicio+i*inclinada+(i>=25?descanso:0)

function cota(x,z){
  const v=Math.abs(z)
  if(v<=inicio)return 0
  if(v>=248)return 9
  const proyeccion=v-inicio-clamp(v-medio,0,descanso)
  return peldaño*clamp(Math.ceil(proyeccion/inclinada-1e-8),0,50)
}

function techo(x,z){
  if(Math.abs(z)>=248)return z>0?13.18:12.25
  const u=Math.abs(x)
  if(u>ancho)return 2.934
  return cota(x,z)+arranque+flecha*Math.sqrt(1-(u/ancho)**2)
}

function boveda(m,s,t,y,h,tono){
  const n=14
  const arco=(i,v,a)=>{
    const g=i*Math.PI/n
    return [-ancho*Math.cos(g),a+arranque+flecha*Math.sin(g),v]
  }
  for(let i=0;i<n;i++){
    const c=tint(tono,[.967,.951,1,.98,1.02][i%5])
    m.quad(arco(i,t,h),arco(i,s,y),arco(i+1,s,y),arco(i+1,t,h),c,M.plaster,
      [0,i*.083,(t-s)*.361,(i+1)*.083])
  }
}

// Dos cables oscuros sujetos por aisladores y bombillas enjauladas.
function bombilla(m,z,cota){
  const y=cota+arranque+flecha-.057
  m.box(0,y-.06,z,.201,.162,.178,hierro,M.metal)
  m.post(0,y-.303,z,.18,.059,0xffcb71,M.light,7,.068)
  for(const a of [-1,1])for(const b of [-1,1])
    m.box(.086*a,y-.22,z+.081*b,.012,.216,.012,hierro,M.metal)
  m.box(0,y-.324,z,.191,.02,.178,hierro,M.metal)
}

function tubo(m,a,b){
  m.tube(a,b,.038,.038,hierro,M.metal,6,false)
}

function tramo(m,roof,s,t,y,h){
  boveda(roof,s,t,y,h,hormigon)
  for(const lado of [-1,1]){
    const x=ancho*lado
    m.quad([x,y,s],[x,h,t],[x,h+arranque,t],[x,y+arranque,s],
      0xcbb89b,M.plaster,[0,0,(t-s)/3,.687],[-lado,0,0],[.57,.57,1,1])
    const bar=x-.147*lado
    tubo(m,[bar,y+.91,s],[bar,h+.91,t])
    const n=Math.ceil((t-s)/2.01)
    for(let i=0;i<=n;i++){
      const v=s+(t-s)*i/n,alto=y+(h-y)*i/n
      tubo(m,[x,alto+.824,v],[bar,alto+.906,v])
    }
    const cable=lado*.106
    m.tube([cable,y+2.982,s],[cable,h+2.982,t],.014,.014,hierro,M.metal,5,false)
  }
  bombilla(m,(t+s)/2,(y+h)/2)
}

// Dos tiradas de veinticinco huellas, con un rellano a media altura.
// cota() toma las mismas medidas para los pies y la altura de la cámara.
function escalera(m,roof,r,lado){
  const fin=medio+descanso
  for(const [s,t,y,h] of [[inicio,medio,0,4.5],[medio,fin,4.5,4.5],[fin,248,4.5,9]])
    tramo(m,roof,s,t,y,h)
  for(let i=0;i<50;i++){
    const s=zPeldaño(i),t=zPeldaño(i+1),y=peldaño*(i+1)
    m.floor(0,y,(s+t)/2,ancho*2,t-s,0xc0ad96,M.marble,[0,0,1.55,(t-s)/2])
    paño(m,0,y-peldaño/2,s,ancho*2,peldaño,0x806f60,M.plaster)
    m.floor(0,y+.004,s+.036,ancho*2,.056,i%25===0?0xeabc78:roca,M.rubber)
  }
  for(const s of [-1,1])r.block(s*(ancho+exterior)/2,238*lado,exterior-ancho+.25,20)
  for(const s of [-1,1]){
    m.at(pose(s*(ancho-.012),5.947,medio+.8,s*Math.PI/2),()=>{
      paño(m,0,0,0,1.18,.493,0x35463c,M.metal)
      letters(m,'SALIDA',[0,.064,.012],[1,0],.952,.266,0xbdf5c6)
      const dir=-s
      paño(m,0,-.112,.014,.491,.024,0xc5ffd1,M.light)
      m.tri([.32*dir,-.112,.017],[.214*dir,-.184,.017],[.214*dir,-.041,.017],0xc5ffd1,M.light,[0,0,1])
    })
  }
}

// Las bancadas se interrumpen en las cámaras y junto a las escaleras.
function lateral(m,r,lado,s,t,rng){
  const x=lado*ancho,d=t-s,z=(s+t)/2
  r.block(lado*(ancho+exterior)/2,z,exterior-ancho,d)
  const n=Math.ceil(d/4.83)
  for(let i=0;i<n;i++){
    const v=s+i*d/n,w=s+(i+1)*d/n
    m.quad([x,0,v],[x,0,w],[x,arranque,w],[x,arranque,v],tint(hormigon,.893+.147*rng()),
      M.plaster,[0,0,d/n*.284,.613],[-lado,0,0],[.496,.496,1,1])
    if(i)m.box(x,1.035,v,.027,1.872,.017,roca,M.plaster)
  }
  const a=s+.374,b=t-.374
  if(b-a<1.6)return
  const xBanco=x-lado*.214
  r.block(xBanco,z,.437,b-a,.465)
  m.box(xBanco,.205,z,.399,.41,b-a,roca,M.plaster,false)
  const losas=Math.ceil((b-a)/2.88),l=(b-a)/losas
  for(let i=0;i<losas;i++)m.box(xBanco,.43,a+(i+.5)*l,.442,.071,l-.014,tint(cal,.79+rng()*.084),M.marble,false)
}

function central(m,roof,r){
  const rng=random(1937)
  const suelo=0xae9f91
  for(let v=-228;v<228;v+=6){
    m.floor(0,0,v+3,2*ancho,6,suelo,M.plaster,[0,0,1.24,2.4])
    boveda(roof,v,v+6,0,0,tint(hormigon,.89+rng()*.161))
    bombilla(m,v+3,0)
    if(v%24===0){
      const lado=v%48===0?1:-1
      m.at(pose(lado*(ancho-.042),1.365,v+3.782,lado*Math.PI/2),()=>{
        paño(m,0,0,0,.481,.434,0xd4c09a,M.plaster)
        letters(m,String((228-v)/6),[0,0,.011],[1,0],.369,.326,0x7b4335)
      })
    }
  }
  for(const lado of [-1,1]){
    const cable=lado*.106
    m.box(cable,2.98,0,.022,.021,456,hierro,M.metal)
    let s=-228
    for(const [z,sentido,tipo] of ramas.slice().reverse()){
      if(sentido!==lado)continue
      lateral(m,r,lado,s,z-3,rng)
      s=z+3
      camara(m,roof,r,z,lado,tipo,ancho,exterior)
    }
    lateral(m,r,lado,s,228,rng)
  }
}

function plano(g){
  g.fillStyle='#be9a69'
  for(const s of [-1,1]){
    for(let i=0;i<50;i++)g.fillRect(-ancho,s*zPeldaño(i),ancho*2,.084)
  }
  g.fillStyle='#61efb3'
  g.fillRect(-1.85,-259.68,3.7,.82)
  for(const [v,s] of ramas){
    g.fillStyle='#e7c889'
    g.fillRect(s*1.52-.175,v-.175,.35,.35)
  }
}

function dibujar(m,r,roof,tiles,vidrio){
  central(m,roof,r)
  for(const s of [-1,1]){
    const giro=pose(0,0,0,s===1?0:Math.PI)
    m.at(giro,()=>roof.at(giro,()=>escalera(m,roof,r,s)))
  }
  pabellones(m,r,roof,vidrio)
  r.person(2.36,193.185,1.677,3)
  r.person(-2.951,-.814,-1.69,4)
}

export const galeriaRefugios={
  name:'Refugios de la Guerra Civil',label:'Refugios',title:'Galería del Paseo de Almería',
  w:exterior,d:260,h:13.21,glazed:true,stacked:true,level:cota,ceiling:techo,
  entry:[0,257.662,0,.131,9],exit:[0,259.31],exitAt:(u,v)=>v>257?0:v< -257?1:null,
  exitLabels:['Salir a Manuel Pérez García','Salir a General Tamayo'],
  arrivals:{GaleriaRefugios:[.146,215.83,-.02,.051],Despensa:[.265,132,-Math.PI/2,.083],
    Quirofano:[.265,-144,-Math.PI/2,.073]},
  draw:dibujar,drawPlan:plano
}
