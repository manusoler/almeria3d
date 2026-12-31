import { casasSereno } from './casas-sereno.js'
import { paseoBarrio, proponerPaseo } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const cruces='Calle Cruces Bajas',sereno='Calle Sereno',encuentro='Calle Encuentro'

export function* paseoSereno(city){
  if(!city.survey)return
  const barrio='Casco histórico',grupo=city.vistasBarrio.get(barrio)
  const salida=grupo?.get('PasoSantaMaria')
  if(!salida?.parkWalk)return
  const zona=paseoBarrio(city,barrio,16.585),sitios={}
  yield* casasSereno(city,sitios)
  // Los pasos se separan de la unión de las cuatro calzadas.
  // El último quiebro mira de frente a las terrazas desde Encuentro.
  const camino=[salida.access,
    [-707.284,4.429],[-709.838,4.899],[-712.689,5.569],[-715.948,6.488],[-719.606,7.519],
    [-723.615,8.65],[-727.218,9.666],[-731.013,10.736],[-734.548,11.733],[-738.295,12.789],
    [-741.226,13.616],[-744.09,14.423],[-746.898,15.215],[-749.687,15.695],[-752.336,16.219],
    [-755.497,16.805],[-756.005,14.234],[-756.517,11.64],[-758.797,12.14],[-760.718,12.519],
    [-761.873,12.324],[-761.885,10.134],[-763.546,10.009],[-765.202,9.885],[-765.023,7.624],
    [-764.821,4.913],[-764.604,2.023],[-764.427,-0.345],[-764.211,-3.229],[-763.965,-6.522],
    [-763.713,-9.884],[-763.51,-12.605],[-763.329,-15.025],[-764.454,-15.839],[-766.757,-16.302]]
  const pasos=[camino.slice(16,19),camino.slice(22,25)]
  function vista(key,nombre,i,frente,pitch,n){
    const desde=i<17?camino.slice(i+1,18).reverse():camino.slice(17,i)
    const v=zona.vista(key,nombre,camino[i],frente,pitch,desde)
    const t=sitios[n]
    if(t && v){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      t.arrival={access,face:t.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('BajadaCruces','Del pasaje de Santa María al Reducto',0,[-722.45,3.257],-.129)
  vista('CasasDelCuarenta','Las casas del 40 junto al pasaje',1,[-703.48,-2.337],-.214,40)
  vista('AzoteasCruces','Las azoteas de la cuesta',5,[-719.13,-1.23],-.26,44)
  vista('PuertaVentana','La hilera de puerta y ventana',8,[-731.11,3.113],-.179,52)
  vista('HaciaReducto','El cruce con el Reducto',12,[-757.17,11.31],-.119)
  vista('EsquinaSereno','La entrada de Sereno',16,[-762.591,9.816],-.273)
  yield
  vista('CallejonSereno','Sereno desde abajo',24,[-762.112,-10.492],-.203,2)
  vista('PatiosSereno','La calle que sube a Encuentro',28,[-759.577,-11.132],-.253,8)
  vista('CasaSalmon','Las rejas blancas y la azotea',31,[-759.517,-11.681],-.281,10)
  vista('ArcoSereno','El arco de la casa naranja',32,[-759.183,-15.218],-.273,12)
  vista('RombosSereno','Los rombos de la buganvilla',34,[-758.714,-18.755],-.187,14)
  const fin=vista('FloresEncuentro','Terrazas de colores desde la calle del Encuentro',35,[-759.335,-16.413],-.157)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(cruces,...camino.slice(1,21))
  r.leg(sereno,...camino.slice(21,34))
  r.leg(encuentro,...camino.slice(34))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoSereno',hour:inicio.hour,
    from:'Pasaje de Santa María',to:'Sereno y Encuentro',
    aliases:'Almedina Cruces Bajas Reducto casas de colores terrazas Sereno Encuentro',
    hint:'Baja por Cruces Bajas y cruza antes del Reducto. Sube por Sereno y gira a la izquierda al llegar a la casa naranja. Mira atrás para ver las terrazas.'}
  proponerPaseo(city,inicio.access,barrio,'FloresEncuentro','GPS por Sereno')
  yield* zona.enlazar(paseo,pasos,[[cruces,...salida.parkWalk.points.slice(-8)]])
}
