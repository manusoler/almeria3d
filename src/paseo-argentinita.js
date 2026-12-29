import { casasArgentinita } from './argentinita-casas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { terrazaFamilias } from './marquesina-familias.js'
import { distance, offset } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { pizzaLopez } from './pizza-lopez.js'
import { mesaCalle } from './terrazas-centro.js'
import { panel } from './viviendas.js'

const barrio='Cortijo Grande',hour=16.547

// En el plano local el paseo central continúa hasta la avenida de
// la Vega de Acá. La terraza ocupa el claro al norte de ese paseo.
function terrazaLocal(world,zona,desde){
  let mesa
  forecourt(world,[1833.138,1066.21,.04],site=>{
    const {m,p,rect,patch,soffit,city,a,y,h}=site
    const cal=0xfff8ec,aluminio=0x323838
    patch(0,5.959,13.39,12.632,0xcfbf9d,M.paving,.021)
    city.addStep(...p(0,5.959),13.39,12.632,a,y+.021,(u,v)=>h(u,v+5.959))
    m.box(0,1.563,-2.576,10.586,4.428,5.162,cal,M.plaster)
    m.box(0,3.519,.336,10.634,.783,.769,cal,M.plaster)
    panel(m,0,.087,.033,9.41,2.911,0x405252,M.window)
    for(let i=-4;i<=4;i++)m.box(i*1.157,1.438,.066,.094,3.258,.184,aluminio,M.metal)
    for(const s of [-1,1])m.box(s*4.974,1.469,.088,.631,3.383,.302,0xb5804c,M.iroko)
    letters(m,'LA MARQUESINA',[0,3.491,.735],[1,0],6.472,.507,aluminio)
    rect(0,-2.576,10.586,5.162,3.969)
    m.box(0,3.063,2.103,10.524,.13,4.728,cal,M.metal)
    soffit(0,2.103,10.524,4.728,3.02)
    for(const s of [-1,1]){
      const x=s*4.998
      m.post(x,-.45,4.152,3.551,.063,aluminio,M.metal,6)
      site.prop(x,4.152,.073,3.051)
      mesaCalle(site,s*2.788,2.699,0,1,null,cal,.067)
      const seat=mesaCalle(site,s*2.788,7.764,0,0,true,cal,.067)
      if(s===1)mesa=zona.vista('MarquesinaFamilias','La Marquesina · Terraza del Parque de las Familias',
        seat.cafe.stand,p(.168,1.919),-.083,[...desde,p(1.687,11.132)],{seat})
    }
  },22,243)
  return mesa
}

function local(world,zona,puerta){
  const {pared,yaw}=puerta
  const p=offset(pared,0,1.837,yaw)
  const cruce=[[1960.561,1106.76],[1953,1106.76],[1944,1106.76]]
  const este=[cruce[1],cruce[2],[1919,1101.501]]
  const origen=[1904.745,1099.631],giro=[1893.736,1098.161]
  const inicio=zona.vista('AdolfoMarsillach','Los bajos de Adolfo Marsillach',origen,[1905,1110],-.167,este,
    {aliases:['Adolfo Marsillac','La Pedanía','Q Café']})
  const desde=[...este,origen,giro]
  zona.vista('PizzaLopez','Pizza López · Argentinita',p,pared,-.153,desde)
  const paso=[1880.285,1096.485],concha=[1871.801,1095.319]
  const oeste=[[1856.511,1093.497],[1837.621,1091.447]]
  zona.vista('PortalArgentinita','Argentinita, 82',origen.map((v,i)=>v+(i?-.727:3.941)),[1908,1092],-.193,este)
  zona.vista('ConchaMar','Los portales de Concha Mar',concha,[1871,1082],-.457,[...desde,p,paso])
  const paseo=[...desde,p,paso,concha,...oeste]
  const acceso=[[1835.24,1083.265]]
  const fin=terrazaLocal(world,zona,[...paseo,...acceso])
  const entrada=[1805,1090],jardin=[1821.124,1090.047]
  zona.vista('PuertaCine','Hacia los columpios del parque',entrada,[1723,1090],-.081,[...paseo,jardin])
  if(!inicio || !fin)return
  const r=walkingPath(origen)
  r.leg('Los comercios de Argentinita',giro,p,paso,concha)
  r.leg('La Marquesina',...oeste,...acceso,...fin.streetWalk.points.slice(-2))
  return {r,inicio,fin,cruces:[cruce],enlaces:[['Puerta este del parque',oeste[1],jardin,entrada]]}
}

