import { sobreZocalo } from './fincas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { pisoOnce, pisosTrece } from './miradores-terriza.js'
import { laser, lateralLaser, once, portalAlto, vitrinaAzul } from './locales-san-leonardo.js'

const crema=0xf0cd91,revoco=0xd6ac87

// Entre el centro de salud y la esquina se encadenan dos fachadas.
// Las cajas y el mazo de cables discurren bajo el primer piso.
function bajos({m,w,i,nivel,y,top,cota,filas,plantas,detalle}){
  const trece=plantas===1
  paño(m,0,(y+top)/2,0,w,top-y,trece?crema:revoco,M.plaster,[0,0,w/3,(top-y)/3])
  if(i===1){
    lateralLaser(m,w,cota,nivel,detalle)
    return
  }
  const corte=filas[0].l
  const x=(corte-w)/2
  if(trece){
    vitrinaAzul(m,x,corte-.115,cota(x),nivel-cota(x)-.094,detalle)
  }else{
    once(m,x,corte-.087,cota(x),nivel-cota(x)-.055,detalle)
    const a=filas[0].r,u=a/2
    vitrinaAzul(m,u,w-a-.088,cota(u),nivel-cota(u)-.092,detalle)
    pisoOnce(m,w,nivel,top,plantas-1,detalle)
  }
  if(!detalle)return
  for(let i=0;i<3;i++)m.box(0,nivel+.084+i*.054,.084,w,.037,.046,0x514440,M.metal)
  for(const s of [-1,1])m.box(s*w*.42,nivel+.113,.111,.266,.177,.153,0x514440,M.metal)
}

function juntoAlPortal(city,t,u){
  const access=offset(t.wall,u,1.159,Math.atan2(t.dz,t.dx))
  const e=city.net.nearest(...access,{drive:true,radius:5,filter:e=>e.sanLeonardo})
  if(e)t.arrival={access,face:t.face,carAccess:[e.x,e.z],pitch:-.122}
}

export function esquinaTerriza(city,finca){
  const a=finca(277.17,-102.56),b=finca(286.22,-114.785)
  const puerta=a?.facades?.get(0)?.[0],portal=b?.facades?.get(0)?.[0]
  if(puerta?.number!=='11' || portal?.number!=='13' || !b.plinth || contorno(a).length!==4 ||
    contorno(b).length!==4 || a.facades.get(0).length!==1 || b.facades.get(0).length!==1)return
  const [alto]=sobreZocalo(city,b)
  if(!alto || alto.levels!==9 || contorno(alto).length!==11)return

  // El punto comercial del extracto coincide con el número del portal
  // pero quedaba en Terriza, junto a otra manzana, 62 metros al oeste.
  const antiguo=finca(232.39,-155.27),fila=antiguo?.facades?.get(4)
  if(fila?.length!==1 || fila[0].title!=='Centro Láser Almería')return
  const clinica=fila[0],largo=frente(contorno(b),0).w
  antiguo.facades.delete(4)
  if(!antiguo.facades.size)delete antiguo.facades
  colocar(puerta,a,0,3.535,5.653)
  colocar(portal,b,0,10.578,13.312)
  colocar(clinica,b,0,13.394,largo-.028)
  puerta.modelo=portal.modelo=portalAlto
  clinica.modelo=laser
  clinica.aliases='Clínica Láser San Leonardo Terriza'
  b.facades.set(0,[portal,clinica])
  a.frentesCentro=[bajos]
  b.frentesCentro=[bajos,bajos]
  alto.frentesCentro=[pisosTrece,pisosTrece]
  juntoAlPortal(city,puerta,-.736)
  juntoAlPortal(city,portal,1.221)
  juntoAlPortal(city,clinica,.413)
}
