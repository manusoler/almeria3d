import { muebles } from './comercios-norte-escaparates.js'
import { orbera } from './ejes-centro.js'
import { escaparates } from './escaparates-centro.js'
import { pisosSobre, replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { cristalera } from './ventanas.js'
import { zapateria } from './zapaterias.js'

const calle='Calle Rambla Obispo Orberá'

// Al otro lado de San Leonardo los portales 24, 26, 28 y 30 se alinean
// a unos 10,4 m del eje. El contorno de los bajos del extracto invade
// la acera, estrechándola hasta la farola de la esquina de Navarro.
function planta(city,b,points,height){
  replantear(city,b,points)
  b.height=height
  b.levels=1
  b.frentesCentro=[]
}

function bajos({m,w,nivel,y,filas,cota,semilla,detalle}){
  paño(m,0,(nivel+y)*.5,0,w,nivel-y,0xe6d7bf,M.marble)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel-.091,.142,w,.216,.481,0xa7a29b,M.marble)
}

function portal25(m,t,w,h,detalle){
  const granito=0x5a5552,cal=0xefe9dc
  paño(m,0,h/2-.224,.037,w,h+.458,granito,M.marble)
  cristalera(m,-.079,.077,w-.727,h-.824,0x9d8b63,0x42545a,detalle)
  letters(m,'25',[-.079,h-.407,.109],[1,0],.658,.486,cal)
  if(detalle){
    m.box(w*.421,1.311,.123,.229,.477,.136,0x848786,M.chrome)
    for(let i=0;i<5;i++)paño(m,w*.421,1.407-.053*i,.197,.133,.026,granito)
    m.box(-.079,h-.712,.153,w-.465,.067,.202,cal,M.lamp)
  }
  return true
}

// Cada cuerpo toma la cota de su soporte. El bloque entre medianeras
// del 28 y los dos frentes del 30 tienen dos y tres retranqueos.
function cuerpo(city,b,n,perfil,...frentes){
  const points=perfil.map(([u,v])=>orbera(u,v))
  const piso=pisosSobre(city,b,points,n,n*3.104,'apartments')
  piso.frentesCentro=frentes
  return piso
}

function pares(city,b,blanes){
  const p=contorno(b)
  planta(city,b,[...p.slice(0,7),orbera(259.17,18.792),orbera(259.17,10.43),orbera(211.927,10.43)],4.398)
  b.frentesCentro[8]=bajos
  colocar(blanes,b,8,26.723,39.819)
  blanes.number='26'
  for(const [numero,centro] of [['24',41.17],['26',25.29],['28',7.553]])
    alta(city,b,8,centro-1.071,centro+1.071,'door','',numero,undefined,calle)

  const oeste=cuerpo(city,b,4,[[226.682,10.626],[213.784,10.626],[213.784,16.474],
    [216.316,16.474],[216.316,19.045],[225.49,23.41],[226.682,23.41]],'galerias')
  cuerpo(city,oeste,2,[[226.682,11.776],[213.82,11.776],[213.82,16.315],
    [216.361,16.315],[216.361,18.996],[225.295,22.079],[226.682,22.079]],'galerias')

  const centro=cuerpo(city,b,5,[[246.17,11.486],[226.682,11.486],[226.682,23.41],[246.17,23.349]],'ladrillo')
  cuerpo(city,centro,1,[[238.38,14.424],[233.34,14.424],[233.34,20.315],[238.38,20.315]],'ladrillo')

  const este=cuerpo(city,b,7,[[259.17,10.707],[246.17,10.707],[246.17,23.349],
    [248.48,25.13],[251.36,22.634],[252.34,23.631],[258.479,18.842],[259.17,18.792]],'bandas')
  const alto=cuerpo(city,este,2,[[259.17,12.112],[246.17,12.112],[246.17,23.313],
    [251.34,22.484],[258.445,18.764],[259.17,18.724]],'bandas')
  cuerpo(city,alto,1,[[257.193,13.574],[247.514,13.574],[247.514,20.412],[257.193,18.453]],'bandas')
}

function esquina(city,b){
  const [a,c]=contorno(b)
  planta(city,b,[a,c,orbera(285.436,15.691),orbera(283.247,10.43),orbera(259.17,10.43),
    orbera(259.17,18.792),orbera(259.125,20.437),orbera(263.527,20.417)],4.257)
  // Conservar las fichas de los comercios y el portal de Navarro.
  for(const i of [1,2,3]){
    const w=frente(b.points,i).w
    for(const t of b.facades.get(i))colocar(t,b,i,t.l,Math.min(w-.086,t.r))
    b.frentesCentro[i]=bajos
  }
  const [milord,puerta]=b.facades.get(1),algo=b.facades.get(2)[0]
  if(milord.title==='Milord' && puerta.number==='25' && algo.title==='ALGO'){
    milord.number='25'
    puerta.modelo=portal25
    Object.assign(algo,{number:'25',aliases:'ALGO Interiorismo',modelo:muebles})
    const calzado=alta(city,b,1,milord.r+.081,puerta.l-.09,'fashion','Lovely Shoes','25',zapateria,puerta.street)
    if(calzado)calzado.colorRotulo=0x763847
  }
  const eva=b.facades.get(3)[1]
  colocar(eva,b,3,6.724,13.159)
  Object.assign(eva,{number:'30',modelo:zapateria,colorRotulo:0x633235})
  alta(city,b,3,13.378,15.703,'door','','30',undefined,calle)

  const bloque=cuerpo(city,b,8,[[283.355,11.124],[259.17,11.124],[259.17,20.203],
    [263.23,20.203],[266.14,19.414],[272.847,26.876],[285.281,15.536]],'ladrillo')
  bloque.frentesCentro[5]='galerias'
  bloque.frentesCentro[6]='ladrillo'
  const alto=cuerpo(city,bloque,1,[[283.685,12.198],[259.17,12.198],[259.17,20.064],
    [263.144,20.064],[266.263,19.275],[272.31,25.978],[284.872,15.146]],'ladrillo')
  alto.frentesCentro[5]='galerias'
  alto.frentesCentro[6]='ladrillo'
  cuerpo(city,alto,1,[[278.567,13.826],[259.172,13.646],[259.172,19.923],
    [263.131,19.923],[271.662,16.873],[275.162,21.072],[279.753,16.796],[278.567,15.542]],'ladrillo')
}

export function orberaNavarro(city){
  const finca=fincasCentro(city)
  const b=finca(218.87,-13.36),c=finca(249.03,8.42)
  if(!b || !c || b.minHeight || c.minHeight || b.plinth || c.plinth ||
    contorno(b).length!==10 || contorno(c).length!==8 || b.facades?.size!==1 || c.facades?.size!==3)return
  const blanes=b.facades.get(8)?.[0]
  if(blanes?.title!=='Deportes Blanes' || b.facades.get(8).length!==1 ||
    c.facades.get(1)?.length!==2 || c.facades.get(2)?.length!==1 ||
    c.facades.get(3)?.length!==2 || c.facades.get(3)[1].title!=='Calzados EVA')return
  pares(city,b,blanes)
  esquina(city,c)
}
