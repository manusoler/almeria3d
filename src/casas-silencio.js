import { edificio } from './edificio-calle.js'
import { acosta, callejon } from './frentes-acosta.js'
import { portalesVilches } from './portales-vilches.js'
import { portal } from './toros-calles.js'

const cal=0xfcf7ec
// Las dos fachadas blancas sobresalen hasta la calzada. Dejar una
// línea de paso junto al 65 sin añadir un cruce en medio del callejón.
export function* casasSilencio(city,locales){
  const sur=portalesVilches(city,locales,'Calle Silencio')
  const {finca,puerta}=portalesVilches(city,locales,'Calle Acosta')
  edificio(finca(291.36,-599.855),6.425,0xe4c4a4,[0,1],callejon(63),[1,.476])
  sur.puerta(65,edificio(finca(282.33,-604.43),7.844,0xeee7d8,[3],callejon(65)),3,-.073)
  sur.puerta(67,edificio(finca(281.52,-607.85),3.657,cal,[2],callejon(67),[2,.476]),2,1.196)
  sur.puerta(69,edificio(finca(278.83,-610.485),6.346,0xe8dbc4,[0],callejon(69)),0,0)
  const zagal=edificio(finca(295.595,-606.475),6.53,0xe5c4a2,[2,3],callejon(3))
  portal(zagal,3,3,.866)
  yield
  const casa=(x,z,n,h,col,i,u,caras=[i],origen)=>{
    const b=edificio(finca(x,z),h,col,caras,acosta(n))
    if(b)b.levels=Math.max(1,Math.round((h-.482)/3.18))
    puerta(n,b,i,u,origen)
    return b
  }
  casa(288.465,-618.175,6,3.994,0xf2deb7,0,.862,[0,1])
  casa(292.285,-622.28,8,6.553,0xd4c19f,1,1.49)
  casa(296.11,-626.4,10,6.334,0xc05842,1,-1.32)
  casa(299.93,-630.505,12,6.137,0xb9583d,1,1.918)
  casa(303.75,-634.625,14,6.647,cal,1,-.968)
  // El portal del 16 figuraba junto al del 18 en la finca vecina.
  const bloque=casa(309.32,-645.625,18,9.755,0xae8066,1,-.032,[0,1])
  casa(307.585,-637.115,16,6.641,cal,0,-.535,[0],bloque)
  yield
  casa(322.625,-660.385,20,4.049,0xd99f4d,2,.415,[1,2])
  const pareada=casa(333.1,-666.625,24,3.748,0xe6d6c3,2,-.61)
  casa(330.715,-663.935,22,4.133,0xf0dfc7,1,-.553,[1],pareada)
  casa(339.255,-675.745,26,6.094,cal,1,1.656,[0,1])
}
