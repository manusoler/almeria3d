import { districtEntry } from './rincones.js'
import { connectStreet, gardenPath, walkingPath } from './paseos.js'

const district='Nueva Andalucía',park='Parque de San Isidro',plaza='Plaza de Nueva Andalucía'
const padre='Avenida Padre Méndez',garden='Jardines de Padre Méndez',santiago='Calle Santiago'

// Desde la asociación vecinal hasta el estanque. El paseo discurre por
// el lado sur de la isleta para enlazar los dos pasos de peatones.
function toBasin({leg,trail},local,end){
  const corner=local?[1286.582,-130.774]:[1305.584,-126.888]
  if(local){
    leg(plaza,[1434.19,-147.53],[1421.12,-147.52])
    leg('Calle de Blasco Ibáñez',[1413.53,-147.1],[1407.88,-146.76])
    leg(plaza,[1403.26,-155.23],[1369.89,-152.474],[1361.83,-150.24],[1361.33,-147.22],
      [1356.93,-146.8],[1352.02,-146.51],[1351.93,-140.186],[1337.272,-139.08],[1332.715,-144.811])
    leg(santiago,[1325.3,-144.66],[1319.46,-143.6],[1314.17,-142.655])
    trail(3.13,santiago,[1303.02,-139.21],[1290.02,-133.75],corner,[1284.26,-127.162],[1277.58,-126.44])
    trail(3.13,park,[1260.06,-124.75],[1241,-116.09],[1235.43,-110.23])
  }else{
    leg(plaza,[1446.51,-151.675],[1438.553,-151.095],[1433.99,-147.076],[1427.23,-141.626])
    trail(3.784,plaza,[1420.56,-134.25],[1409.8,-127.912],[1379.2,-126.425],[1347.5,-126.225],corner)
    trail(3.784,santiago,[1287.281,-126.42])
    leg(santiago,[1281.35,-125.76],[1275.684,-124.913])
    trail(2.646,santiago,[1267.38,-123.771],[1260.986,-122.865])
    leg(santiago,[1255.03,-122],[1248.03,-121.024])
    leg(park,[1247.91,-117.85],[1236.837,-116.449],[1238.1,-106.23])
  }
  leg(park,end)
  return corner
}

// La senda longitudinal pasa frente a los juegos y al portón del Ocho.
// Son puntos del propio trazado, para poder empezar a mitad del paseo.
function toRonda({leg,trail},local,play,rink,end){
  if(local){
    leg(park,[1225.86,-109.053],[1212.58,-108.371])
    trail(3.06,park,[1205.34,-105.49],[1182.666,-103.715])
    leg(park,[1176.78,-104.01],[1170.92,-104.297])
    trail(2.82,park,[1155.638,-103.613],play,[1133.41,-102.72],[1124.72,-105.544])
    leg(park,[1119.08,-106],[1113.29,-106.462])
    trail(2.57,park,[1104.27,-104.411],rink.access,[1066.92,-103.521])
    leg(park,[1061.58,-104],[1056.14,-104.495])
    trail(3.01,park,[1042.944,-102.614],[1026.791,-94.202])
    leg(park,[1021.28,-94.79],[1015.64,-95.431])
    trail(3.01,park,[1004.501,-95.32],[993.29,-94.17])
    leg(park,end)
  }else{
    leg(park,[1207.56,-101.9],[1187.26,-107.58],[1189.85,-89.19],[1174.68,-87.11],
      [1173.72,-89.85],[1172.05,-91.04],[1167.5,-92.83],[1164.69,-93.93],
      [1162.18,-92.71],[1150.13,-81.67],[1122.1,-89.63],[1114.59,-87.09])
    trail(2.914,park,[1105.746,-84.63],play,[1081.98,-82.31],rink.access,[1022.42,-74.84])
    leg(park,[986.73,-70.29],[985.98,-71.89],[984.48,-72.68],[982.81,-72.56],
      [981.59,-71.26],[981.41,-69.5],[959.77,-65.86],[953.16,-64.94],[944.7,-65.23],
      [937.04,-66.7],[937.51,-67.97],[937.46,-71.13],end)
  }
}

