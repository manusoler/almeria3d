import { patioMontoya } from './jardin-pakyta.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { bounds, offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const blanco=0xffefdf,cal=0xf0ddca,nogal=0x503125,castaño=0x6a4839
const pardo=0x42281f,teja=0x9d5436,vidrio=0x364448,oro=0xd4ac70
const planta=4.291,piso=7.205,alero=10.187

// El escudo se ve de perfil desde Gerona y de frente desde la Circular.
function escudo(m,x,y){
  m.ellipsoid(x,y,.066,.328,.473,.101,oro,M.marble,12,7)
  m.ellipsoid(x,y,.145,.218,.314,.063,0xbd8f52,M.marble,10,6)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    m.ellipsoid(x+.324*Math.sin(a),y+.468*Math.cos(a),.111,.079,.081,.061,oro,M.marble,6,3)
  }
  for(const s of [-1,1]){
    m.tube([x+s*.075,y+.314,.109],[x+s*.391,y+.537,.081],.055,.091,oro,M.marble,6)
    m.box(x+s*.072,y,.214,.038,.266,.042,oro,M.marble)
  }
  for(const h of [-.571,.617])m.ellipsoid(x,y+h,.091,.143,.131,.079,oro,M.marble,8,4)
}

function baranda(m,x,y,z,w,h,detalle){
  m.box(x,y,z/2,w,.117,z+.076,castaño,M.iroko)
  for(const cota of [.076,h])m.box(x,y+cota,z,w,.071,.092,pardo,M.iroko)
  if(detalle){
    const n=Math.ceil(w/.149)
    for(let i=0;i<=n;i++)m.box(x+(w-.091)*(i/n-.5),y+h/2,z,.06,h,.053,nogal,M.iroko)
    for(const s of [-1,1])m.box(x+s*(w/2-.046),y+h,z/2,.095,.075,z,nogal,M.iroko)
  }else paño(m,x,y+h/2,z,w,h,nogal,M.rail,[0,0,w,1])
}

function hueco(m,x,y,w,h,detalle,cerrado){
  ventana(m,x,y+h/2,.066,w,h,pardo,vidrio,detalle,2,true)
  if(cerrado){
    paño(m,x,y+h/2,.184,w-.113,h-.129,nogal,M.shutter,[0,0,w,h*1.263])
    m.box(x,y+h/2,.208,.052,h,.057,pardo,M.iroko)
  }
  baranda(m,x,y,.312,w+.239,.317,detalle)
}

function mensula(m,x,y){
  for(let j=0;j<3;j++){
    m.box(x,y-.067*j,.22-j*.032,.224-j*.041,.076,.537-j*.071,castaño,M.iroko)
  }
}

// Balcón central, solana bajo el hastial y paños de entramado de madera.
function fachada(m,w,detalle,ala){
  const centros=ala?[-1.88,1.88]:[-4.599,0,4.599]
  for(const [j,x] of centros.entries()){
    hueco(m,x,planta+.554,1.356,1.984,detalle,j!==1 || ala)
    if(!ala && j===1){
      ventana(m,0,piso+1.228,.078,2.409,2.416,pardo,vidrio,detalle,4,true)
      baranda(m,0,piso,.864,3.988,.893,detalle)
      if(detalle){
        for(let i=-3;i<=3;i++)m.box(i*.519,piso-.147,.391,.131,.197,.997,nogal,M.iroko)
        m.box(0,piso-.716,.963,1.043,3.516,.061,0xe5ddd4,M.cloth)
        paño(m,0,piso-.62,1.013,.893,1.956,0xf6d8b7,M.painting,[.03,.024,.299,.486])
        letters(m,'ARTE',[0,piso+.621,1.032],[1,0],.894,.424,pardo)
        letters(m,'ALMERÍA',[0,piso-1.959,1.032],[1,0],.884,.24,pardo)
      }
    }else{
      ventana(m,x,piso+1.41,.054,1.538,1.91,pardo,vidrio,detalle,3)
      if(ala && j===1)paño(m,x,piso+1.41,.143,1.401,1.842,nogal,M.shutter,[0,0,1.4,2.6])
      m.box(x,piso+.426,.096,2.926,.819,.316,blanco,M.plaster)
      m.box(x,piso+.85,.205,3.117,.106,.287,castaño,M.iroko)
      if(detalle)for(let k=-2;k<=2;k++)m.box(x+k*.582,piso+.434,.257,.117,.845,.087,castaño,M.iroko)
    }
  }
  for(const y of [piso-.068,alero-.599])m.box(0,y,.09,w,.167,.194,castaño,M.iroko)
  const n=ala?2:3
  for(let i=0;i<=n;i++){
    const x=(w-.248)*(i/n-.5),pie=i%2?piso-1.354:planta+.794
    m.box(x,(alero+pie)/2,.244,.359,alero-pie,.552,blanco,M.plaster)
    mensula(m,x,pie-.031)
  }
  if(detalle)for(let i=0;i<=n*5;i++){
    const x=w*(i/(n*5)-.5)
    m.box(x,alero-.34,.075,.121,.661,.132,castaño,M.iroko)
    if(i%5)m.box(x,piso-.181,.125,.146,.191,.339,castaño,M.iroko)
  }
}

