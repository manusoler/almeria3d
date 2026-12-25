import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { precinct, fence } from './precinct.js'
import { court, stands, floodlight } from './molinos-deporte.js'
import { playground, schoolBasket } from './courts.js'
import { longRectangle } from './sports-plan.js'
import { libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'

const azul=0x126489,verde=0x225d59,blanco=0xf5f2e7,arena=0xdec697,metal=0xa3a8a6
const largo=63.43,fondo=35.18,cancha=37.42,banda=19.544

function servicios(m,b,city,detail){
  return volumen(m,b,city,blanco,({i,w,base,wall})=>{
    wall()
    paño(m,0,base+.34,.049,w,.827,verde,M.porcelain)
    paño(m,0,b.height-.272,.046,w,.321,azul,M.metal)
    if(w<2.117)return
    const n=Math.max(1,Math.floor(w/2.624)),dx=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*dx
      if(j===0 && w>3 && i%2===0){
        paño(m,u,base+1.079,.077,1.461,2.284,azul,M.metal)
        if(detail)m.box(u+.479,base+1,.134,.058,.312,.101,metal,M.metal)
      }else{
        paño(m,u,base+1.773,.081,1.553,.579,0x405664,M.window)
        if(detail)for(const s of [-1,1])m.box(u+s*.268,base+1.761,.119,.067,.577,.097,blanco,M.metal)
      }
    }
    if(!detail || w<13.716)return
    m.box(0,b.height-.015,.171,w+.416,.179,.722,metal,M.metal)
    // Los dos bloques de vestuarios llevan sendas hileras de placas en cubierta.
    if(i>1)return
    const span=Math.min(18.868,w-2.116)
    m.quad([-span/2,3.239,0],[span/2,3.239,0],[span/2,3.937,-2.713],[-span/2,3.937,-2.713],
      0x25445c,M.photovoltaic,[0,0,14,2])
    for(let i=0;i<6;i++)m.box((i-2.5)*span/6,3.493,-2.525,.094,.822,.145,metal,M.metal)
  },b.height,arena)
}

function tenis(site){
  const {m,block,point,step,city,a,part}=site
  m.box(0,-.478,0,largo,.997,fondo,0x377965,M.plaster)
  step(0,0,largo,fondo,.026)
  // La acera de Támesis mantiene la rasante de la calle. Cuatro peldaños
  // conectan la puerta de poniente con esa cota sin mover el borde del vial.
  for(let i=0;city.survey && i<4;i++){
    const u=-largo*.5-(i+.5)*.381,t=.026-(i+1)*.164
    m.box(u,t-.32,0,.382,.64,4.323,arena,M.marble)
    m.box(u-.155,t+.005,0,.064,.013,4.321,blanco,M.tile)
    step(u,0,.382,4.323,t+.003)
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const u=i*15.835
    const [x,z]=point(u,0)
    m.at(pose(u,0,0),()=>court(m,0xba6145))
    city.courts.push({kind:'tennis',x,z,yaw:a,s:1,w:5.485,d:11.885,clay:true})
    step(u,0,10.97,23.77,.04)
    block(u,0,12.888,.115,1.093)
    for(const s of [-1,1])block(u+7.548*s,0,.461,2.049,.577)
    for(const s of [-1,1])m.at(pose(u,1.817,s*17.335,s<0?0:Math.PI),()=>{
      m.box(0,0,0,1.156,1.094,.106,azul,M.metal)
      letters(m,String(i+2.5),[0,0,.063],[1,0],.971,.853,blanco)
    })
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const v=s*17.461,u=t*31.599
      fence(site,[u,v],[t*2.761,v],verde,arena,false,.282,2.938)
      fence(site,[u,s*17.273],[u,s*2.291],verde,arena,false,.264,2.314)
      floodlight(site,t*15.839,s*15.952,10.864,s<0?0:Math.PI,2,2)
      part(t*2.309,v,.214,.214,3.683,m=>m.box(0,1.725,0,.174,4.016,.181,verde,M.metal))
    }
    m.at(pose(0,0,s*17.453,s<0?0:Math.PI),()=>{
      m.box(0,3.452,0,5.742,.989,.154,azul,M.metal)
      letters(m,'JAIRÁN · COSTACABANA',[0,3.438,.097],[1,0],5.452,.356,blanco)
      letters(m,'CLUB DE TENIS',[0,3.438,-.097],[-1,0],4.727,.397,blanco)
    })
    site.soffit(0,s*17.453,5.69,.184,2.945)
    stands(site,s*8.114,-19.861,0,10.948,2,azul,true)
    for(const u of [-12.839,12.839])site.tree(u,s*19.128,'palm',7.144)
  }
  for(const u of [-25.242,-21.027,19.718,24.972])site.tree(u,-21.36,'tree',5.13)
}

