import { aticosVillaespesa } from './balcones-villaespesa.js'
import { pisosSobre, replantear } from './fincas.js'
import { novenaArtes, portalesArtes } from './galerias-artes.js'
import { offset } from './math.js'
import { porticos, retiro, soportal } from './porticos-villaespesa.js'

// El ático ahora descansa sobre las viviendas. La cota del nuevo
// zócalo sólo sirve para el volumen que empieza justo encima de él.
export function sobreViviendas(city,b,atico){
  const diferencia=city.land.base(b.cx,b.cz)-city.land.base(atico.cx,atico.cz)
  delete atico.datum
  atico.minHeight+=diferencia
  atico.height+=diferencia
  atico.modelo=aticosVillaespesa
}

export function lonja(city,b,bajos,artes){
  replantear(city,b,bajos)
  // El recorte automático dejaba un falso túnel sobre la calzada
  // y otro a lo largo de la plaza. Los bajos ya no llegan al carril.
  delete b.passages
  delete b.clearance
  b.height=4.039
  b.levels=1
  b.frentesCentro=bajos.map(()=>soportal)
  porticos(city,b,artes)
}

// Los tres portales del lado de Artés comparten la misma fila de arcos.
// Las plantas dejan pasar la luz por tres patios. La galería del portal
// central sube un piso más antes de retirarse hacia la caja de escalera.
export function torresArtes(city,b,aticos,p,giro){
  const q=(u,v)=>offset(p(4.956,-34.662),u,-v,giro+.01261)
  const huella=(l,v,r,d)=>[q(l,v),q(r,v),q(r,d),q(l,d)]
  const {height,levels}=b,a=retiro,w=52.321,d=18.947
  lonja(city,b,huella(a,a,w-a,d-a),2)
  const pisos=pisosSobre(city,b,huella(0,0,w,d),levels-1,height-b.height)
  pisos.modelo=portalesArtes
  pisos.holes=[[5.531,10.103],[14.163,21.375],[30.296,38.52]].map(([l,r])=>huella(l,7.503,r,11.132).reverse())
  const novena=pisosSobre(city,pisos,huella(2.329,2.661,w-2.438,d-3.661),1,3.103)
  novena.modelo=aticosVillaespesa
  novena.holes=pisos.holes
  const balcon=pisosSobre(city,pisos,huella(w/3,0,2*w/3,2.661),1,3.103)
  balcon.modelo=novenaArtes
  for(const t of aticos){
    t.minHeight+=3.103
    t.levels=1
    sobreViviendas(city,b,t)
  }
}
