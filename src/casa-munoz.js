import { letters } from './lettering.js'
import { cuarterones, paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const ocre=0xc39b78,rosa=0xac7764,gris=0xa09384,cal=0xf5ebdf

function recercado(m,x,y,w,h,detalle){
  paño(m,x,y+h/2,.037,w,h,rosa,M.plaster)
  m.box(x,y+h-.104,.078,w+.158,.14,.208,rosa,M.marble)
  m.box(x,y+h+.044,.096,w-.049,.108,.218,0xb98a78,M.marble)
  if(!detalle)return
  for(const s of [-1,1]){
    m.box(x+s*w/2,y+h/2,.064,.089,h,.144,0xb48369,M.plaster)
    m.box(x+s*w/2,y+h+.022,.109,.162,.13,.243,rosa,M.marble)
  }
  m.tube([x,y+h-.009,.048],[x,y+h-.009,.227],.193,.193,rosa,M.marble,12)
}

export function bajo57({m,w,nivel,y,cota,detalle}){
  const base=cota(0),d=nivel-base-.772,x=1.744
  paño(m,0,(y+nivel)/2,0,w,nivel-y,ocre,M.plaster)
  paño(m,0,(y+base+.733)/2,.023,w,base+.733-y,gris,M.marble,[0,0,w/2,.492])
  recercado(m,x,base+.717,1.569,d-.717,detalle)
  paño(m,x,base+(d+.429)/2,.059,1.181,d-1.026,0x6a483d,M.iroko)
  reja(m,x,base+(d+.338)/2,.159,1.243,d-.914,0x392c28)
  if(detalle){
    for(let i=0;i<4;i++)paño(m,x,base+1.141+i*.579,.174,1.331,.039,0x382a23,M.metal)
    for(const a of [-3.187,.526]){
      m.box(a,base+1.493,.134,.258,.499,.251,0xd4cabb,M.metal)
      paño(m,a,base+1.579,.273,.163,.126,0x4a403a,M.glass)
    }
    for(let i=0;i<3;i++)m.box(0,nivel-.519+i*.055,.212,w,.029,.036,0x4a3c35,M.rubber)
  }
}

export function puerta57(m,t,w,h,detalle){
  const d=h-.705
  recercado(m,0,.097,w,d-.097,detalle)
  cuarterones(m,0,.131,.078,w-.517,d-.406,0x774537,detalle)
  m.box(0,.098,.146,w-.353,.147,.311,0xcac0b4,M.marble)
  paño(m,w*.5+.296,2.127,.059,.287,.229,0x4b4239,M.marble)
  letters(m,t.number,[w*.5+.296,2.127,.077],[1,0],.254,.202,cal)
  return true
}

export function galeria57({m,i,w,nivel,top,detalle}){
  const h=top-nivel,izquierda=i===3
  paño(m,0,nivel+h/2,0,w,h,cal,M.plaster)
  m.box(0,nivel+.132,.079,w,.238,.179,0xe7d0bc,M.marble)
  ventana(m,0,nivel+h*(izquierda?.548:.513),.037,w-.204,h*(izquierda?.73:.45),
    izquierda?0xa9a5a3:cal,0x41525b,detalle,4,izquierda)
  if(izquierda){
    paño(m,0,nivel+.841,.192,w-.165,.632,0x444342,M.rail,[0,0,2.381,.584])
    m.box(0,nivel+1.155,.162,w-.064,.083,.162,gris,M.metal)
  }else if(detalle){
    for(let k=-1;k<=1;k++)paño(m,k*.587,nivel+h*.512,.133,.505,1.198,0x939b95,M.shutter)
  }
}
