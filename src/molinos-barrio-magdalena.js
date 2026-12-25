import { M, tint } from './mesh.js'
import { offset, pose } from './math.js'
import { contorno, frente, parcela, reja, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { panel } from './viviendas.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const rosa=0xd38c79,torre=0xe6a28d,teja=0xbb6f61,borde=0xe3a18a,cal=0xf5ebd6
const madera=0x5c3326,hierro=0x4c3a36,laton=0xd4a75e,vidrio=0x534848

// Lamas de cerámica en las dos caras de cada esquina del campanario.
// Los huecos se intercalan para que la celosía no se confunda con una reja.
function celosia(m,x,y,z,w,h,detalle){
  panel(m,x,y,z,w,h,0x684940)
  if(!detalle)return
  const cols=4,filas=Math.ceil(h/(w/4))
  const ancho=w/cols,alto=h/filas
  for(let i=0;i<cols;i++){
    const u=x+ancho*(i+.5-cols/2)
    for(let j=0;j<filas;j++){
      const v=y+alto*j
      panel(m,u,v,z+.046,ancho,.049,teja)
      panel(m,u-ancho/2,v,z+.053,.049,alto,borde)
      const k=(i+j)%2?1:-1
      panel(m,u+k*ancho*.157,v+alto*.246,z+.061,.067,alto*.716,torre)
      panel(m,u,v+alto*.374,z+.068,ancho,.073,torre)
      panel(m,u-k*ancho*.153,v,z+.063,.063,alto*.399,borde)
    }
  }
}

function campana(m,x,y,z,detalle){
  panel(m,x,y-.931,z,1.385,1.827,0x533832)
  if(!detalle)return
  m.post(x,y-.162,z+.23,.579,.326,0x99713d,M.metal,10,.164)
  m.post(x,y-.346,z+.23,.214,.461,0xb38748,M.metal,10,.327)
  m.post(x,y-.518,z+.23,.209,.057,hierro,M.metal,6)
  m.box(x,y+.569,z+.221,1.361,.237,.261,madera,M.iroko)
  for(let i=-5;i<=5;i++)m.box(x+i*.128,y,z+.779,.039,1.859,.041,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(x,y+.896*s,z+.411,1.427,.053,.866,hierro,M.metal)
    for(let j=0;j<4;j++)m.box(x+s*.676,y,z+.096+j*.165,.049,1.812,.061,hierro,M.metal)
  }
}

function campanario(m,x,detalle){
  // El cuerpo más alto queda adelantado hacia la carretera del Mamí.
  m.at(pose(x,0,-3.111),()=>{
    m.box(0,12.631,0,6.639,14.427,6.237,torre,M.plaster)
    m.box(-1.591,16.801,1.503,3.456,10.837,3.231,tint(torre,.961),M.plaster)
    for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
      const z=j%2?3.323:3.124
      const bajo=j===0?7.636:8.488
      for(const s of [-1,1]){
        const u=s*1.541
        celosia(m,u,bajo,z,2.38,4.099,detalle)
        celosia(m,u,12.916,z,2.38,3.577,detalle)
        celosia(m,u,17.119,z,2.38,1.991,detalle)
        if(detalle)m.box(u,bajo-.069,z+.038,2.507,.117,.141,borde,M.marble)
      }
      if(j<2)campana(m,j===0?-1.527:1.518,20.913,z+.033,detalle)
    })
  })
}

function retablo(m,x,y,z){
  m.box(x,y,z,.849,1.113,.086,cal,M.marble)
  panel(m,x,y-.521,z+.063,.769,1.043,0x274670)
  m.ellipsoid(x,y+.207,z+.098,.175,.174,.017,laton,M.plaster,10,5)
  m.ellipsoid(x,y+.179,z+.127,.104,.115,.013,0xd99061,M.plaster,10,5)
  for(const s of [-1,1]){
    m.tri([x,y+.161,z+.117],[x+s*.301,y-.323,z+.117],[x,y-.293,z+.117],s<0?cal:0x79a7be,M.plaster)
    for(let j=0;j<7;j++)panel(m,x+s*.331,y-.482+j*.135,z+.079,.047,.061,cal)
  }
  m.box(x,y+.911,z+.143,.059,.059,.316,hierro,M.metal)
  m.post(x,y+.719,z+.283,.189,.184,laton,M.metal,8,.066)
  m.post(x,y+.653,z+.283,.077,.064,0xffd5a5,M.lamp,7)
}

