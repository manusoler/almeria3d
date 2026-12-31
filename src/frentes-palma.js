import { casaAntigua, torre } from './casas-amalia.js'
import { azotea, balcones66, bajoBazar, locales85, casaBar, casaRoja, edificioHuerfanas, fachadaPalma,
  fincaRosa, galeriaBazar, mirador, porton72, rejas } from './casas-palma.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { antique, bazar, diligencia, fabiola, salvauto } from './locales-palma.js'
import { facadeLabel } from './portales.js'
import { piedra } from './miradores-rambla.js'

const granada='Calle Granada'
const recuerdo='Rótulo de la calle Granada'

export function* frentesPalma(city,locales){
  const finca=fincasCentro(city)
  function paño(x,z,i,w,dibuja){
    const b=finca(x,z)
    if(!b || b.frentesCentro?.[i])return
    const p=contorno(b)
    if(!p[i] || Math.abs(frente(p,i).w-w)>.072)return
    ;(b.frentesCentro??=[])[i]=dibuja
    return b
  }
  paño(224.865,-441.23,7,6.73,torre(false))
  const bar=paño(228.21,-446.145,8,5.73,casaBar)
  if(bar){
    bar.levels=2
    locales.bar=alta(city,bar,8,1.438,5.607,'cafe','La Diligencia','67',diligencia,granada)
    if(locales.bar)locales.bar.detalleDireccion=recuerdo
  }
  const casa=paño(230.78,-451.14,6,6.69,azotea)
  if(casa){
    casa.levels=1
    casa.height=4.372
  }
  const tiendas=paño(234.59,-464.605,3,15.59,bajoBazar)
  if(tiendas){
    tiendas.plinth=true
    const t=alta(city,tiendas,3,1.921,15.326,'store','Bazar Centro','73',bazar,granada)
    if(t){
      t.detalleDireccion=recuerdo
      locales.bazar=t
    }
    paño(234.9,-464.59,6,15.26,galeriaBazar)
  }
  const roja=paño(244.2,-467.75,1,3.87,casaRoja)
  if(roja){
    roja.levels=2
    locales.antique=alta(city,roja,1,.082,2.426,'store','Antique','75',antique,granada)
    if(locales.antique){
      locales.antique.nombres=['Anticuario','Antigüedades Antique','Antique Granada']
      locales.antique.detalleDireccion=recuerdo
    }
  }
  paño(247.625,-473.925,0,3.1,casaAntigua(1,0xda9b82,79))
  paño(250.435,-477.945,6,6.86,fachadaPalma)
  yield
  paño(258.38,-488.69,0,12.88,mirador)
  paño(261.27,-501.395,0,9.97,locales85)
  paño(262.35,-501.35,3,9.82,piedra)
  paño(293.575,-482.74,3,8.85,edificioHuerfanas)
  paño(304.555,-484.075,2,8.85,torre(true))
  const esquina=paño(283.135,-470.24,3,15.89,fincaRosa)
  if(esquina){
    const t=alta(city,esquina,3,.369,5.434,'store','Salvauto','',salvauto,granada)
    if(t){
      t.nombres=['Salvauto Motos','Motos Salvauto']
      t.detalleDireccion='Recuerdo de la esquina de Huérfanas'
      locales.motos=t
    }
  }
  // La puerta de la casa de una planta estaba en la medianera.
  // Conservar su ficha al centrarla entre las dos rejas de la calle.
  const baja=paño(272.76,-462.755,0,10.98,rejas)
  const portal=baja?.facades?.get(1)
  if(portal?.length===1 && portal[0].number==='72' && !baja.facades.has(0)){
    baja.levels=1
    baja.height=4.372
    const t=portal[0]
    t.anterior={nombre:facadeLabel(t),p:t.wall}
    t.modelo=porton72
    locales.rejas=t
    baja.facades.delete(1)
    baja.facades.set(0,[colocar(t,baja,0,4.588,6.397)])
  }
  yield
  paño(264.135,-448.425,1,9.22,torre(false))
  const balcones=paño(258.52,-439.4,4,13.83,balcones66)
  if(balcones)balcones.levels=3
  const patio=paño(251.355,-431.14,5,6.58,azotea)
  if(patio){
    patio.levels=1
    patio.height=4.031
  }
  const telas=paño(244.965,-424.535,0,14.81,torre(false))
  const t=telas?.facades?.get(0)?.find(f=>f.title==='Fabiola')
  if(t && !t.modelo){
    Object.assign(t,{modelo:fabiola,nombres:['Modas Fabiola','Fabiola María Guerrero']})
    locales.fabiola=t
  }
}
