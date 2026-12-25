import { M } from './mesh.js'
import { along, TAU } from './math.js'
import { frontage, prism } from './facade.js'
import { panel, windowFrame } from './viviendas.js'
import { letters } from './lettering.js'
import { parcela, cuarterones, volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'

const rosa=0xd49d89,piedra=0xe6bfaa,hueso=0xf5ebd7,hierro=0x433e3e
const bronce=0x71604c

function campana(m,x,y){
  m.box(x,y+.516,-.281,.922,.073,.065,hierro,M.metal)
  m.box(x,y+.526,-.287,.621,.37,.229,0x71452f,M.iroko)
  m.box(x,y+.723,-.279,.747,.124,.243,0x5b3826,M.iroko)
  for(const s of [-1,1])m.box(x+s*.193,y+.386,-.282,.039,.672,.289,hierro,M.metal)
  m.post(x,y+.187,-.278,.145,.143,bronce,M.metal,14,.063)
  m.post(x,y-.182,-.278,.404,.239,bronce,M.metal,14,.143)
  m.post(x,y-.334,-.278,.173,.341,bronce,M.metal,16,.209)
  m.post(x,y-.369,-.278,.045,.367,0x866d51,M.metal,16,.345)
  m.post(x,y-.373,-.278,.007,.302,0x2d2726,M.metal,16)
  m.post(x,y-.491,-.278,.225,.025,hierro,M.metal,6)
  m.ellipsoid(x,y-.489,-.278,.069,.081,.069,hierro,M.metal,6,4)
}

function medallon(m){
  // Relieve original para el paño blanco que mira a la bifurcación.
  const ovalo=(x,y,z,rx,ry,c)=>{
    const p=i=>[x+Math.cos(i*TAU/24)*rx,y+Math.sin(i*TAU/24)*ry,z]
    for(let i=0;i<24;i++)m.tri([x,y,z],p(i),p(i+1),c,M.plaster)
  }
  ovalo(0,6.11,.124,.935,1.58,0xb38b59)
  ovalo(0,6.11,.132,.892,1.51,0x38677a)
  ovalo(-.137,6.713,.149,.369,.41,0xeccf8c)
  ovalo(-.137,6.709,.157,.263,.304,0xdeb396)
  m.tri([-.706,5.201,.164],[-.222,6.508,.164],[.115,5.32,.164],0xefe2cf,M.plaster)
  m.tri([-.21,6.514,.173],[.58,5.239,.173],[-.328,5.026,.173],0xdae4dc,M.plaster)
  ovalo(.188,6.185,.184,.236,.241,0xe8c479)
  ovalo(.188,6.185,.19,.156,.168,0xf6d8b7)
  m.tri([-.296,5.616,.197],[.212,6.101,.197],[.496,5.751,.197],0x8db0b6,M.plaster)
  for(let i=0;i<13;i++){
    const a=TAU*i/13
    panel(m,Math.cos(a)*.807,6.086+Math.sin(a)*1.383,.205,.048,.048,0xe9d694)
  }
}

function portada(m,w,detail){
  cuarterones(m,0,-.213,.039,2.067,2.954,0x663b2b,detail)
  m.box(0,2.861,.043,w,.264,.316,piedra,M.plaster)
  m.box(0,6.166,.052,2.192,6.338,.093,hueso,M.plaster)
  for(const s of [-1,1])m.box(s*(w/2-.186),4.831,.047,.372,10.272,.352,piedra,M.plaster)
  if(detail){
    medallon(m)
    letters(m,'SAN JOSÉ',[0,8.558,.139],[1,0],1.904,.415,0x453b33)
    letters(m,'BARRIO ALTO',[0,8.148,.139],[1,0],1.834,.229,0x87674e)
    panel(m,0,3.396,.146,.094,.788,hierro)
    panel(m,0,3.864,.146,.482,.084,hierro)
  }
  for(const y of [9.671,12.137])m.box(0,y,-.132,w+.124,.274,.789,piedra,M.plaster)
  for(const n of [-1,0,1])m.box(n*(w/2-.134),10.904,-.163,n?.302:.153,2.362,.748,piedra,M.plaster)
  for(const s of [-1,1])campana(m,s*.652,10.802)
  m.box(0,12.572,.272,.128,3.669,.123,hierro,M.metal)
  m.box(0,13.418,.272,1.587,.133,.123,hierro,M.metal)
}

function nave(m,b,city,detail){
  const [a,d,c,e]=b.points
  const y=city.land.base(...along(d,c,.5))
  const f=along(d,a,.287),g=along(c,e,.287)
  // El lóbulo más alto se estrecha entre Mercurio y Sor Policarpa.
  // El fondo de la nave y el edificio social conservan cubiertas propias.
  prism(m,b.points,y-.561,y+7.385,rosa,M.plaster,0xc0a897)
  prism(m,[f,d,c,g],y+7.385,y+9.605,rosa,M.plaster,0xbba291)
  frontage(m,c,d,w=>portada(m,w,detail),y)
  for(const [p,q,side] of [[d,a,1],[e,c,-1]])frontage(m,p,q,w=>{
    const x=t=>side*(t-.5)*w
    for(const [u,v,h] of [[0,.287,9.608],[.287,1,7.387]]){
      const n=u===0?3:7
      for(const level of [2.361,h-.221])m.box(x((u+v)/2),level,.031,w*(v-u),.304,.185,piedra,M.plaster)
      for(let j=0;j<=n;j++){
        m.box(x(u+(v-u)*j/n),h/2,.055,.229,h,.213,piedra,M.plaster)
        if(j===n || !detail)continue
        const axis=x(u+(v-u)*(j+.5)/n),width=(v-u)*w/n
        panel(m,axis,2.536,.027,width-.338,h-2.95,0xcc907e,M.plaster)
        if(!u)continue
        if(j===3 || j===4){
          const base=city.land.base(...along(d,a,u+(v-u)*(j+.5)/n))-y
          cuarterones(m,axis,base-.137,.064,3.092,2.975,0x6a483d,true)
          m.box(axis,base+3.217,.62,width,.286,1.386,piedra,M.plaster)
          m.box(axis,base+3.387,.631,width+.145,.102,1.476,hueso,M.marble)
          letters(m,'PARROQUIA DE SAN JOSÉ',[axis,base+3.786,.069],[1,0],4,.335,0x5a4133)
        }else{
          panel(m,axis,1.362,.033,width-.298,.816,0x463f3e,M.window)
          for(let k=-2;k<=2;k++)panel(m,axis+k*.86,1.357,.037,.061,.825,0x91837c)
          for(let k=-2;k<=2;k++)panel(m,axis+k*.538,5.603,.047,.134,1.138,0x754e47)
        }
      }
    }
  },y)
  return true
}

function parroquia(m,b,city,detail){
  return volumen(m,b,city,0xf0cdac,({w,wall})=>{
    wall()
    for(const h of [3.13,6.277,9.43,12.592,15.486]){
      m.box(0,h,.062,w+.116,.193,.23,piedra,M.plaster)
      const n=Math.floor(w/3.67)
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        if(detail)windowFrame(m,x,h-2.336,.052,1.662,1.417,j*19+h*100|0,true,0xe5ddd7)
        else panel(m,x,h-2.336,.051,1.662,1.417,0x525a61,M.window)
      }
    }
  })
}

export function sanJoseBarrioAlto(world){
  const {city}=world,b=parcela(city,629.73,-538.85,'Iglesia de San José')
  if(!b || b.points.length!==6)return
  b.modelo=nave
  b.height=13.486
  const anexo=parcela(city,634,-562.74,'Centro Social Parroquia San José')
  if(anexo)anexo.modelo=parroquia
  vistaBarrio(city,'Barrio Alto',{key:'SanJose',description:'Espadaña de San José · Sor Policarpa',
    access:[612.136,-504.893],face:[614.12,-514.71],pitch:-.412,hour:11.54})
}
