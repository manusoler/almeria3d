import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const fuente=[.218,298.492],calle='Calle Poeta Villaespesa',plaza='Plaza de Pablo Cazard'

// La topografía cambia unos centímetros entre el extremo de la plaza
// y las estrellas. Un solo plano de agua dentro del pretil de piedra.
function pilon({m,prop}){
  const radio=1.937,caliza=0xcfbfa8,bronce=0xb47d42,patina=0x8e613b
  prop(0,0,radio,1.826)
  m.post(0,-.139,0,.387,radio,caliza,M.marble,40)
  m.post(0,.248,0,.022,radio-.184,0x569ea8,M.water,40)
  m.loft([[.243,radio,radio],[.321,radio,radio],[.332,1.917,1.917],[.332,1.748,1.748],
    [.319,1.729,1.729],[.25,1.729,1.729]],caliza,M.marble,40)
  m.loft([[.253,.625,.625],[.344,.702,.702],[.654,.903,.903]],patina,M.metal,28)
  m.post(0,.643,0,.061,.913,0xcfa665,M.metal,28)
  m.loft([[.703,.901,.901],[1.734,.097,.097],[1.767,.043,.043]],bronce,M.metal,28)
  m.ellipsoid(0,1.779,0,.067,.088,.067,0xc3ebee,M.jet,8,4)
}

export function* paseoCazard(world){
  const {city}=world
  if(!city.survey)return
  const vistas=city.vistasBarrio?.get('Centro')
  const inicio=vistas?.get('CirculoMercantil'),giro=vistas?.get('EstrellasCervantes')
  const patio=vistas?.get('PabloCazard'),salida=vistas?.get('SalidaRefugios')
  const burros=vistas?.get('HaciaBurros')?.streetWalk?.leadIn
  if(!inicio || !giro?.parkWalk || !patio?.streetWalk?.leadIn || !salida?.streetWalk || !burros)return
  forecourt(world,[...fuente,0],pilon,2.9,138)
  yield
  const zona=paseoBarrio(city,'Centro',10.58)
  zona.llegar(inicio,[[65.83,342.28]])
  // Reutilizar la fila del teatro en sentido contrario al paseo de la
  // Fama, desde la última placa hasta el giro del final de Villaespesa.
  const estrellas=giro.parkWalk.points.slice(4,-1).reverse(),esquina=estrellas.at(-1)
  // El GPS de cada estrella entra desde la calle peatonal por el extremo
  // más cercano. La llegada en coche por General Tamayo queda para el Círculo.
  for(const access of [giro.access,esquina])zona.llegar({description:calle,access},[access])
  const bancos=[[-12.02,308.9],[-10,318.94],[-9.221,324.994]]
  const desdeTamayo=[...salida.streetWalk.points,...patio.streetWalk.leadIn.points.slice(1)]
  const fin=zona.vista('CartelesCervantes','Los carteles del Cervantes · Plaza de Pablo Cazard',
    [-10.255,327.521],[-4.64,327.52],-.284,desdeTamayo,{aliases:'Teatro Cervantes Escuela de Arte'})
  if(!fin)return
  const portal=zona.vista('Ofalia30','Conde Ofalia, 30 · Hacia Poeta Villaespesa',
    [-10.114,289.292],[-15.87,289.675],-.429,[...desdeTamayo,fin.access,...bancos.slice().reverse(),esquina],
    {aliases:'Calle del Conde Ofalia plaza de los Burros'})
  const cono=zona.vista('FuenteBurros','La fuente de la plaza de los Burros',
    [6.68,298.39],fuente,.106,burros.points.slice(0,-1),
    {aliases:'Fuente de la plaza del Marqués de Heredia cono Conde Ofalia'})
  if(!portal || !cono)return
  const r=walkingPath(inicio.access)
  r.leg('Paseo de Almería',[64.9,329],[64.9,320],[66.42,316.45],[64.721,304.174],giro.access)
  r.leg(calle,...estrellas)
  r.leg(plaza,...bancos,fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,
    activity:'PaseoCazard',from:'Círculo Mercantil',to:'Pablo Cazard · Teatro Cervantes',
    hint:'Rodea el Círculo y sigue las estrellas de cine junto al Cervantes. Busca la cartelera frente a la Escuela de Arte.',
    aliases:'Cervantes Villaespesa Paseo de Almería Teatro Círculo Mercantil plaza de Pablo Cazard Escuela de Arte'}
  yield* zona.enlazar(ruta,[],[
    ['Escuela de Arte',...patio.parkWalk.points],
    [calle,...giro.parkWalk.points.slice(0,5)],
    ['Plaza del Marqués de Heredia',cono.access,vistas.get('HaciaBurros').access]
  ])
}
