import { puertaBahia } from './consultas-bahia.js'
import { taxisHospital } from './hospital-plan.js'
import { marquesinasHospital } from './marquesinas-hospital.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const hour=13.349

// Desde el hospital general la antigua puerta da a la curva de la
// calle Hermandad de los Donantes de Sangre, junto a las jardineras.
// La puerta principal y la parada 21 quedan al otro lado del recinto.
function norte(p){
  const paso=[p(1.02,-16.02),p(1.02,-8.49),p(1.02)]
  const curva=[[2065.87,-2597.835],[2065.35,-2591.35],[2065.014,-2587.354]]
  const fila=[2045,-2595.473],fachada=[1954.795,-2563.34]
  return {
    inicio:[2071.107,-2593.756],bus:[curva[1],curva[0]],pasos:[curva,paso],
    fila:[2053.996,-2597.835],giro:[curva[0]],
    acera:[fila,[2041.583,-2594.645],[2029.82,-2592.731]],
    desdeTaxi:[curva[1],curva[0]],
    cruce:paso,marquesinas:[paso[2],p(-17.41)],eje:paso.slice(1),
    ala:[[1993.56,-2571.59],fachada],
    desdeBahia:[[1955.14,-2570.81],fachada],
    ramal:[paso[2],p(17.515),[2043.119,-2580.207],[2057.062,-2573.407],[2068.498,-2572.155]],
    general:[2068.431,-2561.752],puerta:[2063.639,-2554.134]
  }
}

function sur(p){
  const inicio=[2040.475,-2401.472]
  const parada=[[2040.85,-2386.449],[2040,-2393.237],[2039.008,-2400.847]]
  const paso=[[2008.28,-2381.452],[2007.313,-2388.995],[2006,-2400.418]]
  const marquesinas=[p(17.648),p(-17.41)]
  const eje=paso.slice(1),ala=[[1979,-2407.148]]
  const bus=parada.slice(1),giro=[[2032.738,-2401.373]]
  return {
    inicio,bus,pasos:[parada,paso],fila:[2025,-2400.64],giro,
    acera:[],desdeTaxi:[...bus,...giro],cruce:[],
    marquesinas,eje,ala,desdeBahia:[...eje,marquesinas[1],...ala],
    ramal:[inicio,[2048,-2436]],general:[2046.417,-2452],puerta:[2048,-2464.72]
  }
}

// La otra llegada en autobús cruza la salida del aparcamiento y
// enlaza en la vista Diagnostico de la ficha original del hospital.
function aparcamiento(zona,acceso,cruces,ramales){
  const bus=[1837.468,-2571.46]
  const salida=[[1842.578,-2571.448],[1843.42,-2566.966],[1844.184,-2562.897]]
  const paso=[[1878.329,-2558.838],[1879.159,-2554.881],[1880.64,-2548.084]]
  zona.vista('BusAparcamiento','Parada 426 · Párking Hospital',bus,paso[0],-.058,[[1832.021,-2570.859]])
  cruces.push(salida,paso)
  ramales.push(['Desde el aparcamiento de Astrofísica',bus,...salida,[1851.617,-2557.53],
    [1876.66,-2562.628],...paso,[1915,-2554.805],[1926,-2554.357],acceso])
}

export function* paseoConsultas(world){
  const {city}=world,real=!!city.survey
  if(!real && city.map.source!=='local')return
  const parada=city.transit.find(s=>s.ref===22)
  if(!parada || !city.bancoBahia)return
  const sombra=marquesinasHospital(world)
  yield
  const t=real?norte(sombra):sur(sombra)
  const zona=paseoBarrio(city,'Torrecárdenas',hour)
  const {p,centro,portal}=puertaBahia(real)
  const acceso=p(centro,4.23),umbral=p(centro,.14),puertas=p(centro,-5.54)
  const inicio=zona.vista('BusHospital','Parada 22 · Hospital Torrecárdenas',t.inicio,t.puerta,-.134,t.bus,
    {aliases:[parada.name,'Surbus','Autobús del hospital']})
  zona.vista('TaxisHospital','Taxis de Torrecárdenas',t.fila,taxisHospital(real),.096,t.desdeTaxi)
  const lado=real?[t.cruce[1]]:t.bus
  zona.vista('HospitalGeneral',real?'La antigua puerta de Torrecárdenas':'La puerta de Torrecárdenas',
    t.general,t.puerta,-.156,[...lado,...t.ramal])
  zona.vista('MarquesinasHospital','Las cinco marquesinas',sombra(-9.73),sombra(8.903),-.039,t.eje)
  zona.vista('FachadaBahia','El porche de Bahía de Almería',t.ala.at(-1),p(centro+4,0),-.27,t.desdeBahia.slice(0,-1))
  const camino=[...t.desdeBahia,acceso,umbral]
  const fin=zona.vista('PuertaBahia','Bahía de Almería · Consultas externas',puertas,portal,-.094,camino,
    {aliases:['Centro de Diagnóstico y Tratamiento','Edificio de Consultas Externas','CDT']})
  if(!inicio || !fin)return
  const seat=city.bancoBahia,espera=offset([seat.x,seat.z],0,-1.152,seat.yaw)
  zona.vista('BancoBahia','El banco de consultas',espera,p(centro+2,-4.623),-.032,[...camino,puertas],{seat})
  const r=walkingPath(inicio.access)
  r.leg('Parada de taxis',...t.giro,t.fila,...t.acera)
  if(real)r.leg('Hermandad de los Donantes de Sangre',...t.cruce)
  r.leg('Las cinco marquesinas',t.marquesinas[0],sombra(-9.73),t.marquesinas[1])
  r.leg('Bahía de Almería',...t.ala,acceso,umbral,puertas)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoConsultas',hour,
    from:'Parada del Hospital Torrecárdenas',to:'Consultas externas de Bahía de Almería',
    aliases:'centro de diagnóstico y tratamiento Torrecárdenas Surbus parada 22 taxis marquesinas consultas',
    hint:'Pasa junto a los taxis. Sigue las marquesinas hacia el oeste y entra entre las columnas del edificio de piedra clara.'}
  const cruces=t.pasos,ramales=[
    ['Hospital General',...t.ramal,t.general],
    ['Banco del porche',puertas,espera]
  ]
  if(real)aparcamiento(zona,acceso,cruces,ramales)
  yield* zona.enlazar(ruta,cruces,ramales)
}
