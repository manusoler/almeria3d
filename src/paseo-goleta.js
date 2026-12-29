import { offset } from './math.js'
import { parqueGoleta } from './plazas-plan.js'
import { walkingPath } from './paseos.js'
import { patiosGoleta } from './patios-goleta.js'
import { bloquesGoleta } from './bloques-goleta.js'

// Las dos calzadas de Acebo se cruzan por separado. Desde la calle
// Árbol de la Seda el giro sigue la acera norte de Galán de Noche.
function goleta(){
  const norte=[[2559.513,169.544],[2558.31,174.48],[2557.107,179.416]]
  const sur=[[2553.743,206.251],[2552.53,211.23],[2550.553,219.343]]
  const seda=[[2628.67,334.659],[2639.01,337.209],[2649.351,339.76]]
  const galan=[[2692.3,356.3],[2690.495,364.253],[2688.561,371.587]]
  const parque=[[2716.857,523.738],[2724.078,525.489],[2731.299,527.24]]
  const amor=[[2748.854,390.428],[2756.077,392.169],[2763.3,393.909]]
  return {
    salida:[2545.27,139.515],inicio:[2559.4,158.6],desde:[norte[1],norte[0]],
    cruce:[...norte,[2557.495,187.734],[2555.06,201.119],...sur],
    acebo:[2587.395,228.659],giro:[[2634.526,240.143],[2651.245,241.93]],
    paseo:[2635.406,304.628],bloque:[2658.617,309.91],
    esquinaSeda:[[2653.308,348.052]],
    patio:[2696.516,373.183],portal:[2701.424,352.59],esquina:[2743.425,384.861],
    arbol:[...amor,[2751.315,444.153]],balcones:[2740.66,490.365],fachada:[2760,460.313],
    acceso:[[2729.829,532.891]],calle:parque.slice(1),
    sur,seda,galan,cruces:[norte,sur,seda,galan,amor,parque]
  }
}

// En el plano local hay un pasaje entre las casas de Acebo y se
// cruza también el Camino de la Goleta antes de entrar al parque.
function local(){
  const sur=[[2560.15,179.748],[2558.03,187.835],[2555.542,197.324]]
  const seda=[[2635.685,337.336],[2645.79,338],[2655.895,338.664]]
  const galan=[[2657.332,344.869],[2656.81,351.005],[2656.274,357.308]]
  const amor=[[2731.793,366.449],[2738.561,366.787],[2745.213,367.12]]
  const camino=[[2748.397,472.426],[2747,480.44],[2745.521,488.924]]
  const parque=[[2720.306,594.655],[2726.597,595],[2732.87,595.34]]
  const pasaje=[2561.42,175.79]
  return {
    salida:[2558.719,142.656],inicio:[2566,157],desde:[sur[1],sur[0],pasaje],
    cruce:[pasaje,...sur],acebo:[2578.643,203.356],giro:[[2632.813,217.558],[2643.189,221.577]],
    paseo:[2640.614,262.228],bloque:[2663.54,276.315],
    esquinaSeda:[],patio:[2696.827,360.76],portal:[2689.03,340.617],esquina:[2729.708,363.558],
    arbol:[...amor,[2743.105,409.269]],balcones:[2740.907,453.214],fachada:[2751,418],
    acceso:[[2740.153,470.314],...camino,[2739.349,489],[2738.13,508.265],[2736,512],[2731.86,587.215]],
    calle:parque.slice(1),
    sur,seda,galan,cruces:[sur,seda,galan,amor,camino,parque]
  }
}

function parque(city,zona,real,fin,cupula,calle){
  const origen=real?parqueGoleta.real:parqueGoleta.local
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const entrada=p(real?-52.234:-39.367,-5.292)
  const juegos=p(-33.952,-1.341)
  const camino=[entrada,juegos,p(-19.623,3.701)]
  const derecha=[p(1.127,5.978),p(17.886,.121)]
  zona.llegar(fin,[...calle,...camino])
  zona.llegar(cupula,[...calle,...camino,fin.access,...derecha])
  const enlaces=[['La cúpula',fin.access,...derecha,cupula.access]]
  const seat=city.swings?.find(v=>v.swingPark==='La Goleta')
  if(seat){
    const access=offset([seat.x,seat.z],0,-1.152,seat.yaw)
    enlaces.push(['Columpios de La Goleta',juegos,p(-33.5,-8.311),p(-33.5,-17.84),p(-31.332,-17.73),access])
  }
  return {camino,enlaces}
}

export function* paseoGoleta(world,zona,fondo){
  const {city}=world,real=!!city.survey
  const vistas=city.vistasBarrio.get('La Goleta')
  const fin=vistas?.get('Ballena'),cupula=vistas?.get('Cupula')
  if(!fin || !cupula)return
  yield* bloquesGoleta(city)
  yield* patiosGoleta(world)
  const t=real?goleta():local()
  const inicio=zona.vista('AceboGoleta','Del estadio a la calle Acebo',t.inicio,
    real?[2520.605,184.146]:[2561.42,175.79],-.048,t.desde)
  if(!inicio)return
  zona.vista('CalleAcebo','La esquina de Acebo',t.acebo,real?[2570.328,227.441]:[2598,219],-.235,t.sur.slice(1))
  zona.vista('ArbolSeda','El paseo de Árbol de la Seda',t.paseo,t.bloque,-.292,[t.seda[1],t.seda[0]])
  const portal=real?t.galan[0]:[2669.532,344.46]
  zona.vista('GalanNoche','Los patios de Galán de Noche',portal,t.portal,real?-.092:-.173,
    real?[t.galan[1]]:[t.galan[1],t.galan[0]])
  zona.vista('ArbolAmor','Los balcones de Árbol del Amor',t.balcones,t.fachada,-.21,t.arbol.slice(1))
  const {camino,enlaces}=parque(city,zona,real,fin,cupula,t.calle)
  if(!real)enlaces.push(['Portal de Galán de Noche',t.galan[0],portal])
  enlaces.push(['Fondo Sur',fondo.access,t.salida,inicio.access])
  const r=walkingPath(inicio.access)
  r.leg('Calle Acebo',...t.cruce,t.acebo,...t.giro)
  r.leg('Árbol de la Seda',t.paseo,...t.seda)
  r.leg('Galán de Noche',...t.esquinaSeda,...t.galan,t.patio,t.esquina)
  r.leg('Árbol del Amor',...t.arbol,t.balcones,...t.acceso)
  r.leg('Parque de La Goleta',...camino,fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoGoleta',hour:15.118,
    from:'Fondo Sur y calle Acebo',to:'La ballena de La Goleta',
    aliases:'Árbol de la Seda Galán de Noche Árbol del Amor parque infantil columpios',
    hint:'Cruza Acebo y sigue los bloques de ladrillo. Gira por Galán de Noche y baja por Árbol del Amor hasta la ballena.'}
  return {ruta,cruces:t.cruces,enlaces}
}
