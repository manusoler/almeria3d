import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const antracita=0x494f59,arena=0xecdcc3,miel=0xc19d6b,cal=0xf9f4e9
const vidrio=0x506273,hierro=0x363636,gres=0x714b40

export function maquina(m,x,y){
  m.box(x,y,.213,.793,.518,.396,0xf2eee3,M.metal)
  paño(m,x+.284,y,.421,.098,.342,0x899391,M.metal)
  m.tube([x-.073,y,.412],[x-.073,y,.437],.217,.217,0x626568,M.metal,10)
  for(let i=-1;i<=1;i++)paño(m,x-.073,y+.087*i,.452,.364,.023,cal,M.metal)
  for(const s of [-1,1])m.box(x+.284*s,y-.279,.147,.057,.074,.413,hierro,M.metal)
}

function hueco(m,x,y,w,h,t,detalle){
  ventana(m,x,y,.041,w,h,cal,vidrio,detalle,w>2.31?3:2)
  const alto=(h-.118)*[.99,.78,.26,0,0,.574,0,.962,0][t%9]
  if(alto)paño(m,x,y+(h-alto)/2-.054,.131,w-.13,alto,0xe9e5db,M.shutter)
}

function baranda(m,x,y,z,w,detalle){
  paño(m,x,y+.318,z,w,.662,hierro,M.rail,[0,0,w,.761])
  m.box(x,y+.652,z,w,.058,.078,hierro,M.metal)
  if(detalle)for(const u of [-.49,0,.49])m.box(x+u*w,y+.326,z,.049,.692,.074,hierro,M.metal)
}

// Unos vecinos han cerrado con cristaleras hasta el techo y otros
// conservan el retranqueo y la barandilla sobre el peto de fábrica.
function terraza(m,x,y,w,h,z,color,t,detalle){
  const cerrada=(t%7)<4
  const p=z+.064
  const alto=h-.772
  m.box(x,y+.338,p/2,w,.676,p+.067,color,M.plaster)
  m.box(x,y+h-.059,p/2,w,.12,p+.072,color,M.plaster)
  if(!cerrada){
    paño(m,x,y+h*.581,.036,w,h-.683,0x9b816c,M.plaster)
    baranda(m,x,y+.69,p+.028,w-.061,detalle)
  }
  const d=cerrada?w-.076:w*.693
  if(!cerrada)hueco(m,x,y+.676+alto/2,d,alto,t+2,detalle)
  if(cerrada){
    paño(m,x,y+.676+alto/2,z+.119,d,alto,cal,M.metal)
    paño(m,x,y+.676+alto/2,z+.142,d-.155,alto-.112,vidrio,M.window)
    if(t%5<3){
      const a=(alto-.121)*(t%5===1?.593:.992)
      paño(m,x,y+h-.155-a/2,z+.163,d-.103,a,0xe8e5de,M.shutter)
    }
    if(detalle)for(let k=1;k<4;k++)m.box(x+d*(k*.25-.5),y+.676+alto/2,z+.174,.04,alto,.062,cal,M.metal)
  }
  for(const s of [-1,1])
    m.box(x+s*(w/2-.048),y+h/2,p/2,.095,h,p+.076,color,M.plaster)
}

// Escorpio I. El nuevo revestimiento pasa por detrás de los dos
// cuerpos extremos. Los huecos centrales conservan el cerco blanco.
export function escorpioUno({m,w,nivel,top,plantas,detalle,semilla,i}){
  const h=(top-nivel)/plantas,principal=i===6,d=w*.296
  paño(m,0,(nivel+top)/2,0,w,top-nivel,antracita,M.plaster,[0,0,w*.35,(top-nivel)*.35])
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j,t=semilla+11*j+i
    paño(m,0,y+.031,.014,w,.06,0x383e47,M.metal)
    for(const s of [-1,1]){
      const x=w*s*(principal?.097:.244)
      if(principal)terraza(m,s*(w-d)/2,y,d,h,.842,antracita,t+4*s,detalle)
      hueco(m,x,y+h*.549,principal?1.575:1.482,h*.438,t+3*s,detalle)
      if(detalle && !principal && (t+s)%6===1)maquina(m,x+.379,y+.619)
    }
  }
  m.box(0,top-.187,.075,w,.374,.184,antracita,M.plaster)
}

// Escorpio II se reparte en varias piezas de apenas un metro de fondo.
// Aquí el vuelo ya forma parte del contorno, también hacia Calar Alto.
export function escorpioDos({m,w,nivel,top,plantas,detalle,semilla},balcon=false){
  const h=(top-nivel)/plantas,n=Math.max(1,Math.round(w/3.397)),d=w/n
  paño(m,0,(nivel+top)/2,0,w,top-nivel,arena,M.buffBrick,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    if(!balcon)m.box(0,y+.098,.023,w,.227,.107,miel,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),t=semilla+j*11+k*5
      if(balcon)terraza(m,x,y,d,h,.227,miel,t,detalle)
      else{
        hueco(m,x,y+h*.551,d*.476,h*.437,t,detalle)
        if(detalle && t%4<2)maquina(m,x+(t%4?-.914:.636),y+.621)
      }
    }
  }
  m.box(0,top-.159,.084,w,.318,.198,arena,M.marble)
}
export const balconDos=datos=>escorpioDos(datos,true)

export function esquinaSalitre({m,i,w,nivel,top,plantas,detalle,semilla}){
  const h=(top-nivel)/(plantas-1),avenida=i===1,n=avenida?2:5,d=w/n
  paño(m,0,(nivel+top)/2,0,w,top-nivel,gres,M.brick,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<plantas-1;j++){
    const y=nivel+h*j
    m.box(0,y+.082,.051,w,.164,.174,arena,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),t=semilla+j*7+k*5
      hueco(m,x+(avenida && !k?.586:0),y+h*.558,1.681,h*.465,t,detalle)
      if(detalle && t%3===0)maquina(m,x+.761,y+.657)
    }
    // El balcón dobla la esquina. La jamba blanca continúa en la
    // otra cara, a ras de las dos líneas claras de imposta.
    const s=avenida?-1:1,x=s*(w/2-.572)
    m.box(x,y+.157,.228,1.201,.304,.535,arena,M.marble)
    ventana(m,x,y+h*.459,.059,1.079,h*.78,cal,vidrio,detalle)
    if(j%4===0)paño(m,x,y+h*.471,.169,1.014,h*.714,cal,M.shutter)
    baranda(m,x,y+.307,.511,1.147,detalle)
  }
  m.box(0,top-.118,.088,w,.236,.214,arena,M.marble)
}
