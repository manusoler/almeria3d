import { pisosSobre } from './fincas.js'
import { vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xefe9dc,solar=0xc6d0d5,gris=0x7d7e78,hierro=0x292f33
const crema=0xcdac8c,teja=0xb65f42,azul=0x355265

// Desde la plaza se ven seguidas dos galerías de dos alturas. La de
// ladrillo termina en la avenida. La clara dobla hacia Hermanos Pinzón.
function galeria({m,w,y,top,cota,detalle,b,i,nivel,filas}){
  const roja=b.galeriaAbril,azulejo=roja?teja:crema,mat=roja?M.brick:M.granito
  const n=Math.max(1,Math.round(w/(roja?5.208:4.71))),d=w/n,cerco=roja?hierro:cal
  paño(m,0,(y+top)/2,.019,w,top-y,azulejo,mat,[0,0,w/3,(top-y)/3])
  for(let k=0;k<n;k++){
    const u=d*(k+.5-n/2),base=cota(u),an=d-(roja?.707:.341)
    const h=(top-(roja?.94:.688)-base)/2
    if(!filas?.length){
      ventana(m,u,base+h*.465,.072,an,h*1.092,cerco,roja?0x30484c:0x51626b,detalle,4)
      if(detalle && k%2===0){
        m.box(u,base+1.191,.185,.054,.691,.068,cal,M.chrome)
        paño(m,u,base+1.891,.173,.348,.169,cal)
      }
    }
    const dintel=filas?.length?nivel:base+h
    const a=top-dintel-(roja?.925:.689)
    paño(m,u,dintel+a*.5,.082,an,a,roja?0x26373e:solar,M.metal)
    ventana(m,u,dintel+a*.685,.096,an,a*.617,cerco,azul,detalle,5,true)
    if(detalle){
      m.box(u,dintel,.168,an,.136,.172,cerco,M.metal)
      m.box(u+an/2+(d-an)*.253,(base+top)/2,.077,(d-an)*.462,top-base,.136,azulejo,mat)
    }
  }
  m.box(0,top-.125,.176,w+.082,.252,.397,cal,M.marble)
  if(detalle && !roja && i===2){
    m.box(0,top+.192,.044,w,.084,.085,gris,M.metal)
    for(let j=0;j<=n*2;j++)m.box(d*(j-n)/2,top+.112,.044,.073,.433,.075,gris,M.metal)
  }
}

function torre({m,base,top,w,detalle,i,b}){
  const plantas=b.levels,h=(top-base)/plantas,azotea=plantas===1
  const n=Math.max(1,Math.round(w/3.302)),d=w/n
  paño(m,0,(top+base)/2,.021,w,top-base,azotea?crema:0x877b72,M.granito,[0,0,w/4,(top-base)/4])
  for(let j=0;j<plantas;j++){
    const y=base+h*j
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),cierre=i===1
      ventana(m,x,y+h*.581,.066,d*(cierre?.973:.627),h*.641,gris,azul,detalle,cierre?3:2)
      if(detalle && !cierre && (i+k+j)%4===0)
        paño(m,x,y+h*.702,.166,d*.576,h*.347,cal,M.shutter)
    }
    if(!azotea)m.box(0,y+h*.145,.314,w+.047,h*.307,.727,cal,M.plaster)
    if(detalle && !azotea)m.box(0,y+h*.302,.629,w+.096,.072,.149,gris,M.metal)
  }
  m.box(0,top-.118,.372,w+.064,.236,.85,cal,M.plaster)
}

function tienda(m,t,w,h,detalle){
  const s=h-.872,rojo=0xc62d39
  paño(m,0,h*.5-.24,.038,w,h+.488,cal)
  vitrina(m,w*.149,.112,w*.624,s-.113,detalle,hierro,M.workshops,0,.365)
  ventana(m,-w*.335,s/2,.081,w*.255,s,hierro,azul,detalle,2)
  m.box(0,h-.406,.113,w,.857,.237,rojo,M.metal)
  letters(m,'CASH CONVERTERS',[0,h-.41,.252],[1,0],w*.865,.314,cal,null,M.backlit)
  if(detalle)for(const x of [-.357,-.309])
    m.box(w*x,1.121,.243,.054,.636,.07,solar,M.metal)
  return true
}

export function galeriaEstacion(city){
  const ficha=fincasCentro(city),b=ficha(648.3,309.4),ala=ficha(643.3,337.4)
  const cash=ala?.facades?.get(1)?.[0]
  if(cash?.title!=='Cash Converters' || !b || b.part || b.facades?.size || b.plinth)return
  ala.levels=2
  ala.galeriaAbril=true
  const lados=ala.frentesCentro??=[]
  for(const i of [1,2])lados[i]=galeria
  Object.assign(cash,{modelo:tienda,number:'37'})
  // Se conserva la huella de la calle. La torre antes bajaba hasta el
  // borde de la terraza. Sobre la segunda planta deja libre una crujía.
  b.height=6.779
  b.levels=2
  b.frentesCentro=[galeria,galeria,galeria,galeria]
  const alta=pisosSobre(city,b,[[632.824,312.527],[650.057,321.212],[659.061,304.104],
    [649.106,299.018],[648.528,300.021],[641.908,296.003]],5,15.718)
  const atico=pisosSobre(city,alta,[[639.093,315.564],[649.879,321.02],
    [652.212,315.811],[640.79,310.012]],1,3.126)
  alta.frentesCentro=[torre,torre,torre,,torre,torre]
  atico.frentesCentro=[torre,torre,torre,torre]
  return cash
}
