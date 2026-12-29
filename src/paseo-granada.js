import { barBonillo } from './bar-bonillo.js'
import { casasGranada } from './granada-casas.js'
import { paseoCruz } from './paseo-cruz.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { districtRooms } from './rooms.js'

const granada='Calle Granada',hora=13.489
const paso=[[23.853,-203.052],[22.227,-207.488],[20.601,-211.923]]
const plaza=[[65.392,-234.244],[63.689,-236.234],[61.986,-238.224]]
const hotel=[[118.427,-294.455],[120.222,-292.82],[122.018,-291.184]]
const bajo=[[39.321,-202.169],[36.45,-208.795],[33.579,-215.421]]
const alto=[[72.802,-231.742],[73.72,-235.74],[74.638,-239.738]]
const este=[[87.028,-286.767],[95.007,-286.028],[102.986,-285.288]]

export function* paseoGranada(city){
  const zona=city.vistasBarrio?.get('Centro'),inicio=zona?.get('EntradaOrbera')
  if(!inicio || !city.survey && city.map.source!=='local')return
  const bar=yield* casasGranada(city)
  if(!bar)return
  const {pared,yaw,t}=bar
  const red=paseoBarrio(city,'Centro',hora),{vista,enlazar}=red
  const real=city.survey,ruta=walkingPath(inicio.access),ramales=[]
  const cruces=real?[paso,plaza,hotel]:[bajo,alto,este],ultimo=cruces.at(-1)
  const puerta=offset(pared,.982,real?.715:1.182,yaw)
  const llegar=ultimo.slice(1)
  if(real){
    const maeso=[49.476,-227.348],nacar=[101.752,-276.454],deco=[76.743,-250.914]
    const bajos=[[33.661,-216.875],[37.638,-218.15],[42.487,-221.348],maeso]
    ruta.leg('Puerta de Purchena',[12.468,-197.982],...paso)
    ruta.leg(granada,...bajos,plaza[2],[69.617,-244.834],deco,[92.449,-266.647],
      [95.614,-269.723],nacar,[112.456,-288.207],...hotel)
    vista('Maeso','La esquina de la óptica',maeso,[54.4,-232.792],-.303,paso.slice(1).concat(bajos.slice(0,-1)))
    vista('Nacar','Las balconadas de Granada',nacar,[106.678,-283.142],-.332,
      [hotel[1],hotel[0],[112.456,-288.207]])
    vista('GranadaOcho','La esquina del Triunfo',[105.947,-273.431],[102.451,-267.09],-.317,[...llegar,puerta])
    const cafe=zona.get('CafeBarea')
    if(cafe)ramales.push(['Terraza de Barea',...plaza.slice().reverse(),[73.315,-236.917],[74.955,-236.097],cafe.access])
  }else{
    const nacar=[86.429,-280.61],antes=[[84.183,-248.997],[84.961,-259.061]]
    ruta.leg('Calle de Granada',[25.484,-196.843],...bajo,[53.53,-224.493],[67.137,-228.976],[70.12,-232.764])
    ruta.leg('Calle de San Sebastián',...alto)
    ruta.leg('Calle de Granada',...antes,nacar,...este)
    vista('Nacar','Las balconadas de Granada',nacar,[81.866,-287.837],-.29,[este[1],este[0]])
  }
  const fin=vista('Bonillo','El rótulo amarillo del Bonillo',puerta,pared,-.174,llegar,
    {roomId:districtRooms.bonillo,aliases:['Café Bar Bonillo','El Bonillo','Bar Bonillo']})
  if(!fin)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=fin
  if(t)t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  barBonillo(city,pared,yaw,carAccess)
  Object.assign(city.rooms.get(fin.roomId),{streetWalk,continueOnFoot})
  ruta.leg('Bar Bonillo',puerta)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,hour:hora,
    activity:'PaseoGranada',from:'Puerta de Purchena',to:'Bar Bonillo',icon:'cafe',
    aliases:'San Sebastián calle Granada balcones escaparates patatas bravas tapas',
    hint:'Sube por la acera de los impares, cruza al otro lado y busca el rótulo amarillo del Bonillo'}
  const cruz=yield* paseoCruz(city,red,hora,ultimo,cruces,ramales)
  yield* enlazar(cruz?[paseo,cruz]:paseo,cruces,ramales)
}
