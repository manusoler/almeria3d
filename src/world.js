import { azanaStreet } from './azana.js'
import { poniente } from './poniente.js'
import { ponienteLocal } from './poniente-local.js'
import { comerciosNorte } from './comercios-norte.js'
import { farmaciaQuinientas } from './farmacia-quinientas.js'
import { bloquesDarrical } from './bloques-darrical.js'
import { autoescuela } from './autoescuela.js'
import { paseoPiscinaClub } from './paseo-piscina-club.js'
import { clubMar } from './paseo-dique.js'
import { puestosMar } from './puestos-mar.js'
import { dibujarPesca } from './cana.js'
import { puertoSur } from './puerto-sur.js'
import { intermodal } from './intermodal.js'
import { zapilloBarrio } from './zapillo-barrio.js'
import { viviendasJardin } from './casas-ciudad-jardin.js'
import { plazaColon } from './colon-ciudad-jardin.js'
import { paseoJardin } from './paseo-ciudad-jardin.js'
import { cortijoGrande } from './cortijo-grande.js'
import { barriosNorte } from './barrios-norte.js'
import { accesosBarcelona, aparcabicisBarcelona } from './barcelona-calles.js'
import { interiorNorte } from './interior-norte.js'
import { molinosBarrio } from './molinos-barrio.js'
import { diezmoBarrio } from './diezmo-barrio.js'
import { norteUrbano } from './norte-urbano.js'
import { norteEquipamientos } from './norte-equipamientos.js'
import { caridad } from './popular-caridad.js'
import { industriaCasi } from './industria-casi.js'
import { levante } from './levante.js'
import { huertas, dibujarHuertas } from './huertas.js'
import { vegaLevante } from './vega-levante.js'
import { cascoOeste } from './casco-oeste.js'
import { paseoGuitarra } from './paseo-guitarra.js'
import { paseoHospital } from './paseo-hospital.js'
import { puras } from './puras.js'
import { paseoCircular } from './paseo-circular.js'
import { paseoApolo } from './paseo-apolo.js'
import { paseoPreventorio } from './paseo-preventorio.js'
import { paseoCisterna } from './paseo-cisterna.js'
import { paseoInfancia } from './paseo-infancia.js'
import { paseoSocorro } from './paseo-socorro.js'
import { paseoAlmanzor } from './paseo-almanzor.js'
import { paseoSoportales } from './paseo-soportales.js'
import { paseoCostaSol } from './paseo-costa-sol.js'
import { paseoGranada } from './paseo-granada.js'
import { centro } from './centro.js'
import { paseoFama } from './paseo-fama.js'
import { fotoActual } from './postales.js'
import { equipamientos } from './equipamientos.js'
import { accesosParque } from './accesos-parque.js'
import { parqueViejo } from './parque-viejo.js'
import { jardinesSanMiguel } from './san-miguel.js'
import { parqueOliveros } from './oliveros.js'
import { paseoOliveros } from './paseo-oliveros.js'
import { paseoMirlo } from './paseo-mirlo.js'
import { paseoGalerias } from './paseo-galerias.js'
import { gloriaFuertes } from './gloria-fuertes.js'
import { jardinesGoleta } from './parque-goleta.js'
import { callesFeria } from './real-feria.js'
import { meriendaFeria } from './merienda-feria.js'
import { aparcamientoFeria } from './aparcamiento-feria.js'
import { calleInfantil } from './calle-infantil.js'
import { vallaFeria } from './valla-feria.js'
import { recintoConciertos } from './recinto-conciertos.js'
import { encuentros } from './encuentros.js'
import { plazaTagarete } from './plaza-tagarete.js'
import { paseoTagarete } from './moratin.js'
import { santaRita } from './santa-rita.js'
import { patioAltamira } from './patio-altamira.js'
import { llanoAmarillo } from './llano-amarillo.js'
import { plazaZapillo } from './plaza-zapillo.js'
import { plazaCajal } from './ramon-cajal.js'
import { parqueVallejo } from './vallejo.js'
import { parqueAdolfo } from './adolfo-suarez.js'
import { jardinesEnfermeria } from './enfermeria.js'
import { horacioFerrer } from './horacio-ferrer.js'
import { parcelasVerdes } from './parterres.js'
import { arriates } from './jardineria.js'
import { museum } from './museo.js'
import { guitarMuseum } from './museo-guitarra.js'
import { cervantes } from './cervantes.js'
import { delfin } from './delfin.js'
import { lookout } from './san-telmo.js'
import { meson } from './meson.js'
import { fishMarket, quemadero } from './puestos.js'
import { drawScale } from './fruteria.js'
import { observatory } from './sismologica.js'
import { santaIsabel } from './santa-isabel.js'
import { bibliotecaProvincial } from './biblioteca-oliveros.js'
import { molino } from './molino.js'
import { sanIgnacio } from './san-ignacio.js'
import { sanAntonio } from './san-antonio.js'
import { libertySquare } from './plaza-libertad.js'
import { greekPark } from './la-loma.js'
import { parkTrails } from './andarax-sur.js'
import { parqueAndarax } from './parque-andarax.js'
import { connectVega } from './paseo-vega.js'
import { connectParks } from './paseo-pajaros.js'
import { connectRestoy } from './paseo-restoy.js'
import { paseoSilencio } from './paseo-silencio.js'
import { paseoBerruezo } from './paseo-berruezo.js'
import { paseoPlaceta } from './paseo-placeta.js'
import { paseoVilches } from './paseo-vilches.js'
import { walkingSigns, senalesFeria } from './senales-paseos.js'
import { dogPark } from './pista-canina.js'
import { bizet } from './bizet.js'
import { paseoFamilias } from './paseo-familias.js'
import { connectShore } from './paseo-litoral.js'
import { nuevaParks } from './san-isidro.js'
import { elOcho } from './el-ocho.js'
import { linkHarbours, padillaGardens, shoreTrails } from './jardines-padilla.js'
import { zapilloSquares } from './zapillo.js'
import { vegaGardens } from './jardines-vega.js'
import { drawDogs } from './perro.js'
import { dibujarCanicas } from './mesa-canicas.js'
import { dibujarDamas } from './mesa-damas.js'
import { dibujarCromos } from './album-cromos.js'
import { dibujarRiego } from './riego.js'
import { dibujarTiteres } from './titeres-modelo.js'
import { pintarCometa } from './cometa-modelo.js'
import { araceli } from './araceli.js'
import { prepareBikeVisits } from './bicicleta.js'
import { addCycleParking, parkedRides } from './aparcabicis.js'
import { centreEntrances, stopEntrances } from './arrivals.js'
import { addBays, addTaxiRanks, ParkedCars } from './parking.js'
import { parkingHospital } from './parking-hospital.js'
import { bajadaGranada } from './bajada-granada.js'
import { Fairground } from './feria.js'
import { paseoFeria } from './paseo-feria.js'
import { drawWasher } from './tunnel.js'
import { drawGates } from './parking-gates.js'
import { drawDucks } from './andarax.js'
import { drawBay } from './bahia.js'
import { placeFlocks } from './bandadas.js'
import { drawBirds, disposeBirds } from './aves.js'
import { drawWheel } from './wheel.js'
import { Grid, along, clamp, len2, offset, outOfView, pose } from './math.js'
import { Obrador, REMOTE_MIN } from './obrador.js'
import { extents, interleave, nearEdge, Occlusion } from './occlusion.js'
import { Mesh, uploadCached } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { landscape, roadSections, terrainRows } from './ground.js'
import { linkPortals } from './portales.js'
import { calleFerrocarril } from './ferrocarril.js'
import { enlazarJaen } from './calle-jaen.js'
import { paseoRegiones } from './paseo-regiones.js'
import { paseoEstadio } from './paseo-estadio.js'
import { paseoConsultas } from './paseo-consultas.js'
import { instincion } from './instincion.js'
import { paseoMeson } from './paseo-meson.js'
import { paseoBares } from './paseo-bares.js'
import { paseoJulio } from './paseo-julio.js'
import { paseoMarbe } from './paseo-marbe.js'
import { paseoIndalpizza } from './paseo-indalpizza.js'
import { dibujar59 } from './vitrina-granada.js'
import { paseoPalma } from './paseo-palma.js'
import { paseoAmalia } from './paseo-amalia.js'
import { paseoCanga } from './paseo-canga.js'
import { paseoPinzon } from './paseo-pinzon.js'
import { paseoPeru } from './paseo-peru.js'
import { paseoAlondra } from './paseo-alondra.js'
import { paseoAzcona } from './paseo-azcona.js'
import { paseoSanidad } from './paseo-sanidad.js'
import { paseoResidencial } from './paseo-residencial.js'
import { paseoOrbera } from './paseo-orbera.js'
import { dibujarTaller, tallerArte } from './taller-arte.js'
import { paseoPoliclinica } from './paseo-policlinica.js'
import { paseoReloj } from './paseo-reloj.js'
import { paseoPatrona } from './paseo-patrona.js'
import { casaRua } from './casa-rua.js'
import { paseoMasterpool } from './paseo-masterpool.js'
import { paseoCuevas } from './paseo-cuevas.js'
import { paseoSereno } from './paseo-sereno.js'
import { paseoCruces } from './paseo-cruces.js'
import { paseoChantre } from './paseo-chantre.js'
import { paseoJover } from './paseo-jover.js'
import { paseoMasnou } from './paseo-masnou.js'
import { paseoLupion } from './paseo-lupion.js'
import { paseoSeneca } from './paseo-seneca.js'
import { paseoPubsReal } from './paseo-pubs-real.js'
import { paseoMayorazgo } from './paseo-mayorazgo.js'
import { paseoEduardo } from './paseo-eduardo.js'
import { paseoVueltaNoche } from './paseo-vuelta-noche.js'
import { enlazarPeatonales } from './paseo-barrio.js'
import { paseoRealSiloy } from './paseo-real-siloy.js'
import { paseoOfalia } from './paseo-ofalia.js'
import { paseoSocrates } from './paseo-socrates.js'
import { paseoGuzman } from './paseo-guzman.js'
import { paseoCuatroCalles } from './paseo-cuatro-calles.js'
import { paseoTrajano } from './paseo-trajano.js'
import { paseoCazard } from './paseo-cazard.js'
import { paseoRueda } from './paseo-rueda.js'
import { paseoIsla } from './paseo-isla.js'
import { paseoRachid } from './paseo-rachid.js'
import { paseoHomenajes } from './obras-paseo.js'
import { paseoPrensa } from './paseo-prensa.js'
import { paseo27 } from './neuroeducamos.js'
import { drawBuilding } from './buildings.js'
import { drawProp } from './props.js'
import { swingStops } from './balanceo.js'
import { prepareDepartures } from './salidas-pie.js'
import { seatNeighbours } from './bancos.js'
import { clearEntrances } from './plots.js'
import { addLandmarks } from './landmarks.js'
import { Horizon } from './horizon.js'
import { coastalMesh } from './coast.js'
import { scrub, riverBanks } from './nature.js'
import { indexRail, railMesh } from './rail.js'
import { clockHand, handAngle, segundero } from './relojes.js'

