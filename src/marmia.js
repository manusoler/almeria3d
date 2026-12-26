import { aceraMarmia } from './acera-marmia.js'
import { almerimovil, bajo99, puerta59, vuelta99 } from './almerimovil.js'
import { aticoMarmia, galeriaMarmia, ladrilloMarmia } from './alzados-marmia.js'
import { antolin, bajoMarmia, berenguel, cancela, ondaCero, puerta101 } from './bajos-marmia.js'
import { balconRedondo, pisos99 } from './balcon-munoz.js'
import { bajo57, galeria57, puerta57 } from './casa-munoz.js'
import { altoRambla } from './ejes-rambla.js'
import { replantear } from './fincas.js'
import { contorno } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { along, offset } from './math.js'
import { hueco } from './miradores-rambla.js'
import { apoyar } from './pares-altamira.js'

const avenida='Avenida Federico García Lorca'

// Las llegadas se apoyan en la acera de bajada. El eje más próximo
// al chaflán puede caer en la calle transversal, en dirección contraria.
function llegada(city,t,u,v){
  const access=offset(altoRambla,u,v,altoRambla[2])
  const filter=t.street===avenida?e=>e.rambla && e.dz>0:e=>e.road.name===t.street
  const q=city.net.nearest(...access,{drive:true,radius:21,filter})
  if(q)t.arrival={access,face:t.face,carAccess:[q.x,q.z],pitch:-.047}
}

function edificio(city,b){
  const [uno,salon,cinco]=b?.facades?.get(2)||[]
  if(uno?.number!=='101' || salon?.number!=='103' || cinco?.number!=='105' ||
    b.facades.get(2).length!==3 || b.plinth || contorno(b).length!==5)return
  const piso=apoyar(city,b,3.862)
  piso(515.24,-325.37,[12,13,14,15,16,17,18,19,20,21,22],ladrilloMarmia)
  const galeria=(x,z,caras,ventanas)=>{
    const cuerpo=piso(x,z,caras,hueco)
    if(cuerpo)for(const i of ventanas)cuerpo.frentesCentro[i]=galeriaMarmia
  }
  galeria(524.39,-321.34,[0,1,2,3,4],[0])
  galeria(522.73,-337.02,[0,1,2,3,4,5,6],[3,4])
  // El cierre de vidrio de la sexta planta llega al plano del 101.
  // En la otra mitad, el ático retrocede detrás de la terraza.
  const atico=piso(513.73,-323.86,[12,13,14,15,16],aticoMarmia)
  if(atico && contorno(atico).length===16){
    const p=contorno(atico),[,,a,f]=contorno(b)
    // El ático se apoya en la cuarta planta. Al mover el centro del
    // polígono, conservar la altura absoluta de ambas losas.
    const antes=city.land.base(atico.cx,atico.cz)
    replantear(city,atico,[...p.slice(0,12),a,along(a,f,.37),...p.slice(13)])
    const delta=antes-city.land.base(atico.cx,atico.cz)
    atico.minHeight+=delta
    atico.height+=delta
  }
  piso(507.3,-315.8)
  piso(514.96,-324.8,[3,4,5,6,7],hueco)
  piso(511.49,-314.85)
  b.frentesCentro=[,,bajoMarmia,bajoMarmia,berenguel]
  colocar(uno,b,2,.349,2.447).modelo=puerta101
  Object.assign(colocar(salon,b,2,3.667,9.731),{
    modelo:antolin,title:'Peluquería María Isabel Antolín',aliases:'Maybel Mª Isabel Antolín'
  })
  Object.assign(colocar(cinco,b,2,10.596,13.497),{modelo:cancela,aliases:'Edificio Marmía Rambla'})
  const radio=alta(city,b,2,14.163,25.541,'office','Onda Cero Almería','105',ondaCero,avenida)
  if(radio){
    radio.aliases='Estudios de radio Onda Cero'
    llegada(city,radio,-25.072,33.183)
  }
  llegada(city,uno,-24.97,52.61)
  llegada(city,salon,-24.91,46.552)
  llegada(city,cinco,-25.178,37.844)
  return true
}

function esquina(city,b){
  const tienda=b?.facades?.get(2)?.[0]
  if(tienda?.title!=='Almerimóvil' || b.plinth || contorno(b).length!==4)return
  const piso=apoyar(city,b,3.669)
  piso(519.44,-302.63,[5,6,7,8,9,10,11,12,13,14,15,16,17],pisos99)
  piso(516.6,-298.04)
  piso(517.36,-307.62)
  const vuelo=piso(521.95,-294.66,[])
  if(vuelo?.datum && contorno(vuelo).length===10)vuelo.modelo=balconRedondo
  b.frentesCentro=[,vuelta99,bajo99]
  Object.assign(colocar(tienda,b,2,.079,17.738),{modelo:almerimovil,aliases:'Locutorio Servicios telefónicos'})
  alta(city,b,1,.527,2.038,'door','','59',puerta59,'Calle Alcalde Muñoz')
  llegada(city,tienda,-25.144,58.556)
}

function casa(city,b){
  const portal=b?.facades?.get(7)?.[0]
  if(portal?.number!=='57' || b.plinth || contorno(b).length!==8)return
  const piso=apoyar(city,b,3.687)
  const cuerpo=piso(511.63,-303.54,[8,9,10,11,12,13,14],hueco)
  if(cuerpo)cuerpo.frentesCentro[12]=galeria57
  const izquierda=piso(509.37,-294.62,[0,1,2,3,4],hueco)
  if(izquierda)izquierda.frentesCentro[3]=galeria57
  piso(509.91,-307.6)
  b.frentesCentro[7]=bajo57
  colocar(portal,b,7,1.121,2.966).modelo=puerta57
  llegada(city,portal,-42.572,72.418)
}

export function* marmia(world){
  const {city}=world,finca=fincasCentro(city)
  // El centroide del cuerpo sobre el local queda a sólo nueve
  // centímetros del de la planta baja. Buscar el bajo por su nombre.
  const b=city.blocks.cell(515.2,-325.29).find(b=>b.name==='Edificio Marmía' &&
    !b.minHeight && !b.modelo && !b.modelled && !b.passages && !b.comercio)
  if(!edificio(city,b))return
  yield
  esquina(city,finca(519.03,-303.28))
  casa(city,finca(511.63,-303.88))
  yield
  aceraMarmia(world)
  yield
}
