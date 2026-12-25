import { M } from './mesh.js'
import { offset, TAU } from './math.js'
import { libre } from './levante-arquitectura.js'
import { arboles, cartel, flores, isla, plaza, senda, solado, visita } from './plazas.js'
import { connectStreet } from './paseos.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { adosadosBernardino } from './barrios-norte-adosados.js'
import { redBernardino, trenBernardino } from './barrios-norte-tren.js'

const calle=[1744.3,-2297.4,.645776],aproximada=[1788,-2251,-.11]
const verde=0x256450,metal=0x314849
const pasaje=[[-27.112,-45.679],[-23.208,-33.371],[-18.884,-24.937],[-11.587,-18.427],[-9.724,-10.416]]

// Los parterres tienen forma de hoja, con la punta en los cruces
// de caminos. Se conservan las entradas centrales entre las casas.
function hoja(site,x,z,largo,ancho,a,c=0x739948){
  const pts=[]
  for(let i=0;i<24;i++){
    const t=i*TAU/24
    const anchoLocal=ancho*(.5+.179*Math.cos(t))
    pts.push(offset([x,z],.5*largo*Math.cos(t),anchoLocal*Math.sin(t),a))
  }
  isla(site,pts,c,.017)
}

function estancia({m,at,prop,tree},bancos,papeleras){
  for(const [x,z,a] of bancos)tree(x,z,'bench',.947,a)
  for(const [x,z] of papeleras){
    at(x,z,0,()=>{
      m.post(0,-.183,0,.541,.067,metal,M.metal,7)
      m.post(0,.239,0,.654,.222,verde,M.metal,10,.281)
      m.post(0,.86,0,.064,.305,metal,M.metal,10)
      m.post(0,.923,0,.019,.24,0x20271e,M.rubber,10)
      m.post(0,.722,0,.037,.281,0xddcfa0,M.plaster,10)
    })
    prop(x,z,.274,.926)
  }
}

function norte(site){
  const {city}=site
  const fondo=27.884
  const borde=city.survey?[[-44.96,-10.416],[-8.37,-10.416],[-8.37,-fondo],[11.301,-fondo],
    [11.301,-10.416],[44.96,-10.416],[44.96,10.416],[11.301,10.416],
    [11.301,fondo],[-8.37,fondo],[-8.37,10.416],[-44.96,10.416]]:
    [[-44.96,-10.416],[44.96,-10.416],[44.96,10.416],[-44.96,10.416]]
  solado(site,borde,0xd7c9b3,M.paving,-.052)
  for(const s of [-1,1]){
    ribbon(site,[[-44.96,s*9.926],[-8.129,s*9.926]],.232,0xa47656,M.tile,-.036)
    ribbon(site,[[11.06,s*9.926],[44.96,s*9.926]],.232,0xa47656,M.tile,-.036)
  }
  for(const params of [[-36.377,-4.653,14.734,8.34,-.143],[-37.766,5.641,12.611,6.342,.364],
    [-3.964,-3.284,9.253,3.682,.862],[-3.799,5.387,8.728,3.324,-.791],
    [8.072,-3.578,8.393,3.937,-.963],[14.481,5.132,14.361,6.811,.083],
    [16.211,-7.422,12.937,3.493,.229],[32.21,-7.885,14.441,3.263,-.094],
    [40.557,2.079,12.496,5.275,1.386],[29.282,7.416,14.982,3.427,-.189]])hoja(site,...params)
  arboles(site,[[-40.153,-4.831,7.86],[-34.397,-3.431,8.348],[-38.431,4.729,7.038,'jacaranda'],
    [-3.441,-2.496,5.881,'estrecha'],[14.766,4.716,9.24],[19.073,5.897,8.318],
    [16.937,-7.051,7.361,'palm'],[33.613,-7.859,8.533],[40.937,4.918,8.122,'jacaranda'],
    [40.262,-1.633,7.568],[27.316,7.145,8.417,'estrecha']])
  flores(site,[-5.136,6.583],[-2.473,4.531])
  flores(site,[6.436,-1.746],[9.695,-5.084],0xd97737)
  if(city.survey){
    for(const s of [-1,1]){
      hoja(site,-4.762,s*18.537,13.19,5.614,1.505)
      hoja(site,7.398,s*18.356,12.899,5.665,1.516)
      arboles(site,[[-4.832,s*17.784,8.649],[7.714,s*21.028,7.188,'palm']])
    }
  }else{
    // En el plano local el paso tiene 2,42 m entre fachadas.
    senda(site,pasaje,1.759,0xe3c7a6,M.paving,-.028,0xa47656)
    cartel(site,-20.004,-30.824,2.833,'PARQUE','BERNARDINO DELGADO',verde)
    arboles(site,[[-15.04,-27.48,7.923,'palm'],[-20.169,-21.219,8.312],[-8.441,-20.439,6.949]])
    for(const z of [-17.316,-12.49])site.tree(-14.67,z,'bench',.947,Math.PI/2)
  }
  cartel(site,-10.279,8.64,-.317,'BERNARDINO DELGADO','TORRECÁRDENAS',verde)
  estancia(site,[[-29.279,-5.483,2.151],[-26.783,7.418,-.218],[-15.307,7.694,.284],
    [-11.758,-6.123,-2.501],[23.072,-7.269,Math.PI],[20.391,2.176,1.29],
    [34.14,5.816,-.338],[37.082,-5.564,-2.427]],
    [[-30.536,-6.411],[-13.627,8.175],[21.228,-7.368],[35.869,5.201]])
}

