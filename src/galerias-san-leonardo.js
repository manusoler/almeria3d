import { maquina } from './alzados-escorpio.js'
import { paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff8ea,arena=0xefdcc3,rojo=0xc7664f,teja=0xad5443,vidrio=0x46525b

function entresuelo(m,w,base,h,n,detalle){
  const paso=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*paso
    const l=paso*(i===1 || i===2?.71:.589),y=base+h*.542
    paño(m,x,y,.026,l,1.485,0xe6e1d5)
    paño(m,x,y,.046,l-.073,1.406,vidrio,M.window)
    if(detalle){
      reja(m,x,y,.093,l-.023,1.441,cal)
      m.box(x,y-.716,.098,l+.134,.066,.192,teja,M.marble)
    }
  }
  if(!detalle)return
  for(let j=0;j<3;j++)m.box(0,base+.337+.051*j,.073,w,.034,.057,0x644337,M.metal)
  for(const s of [-1,1]){
    const x=w*.223*s
    m.box(x,base+.68,.115,.294,.206,.113,0xe5d6c6,M.plaster)
    m.box(x,base+h/2,.095,.044,h,.068,0x7f5244,M.metal)
  }
}

// Barandilla vertical en las terrazas abiertas y tres travesaños de
// aluminio en los cierres de vidrio, entre pilares y guías de toldos.
function balcon(m,x,y,z,w,h,k,detalle){
  const cerrado=[0,2,6,7,9].includes(k%11),marco=k%5?cal:0xd9d3be
  if(cerrado){
    ventana(m,x,y+h/2,z-.124,w-.076,h-.174,marco,vidrio,detalle,4)
    if(k%3){
      const alto=k%4===0?h-.396:1.524
      paño(m,x,y+h-.167-alto/2,z+.025,w-.224,alto,marco,M.shutter,[0,0,w/3,alto/1.741])
    }
    for(let i=0;i<4;i++)m.box(x,y+.239+i*.239,z+.073,w,.044,.038,marco,M.metal)
    return
  }
  ventana(m,x,y+h*.463,.057,w*.723,h*.777,cal,vidrio,detalle,3)
  m.box(x,y+.567,z,.074,1.093,.064,cal,M.metal)
  m.box(x,y+1.063,z,w,.071,.068,cal,M.metal)
  paño(m,x,y+.571,z,w-.083,.967,cal,M.rail,[0,0,w,1])
  if(!detalle)return
  if(k%5===0)maquina(m,x+w*.374,y+.466)
  if(k%4===2)m.box(x,y+h-.295,z-.099,w-.226,.197,.193,0xbfb8a4,M.metal)
}

export function galeriasCentroSalud({m,w,i,base,top,plantas,detalle}){
  const frente=i===0,n=frente?8:6,d=1.167
  const ancho=w+d,h=(top-base-.192)/plantas
  paño(m,0,(base+top)/2,0,w,top-base,rojo,M.plaster,[0,0,w/3.168,(top-base)/3.168])
  entresuelo(m,w,base,h,frente?9:7,detalle)
  const paso=ancho/n,centro=frente?-d/2:d/2
  for(let j=1;j<plantas;j++){
    const y=base+h*j
    m.box(centro,y,d/2,ancho,.184,d+.056,arena,M.marble)
    for(let k=0;k<n;k++){
      const x=centro+(k+.5-n/2)*paso
      balcon(m,x,y,d,paso,h,k+7*j+(frente?0:4),detalle)
      const u=x-paso*.5
      m.box(u,y+h/2,d-.043,.063,h,.089,cal,M.metal)
      if(k && detalle && k%2===0)m.box(u,y+h/2,d/2,.105,h,d-.2,arena,M.plaster)
    }
  }
  m.box(centro,top-.128,d/2,ancho,.267,d+.102,arena,M.plaster)
}
