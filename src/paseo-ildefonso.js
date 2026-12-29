import { walkingPath } from './paseos.js'
import { sanIldefonso } from './san-ildefonso.js'

const barrio='Plaza de Toros'

function mercedes(city,zona,{salida,portal,arriba},cruces,ramales){
  // Conservar los pasos de la heladería y del extremo de Vilches.
  // Al otro lado de Beata Soledad la calle de las Mercedes es peatonal.
  const vilches=[[227.589,-702.994],[230.78,-704.33],[235.46,-705.317]]
  const soledad=[[242.477,-707.138],[246.11,-710.44],[248.903,-714.487]]
  const granados=[[323.217,-701.027],[325.105,-703.734],[327.278,-706.851]]
  const inicio=zona.vista('HaciaMercedes','El paso de Vilches hacia las Mercedes',
    vilches[0],soledad[2],-.149,[vilches[1]])
  const entrada=[322.425,-673.318],acosta=[324.65,-671.25]
  const puerta=zona.vista('PortonMercedes','El portón de Nuestra Señora de las Mercedes',
    [315.18,-678.244],salida,-.432,[acosta,entrada],
    {aliases:['Esperanza Macarena','Salida de la Macarena']})
  const chaflan=zona.vista('CelosiaAcosta','Celosía y tres cruces en Acosta',
    [324.468,-675.516],[328.45,-689.77],-.37,[acosta,entrada])
  const torre=zona.vista('TorreIldefonso','La torre de San Ildefonso desde Enrique Granados',
    [326.507,-712.162],arriba,-.446,granados.slice(1))
  const fin=zona.vista('SanIldefonso','Iglesia de San Ildefonso de Toledo',
    [310.748,-709.395],portal,-.269,[[314.538,-711.105],[312.79,-708.015]],
    {aliases:['Parroquia de San Ildefonso','San Ildefonso de la Plaza de Toros','Enrique Granados']})
  if(!inicio || !fin || !puerta || !chaflan || !torre)return
  const r=walkingPath(inicio.access)
  r.leg('Avenida de Vilches',...vilches.slice(1),[238.936,-709.363])
  r.leg('Beata Soledad Torres Acosta',...soledad,[259.168,-724.011])
  r.leg('Nuestra Señora de las Mercedes',[262,-724.5],[290.326,-700.425],puerta.access,[320.143,-675.093],entrada)
  r.leg('Calle Acosta',chaflan.access,[332.638,-684.304],[337.789,-690.457])
  r.leg('Enrique Granados',[332.868,-693.89],granados[0],[316.465,-705.333],[312.79,-708.015],fin.access)
  cruces.push(vilches,soledad,granados)
  ramales.push(['Campanario',...granados,torre.access])
  const cafe=city.vistasBarrio.get(barrio).get('CafeJijona')
  if(cafe?.streetWalk){
    const isla=cafe.streetWalk.points.at(-3)
    ramales.push(['Andén de Vilches',isla,[224.711,-704.716],[226.019,-705.116],inicio.access])
  }
  const casas=city.vistasBarrio.get(barrio).get('CasasVilches')
  if(casas){
    // Para regresar, salir por la otra punta de Acosta y pasar frente
    // a la calle Silencio. El giro del 20 evita la farola de Vilches.
    const vuelta=[[305.352,-655.053],[308.864,-658.819],[312.837,-663.114]]
    const esquina=[277.224,-625.228]
    zona.vista('AcostaSilencio','Acosta a la altura de la calle Silencio',esquina,[288.056,-609.648],-.087,
      [[279.67,-622.82]],{aliases:['Esquina de Silencio y Acosta']})
    ramales.push(['Calle Acosta',casas.access,[256.025,-637.527],[259.075,-628.003],[260.6,-623.242],
      [262.46,-620.477],[262.93,-617.622],[264.674,-613.45],[266.163,-613.541],[268.84,-615.731],
      esquina,[281.532,-628.874],[286.3,-634.535],[299.228,-648.458],...vuelta,[316.919,-667.511],[320.322,-671.175],entrada])
    cruces.push(vuelta)
  }
  return {r,inicio,fin}
}

function local(city,zona,{salida,portal,arriba},cruces,ramales){
  const paso=[[218.005,-653.967],[222.24,-653.659],[227.621,-653.269]]
  const entrada=[217.092,-648.57],vilches=[193.514,-647.44]
  const inicio=zona.vista('HaciaMercedes','Camino de San Ildefonso desde Vilches',
    [193.04,-652.957],entrada,-.114,[vilches])
  const puerta=zona.vista('PortonMercedes','Portón de la Macarena',
    [237.412,-663.004],salida,-.312,[[235.92,-649.269],[235.562,-660.603]],
    {aliases:['Nuestra Señora de las Mercedes','Esperanza Macarena']})
  const chaflan=zona.vista('CelosiaAcosta','La celosía en la esquina de la iglesia',
    [228.26,-665.277],[232.47,-666.157],-.288,[[223.095,-665.44]])
  const torre=zona.vista('TorreIldefonso','El campanario de San Ildefonso',
    [218.781,-664.219],arriba,-.502,[paso[1],paso[0],[217.641,-655.483]])
  const fin=zona.vista('SanIldefonso','Iglesia de San Ildefonso de Toledo',
    [229.703,-679.018],portal,-.347,[[224.137,-679.882]],
    {aliases:['Parroquia de San Ildefonso','Enrique Granados','San Ildefonso de la Plaza de Toros']})
  if(!inicio || !puerta || !chaflan || !torre || !fin)return
  const r=walkingPath(inicio.access)
  r.leg('Avenida de Vilches',entrada,...paso)
  r.leg('El portón de las Mercedes',[235.562,-660.603],puerta.access)
  r.leg('San Ildefonso',[230,-663.36],chaflan.access,fin.access)
  cruces.push(paso)
  ramales.push(['Campanario',paso[0],[217.641,-655.483],torre.access])
  const arcos=city.vistasBarrio.get(barrio).get('ArcosVilches')
  if(arcos)ramales.push(['Avenida de Vilches',arcos.access,inicio.access])
  return {r,inicio,fin}
}

export function paseoIldefonso(city,zona,cruces,ramales){
  const sitio=sanIldefonso(city)
  if(!sitio)return
  const plan=(city.survey?mercedes:local)(city,zona,sitio,cruces,ramales)
  if(!plan)return
  const {inicio,fin,r}=plan
  return inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoIldefonso',hour:11.46,
    from:'Vilches',to:'San Ildefonso',aliases:'Nuestra Señora de las Mercedes Esperanza Macarena Acosta Enrique Granados',
    hint:'Busca el portón de la Macarena. Sigue la celosía hasta las ventanas largas del campanario.'}
}
