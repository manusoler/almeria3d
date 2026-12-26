import { galeriasCentroSalud } from './galerias-san-leonardo.js'
import { pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { cristalera } from './ventanas.js'

const blanco=0xfaf8f1,gris=0xe0dacf,piedra=0xc9bdab,verde=0x007547
const acero=0x6a6c68,teja=0xa94334,vidrio=0x52636c
const ySuelo=.061,accesos=[[7.855,10.227,1.634,2.846],[12.464,15.641,1.386,2.924]]

function hueco(m,t,w,h,detalle){
  const clinica=t.kind==='clinic',[,,d,y]=accesos[clinica?0:1]
  m.box(0,ySuelo-.082,d/2,w,.164,d+.021,clinica?gris:0xc2b3a5,M.marble)
  m.box(0,(h+y)/2,d/2,w,h-y+.185,d+.036,clinica?gris:teja,M.plaster)
  cristalera(m,0,ySuelo,w,y-ySuelo,clinica?blanco:acero,vidrio,detalle)
  if(detalle){
    m.box(0,y-.105,d*.59,.516,.024,.191,blanco,M.lamp)
    for(const s of [-1,1]){
      const x=s*(w/2-.086)
      m.box(x,y*.5,d-.041,.149,y,.091,clinica?blanco:teja,M.metal)
      m.box(s*w*.248,1.443,.193,w*.482,.079,.023,clinica?verde:gris,M.metal)
    }
  }
  if(clinica){
    // Letrero del SAS sobre la puerta de consultas y reja recogida.
    m.box(0,y-.035,d-.064,w-.083,.224,.117,0x645b55,M.shutter)
    m.box(0,y+.391,d+.139,w+.147,.722,.261,blanco,M.metal)
    paño(m,-w/2+.319,y+.39,d+.277,.769,.701,verde)
    letters(m,'A',[-w/2+.328,y+.449,d+.293],[1,0],.397,.342,blanco)
    letters(m,'CENTRO DE SALUD',[.367,y+.476,d+.289],[1,0],1.504,.158,0x303a40)
    letters(m,'ALMERÍA CENTRO',[.352,y+.261,d+.29],[1,0],1.175,.122,0x343d3d)
    if(detalle){
      letters(m,'ANDALUCÍA',[-w/2+.324,y+.178,d+.292],[1,0],.623,.091,blanco)
      for(let j=0;j<3;j++)m.box(0,y-.088+.081*j,d+.016,w-.143,.018,.031,gris,M.metal)
    }
  }else{
    m.tube([0,2.589,.181],[0,2.589,.239],.282,.282,0x3f4544,M.metal,16)
    m.tube([0,2.589,.236],[0,2.589,.245],.252,.252,gris,M.metal,16)
    letters(m,'7',[0,2.584,.26],[1,0],.219,.326,0x494348)
    if(detalle)m.box(w/2-.112,1.257,d*.667,.093,.239,.181,acero,M.chrome)
  }
  return true
}

function marmol({m,w,i,y,top,cota,detalle}){
  const jamba=i===1 || i===3 || i===5 || i===7
  const zaguán=i>=5 && i<=7
  paño(m,0,(y+top)/2,0,w,top-y,zaguán?teja:jamba?gris:piedra,zaguán?M.plaster:M.marble,[0,0,w/3,(top-y)/3])
  if(jamba || i===2 || i===6)return
  const n=i===0?2:i===4?1:i===8?4:5,paso=w/n
  if(detalle){
    const cortes=Math.round(w/.959)
    for(let j=1;j<cortes;j++)paño(m,(j/cortes-.5)*w,(y+top)/2,.013,.012,top-y,0xa2968a)
    for(const h of [.859,1.713,2.579,3.456])paño(m,0,top-h,.015,w,.017,0x978c83)
  }
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*paso
    const l=Math.min(2.576,paso-.608),base=cota(x),h=Math.min(1.927,top-base-1.323)
    paño(m,x,top-1.016-h/2,.037,l,h,blanco)
    paño(m,x,top-1.016-h/2,.048,l-.134,h-.136,0x839da4,M.glass)
    if(detalle){
      reja(m,x,top-1.016-h/2,.113,l,h,blanco)
      m.box(x,top-1.388,.117,l,.046,.039,blanco,M.metal)
      m.box(x,top-1.019-h,.086,l+.053,.061,.163,blanco,M.marble)
    }
  }
  if(i===0){
    paño(m,-w*.428,top-3.116,.056,.586,.362,0x494849,M.shutter)
    paño(m,w*.416,top-.539,.057,.453,.424,0x427882,M.metal)
    letters(m,'7',[w*.416,top-.54,.069],[1,0],.152,.236,blanco)
    m.box(.726,cota(.726)+.657,.049,.621,.494,.098,0xa66052,M.metal)
    paño(m,.726,cota(.726)+.659,.107,.562,.439,blanco)
  }
  if(i===4){
    paño(m,.277-w/2,top-.566,.088,.443,.319,blanco)
    paño(m,.283-w/2,top-.463,.103,.341,.036,verde)
  }
  if(i===11){
    paño(m,w/2-.84,top-.632,.07,1.363,.375,blanco)
    letters(m,'GONZÁLEZ GARBÍN',[w/2-.842,top-.631,.081],[1,0],1.237,.151,acero)
  }
}