// Aprovechar los dos pasos interiores que ya usan el GPS de los
// columpios y la subida a las torres. La vuelta corta por la pizzería.
function argentinita(world,zona,puerta,parque,este){
  const {city}=world
  terrazaFamilias(world,este.terraza)
  const fin=city.vistasBarrio.get(barrio)?.get('MarquesinaFamilias')
  if(!fin)return
  const origen=[1859.603,1122.983],esquina=[[1828,1124.51],[1826.473,1105.155],[1826.86,1095.117]]
  const acceso=[1824.932,1074.321],entrePalmas=[1819.402,1077.845],portal=[1810.463,1004.17]
  const tienda=offset(puerta.pared,0,1.75,puerta.yaw)
  const paso=[[1815.331,1031.178],[1814.774,1027.384],[1814.14,1023.156]]
  const norte=[[1808.051,995.784],[1801.258,996.636],[1795.403,998.72]]
  const sur=[[1814.149,1040.699],[1807.03,1041.71],[1798.78,1042.96]]
  const inicio=zona.vista('AdolfoMarsillach','Los bajos de Adolfo Marsillach',origen,[1844,1118.24],-.185,
    [[1858.727,1129.063]],{aliases:['Adolfo Marsillac','Panes y Caprichos','La Pedanía','Q Café']})
  if(!inicio)return
  const giro=[1819.418,1040.083]
  zona.vista('PizzaLopez','Pizza López · Argentinita',tienda,puerta.pared,-.153,[sur[1],sur[0],giro])
  zona.vista('PortalArgentinita','Argentinita, 82',entrePalmas,[1827.448,1076.4],-.295,
    [[1812.821,1077.513],[1818.377,1076.593]])
  zona.vista('ConchaMar','Los portales de Concha Mar',norte[2],[1814.604,1003.411],-.311,[norte[1]])
  const jardin=[[1788.183,998.173],[1786.421,983.157]]
  const salida=este.cine.slice(1).reverse(),regreso=este.terraza.slice(2).reverse()
  zona.vista('PuertaCine','Hacia los columpios del parque',salida[0],[1747,980],-.07,
    [norte[1],norte[2],...jardin])
  const cine=parque.points.findIndex(q=>distance(q,salida.at(-1))<.05)
  const agua=parque.points.findIndex(q=>distance(q,regreso[0])<.05)
  const vista=fin.streetWalk.points
  const r=walkingPath(inicio.access)
  r.leg('Adolfo Marsillach',...esquina)
  // El paseo queda en el lado de las palmeras. La puerta de la pizzería
  // enlaza con el paso sur sin obligar a rodear el parque por el cine.
  r.leg('Calle Argentinita',acceso,[1820.577,1060.355],[1817.294,1051.163],[1814.294,1044.421],
    sur[0],...paso,[1814.145,1019.37],[1810.385,1013.8],portal,...norte)
  r.leg('Almería Tierra de Cine',...jardin,...salida,...parque.points.slice(cine+1,agua))
  r.leg('La Marquesina',...regreso,...vista.slice(-3))
  const acera=[1796.1,1024.67]
  const enlace=['Puerta de La Marquesina',giro,...sur,acera,este.terraza[1],este.terraza[2]]
  const llegada=walkingPath(sur[1])
  llegada.leg('La Marquesina',...enlace.slice(4),...vista.slice(-3))
  fin.carAccess=sur[1]
  fin.streetWalk.leadIn=llegada
  zona.calles.push(fin.streetWalk)
  return {r,inicio,fin,cruces:[paso,norte,sur],enlaces:[enlace,['Argentinita, 82',entrePalmas,acceso]]}
}

export function* paseoArgentinita(world,parque,ramales,calles,este){
  const {city}=world,zona=paseoBarrio(city,barrio,hour)
  zona.calles.push(...calles)
  const p=yield* casasArgentinita(city)
  const t=p && (city.survey?argentinita(world,zona,p,parque,este):local(world,zona,p))
  if(!t){
    yield* zona.enlazar(parque,[],ramales)
    return
  }
  const {r,inicio,fin,cruces,enlaces}=t
  const pizza=city.vistasBarrio.get(barrio).get('PizzaLopez')
  if(pizza)pizzaLopez(city,p,pizza)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoArgentinita',hour,
    from:'Adolfo Marsillach',to:'La Marquesina en el Parque de las Familias',
    aliases:'Vega de Acá calle Argentinita Adolfo Marsillac Concha Mar terraza pizzería',
    hint:city.survey?'Sube por Argentinita hasta Concha Mar. Entra por el lado del cine y vuelve a la terraza por el interior del parque.':
      'Sigue los escaparates hasta Concha Mar y busca las sombrillas de la terraza junto a la entrada este.'}
  yield* zona.enlazar([parque,ruta],cruces,[...ramales,...enlaces])
}
