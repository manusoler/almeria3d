import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { estante } from './opticas-paseo.js'
import { ventana } from './ventanas.js'

const cal=0xf5ebd9,hueso=0xefe3d5,gris=0x524f4d,acero=0x818482,rojo=0xd51b30,blanco=0xfffcf6
const vision=8.927

function vitrinas(m,w,h,detalle,puerta){
  const perfil=h-.789,centro=puerta?2.151:0,d=(w-centro)*.5
  paño(m,0,h/2-.233,.034,w,h+.479,blanco,M.marble)
  m.box(0,h-.362,.166,w,.729,.313,blanco,M.metal)
  letters(m,'General Optica',[0,h-.36,.336],[1,0],w-.352,.593,rojo)
  if(puerta){
    paño(m,0,perfil/2,.055,centro,perfil,0x405562,M.glass)
    for(const s of [-1,1]){
      const x=s*centro*.25
      paño(m,x,1.376,.086,centro*.485,.142,blanco,M.metal)
      m.box(s*.131,1.069,.18,.04,.809,.074,blanco,M.chrome)
      m.box(s*centro*.5,perfil*.5,.155,.091,perfil,.247,acero,M.metal)
    }
  }
  for(const s of [-1,1]){
    const x=s*(centro+d)/2
    paño(m,x,perfil/2,.052,d-.148,perfil-.217,0xecefe3,M.showcase,[.164,.51,.728,.733])
    m.box(x,.188,.196,d,.238,.348,blanco,M.marble)
    m.box(x,perfil-.057,.186,d,.108,.352,blanco,M.lamp)
    if(detalle){
      for(const k of [-1,1])m.box(x+k*(d/2-.046),perfil*.5,.141,.081,perfil,.245,blanco,M.metal)
      if(s>0 || !puerta)estante(m,x)
      else{
        const y=perfil*.546
        paño(m,x,y,.189,1.498,1.81,rojo,M.metal)
        letters(m,'VISIÓN',[x,y+.474,.203],[1,0],1.29,.312,blanco)
        letters(m,'Y AUDICIÓN',[x,y+.188,.203],[1,0],1.29,.226,blanco)
        for(const k of [-1,1]){
          m.tube([x+k*.309,y-.31,.19],[x+k*.309,y-.31,.222],.263,.263,blanco,M.metal,14)
          m.tube([x+k*.309,y-.31,.215],[x+k*.309,y-.31,.236],.206,.206,rojo,M.metal,14)
        }
        m.box(x,y-.265,.213,.134,.061,.036,blanco,M.metal)
      }
    }
  }
}

export function generalOptica(m,t,w,h,detalle){
  vitrinas(m,w,h,detalle,true)
  return true
}

export function bajosPaseo({m,w,i,y,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,hueso,M.ashlar,[0,0,w/3,(top-y)/3])
  if(i===5){
    const x=(w-vision)/2,base=cota(x)
    m.at(pose(x,base,0,0),()=>vitrinas(m,vision,top-base-.049,detalle,false))
    escaparates(m,w,cota,top,[...filas,{l:w-vision,r:w}],semilla,detalle)
    placaCalle(m,w/2-1.026,top+.482,'Rueda López')
  }else if(i===4){
    const base=cota(0)
    ventana(m,0,base+1.481,.024,w-.352,2.426,gris,0x42515c,detalle,3,true)
    placaCalle(m,0,top-.428,'Reyes Católicos')
  }else escaparates(m,w,cota,top,filas,semilla,detalle)
  m.box(0,top-.048,.12,w,.088,.276,hueso,M.marble)
}

// Mirando desde el Paseo, los paños de piedra doblan por la esquina
// y los huecos bajos de la primera planta forman una sola banda.
export function esquinaOptica({m,w,y,top,plantas,detalle,i}){
  const h=(top-y)/plantas,n=Math.max(2,Math.round(w/3.377)),d=w/n
  paño(m,0,(top+y)/2,0,w,top-y,0xe3c6a5,M.ashlar,[0,0,w/4.551,(top-y)/3])
  for(let j=0;j<plantas;j++){
    const pie=y+h*j
    m.box(0,pie+.051,.091,w,.128,.201,cal,M.marble)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*d,banda=j===0 && plantas>1
      const ancho=d*(banda?.934:.68),alto=h*(banda?.618:.661)
      ventana(m,x,pie+h*.562,.027,ancho,alto,gris,0x425663,detalle,3,true)
      if(banda || !detalle)continue
      const t=[0,.439,.777,.158,.312,0,1.214][(k*5+j*3+i)%7]
      if(t)paño(m,x,pie+h*.892-t/2,.166,ancho-.181,t,0xeae3d9,M.shutter)
      if((j+2*k)%3)m.box(x,pie+h*.328,.194,ancho+.098,.062,.088,acero,M.metal)
    }
  }
  m.box(0,top-.147,.171,w,.273,.346,hueso,M.marble)
}

export function casaCuatro({m,w,y,top,detalle}){
  const d=w/4,h=(top-y)/2
  paño(m,0,(y+top)/2,0,w,top-y,0xd39872,M.plaster)
  for(const s of [-1,1]){
    m.box(s*(w/2-.255),(y+top)/2,.096,.453,top-y,.209,cal,M.marble)
    if(detalle)for(let k=0;k<14;k++)
      m.box(s*(w/2-.261),y+(k+.5)*h/7,.134,.478,.406,.224,0xedd3b6,M.marble)
  }
  for(const j of [0,1]){
    const pie=y+h*j+.114
    for(let k=0;k<4;k++){
      const x=(k-1.5)*d
      balconera(m,x,pie,1.295,h*.703,cal,detalle,(k*2+j)%5!==0)
      if(j)vuelo(m,x,pie,1.878,.632,hueso,detalle)
    }
    if(!j)vuelo(m,0,pie,w-1.086,.824,hueso,detalle)
  }
  m.box(0,top-.144,.274,w,.251,.574,cal,M.marble)
  m.box(0,top-.367,.133,w,.107,.316,hueso,M.marble)
  if(detalle)for(let k=0;k<12;k++)
    m.box((k-5.5)*w/12,top-.488,.149,.154,.244,.421,cal,M.marble)
}

export function casaSeis({m,i,w,y,top,detalle}){
  const h=(top-y)/2,n=Math.max(1,Math.floor(w/2.709)),d=w/n
  paño(m,0,(top+y)/2,0,w,top-y,0xf0dda9,M.plaster)
  for(const j of [0,1]){
    const pie=y+j*h
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n*.5)
      ventana(m,x,pie+h*.491,.03,1.407,2.128,hueso,0x3c474c,detalle,2,true)
      if(i===2 || k%2===0)vuelo(m,x,pie+.148,1.893,.612,cal,detalle)
      if(detalle && (i+k-j)%3===1)paño(m,x,pie+h*.693,.158,1.243,.561,0x616d5a,M.shutter)
    }
    m.box(0,pie+h-.111,.191,w,.169,.424,hueso,M.marble)
  }
}
