import { frentesPeru } from './frentes-peru.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Nuestra Señora del Mar',carrera='Carrera del Perú'
const mar=[[1353.128,-447.966],[1353.139,-443.04],[1353.205,-438.29]]
const enlace=[[1359.036,-435.768],[1364.22,-435.784],[1369.182,-435.796]]
const peru=[[1358.371,-379.945],[1358.31,-374.62],[1358.318,-368.121]]
const blasco=[[1362.722,-368.072],[1367.25,-368.11],[1371.827,-368.136]]

function unir(t,v){
  if(!t || !v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoPeru(city){
  if(!city.survey)return
  const barrio='Regiones Devastadas',zona=paseoBarrio(city,barrio,10.17)
  const vistas=city.vistasBarrio.get(barrio),esquina=vistas?.get('EsquinaMerced')?.access
  const antiguo=vistas?.get('OficinaMerced')?.parkWalk?.points
  const i=antiguo?.indexOf(esquina)??-1
  if(i<0 || !city.blocks.cell(1350,-482).some(b=>b.plinth && Math.abs(b.cx-1321.244)<.07))return
  const locales=frentesPeru(city)
  yield
  const j=antiguo.indexOf(vistas.get('BalconesMerced')?.access)
  // Desde el umbral, el vuelo del primer piso oculta los demás. Usar
  // la acera de Gaudí para ver el perfil de las dos alas y los patios.
  if(j<0 || j+1>=i)return
  const mirador=zona.vista('Patios21','Los balcones del 21 desde la acera de Antonio Gaudí',antiguo[j+1],
    [1353.812,-491.41],-.534,[[1366.517,-522.18],...antiguo.slice(j-1,j+1)])
  const portal=zona.vista('Merced21','La puerta del 21 de la Merced',[1356.071,-493.93],
    [1353.887,-492.725],-.391,[[1363.219,-494.132]],{nombres:['La Merced 21','Calle de la Merced 21']})
  const taller=zona.vista('TallerMerced','Los rótulos antiguos de Serjoma y Frioelectric',[1356.067,-478.025],
    [1354.191,-476.24],-.294,[[1363.206,-478.017]],{aliases:['Automecánica Serjoma','Frioelectric','Calle de la Merced 17']})
  const portales=[[1351.028,-448.531],[1340.427,-448.51],[1331.534,-448.384],[1323.948,-448.218]]
  const balcones=zona.vista('PortalesDelMar','Los patios sobre los garajes de Nuestra Señora del Mar',[1321.03,-448.131],
    [1325.75,-450.809],-.551,[[1321.133,-442.478]],{nombres:['Nuestra Señora del Mar 69']})
  const terraza=[[1355.184,-383.014],[1350.551,-382.128],[1333.328,-382.069]]
  const bar=zona.vista('Patri','El toldo de Café Patri II',[1330.616,-383.63],[1331.571,-386.612],
    -.214,[peru[1],peru[0],...terraza],{aliases:['Café Patri 2','Carrera del Perú 83']})
  const auto=zona.vista('Auto04','La autoescuela El 04',[1351.973,-363.516],[1351.552,-360.443],
    -.151,[peru[1],peru[2]],{aliases:['Autoescuela El 04','Carrera del Perú 60']})
  const tienda=[[1374.698,-365.973],[1377.942,-362.475]]
  const fin=zona.vista('Montesinos','El escaparate de Montesinos',[1383.866,-360.082],[1383.023,-357.172],
    -.145,[blasco[1],blasco[2],...tienda],{aliases:['Montesinos Confecciones','Carrera del Perú 66']})
  if(!mirador || !portal || !taller || !balcones || !bar || !auto || !fin)return
  unir(locales.patri,bar)
  unir(locales.auto,auto)
  unir(locales.tienda,fin)
  const quiebro=[1357.233,-435.771]
  const r=walkingPath(portal.access)
  r.leg('Calle de la Merced',[1356.014,-488.221],[1356.23,-482.518],taller.access,
    [1356.271,-469.16],[1357.659,-455.811],[1356.935,-448.333])
  r.leg(calle,...mar,quiebro)
  r.leg('Calle de la Merced',[1357.884,-430.614],[1358.135,-417.773],[1358.725,-409.306],
    [1358.836,-400.923],[1358.931,-390.085],[1358.838,-384.551])
  r.leg(carrera,...peru,[1360.172,-367.942])
  r.leg('Calle Blasco Ibáñez',...blasco,...tienda,fin.access)
  const paseo=portal.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:portal.hour,
    activity:'PaseoPeru',from:'La Merced, 21',to:'Carrera del Perú, 66',
    aliases:'Regiones Nuestra Señora del Mar Calle de la Merced Talleres Patri El 04 Montesinos Blasco Ibáñez',
    hint:'Baja por los talleres hacia el antiguo INEM y cruza al lado de la autoescuela. Sigue hasta la tienda de la otra esquina.'}
  yield* zona.enlazar(paseo,[mar,enlace,peru,blasco],[
    [calle,mar[0],...portales,balcones.access],
    ['Calle de la Merced',...antiguo.slice(j+1,i+1)],
    [calle,quiebro,...enlace,[1370.807,-436.172],...antiguo.slice(i)],
    [carrera,peru[0],...terraza,bar.access],
    [carrera,peru[2],auto.access]
  ])
}