function cubierta(m,detalle){
  // El cuerpo derecho avanza un metro. Los dos faldones llegan al
  // mismo caballete, con vuelos diferentes sobre las dos galerías.
  const z=-7.057
  const a=[-10.488,alero,-12.79],b=[-10.488,alero,-2.529],f=[3.692,alero,-2.011]
  const g=[3.692,alero,-1.081],j=[13.091,alero,-.759],k=[13.091,alero,-12.79]
  const iz=[-5.708,alero+2.04,z],p=[3.692,alero+2.04,z],der=[8.205,alero+2.04,z]
  m.quad(b,f,p,iz,teja,M.tile,[0,0,6.37,2.442])
  m.tri(f,g,p,teja,M.tile)
  m.quad(g,j,der,p,teja,M.tile,[0,0,4.82,2.442])
  m.tri(j,k,der,teja,M.tile)
  m.quad(k,a,iz,der,teja,M.tile,[0,0,9.97,2.44])
  m.tri(a,b,iz,teja,M.tile)
  for(const [l,r] of [[a,iz],[b,iz],[iz,der],[j,der],[k,der],[f,p],[g,p]])
    m.tube(l,r,.103,.106,0xc2714c,M.plaster,6)
  for(const [l,r] of [[a,b],[b,f],[g,j],[j,k],[k,a]]){
    m.tube(l,r,.085,.085,cal,M.plaster,6)
    if(!detalle)continue
    const n=Math.ceil(Math.hypot(l[0]-r[0],l[2]-r[2])/.212)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      m.ellipsoid(l[0]+(r[0]-l[0])*t,alero+.073,l[2]+(r[2]-l[2])*t,.094,.069,.094,teja,M.plaster,5,3)
    }
  }
  const u=-2.774,d=4.548,v=-1.228
  const l=[u-d,alero,v],r=[u+d,alero,v],c=[u,alero+2.106,v]
  m.tri(l,r,c,blanco,M.plaster)
  m.box(u,alero-.037,v-.673,d*2,.124,1.425,nogal,M.iroko)
  for(const s of [-1,1]){
    const p=(t,b)=>[u+d*t*s,alero+2.106*(1-t),b]
    m.quad(p(0,v+.607),p(1,v+.607),p(1,z),p(0,z),teja,M.tile,[0,0,2.14,2.614])
    m.tube(p(0,v+.609),p(1,v+.609),.117,.129,cal,M.plaster,6)
    for(let i=0;i<6;i++){
      const t=(i+.5)/6,h=(1-t)*2.107
      m.box(u+d*s*t,alero+h/2,v,.153,h,.21,castaño,M.iroko)
      if(detalle)m.box(u+d*s*t,alero+h-.069,v+.056,.136,.173,1.08,nogal,M.iroko)
    }
  }
  m.box(u,alero-.017,v,d*2,.162,.26,nogal,M.iroko)
  m.box(3.069,alero+1.031,-8.284,.62,3.392,.73,blanco,M.plaster)
  m.box(3.069,alero+2.737,-8.284,.764,.158,.868,pardo,M.iroko)
}

function altos(m,b,city,detalle){
  const {x,z,yaw}=b.montoya
  m.at(pose(x,city.land.base(...b.datum),z,yaw),()=>cubierta(m,detalle))
  return volumen(m,b,city,blanco,({i,w,wall})=>{
    wall()
    if(w<2.1)return
    if(i===1 || i===3)fachada(m,w,detalle,i===3)
    else if(i===0){
      hueco(m,-.087,planta+.286,1.33,2.607,detalle,true)
      escudo(m,w*.294,7.452)
      for(const x of [-3.627,-1.774,1.548,3.926]){
        const h=Math.abs(x)<2?7.147:5.203
        m.box(x,(alero+h)/2,.241,.287,alero-h,.471,blanco,M.plaster)
        mensula(m,x,h)
      }
    }else{
      const n=Math.round(w/3.422)
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        hueco(m,x,planta+.343,1.438,2.133,detalle,j%3===0)
        ventana(m,x,piso+1.246,.048,1.526,1.52,nogal,vidrio,detalle,3)
      }
    }
    m.box(0,alero-.051,.251,w+.221,.143,.963,cal,M.marble)
    if(detalle){
      const n=Math.round(w/.551)
      for(let j=0;j<n;j++)m.box(w*((j+.5)/n-.5),alero-.194,.461,.127,.148,1.18,nogal,M.iroko)
    }
  },alero,teja)
}