// Se conservan las dos fichas de San Leonardo 7. El paso al portal de
// viviendas está a la derecha del letrero del centro de salud.
export function centroSalud(city,finca){
  const b=finca(262.7,-89.69),fila=b?.facades?.get(0)
  if(!b?.plinth || b.levels!==8 || contorno(b).length!==4 || fila?.length!==2 ||
    fila[0].kind!=='clinic' || fila[1].number!=='7' || b.facades.size!==1)return
  const [atico]=sobreZocalo(city,b)
  if(!atico || atico.minHeight!==b.height || contorno(atico).length!==4)return
  const puntos=contorno(b),{yaw}=frente(puntos,0)
  const q=(u,v)=>offset(puntos[0],u,v,yaw)
  const entrantes=accesos.flatMap(([l,r,d])=>[q(l,0),q(l,-d),q(r,-d),q(r,0)])
  const nuevos=[puntos[0],...entrantes,...puntos.slice(1)]
  replantear(city,b,nuevos)
  const altura=b.height
  b.levels=1
  b.height=3.751
  const pisos=pisosSobre(city,b,puntos,7,altura-b.height)
  pisos.frentesCentro=[galeriasCentroSalud,,,galeriasCentroSalud]
  // Dos patios de luces a ambos lados de la caja de escalera.
  const planta=(l,r,v,d)=>[q(l,v),q(l,d),q(r,d),q(r,v)]
  const patios=[planta(9.409,13.314,-10.203,-14.007),planta(21.026,24.852,-10.651,-14.509)]
  atico.holes=pisos.holes=patios
  const cambio=city.land.base(b.cx,b.cz)-city.land.base(atico.cx,atico.cz)
  delete atico.datum
  atico.minHeight+=cambio
  atico.height+=cambio
  atico.frentesCentro=[,, 'bandas','bandas']
  pisosSobre(city,atico,planta(13.357,20.952,-9.173,-19.441).reverse(),1,2.988)
  b.frentesCentro=nuevos.map((_,i)=>i<9 || i===11?marmol:null)
  b.facades=new Map()
  for(let j=0;j<2;j++){
    const i=2+4*j,[,,d,techo]=accesos[j],w=frente(nuevos,i).w
    const t=colocar(fila[j],b,i,0,w)
    b.facades.set(i,[t])
    t.modelo=hueco
    if(!j)t.aliases='Ambulatorio Centro San Leonardo'
    const y=city.land.base(...t.wall),p=(u,v)=>offset(t.wall,u,v,yaw)
    const punto=p(0,d/2)
    city.addStep(...punto,w,d,yaw,y,()=>ySuelo)
    city.addCeiling(...punto,w,d,yaw,y+techo-.0925)
    city.fixture(punto,y+2.656,.116)
    const access=p(j?-.741:.83,d+1.061)
    const calle=city.net.nearest(...access,{drive:true,radius:5,filter:e=>e.sanLeonardo})
    t.arrival={access,face:t.face,carAccess:calle && [calle.x,calle.z],pitch:-.164}
  }
}
