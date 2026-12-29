import { linkFootpaths } from './enlaces-pie.js'
import { broadleaf } from './forecourt.js'
import { lugar } from './galeria-altamira.js'
import { letters } from './lettering.js'
import { distance, nearest, pose } from './math.js'
import { M } from './mesh.js'
import { paseoMaranon } from './paseo-maranon.js'
import { paseoAbril } from './paseo-abril.js'
import { connectStreet, walkingPath } from './paseos.js'
import { plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const barrio='Altamira',patio='Patio de Altamira',ronda='Carretera de Ronda'
const crema=0xf5ebd2,marfil=0xfff8de,laton=0xd4aa6b,caoba=0x9b6240
// Falso techo con focos empotrados. Los dos pasillos cubiertos son parte
// del edificio. Solo el vuelo sobre el patio requiere un techo adicional.
function vuelo(site,x,z,w,d,y,a=0,interior=false){
  const {m,p,city,soffit}=site
  m.at(pose(x,y,z,a),()=>{
    m.box(0,.098,0,w,.196,d,interior?caoba:crema,interior?M.iroko:M.plaster)
    if(!interior){
      m.box(0,.473,d/2-.078,w+.012,.872,.158,marfil,M.marble)
      m.box(0,.933,d/2-.078,w+.019,.057,.224,crema,M.metal)
      m.box(0,-.003,d/2-.042,w,.043,.075,0x645445,M.metal)
    }
    const n=Math.max(1,Math.round(w/3.131))
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      m.post(u,-.069,0,.071,.168,laton,M.metal,10)
      m.post(u,-.096,0,.034,.136,0xffe6ac,M.lamp,10)
      if(i%2===0)city.fixture(p(x+u*Math.cos(a),z+u*Math.sin(a)),site.y+y-.141,.446)
    }
  })
  soffit(x,z,w,d,y,a)
}

// Desde el interior no se ven los letreros de la calle. El reverso
// identifica el patio al entrar por cualquiera de los dos pasillos.
function salida({m},x,z,y,a,nombre){
  m.at(pose(x,y,z,a),()=>{
    for(const u of [-.839,.839])m.post(u,-.19,0,.224,.018,laton,M.metal,5)
    m.box(0,-.353,0,2.284,.376,.076,0x244652,M.metal)
    m.box(0,-.541,0,2.284,.026,.087,laton,M.metal)
    for(const lado of [0,Math.PI])m.at(pose(0,0,0,lado),()=>{
      letters(m,lado?'Patio Altamira':nombre,[0,-.357,.042],[1,0],2.103,.218,0xffe6b9,null,M.backlit)
    })
  })
}

function macetero(site,x,z,w,d,palma=false){
  const {m,at,tree,rect,rng}=site
  at(x,z,0,()=>{
    m.box(0,.172,0,w-.076,.619,d-.076,0xe6d7bd,M.granito)
    m.box(0,.481,0,w,.083,d,marfil,M.marble)
    m.floor(0,.525,0,w-.141,d-.141,0x543b2b,M.dirt)
    if(palma)return
    const n=Math.ceil(w/.713)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5),v=j%2?.108:-.108
      m.at(pose(u,.512,v),()=>broadleaf(m,rng()*65536,.548+.461*rng(),0))
      m.ellipsoid(u,.572,-v*2,.358,.177,.238,j%2?0x667c3c:0x567136,M.grass,6,3)
    }
  })
  if(palma)tree(x,z,'palm',6.751,rng()*6)
  rect(x,z,w,d,.525)
}

