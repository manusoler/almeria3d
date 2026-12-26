// En San Juan Bosco cambia la curvatura del cauce. Dos referencias
// locales permiten seguir el bordillo sin prolongar el eje del Obelisco.
export const juegosRambla=[538.526,-233.093,.301]
export const altoRambla=[554,-362,.052]
export const ejeJuegos=v=>.958-.001584*(v-10)**2
export const giroJuego=v=>Math.atan(.003168*(v-10))

const c=Math.cos(juegosRambla[2]),s=Math.sin(juegosRambla[2])
const ca=Math.cos(altoRambla[2]),sa=Math.sin(altoRambla[2])

// Con margen negativo se reserva también el espacio de las alineaciones
// exteriores. El positivo deja sin rebajar la unión del suelo con la acera.
export function andenNorte(x,z,margen=0){
  if(x<479 || x>585 || z< -454 || z> -127)return false
  if(z> -295){
    const dx=x-juegosRambla[0],dz=z-juegosRambla[1]
    const v=c*dz-s*dx
    if(v>=-41+margen && v<=86-margen && Math.abs(dx*c+dz*s-ejeJuegos(v))<=12.786-margen)return true
  }
  if(z> -278)return false
  const dx=x-altoRambla[0],dz=z-altoRambla[1],v=ca*dz-sa*dx,u=ca*dx+sa*dz
  if(v< -34+margen || v>75-margen)return false
  return u>=-12.14+Math.min(0,v*.112)+margen && u<=16.339-v*.058-margen
}
