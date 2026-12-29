import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfff0cc,negro=0x292529,barro=0x7d3b37,laton=0xd4a462

// Una mesa alta por toldo. Las copas y la carta quedan al abrigo del
// vuelo de lona. Todo el centro y las dos filas de estrellas quedan libres.
function mesa(m,detalle){
  m.post(0,0,1.097,.088,.236,negro,M.metal,10)
  m.post(0,.067,1.097,.941,.041,negro,M.metal,8)
  m.post(0,1.003,1.097,.064,.412,negro,M.iroko,14)
  if(!detalle)return
  for(const s of [-1,1]){
    const x=s*.581
    for(const i of [-1,1])for(const j of [-1,1])
      m.tube([x+i*.167,-.04,1.06+j*.166],[x+i*.124,.727,1.06+j*.124],.021,.021,negro,M.metal,5)
    m.box(x,.728,1.06,.332,.069,.336,negro,M.iroko)
    m.box(x,.352,1.178,.314,.03,.042,laton,M.metal)
    m.post(s*.188,1.068,1.195,.132,.052,0xedc799,M.glass,8,.06)
  }
  m.box(0,1.191,.964,.187,.246,.042,negro,M.metal)
  paño(m,0,1.197,.991,.164,.206,cal)
}

function toldo(m,detalle){
  for(const s of [-1,1]){
    m.quad([0,2.978,.161],[s*1.449,2.978,.161],[s*1.449,2.596,1.824],[0,2.596,1.824],cal,M.cloth)
    m.tri([s*1.449,2.978,.161],[s*1.449,2.596,1.824],[s*1.449,2.596,.161],0xdfc79f,M.cloth)
    m.tube([0,2.453,.146],[s*1.401,2.597,1.813],.022,.022,laton,M.metal,6)
  }
  paño(m,0,2.506,1.825,2.903,.191,cal,M.cloth)
  letters(m,'LA CLÁSICA',[0,2.499,1.836],[1,0],.923,.106,barro)
  if(detalle)for(let i=-6;i<=6;i++)
    m.ellipsoid(.222*i,2.419,1.824,.114,.046,.017,cal,M.cloth,8,4)
}

function cristal(m,puerta,detalle){
  const w=puerta?1.64:1.381,y=puerta?0:.619
  m.box(0,1.56,.088,w+.173,3.376,.122,negro,M.iroko)
  paño(m,0,(y+2.812)/2,.155,w,2.812-y,0x513247,M.glass)
  if(detalle){
    paño(m,0,1.664,.162,w-.126,1.526,0x9d465a,M.grocers,[.572,.196,.802,.582])
    for(let i=-2;i<=2;i++){
      const u=i*.241,h=2.315+(i%2?.103:0)
      m.post(u,h,.168,2.801-h,.009,laton,M.metal,5)
      m.ellipsoid(u,h,.174,.059,.069,.038,i%2?0xfdab61:0xffe6aa,M.lamp,7,5)
      m.box(u,.781,.182,.027,.441,.047,laton,M.metal)
    }
  }
  for(const s of [-1,1]){
    m.box(w*.495*s,1.484,.162,.065,3.114,.093,negro,M.iroko)
    if(puerta)m.box(s*.113,1.151,.252,.035,.614,.071,laton,M.metal)
  }
  m.box(0,1.41,.176,.059,3.183,.074,negro,M.iroko)
  for(const h of [.496,1.023,2.633])m.box(0,h,.18,w,.065,.092,negro,M.iroko)
}

function local(m,t,w,h,detalle){
  const d=w/3
  for(const s of [-1,1])m.at(pose(s*d,0,0),()=>{
    cristal(m,false,detalle)
    toldo(m,detalle)
    mesa(m,detalle)
  })
  cristal(m,true,detalle)
  // El nombre se lee tanto desde el teatro como en la banderola que
  // asoma por encima de las mesas al llegar desde Marqués de Heredia.
  m.box(0,3.231,.232,3.368,.686,.184,negro,M.iroko)
  for(const s of [-1,1])m.box(0,3.231+s*.302,.339,3.318,.023,.023,laton,M.metal)
  letters(m,'LA CLÁSICA',[0,3.223,.341],[1,0],2.922,.379,cal,null,M.backlit)
  m.box(1.191,1.864,.123,.253,.29,.097,negro,M.metal)
  letters(m,'4',[1.191,1.864,.181],[1,0],.163,.187,cal)
  const l=-1.482
  m.box(l,3.574,.758,.051,.056,1.526,negro,M.metal)
  m.box(l,3.216,1.046,.129,.598,.963,negro,M.iroko)
  for(const s of [-1,1])m.at(pose(l,3.213,1.046,s*Math.PI/2),()=>{
    letters(m,'LA',[0,.115,.071],[1,0],.274,.152,laton,null,M.backlit)
    letters(m,'CLÁSICA',[0,-.077,.071],[1,0],.866,.137,cal,null,M.backlit)
  })
  return true
}

export function laClasica(city,b){
  const {w,yaw}=frente(contorno(b),3)
  const n=Math.round(w/3.5),d=w/n,centro=(Math.floor(n/2)+.5)*d
  const t=alta(city,b,3,centro-1.5*d,centro+1.5*d,'pub','La Clásica','4',local,'Calle Poeta Villaespesa')
  if(!t)return
  t.nombres=['Pub La Clásica','Sala La Clásica','La Clásica Almería']
  t.aliases='Copas frente al Teatro Cervantes Paseo de la Fama'
  for(const s of [-1,1]){
    city.solid(...offset(t.wall,s*d,1.06,yaw),1.515,.824,yaw,1.263)
    const p=offset(t.wall,s*d,1.021,yaw)
    city.fixture(p,city.land.base(...p)+2.474,.455)
  }
}
