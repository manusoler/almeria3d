import { contorno } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'

export function localesDoce(city,finca,modelos){
  const casa=finca(110.11,81.85),piso=finca(119.33,85.49),enfrente=finca(149.97,93.69)
  const fila=casa?.facades?.get(7)
  if(!fila || !piso || contorno(piso).length!==14 || !enfrente || enfrente.facades?.has(5))return
  const [deco,lola,koko,portal]=fila
  if(deco?.title!=='TiBoRa' || lola?.title!=='Lola Casademunt' || koko?.title!=='Koko a nails' ||
    portal?.kind!=='door' || portal.number!=='12')return
  casa.facades.set(7,fila.slice(1))
  Object.assign(deco,{title:'Tíbora',number:'15',modelo:modelos.deco})
  ;(enfrente.facades??=new Map()).set(5,[colocar(deco,enfrente,5,.176,6.852)])
  colocar(lola,casa,7,5.825,9.483)
  colocar(koko,casa,7,9.558,11.842)
  for(const t of [lola,koko])Object.assign(t,{modelo:modelos.boutique,number:'12'})
  portal.modelo=modelos.portal
  alta(city,casa,7,.055,5.753,'fashion','Coosy','12',modelos.coosy)
  alta(city,casa,7,11.916,15.591,'decor','Quality Hogar','12',modelos.hogar)
  alta(city,casa,7,18.614,22.991,'fashion','Rool Polo Club','12',modelos.polo)
  ;(casa.frentesCentro??=[])[7]=modelos.bajos
  ;(piso.frentesCentro??=[])[12]=modelos.pisos
  const agencia=finca(120.3,106.91)
  if(agencia?.facades?.get(6)?.length===1)alta(city,agencia,6,13.029,19.419,'office','Halcón Viajes','16',modelos.viajes)
}
