import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { edificio } from './fincas.js'
import { paño, cuarterones, volumen } from './levante-arquitectura.js'
import { cruz } from './portadas.js'

const ladrillo=0xefbc94,hueso=0xf6edd8,metal=0x433e37

function ceramica(m,x,y){
  m.box(x,y,.067,.657,.959,.092,hueso,M.porcelain)
  paño(m,x,y,.126,.599,.899,0x235585,M.porcelain)
  paño(m,x,y,.132,.529,.829,0xf5ebd7,M.porcelain)
  m.ellipsoid(x,y+.107,.142,.163,.219,.02,0x957953,M.plaster,12,8)
  m.ellipsoid(x,y+.098,.149,.112,.166,.022,0xd4ac70,M.plaster,10,6)
  for(let i=0;i<3;i++)paño(m,x,y-.186-i*.064,.137,.408-.064*i,.018,metal)
  const u=x-.622
  m.box(u,y+.823,.237,.049,.043,.517,metal,M.metal)
  m.post(u,y+.276,.399,.455,.107,0xffd697,M.lamp,6,.138)
  m.post(u,y+.716,.399,.124,.211,metal,M.metal,6,.046)
  m.post(u,y+.193,.399,.112,.097,metal,M.metal,6,.155)
}

function vidriera(m,x,y,w,h,detalle){
  paño(m,x,y,.046,w,h,metal,M.metal)
  const n=Math.max(1,Math.floor(w/.535)),colores=[0x275797,0xca6033,0xe9bf54,0x5ca4a7,0x42709a]
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    paño(m,u,y,.056,w/n-.083,h-.13,colores[j%5],M.window)
    if(detalle)m.box(u+w/(2*n),y,.184,.078,h+.177,.496,hueso,M.plaster)
  }
}

function nave(m,b,city,detalle){
  return volumen(m,b,city,ladrillo,({i,w,low,wall})=>{
    wall(-w/2,w/2,low,b.height,ladrillo,M.brick)
    m.box(0,b.height-.166,0,w+.123,.376,.372,hueso,M.plaster)
    if(w>2.917)vidriera(m,0,low+1.663,w-.579,1.479,detalle)
    if(i===2)cruz(m,.417,b.height,-.643,2.284)
  },b.height,0xd4b89d)
}

function templo(m,b,city,detalle,puerta){
  const top=b.height
  return volumen(m,b,city,ladrillo,({i,w,base,low,wall})=>{
    wall(-w/2,w/2,low,top,ladrillo,M.brick)
    m.box(0,top-.119,.046,w+.08,.277,.391,hueso,M.plaster)
    if(i!==puerta){
      if(w>3.74)vidriera(m,0,top-.865,w-.873,.846,detalle)
      return
    }
    const centro=.884
    for(let j=-1;j<2;j++){
      const u=centro+2.041*j
      m.box(u,base+1.183,.063,2.043,2.734,.142,metal,M.iroko)
      cuarterones(m,u,base-.162,.139,1.764,2.569,0x653c29,detalle)
    }
    for(const s of [-1,1]){
      m.box(centro+3.213*s,(low+top)*.5,.182,.264,top-low,.463,hueso,M.plaster)
      vidriera(m,.331*w*s,top-.943,3.291,1.179,detalle)
    }
    m.box(centro,top-.191,.634,8.205,.504,1.614,hueso,M.plaster)
    letters(m,'Parroquia del Espíritu Santo',[centro,top-.172,1.452],[1,0],7.625,.394,metal)
    if(detalle)ceramica(m,centro-4.221,base+1.534)
    if(!city.survey){
      m.box(0,top+1.53,-6.962,w-.646,3.067,9.166,ladrillo,M.brick)
      m.box(0,top+2.937,-6.962,w-.336,.379,9.516,hueso,M.plaster)
      m.at(pose(0,top,-2.38),()=>{
        vidriera(m,0,1.635,w-1.189,1.476,detalle)
        cruz(m,0,3,-.74,2.229)
      })
    }
  },top,0xe0cdb7)
}

export function espirituSanto(city){
  return edificio(city,{barrio:'Altamira',key:'Espiritu',nombre:'Parroquia del Espíritu Santo',
    real:[684.29,8.19,3,[.13,6.6,-.151]],local:[683.17,-27.16,1,[-.1,13.44,-.144]],
    aliases:['Tirso de Molina','Parroquia del Espíritu Santo'],alto:3.1,dibuja:templo,plantas:nave,hora:16.465})
}
