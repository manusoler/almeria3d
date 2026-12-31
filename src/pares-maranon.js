import { escaparates } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const ladrillo=0xc48e76,crema=0xe6c6ab,ceniza=0x9d9892,cal=0xf5efe4
const nogal=0x623b32,hierro=0x342f32,vidrio=0x354956,marco=0x494848

// Desde Hermanos Pinzón. Las ventanas doblan la esquina, con los
// cajones grandes de la persiana enrasados en las bandas de ladrillo.
function rojizo({m,w,i,base,top,detalle}){
  const n=Math.max(2,Math.round(w/3.393)),d=w/n,h=(top-base-.319)/7
  paño(m,0,(base+top)/2,.014,w,top-base,ladrillo,M.brick,[0,0,w/3,(top-base)/3])
  for(let k=0;k<n;k++){
    const u=d*(k+.5-n/2)
    if(i===17 && k%4===2)paño(m,u,(top+base)/2,.031,d*.62,top-base,ceniza,M.granito,[0,0,d*.25,(top-base)*.397])
    for(let j=0;j<7;j++){
      const esquina=(i===17 || i===0) && !k || i===17 && k===n-1
      const x=u+(esquina?(k?1:-1)*d*.114:0),y=base+h*(j+.551)
      const ancho=d*(esquina?.776:.514),alto=h*.577
      ventana(m,x,y,.048,ancho,alto,marco,vidrio,detalle,2)
      if(detalle && (j+2*k)%5===0)paño(m,x,y+alto*.183,.127,ancho-.125,alto*.553,0xb7b5af,M.shutter)
    }
  }
  m.box(0,top-.168,.067,w+.071,.34,.184,crema,M.plaster)
}

// En el bloque del 42 las losas continuas de canto blanco avanzan
// hacia la calle. La celosía vertical marca los tramos de escalera.
function aleros({m,w,i,base,top,detalle}){
  const n=Math.max(1,Math.round(w/3.786)),d=w/n,h=(top-base-.29)/8
  paño(m,0,(base+top)/2,.014,w,top-base,0xb5a795,M.granito,[0,0,w/3,(top-base)/3])
  for(let j=0;j<8;j++){
    const y=base+h*j
    m.box(0,y+.142,.267,w+.061,.295,.724,cal,M.plaster)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),estrecha=(k+2*i)%5===2,ancho=d*(estrecha?.427:.713)
      ventana(m,x,y+h*.522,.047,ancho,h*.692,marco,vidrio,detalle,estrecha?1:3)
      if(!detalle)continue
      if(estrecha){
        paño(m,x,y+h*.542,.132,ancho,h*.766,0xd3c5a6,M.rejilla,[0,0,ancho/2,1.3])
      }else{
        m.box(x,y+.996,.369,ancho+.111,.06,.062,hierro,M.metal)
        paño(m,x,y+.635,.371,ancho+.113,.728,0x645b55,M.rail,[0,0,ancho/1.82,.917])
      }
    }
  }
  m.box(0,top-.149,.264,w+.133,.298,.78,cal,M.plaster)
}

function bajos({m,w,y,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)/2,.016,w,top-y,ceniza,M.granito,[0,0,w/2.5,(top-y)/2.5])
  escaparates(m,w,cota,top,filas,semilla,detalle)
  m.box(0,top-.089,.117,w+.051,.174,.32,cal,M.marble)
}

function asador(m,t,w,h,detalle){
  const esquina=t.kind==='door',n=esquina?1:Math.max(3,Math.floor(w/3.058)),d=w/n
  paño(m,0,h*.5-.19,.041,w,h+.391,crema,M.buffBrick,[0,0,w/2.8,h/2.8])
  const dintel=h-.618
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*d,puerta=esquina || j===n-1,an=d*(esquina?.765:.659)
    ventana(m,x,dintel/2,.081,an,dintel,hierro,0x3c3938,detalle,puerta?2:1,puerta)
    if(!detalle)continue
    if(puerta){
      for(const s of [-1,1])m.box(x+s*.092,1.114,.187,.041,.533,.055,crema,M.metal)
    }else{
      for(const s of [-1,1]){
        const u=x+s*an*.186
        paño(m,u,1.213,.162,an*.318,1.436,0x776151,M.grocers,[.361,.01,.632,.242])
        m.box(u,.884,.192,an*.369,.078,.073,cal,M.marble)
      }
    }
  }
  const fondo=esquina?nogal:hierro
  m.box(0,h-.309,.139,w,.627,.247,fondo,M.metal)
  letters(m,esquina?'32':'LA BELLOTA Y EL BUEY',[0,h-.307,.275],[1,0],esquina?.612:Math.min(7.826,w-.721),.441,cal,null,M.backlit)
  if(detalle && !esquina){
    paño(m,w*.5-.316,1.495,.089,.51,.739,nogal)
    paño(m,w*.5-.316,1.495,.103,.444,.678,cal)
    letters(m,'MENÚ',[w*.5-.316,1.69,.122],[1,0],.356,.138,hierro)
    for(let i=0;i<5;i++)paño(m,w*.5-.315,1.547-i*.073,.12,.329,.017,hierro)
  }
  return true
}

function asignar(b,caras,modelo){
  if(!b)return
  const frentes=b.frentesCentro??=[]
  for(const i of caras)frentes[i]=modelo
}

export function paresMaranon(finca){
  asignar(finca(636.8,259.24),[0,17],rojizo)
  asignar(finca(682.33,279.14),[0,1,2,3,6,8,18],aleros)
  const b=finca(636.07,258.2),otro=finca(681.88,277.275)
  asignar(b,[0,1,2,3],bajos)
  asignar(otro,[1,2,3,4,5],bajos)
  const tienda=b?.facades?.get(1)?.[0],local=b?.facades?.get(0)?.[0]
  const clinica=otro?.facades?.get(5)?.[0]
  if(tienda?.title!=='LaMarca' || local?.title!=='De la bellota y el buey')return
  // El restaurante se traspasó. Se conserva el acceso de la esquina
  // como portal del 32 y ambos destinos de partidas anteriores.
  for(const t of [tienda,local])t.anterior={nombre:t.title,p:t.wall}
  Object.assign(tienda,{title:'',kind:'door',number:'32',modelo:asador})
  Object.assign(local,{title:'La Bellota y el Buey',number:'32',modelo:asador,
    nombres:['LaMarca','De la bellota y el buey'],aliases:'Jamones asador restaurante'})
  return {tienda,local,clinica}
}
