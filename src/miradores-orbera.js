import { maquina } from './alzados-escorpio.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfcf7ed,rojo=0xdebfb2,teja=0x9d6454,gris=0x5c6969,metal=0xa89b80
const sombra=0x715242

function cierre(m,x,y,z,w,h,detalle,i){
  const n=Math.max(Math.floor(w/.799),2)
  ventana(m,x,y,z,w,h,cal,i%2?gris:0x51637a,detalle,n)
  if(i%5===2)return
  const persiana=h*[.44,.13,0,.988,.833][i%5]
  paño(m,x,y+(h-persiana)*.5,z+.127,w-.086,persiana,0xeee9df,M.shutter,[0,0,w/3,persiana/2])
  if(detalle)m.box(x,y+h/2,z+.111,w,.066,.132,cal,M.metal)
}

// Edificio Rambla, en el 33. Se ve el fondo oscuro de las terrazas
// centrales entre los dos cuerpos blancos de cristaleras.
export function edificioBlanco({m,w,base,top,plantas,detalle}){
  const h=(top-base)/plantas,ancho=(w-2.469)/2,d=1.038
  paño(m,0,(base+top)/2,0,w,top-base,sombra,M.plaster)
  for(const s of [-1,1]){
    const x=(w-ancho)/2*s
    m.box(x,(base+top)/2,d/2,ancho,top-base,d,0xf7ebd8,M.plaster)
    for(let i=0;i<plantas;i++){
      const pie=base+i*h
      cierre(m,x,pie+1.864,d+.023,ancho-.211,1.572,detalle,2*i+(s>0?1:0))
      if(detalle)m.box(x,pie+.838,d+.057,ancho,.036,.122,0xb5aa9a,M.metal)
    }
  }
  for(let i=0;i<plantas;i++){
    const pie=base+i*h
    ventana(m,0,pie+1.212,.03,1.78,2.273,metal,gris,detalle)
    m.box(0,pie+.091,.468,2.48,.174,1.02,0xd4b586,M.marble)
    m.box(0,pie+.452,.824,2.489,.722,.163,0xe3c394,M.plaster)
    m.box(0,pie+1.042,.896,2.49,.055,.085,metal,M.metal)
    if(detalle && i%4===0)maquina(m,.531,pie+.488)
  }
  m.box(0,top-.085,.443,w+.178,.179,1.483,cal,M.marble)
}

function rincon(m,x,pie,z,w,h,detalle,j){
  if(j<4 || j===6){
    cierre(m,x,pie+1.738,z+.058,w-.164,1.582,detalle,3*j+2)
    if(detalle)m.box(x,pie+.94,z+.097,w-.068,.117,.263,teja,M.marble)
    return
  }
  ventana(m,x,pie+h*.433,z+.052,w*.717,h*.724,cal,gris,detalle,3)
  m.box(x,pie+.016,z+.538,w,.185,1.178,0xeac6a9,M.marble)
  m.box(x,pie+.478,z+1.025,w,.873,.147,rojo,M.brick)
  m.box(x,pie+1.084,z+1.073,w,.063,.071,metal,M.metal)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.055)
    m.box(u,pie+.478,z+.486,.107,.873,.966,rojo,M.brick)
    m.box(u,pie+1.084,z+.531,.064,.063,1.08,metal,M.metal)
  }
  if(detalle)for(let k=-2;k<=2;k++)
    m.box(x+w*k*.234,pie+.977,z+1.048,.042,.212,.059,metal,M.metal)
}

// La esquina se reparte entre dos huellas. El tramo por encima de
// Guillén vuela desde un paño retranqueado respecto a la casa blanca.
export function esquinaLadrillo({m,i,w,base,top,plantas,detalle}){
  const sobreTienda=i===4,lateral=i===1
  const h=(top-base)/plantas
  paño(m,0,(top+base)/2,0,w,top-base,rojo,M.brick,[0,0,w/3,(top-base)/3])
  for(let j=0;j<plantas;j++){
    const pie=base+j*h,z=sobreTienda && j<8?1.091:0
    if(z)m.box(0,pie+h/2,z/2,w,h,z,rojo,M.brick)
    m.box(0,pie+.031,z+.035,w,.061,.084,teja,M.marble)
    if(!sobreTienda){
      const ancho=lateral?4.256:4.889
      rincon(m,(w-ancho)/2*(lateral?-1:1),pie,z,ancho,h,detalle,j)
      if(!lateral){
        cierre(m,-w/2+.817,pie+1.637,.067,1.032,1.392,detalle,j+1)
        continue
      }
    }
    const n=sobreTienda?2:5
    for(let k=0;k<n;k++){
      const x=sobreTienda?(k-.5)*3.161:5.834+k*3.082-w/2
      cierre(m,x,pie+1.643,z+.046,k===3?2.104:1.481,1.376,detalle,2*j+k)
      if(detalle && lateral && (k+4*j)%8===0)maquina(m,x+.37,pie+.48)
    }
  }
  m.box(0,top-.069,.082,w+.073,.145,.264,teja,M.marble)
}

export function pisoTres({m,w,base,top,detalle}){
  const h=(top-base)/2
  m.box(0,(base+top)/2,.214,w,top-base,.428,0xe8b3a7,M.plaster)
  for(const s of [-1,1]){
    const x=s*w*.244
    for(let i=0;i<2;i++){
      const y=base+h*(i+.524)
      cierre(m,x,y,.468,i===1 && s<0?3.454:s<0?1.463:2.203,1.427,detalle,i+(s<0?2:1))
    }
  }
  m.box(0,base+h-.014,.463,w,.198,.132,0xbc9e95,M.marble)
  m.box(.184,(base+top)/2,.483,.107,top-base,.117,0xc69384,M.plaster)
  m.box(0,top-.038,.269,w,.077,.597,0xf4dcc4,M.marble)
}

export function pisoCinco({m,w,base,top,i,detalle}){
  const n=i===13?3:2,h=(top-base-.652)/3,paso=(w-1.602)/n
  paño(m,0,(base+top)/2,0,w,top-base,0xd3a569,M.tile,[0,0,w/4,(top-base)/4])
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*paso
    for(let j=0;j<3;j++){
      const l=paso-.303,y=base+.386+(j+.5)*h
      const color=[0x944040,0xc09651,0x516c91][(k+j*2)%3]
      m.box(x,y,.213,l,h-.215,.467,0x817873,M.metal)
      paño(m,x,y,.464,l-.272,h-.493,cal,M.metal)
      paño(m,x,y,.494,l-.422,h-.726,color,M.metal)
      const signo=j%2?1:-1
      cierre(m,x+signo*l*.092,y+.216,.516,l*.671,h*.527,detalle,2*j+k)
      if(detalle)m.box(x-signo*l*.326,y,.545,.063,h-.527,.062,cal,M.metal)
    }
  }
  m.box(0,top-.083,.228,w+.09,.166,.671,0x716968,M.metal)
}
