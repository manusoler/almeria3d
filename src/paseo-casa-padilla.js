import { bajosGabriel } from './bares-gabriel.js'
import { casaNatal } from './casa-padilla.js'
import { croqueteria } from './croqueteria.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p, porUrrutia } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const barrio='Centro',calle='Calle la Unión',gabriel='Calle Gabriel Callejón'

export function* paseoCasaPadilla(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,15.224)
  const union=city.vistasBarrio.get(barrio)?.get('AtajoUnion')?.parkWalk
  if(!union)return
  const casa=yield* casaNatal(city)
  if(!casa)return
  const tiendas=yield* bajosGabriel(city,casa.antiguo)
  if(!tiendas)return
  const oeste=porUrrutia(),desde=[[-78.047,34.96],[-78.85,39.319],...oeste.slice(0,-1)]
  const via=[oeste.at(-1),p(2.346,.142),p(4.648,-.349),p(7.325,.072),p(9.632,.174),p(12.586,.328),
    p(17.512,.123),p(20.08,.098),p(24.681,.183),[-51.33,73.28],p(28.323,2.973),p(28.325,4.783),p(28.547,6.226),
    p(28.678,9.538),p(28.543,12.432),p(28.696,14.431),p(28.653,17.607),p(28.438,19.624),p(28.446,22.764)]
  function vista(key,nombre,i,face,pitch){
    return zona.vista(key,nombre,via[i],face,pitch,[...desde,...via.slice(0,i)])
  }
  const inicio=vista('UnionEste','De la plaza al rincón del Maestro Padilla',0,p(6.612,.618),-.168)
  vista('CincoUnion','Las rejas del 5 de la Unión',4,p(16.687,1.975),-.218)
  vista('SeisUnion','El portal blanco de la Unión',7,p(24.226,-1.288),-.253)
  vista('GiroGabriel','La esquina de Gabriel Callejón',9,p(25.655,2.614),-.239)
  vista('Zaira','La antigua calle Zaira',10,p(25.738,4.24),-.267)
  function ficha(t,key,nombre,i,angulo){
    const v=vista(key,nombre,i,t.face,angulo)
    if(v){
      const {access,face,pitch,streetWalk,carAccess,continueOnFoot}=v
      t.arrival={access,face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }
  ficha(casa.placa,'CasaPadilla','La placa en la casa natal de José Padilla',12,-.244)
  vista('PortadaGabriel','Las puertas del 4',13,p(25.871,10.447),-.205)
  ficha(tiendas.bar,'MolinoGabriel','Las aspas de El Molino',15,-.113)
  vista('DosBares','Los dos rótulos del 10',16,p(25.663,20.023),-.161)
  const fin=ficha(tiendas.mala,'LaMala','La croquetería de Gabriel Callejón',18,-.116)
  if(!inicio || !fin)return
  croqueteria(city,tiendas.mala,fin)
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...via.slice(1,10))
  r.leg(gabriel,...via.slice(10))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoCasaPadilla',hour:inicio.hour,
    from:'Plaza de Urrutia',to:'La Mala por la casa de Padilla',aliases:'Centro Maestro Padilla Calle Zaira Gabriel Callejón La Mala croquetería Molino',
    hint:'Pasa por la casa verde del Late y gira a la derecha. Desde la placa de la casa rosa sigue hasta las aspas de El Molino y la croquetería.'}
  paseo.ramales=[[calle,...union.points],...union.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
