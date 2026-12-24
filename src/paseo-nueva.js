import { districtEntry } from './rincones.js'
import { connectStreet, gardenPath, walkingPath } from './paseos.js'
import { linkFootpaths } from './enlaces-pie.js'
import { courtPoint } from './baloncesto.js'
import { places } from './almeria.js'
import { offset } from './math.js'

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

// Frente a Montserrat hay que cruzar al lado norte de la avenida.
// En la cartografía incluida la calle de servicio termina justo delante
// de la cancela. Se entra por la acera oriental, rodeando su cabecera.
function throughSchool({leg,trail,points},local,{p},end){
  if(local){
    leg(padre,[967.45,51.56],[970,51.387])
    leg('Carrera de los Limoneros',[975,51.292],[980.21,51.16])
    leg(padre,[1009,51.06],[1009,42],[1009,33.3])
  }else{
    leg(padre,[976,51.25],[990.2,51.35],[994.15,49.6],[994.15,43.514],[994.15,37.64])
  }
  const frontage=points.at(-1),church=local?[]:points.slice(1).reverse()
  const approach=local?[frontage,p(0,43.65)]:[frontage,[994.46,30.5],p(0,42.72)]
  leg(padre,...approach.slice(1))
  leg('CEPR Padre Méndez',p(0,36),p(0,7.36),p(0,-6.8),p(0,-39.927),p(0,-45.364))
  const parkAccess=[]
  if(local){
    parkAccess.push([1008.46,-67.45],[1008.28,-74.18],[1008.4,-83])
    leg(park,parkAccess[0],parkAccess[1])
    trail(2.57,park,parkAccess[2],end)
  }else trail(2.57,park,end)
  return {church,approach,parkAccess}
}

