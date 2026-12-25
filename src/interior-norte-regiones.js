import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { arco, contorno, cuarterones, frente, libre, maceta, parcela, reja, volumen } from './levante-arquitectura.js'
import { oculo } from './portadas.js'
import { settleGarden } from './suelo.js'
import { panel } from './viviendas.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xf8f2de,almagra=0xb45239,albero=0xeecf8c,piedra=0xc6b08c
const hierro=0x42413b,oliva=0x46654a,añil=0x285678,cristal=0x3f5154

function celosia(m,x,y,z,w,c,detalle){
  panel(m,x,y-.236,z,w,.471,0x755449)
  const n=Math.max(2,Math.round(w/.412))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.quad([u,y-.221,z+.012],[u+w*.453/n,y,z+.012],[u,y+.221,z+.012],[u-w*.453/n,y,z+.012],c,M.plaster)
    if(detalle)m.quad([u,y-.112,z+.024],[u+w*.221/n,y,z+.024],[u,y+.112,z+.024],[u-w*.221/n,y,z+.024],0x83513d,M.plaster)
  }
}

function portal(m,u,y,c,detalle){
  panel(m,u,y-.236,.026,1.596,2.117,c,M.marble)
  oculo(m,u,y+1.858,.058,.614,c,0x48322b,detalle,true)
  arco(m,u,y+1.861,.189,.783,.086,piedra,12)
  if(detalle)for(let k=1;k<7;k++){
    const a=k*Math.PI/7
    m.tube([u,y+1.856,.112],[u+.599*Math.cos(a),y+1.856+.599*Math.sin(a),.112],.021,.021,hierro,M.metal,4)
  }
  cuarterones(m,u,y-.167,.039,1.198,2.033,oliva,detalle)
  m.box(u,y+1.859,.086,1.614,.069,.17,piedra,M.marble)
  m.box(u,y+2.736,.054,.283,.213,.166,piedra,M.marble)
}

function casas(m,b,city,detalle,frentes,n){
  const colores=[cal,0xf1dfbc,0xf7eed4,0xecc88a,0xf9f4e9,0xc66c4e]
  const color=colores[n%colores.length],cerco=n%3===0?cal:albero
  const plantas=Math.max(1,Math.round(b.height/3.37))
  return volumen(m,b,city,color,({i,w,base,low,wall})=>{
    wall()
    if(!frentes.includes(i))return
    const ancho=w/Math.max(1,Math.round(w/5.927))
    const c=n%3===0?0x9a735c:0xc2aa93
    panel(m,0,low,.011,w,base+.576-low,c,M.ashlar)
    m.box(0,base+.563,.036,w,.079,.123,piedra,M.marble)
    m.box(0,b.height-.161,.048,w,.261,.195,cerco,M.plaster)
    m.box(0,b.height-.043,.069,w,.096,.261,cal,M.marble)
    for(let j=0;j<w/ancho-.5;j++){
      const u=(j+.5)*ancho-w/2,s=(j+n)%2?1:-1
      portal(m,u-s*ancho*.237,base,cerco,detalle)
      for(let k=0;k<plantas;k++){
        const total=k?2:1,alto=k?1.147:1.393
        const y=k?b.height-(plantas-k)*3.147+1.324:base+1.657
        for(let l=0;l<total;l++){
          const x=u+s*(l?-1:1)*ancho*.232
          const d=Math.min(1.37,ancho*.237)
          panel(m,x,y-alto*.5-.124,.033,d+.283,alto+.253,cerco,M.plaster)
          ventana(m,x,y,.053,d,alto,n%3?oliva:añil,cristal,detalle)
          if(!detalle)continue
          if(k===0)reja(m,x,y,.17,d+.197,alto+.172,hierro)
          else if((n+l)%2===0){
            m.box(x,y-alto*.5-.071,.142,d+.417,.124,.403,cal,M.marble)
            for(const t of [-1,1])maceta(m,x+t*d*.26,y-alto*.5,.204,.123,almagra)
          }
        }
      }
      if(b.height-base>3.371)celosia(m,u+ancho*.217*s,base+2.854,.043,ancho*.348,cerco,detalle)
      if(detalle && n%2===0){
        const bajante=u+ancho*.453
        m.post(bajante,base+.169,.115,b.height-base-.234,.046,0x858573,M.metal,6)
      }
    }
    if(detalle && n%4===0){
      for(const s of [-1,1])m.box(s*(w/2-.109),b.height+.091,0,.243,.317,.255,cerco,M.plaster)
    }
  })
}

// Casas de una y dos alturas con la misma crujía estrecha a ambos lados
// de San Isidro. Los pasajes existentes conservan siempre su malla y gálibo.
export function casasRegiones({city}){
  const real=city.survey
  for(const b of city.blocks.near(1187,-549,58)){
    if(Math.hypot(b.cx-1187,b.cz+549)>58 || b.monument || !b.points || b.height>10)continue
    if((real?b.type!=='allotment_house':b.type!=='yes') || parcela(city,b.cx,b.cz,b.name)!==b)continue
    const puntos=contorno(b),fachadas=[]
    for(let i=0;i<puntos.length;i++){
      const {x,z,w,yaw}=frente(puntos,i)
      if(w<4.2)continue
      const r=city.net.nearest(x,z,{drive:true,radius:14})
      if(!r || r.d>8.5 || !city.net.surface(...offset([x,z],0,r.d,yaw),.415,true))continue
      fachadas.push(i)
    }
    if(fachadas.length){
      const n=Math.floor(Math.abs(33*b.cx+11*b.cz))
      b.modelo=(m,b,city,detalle)=>casas(m,b,city,detalle,fachadas,n)
    }
  }
  vistaBarrio(city,'Regiones Devastadas',{key:'CasasRegiones',description:'Casas de la calle San Isidro',
    access:real?[1211.36,-551.29]:[1199.96,-556.76],face:real?[1204.17,-544.216]:[1188.24,-547.81],
    pitch:real?-.118:-.042,hour:11.231})
}

