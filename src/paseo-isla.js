import { alongBeach, localBeach } from './carmen-plan.js'
import { casasGuinda, portalesIsla } from './casas-guinda.js'
import { replantear } from './fincas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { facadeLabel } from './portales.js'
import { walkingPath } from './paseos.js'

const avenida='Avenida Cabo de Gata',isla='Calle Isla Cristina'
const impares=[1397.235,1557.025,3,'Pastelería La Guinda']
const pares=[
  [1363.875,1566.44,0,'168'],[1374.91,1576.565,0,'170'],
  [1385.885,1586.175,0,'172'],[1396.73,1595.795,1,'174']
]

// En el plano real los dos frentes de la avenida llegan al bordillo.
// Retirar el mismo tramo de las plantas y las colisiones. Las casas
// contiguas conservan los vértices comunes y el fondo de Costa del Sol.
function aceras(city){
  const fila=[]
  for(const [x,z,i,n] of [impares,...pares]){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1 && !t.modelo && !t.modelled && !t.comercio)
    if(!b || contorno(b).length!==4 || b.facades?.size!==1 || b.minHeight || b.holes)return
    const [ts]=b.facades.values()
    if(ts.length!==1 || (ts[0].title||ts[0].number)!==n)return
    const p=contorno(b).slice(),casa=i===3
    const comun=casa?frente(p,i).yaw:fila[0].yaw
    for(const j of [i,(i+1)%4])p[j]=offset(p[j],0,casa?-2.453:2.182,comun)
    // El sendero de la acera rozaba el 168. Comprobar que queda
    // completamente fuera antes de quitar el recorte de la planta baja.
    const {x:u,z:v,yaw}=frente(p,i)
    const fuera=([x,z])=>(z-v)*Math.cos(yaw)-(x-u)*Math.sin(yaw)
    if(b.passages?.some(({a,b,width})=>Math.min(fuera(a),fuera(b))<width+.1))return
    fila.push({b,i,t:ts[0],p,casa,yaw:comun})
  }
  for(const {b,i,t,p,casa} of fila){
    if(b.passages){
      delete b.passages
      delete b.clearance
    }
    replantear(city,b,p)
    t.anterior={nombre:facadeLabel(t),p:t.wall}
    if(casa){
      b.modelo=casasGuinda
      t.number='157'
      t.nombres=['La Guinda','Confitería La Guinda',avenida+' 157','Medias lunas']
      colocar(t,b,i,22.986,33.529)
    }else{
      const u=frente(p,i).w*.5
      b.height=10.964
      b.levels=3
      b.facades=new Map([[i,[colocar(t,b,i,u-1.026,u+1.026)]]])
      ;(b.frentesCentro??=[])[i]=portalesIsla
    }
  }
  return fila
}

export function* paseoIsla(city){
  const barrio='El Zapillo'
  const vistas=city.vistasBarrio?.get(barrio),buzon=vistas?.get('BuzonZapillo')
  const parada=vistas?.get('BusZapillo'),salida=vistas?.get('IslaCristina'),playmar=vistas?.get('Playmar')
  if(!city.survey || !buzon || !salida || !playmar)return
  const casas=aceras(city)
  if(!casas)return
  yield

  const [tienda,...portales]=casas
  const zona=paseoBarrio(city,barrio,14.322)
  const paso=[[1382.145,1559.212],[1377.12,1564.89],[1372.1,1570.561]]
  // El vial gira justo al final de las marcas. Cruzar en perpendicular
  // a Costa del Sol por el centro de la última franja.
  const costa=[[1351.119,1562.862],[1348.808,1565.623],[1346.369,1568.537]]
  const escaparate=zona.vista('EscaparateGuinda','El escaparate de La Guinda',
    [1386.011,1562.336],offset(tienda.t.face,.339,0,tienda.yaw),-.202,[paso[1],paso[0],[1383.961,1561.095]],
    {aliases:['Media luna de merengue','Confitería del Zapillo']})
  const frente=zona.vista('LaGuinda','Las casas de La Guinda desde el 170',
    paso[2],tienda.t.face,-.057,[paso[1]],{aliases:['Casas de la avenida del Cabo de Gata','Pastelería La Guinda']})
  if(!frente || !escaparate)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=escaparate
  tienda.t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  const acercar=[]
  for(const {t} of portales){
    const ang=Math.atan2(t.dz,t.dx)
    const p=offset(t.wall,0,1.088,ang)
    const eje=offset(t.wall,0,8.6,ang)
    t.arrival=zona.llegar({access:p,face:t.face,pitch:-.126,description:facadeLabel(t)},[eje])
    acercar.push(p)
  }

  const r=walkingPath(buzon.access)
  r.leg(avenida,[1364.967,1543.622],[1367.996,1546.426],[1373.8,1551.931],[1379.006,1556.61],
    ...paso,acercar[0],[1358.562,1558.585],[1356.263,1556.656])
  r.leg(isla,[1355.076,1556.79],[1353.892,1557.969],...costa,salida.access,
    localBeach(-178.04,-8.92),alongBeach(-177.99,1.353))
  r.leg('Paseo Marítimo Carmen de Burgos',alongBeach(-222.58,1.353))
  r.leg('Pasarela de Playmar',playmar.access)
  const paseo=buzon.parkWalk=playmar.parkWalk={points:r.points,edges:r.edges,hour:frente.hour,
    activity:'PaseoIsla',from:'El buzón de la plaza del Zapillo',to:'La pasarela de Playmar',
    aliases:'Isla Cristina La Guinda Costa del Sol avenida del Cabo de Gata playa El Zapillo',
    hint:'Busca el tejadillo verde de La Guinda. Cruza por el paso de cebra y baja por Isla Cristina hasta el mar.'}
  const ramales=[[avenida,paso[2],...acercar.slice(1)]]
  if(parada)ramales.push([avenida,parada.access,[1353.769,1533.738],[1355.144,1534.834],[1357.633,1537.253],
    [1359.04,1538.511],[1360.129,1539.612],[1360.672,1540.401],buzon.access])
  yield* zona.enlazar(paseo,[paso,costa],ramales)
}