function galeria(site,borde,b){
  const {city,p,tree}=site,real=city.survey
  const [[l,n],[r],[,s]]=borde,c=(l+r)/2,f=(n+s)/2,d=real?2.019:1.291
  const y=city.land.base(b.cx,b.cz)-site.y+b.clearance-.167
  const suelo=contorno=>solado(site,contorno,0xa56550,M.marble,.018,1.971)
  const veta=(x,z,u,v)=>ribbon(site,[[x,z],[u,v]],.113,crema,M.marble,.032)
  suelo(borde)
  const nx=real?9:4
  for(let i=0;i<nx;i++){
    const u=l+(i+.5)*(r-l)/nx
    veta(u,n+.123,u,s-.093)
  }
  for(const z of [n+d,s-d])veta(l+.017,z,r-.038,z)
  vuelo(site,c,n+d/2,r-l,d,y)
  vuelo(site,c,s-d/2,r-l,d,y,Math.PI)
  vuelo(site,l+d/2,f,s-n-2*d,d,y,-Math.PI/2)
  vuelo(site,r-d/2,f,s-n-2*d,d,y,Math.PI/2)
  rotuloPasaje(city,barrio,patio,p(l,f),p(r,f),(s-n)/2)
  if(real){
    suelo([[12.07,-1.118],[24.727,-.989],[24.682,2.035],[12.07,1.927]])
    suelo([[-1.475,7.592],[1.566,7.592],[1.666,20.44],[-1.391,20.44]])
    for(const a of [-1.063,1.063]){
      veta(12.125,.382+a,24.688,.518+a)
      veta(.044+a,7.667,.131+a,20.345)
    }
    vuelo(site,18.386,.447,12.644,2.967,y+.05,.011,true)
    vuelo(site,.085,14.014,12.81,2.967,y+.05,1.564,true)
    salida(site,11.331,.369,y,Math.PI/2,'Ctra. de Ronda')
    salida(site,.053,6.821,y,Math.PI,'Gregorio Marañón')
    macetero(site,-4.417,2.582,1.383,1.345,true)
    macetero(site,-2.637,2.582,2.066,.795)
    macetero(site,4.504,2.831,1.405,1.405,true)
    macetero(site,2.58,2.831,2.354,.831)
    macetero(site,6.238,2.831,1.889,.831)
    site.banco=tree(9.144,3.713,'bench',.87,-Math.PI/2)
  }else{
    suelo([[4.046,-1.342],[6.527,-1.342],[6.527,1.322],[4.046,1.322]])
    suelo([[-1.417,-6.53],[1.228,-6.53],[1.228,-3.618],[-1.417,-3.618]])
    salida(site,3.713,-.011,y,Math.PI/2,'Ronda')
    salida(site,-.09,-3.159,y,0,'Juan de la Cosa')
    macetero(site,-1.831,1.282,1.264,1.274,true)
    macetero(site,1.996,1.688,1.326,.714)
    site.banco=tree(-.037,3.297,'bench',.86,0)
  }
  if(site.banco)site.banco.neighbourhood=barrio
}

