import { cafeteria, instrumentos } from './comercios-norte-escaparates.js'
import { escaparates } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { pisosPaseo } from './galerias-paseo.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { afflelou } from './optica-almeria.js'

const orbera='Calle Rambla Obispo Orberá',calle='Calle Javier Sanz'

function alzado(datos){
  const {m,b,i,w,cota,y,nivel,filas,semilla,detalle}=datos
  if(!b.minHeight){
    paño(m,0,(y+nivel)*.5,0,w,nivel-y,0xbaac9b,M.marble)
    if(i===0){
      const base=cota(0)
      m.at(pose(0,base,0),()=>instrumentos(m,{title:'Casa de Música'},w-.128,nivel-base-.093,detalle))
    }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  }
  const ancho=w>11?3.441:2.518
  pisosPaseo(datos,0xe6dcc8,ancho,w>11?4:1)
}

// El local abre a Javier Sanz y da la vuelta por Orberá. La última
// planta se retranquea por los dos lados de la esquina.
function musica(city,b){
  const tienda=b?.facades?.get(0)?.[0]
  if(tienda?.title!=='Luis Gázquez' || b.facades.size!==1 || b.plinth || contorno(b).length!==6)return
  b.levels=5
  b.height=16.633
  b.frentesCentro=[alzado,,,,,alzado]
  const dintel=city.land.base(...contorno(b)[1])+3.142
  b.dintelesCentro=[dintel,,,,,dintel]
  Object.assign(tienda,{street:calle,number:'2',aliases:'Casa de Música Luis Gázquez',modelo:instrumentos})
  b.facades=new Map([[5,[colocar(tienda,b,5,8.216,frente(contorno(b),5).w-.072)]]])
  alta(city,b,5,5.602,8.037,'door','','2',undefined,calle)
  const t=pisosSobre(city,b,[[288.47,43.32],[280.79,37.88],[273.96,46.27],
    [276.5,47.73],[273.96,52.03],[274.43,56.13],[281.4,55.2]],1,3.073)
  t.frentesCentro=[alzado,,,,,,alzado]
  const q=pisosSobre(city,t,[[286.75,42.1],[280.79,37.88],[273.96,46.27],
    [276.5,47.73],[273.96,52.03],[274.15,53.77],[280.3,52.88]],1,3.073)
  q.frentesCentro=[alzado,,,,,,alzado]
}

export function orberaJavierSanz(city){
  const finca=fincasCentro(city)
  musica(city,finca(279.7,45.9))
  const b=finca(270.2,34.9),c=finca(307.7,63)
  const gafas=b?.facades?.get(0)?.[0]
  const [cafe,hogar]=b?.facades?.get(7)||[]
  if(gafas?.title==='Óptica Almería' && cafe?.title==='VeraCruz' && hogar?.title==='Todo para el Hogar'){
    Object.assign(gafas,{title:'Alain Afflelou',aliases:'Afflelou Orberá 34',modelo:afflelou,number:'30'})
    colocar(gafas,b,0,.048,frente(contorno(b),0).w-.088)
    colocar(cafe,b,7,.124,7.976)
    Object.assign(cafe,{number:'34',modelo:cafeteria})
    colocar(hogar,b,7,10.698,18.386)
    alta(city,b,7,8.113,10.504,'door','','34',undefined,orbera)
  }
  const [panaria,tramas]=c?.facades?.get(5)||[]
  if(panaria?.title==='Panaria' && tramas?.title==='tramas+'){
    Object.assign(panaria,{title:'Barista38',kind:'cafe',aliases:'Panaria Kyomu Coffee',number:'38',modelo:cafeteria})
    colocar(panaria,c,5,.164,10.397)
    colocar(tramas,c,5,13.166,23.941)
    Object.assign(tramas,{number:'38',colorRotulo:0x212324})
    alta(city,c,5,10.573,13.042,'door','','38',undefined,orbera)
  }
}
