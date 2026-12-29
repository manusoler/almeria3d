import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

const blanco=0xf2eee6,metal=0xa8aba9,cristal=0x304350,verde=0x147456,amarillo=0xffcf2e
export const nombresEmpleo=['INEM','SAE','Antiguo INEM','Servicio Andaluz de Empleo','SEPE','SAE Periferia','La Merced 1']

function mostrador(m){
  // La ventana de la derecha vuelve sobre la explanada. Mantener el
  // zócalo de piedra bajo el vidrio y dejar libre el ancho del acceso.
  m.box(3.887,.328,1.091,1.178,1.395,2.139,0xe5d7c3,M.ashlar)
  m.box(3.887,2.136,1.091,1.164,2.238,2.137,cristal,M.window)
  for(const z of [.124,1.12,2.117]){
    m.box(3.285,2.136,z,.054,2.258,.068,metal,M.metal)
    m.box(3.878,3.349,z,1.24,.15,.182,metal,M.metal)
  }
  for(const y of [1.035,2.63,3.295])m.box(3.889,y,1.104,1.26,.066,2.199,metal,M.metal)
}

function letrero(m){
  m.box(0,2.926,.18,6.465,.577,.253,blanco,M.metal)
  m.box(-2.732,2.926,.318,.983,.572,.045,verde,M.metal)
  m.box(2.491,2.926,.318,1.466,.572,.045,amarillo,M.metal)
  letters(m,'SAE',[-2.732,2.935,.354],[1,0],.786,.341,blanco)
  letters(m,'OFICINA DE EMPLEO',[-.237,2.913,.329],[1,0],3.711,.294,0x20323d)
  letters(m,'SEPE',[2.491,2.915,.354],[1,0],.988,.323,0x273b63)
  for(const [x,c] of [[-1.446,verde],[-1.954,amarillo]]){
    panel(m,x,.835,.125,.437,1.628,blanco)
    panel(m,x,1.937,.139,.435,.521,c)
    for(let i=0;i<5;i++)panel(m,x,1.31+i*.113,.15,.259,.023,0x57524b)
  }
}

function explanada({m,h,patch,rect,p,a,y,city}){
  patch(.919,2.734,8.48,5.468,0xbe8f7e,M.tile,.046)
  patch(0,2.734,2.79,5.466,0xc3b9ad,M.paving,.061)
  city.addStep(...p(.919,2.734),8.48,5.468,a,y,(u,v)=>
    h(.919+u,2.734+v)+(Math.abs(.919+u)<1.395?.061:.046))
  mostrador(m)
  rect(3.875,1.075,1.199,2.159,3.415)
  letrero(m)
  panel(m,0,-.071,.109,2.037,2.552,cristal,M.window)
  panel(m,2.102,.928,.103,1.39,1.583,cristal,M.window)
  for(const [x,w,y,alto] of [[0,2.037,0,2.48],[2.102,1.392,.928,1.577]]){
    for(const s of [-1,1]){
      m.box(x+s*w/2,y+alto/2,.165,.082,alto,.123,metal,M.metal)
      m.box(x,y+alto*(s+1)/2,.165,w+.088,.089,.147,metal,M.metal)
    }
  }
  m.box(0,1.211,.165,.072,2.433,.127,metal,M.metal)
  for(const s of [-1,1])m.box(s*.131,1.112,.258,.047,.393,.063,metal,M.metal)
  panel(m,.574,1.42,.155,.607,.403,blanco)
  for(let i=0;i<4;i++)panel(m,.574,1.514+i*.064,.178,.447,.016,verde)
  // Una barandilla a cada lado. Sus extremos siguen el mismo desnivel
  // que la franja clara de pavimento por donde pasa el jugador.
  for(const s of [-1,1]){
    const x=1.419*s
    for(let j=0;j<4;j++){
      const v=1.173+j*1.268
      m.post(x,h(x,v)-.095,v,1.16,.045,metal,M.metal,7)
      if(!j)continue
      for(const al of [.446,1.026])
        m.tube([x,h(x,v-1.268)+al,v-1.268],[x,h(x,v)+al,v],.038,.038,metal,M.metal,7,false)
    }
    rect(x,3.075,.103,3.926,1.037)
  }
  m.at(pose(-2.461,h(-2.461,3.596),3.596),()=>{
    m.box(0,.162,0,1.484,.528,2.571,0xeee0be,M.ashlar)
    m.floor(0,.439,0,1.297,2.372,0x746347,M.dirt)
    for(const z of [-.778,0,.778])m.ellipsoid(.049,.522,z,.557,.254,.47,0x748641,M.grass,7,4)
  })
  rect(-2.461,3.596,1.484,2.571,.69)
}

export function oficinaMerced(world,b){
  const {city}=world,i=2
  const {x,z,w,yaw}=frente(contorno(b),i)
  const u=(city.survey?4.52:7.66)-w/2
  const t=alta(city,b,i,w/2+u-2.864,w/2+u+2.864,'office','Oficina de Empleo Almería Periferia','1',null,'Calle de la Merced')
  if(!t)return
  t.nombres=nombresEmpleo
  const origen=offset([x,z],u,0,yaw)
  const {p}=forecourt(world,[...origen,yaw],explanada,9,174)
  return {p,t}
}
