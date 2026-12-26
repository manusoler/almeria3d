import { ramo } from './comercios-norte-escaparates.js'
import { giroOrbera, orbera } from './ejes-centro.js'
import { nuevoQuiosco } from './quioscos-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { TAU } from './math.js'
import { M } from './mesh.js'

const acero=0x50575b,marfil=0xfff5df,laton=0xd6ac60,carbon=0x272d2f
const radio=.261,altura=1.797,fondo=.204
const lados=[-1,1]

function relojes(m,detalle){
  m.tube([0,altura,.071],[0,altura,.157],radio+.041,radio+.041,laton,M.metal,24)
  m.tube([0,altura,.159],[0,altura,.173],radio,radio,marfil,M.plaster,24)
  if(!detalle)return
  for(let j=0;j<12;j++){
    const a=TAU*j/12,c=Math.cos(a),s=Math.sin(a),l=j%3?.195:.174
    m.tube([c*l,altura+s*l,.187],[c*.226,altura+s*.226,.187],.011,.011,carbon,M.metal,4,false)
  }
  for(const s of lados)for(let k=0;k<2;k++){
    const y=1.232+k*.541
    m.box(s*.967,y-.207,.172,.948,.054,.308,0x76513b,M.iroko)
    m.box(s*.967,y-.044,.13,.928,.279,.184,marfil,M.plaster)
    for(let i=0;i<4;i++){
      const x=s*(.619+i*.23),d=(i+k)%2
      m.box(x,y-.052,.236,.071,.276,.027,d?0x86453a:carbon,M.metal)
      m.tube([x,y,.246],[x,y,.281],.075,.075,d?laton:0xb8b8b8,M.chrome,9)
      m.tube([x,y,.282],[x,y,.294],.057,.057,i%2?carbon:0x384f68,M.plaster,9)
    }
  }
}

function flores(m,detalle){
  for(let j=0;j<2;j++){
    const y=.754+j*.733
    m.box(0,y-.041,.173,2.973,.07,.372,0xc9996e,M.iroko)
    if(detalle)for(let i=-2;i<=2;i++)ramo(m,.574*i,y,2+i+j)
  }
}

function llaves(m,detalle){
  const fondo=0x37534d
  for(const s of lados){
    m.box(s*.979,1.576,.109,1.019,1.291,.082,fondo,M.metal)
    if(detalle)for(let k=0;k<4;k++){
      const y=2.094-.285*k
      m.box(s*.979,y+.042,.156,.935,.027,.039,acero,M.metal)
      for(let j=0;j<7;j++){
        const x=s*.979+(j-3)*.131,col=(j+k)%3?laton:0xbfc4c1
        m.post(x,y-.182,.181,.159,.017,col,M.metal,4)
        m.ellipsoid(x,y-.024,.179,.046,.054,.018,col,M.metal,7,3)
        m.box(x+.019,y-.168,.181,.043,.039,.023,col,M.metal)
      }
    }
  }
  m.box(0,1.194,.127,.749,.51,.092,0x414844,M.metal)
  m.box(0,1.957,.164,.811,.42,.119,marfil,M.plaster)
  letters(m,'COPIAS',[0,2.035,.232],[1,0],.72,.16,fondo)
  letters(m,'DE LLAVES',[0,1.884,.232],[1,0],.756,.14,fondo)
  if(detalle){
    m.box(.237,.964,.288,.428,.229,.354,0x708586,M.metal)
    m.box(.193,1.158,.213,.186,.244,.193,acero,M.metal)
    m.tube([.158,1.261,.254],[.158,1.261,.46],.091,.089,laton,M.metal,9)
  }
}

function regalos(m,detalle){
  const color=[0xb65448,0x4c8791,0xd19339,0x8870a2,0xa6335d,0x50876d]
  for(let j=0;j<3;j++){
    const y=.832+j*.443
    m.box(0,y,.191,2.953,.043,.301,marfil,M.metal)
    if(!detalle)continue
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.484,h=.196+.044*((j+i)%3)
      m.box(x,y+h/2+.021,.211,.392,h,.183,color[(i+j*2)%6],M.cloth)
      paño(m,x,y+h*.54,.307,.051,h,0xfacd8d,M.cloth)
      paño(m,x,y+h*.73,.309,.378,.037,marfil,M.cloth)
      m.box(x,y+h+.031,.221,.417,.047,.208,color[(i+j*2+3)%6],M.cloth)
    }
  }
}

// En el Mercado el K-45 queda entre los dos ramales a pie, más allá
// de la rampa del aparcamiento. El K-60 ya estaba frente al Apolo.
const puestos=[
  {u:63.387,v:5.146,nombre:'Relojería Troyano',rotulo:'TROYANO',color:0x23415c,exponer:relojes,alias:'Joyería'},
  {u:157.877,v:9.111,nombre:'Flores de Boda',rotulo:'FLORES DE BODA',color:0x274c44,exponer:flores,alias:'Floristería'},
  {u:209.694,v:5.731,nombre:'Kiosko Las Llaves',rotulo:'LAS LLAVES',color:0x37534d,exponer:llaves,alias:'Copias Cerrajería',numero:'22'},
  {u:307.896,v:5.175,nombre:'Tararí Ke Te Ví',rotulo:'TARARÍ KE TE VÍ',color:0x953e54,exponer:regalos,alias:'Regalos Tararí que te vi'}
]

export function quioscosOrbera(world){
  const {city}=world
  for(const puesto of puestos){
    const {u,v,exponer}=puesto,p=orbera(u,v)
    const f=nuevoQuiosco(city,p,giroOrbera,{...puesto,calle:'Calle Rambla Obispo Orberá'})
    if(f && exponer===relojes)
      world.clock(f.x,city.land.base(...p)+altura,f.z,fondo,f.yaw,radio)
  }
}
