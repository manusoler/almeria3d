import assert from 'node:assert/strict'
import { district, districts, destination, places } from '../src/almeria.js'
import { otherViews } from '../src/arrivals.js'
import { drawBay, sailing } from '../src/bahia.js'
import { bin, hold } from '../src/descarga.js'
import { carCollision } from '../src/driving.js'
import { orderedPlaces, districtMarkers, markerAt } from '../src/map-places.js'
import { posture } from '../src/marcha.js'
import { distance, offset, point, pose, TAU } from '../src/math.js'
import { streetFinish } from '../src/mobiliario.js'
import { restorable, snapshot } from '../src/partida.js'
import { scopeReading } from '../src/prismaticos.js'
import { districtEntry } from '../src/rincones.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { SURFACE } from '../src/terrain.js'
import { checkNorte } from './barrios-norte.mjs'
import { checkSantaRita } from './santa-rita.mjs'
import { checkPlazaZapillo } from './plaza-zapillo.mjs'
import { checkPatioAltamira } from './patio-altamira.mjs'
import { checkMaranon } from './paseo-maranon.mjs'
import { checkPaseoPalma } from './paseo-palma.mjs'
import { checkDinamo } from './dinamo.mjs'
import { checkPaseoAmalia } from './paseo-amalia.mjs'
import { checkCanga } from './paseo-canga.mjs'
import { checkPinzon } from './paseo-pinzon.mjs'
import { checkAbril } from './paseo-abril.mjs'
import { checkLlano } from './llano-amarillo.mjs'
import { checkTagarete } from './tagarete.mjs'
import { checkPaseoOliveros } from './paseo-oliveros.mjs'
import { checkPaseoMirlo } from './paseo-mirlo.mjs'
import { checkGalerias } from './paseo-galerias.mjs'
import { checkCubillas } from './paseo-cubillas.mjs'
import { checkCostaSol } from './paseo-costa-sol.mjs'
import { checkPreventorio } from './paseo-preventorio.mjs'
import { checkSilencio } from './paseo-silencio.mjs'
import { checkBerruezo } from './paseo-berruezo.mjs'
import { checkPlaceta } from './paseo-placeta.mjs'
import { checkVilches } from './paseo-vilches.mjs'
import { checkSanAnton } from './paseo-san-anton.mjs'
import { checkCastillo } from './paseo-castillo.mjs'
import { checkIldefonso } from './paseo-ildefonso.mjs'
import { checkRegiones } from './paseo-regiones.mjs'
import { checkBoda } from './boda-burlo.mjs'
import { checkPeru } from './paseo-peru.mjs'
import { checkMerced } from './paseo-merced.mjs'
import { checkEstadioBus } from './paseo-estadio.mjs'
import { checkConsultas } from './paseo-consultas.mjs'
import { checkParkingHospital } from './parking-hospital.mjs'
import { checkBajadaGranada } from './bajada-granada.mjs'
import { checkAbadia } from './instincion.mjs'
import { checkIndalpizza } from './paseo-indalpizza.mjs'
import { checkMeson } from './paseo-meson.mjs'
import { checkNaranjito } from './paseo-naranjito.mjs'
import { checkGoletaParque } from './paseo-goleta.mjs'
import { checkCisterna } from './paseo-cisterna.mjs'
import { checkInfancia } from './paseo-infancia.mjs'
import { checkSocorro } from './paseo-socorro.mjs'
import { checkAlmanzor } from './paseo-almanzor.mjs'
import { checkBancoFlores } from './banco-flores.mjs'
import { checkCanicas } from './canicas.mjs'
import { checkAlondra } from './paseo-alondra.mjs'
import { checkTaller } from './torculo.mjs'
import { checkPoliclinica } from './paseo-policlinica.mjs'
import { checkReloj } from './paseo-reloj.mjs'
import { checkPatrona } from './paseo-patrona.mjs'
import { checkMasterpool } from './paseo-masterpool.mjs'
import { checkPatioLuces } from './patio-luces.mjs'
import { checkCasaRua } from './casa-rua.mjs'
import { checkCuevas } from './paseo-cuevas.mjs'
import { checkSereno } from './paseo-sereno.mjs'
import { checkCruces } from './paseo-cruces.mjs'
import { checkChantre } from './paseo-chantre.mjs'
import { checkJover } from './paseo-jover.mjs'
import { checkPaloSanto } from './palo-santo.mjs'
import { checkMasnou } from './paseo-masnou.mjs'
import { checkLupion } from './paseo-lupion.mjs'
import { checkBrutus } from './karaoke-sala.mjs'
import { checkTrece } from './billar-sala.mjs'
import { checkPorron } from './dardos-sala.mjs'
import { checkFutbolin } from './futbolin-sala.mjs'
import { checkSeneca } from './paseo-seneca.mjs'
import { checkPubsReal } from './paseo-pubs-real.mjs'
import { checkMayorazgo } from './paseo-mayorazgo.mjs'
import { checkEduardo } from './paseo-eduardo.mjs'
import { checkTrajano } from './paseo-trajano.mjs'
import { checkCazard } from './paseo-cazard.mjs'
import { checkAzcona } from './paseo-azcona.mjs'
import { checkPiscinaClub } from './paseo-piscina-club.mjs'
import { checkClub } from './paseo-dique.mjs'
import { checkPesca } from './pesca.mjs'
import { checkUvas } from './uvas.mjs'
import { checkCabalgata } from './cabalgata.mjs'
import { checkSanidad } from './paseo-sanidad.mjs'
import { checkResidencial } from './paseo-residencial.mjs'
import { checkOrbera } from './paseo-orbera.mjs'
import { checkRueda } from './paseo-rueda.mjs'
import { checkIsla } from './paseo-isla.mjs'
import { checkPintadas } from './paseo-pintadas.mjs'
import { checkPrensa } from './paseo-prensa.mjs'
import { checkCromos } from './cromos.mjs'
import { checkArtes } from './paseo-artes.mjs'
import { checkJulio } from './paseo-julio.mjs'
import { checkRachid } from './rachid.mjs'
import { checkMarbe } from './paseo-marbe.mjs'
import { checkBares } from './paseo-bares.mjs'
import { checkClasica } from './paseo-clasica.mjs'
import { checkVueltaNoche } from './paseo-vuelta-noche.mjs'
import { checkRealSiloy } from './paseo-real-siloy.mjs'
import { checkOfalia } from './paseo-ofalia.mjs'
import { checkSocrates } from './paseo-socrates.mjs'
import { checkGuzman } from './paseo-guzman.mjs'
import { checkCuatroCalles } from './paseo-cuatro-calles.mjs'
import { checkGuarapo } from './paseo-guarapo.mjs'
import { checkCalleTrece } from './paseo-calle-trece.mjs'
import { checkMaracas } from './paseo-maracas.mjs'
import { checkPiripi } from './paseo-piripi.mjs'
import { checkBambalina } from './paseo-bambalina.mjs'
import { checkQueseria } from './paseo-queseria.mjs'
import { checkEntrefinos } from './paseo-entrefinos.mjs'
import { checkCroquetas } from './croquetas.mjs'
import { checkCasaPadilla } from './paseo-casa-padilla.mjs'
import { checkUnion } from './paseo-union.mjs'
import { checkUrrutia } from './paseo-urrutia.mjs'
import { checkSilva } from './paseo-silva.mjs'
import { checkEsclavas } from './paseo-esclavas.mjs'
import { checkNaranjos } from './patio-naranjos.mjs'
import { checkSoportales } from './paseo-soportales.mjs'
import { checkGranada } from './paseo-granada.mjs'
import { checkCruz } from './paseo-cruz.mjs'
import { checkCupula } from './la-cupula.mjs'
import { checkGabinete } from './gabinete.mjs'
import { checkBarrasMar } from './barras-mar.mjs'
import { checkInteriorNorte } from './interior-norte.mjs'
import { checkAlcampo } from './alcampo.mjs'
import { checkMolinosBarrio } from './molinos-barrio.mjs'
import { checkDiezmoBarrio } from './diezmo-barrio.mjs'
import { checkIndustriaCasi } from './industria-casi.mjs'
import { checkLevante } from './levante.mjs'
import { checkHuertas } from './huertas.mjs'
import { checkVegaLevante } from './vega-levante.mjs'
import { checkZapilloBarrio } from './zapillo-barrio.mjs'
import { checkCiudadJardin } from './ciudad-jardin.mjs'
import { checkCascoOeste } from './casco-oeste.mjs'
import { checkPoniente } from './poniente.mjs'
import { checkPonienteLocal } from './poniente-local.mjs'
import { checkComerciosNorte } from './comercios-norte.mjs'
import { checkSalaApolo } from './sala-apolo.mjs'
import { checkGuitarra } from './museo-guitarra.mjs'
import { checkMatias } from './kiosko-matias.mjs'
import { checkCampus } from './campus-ual.mjs'
import { checkPuertoSur } from './puerto-sur.mjs'
import { checkIntermodal } from './intermodal.mjs'
import { checkCircular } from './paseo-circular.mjs'
import { checkPaseoApolo } from './paseo-apolo.mjs'
import { checkBarcelona } from './barcelona.mjs'
import { checkCortijoGrande } from './cortijo-grande.mjs'
import { checkCasaCine } from './casa-cine.mjs'
import { checkSanJuan } from './san-juan.mjs'
import { checkRefugios } from './refugios.mjs'
import { checkPuras } from './puras.mjs'
import { checkNorteEquipamientos } from './norte-equipamientos.mjs'
import { checkCaridad } from './popular-caridad.mjs'
import { checkCentroActual } from './centro-actual.mjs'
import { checkCompania } from './lugar-compania.mjs'
import { checkSindicatos } from './casa-sindical.mjs'
import { checkPaseosCentro } from './paseos-centro.mjs'
import { checkEstrellas } from './estrellas.mjs'
import { checkAmalia } from './amalia.mjs'
import { checkNorteUrbano } from './norte-urbano.mjs'
import { checkBirds } from './pajaros.mjs'
import { checkActivities } from './actividades.mjs'
import { checkMisiones } from './misiones.mjs'
import { checkGente } from './gente.mjs'
import { checkCronica } from './cronica.mjs'
import { checkCasetas } from './casetas-feria.mjs'
import { checkPaseoFeria } from './paseo-feria.mjs'
import { checkPuestosFeria } from './puestos-feria.mjs'
import { checkAutoescuela } from './autoescuela.mjs'
import { checkKart } from './kart.mjs'
import { checkAndarax } from './andarax.mjs'
import { checkParqueAndarax } from './parque-andarax.mjs'
import { checkAthletes } from './paso-pista.mjs'
import { checkNueva } from './nueva-andalucia.mjs'
import { checkPadre } from './padre-mendez.mjs'
import { checkShore } from './litoral.mjs'
import { checkRestoy } from './restoy.mjs'
import { checkDepositos } from './depositos.mjs'
import { checkCarAccess } from './accesos-coche.mjs'
import { checkBiblioteca } from './biblioteca.mjs'
import { checkFamilias } from './familias.mjs'
import { checkArgentinita } from './paseo-argentinita.mjs'
import { checkPizza } from './pizza-lopez.mjs'
import { checkRiberaUAL } from './paseo-ribera-ual.mjs'
import { checkVega } from './vega.mjs'
import { checkPedro } from './san-pedro.mjs'

