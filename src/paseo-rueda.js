import { alta, colocar, fincasCentro } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { along } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { facadeLabel } from './portales.js'
import { bajoRueda, miniBar, portalCristobal, sanCristobal, vidrieras } from './bajos-rueda.js'
import { zapateria } from './zapaterias.js'

const calle='Calle Rueda López'
const fincas=[
  [147.955,227.015,3,['D Girl','andarín']],
  [155.69,229.425,3,['Gales']],
  [165.565,232.4,3,['Barbaro']],
  [184.49,237.74,5,['Bizarro','17','edison','Patricia Villanueva']],
  [207.95,235.975,0,['Mini Bar','AeMe','Flowers']]
]

// Los portales sobre Rueda no coinciden con la división entre parcelas.
// Conservar la ficha original de cada negocio, también la del 17.
function locales(city){
  const finca=fincasCentro(city),fila=[],casas=[]
  for(const [x,z,i,nombres] of fincas){
    const b=finca(x,z),ts=b?.facades?.get(i)
    if(ts?.length!==nombres.length || ts.some((t,k)=>(t.title||t.number)!==nombres[k]))return
    casas.push(b)
    fila.push(...ts)
  }
  const alto=finca(184.35,238.4)
  if(!alto?.minHeight)return
  const [chica,bebe,gales,ink,bizarro,portal,luz,patricia,mini,aeme,flowers]=fila
  const puerta=(n,k,l,r,modelo=portalRambla)=>alta(city,casas[k],fincas[k][2],l,r,'door','',n,modelo,calle)
  function ajustar(t,k,l,r,number,vitrina,title=t.title){
    t.anterior={nombre:facadeLabel(t),p:t.wall}
    colocar(t,casas[k],fincas[k][2],l,r)
    Object.assign(t,{number,title})
    if(vitrina)Object.assign(t,{vitrina,modelo:bajoRueda})
  }
  ajustar(chica,0,.033,2.794,'13',vidrieras.chica)
  ajustar(bebe,0,4.428,7.236,'13',vidrieras.bebe,'Andarín')
  bebe.aliases='Artículos de bebé carritos de paseo'
  puerta('13',0,2.829,4.388)
  ajustar(gales,1,.031,6.828,'15',vidrieras.gales,'Confecciones Galés')
  gales.nombres=['Gales']
  puerta('15',1,6.86,8.802)
  ;(casas[1].frentesCentro??=[])[3]='galerias'
  ajustar(ink,2,6.444,11.816,'17',vidrieras.tatuaje,'Bárbaro Ink')
  ink.nombres=['Barbaro','Bárbaro Ink Tattoo']
  const pulpo=alta(city,casas[2],3,.037,6.389,'food','La Pulpería','17',bajoRueda,calle)
  pulpo.vitrina=vidrieras.tapas
  ;(casas[2].frentesCentro??=[])[3]='galerias'
  ajustar(bizarro,3,.034,5.747,'17',vidrieras.bizarro,'Bizarro 17')
  ajustar(portal,3,5.796,7.682,'17')
  portal.modelo=portalRambla
  ajustar(luz,3,7.735,16.321,'19',vidrieras.luz,'Edison')
  luz.nombres=['Edison Luz','Edison iluminación','Edison 17-19']
  ajustar(patricia,3,19.354,28.452,'19')
  Object.assign(patricia,{modelo:zapateria,colorRotulo:0x282425})
  const colegio=puerta('19',3,16.39,19.306,portalCristobal)
  colegio.nombres=['Colegio de Administradores de Fincas','Edificio San Cristóbal']
  ;(alto.frentesCentro??=[])[4]=sanCristobal
  // La floristería y AeMe se preparan junto con la heladería de la esquina.
  ajustar(mini,4,.038,5.369,'19')
  Object.assign(mini,{modelo:miniBar,nombres:['Minibar','Mini Bar de Rueda López']})
  ajustar(aeme,4,12.779,flowers.l-.039,'21')
  ajustar(flowers,4,flowers.l,flowers.r,'21')
  const redoble=alta(city,casas[4],0,5.421,10.681,'pub','Redoble','21',bajoRueda,calle)
  Object.assign(redoble,{vitrina:vidrieras.redoble,aliases:'Redoble Beer Shop Bar'})
  puerta('21',4,10.731,12.734)
  return casas.flatMap((b,k)=>b.facades.get(fincas[k][2]))
}

