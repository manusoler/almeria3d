import { edificio } from './edificio-calle.js'
import { frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { portalesVilches } from './portales-vilches.js'
import { balcones, blanca, calvario, calvarioSur, crema, esquinaGris, esquinaTaller,
  garaje, puertaBaja, rejasSur, voladizo } from './portales-berruezo.js'
import { portal } from './toros-calles.js'

const calle='Calle Emilio Berruezo'
const cal=0xfcf7eb

export function* casasBerruezo(city,locales){
  const {finca,puerta}=portalesVilches(city,locales,calle)
  const tienda=edificio(finca(224.57,-624.245),10.272,cal,[0,3],esquinaTaller)
  puerta(27,tienda,3,-1.872)
  if(tienda){
    const taller=alta(city,tienda,0,.626,8.48,'store','Souza Motos','1',null,'Calle Arqueros')
    if(taller){
      taller.nombres=['Souza Motos Almería','Taller de motos de Arqueros']
      locales.taller=taller
    }
  }
  puerta(25,edificio(finca(218.195,-622.395),6.468,cal,[1],blanca),1,1.065)
  puerta(23,edificio(finca(213.34,-619.245),6.485,cal,[3],blanca),3,-2.085)
  const esquina=edificio(finca(206.975,-617.225),6.467,0xd1b793,[1,2],calvario)
  portal(esquina,26,1,-3.43)
  portal(esquina,24,1,0)
  const sur=edificio(finca(213.42,-608.05),6.671,0xbf8266,[1,2],calvarioSur)
  puerta(18,sur,1,5.356)
  yield
  const gris=edificio(finca(193.135,-611.805),6.377,0x93968d,[0,3],esquinaGris)
  const alto=edificio(finca(174.97,-608.925),15.303,0xeed6aa,[1,2],balcones)
  portal(alto,2,1,-3.16)
  // facadeOutline ya une las aristas colineales. El 17 queda con
  // cuatro lados y el 13 conserva el entrante del patio.
  const impar=([x,z],lados,indice,pintura,numero,mano,origen)=>{
    const b=finca(x,z)
    if(!b || b.outer.length!==lados || b.facades?.size)return
    const w=frente(b.outer,indice).w
    b.levels=1
    edificio(b,3.763,pintura,[indice],puertaBaja(numero,mano,0x524749,numero===17))
    puerta(numero,b,indice,w*.232*mano,origen)
  }
  impar([185.775,-613.265],4,3,cal,17,1,gris)
  impar([179.8,-611.275],6,4,0xb64c3c,13,1,alto)
  const baja=edificio(finca(182.65,-612.275),3.659,0xe3bc8c,[2],puertaBaja(15,1,0x483a35))
  if(baja)baja.levels=1
  puerta(15,baja,2,.758)
  yield
  puerta(16,edificio(finca(194.455,-599.875),9.974,0xc69067,[0,1],crema),1,-4.864)
  puerta(14,edificio(finca(185.25,-593.33),3.586,cal,[0],rejasSur),0,-1.147)
  puerta(12,edificio(finca(181.11,-591.93),6.243,0xe2cbae,[0],voladizo),0,.773)
  puerta(10,edificio(finca(177.715,-590.745),3.637,0xe2d2b7,[0],garaje),0,.079)
}
