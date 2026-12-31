import { portales54 } from './casas-ferrocarril.js'
import { recolocar } from './callejas-plaza-vieja.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { tagarete } from './plazas-plan.js'
import { facadeLabel } from './portales.js'
import { portal65 } from './travesuras.js'

const barrio='Ciudad Jardín',calle='Calle Ferrocarril'
const p=(u,v)=>offset([1136.64,628.49],u,v,Math.atan2(-7.72,99.34))

// El mapa ya identificaba el supermercado del 71. Conservar su ficha
// al ensanchar el escaparate hasta la esquina de Moratín.
function supermercado(m,t,w,h,detalle){
  const verde=0x1d6c44,pistacho=0x80a540,cal=0xfcf7e6,rojo=0xbf3236
  const y=h-.649,a=-w/2
  paño(m,0,h*.5-.212,.045,w,h+.439,0xdfd4c2,M.marble,[0,0,w/3,h/3])
  m.box(0,y,.178,w,.874,.328,verde,M.metal)
  paño(m,0,y+.371,.353,w,.093,pistacho)
  paño(m,0,y-.405,.354,w,.053,rojo)
  letters(m,'EL ÁRBOL',[2.264,y,.358],[1,0],4.387,.71,cal)
  letters(m,'SUPERMERCADO',[-w*.272,y,.358],[1,0],3.311,.312,cal)
  const n=7,d=(w-.337)/n
  for(let i=0;i<n;i++){
    const u=a+.169+(i+.5)*d,b=y-.516,puerta=i===4||i===5
    paño(m,u,b*.5,.073,d-.047,b,0x597878,puerta?M.glass:M.grocers,[.083,.004,1-.083,.245])
    if(!detalle)continue
    for(const s of [-1,1])m.box(u+s*(d-.058)*.5,b*.5,.109,.063,b,.095,verde,M.metal)
    paño(m,u,.961,.168,d,.121,cal)
    paño(m,u,.844,.17,d,.134,pistacho)
    if(!puerta){
      paño(m,u,.243,.166,d,.439,verde,M.metal)
      if(i%2===0){
        paño(m,u,1.633,.166,.671,.937,0xffdc5d)
        paño(m,u,1.931,.168,.587,.203,rojo)
        letters(m,'HOY',[u,1.926,.173],[1,0],.408,.181,cal)
        m.tube([u,1.476,.166],[u,1.476,.203],.203,.203,i?rojo:pistacho,M.plaster,9)
        m.quad([u-.004,1.648,.207],[u+.104,1.641,.207],[u+.176,1.758,.207],[u+.059,1.737,.207],verde)
        m.tube([u-.099,1.561,.204],[u-.099,1.561,.211],.029,.029,cal,M.plaster,6)
      }
    }
  }
  if(detalle){
    m.box(2.225,y-.496,.214,4.478,.047,.165,cal,M.lamp)
    paño(m,a+.266,2.127,.189,.418,.267,verde)
    letters(m,'71',[a+.266,2.127,.196],[1,0],.347,.227,cal)
  }
  return true
}

function impares(city){
  const b=fincasCentro(city)(1185.48,612.42)
  const tienda=b?.facades?.get(0)?.find(t=>t.title==='El Árbol')
  if(!tienda || tienda.modelo || !b.frentesCentro?.[0])return
  const a=alta(city,b,0,45.914,49.12,'door','','67',portal65,calle)
  const c=alta(city,b,0,66.871,70.114,'door','','69',portal65,calle)
  if(!a || !c)return
  tienda.anterior={nombre:facadeLabel(tienda),p:tienda.wall}
  Object.assign(colocar(tienda,b,0,85.972,99.483),{modelo:supermercado,number:'71',
    nombres:['Supermercado El Árbol','El Árbol de Ferrocarril',calle+' 71']})
  for(const t of [a,c])t.nombres=[calle+' '+t.number,'Ferrocarril '+t.number]
  recolocar(city,'lamp',1200.913,624.548,p(64.385,1.799))
  recolocar(city,'lamp',1230.816,622.138,p(94.385,1.767))
  return [a,c,tienda]
}

export function* paseoResidencial(city){
  if(!city.survey)return
  const vistas=city.vistasBarrio.get(barrio),inicio=vistas?.get('PortalFerrocarril')
  const taller=vistas?.get('TallerVargas'),portal=vistas?.get('PortalTagarete')
  if(!inicio || !taller || !portal)return
  const fila=impares(city)
  if(!fila)return
  yield
  const casas=portales54(city,p)
  if(!casas)return
  yield

  const cruce=[p(101.57,.82),p(105.946,.806),p(109.974,.802)]
  const paso=[[1257.843,620.35],[1258.107,624.792],[1258.37,629.235]]
  const {vista,enlazar}=paseoBarrio(city,barrio,13.573)
  const acera=[inicio.access,p(22,1.161),p(28,1.054),p(47.655,1.064),p(60.151,.935),
    p(69.53,.825),p(82,.935),p(91.633,.931),p(98.478,.837),...cruce,p(114.023,.211),p(121.71,-.339)]
  for(const [i,t] of fila.entries()){
    const k=3+2*i
    const key=i===2?'ArbolFerrocarril':'Portal'+t.number+'Ferrocarril'
    const descripcion=i===2?'El rótulo de El Árbol en el 71':'Ferrocarril, '+t.number+' · Residencial Ciudad Jardín'
    const v=vista(key,descripcion,acera[k],t.face,i===2?-.164:-.117,
      [paso[1],paso[0],...acera.slice(k+1).reverse()])
    if(!v)return
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
    t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  }
  const pares=[p(120.474,12.178),p(109.537,13.553),p(91.146,13.375),p(79.322,12.859),
    p(67.235,12.476),p(58.998,12.63),p(46.66,12.31)]
  const fin=vista('Ferrocarril54','Las escaleras del 54 de Ferrocarril',casas[0].access,casas[0].face,
    -.249,[paso[1],paso[2],...pares],{nombres:[calle+' 54','Ferrocarril 54']})
  if(!fin)return
  vista('Residencial','Los cuatro portales de ladrillo',p(40.739,1.014),casas[1].face,-.263,
    [paso[1],paso[0],...acera.slice(3).reverse()])
  const r=walkingPath(inicio.access)
  r.leg(calle,...acera.slice(1,10))
  r.leg('Leandro Fernández de Moratín',...cruce)
  r.leg(calle,...acera.slice(12),...paso,...pares)
  r.leg('Escalera del 54',fin.access)
  const camino=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:fin.hour,
    activity:'PaseoResidencial',from:'Ferrocarril, 65',to:'Los portales de ladrillo del 54',
    aliases:'Ferrocarril 67 69 Ciudad Jardín Residencial Moratín El Árbol Tagarete',
    hint:'Pasa por los portales del 67 y el 69. Cruza Moratín y vuelve por la otra acera, frente al Tagarete.'}

  // El ramal se une a la acera del taller, donde empieza el paseo de Lima.
  const q=tagarete.real
  yield* enlazar(camino,[cruce,paso],[[calle,paso[0],offset(q,4.378,8.094,q[2]),[1266.188,616.61],
    portal.access,[1299.716,614.707],taller.access]])
}
