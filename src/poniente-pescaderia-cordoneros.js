import { M } from './mesh.js'
import { offset } from './math.js'
import { edificio } from './fincas.js'
import { volumen } from './levante-arquitectura.js'
import { cancha } from './molinos-barrio-chocillas.js'
import { plaza, solado } from './plazas.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfff7dc,mostaza=0xf5e4ad,verde=0x50854d,hierro=0x384343,azul=0x244d75
const p=(u,v)=>offset([-1287.687,131.407],u,v,.286)

function aula(m,x,y,w,k,detalle,abajo){
  panel(m,x,y,.026,w,1.36,hierro,M.metal)
  panel(m,x,y+.066,.039,w-.118,1.24,0x4c6069,M.window)
  if(!detalle)return
  for(const s of [-1,0,1])panel(m,x+s*w*.237,y+.066,.052,.054,1.24,cal,M.metal)
  const alto=abajo?.042:k%3===0?1.328:.458
  panel(m,x,y+1.347-alto,.066,w-.101,alto,0xe3e1cf,M.shutter,[0,0,w,alto])
  if(abajo){
    panel(m,x,y+.064,.082,w,1.243,hierro,M.rail,[0,0,w,1])
    panel(m,x,y+.564,.092,w,.057,hierro,M.metal)
  }
}

function entrada(m,x,y,h){
  panel(m,x,y-.234,.074,2.426,2.951,hierro,M.metal)
  for(const s of [-1,1]){
    panel(m,x+s*.566,y+.214,.092,1.07,2.261,0x284552,M.glass)
    panel(m,x+s*.566,y+.214,.107,1.07,2.261,hierro,M.rail,[0,0,1.067,1])
    panel(m,x+s*.094,y+.84,.123,.062,.493,cal,M.metal)
  }
  m.box(x,y+2.795,.266,2.843,.132,.568,cal,M.marble)
  m.box(x+.341,h-.58,.12,7.372,.776,.169,cal,M.plaster)
  letrero(m,'COLEGIO AMOR DE DIOS',x,h-.582,.228,6.293,.521,azul)
  const q=(u,v)=>[x+3.606+u,h-.58+v,.229]
  m.tri(q(-.346,.204),q(.346,.204),q(0,-.339),0x6da4b2,M.metal)
  panel(m,x+3.606,h-.65,.243,.052,.246,cal)
  panel(m,x+3.606,h-.491,.243,.168,.044,cal)
}

function salidaPatio(m,x,y,detalle){
  panel(m,x,y-.146,.043,2.371,2.703,hierro,M.metal)
  for(const s of [-1,1]){
    const u=x+s*.574
    panel(m,u,y-.081,.057,1.098,2.535,verde,M.metal)
    panel(m,u,y+.896,.075,.968,1.49,0x243b4b,M.window)
    if(detalle){
      panel(m,u,y+.896,.09,.968,1.49,hierro,M.rail,[0,0,.968,1])
      panel(m,u,y+.836,.105,.934,.131,cal,M.metal)
      panel(m,u,y+1.977,.105,.971,.074,verde,M.metal)
    }
  }
  if(detalle)m.box(x,y+2.611,.237,2.601,.123,.558,0x879a65,M.plaster)
}

function escuela(m,b,city,detalle){
  const superior=!!b.minHeight,real=city.survey
  const y=b.datum?city.land.base(...b.datum):city.land.base(b.cx,b.cz)
  const inicio=b.minHeight||0,paso=(b.height-inicio)/2
  return volumen(m,b,city,cal,({i,x,z,w,yaw,low,base,wall})=>{
    const principal=i===(real?superior?10:7:1)
    const patio=real && (superior?[4,8].includes(i):i>=3 && i<=5)
    wall(-w/2,w/2,low,b.height,patio?mostaza:cal)
    if(w<2.25)return
    const modulos=Math.max(1,Math.round(w/4.924)),ancho=w/modulos
    if(!superior){
      panel(m,0,low,.013,w,base+.707-low,0x92938e,M.ashlar,[0,0,w/3.15,.42])
      if(patio)panel(m,0,base-.456,.025,w,1.54,verde,M.plaster)
    }
    for(let j=0;j<modulos;j++){
      const u=ancho*(j+.5-modulos*.5)
      const umbral=city.land.base(...offset([x,z],u,0,yaw))-y
      const puerta=!superior && (principal || patio) && j===Math.floor(modulos/2)
      if(puerta){
        if(principal)entrada(m,u,umbral,b.height)
        else salidaPatio(m,u,umbral,detalle)
      }else if(superior || inicio+paso-umbral>2.428){
        const pie=superior?inicio:umbral
        aula(m,u,pie+1.023,ancho*.731,i+j,detalle,!superior)
      }
      aula(m,u,inicio+paso+.842,ancho*.731,i+j+2,detalle,false)
      if(detalle && j && (principal || patio)){
        m.box(u-ancho*.5,(b.height+low)*.5,.054,.21,b.height-low,.209,superior?0x9eb27b:verde,M.plaster)
      }
    }
    if(patio || principal)panel(m,0,b.height-.166,.081,w,.162,verde,M.metal)
  },b.height,0x958f82)
}

export function cordoneros(world){
  const {city}=world,real=city.survey
  const colegio=edificio(city,{nombre:'',real:[-1287.735,135.96,7],local:[-1310.656,119.615,1],
    dibuja:escuela,plantas:escuela})
  if(!colegio)return
  if(real){
    // El patio abre a Rosario entre los dos cuerpos. La cancha se
    // retranquea al sur para despejar la cuesta y el acceso al autobús.
    plaza(world,{real:[...p(-.655,4.163),.286]},site=>{
      solado(site,[[-9.031,-15.483],[12.68,-10.984],[18.948,-9.116],
        [7.174,8.52],[-11.162,10.741]],0xa69b8a,M.plaster,-.058)
      cancha(site,16.743,10.472,true,0x9b8b73,0x4583a1)
    },22,218)
  }
  vistaBarrio(city,'Pescadería',{key:'Cordoneros',description:'Colegio Amor de Dios',
    access:real?p(7.167,-7.577):p(-10.52,-6.937),face:real?p(-8.248,11.616):p(-19.38,-3.86),
    pitch:real?-.143:-.24,hour:11.682,carAccess:real?p(-16.741,-19.345):p(-24.874,12.719)})
}
