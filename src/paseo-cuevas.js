import { point } from './meson-plan.js'
import { paseoBarrio, proponerPaseo } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const fernandez='Calle Fernández',meson='Explanada del Mesón Gitano'

export function* paseoCuevas(city){
  if(!city.survey)return
  const barrio='La Chanca',terraza=city.districtViews?.get(barrio)
  const visor=terraza?.angles?.find(t=>t.key==='Prismaticos')
  const salida=city.vistasBarrio.get('Casco histórico')?.get('FloresEncuentro')
  if(!salida?.parkWalk || !visor)return

  const zona=paseoBarrio(city,barrio,17.716)
  // Los dos pasos están antes del tramo de aparcamiento. Subir por
  // el eje de los peldaños y girar en el descansillo tras la barandilla.
  const camino=[salida.access,
    [-766.355,-18.305],[-765.948,-20.331],[-764.387,-20.873],[-763.771,-23.442],[-763.521,-26.189],
    [-762.822,-28.811],[-762.874,-31.391],[-762.779,-33.108],[-762.687,-33.992],[-761.974,-38.483],
    [-761.25,-43.044],[-763.744,-45.157],[-765.255,-45.367],[-768.545,-46.389],[-771.851,-47.416],
    [-775.088,-48.422],[-778.051,-49.343],[-780.979,-50.253],[-784.295,-51.283],[-787.32,-52.223],
    [-790.345,-53.163],[-794.098,-54.33],[-797.342,-55.338],[-800.408,-56.291],[-803.665,-57.303],
    [-806.987,-58.335],[-809.951,-59.256],[-813.517,-60.364],[-816.918,-61.421],[-820.226,-62.449],
    [-823.26,-63.392],[-826.472,-64.39],[-829.749,-65.408],[-832.979,-66.412],[-835.975,-67.343],
    [-839.009,-68.286],[-842.68,-69.427],[-846.057,-70.476],[-849.493,-71.544],[-851.986,-72.319],
    [-854.237,-72.23],
    ...[5.63,3.994,.604,-2.472,-5.631,-8.4].map(z=>point(39.41,z)),
    ...[36.823,33.388,29.683,25.844,22.58,18.483,15.11,11.948].map(x=>point(x,-8.4)),
    terraza.access,point(5.742,-7.101),point(4.855,-4.029),point(2.311,-1.481),visor.access]
  const pasos=[camino.slice(0,3),camino.slice(9,12)]
  const desdeCoche=[[-851.347,-65.579],[-850.088,-69.632]]
  const acceso=i=>i<10?camino.slice(i+1,11).reverse():
    i<29?camino.slice(10,i):i<39?[...desdeCoche,...camino.slice(i+1,40).reverse()]:
    [...desdeCoche,...camino.slice(39,i)]
  function vista(key,nombre,i,frente,pitch){
    return zona.vista(key,nombre,camino[i],frente,pitch,acceso(i))
  }

  const inicio=vista('DesdeEncuentro','La calle del Encuentro desde la curva de Sereno',0,[-788.089,-23.595],-.115)
  vista('ArribaSereno','Las terrazas de Sereno desde arriba',5,[-759.681,-14.301],-.013)
  vista('VueltaPendiente','El lienzo de la Alcazaba desde la curva',9,[-708.844,-48.977],-.297)
  vista('PorFernandez','Calle Fernández hacia las casas cueva',17,[-817.119,-60.768],-.143)
  vista('DesdeLaLadera','Los tejados al otro lado de Fernández',32,[-828.416,57.214],.057)
  yield
  vista('EscaleraMeson','Los 43 escalones del Mesón Gitano',42,point(39.41,-5.62),-.444)
  vista('RellanoMeson','El mar por encima de la escalera',47,point(39.41,58.74),.148)
  vista('SobreLosTejados','La explanada de las cuevas desde levante',51,point(-23.69,-13.741),-.112)
  vista('BajoLasCuevas','Las casas cueva del Mesón Gitano',56,point(-6.34,-15.73),-.186)
  if(!inicio)return
  // Los prismáticos son los que ya se podían usar al llegar por el
  // mapa. La misma ficha cierra ahora el recorrido en ambos sentidos.
  zona.llegar(visor,acceso(camino.length-1))
  const r=walkingPath(inicio.access)
  r.leg('Calle Encuentro',...camino.slice(1,3))
  r.leg('Calle Sereno',...camino.slice(3,13))
  r.leg(fernandez,...camino.slice(13,43))
  r.leg('Escalera del Mesón Gitano',...camino.slice(43,48))
  r.leg(meson,...camino.slice(48))
  const paseo=inicio.parkWalk=visor.parkWalk={points:r.points,edges:r.edges,activity:'PaseoCuevas',hour:inicio.hour,
    from:'Calle del Encuentro',to:'Prismáticos del Mesón Gitano',
    aliases:'Sereno La Chanca subida escalera Calle Fernández casas cueva Mesón Gitano terraza mirador prismáticos',
    hint:'Cruza Encuentro y sube por Sereno. Al cruzar de nuevo gira a la izquierda y sigue la acera de la ladera. Sube la escalera, gira en el rellano y busca los prismáticos sobre el puerto.'}
  proponerPaseo(city,inicio.access,barrio,'Prismaticos','GPS al Mesón Gitano')
  yield* zona.enlazar(paseo,pasos,[[fernandez,...desdeCoche,camino[39]],
    ['Calle Sereno',...salida.parkWalk.points.slice(-8)]])
}
