import { M, Mesh } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'

// El orden coincide con la plancha que prepara tools/postales.mjs.
// Se dejan varios píxeles de margen para los niveles de textura lejanos.
const pies=['Estación de ferrocarril','Alcazaba','Plaza de España','Bahía de Almería',
  'Mercado Central','La costa','Puerto de Almería','La noria']

export function postal(m,i,x,y,z,w){
  const u=i%2*.5,v=Math.floor(i/2)*.25
  paño(m,x,y,z,w,w*.5,0xffffff,M.postal,[u+.005,v+.005,u+.495,v+.245])
}

export function proyector(world,posicion,yaw){
  const fotos=pies.map((pie,i)=>{
    const m=new Mesh(104)
    postal(m,i,0,0,0,6.52)
    letters(m,pie,[0,-1.876,0],[1,0],5.22,.264,0xffe6bc,null,M.backlit)
    letters(m,String(i+1)+' / '+pies.length,[2.796,-1.876,0],[1,0],.762,.193,0xf4daa1,null,M.backlit)
    return world.renderer.upload(m)
  })
  const [x,,z]=posicion
  world.proyecciones.push({x,z,model:pose(...posicion,yaw),fotos})
}

// Las vistas principal, de captura y de espejo reciben el mismo instante.
export function fotoActual(proyeccion,tiempo=0){
  const {model,fotos}=proyeccion
  return {mesh:fotos[Math.floor(tiempo/8)%fotos.length],model,far:90}
}
