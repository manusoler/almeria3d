import { M } from './mesh.js'
import { along, distance, offset, pose } from './math.js'
import { edificio } from './fincas.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { arboles, plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { letrero } from './zapillo-barrio-escaparates.js'

const cal=0xfffaed,acero=0x456376,gris=0xa3adae,verde=0x247557,vidrio=0x375261
const p=(u,v)=>offset([1735,658],u,v,-.111)

// Los talleres se ensanchan por tramos. Cada banda de lucernarios toma
// como referencia el eje de su propia nave, de oeste a este.
function cubierta(m,b,city,detalle){
  if(!detalle)return
  const pts=contorno(b),y=city.land.base(b.cx,b.cz)+b.height
  const naves=city.survey?[[5,4,7,6],[3,2,9,8],[1,0,11,10]]:[[0,3,2,1]]
  for(const [a,d,c,e] of naves){
    const l=along(pts[a],pts[e],.5),r=along(pts[d],pts[c],.5)
    const largo=distance(l,r),ancho=distance(pts[a],pts[e])-.887
    const [x,z]=along(l,r,.5),giro=Math.atan2(r[1]-l[1],r[0]-l[0])
    m.at(pose(x,y,z,giro),()=>{
      const filas=city.survey?4:2
      for(let j=0;j<filas;j++){
        const v=ancho*((j+.5)/filas-.5)
        m.box(0,.091,v,largo-.917,.159,ancho/filas-.131,j%2?0xa58077:0xb29386,M.siding)
        const huecos=Math.max(2,Math.round(largo/5.732))
        for(let i=0;i<huecos;i++){
          const u=largo*((i+.5)/huecos-.5)
          m.box(u,.184,v,1.744,.246,1.288,gris,M.metal)
          m.floor(u,.319,v,1.564,1.112,0xa9d0d5,M.glass)
        }
      }
    })
  }
}

function porton(m,x,w,nivel,alto,detalle,texto){
  const h=alto-nivel-.729
  panel(m,x,nivel-.284,.028,w,h+.391,acero,M.metal)
  panel(m,x,nivel-.188,.043,w-.247,h+.178,0x899aa4,M.shutter,[0,0,w,h])
  panel(m,x,alto-.611,.045,w,.421,verde,M.metal)
  letrero(m,texto,x,alto-.395,.105,w-.437,.369)
  if(!detalle)return
  for(let i=-1;i<=1;i++){
    const u=x+i*w*.263
    panel(m,u,nivel+1.452,.062,w*.195,.378,vidrio,M.window)
    panel(m,u,nivel+1.452,.081,.044,.379,gris,M.metal)
  }
  for(const s of [-1,1]){
    const u=x+s*(w/2-.078)
    m.box(u,nivel+h*.5,.087,.164,h+.312,.195,acero,M.metal)
    for(let i=0;i<4;i++)panel(m,u,nivel+.217+i*.273,.191,.167,.139,0xecc253,M.metal)
  }
}

function oficina(m,w,nivel,h,detalle){
  const a=w<8?w-.331:Math.min(12.942,w*.55),y=h-.961
  panel(m,0,nivel-.323,.038,a,y-nivel+.335,vidrio,M.window)
  for(const d of [-.47,-.265,-.104,0,.104,.265,.47])
    panel(m,d*a,nivel-.293,.066,.094,y-nivel+.321,gris,M.metal)
  panel(m,0,y,.054,a+.081,.766,verde,M.metal)
  letrero(m,'FORMACIÓN PROFESIONAL',0,y+.524,.114,a*.903,.373)
  letrero(m,'CORTIJO GRANDE',0,y+.159,detalle?1.55:.114,a*.689,.246)
  if(!detalle)return
  m.box(0,y-.089,.747,a+.395,.182,1.557,cal,M.plaster)
  m.box(0,y+.153,1.464,a+.395,.306,.123,verde,M.metal)
  for(const s of [-1,1]){
    m.box(s*.157,nivel+1.118,.14,.037,.623,.096,cal,M.metal)
    const x=s*(a*.5-.059)
    m.tube([x,y+.529,.128],[x,y,1.488],.03,.03,acero,M.metal,6)
    panel(m,s*a*.289,nivel+.974,.088,a*.365,.146,cal,M.metal)
    panel(m,s*a*.289,nivel+1.163,.086,a*.365,.038,cal,M.metal)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=s*a*(.133+i*.082)
    panel(m,x,nivel+1.561,.089,.587,.729,cal)
    panel(m,x,nivel+1.963,.097,.482,.244,i%2?acero:verde)
    for(let j=0;j<3;j++)panel(m,x,nivel+1.633+j*.087,.099,.411-j*.059,.032,gris)
  }
}

