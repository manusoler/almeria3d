import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { alongBeach, localBeach } from './carmen-plan.js'
import { forecourt } from './forecourt.js'
import { cafePair, table } from './merenderos.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

const blanco=0xfff9ee,turquesa=0x5bc5c3,azul=0x206593,amarillo=0xffbd3d,acero=0xbcbeb4

export function toldo({m,h,prop,soffit},u,z,w,lona){
  const y=h(u,z),limite=w/2-.186
  const p=(x,d,b=0)=>[u+x,y+2.976-.215*Math.abs(d)+b,z+d]
  for(const s of [-1,1]){
    const d=s*1.737
    for(const t of [-1,1]){
      const x=u+limite*t
      m.box(x,y+1.204,z+d,.087,3.051,.095,blanco,M.metal)
      prop(x,z+d,.079,2.652)
    }
    m.box(u,y+2.581,z+d,w,.119,.113,blanco,M.metal)
    m.box(u,y+2.513,z+d*1.049,w,.185,.049,lona,M.cloth)
    for(const i of [-1,0,1]){
      const x=i*limite
      m.tube(p(x,0,-.071),p(x,d,-.071),.058,.058,blanco,M.metal,4)
    }
    m.quad(p(-w*.5,d*1.057),p(w*.5,d*1.057),p(w*.5,0),p(-w*.5,0),lona,M.cloth)
  }
  m.box(u,y+2.913,z,w,.16,.135,blanco,M.metal)
  soffit(u,z,w,3.537,y+2.502)
}

// Cada pareja conserva las dos aproximaciones por el costado de la
// mesa. El tablón nivelado solo afecta a la superficie entre las sillas.
export function mesa({city,p,h,y,a,m,rect,charla},u,v,color,k,order){
  const base=h(u,v)+.004
  m.at(pose(u,base,v),()=>{
    m.box(0,-.092,0,1.52,.184,2.216,0xe8dbc4,M.tile)
    table(m,color,0,1,color)
    if(k)m.box(.31,.832,-.037,.117,.13,.159,blanco,M.plaster)
  })
  city.addStep(...p(u,v),1.52,2.216,a,y+base)
  rect(u,v,.934,2.068,k?1.54:1)
  if(k)cafePair(city,p(u,v),y+base,a,k,2.08+k*.343,charla)
  else return freeTable(city,p(u,v),y+base,a,{side:-1,order})
}

function barra({m,h,prop},eje){
  for(const [x,color] of [[-1.397,turquesa],[-.83,turquesa],[.843,amarillo],[1.428,amarillo]]){
    const [u,v]=offset(eje,x,.825,-.388)
    const y=h(u,v)-.028
    m.at(pose(u,y,v,-.388),()=>{
      m.box(0,.71,0,.372,.067,.357,color,M.metal)
      for(const s of [-1,1]){
        for(const t of [-1,1])m.tube([s*.189,-.085,t*.174],[s*.14,.693,t*.137],.028,.024,color,M.metal,4)
        m.box(0,.247,s*.156,.351,.038,.036,color,M.metal)
      }
    })
    prop(u,v,.193,.735)
  }
}

export function terrazaPaseo(world){
  const {city}=world,real=!!city.survey
  const u=real?-146.641:-180.972,v=real?-9.283:-10.551
  const origen=[...localBeach(u,v),.66]
  let silla
  forecourt(world,origen,site=>{
    // Las filas se interrumpen frente a cada acceso. Las palmeras y la
    // línea de luz quedan entre las mesas y el carril bici.
    if(real){
      site.patch(2.15,-3.315,60.427,10.28,0xdbd1bb,M.paving,-.058,2.94)
      for(const x of [-170.047,-125.519]){
        const dia=x>-140,color=dia?azul:0x9c3351
        toldo(site,x-u,0,6.682,dia?0xc0dbe2:blanco)
        mesa(site,x-u-1.316,0,color,dia?3:0)
        mesa(site,x-u+1.316,0,color,dia?0:5)
      }
      barra(site,[-142.14-u,-17.628-v])
    }
    toldo(site,0,0,8.648,0xe7d2ab)
    const terraza={...site,charla:true}
    mesa(terraza,-2.576,0,turquesa,7)
    silla=mesa(site,0,0,turquesa,0)
    mesa(terraza,2.576,0,amarillo,4)
  },real?38:9,284)
  const carAccess=city.entrances.get(4)?.carAccess
  const mar={key:'TerrazaSantaClara',description:'Café junto al mar · Santa Clara Playa-bar',
    aliases:['Terraza de Santa Clara','Café en el paseo marítimo'],access:silla.cafe.stand,
    seat:silla,face:localBeach(u,4),pitch:.078,hour:11.2,carAccess}
  connectStreet(city,mar,alongBeach(u-.987))
  vistaBarrio(city,'El Zapillo',mar)
  const x=real?-151.505:-183.43
  const torres={key:'TresTorres',description:'Las Tres Torres desde la playa',
    aliases:['Star Building','Torres de Cassinello'],access:localBeach(x,22.17),
    face:localBeach(real?-144.48:-181.49,-21),pitch:-.342,hour:14.42,carAccess}
  connectStreet(city,torres,alongBeach(x))
  vistaBarrio(city,'El Zapillo',torres)
}
