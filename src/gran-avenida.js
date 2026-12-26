import { exhibidor, exposicion, vitrina } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { terminal } from './tiendas.js'
import { cristalera } from './ventanas.js'

const cal=0xfff6e1,negro=0x201e20,oro=0xe6bf7d,gris=0x574e48,rojo=0xba3436
const acero=0xbcb8b4,verde=0x355237,naranja=0xe46c20

export function brao(m,t,w,h,detalle){
  const alto=h-.753
  exposicion(m,0,w-.082,alto,1,detalle)
  vitrina(m,0,0,w,alto,detalle)
  m.box(0,h-.362,.169,w,.792,.426,0x423336,M.iroko)
  letters(m,'BRAO',[0,h-.475,.394],[1,0],w-.39,.543,oro,null,M.backlit)
  letters(m,'COMPLEMENTOS',[0,h-.182,.395],[1,0],w-.59,.183,cal)
  return true
}

// El hueco se calcula en la dirección de cada muro. En Reyes Católicos
// la fachada es oblicua y el dintel queda más ancho que el pasillo.
export function fondoConPuerta({m,w,y,top,filas},color,mat=M.plaster){
  const paso=filas?.find(t=>t.huecoGaleria)?.huecoGaleria
  const pared=(l,r,bajo)=>paño(m,(l+r-w)/2,(bajo+top)/2,0,r-l,top-bajo,color,mat,
    [l/3,0,r/3,(top-bajo)/3])
  if(!paso)return pared(0,w,y)
  pared(0,paso.l,y)
  pared(paso.r,w,y)
  pared(paso.l,paso.r,paso.techo)
}

export function portadaGalerias(m,t,w,h,detalle){
  const hueco=t.huecoGaleria
  if(!hueco)return false
  const dintel=hueco.alto-.066,pie=h-dintel,este=t.number==='26'
  m.box(0,h-pie/2,.196,w,pie+.082,.419,0x5c4d43,M.iroko)
  if(detalle)for(let i=-12;i<=12;i++)m.box(i*(w/27),h-pie*.5,.427,.033,pie-.071,.055,oro,M.metal)
  m.box(0,dintel+.028,.266,w-.37,.046,.331,cal,M.lamp)
  const ancho=este?w-.105:2.712
  m.box(0,dintel+pie*.53,.467,ancho,.421,.115,negro,M.metal)
  letters(m,este?'GRAN AVENIDA':'A REYES CATÓLICOS',[0,dintel+pie*.53,.538],[1,0],ancho-.215,.33,cal,null,M.backlit)
  for(const s of [-1,1]){
    const lado=(w-hueco.r+hueco.l)/2,x=s*(w-lado)/2
    m.box(x,dintel/2-.184,.113,lado,dintel+.411,.231,gris,M.metal)
    m.box(x+s*lado*.437,dintel/2,.16,.073,dintel,.238,oro,M.metal)
    if(s<0)letters(m,t.number,[x,2.214,.239],[1,0],lado-.079,.289,cal)
    if(detalle)for(let i=0;i<5;i++)paño(m,x,1.192+i*.17,.241,lado*.73,.15,i%3?cal:oro)
  }
  return true
}

export function dewe(m,t,w,h,detalle){
  const d=w*.314,x=(w-d)/2
  paño(m,0,h*.5-.17,.04,w,h+.379,negro,M.metal)
  paño(m,-d*.5,(h-.469)*.5,.062,w-d-.084,h-.494,0x928678,M.showcase,[.119,.003,.472,.241])
  for(const [radio,color,z] of [[.601,cal,.084],[.548,rojo,.113],[.48,negro,.128]])
    m.tube([x,h*.621,z],[x,h*.621,z+.051],radio,radio,color,M.metal,detalle?18:10)
  letters(m,'W',[x,h*.626,.186],[1,0],.712,.748,cal,null,M.backlit)
  letters(m,'DEWE',[x,h*.385,.175],[1,0],d-.067,.412,cal,null,M.backlit)
  if(detalle){
    for(const s of [-1,1])m.box(-d*.5+s*.071,1.165,.156,.044,.688,.159,acero,M.chrome)
    for(const j of [0,1,2,3])paño(m,-d*.5,.026+j*.803,.099,w-d,.055,negro)
    m.box(-d*.5,h-.539,.226,w-d,.058,.176,cal,M.lamp)
  }
  return true
}