function toPadre({leg,trail},local,end,sidewalk){
  if(local){
    leg(park,[1224.45,-109.461],[1213.02,-108.263])
    trail(2.811,park,[1202.67,-102.741],[1194.501,-85.427],[1183.384,-78.343])
    leg(park,[1175.58,-78.59],[1170.26,-78.762])
    trail(2.74,park,[1165.036,-72.482])
    leg(padre,[1164.8,-67.01],[1164.56,-61.36],...sidewalk,[1160.66,29.8],
      [1166.036,30.591],[1171.216,34.459],[1171,41],[1171.718,48.595])
    leg(garden,[1172.511,56.08],[1174,67],end)
  }else{
    leg(park,[1230.09,-105.09],[1238.1,-106.23],[1239.57,-97.26],[1232.67,-95.05])
    leg('Calle Poeta Vicente Aleixandre',[1238.65,-51.6],[1239.59,-44.5],[1245.41,-2.09],
      [1247.89,16.21],[1250.84,38.05])
    leg(padre,[1247.875,38.55],[1247.93,43.26],[1248.005,49.12])
    trail(2.795,garden,[1245.432,55.25],[1219.44,57.56],[1207.63,60.783],[1207.811,70.539])
    leg(garden,[1208.48,73.452],[1193.216,74.632],[1192.82,81.272],[1177.575,82.453],end)
  }
}

function toConservatory({leg,trail},local,end){
  if(local){
    trail(2.51,park,[1133.41,-102.72],[1128.624,-100.02],[1128.884,-96.83],[1131,-73.848])
    leg(padre,[1131,-68],[1131,-62.129],[1135.384,-58.73],[1133.481,32.535],[1131,34.641],
      [1131,41],[1131,48.337],[1127,51.25],[1083.45,51.25],[1078.29,51.232],[1026.812,51.592],end)
  }else{
    leg(park,[1105.746,-84.63],[1114.59,-87.09])
    leg('Calle Poeta Blas Otero',[1120.08,-52.66],[1125.97,-10.45],[1132.09,31.42],
      [1133.5,33.9],[1137.08,37.43])
    leg(padre,[1137.18,43.97],[1137.022,53.113],[1123.155,53.739],[1118.37,54.09],
      [1112.743,54.504],[1106,51.362],[1030.224,51.277],[1022.46,52.46],[1014.089,51.937],end)
  }
}

export function* connectNueva(city,plan){
  const home=city.districtViews?.get(district)
  if(!home || !plan.main)return
  const get=key=>home.angles.find(v=>v.key===key)
  const west=get('Esfera'),play=get('Juegos'),basin=get('Estanque'),gate=get('Ocho')
  if(!west || !play || !basin || !gate)return
  const local=!city.survey
  const walks=plan.walks={},links=plan.links=[]
  plan.trails=[]
  function link(key,first,last,path,from,to,icon='agua'){
    const {points,edges}=path
    const walk=walks[key]={points,edges,onCrossing:plan.onCrossing,from,to,icon}
    first.parkWalk=last.parkWalk=walk
    links.push({access:first.access,goal:districtEntry(district,last.key),label:'GPS · '+to})
    if(last!==gate)links.push({access:last.access,goal:districtEntry(district,first.key),label:'GPS · '+from})
  }
  const main=gardenPath(plan,home.access)
  const corner=toBasin(main,local,basin.access)
  toRonda(main,local,play.access,plan.rink,west.access)
  link('park',home,west,main,'Plaza','Esfera')
  plan.main.parkWalk=home.parkWalk
  connectStreet(city,home,...(local?[[1420.92,-147.52]]:[[1466.347,-149.592]]))
  plan.main.streetWalk=home.streetWalk
  connectStreet(city,west,...(local?[[994.762,-104.121]]:[]))
  yield
  const kiosk=get('Quiosco')
  if(kiosk){
    const path=walkingPath(kiosk.access)
    if(!local)path.leg(santiago,[1305.884,-133.962])
    const start=main.points.indexOf(corner),end=main.points.indexOf(gate.access)
    path.leg(santiago,corner)
    path.points.push(...main.points.slice(start+1,end+1))
    path.edges.push(...main.edges.slice(start,end))
    link('skate',kiosk,gate,path,'Quiosco','El Ocho','skate')
    const game=get('Monopatin')
    game.parkWalk=gate.parkWalk
    connectStreet(city,kiosk,...(local?[[1288.993,-138.157],[1286.861,-134.71]]:[[1306.1,-123.25],[1305.884,-133.962]]))
    connectStreet(city,gate,...(local?[[1066.92,-103.521]]:[]))
    game.streetWalk=gate.streetWalk
    yield
  }
  const parkEnd=get('Padre'),music=get('Conservatorio')
  if(parkEnd){
    const path=gardenPath(plan,basin.access)
    toPadre(path,local,parkEnd.access,plan.sidewalk)
    link('garden',basin,parkEnd,path,'Estanque','P. Méndez')
    connectStreet(city,basin,...(local?[[1214.271,-108.301]]:[]))
    connectStreet(city,parkEnd)
    yield
  }
  if(music){
    const path=gardenPath(plan,play.access)
    toConservatory(path,local,music.access)
    link('music',play,music,path,'Juegos','J. Arcas','music')
    connectStreet(city,play,...(local?[[1124.72,-105.544],[1133.41,-102.72]]:[]))
    connectStreet(city,music)
  }
}
