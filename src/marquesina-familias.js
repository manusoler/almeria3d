import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

const cal=0xfff9ec,negro=0x262b30,madera=0xb5804c

function pabellon(m,b,city,detalle){
  return volumen(m,b,city,cal,({w,i,base,wall})=>{
    wall()
    const n=w>14?12:6
    m.box(0,3.586,.212,w+.423,1.535,.464,cal,M.plaster)
    m.box(0,4.384,.222,w+.462,.067,.512,0xcac1ac,M.metal)
    for(const s of [-1,1]){
      const x=s*(w*.5-.623)
      m.box(x,1.087,.076,1.236,3.534,.214,madera,M.iroko)
      if(detalle)for(let k=1;k<14;k++)m.box(x,k*.207,.19,1.233,.016,.027,0x765435,M.iroko)
    }
    const a=(w-2.423)/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*a
      paño(m,x,1.357,.097,a,3.047,j%3?0x3c5359:0x283f48,M.window)
      m.box(x-a*.5,1.324,.168,.085,3.092,.106,negro,M.metal)
      m.box(x,2.38,.168,a,.074,.106,negro,M.metal)
      if(detalle && (j===n*.5 || j===n*.5-1)){
        const u=x+Math.sign(x)*(-a*.5+.132)
        m.box(u,base+1.056,.249,.043,.659,.073,0xb3b6b9,M.metal)
      }
    }
    m.box(0,base,.153,w-2.371,.088,.212,0x938776,M.granito)
    if(i===0)return
    letters(m,'LA MARQUESINA',[0,3.823,.472],[1,0],5.184,.509,negro)
    m.box(0,3.516,.465,5.336,.068,.071,negro,M.metal)
    letters(m,'T E R R A Z A S',[0,3.235,.472],[1,0],3.334,.252,negro)
  })
}

// Conservar el acceso comercial por Argentinita. Desde la puerta este
// se llega directamente a las mesas del lado interior del pabellón.
export function terrazaFamilias(world,terraza){
  const {city}=world,b=fincasCentro(city)(1787.66,1039.48)
  const local=b?.facades?.get(1)?.find(t=>t.title==='La Marquesina')
  if(!local || b.minHeight || b.plinth || contorno(b).length!==4)return
  b.height=4.377
  b.modelo=pabellon
  const {x,z,yaw}=frente(contorno(b),3)
  forecourt(world,[x,z,yaw],site=>{
    const {p,patch,h,y}=site
    patch(1.775,6.019,16.664,12.068,0xc6b49c,M.paving,-.044)
    city.addStep(...p(1.775,6.019),16.664,12.068,yaw,y-.044,(u,v)=>h(u+1.775,v+6.019))
    for(const u of [-4.117,.138,4.556,8.243]){
      mesaCalle(site,u,2.709,0,u===.138 || u===8.243?1:0,null,cal,.037)
      mesaCalle(site,u,8.218,0,u===4.556?1:0,true,cal,.037)
    }
    const seat=city.cafeSeats.at(-1),access=seat.cafe.stand
    const vista={key:'MarquesinaFamilias',description:'La Marquesina · Terraza del Parque de las Familias',
      seat,access,face:p(.1,1.158),pitch:-.067,hour:11.42,aliases:'cafetería Calle Argentinita',
      carAccess:[1805,1043],continueOnFoot:true}
    connectStreet(city,vista,terraza[1],terraza[2],p(-7.811,6.024),p(7.253,6.024))
    vistaBarrio(city,'Cortijo Grande',vista)
  },26,302)
}