// Recorrer la franja entre las fachadas y los bolardos. Intercalar los
// destinos en la misma línea para no abrir atajos a través de los árboles.
const acera=[[222,258.036],[219,258.357],[217,257.797],[214,256.915],[210,255.601],
  [208.5,254.984],[202,253.186],[196.1,251.232],[182,247.023],[169,243.142],
  [158.09,239.882],[145,235.91],[134,232.572],[123.21,229.299]]

function paso(x){
  const i=acera.findIndex(p=>p[0]<=x),a=acera[i-1],b=acera[i]
  return along(a,b,(x-a[0])/(b[0]-a[0]))
}

export function* paseoRueda(city){
  const este=city.vistasBarrio?.get('Oliveros'),indalo=este?.get('IndaloCelia'),kiosco=este?.get('QuioscoFernandez')
  if(!city.survey || !indalo || !kiosco || indalo.parkWalk)return
  const tiendas=locales(city)
  if(!tiendas)return
  yield

  const zona=paseoBarrio(city,'Centro',12.718)
  const curva=[[251.943,266.192],[250.622,265.616],[247.972,265.06],[245.099,264.671],[239.944,264.579]]
  zona.llegar(indalo,[indalo.carAccess,[239.32,268.47],[239.32,266.761],...curva.slice().reverse()])
  const cruces=[[233.207,256.38],kiosco.carAccess,[223.889,255.658]]
  const r=walkingPath(indalo.access)
  r.leg('Plaza del Indalo',...curva,[238.24,262.931],[236.771,260.28],[234.057,259.766],[233.137,259.734])
  r.leg('Calle Javier Sanz',...cruces)
  const fila=acera.slice()
  for(const [i,t] of tiendas.entries()){
    const access=paso(t.x-.287),face=t.face
    // Entrar a la acera junto al portal para dejar atrás el naranjo de
    // D Girl y el bolardo de Bizarro antes de girar hacia el escaparate.
    const rodeo=t.vitrina===vidrieras.chica || t.vitrina===vidrieras.bizarro
    const bordillo=rodeo?paso(access[0]+1.775):access
    const a=city.net.nearest(...bordillo,{drive:true,radius:14,filter:e=>e.road.name===calle})
    const desde=[[a.x,a.z],bordillo]
    const pitch=t.number==='19' && !t.title?-.316:-.17
    let visita
    if(t.modelo===miniBar)visita=zona.vista('MiniBar','Mini Bar de Rueda López',access,face,pitch,desde,{aliases:['Minibar']})
    if(t.modelo===portalCristobal)visita=zona.vista('SanCristobal19','El arco del Edificio San Cristóbal',access,face,pitch,desde,
      {aliases:['Administradores de Fincas','Rueda López 19']})
    if(t.vitrina===vidrieras.tapas)visita=zona.vista('Pulperia','La Pulpería',access,face,pitch,desde)
    if(visita){
      const {carAccess,streetWalk,continueOnFoot}=visita
      t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
    }else t.arrival=zona.llegar({access,face,pitch,description:facadeLabel(t)},desde)
    fila.push(access)
    if(i%5===4)yield
  }
  r.leg(calle,...fila.sort((a,b)=>b[0]-a[0]))
  const fin=zona.vista('RuedaReyes','Esquina de Rueda López y Reyes Católicos',r.points.at(-1),[143.079,234.481],
    .052,[[129.36,234.35],[128.053,230.885]])
  if(!fin)return
  const paseo=indalo.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:fin.hour,
    activity:'PaseoRueda',from:'El Indalo del Celia Viñas',to:'Reyes Católicos',
    aliases:'Rueda López Mini Bar Redoble San Cristóbal Edison Pulpería Andarín',
    hint:'Pasa por detrás del quiosco Fernández y cruza Javier Sanz. Sigue la acera de los impares hasta Reyes Católicos.'}
  yield* zona.enlazar(paseo,[cruces],[[calle,kiosco.access,[233.137,259.734]]])
}
