import { offset, pose, TAU } from './math.js'
import { M, UP, tint } from './mesh.js'
import { arcadeTop } from './architecture.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaeb,crema=0xe6d4ba,rosa=0xf6cbb2,piedra=0xc9ae8d,madera=0x422c21
const cristal=0x24414c,hierro=0x403930,marmol=0xe6ded0,bronce=0x536257

function recinto(x,z,a,w,d,ancho,fondo,n,nivel){
  const p=(u,v)=>offset([x,z],u,v,a)
  const ring=[p(-w/2,-d/2),p(w/2,-d/2),p(w/2,d/2),p(-w/2,d/2)]
  return {x,z,a,w,d,ancho,fondo,n,nivel,p,ring}
}

// El hueco incluye la galería. Los pilares se apoyan a unos tres metros
// de la pared del fondo, dejando sitio para pasar detrás de las arcadas.
const museo=recinto(-389.48,318.72,.245,22.17,20.87,16.186,15.163,5,-.285)
const hospicio=recinto(-428.18,320.15,.151,18.3,17.92,13.473,13.137,4,.216)
export const accesoMuseo=-7.754,radioMuseo=1.054
const fondoPaso=11.391

function entrada(city,b){
  const {x,z,yaw}=frente(contorno(b),14)
  const y=city.land.base(b.cx,b.cz),p=v=>offset([x,z],accesoMuseo,v,yaw)
  const nivel=city.land.base(...p(0))-y-.026
  return {x,y,z,yaw,p,nivel}
}

function laterales(patio,fn){
  const {p,ancho,fondo,d,w,n}=patio
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,l=i%2?fondo:ancho,r=(i%2?ancho:fondo)/2
    const fondoGaleria=(i%2?w:d)/2-r
    const pos=(u,v)=>p(...offset([0,0],u,v-r,a))
    fn({i,a,l,r,fondoGaleria,pos,paso:l/n})
  }
}

export function abrirPatio(city,b){
  const {y,yaw,p,nivel}=entrada(city,b)
  b.holes=[museo.ring]
  // El zaguán sólo viene abierto si el plano trae un camino que lo cruza.
  b.clearance??=3.1
  ;(b.passages??=[]).push({a:p(.372),b:p(-fondoPaso-.664),width:radioMuseo})
  const h=museo.nivel-nivel
  city.addStep(...p(-fondoPaso/2),radioMuseo*2,fondoPaso,yaw,y+nivel,(_,v)=>h*(.5-v/fondoPaso))
  city.addCeiling(...p(-fondoPaso/2),2*radioMuseo,fondoPaso,yaw,y+b.clearance)
  city.addCeiling(...p(-.215),2*radioMuseo,.469,yaw,y+nivel+3.263)
  const {x,z,w,d,a,n}=museo
  city.addStep(x,z,w,d,a,y+museo.nivel)
  laterales(museo,({a:turn,paso,fondoGaleria,pos,l})=>{
    const dir=a+turn
    for(let i=0;i<=n;i++)city.solid(...pos(-l/2+i*paso,-.215),.894,.902,dir,b.clearance+.376)
    city.addCeiling(...pos(0,-fondoGaleria/2),l+2*fondoGaleria,fondoGaleria+.554,dir,y+b.clearance)
  })
  for(const s of [-1,1])city.solid(...museo.p(.472*s,5.697),.519,.478,a,s===1?1.624:1.829)
  const vista={key:'PatioHospital',description:'MUREC · patio de las galerías',hour:13.21,
    access:museo.p(-.703,-3.143),face:museo.p(1.936,5.935),pitch:-.218}
  connectStreet(city,vista,p(2.127),p(-fondoPaso),museo.p(6.323,-6.223))
  vistaBarrio(city,'Casco histórico',vista)
}

// La segunda abertura, sobre el hospicio de poniente, es visible en la
// cubierta. No abre un atajo peatonal por el edificio administrativo.
export const huecosHospital=b=>[...b.holes,hospicio.ring]

function piso(m,patio,detalle){
  const {w,d,ancho,fondo}=patio
  m.floor(0,0,0,w+.022,d+.022,marmol,M.tile,[0,0,w/3.776,d/3.776])
  for(const signo of [-1,1]){
    m.floor(0,.006,signo*fondo/2,ancho+.563,.478,crema,M.marble)
    m.floor(signo*ancho/2,.006,0,.47,fondo-.478,crema,M.marble)
    if(detalle){
      m.floor(0,.009,signo*(fondo/2-.373),ancho-.693,.053,piedra,M.marble)
      m.floor(signo*(ancho/2-.372),.009,0,.048,fondo-.766,piedra,M.marble)
    }
  }
}

function columna(m,x,h,detalle){
  m.box(x,h*.5,-.316,.896,h,.694,cal,M.plaster)
  if(!detalle){
    paño(m,x,h/2,.081,.372,h,crema,M.ashlar)
    return
  }
  m.box(x,.182,.036,.568,.393,.419,crema,M.ashlar)
  m.post(x,.371,.086,h-.823,.189,piedra,M.marble,10,.149)
  m.box(x,h-.13,.014,.571,.294,.468,crema,M.ashlar)
  m.post(x,.374,.084,.093,.239,piedra,M.marble,8,.218)
  m.post(x,h-.486,.089,.144,.186,crema,M.marble,8,.231)
  m.post(x,h-.353,.089,.086,.242,piedra,M.marble,8,.247)
  m.box(x,h-.218,.054,.612,.092,.464,crema,M.marble)
}

