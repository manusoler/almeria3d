import { frentesPalma } from './frentes-palma.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const granada='Calle Granada'
// Apuntar al objeto expuesto dentro del propio escaparate.
const vitrina=(t,u)=>[t.face[0]+t.dx*u,t.face[1]+t.dz*u]
const menguez=[[225.593,-424.934],[226.951,-428.79],[229.839,-431.782]]
const palma=[[258.228,-472.745],[260.521,-475.955],[262.922,-479.513]]
const capitan=[[273.156,-494.001],[276.102,-497.365],[279.132,-500.064]]
const paso=[capitan[2],[282.365,-497.421],[285.862,-494.53]]
const huerfanas=[[283.377,-490.737],[280.985,-487.772],[278.91,-485.058]]
const oliveros=[[263.892,-464.928],[261.738,-462.151],[258.835,-459.174]]
const guerrero=[[234.861,-425.287],[232.19,-422.289],[229.831,-419.163]]
const vilches=[[279.283,-508.812],[282.35,-509.794],[285.578,-510.827]]

export function* paseoPalma(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',11.24)
  const centro=city.vistasBarrio.get('Centro')
  const inicio=centro?.get('Farmaherbo'),fin=centro?.get('Granada56')
  const codo=city.vistasBarrio.get('Plaza de Toros')?.get('GranadaVilches')
  const desde=centro?.get('FlorValencia')?.parkWalk
  if(!inicio || !fin || !codo || !desde || inicio.parkWalk || fin.parkWalk)return
  const locales={}
  yield* frentesPalma(city,locales)
  const {bar,bazar,antique,motos,fabiola,rejas}=locales
  if(!rejas || !bar || !bazar || !antique || !motos || !fabiola)return
  const cafe=zona.vista('Diligencia','Bajo el toldo de La Diligencia',[235.021,-439.136],
    bar.face,-.239,[[237.892,-437.046]],{aliases:['Café La Diligencia','Calle Granada 67']})
  const tienda=zona.vista('BazarCentro','El Bazar Centro y los dos miradores',[244.976,-453.461],
    bazar.face,-.412,[[248.074,-451.205]])
  const rojo=zona.vista('Antique','Antique · El escaparate rojo de la calle Granada',[250.952,-461.703],
    vitrina(antique,-.696),-.122,[[254.312,-459.254]],{aliases:['Anticuario de la calle Granada','Antigüedades']})
  const esquina=zona.vista('Palma','La casa de los balcones en la esquina de Palma',[256.724,-470.76],
    [256.801,-473.281],-.466,[[260.304,-468.151]],{aliases:['Calle Palma y calle Granada']})
  const mirador=zona.vista('MiradorGranada','El mirador de cristal junto a Palma',[265.956,-483.929],
    [264.348,-482.151],-.571,[[269.759,-481.158]])
  const motosViejas=zona.vista('Salvauto','Recuerdo de Salvauto junto a Huérfanas',huerfanas[2],
    vitrina(motos,-.642),-.154,[[274.845,-488.018]],{aliases:['Tienda de motos de Huérfanas']})
  const casa=zona.vista('RejasGranada','La puerta y las rejas del 72 de Granada',[266.606,-469.103],
    rejas.face,-.353,[[262.96,-471.76]],{aliases:['Calle Granada 72','Casa de las rejas']})
  const ropa=zona.vista('Fabiola','Fabiola · Esquina de María Guerrero',[237.654,-430.163],
    fabiola.face,-.23,[[234.546,-432.429]],{aliases:['Modas Fabiola','María Guerrero 1']})
  if(!cafe || !tienda || !rojo || !esquina || !mirador || !motosViejas || !casa || !ropa)return
  for(const [t,v] of [[bar,cafe],[bazar,tienda],[antique,rojo],[motos,motosViejas],[rejas,casa],[fabiola,ropa]]){
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
    t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  }
  const r=walkingPath(inicio.access)
  r.leg(granada,[224.454,-423.246],...menguez,[231.868,-434.925],cafe.access,[238.988,-445.05],
    tienda.access,rojo.access,[254.334,-467.322],esquina.access,...palma,
    mirador.access,[270.209,-489.98],...capitan,...paso.slice(1))
  r.leg(granada,...huerfanas,[274.242,-479.001],[269.57,-473.004],casa.access,...oliveros,
    [255.032,-455.066],[254.332,-454.141],[253.402,-452.298],[249.047,-445.471],
    [244.908,-440.989],[243.705,-439.428],[243.195,-438.165],ropa.access,...guerrero,[227.185,-416.049],fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoPalma',
    from:'Farmaherbo · Granada, 61',to:'La casa amarilla de Granada, 56',
    hint:'Busca el anticuario de los impares, cruza junto a Vilches y vuelve por la casa de las rejas.',
    aliases:'Granada Palma La Diligencia Antique Salvauto Huérfanas Hermanos Oliveros Fabiola María Guerrero'}
  // Capitán García Andújar es peatonal en esta esquina.
  const cruces=[menguez,palma,paso,huerfanas,oliveros,guerrero,vilches]
  yield* zona.enlazar(ruta,cruces,[
    [granada,...desde.points],
    ['Avenida de Vilches',capitan[2],[280.952,-504.862],...vilches,[284.549,-515.472],[283.475,-520.954],codo.access]
  ])
}