function vestibulo(m,b,city,detalle,frente){
  return volumen(m,b,city,0xe5d3b9,({w,i,base,wall})=>{
    wall()
    if(i===frente)oficina(m,w,base,b.height,detalle)
    else if(w>3){
      panel(m,0,base+1.068,.022,w-.842,1.376,vidrio,M.window)
      if(detalle)for(const s of [-1,0,1])panel(m,w*s*.204,base+1.063,.041,.093,1.393,gris,M.metal)
    }
    panel(m,0,b.height-.152,.017,w,.216,cal,M.plaster)
  })
}

function nave(m,b,city,detalle,frente){
  const h=city.survey?b.height:4.311
  volumen(m,b,city,0xe5d3b9,({w,i,wall,base,low})=>{
    wall()
    if(!detalle && i!==frente && city.survey){
      if(w>5)panel(m,0,h-1.788,.016,w-.428,1.32,vidrio,M.window)
      return
    }
    panel(m,0,low,.013,w,base+.934-low,0xc0ad98,M.ashlar,[0,0,w/3,.5])
    panel(m,0,h-.172,.016,w,.199,acero,M.metal)
    if(i===frente){
      if(!city.survey)oficina(m,w,base,h,detalle)
      else panel(m,0,base+1.031,.031,14.53,1.242,vidrio,M.window)
      if(w>29){
        porton(m,-w*.349,6.53,base,h,detalle,'SOLDADURA')
        porton(m,w*.349,6.53,base,h,detalle,'TALLERES')
      }
    }else if(w>5){
      const n=Math.max(1,Math.round(w/4.562)),paso=w/n
      for(let j=0;j<n;j++){
        const x=paso*(j+.5-n*.5)
        panel(m,x,h-1.819,.016,paso-.466,1.28,vidrio,M.window)
        if(detalle){
          panel(m,x,h-1.114,.024,paso-.463,.054,gris,M.metal)
          for(const s of [-1,0,1])panel(m,x+s*paso*.223,h-1.817,.032,.066,1.277,gris,M.metal)
          m.box(x-paso*.5,(h+base)/2,.057,.137,h-base,.129,cal,M.plaster)
        }
      }
    }
    if(!city.survey)for(let y=h;y+2<b.height;y+=2.961){
      panel(m,0,y+.752,.028,w-1.073,1.587,vidrio,M.window)
      if(detalle)for(let j=-4;j<=4;j++)panel(m,j*w/11,y+.748,.043,.125,1.61,cal,M.metal)
      panel(m,0,y+.119,.027,w,.193,acero)
    }
  })
  cubierta(m,b,city,detalle)
  return true
}

function explanada(site){
  const {tree}=site
  solado(site,[[-18.651,-17.381],[16.071,-20.214],[19.738,14.431],[-15.46,18.126]],0xc3b9ae,M.paving,.021)
  for(const [l,r] of [[[-17.493,-4.031],[16.571,-7.471]],[[-16.541,4.122],[17.263,.635]]])
    ribbon(site,[l,r],.157,cal,M.stripe,.044)
  for(let j=0;j<4;j++){
    const x=-9.196+j*3.747,z=9.078-j*.416
    ribbon(site,[[x,z],[x+.56,z+5.312],[x+2.945,z+5.05]],.109,cal,M.stripe,.046)
  }
  arboles(site,[[-12.43,-11.416,8.374],[8.225,-13.962,7.287]],'palm')
  for(const [x,z] of [[-11.416,-7.619],[7.571,-9.613],[5.171,6.137]])tree(x,z,'lamp',6.159)
}

export function talleresNogal(world){
  const {city}=world,real=!!city.survey
  const b=edificio(city,{nombre:'Centro de Formación Cortijo Grande',real:[1898.07,550.485,5],
    local:[1876.277,550.48,2],dibuja:nave})
  if(!b)return
  if(real){
    edificio(city,{nombre:'',real:[1857.9,559.9,4],dibuja:vestibulo})
    plaza(world,{real:[...p(120.217,-81.642),-.111]},explanada,34,237)
  }
  vistaBarrio(city,'Cortijo Grande',{key:'TalleresNogal',description:'Talleres de formación profesional · Calle Nogal',
    access:real?p(119.397,-88.527):p(167.514,-94.614),face:real?p(138.569,-84.123):p(161,-90.837),
    carAccess:real?p(95.443,-78.266):p(154.841,-106.82),
    pitch:real?-.043:-.115,hour:15.876,aliases:['Centro de Formación Cortijo Grande','plaza Albardín']})
}
