import { beths } from './beths.js'
import { joyeria } from './casa-pedro-plaza.js'
import { entradaModa } from './escaparate-moda.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { zapateria } from './zapaterias.js'

// Las fichas conservan el identificador original del plano y los nombres
// anteriores siguen siendo términos de búsqueda.
export function comerciosPaseo(city){
  const finca=fincasCentro(city)
  const suizos=finca(-16.06,-98.54)?.facades?.get(28)?.find(t=>t.title==='Plaza Suizos')
  if(suizos)Object.assign(suizos,{number:'4',modelo:zapateria,colorRotulo:0x353330,aliases:'Calzados Plaza Suizos'})
  const zapatos=finca(107.04,396.87)?.facades?.get(0)?.find(t=>t.title==='Stradivarius')
  if(zapatos)Object.assign(zapatos,{title:'Benedetum',number:'73',modelo:zapateria,colorRotulo:0x553b3c,
    aliases:'Zapatería Benedetum · antiguo Stradivarius'})
  const b=finca(13.61,17.3),lista=b?.facades?.get(0)
  if(lista?.length===1 && lista[0].title==='Springfiel woman'){
    const portal=colocar(lista[0],b,0,6.928,9.461)
    Object.assign(portal,{kind:'door',title:'',number:'20',aliases:'Antiguo Springfield'})
  }
  const leon=finca(11.65,29.73)?.facades?.get(0)?.find(t=>t.title==='Joyería Leon')
  if(leon)Object.assign(leon,{title:'Joyería León',number:'20',
    modelo:(m,t,w,h,detalle)=>joyeria(m,w,h,detalle,0,t.title)})
  const druni=finca(9.28,44.36)?.facades?.get(0)?.find(t=>t.title==='Druni')
  if(druni)Object.assign(druni,{kind:'store',number:'22',modelo:entradaModa,aliases:'Perfumería'})
  const banco=finca(17.78,50.45)?.facades?.get(2)?.find(t=>t.title==='CajaSur')
  if(banco)banco.aliases='Kutxabank'
  const cuarenta=finca(33.49,192.1)
  if(cuarenta && !cuarenta.facades?.has(5)){
    const t=alta(city,cuarenta,5,.163,8.756,'store','BETH·S','40',beths,'Paseo de Almería')
    if(t)t.aliases='Beths Hair cosmética'
  }
}
