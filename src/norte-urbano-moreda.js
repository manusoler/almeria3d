import { M } from './mesh.js'
import { offset } from './math.js'
import { letters } from './lettering.js'
import { maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { plaza, solado } from './plazas.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { placaCalle } from './norte-urbano-casas.js'

const blanco=0xfff9ea,azul=0xb1d9fa,mar=0x5f93b9,hoja=0x415e71,hierro=0x6a726d
const casas=[
  [-255.17,-313.19,0,1],[-249.35,-311.76,2,1],
  [-256.78,-307.18,1],[-251.17,-306.17,2],
  [-258.18,-301.29,4],[-253.07,-300.09,5]
]

function puerta(m,u,nivel,c,detalle){
  m.box(u,nivel+1.029,.026,1.079,2.27,.079,blanco,M.plaster)
  paño(m,u,nivel+1.015,.079,.915,2.164,c,M.iroko)
  if(!detalle)return
  for(let i=0;i<4;i++){
    const y=nivel+.254+i*.473
    paño(m,u,y,.09,.741,.409,0x394751)
    paño(m,u,y,.102,.697,.378,c,M.iroko)
  }
  m.box(u,nivel+.983,.123,.048,.118,.049,blanco,M.metal)
  m.box(u+.332,nivel+1.118,.128,.107,.079,.056,0xc0ad67,M.metal)
  m.box(u,nivel+.027,.093,1.124,.126,.184,0xd4bea5,M.marble)
}

function hueco(m,x,y,detalle,barrotes=true){
  ventana(m,x,y,.033,1.027,1.325,blanco,0x56717d,detalle,2,true)
  if(barrotes && detalle)reja(m,x,y,.151,1.084,1.379,hierro)
}

function vivienda(realce,lateral,indice){
  return (m,b,city,detalle)=>volumen(m,b,city,blanco,({i,x,z,w,yaw,base,low,wall})=>{
    const c=indice%3?azul:0x96c7ed
    wall(-w/2,w/2,low,b.height,i===realce?c:blanco)
    if(i!==realce && i!==lateral)return
    const suelo=u=>base+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
    m.box(0,b.height-.083,.045,w+.022,.147,.162,blanco,M.plaster)
    const y=base+.539
    paño(m,0,(y+low)/2,.019,w,y-low,0xd3cfc6,M.ashlar)
    const x0=indice%2?-.235*w:w*.231
    if(i===realce && w>3.18)puerta(m,x0,suelo(x0),indice%2?hoja:mar,detalle)
    const u=i===realce?-x0:0
    hueco(m,u,suelo(u)+1.437,detalle)
    if(i===lateral && !indice && detalle)placaCalle(m,-w/2+.817,suelo(-w/2)+2.611,'MOREDA')
    if(b.height-base>5.621){
      for(const s of [-1,1])hueco(m,s*w*.232,b.height-1.771,detalle,false)
      m.box(0,b.height-3.117,.012,w,.111,.152,blanco,M.plaster)
    }
    if(!detalle || i!==realce)return
    const extremo=w/2-.157
    m.post(extremo,low,.095,b.height-low,.053,0x878d88,M.metal,6)
    for(let j=0;j<4;j++)m.post(extremo,base+.345+j*1.044,.095,.051,.068,hierro,M.metal,7)
    maceta(m,u,suelo(u)+.101,.146,.119,indice%2?0xa92e7a:0xdb3e31)
    if(indice<4)maceta(m,-.151,2.183+base,.129,.117)
  },b.height,0xaa654d)
}

// El patio es en realidad un callejón de poco más de un metro de ancho.
// Los tiestos son de pared. No hay postes ni nuevas colisiones en el suelo.
export function patioMoreda(world){
  const {city}=world
  if(!city.survey)return
  for(const [j,[x,z,i,lado]] of casas.entries()){
    const b=parcela(city,x,z,'')
    if(b)b.modelo=vivienda(i,lado,j)
  }
  plaza(world,{real:[-251.609,-315.676,.266]},site=>{
    const {m,p,soffit}=site
    solado(site,[[-.679,2.346],[.771,2.346],[.564,15.832],[-.642,15.832]],0xd7d0bc,M.paving,.073,1.931)
    m.box(.048,2.756,2.618,1.486,.289,.308,blanco,M.plaster)
    soffit(.048,2.618,1.486,.308,2.607)
    paño(m,.046,2.754,2.788,1.199,.219,0x325d81,M.porcelain,[0,0,6,1])
    letters(m,'PATIO MOREDA',[.046,2.754,2.796],[1,0],1.091,.141,blanco)
    letters(m,'PATIO MOREDA',[.046,2.754,2.45],[-1,0],1.091,.141,hoja)
    for(let j=0;j<19;j++){
      const u=.749-.076*j,y=3.015+.092*Math.cos(.782*j)
      m.ellipsoid(u,y,2.621,.151,.117,.163,0x456036,M.grass,5,3)
      if(j%2)m.ellipsoid(u,y+.013,2.739,.102,.076,.094,j%3?0xb02867:0xde5888,M.plaster,5,3)
    }
    for(let k=0;k<2;k++){
      const z=5.197+k*5.894
      let anterior
      for(let j=0;j<=12;j++){
        const x=(j-6)*.122,y=3.198-Math.sin(j*Math.PI/12)*.542+k*.278,v=z+.046*(j%3)
        if(anterior)m.tube(anterior,[x,y,v],.019,.021,0x557139,M.plaster,4,false)
        anterior=[x,y,v]
        if(j%3)m.ellipsoid(x+.043,y-.052,v,.094,.084,.093,0x577639,M.grass,5,3)
        if(j%4===0)m.ellipsoid(x,y-.067,v,.067,.067,.067,0xcb4477,M.plaster,6,3)
      }
    }
    vistaBarrio(city,'La Hoya',{
      key:'PatioMoreda',description:'El Santo · Patio Moreda',access:p(.028,2.463),
      face:p(0,12.137),pitch:-.093,hour:14.071,streetGate:p(.011,-1.276),carAccess:p(7.783,-1.351)
    })
  },18,146)
}