const tick=(sim,s,keys={},hz=30)=>{
  for(let i=0;i<Math.round(s*hz);i++)sim.update(1/hz,keys)
}
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)

export function checkDistricts(check,city,world,plan){
  checkSantaRita(check,city,plan)
  checkPlazaZapillo(check,city,plan)
  checkPatioAltamira(check,city,plan)
  checkMaranon(check,city,plan)
  checkAbril(check,city,plan)
  checkPinzon(check,city,plan)
  checkCanga(check,city,plan)
  checkPaseoAmalia(check,city,plan)
  checkDinamo(check,city,plan)
  checkPaseoPalma(check,city,plan)
  checkLlano(check,city,plan)
  checkTagarete(check,city,plan)
  checkPaseoOliveros(check,city,plan)
  checkPaseoMirlo(check,city,plan)
  checkGalerias(check,city,plan)
  checkCubillas(check,city,plan)
  checkGranada(check,city,plan)
  checkCruz(check,city,plan)
  checkCupula(check,city,plan)
  checkGabinete(check,city,plan)
  checkBarrasMar(check,city,plan)
  checkCostaSol(check,city,plan)
  checkPreventorio(check,city,plan)
  checkSoportales(check,city,plan)
  checkAlmanzor(check,city,plan)
  checkEsclavas(check,city,plan)
  checkSilva(check,city,plan)
  checkUrrutia(check,city,plan)
  checkUnion(check,city,plan)
  checkCasaPadilla(check,city,plan)
  checkCroquetas(check,city,plan)
  checkEntrefinos(check,city,plan)
  checkQueseria(check,city,plan)
  checkBambalina(check,city,plan)
  checkPiripi(check,city,plan)
  checkMaracas(check,city,plan)
  checkCalleTrece(check,city,plan)
  checkGuarapo(check,city,plan)
  checkCuatroCalles(check,city,plan)
  checkGuzman(check,city,plan)
  checkSocrates(check,city,plan)
  checkOfalia(check,city,plan)
  checkRealSiloy(check,city,plan)
  checkVueltaNoche(check,city,plan)
  checkClasica(check,city,plan)
  if(city.survey)checkBancoFlores(check,city,plan)
  if(city.survey)checkArtes(check,city,plan)
  if(city.survey)checkJulio(check,city,plan)
  if(city.survey)checkMarbe(check,city,plan)
  checkRachid(check,city,plan)
  checkBares(check,city,plan)
  checkNaranjos(check,city,plan)
  checkSocorro(check,city,plan)
  checkInfancia(check,city,world,plan)
  checkCisterna(check,city,plan)
  checkVilches(check,city,plan)
  checkPlaceta(check,city,plan)
  checkBerruezo(check,city,plan)
  checkSilencio(check,city,plan)
  checkSanAnton(check,city,plan)
  checkCastillo(check,city,plan)
  checkIldefonso(check,city,plan)
  checkRegiones(check,city,plan)
  checkBoda(check,city,plan)
  checkMerced(check,city,plan)
  checkPeru(check,city,plan)
  checkEstadioBus(check,city,plan)
  checkConsultas(check,city,plan)
  checkParkingHospital(check,city,plan)
  checkBajadaGranada(check,city,plan)
  checkAbadia(check,city,plan)
  checkIndalpizza(check,city,plan)
  checkMeson(check,city,plan)
  checkNaranjito(check,city,plan)
  checkGoletaParque(check,city,plan)
  checkDepositos(check,city,plan)
  checkBiblioteca(check,city,plan)
  checkCarAccess(check,city,plan)
  checkAthletes(check,city,plan)
  checkActivities(check,city,plan)
  checkMisiones(check,city,world,plan)
  checkGente(check,city,plan)
  checkCronica(check,city,plan)
  checkCasetas(check,city,world,plan)
  checkPaseoFeria(check,city,world,plan)
  checkPuestosFeria(check,city,world,plan)
  checkAutoescuela(check,city,plan)
  checkKart(check,city,plan)
  checkAndarax(check,city,plan)
  checkParqueAndarax(check,city,plan)
  checkNueva(check,city,plan)
  checkPadre(check,city,world,plan)
  checkBirds(check,city,plan)
  checkVega(check,city,plan)
  checkPedro(check,city,plan)
  checkFamilias(check,city,plan)
  checkArgentinita(check,city,plan)
  checkPizza(check,city,plan)
  checkRiberaUAL(check,city,plan)
  checkShore(check,city,world,plan)
  checkRestoy(check,city,plan)
  checkNorte(check,plan,city,world)
  checkInteriorNorte(check,city,world,plan)
  checkAlcampo(check,city,plan)
  checkMolinosBarrio(check,city,world,plan)
  checkDiezmoBarrio(check,city,world,plan)
  checkIndustriaCasi(check,city,world,plan)
  checkLevante(check,city,world,plan)
  checkVegaLevante(check,city,world,plan)
  checkHuertas(check,city,world,plan)
  checkCascoOeste(check,city,world,plan)
  checkPoniente(check,city,plan)
  checkPonienteLocal(check,city,world,plan)
  checkCampus(check,city,plan)
  checkMatias(check,city,plan)
  checkGuitarra(check,city,plan)
  checkSalaApolo(check,city,plan)
  checkPuertoSur(check,city,world,plan)
  checkIntermodal(check,city,world,plan)
  checkPaseoApolo(check,city,plan)
  checkCircular(check,city,plan)
  checkBarcelona(check,city,world,plan)
  checkCortijoGrande(check,city,world,plan)
  checkCasaCine(check,city,world,plan)
  check(plan+' · El Zapillo y San Miguel conservan los accesos del paseo',()=>checkZapilloBarrio(city,city.map.source==='local'))
  checkCiudadJardin(check,city,plan)
  checkRefugios(check,city,plan)
  checkSanJuan(check,city,plan)
  checkPuras(check,city,plan)
  checkNorteUrbano(check,city,world,plan)
  checkNorteEquipamientos(check,city,world,plan)
  checkComerciosNorte(check,city,world,plan)
  checkCentroActual(check,city,world,plan)
  checkCompania(check,city,plan)
  checkSindicatos(check,city,plan)
  checkPaseosCentro(check,city,plan)
  checkPrensa(check,city,plan)
  checkPintadas(check,city,plan)
  checkIsla(check,city,plan)
  checkRueda(check,city,plan)
  checkOrbera(check,city,plan)
  checkResidencial(check,city,plan)
  checkSanidad(check,city,plan)
  checkPesca(check,city,world,plan)
  checkClub(check,city,world,plan)
  checkPiscinaClub(check,city,plan)
  checkUvas(check,city,world,plan)
  checkCabalgata(check,city,plan)
  checkAzcona(check,city,plan)
  checkCazard(check,city,plan)
  checkTrajano(check,city,plan)
  checkEduardo(check,city,plan)
  checkMayorazgo(check,city,plan)
  checkPubsReal(check,city,plan)
  checkSeneca(check,city,plan)
  checkFutbolin(check,city,plan)
  checkPorron(check,city,plan)
  checkTrece(check,city,plan)
  checkBrutus(check,city,plan)
  checkLupion(check,city,plan)
  checkMasnou(check,city,plan)
  checkPaloSanto(check,city,plan)
  checkJover(check,city,plan)
  checkChantre(check,city,plan)
  checkCruces(check,city,plan)
  checkSereno(check,city,plan)
  checkCuevas(check,city,plan)
  checkReloj(check,city,plan)
  checkPatrona(check,city,plan)
  checkMasterpool(check,city,plan)
  checkPatioLuces(check,city,plan)
  checkCasaRua(check,city,plan)
  checkPoliclinica(check,city,plan)
  checkTaller(check,city,plan)
  checkAlondra(check,city,plan)
  checkCanicas(check,city,plan)
  checkCromos(check,city,plan)
  checkEstrellas(check,city,plan)
  checkAmalia(check,city,plan)
  checkCaridad(check,city,world,plan)
  check(plan+' · Rincones de barrio reúne los 34 barrios por distancia y conserva las vistas de la plaza Circular',()=>{
    const sim=new Simulation(city)
    const list=orderedPlaces('corners',sim)
    assert.deepEqual(new Set(list.map(item=>item.name)),new Set(districts.map(([name])=>name)))
    assert.equal(list.length,Array.from(city.vistasBarrio.values()).reduce((n,views)=>n+views.size,0))
    let anterior=0
    for(const item of list){
      const d=distance(at(sim.player),item.p)
      assert.ok(item.rincon && item.description && d>=anterior,item.name+' · '+item.corner)
      anterior=d
    }
    for(const key of ['BancoEspana','PalacioJusticia','Subdelegacion']){
      const entry=list.find(a=>a.name==='Oliveros' && a.corner===key)
      assert.ok(entry && sim.visit(entry,false),key)
      close(distance(at(sim.player),entry.p),0)
      assert.equal(sim.location.name,entry.description)
    }
  })
  check(plan+' · El filtro de barrios comparte llegadas, marcadores y GPS a pie y en coche',()=>{
    const sim=new Simulation(city)
    const list=orderedPlaces('districts',sim)
    assert.equal(list.length,districts.length)
    assert.deepEqual(new Set(list.map(q=>q.name)),new Set(districts.map(([name])=>name)))
    assert.equal(districtEntry('inexistente'),null)
    assert.equal(districtEntry('canada'),null)
    assert.equal(districtEntry('LA CAÑADA').name,'La Cañada')
    assert.equal(districtEntry('casco historico').name,'Casco histórico')
    const xy=([x,z])=>[x+4200,z+3800]
    const hits=districtMarkers(sim,xy,14000,8000)
    assert.equal(hits.length,list.length)
    for(const {item,u,v} of hits)assert.equal(markerAt(hits,u,v),item)
    const home=sim.resolve(places[30])
    const limit=places.length
    const colors=new Set(),styles=new Set()
    for(const place of list){
      const {name}=place
      const start=districtEntry(name)
      const {paint,family}=streetFinish(...place.p)
      colors.add(paint);styles.add(family)
      assert.ok(place.description && !Number.isInteger(place.id))
      assert.equal(place.district,true)
      const found=sim.found.size
      for(const drive of [false,true]){
        assert.ok(sim.visit(home,drive))
        assert.ok(sim.routeTo(place),name)
        assert.ok(sim.visit(start,drive),name)
        const {x,z,yaw}=sim.player
        assert.equal(district(x,z),name)
        assert.ok(Number.isFinite(yaw))
        if(drive)assert.ok(!carCollision(city,x,z,yaw),name)
        else{
          assert.ok(!city.collision(x,z,.34),name)
          close(distance(at(sim.player),destination(place,false)),0)
        }
        assert.ok(sim.routeTo(home),name)
        assert.ok(sim.viewpoint(.01).eye.every(Number.isFinite))
      }
      assert.equal(sim.found.size,found)
    }
    assert.equal(styles.size,4)
    assert.equal(colors.size,list.length)
    assert.equal(places.length,limit)
    sim.visit(home,false)
    const target=districtEntry('Costacabana','Banco')
    sim.target(target)
    const state=snapshot(sim)
    assert.deepEqual(state.gps,{district:'Costacabana',corner:'Banco'})
    const back=new Simulation(city)
    back.resumeFrom(restorable(state,city.map))
    assert.deepEqual(back.goal.access,sim.goal.access)
    assert.ok(back.route)
    const hour=sim.hour
    assert.ok(sim.visit(districtEntry('Centro','Noria'),false))
    assert.equal(sim.hour,hour)
    assert.ok(!sim.ride)
  })

  check(plan+' · En cada barrio el banco queda libre, se puede repetir la acción y se guarda en suelo firme',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    assert.equal(city.restStops.size,districts.length)
    for(const place of orderedPlaces('districts',sim)){
      const option=otherViews(place,city).find(q=>q.place.corner==='Banco')
      assert.ok(option,place.name)
      assert.ok(sim.visit(option.place,false),place.name)
      const p=sim.walker
      const seat=city.restStops.get(place.name).seat
      assert.equal(p.bench?.seat,seat,place.name)
      assert.ok(!seat.occupied)
      tick(sim,2.4)
      const actor=benchActor(p),body=posture(actor,sim.time)
      sitPosture(body,actor,sim.time)
      close(actor.settle.bend,1)
      close(distance(at(seat),at(actor)),.031)
      for(const f of body.feet){
        const q=offset(at(actor),f.x,f.z,seat.yaw)
        close(f.y+actor.y-.087,sim.groundY(...q))
      }
      assert.equal(sim.viewpoint(.01).hideActor,false,place.name)
      const saved=snapshot(sim)
      assert.equal(district(p.x,p.z),place.name)
      assert.ok(!city.collision(saved.walker.x,saved.walker.z,.36),place.name)
      assert.ok(!sim.nearbyBench)
      assert.ok(sim.interact())
      tick(sim,1.1)
      assert.ok(!p.bench)
      assert.equal(sim.nearbyBench?.seat,seat,place.name)
      assert.ok(sim.interact())
      assert.equal(p.bench?.seat,seat,place.name)
    }
    sim.visit(places[30],false)
    assert.equal(sim.walker.bench,null)
  })

  check(plan+' · Las vistas adicionales de cada barrio llegan a pie y admiten volver al plano',()=>{
    const sim=new Simulation(city)
    const home=sim.resolve(places[30])
    for(const place of orderedPlaces('districts',sim)){
      const options=otherViews(place,city)
      assert.equal(options.length,new Set(options.map(({name})=>name)).size)
      for(const {place:item,name} of options){
        const label=place.name+' · '+name
        const q=sim.resolve(item)
        for(const drive of [true,false]){
          assert.ok(sim.visit(home,drive) && sim.routeTo(q),label)
          assert.ok(sim.visit(item,drive) && sim.routeTo(home),label)
        }
        const {x,z,y,yaw}=sim.walker
        assert.ok([x,z,y,yaw,...sim.viewpoint(.01).eye].every(Number.isFinite),label)
        if(item.indoor){
          assert.equal(sim.room?.id,q.roomId,label)
          assert.ok(!sim.room.blocked(x,z,.319),label)
          assert.ok(sim.leaveRoom())
        }else{
          assert.ok(!sim.room && !sim.drive,label)
          assert.ok(!city.collision(x,z,.334),label)
          if(q.skate){
            assert.equal(sim.skate?.rink,q.skate,label)
            close(distance([x,z],q.skate.point(sim.skate.u,sim.skate.v)),0,.001)
            assert.ok(sim.interact() && !sim.skate,label)
          }
          close(distance(at(sim.walker),destination(q,false)),0,.02)
          assert.ok(!city.collision(...at(sim.walker),.334),label)
        }
      }
    }
  })

  check(plan+' · Sentarse conserva los apoyos y el progreso al cambiar de ritmo, levantarse o viajar',()=>{
    const samples=[]
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city)
      const bench=districtEntry('Centro','Banco')
      assert.ok(sim.visit(bench,false))
      const p=sim.walker
      tick(sim,1.3,{},hz)
      const actor=benchActor(p)
      assert.ok(actor.settle.bend>0 && actor.settle.bend<1)
      const values=[p.bench.t,...at(actor),actor.settle.bend,actor.y]
      if(samples.length)values.forEach((v,i)=>close(v,samples[i]))
      else samples.push(...values)
      const back=new Simulation(city)
      back.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!back.walker.bench && back.nearbyBench)
      assert.ok(!city.collision(...at(back.walker),.34))
      sim.jump()
      tick(sim,1,{},hz)
      assert.ok(!p.bench && !p.jump)
      assert.ok(sim.interact())
      tick(sim,2,{},hz)
      tick(sim,1.1,{forward:1},hz)
      assert.ok(!p.bench)
      sim.visit(bench,false)
      tick(sim,2,{},hz)
      sim.recover()
      assert.ok(!p.bench)
      sim.visit(bench,false)
      sim.returnToCar()
      assert.ok(!p.bench && sim.drive)
    }
  })

  check(plan+' · Los dos relojes de la estación quedan sobre la vidriera y el andén permite recorrer ambas bandas',()=>{
    const sim=new Simulation(city)
    const {x,y,z,point:p,yaw,scale,front,back}=city.station
    const hands=world.hands.filter(h=>Math.hypot(h.x-x,h.z-z)<9)
    assert.equal(hands.length,4)
    for(const [v,sign] of [[-front,-1],[back,1]]){
      const panel=p(0,v)
      assert.ok(city.collision(...panel,.32))
      const pair=hands.filter(h=>distance([h.x,h.z],panel)<.497)
      assert.equal(pair.length,2)
      assert.notEqual(pair[0].minute,pair[1].minute)
      for(const h of pair){
        close(distance([h.x,h.z],p(0,v+sign*.464)),0)
        close(h.y,y+8.086*scale)
      }
    }
    for(const key of ['Anden','Reloj']){
      const {place}=otherViews(places[8],city).find(o=>o.place.variant===key)
      assert.ok(sim.visit(place,false))
      close(distance(at(sim.player),city.entrances.get(8).views[key].access),0,.01)
      assert.ok(sim.routeTo(places[30]))
    }
    for(const v of [9.566,10.543,13.245]){
      for(let u=-26;u<=26;u+=.16){
        const q=p(u,v)
        assert.ok(!city.collision(...q,.346))
        close(sim.groundY(...q),city.land.base(...q)-.014)
      }
      for(const hz of [20,60,120]){
        sim.placeWalker(...p(-25,v),yaw+Math.PI/2)
        sim.resetCamera()
        tick(sim,9,{forward:1,run:true},hz)
        close(distance(at(sim.walker),p(-25,v)),51.385,.004)
      }
    }
  })

  check(plan+' · El vestíbulo comunica la plaza con el andén sin mover el vehículo ni perder la ruta',()=>{
    const room=city.rooms.get(8)
    for(const hz of [20,60,120]){
      const sim=new Simulation(city,{traffic:hz===60?new Traffic(city):null})
      assert.ok(sim.visit(places[8],false))
      const car=at(sim.car)
      sim.target(places[9])
      for(let i=0;i<hz*10 && !sim.doorway;i++)sim.update(1/hz,{forward:1,run:true})
      for(const to of [1,0]){
        assert.equal(sim.doorway,room)
        assert.ok(sim.interact() && sim.room===room)
        tick(sim,3,{forward:1,run:true},hz)
        assert.equal(sim.exitDoor,to)
        assert.ok(sim.interact() && !sim.room && !sim.roomState)
        assert.ok(!city.collision(...at(sim.walker),.33))
        assert.ok(distance(at(sim.walker),room.doors[to])<2.401)
        assert.deepEqual(at(sim.car),car)
        assert.ok(sim.goal.id===9 && sim.route.points.length>1)
      }
    }
  })

  check(plan+' · La maqueta se detiene junto a la palanca y los relojes siguen la hora de cada cámara',()=>{
    const events=[]
    const sim=new Simulation(city,{event:e=>events.push(e)})
    const link=otherViews(places[8],city).find(o=>o.place.insideAt==='Maqueta')
    assert.ok(sim.visit(link.place,false))
    const {room}=sim
    assert.equal(room.id,8)
    assert.equal(sim.roomAction,'Parar la maqueta')
    const frame=sim.viewpoint(0)
    const draw=(c,hour=15.5)=>room.upload(world.renderer,c.time,c.roomState,hour).filter(t=>t.model).map(t=>t.model)
    const moving=draw(frame)
    assert.ok(moving.length>20 && moving.every(m=>m.every(Number.isFinite)))
    assert.ok(sim.interact())
    tick(sim,2)
    assert.equal(sim.roomState.speed,0)
    assert.equal(sim.roomAction,'Arrancar la maqueta')
    const stopped=draw(sim.viewpoint(0))
    assert.notDeepEqual(stopped,moving)
    tick(sim,1)
    assert.deepEqual(draw(sim.viewpoint(0)),stopped)
    const later=draw(sim.viewpoint(0),16.25)
    assert.equal(later.filter((m,i)=>m.some((v,k)=>stopped[i][k]!==v)).length,4)
    assert.deepEqual(draw(frame),moving)
    assert.ok(sim.interact())
    tick(sim,.5)
    assert.equal(events.filter(e=>e==='whistle').length,1)
    assert.ok(sim.roomState.speed>0 && sim.roomState.speed<frame.roomState.speed)
    assert.ok(sim.visit(districtEntry('Oliveros','Maqueta'),false))
    assert.equal(sim.roomAction,'Parar la maqueta')
    tick(sim,.93,{forward:-1})
    assert.ok(!sim.roomAction && sim.interact() && !sim.room)
  })

  check(plan+' · La grúa de Ribera I apoya en el muelle y se puede subir y bajar a pie',()=>{
    const sim=new Simulation(city)
    const {point:p,base,yaw,deck,bottom,axis,half,depth,span}=city.ribera
    const name='Puerto de Almería'
    for(const s of [-1,1]){
      for(const t of [-1,1])assert.ok(!city.land.water(...p(s*3.017,t*2.941)))
      for(let x=-half;x<=half;x+=.194)
        assert.ok(city.collision(...p(x,s*depth),.318))
      for(let x=bottom;x<=-half;x+=.168)
        assert.ok(city.collision(...p(x,axis+s*span/2),.318))
    }
    for(const hz of [20,60,120]){
      assert.ok(sim.visit(districtEntry(name,'Escalera'),false))
      const walker=sim.walker
      for(const sign of [1,-1]){
        sim.camera.yaw=yaw+sign*Math.PI/2
        const target=p(sign>0?-3.71:bottom-.984,axis)
        const steps=new Set()
        for(let i=0;i<10*hz && distance(at(walker),target)>.07;i++){
          sim.update(1/hz,{forward:1})
          const y=city.stepAt(walker.x,walker.z)
          if(y!=null && y>base)steps.add(y)
        }
        assert.equal(steps.size,44)
        assert.ok(distance(at(walker),target)<.071)
        tick(sim,1,{},hz)
        close(walker.y,sign>0?base+deck:sim.groundY(...at(walker)))
        assert.equal(walker.airY,null)
      }
    }
    for(const key of ['Mirador','Prismaticos']){
      assert.ok(sim.visit(districtEntry(name,key),false))
      close(sim.walker.y,base+deck)
      const copy=new Simulation(city)
      copy.resumeFrom(restorable(snapshot(sim),city.map))
      close(copy.walker.y,base+deck)
      if(key==='Prismaticos')assert.ok(copy.nearbyScope)
    }
  })

  check(plan+' · Los prismáticos fijan los pies, acotan el giro y restituyen la cámara',()=>{
    const sim=new Simulation(city)
    const views=orderedPlaces('districts',sim).flatMap(place=>otherViews(place,city))
      .filter(q=>q.place.corner==='Prismaticos')
    assert.equal(views.length,city.survey?4:2)
    for(const {place} of views){
      sim.view=2
      assert.ok(sim.visit(place,false))
      const lens=sim.nearbyScope,prior={...sim.camera},start=at(sim.player)
      assert.ok(lens && sim.interact())
      assert.equal(sim.camera.scope.lens,lens)
      for(const zoom of [2,4,8,2]){
        tick(sim,.5)
        const a=sim.viewpoint(0)
        assert.ok(a.inside && a.eye.every(Number.isFinite))
        close(a.zoom,zoom)
        close(Math.tan(a.fov/2)*zoom,Math.tan(.5))
        assert.ok(scopeReading(sim.camera).startsWith(zoom+'×'))
        assert.deepEqual(sim.viewpoint(0),a)
        sim.changeCamera()
        close(sim.viewpoint(0).zoom,zoom)
      }
      tick(sim,1,{forward:1,right:1})
      assert.deepEqual(at(sim.player),start)
      sim.look(-40,60)
      assert.ok(Math.abs(sim.camera.yaw-lens.yaw)<1.28 && sim.camera.pitch<.46)
      assert.ok(sim.interact())
      assert.equal(sim.view,2)
      assert.ok(!sim.camera.scope)
      close(sim.camera.yaw,prior.yaw)
      close(sim.camera.pitch,prior.pitch)
      sim.calm=true
      sim.interact()
      close(sim.viewpoint(0).zoom,2)
      sim.changeCamera()
      close(sim.viewpoint(0).zoom,4)
      sim.jump()
      assert.ok(!sim.camera.scope && !sim.walker.jump)
      sim.interact()
      sim.recover()
      assert.ok(!sim.camera.scope)
      sim.visit(place,false)
      sim.interact()
      sim.visit(places[30],false)
      assert.ok(!sim.camera.scope && !sim.nearbyScope)
      sim.calm=false
    }
  })

  check(plan+' · Cada columpio mantiene las manos en las cadenas, los pies libres y el encuadre estable',()=>{
    const sim=new Simulation(city)
    const seats=city.swings.filter(o=>o.swingHeight)
    assert.equal(seats.length,city.survey?46:42)
    assert.equal(city.swingStops.get('Nueva Andalucía').seat.swingPark,'San Isidro')
    assert.equal(city.swingStops.size,city.survey?16:15)
    if(city.survey)assert.equal(city.swingStops.get('Altamira').seat.swingPark,'la Plaza de los Niños')
    assert.equal(city.swingStops.get('Torrecárdenas').seat.swingPark,'Bernardino Delgado')
    assert.equal(city.swingStops.get('Nueva Almería').seat.swingPark,'los Jardines de la Enfermería')
    assert.equal(city.swingStops.get('La Goleta').seat.swingPark,'La Goleta')
    assert.ok(city.swingStops.has('El Puche'))
    assert.ok(city.swingStops.has('San Miguel'))
    assert.ok(city.swingStops.has('Oliveros'))
    assert.ok(city.swingStops.has('Barrio Alto'))
    assert.ok(city.swingStops.has('El Zapillo'))
    assert.ok(city.swingStops.has('La Loma'))
    assert.ok(city.swingStops.has('Cortijo Grande'))
    for(const seat of seats){
      const {x,z,yaw,swing}=seat
      const name=district(x,z),arrival=city.swingStops.get(name)?.seat===seat
      if(arrival)assert.ok(sim.visit(districtEntry(name,'Columpio'),false))
      else{
        const access=offset([x,z],0,-1.152,yaw)
        sim.travel(...access,false)
        sim.placeWalker(...access,yaw+Math.PI-.162)
        sim.resetCamera()
        assert.ok(sim.interact())
      }
      assert.equal(sim.walker.bench?.seat,seat)
      const motion=world.movingParts.flatMap(p=>p.motions).find(f=>{
        const a=f(0)
        return Math.hypot(a[12]-x,a[14]-z)<.001
      })
      assert.ok(motion)
      let prev,extent=0
      for(let j=0;j<320;j++){
        if(j===240)assert.ok(sim.interact())
        sim.update(1/30,{})
        const cam=sim.viewpoint(1/30)
        if(!cam.swing)break
        if(prev && arrival)assert.ok(Math.hypot(...prev.map((v,i)=>v-cam.eye[i]))<.112,name)
        prev=cam.eye
        const actor=benchActor(sim.walker)
        if(!actor.settle)continue
        const body=posture(actor,sim.time)
        const {hands}=sitPosture(body,actor,sim.time)
        const transform=pose(actor.x,actor.y,actor.z,actor.yaw)
        for(const f of body.feet){
          const [a,y,b]=point(transform,[f.x,f.y,f.z])
          assert.ok(y-sim.groundY(a,b)>.084)
          assert.ok(Math.hypot(f.x-f.hip[0],f.y-f.hip[1],f.z)<.89301)
        }
        if(j<69 || j>=240)continue
        extent=Math.max(extent,Math.abs(cam.swing.angle))
        const frame=motion(sim.time,cam.swing)
        assert.deepEqual(frame,motion(sim.time,sim.viewpoint(0).swing))
        const top=point(frame,[0,-swing.length+.114,0])
        close(top[1],actor.y+body.height)
        close(distance([top[0],top[2]],at(actor)),.031)
        for(const [i,hand] of hands.entries()){
          const grip=.617,w=swing.base+(swing.top-swing.base)*grip/swing.length
          const handle=point(frame,[i?w:-w,-swing.length+grip,0])
          const wrist=point(transform,hand.pos)
          assert.ok(Math.hypot(...wrist.map((q,k)=>q-handle[k]))<.06)
        }
      }
      assert.ok(extent>.34 && extent<=.356)
      assert.ok(!sim.walker.bench && !sim.swing)
      assert.ok(!city.collision(...at(sim.walker),.34))
    }
  })

  check(plan+' · El columpio usa el reloj de simulación y guarda un punto de pie al viajar',()=>{
    const place=districtEntry('Nueva Andalucía','Columpio')
    let ref
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city)
      sim.view=2
      assert.ok(sim.visit(place,false))
      tick(sim,6.2,{},hz)
      const cam=sim.viewpoint(0)
      if(!ref)ref=cam
      else{
        close(cam.swing.angle,ref.swing.angle,1e-8)
        ref.eye.forEach((v,i)=>close(cam.eye[i],v))
      }
      const saved=snapshot(sim)
      assert.ok(!city.collision(...at(saved.walker),.34))
      const next=new Simulation(city)
      next.resumeFrom(restorable(saved,city.map))
      assert.ok(!next.swing && !next.walker.bench)
      sim.calm=true
      tick(sim,3,{},hz)
      const eye=sim.viewpoint(0).eye
      tick(sim,.4,{},hz)
      assert.deepEqual(sim.viewpoint(0).eye,eye)
      assert.ok(Math.abs(sim.swing.angle)<.105)
      sim.jump()
      tick(sim,2.7,{},hz)
      assert.ok(!sim.swing && !sim.walker.jump)
      assert.ok(sim.visit(place,false))
      tick(sim,3,{},hz)
      assert.ok(sim.visit(places[30],false))
      assert.ok(!sim.swing && !sim.walker.bench)
    }
  })

  check(plan+' · El muelle deja libre la calzada y las dos cámaras comparten la misma descarga',()=>{
    const sim=new Simulation(city)
    const bay={...world.bay,models:new Map()}
    const ship=bay.boats.find(q=>q.kind==='bulk')
    assert.ok(ship && bay.cranes.length===2)
    for(let x=-11;x<=11;x+=2)for(let z=-65;z<=65;z+=2)
      assert.equal(city.land.type(...offset(at(ship),x,z,ship.yaw)),SURFACE.sea)
    for(const crane of bay.cranes){
      for(const s of [-1,1])for(const t of [-1,1]){
        for(const [u,v] of [[s*5.68,t*4.74],[crane.side*(bin[0]-hold)+s*4.62,bin[1]+t*4.62]]){
          const q=offset(at(crane),u,v,crane.yaw)
          assert.ok(!city.land.water(...q) && !city.net.surface(...q,.92))
          assert.equal(city.collision(...q,.3),'wall')
        }
      }
    }
    const renderer={quality:2,gl:{},upload(m){
      assert.ok(m.n>0 && m.count>0)
      for(let i=0;i<m.n;i++)for(const k of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*7+k]))
      return {id:bay.models.size}
    }}
    const frames=[]
    for(const key of ['Carga','Tolva']){
      const visit=districtEntry('Puerto de Almería',key)
      assert.equal(sim.resolve(visit).key,key)
      assert.ok(sim.visit(visit,false))
      const camera=sim.viewpoint(.1),scene=[]
      const {yaw}=camera
      drawBay({bay,renderer},scene,{...camera,time:9.9},Math.sin(yaw),-Math.cos(yaw),0)
      assert.ok(scene.some(q=>q.mesh===bay.models.get('grain')))
      assert.ok(scene.some(q=>q.mesh===bay.models.get('bulk0near')))
      frames.push(scene.filter(q=>q.mesh===bay.models.get('crane') || q.mesh===bay.models.get('jaw')))
    }
    assert.equal(frames[0].length,6)
    assert.deepEqual(frames[0],frames[1])
  })

  check(plan+' · Los barcos permanecen a flote incluso al virar y vuelven al origen sin saltos',()=>{
    const boats=world.bay.boats
    for(const kind of ['ferry','sail','moored'])assert.ok(boats.some(b=>b.kind===kind))
    if(city.survey)assert.ok(boats.some(b=>b.kind==='fishing'))
    for(const {x,z,route} of boats){
      if(!route){
        assert.equal(city.land.type(x,z),SURFACE.sea)
        continue
      }
      const period=(route.half*4+TAU*route.radius)/Math.abs(route.speed)
      const start=sailing(route,0),end=sailing(route,period)
      close(distance(at(start),at(end)),0)
      for(let i=0;i<300;i++){
        const t=i*period/300,a=sailing(route,t),b=sailing(route,t+.01)
        assert.deepEqual(sailing(route,t),a)
        close(distance(at(a),at(b)),.01*Math.abs(route.speed),.00001)
        close(distance(offset(at(a),0,-.01*Math.abs(route.speed),a.yaw),at(b)),0,.0001)
        for(const v of [-9,0,9])for(const u of [-4,0,4])
          assert.equal(city.land.type(...offset(at(a),u,v,a.yaw)),SURFACE.sea)
      }
    }
  })
}
