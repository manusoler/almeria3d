import { localesPlaceta } from './placeta-bloque.js'
import { terrazaPlaceta } from './placeta-terraza.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const barrio='Plaza de Toros',calle='Plaza de los Derechos Humanos'

export function* paseoPlaceta(world){
  const {city}=world,real=city.survey
  const plaza=city.vistasBarrio?.get(barrio)?.get('DerechosHumanos')
  if(!plaza)return
  const frente=localesPlaceta(city)
  if(!frente)return
  yield
  const {p,seat}=yield* terrazaPlaceta(world,plaza.origen)
  const zona=paseoBarrio(city,barrio,12.617)
  const entrada=real?[p(-20.548,16.135),p(-15.582,15.955),p(-10.125,15.938)]:
    [p(-6.134,32.61),p(-6.134,26.137),p(-6.134,14.017)]
  const acceso=u=>[...entrada,p(u,real?15.795:11.252)]
  function local(t,key,descripcion,sitio,mirar){
    const [u,v]=sitio
    const llegada=zona.vista(key,descripcion,p(u,v),p(...mirar),-.079,acceso(u))
    if(llegada){
      const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=llegada
      t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
    }
    return llegada
  }

  const inicio=local(frente.bodega,'Gitanilla','La losa de la Bodega La Gitanilla',
    real?[14.718,17.299]:[6.157,12.183],real?[15.471,21.418]:[6.626,16.352])
  const cafe=local(frente.sandra,'Sandra','Café-Bar Sandra en la placeta',
    real?[4.832,17.317]:[2.264,12.017],real?[3.766,21.512]:[.435,15.61])
  const mar=local(frente.mar,'MarMar','La cancela de Mar-Mar',
    real?[-6.799,17.795]:[-9.912,11.679],real?[-6.96,21.647]:[-10.363,15.104])
  const frutas=local(frente.fruta,'FruteriaPlaceta','Las cajas de la frutería frente al parque',
    real?[-12.17,17.465]:[-13.488,11.26],real?[-12.943,21.599]:[-15.044,14.662])
  const antes=real?p(-11.284,10.291):p(-9.895,10.125)
  const mesa=zona.vista('TostadaSandra','La terraza de Sandra',seat.cafe.stand,
    [seat.x,seat.z],.058,[...entrada,antes],{seat,activityInfo:{
      group:'cafe',icon:'cafe',title:'Café y media tostada en Sandra',venue:calle+' · Plaza de Toros',
      hint:'Siéntate bajo la sombrilla y prueba la de atún con queso.',aliases:'Tostada desayuno Café Bar Sandra atún queso'}})

  const lado=p(-10.361,-3.18),norte=p(-10.361,-10.578)
  const placa=zona.vista('PlacaDerechos','La plaza de los Derechos Humanos junto a la pérgola',
    p(-6.481,-5.797),p(-7.529,-9.41),.025,[...entrada,antes,lado])
  const este=[p(9.588,-10.578),p(9.588,1.862)]
  const paso=real?[p(1.612,15.744),p(1.612,10.082)]:[p(-5.866,10.055)]
  const balon=zona.vista('BalonPlaceta','El balón de las tardes de fútbol junto al banco',
    p(8.465,5.109),p(6.513,6.664),.405,[...entrada,...paso,p(9.399,9.996)])
  zona.llegar(plaza,[...entrada,...paso])
  if(!inicio || !cafe || !mar || !frutas || !mesa || !placa || !balon)return
  const r=walkingPath(inicio.access)
  r.leg(calle,cafe.access,mar.access,frutas.access,antes,mesa.access)
  r.leg('Junto a la pérgola',p(-9.869,4.244),lado,placa.access,p(-9.609,-6.605),norte,...este)
  r.leg('Parque infantil',balon.access,p(9.399,9.996),p(3.478,9.989),plaza.access)
  const paseo=inicio.parkWalk=plaza.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPlaceta',hour:inicio.hour,
    from:'La Gitanilla',to:'Plaza de los Derechos Humanos',aliases:'Placeta Sandra Mar Mar frutería Pablo Iglesias Juan del Olmo',
    hint:'Pasa por la cafetería y la frutería. Rodea el parque por las sombrillas y busca el balón junto a los bancos.'}
  yield* zona.enlazar(paseo)
}