function ventanaAlta(m,x,h,detalle){
  const b=h+.946,y=b+1.316,r=.448
  paño(m,x,(b+y)/2,.043,2*r,y-b,cristal,M.window)
  const n=detalle?8:4
  for(let i=0;i<n;i++){
    const p=j=>[x+Math.cos(j*Math.PI/n)*r,y+Math.sin(j*Math.PI/n)*r,.042]
    m.tri([x,y,.042],p(i),p(i+1),cristal,M.window,[0,0,1])
  }
  if(!detalle)return
  m.box(x,b-.05,.057,1.076,.105,.17,crema,M.marble)
  for(const s of [-1,1])m.box(x+s*r,y-.655,.054,.066,1.308,.061,madera,M.iroko)
}

function corredor(m,patio,i,paso,l,fondo,h,detalle){
  const {n}=patio,r=(paso-.896)/2
  // El intradós sigue el semicírculo. El reverso se ve desde la galería.
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*paso
    columna(m,x-paso/2,h,detalle)
    if(k===n-1)columna(m,l/2,h,detalle)
    const inicio=h-r-.461
    arcadeTop(m,x,inicio,.03,r,h,.696,0,cal,crema,detalle?12:5)
    if(detalle)m.at(pose(x,0,-.664,Math.PI),()=>{
      arcadeTop(m,0,inicio,0,r,h,.012,0,cal,crema,10)
    })
    ventanaAlta(m,x,h,detalle)
    if(patio===museo && i===0 && k===n-1)continue
    const puerta=k===Math.floor(n/2)
    const y=puerta?1.539:1.878,width=puerta?1.726:.947,alto=puerta?3.081:1.718
    paño(m,x,y,-fondo+.104,width+.18,alto+.219,puerta?crema:madera,M.plaster)
    paño(m,x,y,-fondo+.127,width,alto,cristal,M.window)
    if(detalle){
      m.box(x,y,-fondo+.158,.056,alto,.031,madera,M.iroko)
      m.box(x,y+.463,-fondo+.157,width,.044,.031,madera,M.iroko)
      if(!puerta)m.box(x,y-alto/2-.095,-fondo+.137,width+.375,.126,.284,crema,M.marble)
      if(puerta)m.box(x,y+alto/2+.189,-fondo+.139,width+.512,.163,.293,piedra,M.ashlar)
    }
  }
  const volado=l+fondo*1.927
  m.box(0,h+1.982,-fondo*.487,volado,3.964,fondo*.981,patio===museo?rosa:cal,M.plaster)
  m.box(0,h+.197,.086,l+.619,.403,.256,piedra,M.ashlar)
  if(!detalle)return
  m.box(0,h+.53,.052,l+.526,.301,.171,cal,M.plaster)
  m.box(0,h+3.364,.087,l+.681,.344,.182,cal,M.plaster)
  for(const y of [h-.044,h+.374,h+3.653])
    m.box(0,y,.145,l+.492,.143,.229,crema,M.marble)
  for(let k=0;k<=n;k++){
    const x=(k-n/2)*paso
    m.box(x,h+1.982,.082,.281,3.18,.107,piedra,M.ashlar)
    for(const y of [h+.732,h+3.27])m.box(x,y,.124,.389,.254,.156,crema,M.marble)
    m.box(x,h+4.267,-.397,.03,.912,.034,hierro,M.metal)
  }
  for(const y of [h+4.276,h+4.706])m.box(0,y,-.395,l+.619,.031,.034,hierro,M.metal)
  for(const s of [-1,1])m.post((l/2-.355)*s,0,.14,h+3.916,.065,0x714e3e,M.metal,6)
}

// Dos piezas de bronce originales, hechas con secciones que varían
// de eje y de sección en la vertical. El centro del patio queda libre.
function bronces(m){
  for(const s of [-1,1]){
    const x=.472*s,z=5.697,h=s===1?1.624:1.829
    m.box(x,.024,z,.521,.048,.475,0x4b4e49,M.metal)
    const p=(i,t)=>{
      const a=i*TAU/7+t*.672*s
      const w=.179+.076*Math.sin((t-.155)*TAU*1.274)+.059*t
      return [x+.088*Math.sin(t*TAU)*s+w*Math.cos(a),.045+t*h,z+w*.667*Math.sin(a)]
    }
    for(let i=0;i<7;i++){
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6
        m.quad(p(i,a),p(i,b),p(i+1,b),p(i+1,a),tint(bronce,.84+.036*i),M.metal)
      }
      m.tri([x,h+.153,z],p(i+1,1),p(i,1),bronce,M.metal)
    }
  }
}

export function patiosHospital(m,b,city,detalle){
  const {x,y,z,yaw,nivel}=entrada(city,b)
  m.at(pose(x,y,z,yaw),()=>{
    const p=(s,v,h)=>[accesoMuseo+s*radioMuseo,h,v]
    m.quad(p(-1,0,nivel),p(1,0,nivel),p(1,-fondoPaso,museo.nivel),p(-1,-fondoPaso,museo.nivel),
      marmol,M.tile,[0,0,.727,3.921],UP)
  })
  for(const patio of [museo,hospicio]){
    const {x,z,a,nivel}=patio
    m.at(pose(x,y+nivel,z,a),()=>{
      piso(m,patio,detalle)
      if(!detalle && patio===hospicio)return
      const ver=detalle && patio===museo
      laterales(patio,({a,r,l,i,paso,fondoGaleria})=>{
        const [u,v]=offset([0,0],0,-r,a)
        m.at(pose(u,0,v,a),()=>corredor(m,patio,i,paso,l,fondoGaleria,b.clearance-nivel,ver))
      })
      if(patio===museo)bronces(m)
    })
  }
}