function puerta(m,u,v,detalle){
  const w=5.748
  m.at(pose(u,v,0),()=>{
    panel(m,0,-.496,.033,w,6.526,0x82493e)
    m.box(0,6.089,.075,w+.421,.266,.294,borde,M.plaster)
    for(const s of [-1,1]){
      m.box(s*w/2,2.813,.074,.285,6.619,.289,borde,M.plaster)
      const x=-.361+s*.814
      m.box(x,1.662,.074,1.601,3.996,.144,madera,M.iroko)
      if(detalle){
        for(let i=-4;i<=4;i++)panel(m,x+i*.163,.054,.157,.022,3.333,0x3e241e)
        for(let i=0;i<4;i++)for(const y of [.419,1.164]){
          const a=x+(i-1.5)*.352
          m.quad([a-.087,y,.188],[a,y-.086,.188],[a+.087,y,.188],[a,y+.09,.188],0x34221c,M.metal)
        }
        m.box(-.361+s*.174,1.251,.212,.064,.677,.114,laton,M.metal)
      }
      const t=3.651
      panel(m,x,t,.142,1.568,1.873,0x3e2420)
      for(let j=0;j<2;j++){
        panel(m,x+(j-.5)*.76,t+.078,.161,.677,1.739,j===0?0x839d78:0x7787a7,M.window)
      }
      m.box(x,t+1.348,.178,1.712,.167,.083,madera,M.iroko)
      m.box(x,t+.924,.179,.149,1.896,.081,madera,M.iroko)
      m.box(x-s*.323,t+.691,.179,.764,.161,.089,madera,M.iroko)
    }
    if(detalle)retablo(m,1.981,2.159,.066)
  })
}

function nave(m,v,x,w,detalle){
  puerta(m,x,v,detalle)
  for(const s of [-1,1]){
    for(let j=0;j<(w>20?4:3);j++){
      const u=x+s*(3.897+1.221*j)
      panel(m,u,v+1.506,.036,.817,4.678,vidrio,M.window)
      if(detalle){
        reja(m,u,v+3.841,.112,.909,4.819,hierro)
        for(let k=0;k<6;k++)m.box(u,v+1.826+k*.808,.129,1.059,.028,.064,hierro,M.metal)
      }
    }
  }
}

function dependencias(m,u,w,base,detalle){
  const n=Math.floor(w/4.16)
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5)
    ventana(m,x,base+5.298,.052,j%2?1.174:2.364,1.396,teja,0xddd4c4,detalle,2)
    const ancho=j%3===0?.82:2.136
    panel(m,x,base+1.071,.041,ancho,1.574,hierro,M.window)
    if(detalle)reja(m,x,base+1.805,.092,ancho+.063,1.572,hierro)
  }
}

function fachada(m,b,city,detalle,sector){
  const completo=sector==='todo'
  return volumen(m,b,city,rosa,({i,w,low,base,wall})=>{
    wall()
    if(w<2.8)return
    panel(m,0,low,.021,w,base+.399-low,teja,M.plaster)
    m.box(0,b.height-.237,.043,w,.169,.145,borde,M.plaster)
    if(i===(completo?7:3)){
      if(completo || sector==='campanas'){
        const u=completo?11.797:0
        campanario(m,u,detalle)
        panel(m,u,base-.17,.073,5.092,3.687,hierro,M.metal)
        for(let j=-4;j<=4;j++)panel(m,u+j*.528,base-.17,.093,.027,3.688,0x715450)
        if(detalle)letters(m,'SANTA MARÍA MAGDALENA',[u,base+3.945,.118],[1,0],6.046,.373,cal)
        for(const s of [-1,1])celosia(m,u+s*1.538,base+4.622,.042,2.329,2.551,detalle)
      }
      if(completo){
        nave(m,base,-14.655,24.931,detalle)
        dependencias(m,21.679,13.004,base,detalle)
        dependencias(m,2.591,10.311,base,detalle)
      }else if(sector==='nave')nave(m,base,0,w,detalle)
      else if(sector==='salas')dependencias(m,0,w,base,detalle)
    }else if(completo && i===1){
      nave(m,base,12.92,23.827,detalle)
      dependencias(m,-11.338,30.715,base,detalle)
    }else if(w>7){
      dependencias(m,0,w-.418,base,detalle)
    }
  },b.height,0xc4836b)
}

export function magdalena({city}){
  const real=city.survey
  const sedes=real?[[2230.48,-746.28,'todo','Iglesia Parroquial de Santa María Magdalena']]:
    [[2210.4,-755.3,'nave'],[2225.02,-765.01,'campanas'],[2239.94,-774.13,'salas']]
  const bloques=sedes.map(([x,z,,nombre])=>parcela(city,x,z,nombre||''))
  if(bloques.some(b=>!b))return
  for(let j=0;j<bloques.length;j++){
    const b=bloques[j],sector=sedes[j][2]
    b.height=8.138
    b.modelo=(m,b,city,detalle)=>fachada(m,b,city,detalle,sector)
  }
  const {x,z,yaw}=frente(contorno(bloques[real?0:1]),real?7:3)
  const p=(u,v)=>offset([x,z],u,v,yaw)
  vistaBarrio(city,'Los Molinos',{key:'Magdalena',description:'Santa María Magdalena · Campanario',
    access:real?p(20.939,12.549):p(-8.471,17.817),face:p(real?11.76:.343,-1.638),pitch:real?-.412:-.347,hour:15.523})
}
