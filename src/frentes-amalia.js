import { casaAntigua, electrica, flor, luces, rosa, torre } from './casas-amalia.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { aranda, cocinas, herbolario, modesto } from './tiendas-granada.js'

const granada='Calle Granada'
const cal=0xfff0d7,granate=0x9c5e53,arena=0xefdabb

// Dos edificios conservan una planta superior independiente.
// Mantener las cotas comunes y no duplicar los bajos.
export function* frentesAmalia(city,locales){
  const finca=fincasCentro(city)
  function paño(x,z,i,w,dibuja){
    // El bajo rosa está marcado como comercial en el plano. Se
    // conserva el resto de su perímetro, incluidos los otros accesos.
    const b=finca(x,z) || (dibuja===rosa && city.blocks.cell(x,z).find(t=>t.comercio &&
      !t.modelo && !t.modelled && !t.passages && !t.facades?.has(i) && Math.hypot(t.cx-x,t.cz-z)<.1))
    if(!b || typeof b.frentesCentro?.[i]==='function')return
    const p=contorno(b)
    if(!p[i] || Math.abs(frente(p,i).w-w)>.095)return
    ;(b.frentesCentro??=[])[i]=dibuja
    return b
  }
  paño(169.935,-372.415,4,8.24,torre(false))
  const valencia=paño(179.175,-383.31,0,21.72,flor)
  if(valencia)paño(181.21,-383.34,5,21.6,flor)
  const cocina=paño(189.805,-395.095,0,9.33,torre(true))
  const tienda=valencia?.facades?.get(0)
  if(cocina && !cocina.facades?.has(0) && tienda?.length===1 && tienda[0].title==='Tr3ss Dis3ño'){
    // En el extracto la ficha del 49 quedaba en la casa anterior.
    // Conservar su índice y el punto que buscaban las partidas antiguas.
    const t=tienda[0]
    t.anterior={nombre:t.title,p:t.wall}
    valencia.facades.delete(0)
    ;(cocina.facades??=new Map()).set(0,[colocar(t,cocina,0,.393,8.98)])
    Object.assign(t,{number:'49',modelo:cocinas,nombres:['Tress Diseño','Cocinas de Granada 49']})
    locales.tress=t
  }
  yield
  if(paño(197.85,-402.225,0,11.58,rosa))paño(199.07,-402.28,3,11.42,rosa)
  paño(200.935,-408.98,0,3.84,casaAntigua(1,0xc58268,55))
  paño(204.3,-412.335,0,5.27,casaAntigua(2,cal,57))
  const bici=paño(208.455,-417.335,0,8.59,casaAntigua(2,0xbc9981,59))
  if(bici){
    const t=alta(city,bici,0,.337,4.099,'store','Modesto','59',modesto,granada)
    if(t){
      t.nombres=['Ciclos López Mateos','Bicicletas López Mateos','Modesto Granada']
      t.detalleDireccion='Rótulo de la calle Granada'
      locales.bici=t
    }
  }
  const farmacia=paño(215.315,-422.205,0,10.86,torre(false))
  if(farmacia)locales.herbolario=alta(city,farmacia,0,.157,8.57,'store','Farmaherbo','61',herbolario,granada)
  yield
  paño(193.765,-357.81,3,9.31,casaAntigua(3,0xe3bd84,40))
  const bombillas=paño(198.885,-363.21,5,6.21,electrica)
  const lamparas=paño(202.145,-367.405,2,6.23,luces)
  const t=bombillas?.facades?.get(5)?.[0]
  if(t?.title==='Electricidad Aranda' && lamparas && !t.modelo){
    // La franja burdeos llega al primer escaparate. El número de
    // atención al público está en la puerta de la casa contigua.
    t.anterior={nombre:t.title,p:t.wall}
    colocar(t,bombillas,5,.164,6.035)
    Object.assign(t,{number:'44',modelo:aranda,nombres:['Aranda Iluminación','Electricidad Aranda 42']})
    locales.aranda=t
  }
  paño(212.395,-378.205,4,12.74,casaAntigua(4,0xe8c898,48))
  paño(225.455,-395.265,0,10.25,casaAntigua(3,granate,52))
  paño(227.415,-403.275,3,6.07,casaAntigua(2,0xb1967e,54))
  paño(231.3,-409.005,3,6.32,casaAntigua(2,0xdaaa43,56,cal))
  paño(234.25,-412.915,1,4.37,casaAntigua(1,arena,58))
}
