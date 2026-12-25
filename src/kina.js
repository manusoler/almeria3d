import { M } from './mesh.js'
import { pose, offset } from './math.js'
import { letters } from './lettering.js'
import { volumen, contorno, frente, paño } from './levante-arquitectura.js'
import { edificio } from './fincas.js'
import { cristalera, ventana } from './ventanas.js'
import { forecourt } from './forecourt.js'
import { surface, ribbon } from './suelo.js'

const cal=0xfcfcf8,acero=0x5d6866,bronce=0x837056,vidrio=0x36474c,oscuro=0x474137

function lamas(m,x,y,w,h,detalle){
  paño(m,x,y,.058,w,h,oscuro,M.metal)
  paño(m,x,y,.081,w-.149,h-.242,vidrio,M.window)
  if(!detalle)return
  const n=Math.max(2,Math.floor(w/.194))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.quad([u-.061,y-h/2,.083],[u+.072,y-h/2,.187],[u+.072,y+h/2,.187],[u-.061,y+h/2,.083],
      bronce,M.metal,undefined,[-.62,0,.785])
  }
}

function aula(m,x,h,d,alto,detalle){
  const n=Math.floor(d/2.166)
  for(let j=0;j<n;j++){
    const u=x+d*((j+.5)/n-.5)
    lamas(m,u,h-alto*.5-.319,.971,alto,detalle)
    if(detalle)m.box(u,h-alto-.351,.104,1.119,.089,.222,acero,M.metal)
  }
}

function claustro(m,b,city,detalle){
  const f=frente(contorno(b),0)
  const centro=[b.cx,b.cz],y=city.land.base(...centro)
  const w=city.survey?19.16:6.11,d=city.survey?13.514:5.7
  const patio=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
  m.at(pose(b.cx,y,b.cz,f.yaw),()=>{
    m.floor(0,1.506,0,w,d,0xdacdb9,M.paving,[0,0,w/3,d/3])
    for(let i=0;i<4;i++){
      const l=i%2?d:w,v=-(i%2?w:d)*.5
      m.at(pose(0,0,0,i*Math.PI/2),()=>{
        for(const h of [3.123,7.815]){
          ventana(m,0,h,v+.086,l-.199,2.658,acero,0x71a1ad,detalle,Math.ceil(l/1.35))
          m.box(0,h+1.493,v+.49,l,.202,.974,cal,M.plaster)
        }
      })
    }
    if(!city.survey)return
    // Dos bandas técnicas en cubierta, con el centro libre sobre el patio.
    for(const s of [-1,1]){
      const z=15.429*s
      m.box(0,10.74,z,22.663,.539,7.124,acero,M.metal)
      for(let j=0;j<7;j++){
        const u=(j-3)*3.008
        m.box(u,11.153,z,2.662,.326,6.771,0x354959,M.photovoltaic)
        if(detalle)m.box(u,11.337,z,.071,.036,6.778,0xb6b8bf,M.chrome)
      }
    }
  })
  return patio.map(([u,v])=>offset(centro,u,v,f.yaw))
}

function danza(m,b,city,detalle,puerta){
  const h=b.height,patio=claustro(m,b,city,detalle)
  // El patio no da directamente a la calle. Solo la cubierta y el dibujo
  // de las galerías se abren, conservando el contorno físico del centro.
  return volumen(m,{...b,holes:[patio]},city,cal,({i,w,base,low,wall})=>{
    wall()
    paño(m,0,low+.9,.018,w,1.8,0xb7b5ac,M.ashlar)
    m.box(0,h-.061,.036,w,.143,.221,acero,M.metal)
    for(const s of [-1,1])m.box(s*(w/2-.138),h*.5,.014,.122,h,.064,0xc0c0b9,M.metal)
    if(i===puerta){
      const ancho=Math.min(13.524,w*.466)
      cristalera(m,0,base-.17,ancho,3.669,acero,vidrio,detalle)
      const alto=base+3.517
      m.box(0,alto,.487,ancho+1.53,.317,1.835,cal,M.plaster)
      m.box(0,alto+.424,.078,ancho+1.53,.688,.237,0x376755,M.metal)
      letters(m,'CONSERVATORIO DE DANZA KINA JIMÉNEZ',[0,alto+.436,.213],[1,0],ancho+.711,.657,cal)
      for(const s of [-1,1]){
        m.box(s*(ancho*.5+.293),base+1.733,.123,.381,3.636,.483,acero,M.metal)
        const tramo=(w-ancho)/2-1.947
        aula(m,s*(ancho/2+tramo/2+1.061),h,tramo,3.292,detalle)
        if(city.survey)aula(m,s*(ancho/2+tramo/2+1.061),4.413,tramo,3.081,detalle)
      }
      return
    }
    aula(m,0,h,w-1.753,3.338,detalle)
    aula(m,0,h*.54,w-1.753,3.296,detalle)
    if(city.survey)m.box(0,h*.513,.067,w,.134,.296,0xe6e1d8,M.plaster)
  },h,0xe3e4de)
}

function explanada(site){
  const {m,p,city,tree,h}=site
  const borde=[[-16.482,0],[16.482,0],[16.482,6.744],[-16.482,6.744]]
  site.patch(0,3.372,32.964,6.744,0xd6d0c8,M.paving,.021,2.583)
  surface(site,borde,.021)
  for(const s of [-1,1]){
    ribbon(site,[[s*6,0],[s*6,6.744]],.266,0xae917b,M.marble,.036)
    for(let j=0;j<3;j++){
      const u=s*(10.514+4.691*j),v=4.382
      tree(u,v,'tree',6.477)
      if(!city.net.surface(...p(u,v),1.144))m.box(u,h(u,v)+.01,v,1.749,.149,1.293,0x87523b,M.dirt)
    }
  }
}

export function kina(world){
  const {city}=world
  const b=edificio(city,{barrio:'Nueva Almería',key:'Kina',nombre:'Conservatorio Profesional de Danza Kina Jiménez',
    descripcion:'Conservatorio de Danza Kina Jiménez',aliases:['Vega de Acá','Bailar','Danza clásica'],
    real:[2338.89,1560.8,2,[7.23,30.54,-.068]],local:[2356.14,1504.95,1,[3,16.9,-.122]],
    alto:city.survey?10.486:9.569,dibuja:danza,hora:10.22})
  if(b && city.survey){
    const f=frente(contorno(b),2)
    forecourt(world,[f.x,f.z,f.yaw],explanada,24,237)
  }
}
