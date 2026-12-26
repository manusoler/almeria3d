import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const metal=0x9ea5a4,cerco=0xe6e1d5,gris=0x475465

// Hiladas de los edificios de vivienda de la parte alta del Paseo.
// Hay galerías acristaladas, huecos con persiana y balcones sin cerrar.
function balcon(m,x,y,w,h,detalle,abierto,vidrio){
  const fondo=abierto?.88:.677
  m.box(x,y+.045,fondo*.5,w,.17,fondo+.141,cerco,M.marble)
  m.box(x,y+h-.067,fondo*.5,w,.167,fondo+.123,cerco,M.marble)
  const d=abierto?.056:fondo-.053
  paño(m,x,y+h*.5,d,w-.126,h-.196,vidrio,M.window)
  if(abierto){
    paño(m,x,y+.609,fondo,w,.851,0x293135,M.rail,[0,0,w,1])
    m.box(x,y+1.029,fondo,w,.064,.067,gris,M.metal)
  }else{
    m.box(x,y+.618,d+.018,w,.915,.064,0x91a7ab,M.glass)
    m.box(x,y+1.073,d+.064,w,.05,.101,metal,M.metal)
  }
  for(const s of [-1,1]){
    const u=x+s*(w/2-.055)
    if(!abierto)m.box(u,y+h/2,d/2,.076,h-.181,d,vidrio,M.glass)
    m.box(u,y+h/2,fondo,.089,h,.084,cerco,M.metal)
    if(detalle)m.box(u,y+1.067,fondo/2,.064,.062,fondo,cerco,M.metal)
  }
  if(detalle)for(const u of [-.25,0,.25])paño(m,x+w*u,y+h/2,d+.081,.053,h-.181,cerco,M.metal)
}

export function pisosPaseo({m,w,nivel,top,plantas,detalle,b,semilla},piedra,ancho,n,huecoAbierto=false){
  const filas=plantas-(b.minHeight?0:1),h=(top-nivel-.21)/filas,d=(w-2*ancho)/n
  paño(m,0,(nivel+top)/2,0,w,top-nivel,piedra,M.plaster,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<filas;j++){
    const y=nivel+h*j
    for(const s of [-1,1]){
      const abierto=huecoAbierto || (semilla+3*j+s*4)%11===0
      balcon(m,s*(w-ancho)/2,y,ancho,h,detalle,abierto,abierto?0x4c4947:0x627984)
    }
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*d,ancho=d*.66,alto=h*.487,a=y+.56*h
      paño(m,x,a,.039,ancho+.123,alto+.203,0x857869,M.metal)
      paño(m,x,a,.062,ancho,alto,gris,M.window)
      if(!detalle)continue
      paño(m,x,a,.08,.063,alto,cerco,M.metal)
      m.box(x,a-alto/2-.046,.114,ancho+.2,.121,.257,cerco,M.marble)
      const persiana=alto*((semilla+i*(3+j)+7*j)%12)/11
      if(persiana>.21)paño(m,x,a+(alto-persiana)*.5,.114,ancho,persiana,0xe3ded3,M.shutter,[0,0,ancho,persiana])
    }
  }
  m.box(0,top-.097,.275,w+.089,.216,1.473,piedra,M.marble)
}
