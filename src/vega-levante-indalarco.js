import { M } from './mesh.js'
import { along, distance, offset, TAU } from './math.js'
import { plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { letters } from './lettering.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'
import { maceta, paño, volumen } from './levante-arquitectura.js'
import { casaLibre } from './vega-levante-casas.js'

const origen=[7095.26,-730.14,-.4277],cal=0xf5f2e8,hierro=0x455356,oliva=0x2d5942
const aluminio=0xe6eaed,azul=0x285688

function modulo(m,b,city,detalle){
  const c=[oliva,azul,0x59818c,0x864939][b.seed&3]
  return volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    wall()
    paño(m,0,(base+low+.512)/2,.019,w,base+.512-low,0xc0ad99,M.ashlar)
    m.box(0,b.height-.09,.066,w+.138,.259,.173,0xe7d2ab,M.plaster)
    if(i===2){
      paño(m,-w*.182,base+1.106,.037,2.091,2.519,c,M.shutter)
      paño(m,w*.284,base+1.573,.038,1.437,1.367,0x355868,M.window)
      if(!detalle)return
      m.box(-w*.182,base+2.413,.138,2.352,.126,.284,cal,M.plaster)
      m.box(-w*.357,base+1.078,.101,.054,.317,.061,cal,M.metal)
      m.box(w*.284,base+.866,.116,1.558,.096,.257,cal,M.marble)
      paño(m,w*.284,base+1.573,.132,1.447,1.376,hierro,M.rail)
    }else if(i===0){
      paño(m,0,base+1.67,.033,w*.639,.836,c,M.shutter)
      if(detalle)m.box(0,base+2.18,.299,w*.76,.089,.614,0xe5d6bd,M.siding)
    }
  },b.height,0xbeb9ad)
}

// El vallado ocupa los lados del solar salvo en los dos accesos. La
// carretera y la pequeña vía que lo atraviesa tienen prioridad.
function valla(site,puntos){
  const {m,on,rect,city,p}=site
  for(const [i,a] of puntos.entries()){
    const b=puntos[(i+1)%puntos.length],l=distance(a,b)
    const n=Math.ceil(l/3.948),giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let k=0;k<n;k++){
      const c=along(a,b,(k+.5)/n)
      if(city.net.surface(...p(...c),l/n*.5+2.449))continue
      const u=along(a,b,k/n),v=along(a,b,(k+1)/n)
      const paño=(s,t,color,mat)=>m.quad(on(...u,s),on(...v,s),on(...v,t),on(...u,t),
        color,mat,[0,0,l/n*.53,1.363])
      const tope=c[1]>73?3.418:2.156
      paño(-.312,.319,0xc5b6a4,M.ashlar)
      paño(.319,tope,oliva,M.diamond)
      m.tube(on(...u,tope),on(...v,tope),.046,.046,oliva,M.metal,5,false)
      m.post(...on(...u,-.091),tope+.243,.067,oliva,M.metal,6)
      rect(...c,l/n,.165,tope,giro)
    }
  }
}

function circular(m,x,y,z,r,color){
  const p=i=>[x+Math.cos(i*TAU/24)*r,y+Math.sin(i*TAU/24)*r,z]
  for(let i=0;i<24;i++)m.tri([x,y,z],p(i),p(i+1),color,M.plaster,[0,0,1])
}

function diana({m,at,rect},u,v,i){
  at(u,v,Math.PI,()=>{
    const pino=0xa66c37
    for(const s of [-1,1]){
      m.tube([s*.673,-.116,.056],[s*.322,1.897,-.049],.072,.053,pino,M.iroko,6)
      m.tube([s*.592,-.161,-.873],[s*.322,1.807,-.049],.069,.048,pino,M.iroko,6)
      m.box(0,1.274+.659*s,-.013,1.57,.108,.157,pino,M.iroko)
    }
    m.box(0,1.289,.142,1.469,1.465,.257,0x7d7452,M.plaster)
    paño(m,0,1.293,.278,1.313,1.31,cal)
    for(const [j,color] of [0xdfd5c8,0x192331,0x388ac2,0xdf3439,0xffd546].entries()){
      const r=.609-j*.122,z=.288+j*.008
      circular(m,0,1.287,z,r,0x29302c)
      circular(m,0,1.287,z+.004,r-.009,color)
    }
    m.box(0,2.167,.137,.367,.253,.057,i%2?hierro:cal,M.plaster)
    letters(m,String(i+1),[0,2.166,.177],[1,0],.265,.218,i%2?cal:hierro)
  })
  rect(u,v,1.48,1.113,2.312)
}

