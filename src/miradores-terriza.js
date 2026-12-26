import { maquina } from './alzados-escorpio.js'
import { paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfcf7ea,frente=0xf0cd91,hueso=0xefe6da,azul=0x445667,acero=0x958971
const miel=0xccaa86,marfil=0xeed4b8

function corredera(m,x,y,z,w,h,detalle,k){
  const n=Math.max(2,Math.round(w/.813))
  ventana(m,x,y,z,w,h,k%5===1?acero:hueso,azul,detalle,n)
  if(k%5===2)return
  const persiana=h*(k%5===3?.898:.098+.269*(k%3))
  paño(m,x,y+(h-persiana)*.5,z+.142,w-.088,persiana,k%7?cal:0xd9c1a8,M.shutter,[0,0,w/3,persiana/2])
  if(detalle)m.box(x,y+.5*h,z+.092,w+.038,.115,.231,cal,M.metal)
}

export function pisoOnce(m,w,nivel,top,n,detalle){
  const h=(top-nivel)/n,z=.826
  for(let i=0;i<n;i++){
    const pie=nivel+i*h
    if(i===0){
      for(const [x,a] of [[-2.861,1.756],[.686,2.086],[2.745,1.466]]){
        ventana(m,x,pie+1.548,.061,a,1.481,miel,azul,detalle,2)
        if(detalle)reja(m,x,pie+1.546,.184,a+.079,1.534,0xc3b5a2)
      }
      if(detalle)maquina(m,w*.416,pie+.16)
      continue
    }
    const l=w-.408
    m.box(0,pie+h/2,z/2,l,h,z,i%2?0xd4bba4:0xd9c4ac,M.plaster)
    for(let j=0;j<3;j++){
      const x=(j-1)*l/3
      corredera(m,x,pie+1.772,z+.023,l/3-.339,1.418,detalle,3*i+j)
      if(detalle)m.box(x,pie+2.665,z+.041,l/3-.279,.082,.14,miel,M.marble)
    }
    m.box(0,pie,z/2,l+.09,.098,z+.098,0xc4ad9a,M.marble)
    if(detalle)m.post(l*.302,pie,z+.063,h,.044,0xb29a81,M.metal,6)
  }
  m.box(0,top-.134,.428,w-.194,.264,z+.154,hueso,M.marble)
}

function mirador(m,x,pie,w,h,i,detalle){
  const fondo=.953,centro=pie+h*.538
  m.box(x,pie+.047,fondo/2,w,.156,fondo+.052,hueso,M.marble)
  m.box(x,pie+.358,fondo-.08,w,.562,.176,marfil,M.plaster)
  const abierto=i===3 || i===6
  corredera(m,x,centro,abierto?.038:fondo-.091,w-.128,h*.638,detalle,i*2)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.056)
    m.box(u,pie+h/2,fondo-.071,.107,h,.13,hueso,M.marble)
    if(!abierto)m.box(u,pie+h*.537,fondo*.45,.072,h*.638,fondo*.888,azul,M.window)
    if(detalle)for(const y of [.643,1.055])
      m.box(u,pie+y,fondo*.5,.056,.046,fondo+.09,acero,M.metal)
  }
  for(const y of [.638,.761,.895,1.047])m.box(x,pie+y,fondo+.058,w,.048,.047,acero,M.metal)
  if(detalle)for(let k=-2;k<3;k++)m.box(x+k*w*.192,pie+.83,fondo+.061,.041,.521,.048,acero,M.metal)
}

export function pisosTrece({m,base,top,w,plantas,i,detalle}){
  const h=(top-base-.095)/plantas
  paño(m,0,(top+base)/2,0,w,top-base,frente,M.plaster,[0,0,w/2,(top-base)/2])
  if(i===0){
    // Dos cuerpos de terraza y un paño central de huecos alternos.
    for(let j=0;j<plantas;j++){
      const pie=base+j*h
      for(const [x,a] of [[-w/2+2.863,5.476],[w/2-2.958,5.728]])mirador(m,x,pie,a,h,j,detalle)
      for(let k=-1;k<=1;k++){
        const x=k*3.097
        corredera(m,x,pie+h*.538,.037,k===1?1.317:1.659,1.419,detalle,j+k+6)
        if(j===0 && detalle)reja(m,x,pie+h*.535,.249,k===1?1.414:1.734,1.541,acero)
      }
      if(detalle && j%3===2)maquina(m,1.661,pie+.309)
    }
    for(const s of [-1,1])m.box(s*(w/2-2.906),top-.109,.501,5.814,.229,1.051,hueso,M.marble)
  }else{
    for(let j=0;j<plantas;j++){
      const pie=base+j*h
      if(j===0)mirador(m,-w/2+1.61,pie,3.019,h,j+1,detalle)
      for(let k=0;k<3;k++){
        const x=-w/2+2.054+k*3.712
        if(!k && !j)continue
        corredera(m,x,pie+h*.512,.03,k?1.311:1.921,1.385,detalle,4+j+k)
      }
    }
  }
  m.box(0,top-.106,.087,w,.21,.203,cal,M.marble)
}