function cartel(m,nombre){
  m.box(0,0,0,6.239,1.193,.114,azul,M.metal)
  for(const s of [-1,1]){
    m.box(0,.587*s,.066,6.233,.051,.041,blanco,M.metal)
    // Bandas de la pista, el mar y la playa.
    for(const [x,c] of [[2.494,0x49b8a7],[2.726,0xedc480],[2.958,0xe06b4d]]){
      const a=s*x
      m.quad([a-.157,-.554,.065],[a+.013,-.554,.065],[a+.157,.551,.065],[a-.013,.551,.065],c,M.metal)
    }
  }
  letters(m,nombre,[0,0,.084],[1,0],4.471,.758,blanco)
}

function polideportiva(site){
  const {m,city,a,point,block,step}=site
  playground(m,cancha,banda,false,{court:0x287a98,border:0xc67757,key:0x4ca998})
  const [x,z]=point(0,0)
  const w=cancha*.5,d=banda*.5
  city.courts.push({kind:'school',x,z,yaw:a,s:1,w,d,y:site.y+schoolBasket.floor,
    rim:w-schoolBasket.inset,rimY:site.y+schoolBasket.y})
  step(0,0,cancha+2.32,banda+1.66,schoolBasket.floor)
  for(const s of [-1,1]){
    block(s*(w+.557),0,1.196,3.131,2.137)
    block(s*(w+1.303),0,.227,.221,3.489)
    fence(site,[s*20.382,-10.492],[s*20.382,10.492],verde,arena,false,.284,3.448)
    m.at(pose(s*20.382,1.751,0,s*Math.PI*.5),()=>{
      for(const x of [-5.773,5.773])m.at(pose(x,0,.259),()=>cartel(m,x<0?'GARONA':'COSTACABANA'))
    })
    for(const t of [-1,1]){
      fence(site,[s*20.181,t*10.468],[s*2.469,t*10.468],verde,arena,false,.221,2.171)
      floodlight(site,s*14.839,t*11.017,9.546,t<0?0:Math.PI,2,2)
    }
  }
}

function parcelaPista(world,origin,w,d,render){
  const [x,z,a]=origin,{city}=world
  if(!libre(city,x,z,w,d,a))return
  // En el plano real las cinco pistas comparten cota. Las dos manzanas
  // del plano local se nivelan por separado y conectan a pie llano.
  precinct(world,origin,[w,d],[0,0,w,d],null,null,render,
    {anchor:[x,z,1,a],level:city.survey?3.73:null,margin:city.survey?2.732:1.168,distance:356})
  return (u,v)=>offset(origin,u,v,a)
}

function* parcelas(city){
  if(!city.survey)return [[7235,845,1.52],[7228,732,1.52]]
  const campos=[]
  let index=0,polideportivo
  for(const area of city.map.areas){
    if(++index%1024===0)yield
    if(area.kind!=='pitch' || area.points.length>8)continue
    const [x,z]=area.points[0]
    if(x<7000 || x>7130 || z<150 || z>240)continue
    const {w,d,rot,center}=longRectangle(area.points)
    if(!center)continue
    const a=rot-Math.PI*Math.round(rot/Math.PI)
    if(w>12 && w<19 && d>35 && d<38)campos.push([...center,a])
    if(w>23 && w<26 && d>39 && d<43)polideportivo=[...center,a+Math.PI*.5]
  }
  if(campos.length!==4 || !polideportivo)return
  for(const q of [[7045.49,180.545],[7059.62,172.755],[7117.975,155.515],[7123.425,184.715],[7119.86,192.335]]){
    const b=parcela(city,...q,'')
    if(b?.type==='public')b.modelo=servicios
  }
  const ref=campos.sort((a,b)=>a[0]-b[0])[1]
  return [[...offset(ref,9.577,0,ref[2]),ref[2]],polideportivo]
}

export function* jairan(world){
  const {city}=world
  const ubicacion=yield* parcelas(city)
  if(!ubicacion)return
  const [origin,polideportivo]=ubicacion
  const p=parcelaPista(world,origin,largo,fondo,tenis)
  if(p)vistaBarrio(city,'Costacabana',{key:'Jairan',description:'Pistas de tenis de Jairán',
    access:p(14.381,3.985),face:p(6.175,-2.831),pitch:.122,hour:15.61})
  yield
  const q=parcelaPista(world,polideportivo,40.44,21.611,polideportiva)
  if(q)vistaBarrio(city,'Costacabana',{key:'Garona',description:'Polideportiva de la calle Garona',
    access:q(11.374,-.021),face:q(19.113,-1.023),pitch:-.026,hour:15.61})
}