export function bankinter(m,t,w,h,detalle){
  const l=-w*.5
  paño(m,0,h*.5-.229,.043,w,h+.495,naranja,M.metal)
  m.box(0,h-.472,.151,w,.941,.321,naranja,M.metal)
  letters(m,'bankinter',[0,h-.478,.323],[1,0],w*.582,.581,cal,null,M.backlit)
  const alto=h-1.059
  cristalera(m,l+1.482,0,2.411,alto,naranja,0x5c4c47,detalle)
  const d=w-4.523
  paño(m,-.781,alto*.5,.079,d,alto,0x413731,M.window)
  if(detalle){
    for(let i=0;i<3;i++){
      const x=-.781+d*(i-1)/3
      paño(m,x,alto*.537,.106,d*.271,1.318,cal)
      paño(m,x,alto*.662,.129,d*.237,.4,i%2?0xd4dedb:naranja)
      for(let j=0;j<4;j++)paño(m,x,alto*.392+j*.066,.132,d*.167,.021,gris)
    }
    terminal(m,l+w-.83)
  }
  m.box(w*.49,h-.591,.592,.142,1.267,1.229,naranja,M.metal)
  for(const s of [-1,1])letters(m,'BANKINTER',[w*.49+s*.078,h-.58,.66],[0,-s],.992,.204,cal,null,M.backlit)
  return true
}

export function vueltaPerfumeria(m,x,w,y,top,detalle){
  const h=top-y-1.026
  paño(m,x,(top+y)/2-.255,.019,w,top-y+.514,0x765034,M.iroko)
  paño(m,x,y+h*.5,.054,w-.332,h,0xe6d9cd,M.services,[.08,.503,.832,.748])
  vitrina(m,x,y,w-.329,h,detalle)
  m.box(x,top-.513,.166,w,1.022,.429,verde,M.metal)
  letters(m,'YVES ROCHER',[x,top-.543,.395],[1,0],w-.633,.557,cal,null,M.backlit)
  if(detalle)for(const s of [-1,1]){
    m.box(x+s*(w/2-.117),y+h/2,.172,.181,h,.339,0x765034,M.iroko)
    for(let i=0;i<3;i++){
      const u=x+s*(.393+i*.653)
      m.box(u,y+.632+i*.043,.126,.502,1.265,.168,0xe6c6a9,M.iroko)
      m.box(u,y+1.443+i*.043,.159,.217,.367,.138,i===1?oro:verde,M.glass)
      m.box(u,y+1.681+i*.043,.159,.153,.102,.127,cal,M.metal)
    }
  }
}

export function perfumeria(m,t,w,h,detalle){
  const puerta=1.814,d=(w-puerta)/2,alto=h-1.048
  paño(m,0,h*.5-.193,.02,w,h+.411,0x6a4835,M.iroko)
  cristalera(m,0,0,puerta,alto,gris,0x344439,detalle)
  for(const s of [-1,1]){
    const x=s*(d+puerta)/2
    paño(m,x,alto/2,.056,d-.124,alto,0xe6d9cd,M.services,[.08,.503,.832,.748])
    if(detalle)exhibidor(m,x,d-.326)
    vitrina(m,x,0,d-.046,alto,detalle)
  }
  m.box(0,h-.509,.166,w,1.01,.428,verde,M.metal)
  letters(m,'YVES ROCHER',[0,h-.549,.397],[1,0],w-.937,.585,cal,null,M.backlit)
  if(detalle){
    for(const s of [-1,1]){
      const x=s*(w/2-.143)
      m.box(x,h/2,.253,.227,h,.284,0x765034,M.iroko)
      m.box(x-s*.191,h-.516,.414,.046,.996,.048,oro,M.metal)
    }
    for(let i=-1;i<=1;i++)m.box(i*d,h-1.052,.233,.338,.061,.161,cal,M.lamp)
  }
  return true
}
