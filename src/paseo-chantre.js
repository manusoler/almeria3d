import { casasChantre } from './casas-chantre.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { offset } from './math.js'

const calle='Calle Chantre',origen=[-690.84,52.43]
const p=(u,v)=>offset(origen,u,v,.06999)
const escalon=d=>offset([-637.59,48.54],0,-d,.05706)

export function* paseoChantre(city){
  if(!city.survey)return
  const barrio='Casco histórico',grupo=city.vistasBarrio.get(barrio)
  const iglesia=grupo?.get('Almedina'),escalera=grupo?.get('Clarin')
  const misericordia=grupo?.get('PortalDefensa')?.parkWalk
  if(!iglesia?.streetWalk || !escalera || !misericordia)return
  const zona=paseoBarrio(city,barrio,13.62),locales={}
  yield* casasChantre(city,locales)
  // Reutilizar la acera de la ermita en sentido contrario, hasta la
  // esquina con la plaza. Allí se pasa al lado de las casas bajas.
  const coincide=(x,z)=>misericordia.points.findIndex(q=>Math.hypot(q[0]-x,q[1]-z)<.025)
  const a=coincide(-695.075,57.24),b=coincide(...iglesia.access)
  if(a<0 || b<=a)return
  const sanJuan=misericordia.points.slice(a,b+1).reverse()
  const cruce=[sanJuan.at(-1),[-692.877,56.234],[-690.74,55.325]]
  const entrada=[p(.85,2.788),p(1.98,2.337)]
  const paso=[p(4.723,2.229),p(4.723,0),p(4.723,-1.525)]
  const pares=[p(8,-1.51),p(13.45,-1.527),p(18,-1.536),p(24.4,-1.501),p(28.57,-1.528),
    p(33.18,-1.518),p(36.39,-1.506),p(40,-1.474),p(42.7,-1.434),p(48,-1.513)]
  const impares=[p(8.863,2.231),p(16,2.295),p(23.62,2.194),p(30.543,1.863),p(33.774,1.744),p(37.63,1.564)]
  const giro=[p(51.791,-1.589),p(51.949,-2.716),p(51.871,-4.254),p(51.862,-4.685)]
  const pie=[p(51.959,-5.074),p(53.014,-6.14),escalera.access]
  const peldaños=[escalon(4.837),escalon(8.862),escalon(13.299),escalon(17.678),escalon(22.685)]
  const inicio=zona.vista('SanJuanChantre','San Juan y las casas de Chantre',iglesia.access,iglesia.face,
    iglesia.pitch,iglesia.streetWalk.points.slice(0,-1))
  const desde=(k,nom,n,camino,i,pitch=-.266)=>{
    const t=locales[n]
    if(!t)return
    const base=camino===pares?paso[2]:paso[0]
    const v=zona.vista(k,nom,camino[i],t.face,pitch,[paso[1],base,...camino.slice(0,i)])
    if(v)t.arrival={access:v.access,face:t.face,pitch,carAccess:v.carAccess,
      streetWalk:v.streetWalk,continueOnFoot:true}
  }
  zona.vista('EsquinaChantre','La placa de la esquina de Chantre',paso[0],p(1.261,-2.176),-.29,[paso[1]])
  desde('AleroChantre','Los aleros de la acera de los pares',54,impares,0)
  desde('PortonGrana','El portón del 48',48,impares,2)
  desde('MiradorRojo','El mirador rojo del 44',44,impares,3,-.531)
  desde('Marimar','El toldo de Marimar en Chantre',42,impares,4,-.199)
  desde('AzoteaChantre','La terraza con celosía del 40',40,impares,5,-.452)
  desde('PuertaMostaza','La casa mostaza de las tres molduras',39,pares,1,-.221)
  desde('VentanasChantre','Las casas bajas frente al mirador',29,pares,6,-.305)
  const hasta=[paso[1],paso[2],...pares,...giro,...pie.slice(0,-1)]
  zona.vista('BajoClarin','Al pie de la escalera de Clarín',escalera.access,escalon(20),-.337,hasta)
  const fin=zona.vista('CimaClarin','Los cuarenta escalones de Clarín',peldaños.at(-1),
    escalera.access,.319,[...hasta,escalera.access,...peldaños.slice(0,-1)],{aliases:['Cruces Bajas','Chantre']})
  if(!inicio || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg('Calle San Juan',...sanJuan.slice(1),...cruce.slice(1))
  r.leg(calle,...entrada,...paso,...pares)
  r.leg('Calle Clarín',...giro,...pie,...peldaños)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoChantre',hour:inicio.hour,
    from:'San Juan de la Almedina',to:'Escalera de Clarín',
    aliases:'Chantre casas bajas Almedina San Juan Clarín Cruces Bajas',
    hint:'Pasa por la esquina del 58 y mira las casas de ambas aceras. Al fondo gira hacia la escalera y sube los cuatro tramos.'}
  yield* zona.enlazar(paseo,[cruce,paso,pie],[[calle,paso[0],...impares]])
}