function baja(m,b,city,detalle){
  const {suelo}=b.montoya
  return volumen(m,b,city,blanco,({i,w,low,wall})=>{
    wall()
    if(w<1.46)return
    paño(m,0,(low+suelo)*.5,.042,w,suelo-low,0xc7ab85,M.ashlar)
    const n=i===2?5:i===0?7:3,d=w/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*d,puerta=(i===2 || i===0) && j===(n-1)/2
      const y=puerta?(i===2?suelo:-.353):suelo+.554,h=planta-y-.638
      const ancho=puerta?2.287:1.425
      ventana(m,x,y+h/2,.053,ancho,h,nogal,vidrio,detalle,puerta?4:3,true)
      if(puerta){
        paño(m,x,y+.301,.158,ancho,.653,nogal,M.iroko)
        for(const s of [-1,1]){
          m.box(x+s*.056,y+h/2,.144,.085,h,.081,castaño,M.iroko)
          m.box(x+s*.123,y+1.26,.205,.048,.357,.076,oro,M.metal)
        }
      }
      if(detalle && !puerta){
        for(const s of [-1,1])paño(m,x+s*.876,y+h*.51,.098,.349,h+.027,pardo,M.shutter,[0,0,.4,h])
      }
    }
    if(i!==2)m.box(0,planta-.211,.129,w,.156,.327,nogal,M.iroko)
  },planta,teja)
}

// En el plano aproximado el Banco de España ocupa la manzana al pie
// del Paseo. La casa y los dos jardines caben al oeste de la Circular.
function fincaLocal(city){
  const x=28.85,z=555.981,yaw=-Math.PI/2
  const p=(u,v)=>offset([x,z],u,v,yaw)
  if(!city.site(...p(-3.8,-10),39,46,yaw,0))return []
  function cuerpo(plano,datos){
    const points=plano.map(q=>p(...q))
    city.addBuilding({points,type:'museum',name:'Casa doña Pakyta',...datos},bounds(points))
    return city.buildings.at(-1)
  }
  const b=cuerpo([[12.24,-11.89],[-12.24,-11.89],[-12.24,0],[12.24,0]],{height:planta,levels:1})
  b.plinth=true
  const t=cuerpo([[-9.32,-11.77],[-9.63,-3.59],[4.05,-3.13],[4.035,-2.15],[12.12,-1.8],[12.18,-11.83]],
    {height:alero,minHeight:planta,levels:2,datum:[b.cx,b.cz]})
  return [b,t]
}

export function casaMontoya(world){
  const {city}=world,parcelas=city.survey?
    city.blocks.cell(48.11,526.08).filter(b=>b.name==='Casa doña Pakyta'):fincaLocal(city)
  const b=parcelas.find(b=>b.plinth && !b.minHeight && !b.modelo)
  const t=b && parcelas.find(o=>o.datum?.[0]===b.cx && o.datum[1]===b.cz && !o.modelo)
  if(!t || contorno(b).length!==4 || contorno(t).length!==6)return false
  const [a,c]=contorno(b),f=frente(contorno(b),2)
  if(Math.abs(f.w-24.48)>.15 || city.survey && Math.hypot(f.x-50.46,f.z-520.62)>.15)return false
  const p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  // La huella baja engloba el porche. Retirar el muro hasta los pilares
  // de los pisos, manteniendo el lindero y la cota comunes de la parcela.
  const superior=contorno(t)
  b.points=b.outer=[a,c,p(-f.w*.5,-3.68),superior[2],superior[3],superior[4]]
  const suelo=city.survey?.972:.482
  b.montoya=t.montoya={...f,suelo}
  b.height=t.minHeight=planta
  t.height=alero
  b.modelo=baja
  t.modelo=altos
  patioMontoya(world,b,f,suelo)
  vistaBarrio(city,'Oliveros',{key:'Pakyta',description:'Museo de Arte Doña Pakyta',
    aliases:['Casa Vasca','Casa Montoya','Plaza Circular'],access:p(-15.675,11.947),
    face:p(-3.614,-2.16),pitch:-.202,hour:11.134})
  return true
}
