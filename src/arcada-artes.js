import { letters } from './lettering.js'
import { M, UP } from './mesh.js'

const negro=0x323234,plata=0x484847,blanco=0xfff9ed
export const cobre=0xba7053,macetero=.782

// La chapa cubre el intradós y las dos caras laterales. Delante
// del pilar hay un cajón para la trepadora, fuera del paso cubierto.
export function jardineraArtes(m,x,y,z,pilar,arranque,orden,detalle){
  const fondo=z+macetero/2
  m.box(x,(y+arranque)/2,z-pilar/2,pilar+.026,arranque-y,pilar-.018,cobre,M.metal)
  m.box(x,y+.425,z-pilar/2,pilar+.051,.895,pilar+.042,negro,M.metal)
  m.box(x,y+1.153,z+.032,pilar+.017,2.351,.079,negro,M.metal)
  m.box(x,y+.405,fondo,.635,.835,macetero,negro,M.metal)
  m.floor(x,y+.831,fondo,.556,macetero-.076,0x684a39,M.dirt)
  if(orden%4===0)return
  const h=1.462+(orden%3)*.153
  m.tube([x,y+.782,fondo],[x,y+.782+h,z+.123],.022,.014,0x705238,M.bark,5)
  // Varios ramilletes se sujetan a la guía inclinada. La copa se
  // recorta con la misma hoja que en los setos y jardines de la ciudad.
  const n=detalle?7:4
  for(let i=0;i<n;i++){
    const u=i/n,b=y+.887+h*u,d=fondo-.259*u
    const a=orden+i*2.4,r=i===n-1?.163:.205
    const dx=Math.cos(a)*r,dz=Math.sin(a)*r
    if(detalle)m.tube([x,b-.144,d],[x+.591*dx,b+.202,d+.59*dz],.011,.006,0x66442d,M.bark,4,false)
    const col=i%3?0xcacf98:0xe9ecc1
    for(const [l,f] of [[dx,dz],[-dz,dx]]){
      m.quad([x-l,b-.082,d-f],[x+l,b-.082,d+f],[x+l,b+.427,d+f],[x-l,b+.427,d-f],
        col,M.tree,[.09,0,.91,.86],UP,[.68,.56,1,.95])
    }
    m.ellipsoid(x+.43*dx,b+.15,d+.43*dz,.106,.133,.097,i%2?0x457334:0x51672a,M.grass,4,3)
  }
}

export function circuloArtes(m,x,y,z,nombre,color,detalle){
  const centro=z+.557
  for(const s of [-1,1])m.box(x,y+s*.124,z+.157,.034,.036,.321,plata,M.metal)
  const disco=(w,r,c)=>m.tube([x-w,y,centro],[x+w,y,centro],r,r,c,M.metal,detalle?20:10)
  disco(.072,.357,negro)
  disco(.081,.336,blanco)
  if(detalle){
    disco(.086,.311,negro)
    disco(.09,.302,blanco)
  }
  for(const s of [-1,1])letters(m,nombre,[x+s*.104,y,centro],[0,-s],.552,.153,color)
}
