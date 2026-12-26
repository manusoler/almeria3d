import { abrirQuiosco, nuevoQuiosco } from './quioscos-centro.js'
import { giroRambla, rambla } from './ejes-centro.js'
import { letters } from './lettering.js'
import { paño, parcela, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, offset, pose } from './math.js'
import { M } from './mesh.js'

const calle='Avenida Federico García Lorca'
const metal=0x686966,cal=0xfef1de,rojo=0xbc3826,oro=0xf5c458,cobre=0xbd7741

function pipas(m,detalle){
  // Tostador, cartuchos y vitrina de palomitas.
  m.box(-1.431,1.056,.203,1.093,.372,.379,metal,M.metal)
  m.tube([-1.89,1.455,.245],[-.99,1.455,.245],.314,.314,cobre,M.metal,14)
  for(const x of [-1.784,-1.09])m.tube([x,1.455,.245],[x+.065,1.455,.245],.341,.341,metal,M.chrome,14)
  m.box(-1.42,1.86,.241,1.102,.157,.531,metal,M.metal)
  letters(m,'CALIENTES',[-1.42,1.043,.407],[1,0],.931,.162,cal)
  m.box(1.411,.995,.209,1.177,.339,.438,rojo,M.metal)
  m.box(1.411,1.974,.209,1.227,.247,.49,rojo,M.metal)
  letters(m,'PALOMITAS',[1.411,1.969,.463],[1,0],1.175,.181,cal,null,M.backlit)
  m.box(1.411,1.495,.102,1.079,.774,.042,0x704326,M.glass)
  for(const s of [-1,1])m.box(1.411+s*.548,1.512,.403,.043,.798,.046,oro,M.chrome)
  if(!detalle)return
  for(let i=0;i<34;i++){
    const x=1.411+.435*Math.cos(i*2.421)
    m.ellipsoid(x,1.182+.069*(i%4),.287+.034*Math.sin(i),.113,.092,.094,i%2?0xf9dc8b:cal,M.plaster,6,3)
  }
  for(let i=-2;i<=2;i++){
    m.post(.29*i,.854,.312,.384,.025,cal,M.plaster,7,.133)
    m.post(.29*i,1.119,.312,.081,.105,rojo,M.plaster,7,.129)
    m.ellipsoid(.29*i,1.236,.312,.122,.057,.127,0x4d402b,M.dirt,7,3)
  }
}

function surbus(m,detalle){
  const azul=0x1b4371
  m.box(0,1.564,.111,3.126,1.419,.08,0x3e5967,M.window)
  for(const x of [-1.522,-.582,.588,1.522])m.box(x,1.549,.177,.056,1.409,.119,metal,M.metal)
  paño(m,.001,1.055,.182,1.099,.437,azul)
  paño(m,-1.053,1.551,.182,.77,1.097,cal)
  paño(m,1.048,1.584,.182,.737,.964,cal)
  letters(m,'BONOBÚS',[.004,1.096,.206],[1,0],.977,.185,cal)
  letters(m,'RECARGAS',[.004,.943,.206],[1,0],.693,.103,cal)
  if(!detalle)return
  letters(m,'LÍNEAS',[-1.05,1.967,.205],[1,0],.634,.131,azul)
  letters(m,'HORARIO',[1.045,1.926,.205],[1,0],.648,.123,azul)
  for(let i=0;i<5;i++){
    const color=[rojo,0x379655,azul,0xe68c32,0x863c79][i]
    paño(m,1.045,1.766-i*.122,.209,.591,.033,azul)
    const p0=[-1.355+i*.134,1.116,.209],p1=[-1.351+i*.134,1.296+i*.084,.209]
    const p2=[-.817-i*.116,1.819,.209]
    m.tube(p0,p1,.013,.013,color,M.metal,4)
    m.tube(p1,p2,.013,.013,color,M.metal,4)
    for(const p of [p0,p1,p2])m.ellipsoid(...p,.032,.031,.023,color,M.metal,6,3)
  }
  m.box(0,1.648,.187,1.118,.043,.081,metal,M.metal)
  m.box(.214,.948,.487,.393,.104,.183,0xd1d2c7,M.chrome)
}