export function* patioAltamira(world){
  const {city}=world,real=city.survey
  const vistas=city.vistasBarrio?.get(barrio),pasaje=vistas?.get('Pasaje')
  if(!pasaje)return
  const b=city.blocks.cell(...pasaje.access).find(b=>b.pasajeComercial)
  if(!b?.holes)return
  const site=plaza(world,lugar,(site,borde)=>galeria(site,borde,b),32,162)
  yield
  const {p,banco}=site
  const calle=real?'Calle Doctor Gregorio Marañón':'Calle de Juan de la Cosa'
  const salida=real?[p(.174,28.819),p(.142,24.198),p(.133,21.957),p(.047,7.58)]:
    [p(-.093,-13.04),p(-.092,-8.49),p(-.093,-3.62)]
  const eje=real?p(.035,.301):p(-.09,-.014)
  const calles=[]
  function llegar(v,desde){
    Object.assign(v,{carAccess:desde[0],continueOnFoot:true})
    connectStreet(city,v,...desde)
    if(v.streetWalk)calles.push(v.streetWalk)
    return v
  }
  function vista(key,description,access,face,pitch,desde,extra={}){
    const v=llegar({key,description,access,face,pitch,hour:12.472,...extra},desde)
    if(vistaBarrio(city,barrio,v))return vistas.get(key)
  }
  const fondo=real?p(9.068,.346):p(1.967,-1.092)
  const centro=vista('PatioAltamira',patio,fondo,real?p(3.784,3.983):p(-1.64,1.167),-.135,
    [...salida,eje],{aliases:['Jardineras','Patio del centro comercial']})
  if(!centro)return
  if(banco)vista('BancoAltamira','Bajo el voladizo de Altamira',real?p(8.028,3.713):p(-.037,2.185),
    real?p(-4.417,2.582):p(-1.207,-1.644),-.103,[...salida,eje,...(real?[p(8.028,.354)]:[])],{seat:banco})
  const fin=vista('SalidaAltamira','Salida a '+calle,salida[1],real?p(-2.123,19.981):p(-.074,-5.249),-.194,
    [salida[0]],{aliases:[calle,'Acceso al centro comercial']})
  const inicio=real?vistas.get('PlazaMuseo'):
    vista('RondaAltamira','Bajo el luminoso de Altamira',p(10.318,.186),p(6.51,-.247),-.351,[...salida,eje,pasaje.access])
  if(!inicio || !fin)return
  const cruces=[salida.slice(0,2)]
  const ruta=walkingPath(inicio.access)
  if(real){
    const azorin=[p(13.762,-69.464),p(13.79,-62.793),p(13.814,-56.844)]
    const acera=[p(22.927,-56.176),p(23.921,-48.095),p(24.216,-43.756),p(23.946,-42.918),
      p(21.291,-42.752),p(21.082,-38.019),p(24.211,-33.822),p(24.655,-21.975)]
    const paso=[p(32.605,-16.732),p(25.085,-16.357)]
    cruces.push(azorin,paso)
    const pacos=p(18.042,-56.848)
    const silla=city.cafeSeats.find(s=>distance(s.cafe.stand,pacos)<.132)
    if(silla)vista('CafePacos','Desayuno en Los Pacos',silla.cafe.stand,p(19.436,-55.196),-.084,
      azorin.slice(1),{seat:silla,hour:10.315,activityInfo:{group:'cafe',icon:'cafe',
        venue:'Cafetería Los Pacos',hint:'Siéntate en la esquina de Azorín con la carretera de Ronda.'}})
    vista('JuegosRonda','El ábaco de Ronda',acera.at(-1),p(22.962,-25.712),-.138,paso,
      {aliases:['Chiquipark','Altos comerciales']})
    ruta.leg('Plaza del Museo',p(-62.629,-73.769),p(-69.744,-73.216),p(-69.793,-68.975))
    ruta.leg('Calle Azorín',p(-42.251,-68.823),p(-33.126,-69.392),...azorin)
    ruta.leg('Cafetería Los Pacos',pacos)
    ruta.leg(ronda,...acera,paso[1])
    const esquina=[p(25.713,-14.094),p(25.842,-11.793),p(25.741,-4.966),p(25.911,.569)]
    llegar(pasaje,[...paso,...esquina])
    ruta.leg('Centro Comercial Altamira',...esquina)
  }else llegar(pasaje,[...salida,eje])
  ruta.leg('Pasaje Altamira',pasaje.access)
  ruta.leg(patio,...(real?[fondo]:[]),eje)
  ruta.leg(calle,...salida.slice(1).reverse())
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,hour:12.472,
    activity:'PaseoAltamira',from:real?'Plaza del Museo':'Ronda',to:real?'Gregorio Marañón':'Juan de la Cosa',
    aliases:'Centro Comercial Altamira galería Ronda '+(real?'Azorín Los Pacos':''),
    hint:real?'Sigue Azorín hasta Los Pacos y entra desde Ronda al patio del centro comercial':
      'Pasa bajo el luminoso, cruza el patio de la palmera y sal a Juan de la Cosa'}
  city.net.assignCrossings(cruces.map(t=>t.length===3?t[1]:t[0]))
  const maranon=yield* paseoMaranon(world,fin)
  const rutas=[paseo]
  if(maranon){
    rutas.push(maranon.ruta)
    const abril=yield* paseoAbril(world,maranon)
    if(abril)rutas.push(abril)
    city.net.assignCrossings(maranon.cruces.map(t=>t[1]))
    cruces.push(...maranon.cruces)
    calles.push(...maranon.calles)
  }
  const paso=(x,z)=>cruces.some(t=>nearest(x,z,t[0],t.at(-1)).d<1.244)
  yield* linkFootpaths(city,rutas,maranon?.ramales||[],calles,paso)
}
