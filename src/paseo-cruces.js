import { casasCruces } from './casas-cruces.js'
import { paseoBarrio, proponerPaseo } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Cruces Bajas',santa='Calle de Santa María'

export function* paseoCruces(city){
  if(!city.survey)return
  const barrio='Casco histórico',grupo=city.vistasBarrio.get(barrio)
  const cima=grupo?.get('CimaClarin')
  if(!cima?.parkWalk)return
  const zona=paseoBarrio(city,barrio,14.427),locales={}
  yield* casasCruces(city,locales)
  // Las dos calles se separan ante la puerta estrecha. Desde Clarín
  // se cruza primero la boca de Santa María y se sigue cuesta arriba.
  const camino=[cima.access,
    [-638.779,25.476],[-640.68,24.391],[-641.889,23.532],[-644.681,23.341],[-647.733,23.212],
    [-650.651,23.282],[-653.608,23.227],[-656.38,23.385],[-656.467,21.379],[-656.554,19.372],
    [-658.526,17.477],[-659.754,16.234],[-661.583,15.324],[-664.892,13.638],[-668.062,12.034],
    [-671.721,10.352],[-674.944,8.921],[-678.46,7.452],[-681.871,6.048],[-682.769,6.615],
    [-685.198,6.679],[-688.101,6.06],[-691.105,5.318],[-694.619,4.384],[-698.266,3.54],
    [-701.741,3.334],[-704.093,4.144]]
  const paso=camino.slice(8,11)
  const alto=[[-697.468,.836],camino[25]]
  function vista(key,nombre,i,frente,pitch,n){
    const desde=i<9?camino.slice(i+1,10).reverse():
      i>21?[alto[0],...camino.slice(Math.min(i+1,26),26).reverse(),...camino.slice(25,i)]:
      camino.slice(9,i)
    const v=zona.vista(key,nombre,camino[i],frente,pitch,desde)
    const t=locales[n]
    if(v && t){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      t.arrival={access,face:t.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('SobreClarin','De la escalera de Clarín a Cruces Bajas',0,[-649.3,21.93],-.139)
  vista('FarolCruces','Las dos rejas verdes y el farol',6,[-651.69,17.415],-.245,22)
  vista('EntreCalles','La casa entre Cruces Bajas y Santa María',7,[-660.3,18.25],-.334)
  vista('ProaSantaMaria','La fachada estrecha y la subida',10,[-660.3,18.25],-.531)
  vista('RejaCruces','El arco del 24',11,[-655.91,14.68],-.307,24)
  vista('CasaArena','Del número 26 a la terraza',13,[-660.02,12.26],-.472,26)
  vista('BajoLaMuralla','Los pares de Cruces Bajas bajo la ladera',15,[-673.901,5.451],-.272,30)
  vista('EsquinaDelFarol','El farol sobre la puerta del 27',19,[-688.173,7.372],-.254)
  vista('HaciaSereno','La bajada desde Cruces Bajas',24,[-730,8],-.103)
  const fin=vista('PasoSantaMaria','La salida del pasaje de Santa María',camino.length-1,[-707.628,12.032],.081)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...camino.slice(1,9))
  r.leg(santa,paso[1],paso[2])
  r.leg(calle,...camino.slice(11))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoCruces',hour:inicio.hour,
    from:'Clarín por arriba',to:'Pasaje de Santa María',
    aliases:'Almedina Cruces Bajas Santa María casas de puerta y ventana proa',
    hint:'Al salir de la escalera de Clarín gira a la izquierda. Cruza frente a la casa de dos colores y toma la cuesta de la derecha hasta el pasaje de Santa María.'}
  proponerPaseo(city,inicio.access,barrio,'PasoSantaMaria','GPS por Cruces Bajas')
  yield* zona.enlazar(paseo,[paso],[[calle,...alto],['Calle Clarín',...cima.parkWalk.points.slice(-6)]])
}