function prensa(m,detalle){
  for(let i=0;i<3;i++){
    const y=.833+.421*i
    m.box(0,y,.19,2.978,.063,.364,metal,M.metal)
    if(detalle)for(let j=0;j<8;j++){
      const x=(j-3.5)*.371
      m.box(x,y+.21,.196,.324,.381,.064,cal,M.plaster)
      m.box(x,y+.291,.236,.277,.085,.014,[rojo,0x236181,0x495635,oro][(i+j)%4],M.plaster)
      m.box(x+.069,y+.158,.236,.14,.151,.014,[0x434d52,0xab7247,0x598573][(2*i+j)%3],M.plaster)
      for(let k=0;k<4;k++)paño(m,x-.082,y+.075+.041*k,.237,.105,.018,metal)
    }
  }
}

function once(m,b,city,detalle){
  const verde=0x00744a,amarillo=0xffd534
  volumen(m,b,city,verde,({wall,w,i})=>{
    wall()
    if(i%2)return
    paño(m,0,1.617,.051,w-.066,1.446,0x30414d,M.window)
    m.box(0,2.483,.052,w+.063,.312,.176,amarillo,M.metal)
    letters(m,'ONCE',[0,2.475,.148],[1,0],.792,.271,verde)
    if(!i)m.box(0,.962,.151,w,.082,.391,0xd4d8c6,M.chrome)
    if(!detalle || i===2)return
    for(let j=0;j<7;j++){
      if(!i && j>1 && j<5)continue
      for(let k=0;k<6;k++){
        const x=(j-3)*w*.121,y=1.088+.161*k
        paño(m,x,y,.078,w*.112,.143,[0xddce7d,0xbcddd1,0xf2f0de][(k+j)%3])
        paño(m,x,y+.029,.085,w*.105,.042,k%2?verde:rojo)
      }
    }
  },2.506,verde)
  m.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,2.053),()=>{
    m.box(0,2.675,0,2.076,.125,1.921,verde,M.metal)
    m.box(0,2.826,.018,1.32,.19,1.104,0xa6adaa,M.metal)
  })
  return true
}

function esquinaSalle(city){
  const p=[407.488,91.971]
  const points=[[-.709,.844],[.709,.844],[.965,.594],[.965,-.594],[.709,-.844],[-.709,-.844],
    [-.965,-.594],[-.965,.594]].map(([u,v])=>offset(p,u,v,2.053+Math.PI))
  if(city.collision(...p,1.273) || points.some(q=>city.net.surface(...q,.547,true)))return
  city.addBuilding({points,height:2.942,type:'kiosk',levels:1},bounds(points))
  const b=city.buildings.at(-1)
  b.modelo=once
  const t=alta(city,b,0,.026,1.392,'store','ONCE · La Salle','',undefined,calle)
  t.aliases='Quiosco Kiosco cupones'
}

export function quioscosRambla(city){
  const caseta=parcela(city,390.59,47.93,'')
  if(caseta?.points.length===4)abrirQuiosco(city,caseta,3,{
    calle,nombre:'Quiosco de las Pipas',alias:'Pipas calientes Palomitas',rotulo:'PIPAS CALIENTES',color:rojo,exponer:pipas
  })
  nuevoQuiosco(city,[412.68,82.3],2.053+Math.PI,{
    calle,nombre:'Quiosco de Surbús',alias:'Recarga bonobús La Salle',rotulo:'SURBUS',color:0x1767a6,exponer:surbus
  })
  esquinaSalle(city)
  nuevoQuiosco(city,rambla(54.52,111.55),giroRambla,{
    calle:'Calle Doctor Gregorio Marañón',nombre:'Quiosco Carmen Palenzuela',alias:'Kiosco La Salle',
    rotulo:'QUIOSCO',color:0x345057,exponer:prensa
  })
  nuevoQuiosco(city,rambla(7.461,386.024),giroRambla+Math.PI/2,{
    calle,nombre:'Quiosco de prensa',alias:'Stella Maris Revistas Jesuitinas',rotulo:'PRENSA',color:0x234e48,exponer:prensa
  })
}