// Se sube a la terraza desde Padre Méndez y se vuelve a la avenida por
// el lado de las palmeras. El regreso pasa por debajo de las dos pasarelas.
function throughCourt({leg},local,{p,stair},patio,end){
  const building='Ciudad de la Justicia'
  const steps=p(stair,32.14)
  if(local)leg(padre,p(-28.1,42))
  else leg('Carretera de Ronda',p(-41.03,29.52),p(-34.82,31.93))
  leg(building,steps,p(stair,25.25),p(-29.04,21.67),p(-29.07,-11.08),
    p(-27.51,-16.29),p(-19.38,-17.35),p(-10.49,-17.45),p(-8.457,-15.218),patio,p(-8.51,31.84))
  if(local){
    leg(padre,[930.5,31.82],[943.72,31.12],[950.45,31.4],[957.738,31.4],[963.44,31.4],[984.77,31.42],
      [1009,31.42],[1031.318,31.18],[1069.25,31.27],[1091.82,31.01],end)
  }else{
    const corner=p(-5.814,35.143)
    leg(padre,corner,[943.02,36.73],[953.63,36.59],[956.55,37.18],[959.12,37.74],[962.284,37.92],
      [966.54,36.73],[983.35,36.81],[997.34,36.85],[1005.5,35.8],[1010.84,36.89],[1024.78,36.86],
      [1056,37.07],[1063,35.54],[1066.07,35.55],[1072.26,37.11],[1080.28,37.13],end)
    return [padre,steps,corner]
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
    yield
  }
  const church=get('Montserrat'),end=get('SanIsidro')
  if(get('Adela'))connectStreet(city,get('Adela'))
  if(church && end){
    const path=gardenPath(plan,church.access)
    const access=throughSchool(path,local,plan.school,end.access)
    link('school',church,end,path,'Montserrat','San Isidro','clock')
    walks.school.activity='PaseoPadreMendez'
    walks.school.aliases='avenida padre méndez colegio cepr patio iglesia parroquia reloj'
    connectStreet(city,church,...access.church)
    connectStreet(city,get('Nave'),...access.church,church.access,plan.church.p(0,18))
    connectStreet(city,end,...access.parkAccess)
    const {p}=plan.school
    connectStreet(city,get('Colegio'),...(local?[[1009,31.42]]:[]))
    connectStreet(city,get('Rayuela'),...access.approach,p(0,36),p(0,31.42),p(-6.93,31.15))
    connectStreet(city,get('Patio'),...access.approach,p(0,36),p(0,0),p(4.5,-4.41))
    yield
  }
  const court=get('Justicia'),adela=get('Adela'),patio=get('Pasarelas')
  let frontage
  if(court && adela && patio){
    const path=walkingPath(court.access),{p}=plan.court
    frontage=throughCourt(path,local,plan.court,patio.access,adela.access)
    link('justice',court,adela,path,'Juzgados','Adela Díaz','bridge')
    walks.justice.activity='PaseoJusticia'
    walks.justice.aliases='palmeras patio pasarelas vidrio avenida padre méndez colegio carretera ronda'
    connectStreet(city,court,...(local?[[943.72,31.12],[930,32]]:[]))
    connectStreet(city,patio,...(local?[[943.72,31.12],[930.5,31.82]]:[p(-5.814,35.143)]),p(-8.51,31.84))
  }
  if(walks.school && walks.justice){
    yield
    const door=id=>(city.entrances.get(id)||places[id]).access
    const connections=local?[
      [padre,[1009,31.42],[1009,33.3]],
      [padre,door(47),[1009,51.06]],
      [padre,door(49),[1021,31.28],[1031.318,31.18]]
    ]:[
      frontage,[padre,[983.35,36.81],door(47),[994.15,37.64],[997.34,36.85]],
      [padre,[997.34,36.85],door(49),[1005.5,35.8]],
      [padre,[1010.84,36.89],get('Colegio').access,[1024.78,36.86]],
      [park,end.access,[986.73,-70.29]]
    ]
    // Los respaldos separan los bancos de la rampa. Al levantarse se
    // sale por el lado de la pista o por el extremo de la fila.
    const school='CEPR Padre Méndez',{p}=plan.school,bench=local?-5.264:6.214
    connections.push(
      [school,p(-5.274,7.36),p(-5.274,31.42),p(5.274,31.42),p(5.274,7.36),p(-5.274,7.36)],
      [school,p(bench,-40.2),p(bench,-5.17),p(0,-5.17)],
      [school,p(0,-23.95),p(local?37.42:47.6,-23.95)])
    if(get('Vida'))connections.push([plaza,home.access,get('Vida').access])
    if(kiosk && get('Churros'))connections.push([santiago,kiosk.access,
      offset(plan.kiosk,6.5,-.75,plan.kiosk[2]),get('Churros').access])
    if(plan.coop){
      const {p}=plan.coop,gate=get('Cooperativa'),pitch=get('PistaCiudad')
      const entry=local?[[1131,41],[1131,48.337],[1127,51.25]]:
        [[1137.18,43.97],[1137.022,53.113],[1123.155,53.739],[1118.37,54.09],[1112.743,54.504],[1106,51.362]]
      connectStreet(city,gate,...entry)
      connectStreet(city,pitch,...entry,gate.access,p(0,11.12),p(-14.06,11.12),p(-14.06,-11.33),p(0,-13),p(0,-24.647))
      // Rodear el fondo de la calle de servicio por la acera y cruzar en
      // diagonal al lado del aparcabicis, antes del paso de la avenida.
      const north=local?[[1095.06,34.422],[1131,34.641]]:
        [[1080.28,37.13],[1115.42,37.08],[1120.48,38.51],[1123.09,36.14],
          [1126.31,33.72],[1130.4,36.94],[1137.08,37.43]]
      connections.push([padre,adela.access,...north])
    }
    // Los paseos del Conservatorio y de los jardines comparten la acera
    // sur de la avenida. Se entra por el oeste rodeando la fuente.
    if(music && parkEnd){
      if(local)connections.push([padre,[1127,51.25],[1149.14,51.25],[1154.59,50.928],
        [1160.87,50.557],[1171.718,48.595]])
      else{
        const westGate=[1150.1,56.79]
        connections.push(
          [padre,[1137.022,53.113],westGate,[1207.2,55.35],[1219.44,57.56]],
          [garden,westGate,[1152.2,77.08],[1154.84,76.92],[1155.49,79.35],[1157.01,81.36],
            [1159.2,82.63],[1161.71,82.96],parkEnd.access])
      }
    }
    const room=city.rooms?.get(49)
    if(music){
      const musicGate=[1001.846,53.806]
      const pavement=[[994.15,49.6],[994.15,52.372],musicGate]
      const walk=local?[[1009,51.06]]:[...pavement,[1005.24,54.097]]
      connections.push([padre,...walk,music.access])
      if(room && plan.arcas){
        const {p}=plan.arcas
        const hall={access:room.doors[0].slice(0,2),description:room.name}
        const approach=local?[music.access,[1014.43,58],[1014.37,81],p(-4.26,-7.301)]:
          [[994.15,43.514],...pavement,[1001.716,58.107],[1003.66,60.25]]
        connectStreet(city,hall,...approach)
        room.streetWalk=hall.streetWalk
        const side=local?[]:[hall.access,p(-2.87,-42.39),p(-.608,-42.39),p(-.608,-36.421),p(-4.386,-33.1)]
        connectStreet(city,get('PatioArcas'),...approach,...side)
        const gallery=local?[p(8,-6.47),p(8,21)]:
          [p(-7.12,10),p(-7.12,25.486),p(6.475,25.486),p(6.475,39.12)]
        connections.push([room.name,plan.arcas.access,...gallery])
      }
    }
    for(const aisle of plan.church.aisles)connections.push(['Iglesia de Montserrat',...aisle])
    const c=city.adela
    if(c?.approach)connections.push(['CEIP Adela Díaz',...c.approach,courtPoint(c,4.18,7),
      [c.x,c.z],courtPoint(c,c.rim*1.94,0)])
    const exits=['Patio','Rayuela','Nave','Colegio','Adela','Justicia','Pasarelas','SanIsidro','Ocho','Juegos','Estanque','Padre','PatioArcas','Cooperativa','PistaCiudad']
    const streets=exits.map(key=>get(key)?.streetWalk).filter(Boolean)
    if(room?.streetWalk)streets.push(room.streetWalk)
    yield* linkFootpaths(city,Object.values(walks),connections,streets,plan.onCrossing,
      [home.streetWalk,kiosk?.streetWalk])
  }
}
