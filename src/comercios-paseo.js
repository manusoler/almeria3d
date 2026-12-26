import { beths } from './beths.js'
import { alta, fincasCentro } from './locales-centro.js'
import { zapateria } from './zapaterias.js'

// Las fichas conservan el identificador original del plano y los nombres
// anteriores siguen siendo términos de búsqueda.
export function comerciosPaseo(city){
  const finca=fincasCentro(city)
  const zapatos=finca(107.04,396.87)?.facades?.get(0)?.find(t=>t.title==='Stradivarius')
  if(zapatos)Object.assign(zapatos,{title:'Benedetum',number:'73',modelo:zapateria,colorRotulo:0x553b3c,
    aliases:'Zapatería Benedetum · antiguo Stradivarius'})
  const cuarenta=finca(33.49,192.1)
  if(cuarenta && !cuarenta.facades?.has(5)){
    const t=alta(city,cuarenta,5,.163,8.756,'store','BETH·S','40',beths,'Paseo de Almería')
    if(t)t.aliases='Beths Hair cosmética'
  }
}
