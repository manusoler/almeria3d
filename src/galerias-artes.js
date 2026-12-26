import { maquina } from './alzados-escorpio.js'
import { balconTerracota, hoja } from './balcones-villaespesa.js'
import { paño, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const azul=0x354956,marco=0x3c4144,vidrio=0x465964,cal=0xf5ebd9,arena=0xead8b9
const rosa=0xdfa98e,yeso=0xce947b

// En los portales 2 y 3 las terrazas tienen peto de chapa oscuro.
// En la esquina con Hermanos Machado la galería dobla hacia la calle.
function galeria(m,x,y,w,h,detalle,orden,giro=0){
  const fondo=1.219,z=fondo-.061,abierto=!giro && orden%7===1
  const ancho=w+(giro?fondo:0),centro=x+giro*fondo*.5
  m.box(centro,y+.067,fondo/2,ancho,.136,fondo+.084,arena,M.plaster)
  m.box(centro,y+.524,fondo,ancho,1.049,.127,azul,M.metal)
  m.box(centro,y+1.079,fondo,ancho+.034,.059,.141,marco,M.metal)
  m.box(centro,y+h-.056,fondo/2,ancho,.127,fondo+.059,cal,M.plaster)
  for(const s of [-1,1]){
    if(s===giro)continue
    const u=x+s*(w/2-.043)
    m.box(u,y+.545,fondo/2,.109,1.088,fondo,azul,M.metal)
    if(!abierto){
      m.box(u,y+(h+1.06)/2,fondo/2,.078,h-1.157,fondo-.045,cal,M.metal)
      m.box(u,y+(h+1.06)/2,fondo/2,.089,h-1.296,fondo-.183,vidrio,M.window)
    }
  }
  hoja(m,centro,y+(h+1.033)/2,abierto?.058:z,ancho-.094,h-1.144,detalle,orden)
  if(detalle && !giro){
    for(let i=1;i<4;i++)paño(m,x+w*(i*.25-.5),y+.557,fondo+.069,.019,.949,marco)
    if(orden%3===0)m.box(x,y+h-.159,fondo,w-.183,.163,.156,0x307768,M.cloth)
  }
}

// Los antepechos de la segunda fachada llegan hasta la prolongación
// de la primera. Reservar la esquina a una sola de las dos losas.
function lateral(m,w,low,h,n,detalle,norte){
  const color=norte?rosa:cal
  if(!norte){
    const alto=n*h
    paño(m,0,low+alto*.5,.041,3.825,alto,marco)
    paño(m,0,low+alto*.5,.059,3.618,alto-.221,0x2d3539,M.shutter,[0,0,2.1,alto*.658])
    if(detalle)for(let k=0;k<4;k++)paño(m,.863*(k-1.5),low+alto-.972,.081,.773,1.584,vidrio,M.window)
  }
  for(const s of [-1,1]){
    m.box(4.843*s,low+h*n/2,.051,.157,h*n,.177,color,M.plaster)
    for(let j=0;j<n;j++){
      const y=low+j*h,orden=j*5+s+3
      hoja(m,s*3.377,y+h*.558,.029,1.546,1.407,detalle,orden)
      if(norte){
        hoja(m,s*.971,y+h*.558,.029,1.178,1.407,detalle,orden+1)
        balconTerracota(m,s*(w/2-1.72),y,3.44,h,.898,detalle,orden+2)
      }else{
        const fondo=1.219,d=3.507+fondo,x=s*(w/2-d/2+fondo)
        m.box(x,y+.526,fondo,d,1.05,.137,azul,M.metal)
        m.box(x,y+1.079,fondo,d,.062,.157,marco,M.metal)
        m.box(x-s*fondo/2,y+.067,fondo/2,d-fondo,.136,fondo,arena,M.plaster)
        m.box(x-s*fondo/2,y+h-.056,fondo/2,d-fondo,.127,fondo,cal,M.plaster)
        hoja(m,x,y+(h+1.033)/2,fondo-.062,d-.103,h-1.155,detalle,orden)
      }
    }
  }
}

function tramo(m,w,h,y,detalle,k,j,s){
  const norte=k===0,orden=17*k+5*j+3+s
  if(k===1)galeria(m,0,y,5.493,h,detalle,orden)
  for(const t of [-1,1]){
    const c=t*s
    if(norte && c===-1)balconTerracota(m,t*(w/2-1.749),y,3.452,h,.949,detalle,orden+2)
    else if(k===2 && c===1)galeria(m,t*(w/2-1.762),y,3.524,h,detalle,orden+t,t)
    else{
      hoja(m,t*7.495,y+h*.566,.045,1.451,1.383,detalle,orden+2+t)
      hoja(m,t*5.594,y+h*.566,.045,1.188,1.383,detalle,orden+t)
    }
    const a=k===1?3.932:3.708
    hoja(m,t*a,y+h*.566,.042,1.376,1.379,detalle,orden+1-t)
    if(detalle && (orden+t)%7===0)maquina(m,t*a,y+.383)
  }
  if(norte)balconTerracota(m,0,y,2.846,h,.49,detalle,orden+1)
  if(k===2){
    if(j%2===0)galeria(m,0,y,2.872,h,detalle,orden)
    else hoja(m,0,y+h*.561,.044,2.117,1.417,detalle,orden)
  }
}

export function portalesArtes(m,b,city,detalle){
  const h=(b.height-b.minHeight-.173)/b.levels
  return volumen(m,b,city,cal,({i,w,wall,low})=>{
    if(i===1 || i===3){
      wall(-w/2,w/2,low,b.height,i===3?rosa:cal)
      lateral(m,w,low,h,b.levels,detalle,i===3)
    }else{
      const s=i===0?1:-1,d=w/3
      for(let k=0;k<3;k++){
        const x=(k-1)*s*d
        wall(x-d/2,x+d/2,low,b.height,k===0?rosa:cal)
        m.at(pose(x,0,0),()=>{
          for(let j=0;j<b.levels;j++)tramo(m,d,h,low+h*j,detalle,k,j,s)
          if(k===1)for(const t of [-1,1]){
            m.box(2.917*t,(low+b.height)*.5,.053,.169,b.height-low,.152,cal,M.plaster)
          }
          m.box(-s*d/2,(low+b.height)*.5,.061,.118,b.height-low,.177,k===0?yeso:arena,M.plaster)
        })
      }
    }
    m.box(0,b.height-.073,.042,w+.068,.142,.156,cal,M.marble)
  },b.height,0xc79985)
}

export function novenaArtes(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,wall,low})=>{
    wall()
    if(i===0)tramo(m,w,b.height-low-.172,low,detalle,1,8,1)
    else if(w>2.66){
      const n=Math.max(1,Math.round(w/3.076))
      for(let j=0;j<n;j++)hoja(m,w*((j+.5)/n-.5),low+1.591,.045,w/n*.577,1.338,detalle,3*i+j)
    }
    m.box(0,b.height-.084,.042,w+.065,.162,.151,cal,M.marble)
  },b.height,0xc79985)
}
