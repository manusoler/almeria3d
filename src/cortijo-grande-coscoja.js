import { M } from './mesh.js'
import { offset } from './math.js'
import { edificio } from './fincas.js'
import { cartel, flores, isla, plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { escaparate, letrero, personalizar, tapas } from './zapillo-barrio-escaparates.js'
import { hueco, portales, vivienda } from './cortijo-grande-viviendas.js'

const cal=0xfff8ec,arena=0xefe1c5,azul=0x255872,turquesa=0x21979a
const p=(u,v)=>offset([1735,658],u,v,-.111)

function fisioterapia(m,t,w,h,detalle){
  const [,y]=escaparate(m,w,h,detalle,cal,0x57727a,0x435f68,(x,a,alto,s)=>{
    panel(m,x,.344,.073,a,1.255,0xc0e1dc,M.glass)
    panel(m,x,1.432,.087,a,.183,turquesa,M.metal)
    for(const v of [.683,.741,.802])panel(m,x,v,.094,a,.022,cal)
    if(detalle){
      letrero(m,s>0?'OSTEOPATÍA':'FISIOTERAPIA',x,1.183,.095,a*.793,.217,azul)
      for(const d of [-1,1])panel(m,x+d*a*.293,.18,.107,.041,alto-.187,cal,M.metal)
    }
  })
  letrero(m,'FISIOCAMPOS',0,y,.181,w*.586,.587,turquesa)
  for(const s of [-1,1]){
    panel(m,w*.366*s,y-.046,.18,.426,.108,azul)
    panel(m,w*.366*s,y-.208,.181,.099,.439,azul)
  }
  return true
}

function barquilla(m,t,w,h,detalle){
  tapas(m,t,w,h,detalle)
  if(!detalle)return true
  const x=-w*.265,y=1.469
  m.quad([x-.432,y,.166],[x+.389,y,.166],[x+.565,y+.181,.166],[x-.527,y+.181,.166],cal)
  for(const s of [-1,1]){
    const a=[x+.017*s,y+.211,.166],b=[x+.451*s,y+.211,.166],c=[x+.017*s,y+.688,.166]
    m.tri(a,s>0?b:c,s>0?c:b,s>0?cal:0xd9be83,M.cloth)
  }
  return true
}

// Dos alas de la misma finca convergen en una caja acristalada. Los
// antepechos de las terrazas alternan paños de fábrica y tubos de aluminio.
function terraza(m,x,y,paso,alto,k){
  const w=paso-.225,h=alto-.31
  panel(m,x,y+.019,.015,w,h,0x7d6354,M.plaster)
  hueco(m,x,y+.133,w*.691,h*.838,k,true)
  const d=.976
  m.box(x,y-.027,.479,w+.196,.221,d,cal,M.marble)
  m.box(x,y+.284,.878,w,.432,.161,k%5?arena:0xd0966d,M.plaster)
  for(const a of [.648,.751,.854,.961])panel(m,x,y+a,d,w,.047,azul,M.metal)
  for(const s of [-1,0,1])panel(m,x+w*.31*s,y+.496,d+.018,.062,.479,azul,M.metal)
  if(k%7===1){
    const r=w*.442
    m.quad([x-r,y+h-.75,d],[x+r,y+h-.75,d],[x+r,y+h,.079],[x-r,y+h,.079],azul,M.cloth)
    panel(m,x,y+h-.911,d,w*.884,.162,azul,M.cloth)
  }
}

function ala(m,{w,h,n,nivel,paso,k},detalle){
  const mod=Math.max(2,Math.round(w/5.79)),ancho=w/mod
  if(!detalle){
    panel(m,0,nivel+.051,.016,w-.429,h-nivel-.21,cal,M.veranda,[0,0,mod*.5,n*.25])
    return
  }
  for(let i=0;i<mod;i++){
    const u=(i+.5-mod*.5)*ancho
    for(let j=0;j<n;j++){
      const y=nivel+j*paso,q=k+i*14+j*101
      if(i%3===1){
        panel(m,u,y,.016,ancho-.483,paso,arena)
        for(const s of [-1,1])hueco(m,u+s*ancho*.195,y+.973,1.438,1.524,q+s,true)
        panel(m,u,y+.176,.048,ancho-.497,.109,cal)
      }else terraza(m,u,y,ancho,paso,q)
    }
  }
  for(let i=0;i<=mod;i++){
    const x=(i-mod*.5)*ancho
    m.box(x,(h+nivel)/2,.465,.196,h-nivel,.982,cal,M.plaster)
  }
  m.box(0,h-.097,.495,w+.18,.291,1.013,cal,M.marble)
}

function promocion(m,b,city,detalle,frente,tienda){
  const real=!!city.survey
  return vivienda(m,b,city,detalle,0xdac6af,0xe0b097,paño=>{
    const {w,i,base,nivel,h,wall,n,paso}=paño
    const principal=i===frente || real && i===5
    wall(-w/2,w/2,nivel,h,0xffe6d3,M.brick)
    if(real && i===4){
      panel(m,0,nivel,.033,w-.379,h-nivel,azul,M.window)
      for(let j=0;j<n;j++)panel(m,0,nivel+paso*j,.064,w-.37,.274,cal,M.metal)
      for(let j=-1;j<=1;j++)panel(m,j*w*.227,nivel,.068,.122,h-nivel,cal,M.metal)
      panel(m,0,nivel-.705,.056,w-.482,.608,azul,M.metal)
      letrero(m,'PLAZA COSCOJA',0,nivel-.393,.081,w*.692,.446)
      portales(m,b,i,w,base,nivel-.699,detalle,null,true)
      return
    }
    if(principal || real && (i===2 || i===6))
      portales(m,b,i,w,base,nivel,detalle,principal && tienda)
    else if(w>5){
      const bajos=Math.max(1,Math.floor(w/4.116))
      panel(m,0,base-.137,.021,w-.636,nivel-base-.021,0xb9c0bd,M.shutter,[0,0,w,nivel-base])
      if(detalle)for(let j=0;j<=bajos;j++)panel(m,(j/bajos-.5)*(w-.484),base-.137,.042,.37,nivel-base+.082,arena)
    }
    if(principal)ala(m,paño,detalle)
    else if(w>3){
      const ncol=Math.max(1,Math.round(w/3.721))
      panel(m,0,nivel+.059,.024,w-.267,h-nivel-.053,cal,M.veranda,[0,0,ncol*.5,n*.25])
      if(detalle)for(let j=0;j<=n;j++)
        panel(m,0,nivel+paso*j-.136,.043,w,.14,cal)
    }
    panel(m,0,nivel-.259,.086,w,.244,cal,M.marble)
  })
}

function plazaInterior(site,borde){
  const {tree}=site
  solado(site,borde,0xeacdac,M.paving,.029)
  ribbon(site,borde,.229,0x99624d,M.tile,.046,true)
  for(const [x,z,r] of [[-1.487,11.8,1.431],[3.432,12.41,1.328],[4.897,3.126,1.016],
    [4.296,-6.387,1.037],[4.462,-11.376,1.154]]){
    isla(site,[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],0x819d58,.082)
    if(r>1.3)flores(site,[x-.785,z+.618],[x+.841,z+.674],0xe8a567)
  }
  ribbon(site,[[-4.267,-2.359],[15.678,-2.331],[15.414,2.447],[-4.392,2.496]],.246,0xa2705a,M.tile,.039)
  for(const [x,z,a] of [[3.478,-3.366,Math.PI],[1.613,3.556,0],[1.349,9.561,Math.PI],[5.718,9.482,Math.PI]])
    tree(x,z,'bench',.874,a)
  cartel(site,1.51,-8.231,1.576,'PLAZA COSCOJA','CALLE NOGAL',azul)
}

export function coscoja(world){
  const {city}=world,real=!!city.survey
  if(real){
    personalizar(city,[[1839.789,617.384,'Fisiocampos',fisioterapia],[1828.261,597.78,'La Barquilla',barquilla]])
    edificio(city,{real:[1855.505,634.73,3],nombre:'',portalPropio:true,
      dibuja:(m,b,c,d,i)=>promocion(m,b,c,d,i)})
    plaza(world,{real:[...p(100,-12),-.111],borde:[[-4.421,-30.712],[-2.228,-30.641],
      [17.684,-2.227],[17.819,3.485],[-3.187,31.523],[-4.795,31.529]]},plazaInterior,38,243)
  }else{
    for(const [local,title,modelo] of [[[1845.556,625.88,2],'Fisiocampos',fisioterapia],
      [[1854.177,593.202,3],'La Barquilla',barquilla],[[1871.564,599.986,3]]])
      edificio(city,{local,nombre:'',portalPropio:true,
        dibuja:(m,b,c,d,i)=>promocion(m,b,c,d,i,modelo && {title,modelo})})
  }
  vistaBarrio(city,'Cortijo Grande',{key:'Coscoja',description:'Las terrazas de la plaza Coscoja',
    access:real?p(97.482,-12.58):p(97.074,-19.67),face:real?p(118.39,-12.068):p(106,-18.751),
    pitch:real?-.161:-.176,hour:15.876,aliases:['Fisiocampos','La Barquilla']})
}
