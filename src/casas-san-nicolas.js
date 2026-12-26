import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { contorno, paño } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff3d9,arena=0xe6bf94,piedra=0xc6b29f,gris=0xa79c8c,teja=0xbc7954
const marfil=0xefe9dc,bronce=0x53463c,cristal=0x42545f,acero=0x4a4b4c
const lados=[-1,1]

function medianera({m,w,nivel,top}){
  paño(m,0,(nivel+top)/2,0,w,top-nivel,marfil)
}

// Dos casas de 1930 de una planta sobre la baja. La altura del pequeño
// cuerpo de azotea se mide desde la cubierta, a distinta cota en cada una.
function balcones({m,w,nivel,top,detalle},corrido){
  const h=top-nivel,paso=w/3,color=corrido?arena:marfil
  paño(m,0,nivel+h/2,0,w,h,color,M.plaster,[0,0,w/3,h/3])
  for(const s of lados)m.box(s*(w-.252)/2,nivel+h/2,.081,.252,h,.201,cal,M.plaster)
  for(const j of [-1,0,1]){
    const x=paso*j
    balconera(m,x,nivel+.156,1.359,h-.953,cal,detalle,corrido || j!==1)
    if(!corrido)vuelo(m,x,nivel+.143,1.974,.622,cal,detalle)
    if(detalle){
      for(const s of lados)m.box(x+s*.676,nivel-.128,.144,.171,.282,.368,cal,M.marble)
      m.box(x,top-.572,.169,1.837,.094,.344,cal,M.marble)
    }
  }
  if(corrido)vuelo(m,0,nivel+.143,w-.634,.731,cal,detalle)
  m.box(0,top-.359,.121,w,.123,.285,cal,M.marble)
  m.box(0,top-.132,.164,w,.238,.463,cal,M.marble)
}

function treintaTres({m,w,nivel,top,plantas,detalle}){
  const h=(top-nivel)/plantas
  paño(m,0,(nivel+top)*.5,0,w,top-nivel,piedra,M.marble,[0,0,w/3,(top-nivel)/3])
  // Dos vuelos de distinta anchura flanquean el entrepaño central.
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    for(const [a,b,z,n] of [[0,6.918,.718,2],[6.918,11.104,.367,1],[11.104,16.407,.622,2],[16.407,w,.023,1]]){
      const x=(a+b-w)*.5,d=b-a,paso=d/n
      if(z>.1)m.box(x,y+h/2,z/2,d,h,z,piedra,M.marble)
      for(let k=0;k<n;k++){
        const u=x+(k+.5-n/2)*paso,ancho=paso-.489
        ventana(m,u,y+h*.581,z+.023,ancho,h*.539,bronce,cristal,detalle,ancho>2?3:2)
        const cierre=[0,.449,.823,.055,1,.277][(j+Math.floor(b)+2*k)%6]
        if(cierre>.08){
          const alto=h*.49*cierre
          paño(m,u,y+h*.827-alto/2,z+.161,ancho-.175,alto,gris,M.shutter,[0,0,ancho,alto])
        }
      }
      m.box(x,y+.153,z+.033,d,.268,.127,marfil,M.marble)
      if(detalle && z>.4)m.box(x,y+1.123,z+.178,d,.066,.059,acero,M.metal)
    }
  }
  m.box(0,top-.125,.396,w,.236,.84,marfil,M.marble)
}

function huecos({m,w,nivel,top,plantas,detalle},color=marfil){
  const n=Math.max(1,Math.round(w/2.698)),d=w/n,h=(top-nivel)/plantas
  paño(m,0,(nivel+top)*.5,0,w,top-nivel,color,color===teja?M.brick:M.plaster,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    m.box(0,y+.112,.066,w,.219,.213,cal,M.marble)
    for(let i=0;i<n;i++){
      const x=d*(i+.5-n/2),alta=(i+j)%3!==1,ancho=Math.min(1.746,d-.613)
      const alto=h*(alta?.761:.539),z=y+h-.279-alto/2
      ventana(m,x,z,.037,ancho,alto,acero,cristal,detalle,2,alta)
      if(alta)vuelo(m,x,y+.237,ancho+.319,.337,marfil,detalle)
      const cierre=(3*i+2*j)%5
      if(cierre>2)paño(m,x,z+alto*.198,.181,ancho-.153,alto*.529,marfil,M.shutter,[0,0,ancho,alto])
    }
  }
  m.box(0,top-.106,.087,w,.212,.233,marfil,M.marble)
}

const ladrillo=d=>huecos(d,teja)
const revoco=d=>huecos(d,gris)

// El plano agrupa el banco, varias fincas de viviendas y los bajos
// de la calle de atrás. Completar sólo los huecos del frente occidental.
export function casasSanNicolas(city,b,t,via){
  const q=(u,v)=>offset(via.b,u,v,via.yaw),p=contorno(t)
  const cuerpo=(apoyo,puntos,n,h,cara)=>{
    const edificio=pisosSobre(city,apoyo,puntos,n,h)
    edificio.frentesCentro=contorno(edificio).map(()=>medianera)
    edificio.frentesCentro[0]=cara
    return edificio
  }
  t.frentesCentro[0]=treintaTres
  const a=q(3.522,45.68),c=q(3.458,53.35),f=q(16.948,45.755)
  const primera=cuerpo(b,[p[1],a,f,p[16],q(16.837,37.381),p[2]],1,3.588,d=>balcones(d,true))
  cuerpo(primera,[q(7.71,43.44),q(7.73,45.7),q(11.14,45.73),q(11.12,43.45)],1,2.573,medianera)
  const bloque=cuerpo(b,[a,c,q(17.756,53.35),p[18],p[17],f],3,9.246,huecos)
  cuerpo(bloque,[a,q(3.502,48.12),q(10.46,48.17),q(10.49,45.72)],1,3.029,huecos)
  const segunda=cuerpo(b,[c,p[28],p[27],q(14.599,53.35)],1,3.442,d=>balcones(d,false))
  cuerpo(segunda,[q(7.36,56.27),q(7.34,60),q(10.81,60.01),q(10.85,56.27)],1,2.602,medianera)
  t.frentesCentro[28]=revoco
  for(let i=29;i<=31;i++)t.frentesCentro[i]=medianera
  t.frentesCentro[32]=ladrillo
  cuerpo(t,[p[28],p[29],q(13.17,71),q(13.23,67.32),q(16.73,67.33),q(16.76,65.44),p[26],p[27]],1,3.121,revoco)
  cuerpo(b,[p[29],p[32],p[31],p[30]],3,9.386,ladrillo)
  cuerpo(t,[p[31],q(6.301,82.431),q(13.076,82.023),q(13.101,75.137)],1,2.981,ladrillo)
}
