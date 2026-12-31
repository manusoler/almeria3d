import { bajosAlfonsoTorres } from './ascuas-queseria.js'
import { forecourtSteps } from './forecourt.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p, giroUrrutia } from './paseo-silva.js'
import { walkingPath } from './paseos.js'
import { barril } from './terrazas-centro.js'

const barrica=p(52.795,8.483),calle='Calle Padre Alfonso Torres',union='Calle la Unión'

// La corteza sigue el arco de la rueda y las porciones se abren en abanico.
function porcion(m,tinte,corteza,alto){
  const radio=.131,y=1.114
  function borde(a){return [radio*Math.sin(a),y,radio*Math.cos(a)]}
  const encima=([x,h,z])=>[x,h+alto,z]
  const punta=[0,y,0],p=[punta,...[-.337,-.169,0,.169,.337].map(borde),punta]
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i]
    if(i>1 && i<6)m.tri(encima(punta),encima(a),encima(b),tinte,M.plaster)
    m.quad(a,b,encima(b),encima(a),i===1 || i===6?tinte:corteza,M.plaster)
  }
}

function* tabla({m,prop}){
  barril(m,0,0,0x854523,0xc17b35)
  prop(0,0,.382,1.176)
  m.post(0,1.083,0,.031,.306,0x26252c,M.marble,24)
  m.tube([.281,1.097,0],[.368,1.097,0],.022,.022,0xd3913b,M.iroko,8)
  const colores=[0xf1dfae,0xffdb74,0xfff4d0,0xe3b473]
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const a=i*.666+s*.026
    m.at(pose(s*(.055+.009*i),0,s*(.064-.013*i),a+(s<0?Math.PI:0)-1.344),()=>
      porcion(m,colores[i],i%2?0x9a431d:0xc5852f,.029+i*.008))
  }
  for(const s of [-1,1]){
    const x=s*.182,z=-s*.131
    for(let i=0;i<7;i++){
      const h=i>4?.044:.015,a=1.245*i,r=i>4?.014:.032
      m.ellipsoid(x+r*Math.sin(a),1.114+h,z+r*Math.cos(a),.018,.021,.018,
        s<0?0x652940:0xbbbc4e,M.plaster,6,4)
    }
    m.tube([x,1.143,z],[x+.053,1.165,z-.046],.003,.002,0x7d7931,M.plaster,5)
  }
  yield
}

export function* paseoQueseria(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',19.362)
  const grupo=city.vistasBarrio.get('Centro'),giro=grupo?.get('GiroAlfonso')
  const anterior=grupo?.get('Entrefinos')?.parkWalk
  if(!giro?.streetWalk || !anterior || anterior.points.length!==18)return
  const frentes=yield* bajosAlfonsoTorres(city)
  if(!frentes)return
  yield* forecourtSteps(world,[...barrica,giroUrrutia+.062],tabla,1.64,68)
  const desde=[giro.carAccess,...giro.streetWalk.points.slice(1)]
  const eje=[p(52.146,-10.711),p(52.796,-7.134),p(52.266,-3.891),p(51.478,-1.817),anterior.points[14],
    ...anterior.points.slice(15),p(51.278,8.222),p(51.167,9.614),p(51.262,11.239)]
  const vista=(key,nombre,i,face,pitch,t)=>{
    const via=i<4?eje.slice(i+1,5).reverse():eje.slice(4,i)
    const v=zona.vista(key,nombre,eje[i],face,pitch,[...desde,...via])
    if(t && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('MiradorAscuas','El mirador de la esquina de la Unión',0,p(49.142,-3.263),-.287)
  vista('FrenteAscuas','De la casa blanca al farol de la brasería',1,p(49.336,-5.318),-.207)
  vista('Ascuas','El toldo de A Dos Ascuas',2,frentes.brasas.face,-.191,frentes.brasas)
  vista('RamalesTorres','La Unión desde Padre Alfonso Torres',4,p(44.981,-.213),-.284)
  vista('PasoQueseria','Entre la brasería y las sombrillas',5,p(52.975,9.225),-.152)
  vista('CartaQuesos','El rótulo de la quesería',8,p(53.32,7.785),-.247)
  const fin=vista('YoSinTi','La entrada de la Quesería Yo Sin Ti',10,frentes.queso.face,-.193,frentes.queso)
  zona.vista('BarrilQueseria','La tabla de quesos sobre el barril',p(52.121,7.84),barrica,.456,
    [...desde,...eje.slice(4,9)])
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...eje.slice(1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoQueseria',hour:inicio.hour,
    from:'A Dos Ascuas',to:'Quesería Yo Sin Ti',aliases:'Centro Padre Alfonso Torres quesos El Ajolí taberna Entrefinos brasería',
    hint:'Pasa por el toldo rojo. Deja la calle de la Unión a la derecha y busca la tabla de quesos frente a las sombrillas.'}
  paseo.ramales=[[union,...anterior.points.slice(5,15)],...anterior.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