const SIZE=96
const key=(x,z)=>x+z*65536
// Interiores que siguen montados tras salir de ellos.
const RECENT_ROOMS=3

export const newRequests=()=>({key:new Float64Array(12).fill(NaN),list:null})

// Teselas que pide una cámara, ordenadas: primero las que faltan junto al
// ojo y después de cerca a lejos. Qué celdas entran, su distancia y si
// quedan a la espalda solo dependen del encuadre. Con la cámara quieta se
// conserva la lista y solo se repasa lo que depende de lo ya construido:
// el detalle con su histéresis y la urgencia de las que aún faltan. La
// clave son los valores exactos, así que cualquier otra cámara, perfil o
// tamaño de lienzo rehace la lista. El índice deshace los empates como lo
// haría una ordenación estable desde la cuadrícula.
export function tileRequests(memo,cache,ex,ez,dx,dz,range,cutoff,far,near,aerial,altitude,photo,preload){
  const q=memo.key,d=len2(dx,dz)||1
  const fresh=!memo.list || q[0]!==ex || q[1]!==ez || q[2]!==dx || q[3]!==dz || q[4]!==range || q[5]!==cutoff ||
    q[6]!==far || q[7]!==near || q[8]!==+aerial || q[9]!==altitude || q[10]!==+photo || q[11]!==+preload
  let sort=fresh
  if(fresh){
    q[0]=ex;q[1]=ez;q[2]=dx;q[3]=dz;q[4]=range;q[5]=cutoff
    q[6]=far;q[7]=near;q[8]=+aerial;q[9]=altitude;q[10]=+photo;q[11]=+preload
    const focusRadius=aerial?Math.min(far+73,316):0
    const column=Math.floor(ex/SIZE),row=Math.floor(ez/SIZE)
    const count=Math.ceil(range/SIZE)+1
    const list=memo.list=[]
    for (let i=-count;i<=count;i++) for (let j=-count;j<=count;j++) {
      const x=column+i,z=row+j
      const u=(x+.5)*SIZE-ex,v=(z+.5)*SIZE-ez
      const dist=len2(u,v)
      if (dist>range+73) continue
      const fwd=(u*dx+v*dz)/d
      const behind=outOfView(fwd,dist,cutoff,84)
      if (behind && dist>160) continue
      const fromAim=aerial?len2(u-dx,v-dz):dist
      if(aerial && dist>far+73 && fromAim>focusRadius+73)continue
      const scale=aerial?Math.min(dist,fromAim)+altitude*.54:dist
      const middle=aerial?Math.min(dist,fromAim):dist
      // Al saltar de calle, una fachada cercana puede pertenecer a la
      // tesela de al lado. Cubrir primero los 40 m que hay por delante,
      // antes de detallar las aceras que ya se ven bajo la cámara.
      const front=!photo && (dist<72 || !aerial && fwd>0 &&
        len2(Math.max(0,Math.abs(u)-SIZE/2),Math.max(0,Math.abs(v)-SIZE/2))<40)
      list.push({x,z,k:key(x,z),dist,scale,front,behind,priority:middle,i:list.length,lod:0,goal:0,old:undefined,close:null})
    }
  }
  const list=memo.list
  for(const r of list){
    const old=cache.get(r.k)
    // Hysteresis prevents rebuilding the same tile repeatedly at a detail boundary.
    const goal=r.scale<near+(old?.lod===2?40:0)?2:r.priority<near+142+(old?.lod===1?52:0)?1:0
    const close=!old && r.front
    if(close!==r.close)sort=true
    r.old=old
    r.goal=goal
    r.close=close
    // Bajo la pantalla de carga no se llega a ver la versión provisional.
    // Preparar el detalle definitivo por partes, empezando por el suelo.
    r.lod=close && !preload?Math.min(goal,1):goal
  }
  if(sort)list.sort((a,b)=>b.close-a.close || a.priority-b.priority || a.i-b.i)
  return list
}

// Siempre avanzar una pieza, incluso si ya se agotó el tiempo del
// fotograma. Sin límite (foto o suelo urgente), acabar en esta llamada.
function buildUntil(work,late){
  let step=work.next()
  while(!step.done && !late?.())step=work.next()
  return step.done?step.value:null
}

