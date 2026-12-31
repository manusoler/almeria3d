import { frentesEduardo } from './frentes-eduardo.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Eduardo Pérez'
export const ejeEduardo=Math.atan2(-16.28,-60)
export const enEduardo=(u,v)=>offset([-138.85,200.31],u,v,ejeEduardo)

export function* paseoEduardo(city){
  if(!city.survey)return
  const p=enEduardo
  const zona=paseoBarrio(city,'Centro',21.933)
  const eva=city.vistasBarrio.get('Centro')?.get('EvaTrajano')
  if(!eva?.parkWalk)return
  const bares={}
  yield* frentesEduardo(city,bares)
  const {parada,serafin,mama,vertice}=bares
  if(!parada || !serafin || !mama || !vertice)return
  yield

  // Subir por los pares y volver por los impares, mirando siempre
  // a la acera de enfrente. El desvío de Real enlaza con Trajano.
  const subir=[p(5.916,1.187),p(9.715,1.201),p(13.357,1.29),p(17.407,1.381),
    p(20.746,1.511),p(23.314,2.799),p(29.498,3.349),p(34.515,2.962)]
  const bajar=[p(34.515,-3.306),p(31.819,-3.521),p(28.753,-3.157),p(25.882,-3.248),
    p(21.442,-3.27),p(17.128,-3.313),p(12.129,-3.341),p(9.715,-3.361)]
  const arriba=[subir.at(-1),p(34.515,-.504),bajar[0]]
  const abajo=[bajar.at(-1),p(9.715,-.959),subir[1]]
  const real=[eva.access,p(0,0),subir[0]]
  function visita(key,nombre,acera,i,frente,pitch,aliases,mira=frente.face||frente){
    const desde=acera===subir?
      (i<4?[abajo[1],subir[1]]:[arriba[1],...subir.slice(i+1).reverse()]):
      (i<5?[arriba[1],...bajar.slice(0,i)]:[abajo[1],...bajar.slice(i+1).reverse()])
    const v=zona.vista(key,nombre,acera[i],mira,pitch,desde,{aliases})
    if(v && frente.wall){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      frente.arrival={access,face:frente.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=visita('CuatroCalles','Las Cuatro Calles desde Real',subir,0,p(24.312,-1.709),-.168,'Zona de pubs')
  visita('PubParada','La Parada y el disco de Sonido Giratorio',subir,2,parada,-.119)
  visita('Serafin','Las tijeras de Serafín',subir,5,serafin,-.127)
  visita('MamaYa','El letrero de Mamá Ya Lo Sabe',subir,6,mama,-.131)
  visita('Vertice','La estrella del Vértice',bajar,2,vertice,-.146,'Bar Vértice rock',p(27.471,4.963))
  visita('NocheEduardo','Las luces de Eduardo Pérez hacia la Catedral',bajar,4,p(36.57,2.81),-.133)
  const fin=visita('BalconesEduardo','El balcón del dos y la salida a Real',bajar,7,p(8.513,1.848),-.543)
  if(!inicio || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,...subir.slice(1),arriba[1],...bajar)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoCuatroCalles',
    from:'Las Cuatro Calles',to:'Balcón de Eduardo Pérez',
    aliases:'Zona de pubs Centro calle Real Vértice Serafín Mamá Ya Lo Sabe La Parada Sonido Giratorio',
    hint:'Sube por la acera del Vértice hasta Mamá Ya Lo Sabe. Cruza y busca la estrella al volver a Real.'}
  paseo.pasoVhada=abajo
  yield* zona.enlazar(paseo,[arriba,abajo,real],[['Calle Trajano',...eva.parkWalk.points],
    ['Calle Real',...real],[calle,...abajo]])
}