function sur(site){
  const borde=[[-33.019,-9.41],[-8.05,-9.41],[-8.05,-26.194],[11.138,-26.194],
    [11.138,-9.41],[33.019,-9.41],[33.019,9.409],[-33.019,9.409]]
  solado(site,borde,0xe1cbae,M.paving,-.052)
  for(const params of [[-27.647,-4.265,8.441,6.497,-.467],[-17.422,-2.734,11.488,6.819,.911],
    [-21.22,5.553,11.146,4.613,-.089],[-7.717,5.246,10.553,5.566,.527],
    [-4.797,-6.34,11.365,6.432,1.494],[-5.719,-17.98,9.427,3.951,1.424],
    [7.871,-16.73,13.518,5.564,1.531],[10.222,-2.961,11.652,5.688,-.456],
    [27.007,-4.319,9.996,7.221,.276],[22.371,5.796,17.146,4.763,-.19]])hoja(site,...params)
  arboles(site,[[-27.524,-4.584,8.492],[-18.711,-3.394,7.075,'palm'],[-20.22,5.336,7.716],
    [-9.281,4.318,10.173],[-4.451,-8.359,8.813,'jacaranda'],[-5.454,-17.48,7.818],
    [7.752,-14.971,7.369],[8.733,-1.936,5.832,'estrecha'],[26.304,-4.932,7.821],
    [20.17,6.454,8.33,'jacaranda'],[26.151,4.588,8.143]])
  flores(site,[11.107,-3.149],[14.655,-5.227],0xe9aa44)
  flores(site,[-9.076,4.982],[-4.318,7.337],0xe04857)
  flores(site,[-17.426,-1.948],[-14.755,.733],0xde6d3b)
  estancia(site,[[-22.846,1.389,0],[-8.491,1.207,0],[-.594,-6.421,Math.PI/2],
    [17.343,3.497,-.16],[24.667,-.042,Math.PI]],[[16.024,3.941],[-1.005,-8.127],[-24.066,.258]])
}

export function* parqueBernardino(world){
  const {city}=world,centro=city.survey?calle:aproximada
  const solar=(u,v)=>[...offset(centro,u,v,centro[2]),centro[2]]
  const real=solar(0,-35.6),local=solar(.22,-16),origen=city.survey?real:local
  if(!libre(city,origen[0],origen[1],90.481,21.492,origen[2]))return
  yield* adosadosBernardino(city,centro)
  const sitio=plaza(world,{real,local},norte,city.survey?48.55:55.746,263)
  yield
  plaza(world,{real,local},trenBernardino,33.783,188)
  yield
  plaza(world,{real,local},redBernardino,39.364,178)
  const vista={key:'Bernardino',description:'Parque de Bernardino Delgado · Tren de madera',
    access:sitio.p(-12.417,-2.533),face:sitio.p(-21.941,-4.722),pitch:.029,hour:14.32,
    aliases:'Torrecárdenas juegos infantiles'}
  if(city.survey)vista.carAccess=[1782.067,-2359.025]
  else{
    connectStreet(city,vista,...pasaje.map(q=>sitio.p(...q)),sitio.p(-9.161,-4.118))
    // Apartar el coche de la boca del pasaje también al volver a pie.
    vista.streetGate=vista.streetWalk?.points[0]
    if(vista.streetGate)vista.carAccess=offset(vista.streetGate,-5.317,0,-.4186)
  }
  vistaBarrio(city,'Torrecárdenas',vista)
  yield
  if(!city.survey)return
  const jardin=solar(0,34.575)
  if(!libre(city,jardin[0],jardin[1],66.55,19.448,jardin[2]))return
  const patio=plaza(world,{real:jardin},sur,36.937,259)
  visita(patio,'Torrecárdenas','JardinDelgado','Bernardino Delgado · Jardín sur',
    [6.616,3.319],[-5.931,-5.614],-.052,13.859,'Torrecárdenas jardín',offset(calle,2.641,0,calle[2]))
  yield
}