export class World {
  constructor(city,renderer) {
    if(city)for(const _ of this.prepare(city,renderer)){}
  }
  *prepare(city,renderer) {
    this.city=city
    this.renderer=renderer
    this.occlusion=new Occlusion(city.land)
    this.asked=newRequests()
    this.obrador=new Obrador()
    this.arrived=[]
    this.tiles=new Map()
    this.cache=new Map()
    this.reflectionTiles=new Map()
    this.roomIdle=0
    this.frame=0
    this.pending=0
    this.bytes=0
    const [sierra,sea]=yield* landscape(city.land,!!renderer.gl)
    // En WebGL la sierra es la mayor malla fija y sale entera de
    // landscape: en vez de guardar su copia de recuperación se vuelve a
    // construir tras un corte. Por software no hay copia que ahorrar.
    this.sierra=renderer.gl?{mesh:uploadCached(renderer,sierra),backdrop:true}:null
    this.sierraJob=null
    this.background=[this.sierra||{mesh:renderer.upload(sierra),backdrop:true},{mesh:renderer.upload(sea),backdrop:true}]
    this.landmarks=[]
    this.resident=0
    this.hands=[]
    this.proyecciones=[]
    this.movingParts=[]
    this.aplazados=city.land.heights?.mdt?[]:null
    yield [62,'Preparando Carrefour y los barrios…']
    yield* addLandmarks(this)
    this.fair=new Fairground()
    yield* this.fair.prepare(this)
    yield [68,'Ajustando las pendientes…']
    yield* city.land.grades.finishing(city.land)
    yield
    yield* city.land.grades.compact()
    const aplazados=this.aplazados
    this.aplazados=null
    if(aplazados)for(const dibuja of aplazados){
      yield
      dibuja()
    }
    yield
    renderer.beacons=city.beacons
    yield* city.restoreBuildings()
    yield [70,'Situando los portales y los comercios…']
    yield* linkPortals(city)
    yield* lookout(this)
    yield
    if(city.survey){
      azanaStreet(this)
      yield
      yield* cervantes(this)
      yield
      yield* meson(this)
      yield
      yield* delfin(this)
      yield
    }
    if(city.survey || city.map.source==='local')yield* museum(this)
    if(city.survey || city.map.source==='local'){
      yield* guitarMuseum(this)
      yield
    }
    if(city.quemadero){
      quemadero(this)
      yield
    }
    if(city.survey){
      fishMarket(this)
      yield
      yield* observatory(this)
      yield
      yield* santaIsabel(this)
      yield
      molino(this)
      yield
      yield* sanIgnacio(this)
      yield
      yield* sanAntonio(this)
      yield
      yield* araceli(this)
    }
    yield
    if(city.birdWalk?.square)yield* libertySquare(this,city.birdWalk.square)
    yield
    if(city.birdWalk?.garden)yield* greekPark(this,city.birdWalk.garden)
    yield
    yield [73,'Plantando los parques…']
    connectParks(city)
    if(city.nueva?.rink)yield* elOcho(this,city.nueva.rink)
    if(city.nueva)yield* nuevaParks(this,city.nueva)
    if(city.vega?.bizet)yield* dogPark(this,city.vega.bizet)
    if(city.vega?.andarax)yield* dogPark(this,city.vega.andarax)
    if(city.vega?.square)yield* bizet(this,city.vega)
    if(city.vega?.avenue)yield* vegaGardens(this,city.vega)
    yield* connectVega(city)
    yield* parkTrails(this)
    if(city.vega?.andarax)yield* parqueAndarax(this)
    yield* zapilloSquares(this)
    yield* padillaGardens(this)
    linkHarbours(this)
    yield
    yield* connectShore(city)
    yield* shoreTrails(this)
    let ferrocarril
    if(city.survey || city.map.source==='local'){
      if(!city.survey)yield* santaIsabel(this)
      yield
      yield* paseoFamilias(this)
      yield [74,'Levantando los barrios…']
      yield* poniente(this)
      if(!city.survey)yield* ponienteLocal(this)
      yield* puertoSur(this)
      yield* puestosMar(this)
      yield
      yield* clubMar(this)
      yield
      yield* paseoPiscinaClub(this)
      yield* intermodal(this)
      yield* accesosBarcelona(this)
      yield* zapilloBarrio(this)
      viviendasJardin(city)
      if(city.plazaEspana)plazaColon(city)
      yield
      yield* paseoJardin(city)
      yield* cortijoGrande(this)
      yield* barriosNorte(this)
      yield* interiorNorte(this)
      yield* molinosBarrio(this)
      yield* diezmoBarrio(this)
      yield [75,'Levantando los barrios del norte…']
      yield* norteUrbano(this)
      yield* norteEquipamientos(this)
      // Reservar la fachada de la plaza antes de asignar los locales genéricos.
      farmaciaQuinientas(city)
      yield* bloquesDarrical(city)
      yield* comerciosNorte(this)
      autoescuela(this.city)
      if(city.survey)yield* caridad(this)
      yield* industriaCasi(this)
      yield* levante(this)
      yield* vegaLevante(this)
      yield* huertas(this)
      yield* cascoOeste(this)
      yield [76,'Abriendo las plazas del centro…']
      yield* centro(this)
      yield* paseoApolo(city)
      yield* paseoCircular(city)
      yield* puras(this)
      yield* paseoFama(this)
      yield* parqueViejo(this)
      yield* accesosParque(city)
      yield* paseoHospital(city)
      yield* paseoGuitarra(city)
      yield* equipamientos(this)
      yield* bibliotecaProvincial(this)
      yield* jardinesSanMiguel(this)
      parqueOliveros(this)
      yield
      yield* gloriaFuertes(this)
      yield* jardinesGoleta(this)
      yield* recintoConciertos(this)
      if(city.survey)yield* callesFeria(this)
      meriendaFeria(this)
      yield
      aparcamientoFeria(this)
      yield
      yield* calleInfantil(this)
      yield* vallaFeria(this)
      plazaTagarete(this)
      yield
      plazaCajal(this)
      yield
      parqueVallejo(this)
      yield
      parqueAdolfo(this)
      yield
      jardinesEnfermeria(this)
      yield
      horacioFerrer(this)
      yield
      // Añadir las nuevas puertas al final del directorio para conservar
      // los índices de los locales y sus referencias en las terrazas.
      if(city.survey){
        ferrocarril=yield* calleFerrocarril(city)
        yield
        paseo27(city)
        yield
      }
      yield* santaRita(this)
      yield
      yield* plazaZapillo(this)
      yield
      yield* patioAltamira(this)
      yield
      yield* llanoAmarillo(this)
      yield
      yield* paseoTagarete(this)
      yield
      yield* paseoOliveros(this)
      yield
      yield* paseoMirlo(this)
      yield
      yield* paseoGalerias(this)
      yield
      yield* paseoGranada(city)
      yield
      yield* paseoCostaSol(this)
      yield
      yield* paseoPreventorio(this)
      yield
      yield* paseoSoportales(this)
      yield
      yield* paseoAlmanzor(this)
      yield
      yield* paseoSocorro(this)
      yield
      yield* paseoInfancia(this)
      yield
      yield* paseoCisterna(this)
      yield
    }
    city.fountains=[...(city.plazaEspana?.fountains||[]),...(city.litoral?.fountains||[]),
      ...(city.nueva?.fountains||[]),...(city.fuentesBarrio||[])]
    addTaxiRanks(city)
    stopEntrances(city)
    clearEntrances(city)
    if(city.survey)centreEntrances(city)
    yield* connectRestoy(city)
    yield
    yield* paseoVilches(this)
    yield
    yield* paseoBerruezo(city)
    yield
    yield* paseoSilencio(city)
    yield
    // El salón tiene ficha nueva. Darla de alta después de las demás
    // y cerrar aquí la red peatonal común de Ferrocarril y Jaén.
    if(ferrocarril)yield* enlazarJaen(city,ferrocarril)
    yield* paseoRegiones(this)
    yield* paseoEstadio(this)
    yield* paseoConsultas(this)
    yield* instincion(this)
    yield* paseoMeson(this)
    yield* paseoBares(this)
    yield* paseoJulio(this)
    yield* paseoMarbe(this)
    yield* paseoIndalpizza(this)
    yield* paseoPrensa(city)
    yield* paseoRachid(city)
    yield* paseoHomenajes(city)
    yield* paseoIsla(city)
    yield* paseoCazard(this)
    yield* paseoTrajano(city)
    yield
    yield* enlazarPeatonales(this,paseoCuatroCalles,paseoGuzman,paseoSocrates,paseoOfalia,paseoRealSiloy)
    yield* paseoJover(city)
    yield* paseoChantre(city)
    yield* paseoPoliclinica(city)
    yield
    yield* tallerArte(this)
    yield
    yield* paseoRueda(city)
    yield* paseoOrbera(city)
    yield* paseoResidencial(city)
    yield* paseoSanidad(this)
    yield* paseoAzcona(this)
    yield
    yield* paseoAlondra(this)
    yield
    yield* paseoPeru(city)
    yield
    yield* paseoPinzon(city)
    yield
    yield* paseoCanga(city)
    yield
    yield* paseoAmalia(city)
    yield
    yield* paseoPalma(city)
    yield
    yield* paseoPlaceta(this)
    yield
    yield* paseoEduardo(city)
    yield
    yield* paseoMayorazgo(this)
    yield
    yield* paseoPubsReal(city)
    yield
    yield* paseoSeneca(city)
    yield
    yield* paseoLupion(this)
    yield
    yield* paseoMasnou(city)
    yield
    yield* paseoVueltaNoche(this)
    yield
    yield* paseoCruces(city)
    yield
    yield* paseoSereno(city)
    yield
    yield* paseoCuevas(city)
    yield
    yield* paseoReloj(city)
    yield
    yield* paseoPatrona(city)
    yield
    yield* paseoMasterpool(city)
    yield
    yield* casaRua(city)
    yield
    yield [78,'Marcando los aparcamientos…']
    yield* addBays(city)
    yield* parkingHospital(this)
    yield* bajadaGranada(city)
    yield
    yield* addCycleParking(city)
    yield
    yield* walkingSigns(this)
    yield* prepareBikeVisits(city)
    aparcabicisBarcelona(city)
    yield* encuentros(this)
    yield* paseoFeria(city)
    yield* senalesFeria(this)
    swingStops(city)
    yield* seatNeighbours(city)
    prepareDepartures(city)
    yield* placeFlocks(city)
    yield [80,'Preparando el tráfico…']
    this.cars=new ParkedCars(renderer,city)
    this.horizon=new Horizon(city,renderer)
    yield
    yield* parcelasVerdes(city,SIZE)
    for (const e of city.net.edges) {
      if(e.id%4096===0)yield
      const n=Math.ceil(e.len/64)
      for (let i=0;i<n;i++) {
        const p=along(e.a,e.b,(i+.5)/n)
        this.tile(...p).parts.push({e,start:i*e.len/n,end:(i+1)*e.len/n})
      }
    }
    yield
    let cantidad=0
    for (const b of city.buildings){
      this.tile(b.cx,b.cz).blocks.push(b)
      if(++cantidad%4096===0)yield
    }
    for (const o of city.streetProps){
      this.tile(o.x,o.z).props.push(o)
      if(++cantidad%2048===0)yield
    }
    for (const edge of city.land.shore.pieces)this.tile(edge.x,edge.z).coast.push(edge)
    indexRail(this,city.map.rail)
    this.solid=new Mesh(8192)
    this.shade=new Mesh(256)
    // Ya están colocados los edificios, los objetos y las calles.
    // Conservar el orden y las referencias de cada elemento al ajustar
    // las listas de las celdas y las salidas de cada cruce.
    for(const owner of [city.land.grades,city.net,city]){
      for(const value of Object.values(owner))if(value instanceof Grid)yield* value.compact()
      yield
    }
    for(let i=0;i<city.net.nodes.length;i++){
      const node=city.net.nodes[i]
      if(node.edges.length)node.edges=node.edges.slice()
      if(i%2048===2047)yield
    }
    this.connect()
  }
  // La gráfica consulta las luces y los reflejos del mundo que se dibuja.
  connect(){
    const {renderer}=this
    renderer.beacons=this.city.beacons
    renderer.lightSources=this.sources=(x,z)=>this.lamps(x,z,renderer.lightRadius)
    if(renderer.supportProbe){
      renderer.neighborhood=this.neighborhood=(x,z)=>this.reflected(x,z)
      renderer.neighborhoodPending=!!this.local?.pending
      renderer.lastProbe=null
    }
  }
  clock(x,y,z,depth,yaw,radius,color){
    const [u,v]=offset([x,z],0,depth,yaw)
    for(const minute of [true,false]){
      const m=clockHand(radius,minute,color)
      this.hands.push({mesh:this.renderer.upload(m),x:u,y,z:v,yaw,minute})
    }
    return {x:u,y,z:v,yaw,r:radius}
  }
  // Pequeños mecanismos del paisaje con una o varias copias articuladas.
  // La simulación proporciona el tiempo, cada cámara reconstruye las poses.
  movingPart(mesh,x,z,range,...motions){
    this.movingParts.push({mesh:this.renderer.upload(mesh),x,z,range,motions})
  }
  lamps(x,z,radius=178){
    const cache=this.cachedLights
    if(cache?.radius===radius && len2(x-cache.x,z-cache.z)<23)return cache.lamps
    const lamps=[...this.city.fixtures.near(x,z,radius)]
    for (const p of this.city.features.near(x,z,radius)){
      if(p.type!=='lamp')continue
      const tall=p.height>=6,r=tall?1.61:0
      const y=(p.y??this.city.land.base(p.x,p.z))+p.height+(tall?.29:-.16)
      lamps.push([p.x+Math.sin(p.yaw)*r,y,p.z-Math.cos(p.yaw)*r,tall?1.1:.76])
    }
    this.cachedLights={x,z,radius,lamps}
    return lamps
  }
  tile(x,z) {
    const k=key(Math.floor(x/SIZE),Math.floor(z/SIZE))
    let obj=this.tiles.get(k)
    if (!obj) this.tiles.set(k,obj={parts:[],blocks:[],props:[],coast:[],rail:[]})
    return obj
  }
  attachLandmark(x,z,solid,radius=120,distance=1650,light=.62,reflect=true,blend=false) {
    if(!solid.count)return
    if(solid instanceof LandmarkMesh){
      const plan=solid.finish(light)
      if(plan.bytes<(solid.n*28+solid.count*4)*.84 && solid.n>=512){
        const entry={x,z,radius,distance,reflect,blend,plan,box:null,mesh:null,last:0}
        this.landmarks.push(entry)
        return entry
      }
      solid=plan.build()
    }
    // The alpha byte is otherwise unused on this opaque pass. It carries the
    // architectural spotlight strength without adding another mesh attribute.
    if(light)for(let i=19;i<solid.n*28;i+=28)solid.bytes[i]=Math.round(255*(1-light))
    const box=extents(solid)
    const entry={x,z,radius,distance,reflect,blend,box,mesh:this.renderer.upload(solid)}
    this.landmarks.push(entry)
    return entry
  }
  loadLandmark(obj,late){
    obj.last=this.frame
    if(obj.mesh || !obj.plan)return true
    const active=this.landmarkJob?.obj===obj
    let model=obj.built
    if(model)obj.built=null
    else{
      // Con margen de tiempo, los modelos grandes se construyen en otro
      // hilo. Si está ocupado, hay prisa o se está en la pantalla de
      // carga, se sigue aquí como siempre.
      if(late && !active && !this.preloading && obj.remote!==false && obj.plan.n>=REMOTE_MIN){
        if(obj.remote)return false
        if(this.obrador?.request(obj,this.receive)){
          obj.remote=true
          return false
        }
      }
      const work=active?this.landmarkJob.work:obj.plan.parts()
      model=buildUntil(work,late)
      if(!model){
        if(!active)this.landmarkJob={obj,work}
        return false
      }
    }
    if(active)this.landmarkJob=null
    obj.box??=extents(model)
    obj.mesh=uploadCached(this.renderer,model)
    this.resident+=obj.mesh?.bytes||0
    return true
  }
  // Rehacer la sierra por tramos tras soltarla. El relieve no cambia
  // después de la carga, así que la malla sale idéntica a la primera.
  loadSierra(late){
    const item=this.sierra
    if(!item || item.mesh)return true
    this.sierraJob??=landscape(this.city.land,true)
    const parts=buildUntil(this.sierraJob,late)
    if(!parts)return false
    this.sierraJob=null
    item.mesh=uploadCached(this.renderer,parts[0])
    return true
  }
  // Sin copia de recuperación, un contexto nuevo no podría restaurarla.
  dropSierra(){
    this.sierraJob=null
    if(!this.sierra?.mesh)return
    this.renderer.free(this.sierra.mesh)
    this.sierra.mesh=null
  }
  // Guardar la malla que llega hasta el siguiente fotograma que la pida.
  // Subirla aquí podría coincidir con un corte del contexto gráfico.
  receive=(obj,mesh)=>{
    obj.remote=undefined
    if(obj.mesh || !this.landmarks?.includes(obj))return
    obj.built=mesh
    obj.arrived=this.frame
    this.arrived??=[]
    this.arrived.push(obj)
  }
  streetLimit(){
    return (this.renderer.quality===0?62:154)*1048576
  }
  landmarkLimit(){
    return (this.renderer.ctx || this.renderer.quality===0?36:78)*1048576
  }
  trimLandmarks(eye,before=false){
    // Lo que llegó cuando ya nadie lo miraba no debe quedarse en memoria.
    if(this.arrived?.length)this.arrived=this.arrived.filter(obj=>{
      if(!obj.built)return false
      if(this.frame-obj.arrived<240)return true
      obj.built=null
      return false
    })
    const limit=this.landmarkLimit()
    for(const obj of this.landmarks){
      if(!obj.plan || !obj.mesh || obj.last===this.frame)continue
      const d=len2(obj.x-eye[0],obj.z-eye[2])
      if(before && d<Math.max(obj.distance,obj.overhead||0))continue
      // A reflection probe can still hold this entry behind the player.
      if(d<obj.radius+90 || this.resident<limit && d<obj.distance+142)continue
      this.resident-=obj.mesh.bytes||0
      this.renderer.free(obj.mesh)
      obj.mesh=null
      if(obj.reflect && this.local?.objects.includes(obj))this.local=null
    }
  }
  build(tx,tz,lod) {
    // El suelo urgente tiene prioridad sobre el reflejo. Ambos usan los
    // mismos búferes para no reservar una tercera pareja de mallas.
    this.reflecting=null
    return buildUntil(this.construct(tx,tz,lod,this.solid,this.shade))
  }
  // Una tesela detallada puede ocupar varios fotogramas. Cede el turno entre
  // piezas y no sustituye a la anterior hasta estar completa.
  *construct(tx,tz,lod,m,shadow) {
    const k=key(tx,tz)
    const tile=this.tiles.get(k), detail=lod===2
    const parked=[]
    m.clear(); shadow.clear()
    yield* terrainRows(this.city,tx*SIZE,tz*SIZE,SIZE,detail,m)
    yield
    if(detail)arriates(this.city,m,shadow,tx*SIZE,tz*SIZE,SIZE)
    scrub(this.city,tx*SIZE,tz*SIZE,SIZE,lod,m)
    riverBanks(this.city,tx*SIZE,tz*SIZE,SIZE,lod,m)
    yield
    if (tile) {
      if(tile.huertas)dibujarHuertas(this.city,tile.huertas,lod,m)
      if(tile.coast.length)coastalMesh(this.city,tile.coast,lod,m)
      if(tile.rail.length)railMesh(this.city,tile.rail,lod,m)
      yield
      yield* this.streets(tile,detail,m)
      if (lod) for(const p of tile.props){
        if(p.type==='parked')parked.push(this.cars.instance(p,shadow,detail))
        else drawProp(m,shadow,this.city,p,detail)
        yield
      }
    }
    const mesh=m.count?uploadCached(this.renderer,m):null
    const shade=shadow.count?uploadCached(this.renderer,shadow):null
    const bytes=(mesh?.bytes||0)+(shade?.bytes||0)
    this.evict(k)
    const block={tx,tz,mesh,box:mesh?extents(m):null,shade,parked,bytes,lod,used:this.frame}
    this.bytes+=bytes
    this.cache.set(k,block)
    return block
  }
  *streets(tile,detail,m){
    if(tile.parts.length){
      yield* roadSections(this.city,tile.parts,detail,m)
      yield
    }
    for(const b of tile.blocks){
      drawBuilding(m,b,this.city,detail)
      yield
    }
  }
  // Seguir con la tesela empezada. Avanza al menos una pieza por fotograma.
  advance(x,z,lod,late){
    if(!this.job){
      this.drafts??=[new Mesh(8192),new Mesh(256)]
      this.job={k:key(x,z),lod,work:this.construct(x,z,lod,...this.drafts)}
    }
    const block=buildUntil(this.job.work,late)
    if(block)this.job=null
    return block
  }
  evict(k) {
    const block=this.cache.get(k)
    if (!block) return
    this.renderer.free(block.mesh)
    this.renderer.free(block.shade)
    this.bytes-=block.bytes
    this.cache.delete(k)
  }
  // Al quedar en segundo plano conservar la última vista, sus reflejos
  // y la sala del jugador. Devolver solo lo que se puede reconstruir.
  releaseInactive(active){
    if(this.city.roomPool)this.city.roomPool.data=null
    for(const [k,block] of this.cache)if(block.used!==this.frame)this.evict(k)
    this.dropReflection(30)
    // Ni el borrador de las subidas, que se rehace con la siguiente malla.
    this.renderer.dropDraft?.()
    // Tampoco conservar lo que llegó del otro hilo y aún no se ha subido.
    for(const obj of this.arrived||[])obj.built=null
    this.arrived=[]
    for(const obj of this.landmarks){
      if(!obj.plan || !obj.mesh || obj.last===this.frame || this.local?.objects.includes(obj))continue
      this.resident-=obj.mesh.bytes||0
      this.renderer.free(obj.mesh)
      obj.mesh=null
    }
    for(const room of this.city.rooms?.values()||[])if(room!==active && room.handle)room.release(this.renderer)
  }
  // Mientras se abre otro plano podemos soltar lo que la cámara vuelve
  // a construir. Conservar la ciudad y los interiores por si falla la carga.
  clearViews(){
    if(this.carrozas)this.carrozas.dispose()
    if(this.city?.roomPool)this.city.roomPool.data=null
    for (const k of this.cache.keys()) this.evict(k)
    for(const obj of this.reflectionTiles.values())this.renderer.free(obj.mesh)
    this.reflectionTiles.clear()
    this.horizon?.clear()
    this.dropSierra()
    for(const obj of this.landmarks||[])if(obj.plan && obj.mesh){
      this.renderer.free(obj.mesh)
      obj.mesh=null
    }
    this.resident=this.pending=0
    this.last=this.local=null
    this.cars?.fleet.discard()
    this.reflecting=this.landmarkJob=this.job=null
    this.drafts=null
    if(this.neighborhood && this.renderer.neighborhood===this.neighborhood){
      this.renderer.neighborhoodPending=false
      this.renderer.lastProbe=null
    }
  }
  dispose() {
    this.clearViews()
    this.obrador?.close()
    for(const obj of this.arrived||[])obj.built=null
    this.arrived=[]
    // También sirve para un mundo que no se ha terminado de construir.
    if(this.equipoPesca)for(const m of this.equipoPesca.values())this.renderer.free(m)
    if(this.segundero)this.renderer.free(this.segundero)
    for (const list of [this.background,this.landmarks,this.hands,this.movingParts])for(const obj of list||[])if(obj.mesh)this.renderer.free(obj.mesh)
    this.fair?.dispose()
    this.cars?.dispose()
    if(this.bikeMeshes)for(const mesh of this.bikeMeshes.values())this.renderer.free(mesh)
    if(this.dockMeshes)for(const mesh of this.dockMeshes)if(mesh)this.renderer.free(mesh)
    if(this.washer)for(const mesh of Object.values(this.washer))this.renderer.free(mesh)
    if(this.scaleMeshes)for(const mesh of this.scaleMeshes)this.renderer.free(mesh)
    if(this.vitrina59)for(const mesh of this.vitrina59)this.renderer.free(mesh)
    if(this.prensaArte)for(const mesh of this.prensaArte)this.renderer.free(mesh)
    if(this.piezasCanicas)for(const mesh of this.piezasCanicas)this.renderer.free(mesh)
    if(this.damasMeshes)for(const mesh of this.damasMeshes)this.renderer.free(mesh)
    if(this.mallasCromos)for(const mesh of this.mallasCromos)this.renderer.free(mesh)
    if(this.mallasRiego)for(const mesh of this.mallasRiego)this.renderer.free(mesh)
    if(this.mallasTiteres)for(const mesh of Object.values(this.mallasTiteres))this.renderer.free(mesh)
    if(this.mallasCometa)for(const mesh of this.mallasCometa)this.renderer.free(mesh)
    if(this.boom)this.renderer.free(this.boom)
    if(this.ducks)for(const model of this.ducks.models)this.renderer.free(model)
    if(this.bay)for(const mesh of this.bay.models.values())this.renderer.free(mesh)
    for(const p of this.proyecciones||[])for(const foto of p.fotos)this.renderer.free(foto)
    disposeBirds(this)
    if(this.dogs)for(const model of this.dogs.values())for(const part of Object.values(model))this.renderer.free(part)
    if(this.wheel)for(const obj of [this.wheel.rim,...this.wheel.cars])this.renderer.free(obj.mesh)
    if(this.city.rooms)for(const room of this.city.rooms.values())room.release(this.renderer)
    // Al cambiar de mapa el siguiente mundo puede haber conectado ya
    // sus luces y sus reflejos al mismo motor de dibujo.
    const r=this.renderer
    if(this.neighborhood && r.neighborhood===this.neighborhood)r.neighborhood=null
    if(this.sources && r.lightSources===this.sources)r.lightSources=null
    if(r.hall && (this.city.rooms?.get(r.hall.id)===r.hall || this.city.halls?.includes(r.hall)))r.hall=null
    if(r.beacons===this.city.beacons)r.beacons=null
  }
  *reflectionTile(i,j){
    const {city,solid:mesh,shade:shadow}=this
    mesh.clear();shadow.clear()
    yield* terrainRows(city,i*SIZE,j*SIZE,SIZE,false,mesh)
    const tile=this.tiles.get(key(i,j))
    if(tile){
      if(tile.huertas)dibujarHuertas(city,tile.huertas,1,mesh)
      yield* this.streets(tile,false,mesh)
      for(const p of tile.props){
        drawProp(mesh,shadow,city,p,false)
        yield
      }
    }
    if(!mesh.count)return {i,j,mesh:null}
    return {i,j,box:extents(mesh),mesh:uploadCached(this.renderer,mesh)}
  }
  // Al bajar del coche y alejarse nadie vuelve a pedir el barrio del
  // reflejo. Sus teselas no cuentan en el presupuesto de calles: tras unos
  // segundos sin uso se devuelven, y se rehacen al volver a subir.
  dropReflection(idle=600){
    if(!this.reflectionTiles?.size && !this.local)return false
    if(this.local && this.frame-this.local.frame<idle)return false
    for(const obj of this.reflectionTiles?.values()||[])this.renderer.free(obj.mesh)
    this.reflectionTiles?.clear()
    this.reflecting=null
    this.local=null
    this.renderer.neighborhoodPending=false
    return true
  }
  // El retrovisor y la pintura comparten el barrio que rodea al coche.
  // Conservar lo que ya está listo y preparar primero la calle más próxima.
  reflected(x,z,ms=this.reflectionBudget??Infinity){
    if(this.local && len2(x-this.local.x,z-this.local.z)<12){
      // Seguir pidiéndolo es usarlo: sin esta marca caducaba con el coche delante.
      if(!this.local.pending){this.local.frame=this.frame;return this.local.objects}
      x=this.local.x;z=this.local.z
    }
    const start=performance.now(),late=()=>performance.now()-start>=ms
    const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE)
    for(const [k,obj] of this.reflectionTiles) {
      if(Math.abs(obj.i-cx)>2 || Math.abs(obj.j-cz)>2){
        this.renderer.free(obj.mesh)
        this.reflectionTiles.delete(k)
      }
    }
    const cells=[],queue=[]
    for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
      const d=len2((i+.5)*SIZE-x,(j+.5)*SIZE-z)
      if(d>164)continue
      const k=key(i,j)
      cells.push(k)
      if(!this.reflectionTiles.has(k))queue.push({i,j,k,d,priority:this.reflecting?.k===k?Math.min(d,72):d})
    }
    queue.sort((a,b)=>a.priority-b.priority)
    if(this.reflecting?.k!==queue[0]?.k)this.reflecting=null
    let pending=queue.length
    for(const {i,j,k,d} of queue){
      if(d>=72 && pending<queue.length && late())break
      this.reflecting??={k,work:this.reflectionTile(i,j)}
      const tile=buildUntil(this.reflecting.work,d<72?null:late)
      if(!tile)break
      this.reflectionTiles.set(k,tile)
      this.reflecting=null
      pending--
    }
    // No cambiar el orden de dibujo según el tiempo que haya tardado cada calle.
    const objects=[]
    for(const k of cells){
      const obj=this.reflectionTiles.get(k)
      if(obj?.mesh)objects.push(obj)
    }
    // Varias cámaras pueden consultar el mismo barrio en un fotograma.
    this.pending+=pending-(this.local && this.local.frame===this.frame?this.local.pending:0)
    this.renderer.neighborhoodPending=pending>0
    for (const o of this.landmarks){
      if(o.reflect && len2(o.x-x,o.z-z)<o.radius+55){this.loadLandmark(o);objects.push(o)}
    }
    this.local={x,z,objects,pending,frame:this.frame}
    return objects
  }
  // Acotar las salas por el presupuesto de la vista exterior. Con el
  // atlas de Estable usar solo lo que dejen libre calles y edificios.
  // Al ocultar la página se devuelven las inactivas en todos los perfiles.
  trimRooms(active,x,z){
    // El borrador de montaje de la mayor sala visitada llega a 9 MiB. Ya en
    // la calle, soltarlo a los diez segundos: reservarlo de nuevo cuesta
    // menos que conservarlo durante el resto del paseo.
    const pool=this.city.roomPool
    if(active)this.roomIdle=0
    else if(pool?.data && (this.roomIdle=(this.roomIdle||0)+1)>600)pool.data=null
    const rooms=this.city.preparedRooms
    if(!rooms?.size)return
    const light=this.renderer.layerSize===256
    const near=(this.renderer.profile?.near||0)+40
    let used=0
    for(const room of rooms){
      // Con poca memoria soltar al alejarnos las salas que se hicieron
      // en menos de un turno de carga. No interrumpir una entrada.
      if(room!==active && (!room.handle || light && room.buildMs<50 && len2(room.x-x,room.z-z)>near)){
        room.release(this.renderer)
      }else used+=room.bytes||0
    }
    // Fuera del presupuesto, conservar solo los tres interiores más
    // recientes: volver a uno anterior lo monta de nuevo, y los demás
    // dejan de ocupar memoria gráfica durante el resto del paseo.
    if(active)active.visited=this.roomVisit=(this.roomVisit||0)+1
    if(rooms.size>RECENT_ROOMS){
      const old=[...rooms].filter(room=>room!==active && room.handle).sort((a,b)=>(b.visited||0)-(a.visited||0))
      for(const room of old.slice(active?RECENT_ROOMS-1:RECENT_ROOMS)){
        used-=room.bytes||0
        room.release(this.renderer)
      }
    }
    const limit=this.landmarkLimit()+this.streetLimit()
    const available=light?limit-(this.resident||0)-(this.bytes||0):limit
    if(used<=available || rooms.size===1 && rooms.has(active))return
    for(const room of [...rooms].sort((a,b)=>a.buildMs-b.buildMs)){
      if(room===active)continue
      used-=room.bytes||0
      room.release(this.renderer)
      if(used<=available)break
    }
  }
  visible(camera,ms=6,preload=false,activeRoom=camera.room) {
    if(camera.room){
      this.pending=0
      if(this.asked)this.asked.list=null
      const room=camera.room
      const entering=this.renderer.hall!==room || !room.handle
      this.renderer.hall=room
      if(entering)this.trimRooms(room,room.x,room.z)
      const items=room.upload(this.renderer,camera.time,camera.roomState,camera.hour)
      if(entering)this.trimRooms(room,room.x,room.z)
      return items
    }
    const list=[], {eye,target,fov}=camera
    this.preloading=preload
    this.renderer.hall=this.city.hallAt(eye[0],eye[2])||this.city.hallAt(eye[0],eye[2],43)
    const {far,near}=this.renderer.profile
    const dx=target[0]-eye[0], dz=target[2]-eye[2], d=len2(dx,dz)||1
    const aspect=this.renderer.width/this.renderer.height
    const tangent=Math.tan(fov/2)*aspect
    // Al inclinar la mirada, las esquinas de la imagen abarcan más ángulo.
    const tilt=Math.atan2(Math.abs(eye[1]-target[1]),d)
    const edge=Math.cos(tilt)-Math.tan(fov/2)*Math.sin(tilt)
    let cutoff=Math.cos(Math.min(Math.PI,Math.atan2(tangent,edge)+.14)),range=far
    const focusRadius=camera.aerial?Math.min(far+73,316):0
    if(camera.aerial){
      // At a steep down angle the bottom two corners of the frustum can
      // actually be behind the eye. All four quadrants can be in view.
      // Keep the ground under the aim point detailed even if the radius
      // extends beyond the street-level streaming distance on a phone.
      range=Math.max(far,d+focusRadius)
      const dip=Math.atan2(eye[1]-target[1],d),h=Math.tan(fov/2)
      const bottom=Math.cos(dip)-h*Math.sin(dip)
      cutoff=bottom>0?Math.cos(Math.atan2(tangent,bottom)+.156):-1
      const up=Math.sin(dip)-h*Math.cos(dip)
      if(up>.233){
        const width=Math.hypot(Math.cos(dip)+h*Math.sin(dip),tangent)
        range=Math.min(range,Math.max(92,(camera.altitude+51)*width/up))
      }
    }
    const start=performance.now(),photo=ms===Infinity
    const moved=this.last?len2(eye[0]-this.last[0],eye[2]-this.last[2]):Infinity
    const from=!photo && !camera.aerial && moved>.01 && moved<5?this.last:null
    this.reflectionBudget=Math.max(1,ms*.4)
    // Al viajar falta todo el barrio. Gastar algo más en los primeros
    // fotogramas para que aparezca pronto, sin construirlo de una vez.
    if(moved>90)this.arrival=14
    else if(this.arrival)this.arrival--
    this.last=[eye[0],0,eye[2]]
    if(this.arrival && !preload)ms=Math.max(ms,this.arrival===14?46:13)
    // Tras un viaje, si la cámara sigue quieta y el barrio del retrovisor
    // ya está listo, emplear su turno en acabar las calles del encuadre.
    // Al mover el coche o cambiar de vista se recupera el reparto habitual.
    const spare=this.pending && moved<.001 && !camera.aerial && ms>0 && ms<=7 &&
      this.renderer.supportProbe && this.local && !this.local.pending?this.reflectionBudget:0
    this.reflectionBudget-=spare
    const late=()=>performance.now()-start>=ms+spare
    if(!preload)this.occlusion.start(eye)
    this.frame++
    if(this.reflectionTiles.size && this.frame%64===0)this.dropReflection()
    // Tras un viaje, descartar antes de la primera subida las calles que
    // ya no caben en la nueva vista. Conservar el solape y la histéresis.
    if(moved>90 && this.cache.size){
      // Las excepciones con índices de 32 bits no deben fijar la
      // capacidad de los borradores para el resto de la partida.
      if(!this.job && this.drafts?.[0].capacity>65536)this.drafts=null
      if(!this.reflecting && this.solid?.capacity>65536)this.solid=new Mesh(8192)
      for(const [k,{tx,tz}] of this.cache){
        if(len2((tx+.5)*SIZE-eye[0],(tz+.5)*SIZE-eye[2])>range+73)this.evict(k)
      }
      this.trimLandmarks(eye,true)
    }
    const requests=tileRequests(this.asked||=newRequests(),this.cache,eye[0],eye[2],dx,dz,range,cutoff,far,near,!!camera.aerial,camera.aerial?camera.altitude:0,photo,preload)
    let steps=0,closePending=false
    this.pending=0
    // Con la cascada de sombras lejanas de Alto y Ultra, las teselas y los
    // edificios de alrededor se marcan como inmóviles: la pasada lejana los
    // dibuja aunque queden tapados o fuera del alcance de la sombra cercana.
    // En los demás perfiles y por software la lista no cambia.
    const distant=!camera.aerial && !!this.renderer.farShadow
    const {job}=this
    // Una captura pide todo el detalle en una sola pasada. La tesela
    // empezada no debe bloquear a las que ahora se necesitan antes.
    if(job && (photo || !requests.some(r=>key(r.x,r.z)===job.k && r.lod===job.lod && r.old?.lod!==job.lod)))this.job=null
    for (const {x,z,dist,lod,goal,old,behind,close} of requests) {
      let block=old
      if (!old || old.lod!==lod) {
        const k=key(x,z)
        // Bajo la cámara no puede faltar el suelo. Las demás esperan turno
        // y conservan mientras tanto el detalle que tenían.
        if(!preload && !photo && !old && dist<72){
          if(this.job?.k===k)this.job=null
          block=this.build(x,z,lod)
        }else if((!this.job || this.job.k===k) && (!steps++ || !late()))block=this.advance(x,z,lod,late)||old
        if(block?.lod!==goal){
          this.pending++
          if(close)closePending=true
        }
      }
      if (!block) continue
      block.used=this.frame
      if(preload)continue
      if (block.mesh) {
        list.push({mesh:block.mesh,box:block.box,edge:nearEdge(block.box,eye[0],eye[2]),far:camera.aerial?Math.max(far,camera.radius+365):undefined,cast:camera.aerial?len2(target[0]-(x+.5)*SIZE,target[2]-(z+.5)*SIZE)<233:dist<166,hidden:behind,still:distant && dist<330})
        if(!behind && dist<160) {
          const tile=this.tiles.get(key(x,z))
          if(tile)this.occlusion.blockers(tile.blocks)
        }
      }
      if (block.parked.length)this.cars.draw(list,block.parked,eye,dx/d,dz/d,cutoff,camera.aerial?target:null,from)
      if (block.shade && !behind) list.push({mesh:block.shade,blend:true})
    }
    // Durante la carga la cámara está quieta. Cubrir primero el suelo
    // cercano. Después, alternar las demás calles con los edificios.
    if(preload && closePending)return
    // «Fluido» draws singular buildings from a shorter distance. They are
    // most of the triangles once the ordinary blocks have been reduced.
    const close=!camera.aerial && this.renderer.quality===0?.62:1
    const singular=[],queue=[]
    for(const obj of this.landmarks) {
      const u=obj.x-eye[0],v=obj.z-eye[2],dist=len2(u,v)
      // The bowl of an open stadium remains visible through the roof
      // when looking down from a hill, the Ferris wheel or a camera.
      const distance=close<1?Math.min(obj.distance,Math.max(obj.radius+far*.5,obj.distance*close)):obj.distance
      if(dist>=Math.max(distance,obj.overhead||0))continue
      // Sin medidas todavía no se sabe si asoma por encima de su cubierta.
      const reach=obj.overhead && (!obj.box || eye[1]>obj.box[1]+obj.box[4]+2)?obj.overhead:distance
      if(dist>=reach)continue
      const behind=outOfView((u*dx+v*dz)/d,dist,cutoff,obj.radius*1.1)
      const cast=camera.aerial?len2(obj.x-target[0],obj.z-target[2])<obj.radius+162:dist<obj.radius+100
      if(!cast && behind)continue
      const entry={obj,dist,reach,cast,behind}
      singular.push(entry)
      if(obj.plan && !obj.mesh)queue.push(entry)
    }
    // Conservar un solo edificio a medio hacer y solo mientras se vea.
    const active=this.landmarkJob?.obj
    queue.sort((a,b)=>a.obj===active?-1:b.obj===active?1:a.dist-a.obj.radius-b.dist+b.obj.radius)
    if(active && queue[0]?.obj!==active)this.landmarkJob=null
    for(const [i,{obj,dist}] of queue.entries()){
      if(photo || !preload && dist<=obj.radius+24)this.loadLandmark(obj)
      else if((i && late()) || !this.loadLandmark(obj,late))this.pending++
    }
    // La sierra cierra el fondo. Va después de lo cercano y cuenta como
    // pendiente para que la recuperación de la imagen espere a tenerla.
    if(!this.loadSierra(photo?null:late))this.pending++
    for(const entry of singular){
      const {obj,reach,cast,behind}=entry
      if(obj.plan && !obj.mesh)continue
      obj.last=this.frame
      if(preload)continue
      entry.item={mesh:obj.mesh,box:obj.box,far:reach,inMirror:obj.inMirror,cast:cast && !obj.blend,blend:obj.blend,hidden:behind,still:distant && !obj.blend && entry.dist<obj.radius+270}
    }
    // Cada singular sale entre las teselas según su distancia.
    if(!preload)interleave(list,singular,eye[0],eye[2])
    this.trimLandmarks(eye)
    this.trimRooms(activeRoom,eye[0],eye[2])
    if(!camera.aerial || range>=far*.78){
      // Si la ortofoto aún se está abriendo, evitar rehacer el fondo.
      // Nunca esperar por ella cuando ya está listo el barrio.
      // Los perfiles ligeros no la abren hasta que se pide el mapa.
      if(preload && this.pending && this.city.map.aerial && !this.horizon.images && this.renderer.layerSize>512)return
      const budget=preload && !this.pending?ms-(performance.now()-start):ms*.15
      this.pending+=this.horizon.append(list,eye,dx/d,dz/d,cutoff,far,Math.max(.67,budget))
    }
    if(preload)return
    this.finishView(list,camera,dx/d,dz/d,cutoff)
    // Aprovechar solo el tiempo que sobre tras preparar la ciudad. El
    // tráfico se dibuja después y aporta candidatos para el próximo paso.
    const fleet=this.cars.fleet
    if(fleet.next>=0)fleet.prime(!photo && !camera.aerial && moved<5 && !late())
    return list
  }
  finishView(list,camera,dx,dz,cutoff){
    const {eye}=camera
    this.occlusion.filter(list)
    this.fair.draw(list,camera,dx,dz,cutoff)
    parkedRides(this,list,camera)
    if(this.washer)drawWasher(this,list,camera)
    if(this.city.scales)for(const scale of this.city.scales)drawScale(this,list,camera,scale)
    if(this.boom)drawGates(this,list,camera)
    if(this.ducks)drawDucks(this.ducks,list,camera)
    if(this.bay)drawBay(this,list,camera,dx,dz,cutoff)
    for(const p of this.proyecciones)if(len2(p.x-eye[0],p.z-eye[2])<84)list.push(fotoActual(p,camera.time))
    for(const part of this.movingParts)if(len2(part.x-eye[0],part.z-eye[2])<part.range){
      const active=camera.swing??camera.exercise??camera.music
      for(const motion of part.motions)list.push({mesh:part.mesh,model:motion(camera.time??0,active,camera),cast:true})
    }
    if(this.city.flocks)drawBirds(this,list,camera)
    if(this.city.courses)drawDogs(this,list,camera)
    if(camera.recuerdo59)dibujar59(this,list,camera)
    if(this.city.torculo)dibujarTaller(this,list,camera)
    if(this.piezasCanicas)dibujarCanicas(this,list,camera)
    if(this.damasMeshes)dibujarDamas(this,list,camera)
    if(camera.cromos)dibujarCromos(this,list,camera)
    if(this.mallasRiego)dibujarRiego(this,list,camera)
    if(this.mallasTiteres)dibujarTiteres(this,list,camera)
    if(this.mallasCometa)pintarCometa(this,list,camera)
    if(this.wheel)drawWheel(this.wheel,list,camera)
    dibujarPesca(this,list,camera)
    if(camera.uvas){
      const {x,y,z,yaw,r}=this.city.nochevieja.reloj
      this.segundero??=this.renderer.upload(segundero(r))
      const giro=handAngle(camera.uvas.t/60,true)
      list.push({mesh:this.segundero,model:pose(x,y,z,yaw,0,giro),far:250})
    }
    for(const h of this.hands)if(len2(h.x-eye[0],h.z-eye[2])<228){
      const theta=handAngle(camera.hour,h.minute)
      list.push({mesh:h.mesh,model:pose(h.x,h.y,h.z,h.yaw,0,theta),far:250})
    }
    // El relieve y el mar, al final: lo que tapan las calles no se sombrea.
    for(const item of this.background)if(item.mesh)list.push(item)
    const limit=this.streetLimit()
    for (const [k,v] of this.cache) if (this.frame-v.used>240 || (this.bytes>limit && v.used!==this.frame)) this.evict(k)
  }
}
