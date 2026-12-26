import { copysur } from './copysur.js'
import { escaparates } from './escaparates-centro.js'
import { pisosSobre, replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff6df,beige=0xe5ccab,gris=0xb3ada2,bronce=0x594a40,acero=0x434847,cristal=0x4d626a

function bajos({m,i,w,y,nivel,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,gris,M.marble,[0,0,w/3,(top-y)/3])
  escaparates(m,w,cota,nivel,filas,semilla+7*i,detalle)
  m.box(0,top-.096,.07,w,.19,.176,cal,M.marble)
  if(i===1)placaCalle(m,w/2-.988,top-.346,'REYES CATÓLICOS')
  if(i===2){
    placaCalle(m,-w/2+1.092,top-.346,'GENERAL TAMAYO')
    if(detalle){
      const x=filas[0].r-w/2+.299,z=cota(x)+1.503
      m.box(x,z,.181,.537,.332,.062,0x1e4970,M.metal)
      letters(m,'FOEDUS',[x,z+.06,.22],[1,0],.444,.119,cal)
      letters(m,'ALLIANZ',[x,z-.063,.22],[1,0],.37,.078,cal)
    }
  }
}

function interior({m,w,nivel,top,plantas,detalle}){
  paño(m,0,(top+nivel)/2,0,w,top-nivel,beige)
  if(w<2.391 || !detalle)return
  const n=Math.max(1,Math.floor(w/3)),h=(top-nivel)/plantas
  for(let i=0;i<plantas;i++)for(let j=0;j<n;j++)
    paño(m,(j+.5-n/2)*w/n,nivel+(i+.568)*h,.019,1.133,1.326,cristal,M.window)
}

// Los cierres de las terrazas alternan paños de aluminio, balcones con
// barandilla y huecos más pequeños de ladrillo, también en la esquina.
function viviendas({m,w,nivel,top,plantas,detalle}){
  const n=Math.max(1,Math.round(w/3.38)),d=w/n,h=(top-nivel)/plantas
  paño(m,0,(top+nivel)/2,0,w,top-nivel,beige,M.buffBrick,[0,0,w/3,(top-nivel)/3])
  for(let i=0;i<plantas;i++){
    const y=nivel+i*h
    m.box(0,y+.105,.038,w,.226,.199,cal,M.plaster)
    for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*d,k=(i*5+j*3)%11
      if(n>2 && j%3===1){
        ventana(m,x,y+h*.581,.039,d*.591,h*.543,bronce,cristal,detalle)
        if(k<6)paño(m,x,y+h*.71,.171,d*.591-.168,h*.217,cal,M.shutter)
        continue
      }
      const abierta=k<4
      m.box(x,y+.096,.181,d,.177,.428,cal,M.marble)
      ventana(m,x,y+h*(abierta?.513:.614),abierta?.03:.178,d-.248,h*(abierta?.802:.639),cal,cristal,detalle,3)
      if(!abierta)m.box(x,y+.511,.091,d-.179,.65,.247,k===7?bronce:gris,M.metal)
      if(detalle){
        m.box(x-(d-.143)/2,y+h/2,.116,.147,h,.376,cal,M.plaster)
        if(k===1 || k===4){
          const a=x-d/2+.104,b=x+d/2-.073
          m.quad([a,y+h-.228,.226],[a,y+h-.839,1.063],[b,y+h-.839,1.063],[b,y+h-.228,.226],
            0x7b8667,M.cloth)
        }else if(k===5 || k===9){
          paño(m,x,y+h*.749,.321,d-.472,h*.298,cal,M.shutter,[0,0,d,h*.298])
        }
      }
      if(abierta)paño(m,x,y+.647,.373,d-.085,.969,acero,M.rail,[0,0,d,1])
      m.box(x,y+1.121,.377,d,.073,.064,acero,M.metal)
    }
  }
  m.box(0,top-.107,.104,w,.214,.319,cal,M.marble)
}

export function tamayoOcho(city,finca){
  const b=finca(149.42,319.33),locales=b?.facades?.get(3)
  if(!locales || locales.length!==1 || locales[0].title!=='Montepicaza' || b.facades.size!==1 ||
    b.plinth || b.holes || b.roof || b.minHeight || contorno(b).length!==4)return
  const via=city.net.names.get('Calle Reyes Católicos')?.edges.find(e=>e.reyes && !e.road.foot)
  if(!via || Math.hypot(via.b[0]-119.99,via.b[1]-231.51)>.1)return
  const q=(u,v)=>offset(via.b,u,v,via.yaw),p=contorno(b)
  // Los vuelos llegaban hasta la señal de Tamayo y el último alcorque.
  // El local de Marqués de Comillas conserva la distancia a su medianera.
  replantear(city,b,[p[0],p[1],q(4.273,98.862),q(29.556,99.057)])
  const t=locales[0],recorte=frente(p,3).w-frente(contorno(b),3).w
  colocar(t,b,3,t.l-recorte,t.r-recorte)
  b.levels=1
  b.height=4.331
  b.frentesCentro=[,bajos,bajos,bajos]
  const tienda=alta(city,b,1,1.764,7.991,'store','Copysur','45',copysur)
  if(tienda)tienda.aliases='Copistería Papelería Copy Sur'
  const portal=alta(city,b,2,10.368,13.486,'door','','8',portalRambla,'Calle General Tamayo')
  if(portal)portal.aliases='Foedus Agentes Allianz'
  const pisos=(puntos,n,caras)=>{
    const edificio=pisosSobre(city,b,puntos,n,n*3.029)
    edificio.frentesCentro=contorno(edificio).map((_,i)=>caras.includes(i)?viviendas:interior)
  }
  // Tres cuerpos alrededor de los patios. Sobre la copistería hay
  // una planta menos que sobre el portal que da a General Tamayo.
  const a=q(3.06,92.44),f=q(8.63,92.48),j=q(14.16,86.95),k=q(7.28,86.93),l=q(7.26,90.68),r=q(8.65,90.67)
  pisos([q(3.14,83.36),a,f,r,l,k,j,q(13.231,82.84)],8,[0])
  pisos([a,p[2],p[3],q(29.58,92.55),q(23.62,92.53),q(23.62,93),q(23.03,92.99),q(22,93.9),
    q(20.79,93.9),q(20.03,93.5),q(19.44,93.51),q(19.45,94.5),q(12.79,94.49),q(12.8,93.49),q(8.62,93.46),f],9,[0,1,2])
  pisos([k,l,r,q(12.83,90.69),q(12.82,90.49),q(19.49,90.51),q(19.49,90.71),q(24.05,90.72),q(24.09,86.97),j],9,[])
}
