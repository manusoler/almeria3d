import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff0d7,marfil=0xf7eedf,ocre=0xc9ac91,acero=0x5e5953,hierro=0x3e4543
const vidrio=0x4c5c61,bronce=0x826550

function persiana(m,x,y,z,w,h,i){
  const d=h*[.35,0,1,.146,.78,.28,0,1,.57,0][i%10]
  if(d>.054)paño(m,x,y-d*.5,z,w,d,0xe5dfcf,M.shutter,[0,0,w*.5,d])
}

function peto(m,x,y,w,v,color,detalle){
  m.box(x,y-.05,v/2,w,.222,v,color,M.marble)
  m.box(x,y+.393,v-.061,w,.811,.16,color,M.marble)
  paño(m,x,y+.94,v+.02,w-.016,.356,0x354c49,M.glass)
  m.box(x,y+1.141,v-.016,w,.06,.085,bronce,M.metal)
  if(!detalle)return
  m.box(x,y-.146,v/2,w-.215,.072,v-.242,0x76513f,M.iroko)
  for(const s of [-1,1]){
    const a=x+s*(w-.094)/2
    m.box(a,y+.374,v/2,.078,.796,v-.081,color,M.marble)
    m.box(a,y+.953,v/2,.036,.331,v-.054,0x495956,M.glass)
    m.box(a,y+1.141,v/2,.052,.054,v,bronce,M.metal)
  }
}

// La pareja central sobresale hasta la novena planta. Dejar los huecos
// entre terrazas y escalonar los dos extremos hacia las medianeras.
export function torrePaseo({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,ocre,M.plaster)
  const bordes=[0,2.639,6.482,9.483,12.453,13.908,16.91,19.914,23.728,w]
  for(let i=0;i<plantas;i++){
    const a=y+h*i
    for(let j=0;j<bordes.length-1;j++){
      const l=bordes[j],r=bordes[j+1],x=(l+r-w)/2,d=r-l
      if(j===4){
        m.box(x,a+.5*h,.207,d,h,.415,marfil,M.marble)
        ventana(m,x,a+1.711,.433,.892,1.176,acero,vidrio,detalle)
        continue
      }
      const centro=j===3 || j===5,final=j===0 || j===8
      const fondo=centro?(i<7?2.16:1.074):final?1.762:j===2 || j===6?1.193:.959
      ventana(m,x,a+h*.476,.074,d-.18,h*.836,bronce,vidrio,detalle,3)
      if(detalle)persiana(m,x,a+h*.874,.161,d-.29,h*.636,3*i+7*j)
      peto(m,x,a,d-.041,fondo,centro || final?cal:marfil,detalle)
      if(detalle && (i+3*j)%7===1){
        const z=centro?1.274:fondo+.156
        m.quad([x-d*.459,a+2.013,z],[x+d*.459,a+2.013,z],[x+d*.459,a+h-.155,.178],[x-d*.459,a+h-.155,.178],
          i%2?0x4d7464:0xd9b592,M.cloth)
      }
    }
  }
  for(const [x,v] of [[6.482,1.933],[13.185,2.139],[19.914,1.933]])
    m.box(x-w/2,(y+top)/2,v/2,.237,top-y+.54,v,cal,M.marble)
  m.box(0,top-.097,.763,w,.263,1.636,cal,M.marble)
  for(const s of [-1,1])for(const x of [3.684,11.898])
    m.box(x*s,top+.219,.771,2.581,.652,1.68,0x955740,M.brick)
}

function vuelta(m,x,b,w,d,i,detalle){
  m.box(x,b-.031,d/2,w,.226,d,marfil,M.marble)
  paño(m,x,b+.565,d,w,.949,hierro,M.rail,[0,0,w,1])
  m.box(x,b+1.074,d,w,.069,.094,hierro,M.metal)
  if(detalle)for(let k=0;k<4;k++)paño(m,x,b+.192+k*.232,d+.014,w,.042,acero,M.metal)
  if(i%3===2){
    m.box(x,b+2.496,d*.728,w,.082,d*.548,0x597560,M.cloth)
    paño(m,x,b+2.387,d,w,.173,0x547365,M.cloth)
  }
}

// Dos paños al Paseo y un balcón esquinero que gira hacia Méndez Núñez.
export function balconesPaseo({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(top+y)/2,0,w,top-y,marfil,M.plaster)
  for(let i=0;i<plantas;i++){
    const a=y+i*h,x=3.951-w/2,t=1.584
    ventana(m,x,a+1.377,.046,7.166,2.521,marfil,vidrio,detalle,6)
    if(i===2 || i===5){
      m.box(x,a+1.395,1.093,7.448,2.85,.237,cal,M.marble)
      ventana(m,x,a+1.596,1.227,7.217,1.783,marfil,vidrio,detalle,5)
    }else{
      vuelta(m,x,a,7.432,1.256,i,detalle)
      if(detalle)persiana(m,x,a+2.575,.136,6.858,2.192,i+4)
    }
    const medio=w/2-5.571
    ventana(m,medio,a+1.68,.041,3.319,1.495,marfil,vidrio,detalle,3)
    persiana(m,medio,a+2.412,.124,3.199,1.353,i%3?2:4)
    m.box(w/2-1.812,a+1.369,.561,3.784,2.81,1.154,cal,M.plaster)
    ventana(m,w/2-1.773,a+1.6,1.153,3.589,2.219,marfil,vidrio,detalle,3)
    if(detalle)persiana(m,w/2-1.775,a+2.632,1.245,3.461,1.73,i+1)
    vuelta(m,w/2-1.032,a,5.072,t,i+2,detalle)
  }
  m.box(0,top-.107,.573,w,.262,1.228,marfil,M.marble)
}

export function balconesMendez({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(top+y)/2,0,w,top-y,marfil,M.marble,[0,0,w/3,(top-y)/3])
  for(let i=0;i<plantas;i++){
    const a=y+h*i,l=-w/2
    m.box(l+1.552,a+h*.492,.521,3.117,h,.993,cal,M.plaster)
    ventana(m,l+1.482,a+1.588,1.035,3.199,2.292,marfil,vidrio,detalle,3)
    vuelta(m,l+1.12,a,5.447,1.506,i+2,detalle)
    for(let k=0;k<3;k++){
      const x=l+5.33+k*2.965
      ventana(m,x,a+1.548,.056,1.577,1.456,marfil,vidrio,detalle,2)
      if(detalle)persiana(m,x,a+2.193,.136,1.42,1.211,i+2*k)
    }
  }
  m.box(0,top-.091,.081,w,.226,.237,cal,M.marble)
}

export function galeriasMendez(m,l,borde,y,top,n,detalle){
  const w=borde-l,h=(top-y)/n,x=l+w*.5
  paño(m,x,(top+y)/2,.019,w,top-y,0xc89474,M.brick,[0,0,w/3,(top-y)/3])
  for(let i=0;i<n;i++){
    const a=y+h*i
    ventana(m,l+w*.255,a+1.363,.045,w*.485,2.48,cal,vidrio,detalle,4)
    vuelta(m,l+w*.246,a,w*.495,1.036,i,detalle)
    for(const k of [.594,.879]){
      const u=l+w*k
      ventana(m,u,a+1.5,.052,1.443,1.65,marfil,vidrio,detalle)
      if(detalle)persiana(m,u,a+2.228,.149,1.336,1.459,i+(k>.72?4:0))
    }
    m.box(borde-.584*w,a+1.337,.423,1.461,h,.976,0xb78064,M.brick)
  }
}
