import { casaLangle } from './casa-langle.js'
import { escaparates } from './escaparates-centro.js'
import { vueltaPerfumeria } from './gran-avenida.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { ventana } from './ventanas.js'

const crema=0xf5ebd8,piedra=0xcab4a1,vidrio=0x46525b,aluminio=0xc6c2b9
const gris=0x625756,rosa=0xe6a69e,arena=0xeee6db

function aire(m,x,y,z,detalle){
  m.box(x,y,z,.779,.528,.393,aluminio,M.metal)
  if(!detalle)return
  m.tube([x-.104,y,z+.181],[x-.104,y,z+.223],.215,.216,gris,M.metal,9)
  for(let i=0;i<5;i++)m.box(x-.104,y+(i-2)*.066,z+.231,.391,.019,.022,aluminio,M.metal)
  for(const s of [-1,1])m.box(x+s*.272,y-.281,z,.073,.064,.477,gris,M.metal)
}

function franja(m,x,y,z,w,h,detalle,i){
  const paso=w/4
  m.box(x,y+h*.46,z*.5,w,h,z+.081,crema,M.marble)
  m.box(x,y+h*.47,z,w,h*.711,.102,rosa,M.plaster)
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*paso
    ventana(m,u,y+h*.49,z+.059,paso*.718,h*.571,aluminio,vidrio,detalle,2)
    if(detalle && (i+2*j)%5<3){
      const f=h*(.123+.057*((i*7+j)%5))
      paño(m,u,y+h*.766-f/2,z+.149,paso*.669,f,0xebe4da,M.shutter)
    }
  }
  m.box(x,y+h-.108,z+.02,w,.187,.246,crema,M.marble)
}

export function pisosTres({m,w,y,top,plantas,detalle,i}){
  const d=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,rosa)
  if(i===9)for(let k=0;k<plantas;k++)
    franja(m,0,y+k*d,k===plantas-1?.056:1.324,w,d,detalle,k)
  else{
    // La medianera rosa queda vista sobre las dos casas bajas.
    for(let k=0;k<plantas;k++){
      const pie=y+k*d
      m.box(0,pie+.467,.028,w*.714,.301,.073,0xabb7c4,M.plaster)
    }
  }
}

function balconCinco(m,x,w,nivel,top,detalle){
  const h=(top-nivel)/2
  for(let i=0;i<2;i++){
    const y=nivel+i*h
    m.box(x,y+h*.5,.221,w,h,.487,piedra,M.ashlar)
    ventana(m,x,y+h*.486,.482,w-.564,h*.693,aluminio,vidrio,detalle,4)
    for(const s of [-1,1]){
      const u=x+s*(w/2-.496)
      m.box(u,y+h*.5,.592,.915,h,.487,0xa08872,M.ashlar)
      m.box(u,y+h*.51,.845,.408,h*.623,.075,0x9ca8a3,M.tile)
    }
    m.box(x,y+.409,.793,w-.045,.367,.539,0xd5a666,M.marble)
    m.box(x,y+1.203,1.009,w-.082,.069,.083,0x393834,M.metal)
    for(let j=-2;j<=2;j++)m.box(x+j*w*.209,y+.894,1.006,.043,.66,.049,gris,M.metal)
    for(let j=0;j<3;j++)
      m.box(x,y+h-.31-j*.134,.869,w-1.881,.068,.384,crema,M.metal)
  }
}

export function impares({m,b,w,y,top,nivel,filas,cota,detalle,semilla}){
  const l=-w*.5
  paño(m,0,(y+top)/2,0,w,top-y,0xe7b694)
  const tienda=b.facades.get(0)?.at(-1)
  if(tienda?.title==='Yves Rocher'){
    const d=filas[0].l-.052
    vueltaPerfumeria(m,l+d/2,d,cota(l+d/2),nivel,detalle)
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const h=(top-nivel)/2
  for(let i=0;i<2;i++){
    const a=nivel+i*h
    m.box(l+2.037,a+h*.5,.073,4.074,h,.156,arena,M.marble)
    ventana(m,l+2,a+h*.551,.158,2.638,h*.495,aluminio,vidrio,detalle,3)
    franja(m,l+9.664,a,.069,11.197,h,detalle,i)
  }
  balconCinco(m,l+18.056,5.595,nivel,top,detalle)
  casaLangle(m,l+20.854,w/2,nivel,top,detalle)
  if(detalle)placaCalle(m,l+7.437,nivel+.351,'RUEDA LÓPEZ')
}

function piedraClara(m,w,y,h,detalle,n){
  const d=w/n
  m.box(0,y+h/2,.196,w,h,.402,arena,M.marble)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*d
    ventana(m,x,y+h*.527,.423,d*.682,h*.472,aluminio,vidrio,detalle,2)
    if(detalle)paño(m,x,y+h*.679,.502,d*.682,h*.17,0xe7e6df,M.shutter)
  }
}

export function esquinaDrop({m,i,w,y,nivel,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,arena,M.marble)
  const alto=(top-nivel)*.386
  piedraClara(m,w,nivel+alto,top-nivel-alto,detalle,2)
  if(i===2){
    // Cartel de la sastrería en la entreplanta.
    const negro=0x202935,cuello=nivel+alto*.841
    paño(m,0,nivel+alto*.491,.044,w-.413,alto-.178,0x93aaad,M.glass)
    m.tri([-.215,cuello,.066],[1.582,cuello,.066],[.683,nivel+.151,.066],arena)
    for(const s of [-1,1]){
      const x=.683+s*.261,d=.683+s*.938
      m.quad([d,nivel+.123,.08],[.683,nivel+.123,.08],[x,cuello,.08],[d,cuello-.35,.08],negro)
      m.tri([x,cuello,.087],[d,cuello-.409,.087],[.683,nivel+.133,.087],0x384554)
      m.tri([x,cuello-.156,.094],[x,cuello-.506,.094],[.683,cuello-.301,.094],negro)
    }
    if(detalle)letters(m,'DROP',[-.967,nivel+.617,.126],[1,0],.861,.293,negro)
    if(detalle)aire(m,-w*.368,nivel+alto+.847,.598,detalle)
  }else{
    paño(m,0,nivel-2.096,.037,w-.289,4.037,0x918575,M.showcase,[.105,.255,.535,.496])
    m.box(0,nivel-.302,.139,w,.643,.334,gris,M.metal)
    for(const x of [-1,0,1])m.box(x*w*.282,nivel-2.211,.117,.086,3.719,.135,aluminio,M.metal)
    if(detalle)placaCalle(m,1.071,nivel+.797,'REYES CATÓLICOS')
  }
  for(const j of [-1,0,1])m.box(j*w*.328,nivel+alto-.036,.269,.324,.09,.182,crema,M.lamp)
}

export function remateDrop({m,w,base,top,detalle}){
  const h=(top-base)/2
  for(let i=0;i<2;i++)piedraClara(m,w,base+i*h,h,detalle,Math.max(2,Math.round(w/2.472)))
  m.box(0,top-.073,.256,w+.084,.161,.634,crema,M.marble)
}