function azulejo(m,x){
  m.box(x,1.973,.087,3.737,2.341,.108,piedra,M.marble)
  panel(m,x,.864,.154,3.601,2.223,añil,M.plaster)
  const p=(u,v,h)=>[x+u,v,h]
  for(const s of [-1,1]){
    m.quad(p(0,1.366,.169),p(1.186*s,1.596,.169),p(1.186*s,2.518,.169),p(0,2.347,.169),albero)
    m.quad(p(0,1.453,.175),p(1.093*s,1.667,.175),p(1.093*s,2.609,.175),p(0,2.379,.175),cal)
    for(let j=0;j<4;j++){
      const v=1.617+j*.186
      m.quad(p(.14*s,v,.187),p(.919*s,v+.153,.187),p(.919*s,v+.194,.187),p(.14*s,v+.041,.187),almagra)
    }
  }
  letters(m,'REGIONES',[x,1.168,.199],[1,0],2.804,.29,cal)
}

function aula(m,w,base,cara,detalle){
  m.box(0,3.612,.079,w,.138,.252,albero,M.plaster)
  m.box(0,3.792,.074,w,.153,.296,cal,M.marble)
  panel(m,0,base-.519,.017,w,.988,piedra,M.ashlar)
  for(const s of [-1,1]){
    const x=s*4.137
    ventana(m,x,1.778,.053,1.493,1.664,añil,cristal,detalle)
    if(detalle)reja(m,x,1.787,.197,1.65,1.76,hierro)
    celosia(m,x,2.982,.075,1.966,albero,detalle)
    m.box((w/2-.195)*s,1.614,.051,.365,4.099,.185,albero,M.marble)
  }
  if(cara===0){
    m.box(0,1.417,.075,4.213,4.513,.211,albero,M.plaster)
    panel(m,0,-.224,.204,2.316,2.022,0x4a372b)
    cuarterones(m,0,-.142,.214,2.165,1.939,añil,detalle)
    oculo(m,0,1.772,.219,1.109,cal,0x544036,detalle,true)
    for(let j=0;j<12;j++){
      const a=j*TAU/24
      m.tube([0,1.787,.27],[1.113*Math.cos(a),1.787+1.113*Math.sin(a),.27],.027,.023,cal,M.metal,5)
    }
    letters(m,'CENTRO SAN ISIDRO',[0,3.373,.218],[1,0],3.921,.293,añil)
    m.post(0,3.778,-3.229,.834,2.778,albero,M.plaster,16)
    m.post(0,4.492,-3.229,.173,2.94,cal,M.marble,20)
    m.ellipsoid(0,4.661,-3.229,2.766,2.266,2.766,cal,M.plaster,24,12)
    m.post(0,6.891,-3.229,.093,.233,albero,M.marble,12)
  }else if(cara===1)azulejo(m,0)
  else ventana(m,0,1.794,.049,1.592,1.713,añil,cristal,detalle)
}

function centro(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,wall,base})=>{
    wall()
    aula(m,w,base,i,detalle)
  })
}

function entorno({city,m,h,tree,rect,patch}){
  if(!city.survey){
    rect(0,0,12.78,13,3.863)
    m.box(0,1.617,0,12.78,4.474,13,cal,M.plaster)
    for(let i=0;i<4;i++){
      const a=-i*Math.PI/2,x=-Math.sin(a)*6.39,z=Math.cos(a)*6.5
      m.at(pose(x,0,z,a),()=>aula(m,i%2?13:12.78,h(x,z),i,true))
    }
  }
  patch(0,7.877,11.741,2.737,0xd9c298,M.paving)
  for(const u of [-2.947,2.947]){
    maceta(m,u,h(u,7.196)-.081,7.196,.357,almagra)
    rect(u,7.196,.581,.581,.688)
  }
  tree(9.383,-3.92,'palm',8.553)
  tree(9.741,.117,'bench',.906,-Math.PI/2)
}

export function centroIsidro(world){
  const {city}=world,real=city.survey
  // El antiguo eje de escuelas y equipamientos se evoca en el centro
  // junto a la iglesia con una cúpula encalada y un azulejo de libro abierto.
  const b=real&&parcela(city,1202.19,-496.52,'')
  if(real && !b || !real && !libre(city,1208,-500,12.911,13.164,-.127))return
  if(real)b.modelo=centro
  const first=city.streetProps.length
  forecourt(world,real?[1202.19,-496.52,-.13]:[1208,-500,-.127],entorno,17,245)
  settleGarden(city,first)
  vistaBarrio(city,'Regiones Devastadas',{key:'CentroIsidro',description:'Centro San Isidro · Calle Alta de la Iglesia',
    access:real?[1210.55,-480.124]:[1217,-488],face:real?[1201.158,-492.94]:[1207.176,-495.18],
    pitch:real?-.155:-.113,hour:15.423})
}