function cubierta(site){
  const {m,h,rect,soffit,tree}=site
  const ancho=26.117,u=8.307,v=-25.171,base=h(u,v)
  const alto=base+3.377
  m.box(u,alto,v,ancho,.14,5.882,aluminio,M.siding)
  for(const t of [-1,1]){
    const z=v+t*2.514
    m.box(u,alto-.144,z,ancho,.18,.179,cal,M.metal)
    for(let j=0;j<=5;j++){
      const x=u+(j/5-.5)*(ancho-.511),y=h(x,z)-.162
      m.box(x,(alto+y)/2,z,.113,alto-y,.113,aluminio,M.metal)
      m.box(x,y+.328,z,.267,.507,.267,0xc5bcaa,M.ashlar)
      rect(x,z,.236,.227,alto-y)
      if(t===1)continue
      m.box(x,alto-.257,v,.143,.249,5.506,hierro,M.metal)
      if(j!==5)tree(x+2.513,z+.855,'bench',.926,Math.PI)
    }
  }
  soffit(u,v,ancho,5.91,alto-.254)
  for(const s of [-1,1]){
    const z=v+s*2.941
    m.box(u,alto-.106,z,ancho+.09,.357,.113,aluminio,M.metal)
    m.box(u,alto-.116,z+.096*s,7.248,.719,.083,azul,M.metal)
    letters(m,'CLUB INDALARCO',[u,alto-.105,z+.149*s],[s,0],6.78,.489,cal)
  }
  for(const x of [-3.614,18.994])maceta(m,x,h(x,-27.553)+.021,-27.553,.422)
}

function campo(site){
  const {m,h,tree}=site
  const pista=[[-5.948,-28.583],[22.856,-28.583],[22.856,78.322],[-2.81,77.813]]
  solado(site,pista,0xcdbca1,M.dirt,.016,5.734)
  const suelo=[[-4.831,-28.493],[21.472,-28.493],[21.472,-22.444],[-4.831,-22.444]]
  solado(site,suelo,0xd3c6b9,M.paving,.044)
  ribbon(site,suelo,.171,0xccc6b8,M.marble,.011,true,.066)
  cubierta(site)
  ribbon(site,[[-4.616,-18.767],[21.757,-18.767]],2.241,0x7b936b,M.turf,.034)
  ribbon(site,[[-4.616,-17.721],[21.757,-17.721]],.104,cal,M.stripe,.044)
  for(const [i,d] of [18,30,50,70,70,50,30,18].entries()){
    const x=-2.759+i*3.179
    diana(site,x,d-17.72,i)
    m.floor(x,h(x,-18.811)+.049,-18.811,.092,1.852,cal,M.stripe)
  }
  for(let i=0;i<15;i++){
    const v=-20.54+i*6.764
    tree(22.116,v,i%3?'cypress':'tree',4.141+.973*site.rng())
    tree(-4.857+.028*v,v,i%4?'cypress':'tree',5.942-.822*site.rng())
  }
}

export function* indalarco(world){
  const {city}=world,solar=city.solarIndalarco
  if(!solar)return
  const [x,z,a]=origen
  const puntos=solar.map(([u,v])=>offset([0,0],u-x,v-z,-a))
  for(let i=0;i<5;i++){
    const b=casaLibre(city,...offset(origen,-20.765+i*6.115,-47.352,a),5.933,7.045,a,1,'clubhouse')
    if(b){b.height=3.418+(i%3)*.286;b.modelo=modulo}
  }
  yield
  plaza(world,{real:origen},s=>valla(s,puntos),91,342)
  yield
  const {p}=plaza(world,{real:origen},campo,85,391)
  const vista={key:'Indalarco',description:'Venta Cabrera · Club Indalarco',
    aliases:'campo arco carretera Níjar',access:p(19.269,-4.096),face:p(22.813,6.318),pitch:.029,hour:11.547,
    carAccess:p(12.574,-37.278)}
  connectStreet(city,vista,p(12.622,-31.383),p(9.557,-29.991),p(9.593,-22.023))
  vistaBarrio(city,'La Cañada',vista)
  yield
}
